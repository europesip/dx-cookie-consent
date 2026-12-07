# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (c) 2026 EuropeSIP Communications, S.L.
"""Unit and HTTP tests of the consent service (no database: STORE=memory). Run: python3 -m unittest discover service"""
import http.client
import json
import os
import sys
import threading
import time
import unittest
import urllib.parse
import uuid

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import consent_service as cs  # noqa: E402

DAY = cs.DAY_MS


def cfg(**kw):
    env = {"STORE": "memory", "LISTEN_PORT": "0", "ALLOWED_ORIGINS": "https://www.example.com"}
    env.update({k: str(v) for k, v in kw.items()})
    return cs.Config(env)


def decision(**kw):
    now = int(time.time() * 1000)
    d = {"consentId": str(uuid.uuid4()), "revision": 2, "created": now - 1000, "updated": now,
         "categories": {"necessary": True, "analytics": False}, "action": "reject_all", "source": "builtin",
         "language": "es", "module": "dx-cookie-consent/0.2.0", "maxAgeDays": 730}
    d.update(kw)
    return d


class Helpers(unittest.TestCase):
    def test_truncate_ip(self):
        self.assertEqual(cs.truncate_ip("203.0.113.77"), "203.0.113.0/24")
        self.assertEqual(cs.truncate_ip("2001:db8:abcd:12:1:2:3:4"), "2001:db8:abcd::/48")
        self.assertEqual(cs.truncate_ip("::ffff:198.51.100.9"), "198.51.100.0/24")
        self.assertIsNone(cs.truncate_ip("not-an-ip"))

    def test_ua_family(self):
        chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
        self.assertEqual(cs.ua_family(chrome), "Chrome")
        self.assertEqual(cs.ua_family(chrome + " Edg/131.0"), "Edge")
        self.assertEqual(cs.ua_family("Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15"), "Safari")
        self.assertEqual(cs.ua_family("Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0"), "Firefox")
        self.assertEqual(cs.ua_family("Googlebot/2.1"), "Bot")
        self.assertEqual(cs.ua_family(""), "Other")

    def test_client_ip_uses_rightmost_forwarded(self):
        self.assertEqual(cs.client_ip({"X-Forwarded-For": "1.1.1.1, 203.0.113.5"}, "10.0.0.1", "X-Forwarded-For"), "203.0.113.5")
        self.assertEqual(cs.client_ip({}, "10.0.0.1", "X-Forwarded-For"), "10.0.0.1")

    def test_validate_accepts_module_payload_and_drops_extras(self):
        c, now = cfg(), int(time.time() * 1000)
        d = cs.validate(decision(url="https://x/?email=a@b.c", userAgent="full UA", extra="x"), now, c)
        self.assertEqual(set(d), {"consent_id", "revision", "categories", "action", "created", "updated", "language", "source", "module", "profile", "gpc"})
        self.assertEqual(d["categories"], {"necessary": True, "analytics": False})

    def test_validate_rejects_bad_input(self):
        c, now = cfg(MIN_REVISION=2), int(time.time() * 1000)
        bad = [decision(consentId="1; DROP TABLE"), decision(revision="2"), decision(revision=1),
               decision(categories={}), decision(categories={"A B": True}), decision(categories={"analytics": "yes"}),
               decision(categories={f"c{i}": True for i in range(20)}), decision(action="hack"),
               decision(updated=now + 10 * DAY), decision(updated=now - 800 * DAY), [], "x"]
        for b in bad:
            with self.assertRaises(cs.Invalid, msg=repr(b)[:80]):
                cs.validate(b, now, c)
        # free text fields are dropped, not stored
        d = cs.validate(decision(language="<script>", source="x" * 100, module="a b"), now, c)
        self.assertEqual((d["language"], d["source"], d["module"]), (None, "builtin", None))

    def test_cookie_header(self):
        c, now = cfg(), int(time.time() * 1000)
        d = cs.validate(decision(categories={"necessary": True, "analytics": True}), now, c)
        h, max_age = cs.cookie_header(d, now, c)
        self.assertEqual(max_age, 400 * 86400, "capped at 400 days")
        self.assertIn("Secure", h)
        self.assertIn("SameSite=Lax", h)
        self.assertIn("Path=/", h)
        self.assertNotIn("HttpOnly", h)
        value = json.loads(urllib.parse.unquote(h.split(";")[0].split("=", 1)[1]))
        self.assertEqual(value["c"], {"necessary": 1, "analytics": 1})
        self.assertEqual((value["s"], value["r"], value["id"], value["k"]), (1, 2, d["consent_id"], now))
        # a decision taken 700 days ago only gets the 30 days left until the re-ask date
        old = cs.validate(decision(updated=now - 700 * DAY, created=now - 700 * DAY), now, c)
        self.assertEqual(cs.cookie_header(old, now, c)[1], 30 * 86400)

    def test_rate_limiter(self):
        rl = cs.RateLimiter(per_min=60, burst=3)
        self.assertEqual([rl.allow("a", now=0) for _ in range(4)], [True, True, True, False])
        self.assertTrue(rl.allow("b", now=0), "per client")
        self.assertTrue(rl.allow("a", now=1.1), "refills at 1/s")

    def test_memory_purge(self):
        s = cs.MemoryStore()
        s.insert({"x": 1})
        s.rows[0]["decided_at"] -= 4 * 365 * 86400
        s.insert({"x": 2})
        self.assertEqual(s.purge(1096), 1)
        self.assertEqual(len(s.rows), 1)


class Manifests(unittest.TestCase):
    def test_configmap_matches_the_service(self):
        here = os.path.dirname(os.path.abspath(__file__))
        cm = open(os.path.join(here, "..", "deploy", "k8s", "20-configmap.yaml"), encoding="utf-8").read()
        code = open(os.path.join(here, "consent_service.py"), encoding="utf-8").read()
        body = cm.split("consent_service.py: |\n", 1)[1]
        self.assertEqual("".join(l[4:] if l.strip() else l for l in body.splitlines(True)), code,
                         "deploy/k8s/20-configmap.yaml is stale: run npm run build:k8s")


class Http(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cfg = cfg(RATE_LIMIT_BURST=5, RATE_LIMIT_PER_MINUTE=1, COUNTRY_HEADER="CF-IPCountry")
        cls.server, cls.store = cs.build(cls.cfg)
        cls.port = cls.server.server_address[1]
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()

    def post(self, body, headers=None, path="/consent", ip="203.0.113.9"):
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        raw = body if isinstance(body, bytes) else json.dumps(body).encode()
        h = {"Content-Type": "application/json", "Origin": "https://www.example.com", "X-Forwarded-For": ip,
             "User-Agent": "Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0"}
        h.update(headers or {})
        c.request("POST", path, raw, h)
        r = c.getresponse()
        out = r.status, dict(r.getheaders()), r.read()
        c.close()
        return out

    def test_post_sets_cookie_and_stores_proof(self):
        before = len(self.store.rows)
        st, h, body = self.post(decision(action="accept_all", categories={"necessary": True, "analytics": True}), ip="198.51.100.200")
        self.assertEqual(st, 200, body)
        self.assertTrue(h["Set-Cookie"].startswith("dxcc_consent="))
        self.assertEqual(h["Cache-Control"], "no-store")
        row = self.store.rows[before]
        self.assertEqual(row["ip_prefix"], "198.51.100.0/24")
        self.assertEqual(row["ua_family"], "Firefox")
        self.assertEqual(row["action"], "accept_all")
        self.assertNotIn("url", row)

    def test_profile_and_gpc_are_stored(self):
        before = len(self.store.rows)
        st, h, _ = self.post(decision(action="do_not_sell", profile="us-opt-out"), {"Sec-GPC": "1"}, ip="198.51.100.202")
        self.assertEqual(st, 200)
        row = self.store.rows[before]
        self.assertEqual((row["profile"], row["gpc"]), ("us-opt-out", True))
        self.assertIn("%22p%22%3A%22us-opt-out%22", h["Set-Cookie"])
        st, h, _ = self.post(decision(profile="Bad Profile!"), ip="198.51.100.203")
        self.assertIsNone(self.store.rows[-1]["profile"])

    def test_country_endpoint(self):
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        c.request("GET", "/consent/country", headers={"CF-IPCountry": "us"})
        r = c.getresponse()
        self.assertEqual(json.loads(r.read())["country"], "US")
        c.close()

    def test_refresh_reissues_without_storing(self):
        before = len(self.store.rows)
        st, h, _ = self.post(decision(action="refresh"), ip="198.51.100.201")
        self.assertEqual(st, 200)
        self.assertIn("Set-Cookie", h)
        self.assertEqual(len(self.store.rows), before)

    def test_refuses_cross_site_and_wrong_types(self):
        self.assertEqual(self.post(decision(), {"Origin": "https://evil.example"}, ip="192.0.2.1")[0], 403)
        self.assertEqual(self.post(decision(), {"Sec-Fetch-Site": "cross-site"}, ip="192.0.2.2")[0], 403)
        self.assertEqual(self.post(decision(), {"Content-Type": "text/plain"}, ip="192.0.2.3")[0], 415)
        self.assertEqual(self.post(b"{not json", ip="192.0.2.4")[0], 400)
        self.assertEqual(self.post(b"x" * 5000, ip="192.0.2.5")[0], 413)
        self.assertEqual(self.post(decision(), path="/other", ip="192.0.2.6")[0], 404)

    def test_rate_limit(self):
        codes = [self.post(decision(), ip="192.0.2.99")[0] for _ in range(7)]
        self.assertEqual(codes[:5], [200] * 5)
        self.assertEqual(codes[-1], 429)

    def test_health(self):
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        c.request("GET", "/healthz")
        self.assertEqual(c.getresponse().status, 200)
        c.close()


if __name__ == "__main__":
    unittest.main()
