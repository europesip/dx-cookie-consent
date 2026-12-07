#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (c) 2026 EuropeSIP Communications, S.L.
"""DX Cookie Consent, by EUROPESIP - consent service.

A tiny same-site HTTP service for the cookie consent module:

* POST /consent receives the visitor's decision (JSON) from dx-cookie-consent.js,
* answers with Set-Cookie for the consent cookie, issued by the server so that Safari (ITP) does not cap it to 7 days
  as it does with cookies written by JavaScript (first-party, Secure, SameSite=Lax, readable by the script, Max-Age
  within the 400-day browser limit),
* stores the proof of consent (GDPR art. 7.1) in PostgreSQL: anonymous consent id, policy revision, categories,
  timestamp, truncated IP (/24 IPv4, /48 IPv6), user agent family and language. Nothing else.
* purges records older than the retention period (3 years by default) once a day.

Python 3.12 standard library plus pg8000 (pure Python PostgreSQL driver) for the database. With STORE=memory it runs
without a database (tests, demos).
"""
import ipaddress
import json
import logging
import os
import re
import sys
import threading
import time
import urllib.parse
import uuid
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

VERSION = "0.4.1"
DAY_MS = 86_400_000
log = logging.getLogger("dxcc-consent")


def env_int(name, default):
    try:
        return int(os.environ.get(name, default))
    except ValueError:
        return default


class Config:
    def __init__(self, env=None):
        e = os.environ if env is None else env
        g = lambda k, d: e.get(k, d)  # noqa: E731
        self.port = int(g("LISTEN_PORT", "8080"))
        self.path = g("CONSENT_PATH", "/consent")
        self.cookie_name = g("COOKIE_NAME", "dxcc_consent")
        self.cookie_path = g("COOKIE_PATH", "/")
        self.cookie_domain = g("COOKIE_DOMAIN", "")
        self.cookie_secure = g("COOKIE_SECURE", "true").lower() != "false"
        self.max_age_days = int(g("MAX_AGE_DAYS", "730"))          # re-ask after 24 months (AEPD)
        self.cookie_cap_days = int(g("COOKIE_CAP_DAYS", "400"))    # Chrome caps cookies at 400 days
        self.min_revision = int(g("MIN_REVISION", "0"))            # refuse decisions on older policy revisions
        self.allowed_origins = [o.strip().rstrip("/") for o in g("ALLOWED_ORIGINS", "").split(",") if o.strip()]
        self.retention_days = int(g("RETENTION_DAYS", "1096"))     # 3 years
        self.purge_interval_s = int(g("PURGE_INTERVAL_SECONDS", "86400"))
        self.rate_per_min = float(g("RATE_LIMIT_PER_MINUTE", "20"))
        self.rate_burst = float(g("RATE_LIMIT_BURST", "10"))
        self.client_ip_header = g("CLIENT_IP_HEADER", "X-Forwarded-For")  # set by the reverse proxy (Traefik)
        self.max_body = int(g("MAX_BODY_BYTES", "4096"))
        self.store = g("STORE", "postgres")
        # GET /consent/country answers the visitor country from a header set by the CDN or proxy (CF-IPCountry,
        # CloudFront-Viewer-Country, X-Country-Code...). Empty = endpoint disabled. No GeoIP database is bundled.
        self.country_header = g("COUNTRY_HEADER", "")


# ---------------------------------------------------------------------------------------------------------------------
# Pure helpers (unit tested)
# ---------------------------------------------------------------------------------------------------------------------
CATEGORY_RE = re.compile(r"^[a-z][a-z0-9_-]{0,31}$")
LANG_RE = re.compile(r"^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$")
TOKEN_RE = re.compile(r"^[A-Za-z0-9._/-]{1,64}$")
ACTIONS = {"accept_all", "reject_all", "custom", "embed", "save", "refresh", "ok", "do_not_sell"}
PROFILE_RE = re.compile(r"^[a-z][a-z0-9-]{1,31}$")
MAX_CATEGORIES = 12


class Invalid(ValueError):
    pass


def truncate_ip(raw):
    """IPv4 -> /24, IPv6 -> /48 (IPv4-mapped IPv6 is treated as IPv4). Returns 'a.b.c.0/24' or None."""
    try:
        ip = ipaddress.ip_address((raw or "").strip())
    except ValueError:
        return None
    if ip.version == 6 and ip.ipv4_mapped:
        ip = ip.ipv4_mapped
    prefix = 24 if ip.version == 4 else 48
    return str(ipaddress.ip_network(f"{ip}/{prefix}", strict=False))


def ua_family(ua):
    """Browser family only (never the full user agent string)."""
    ua = ua or ""
    if re.search(r"bot|crawl|spider|slurp|headless", ua, re.I):
        return "Bot"
    for pattern, name in ((r"Edg(e|A|iOS)?/", "Edge"), (r"OPR/|Opera", "Opera"), (r"SamsungBrowser/", "Samsung Internet"),
                          (r"Firefox/|FxiOS/", "Firefox"), (r"CriOS/|Chrome/|Chromium/", "Chrome"),
                          (r"Version/[\d.]+.*Safari/", "Safari")):
        if re.search(pattern, ua):
            return name
    return "Other"


def client_ip(headers, peer, header_name):
    """Rightmost address of X-Forwarded-For (the one the proxy saw), else the TCP peer."""
    v = headers.get(header_name) if header_name else None
    if v:
        return v.split(",")[-1].strip()
    return peer


def validate(body, now_ms, cfg):
    """Returns a normalised decision dict or raises Invalid. Accepts only what the module sends."""
    if not isinstance(body, dict):
        raise Invalid("body must be a JSON object")
    try:
        cid = str(uuid.UUID(str(body.get("consentId", ""))))
    except ValueError:
        raise Invalid("consentId must be a UUID")
    rev = body.get("revision")
    if not isinstance(rev, int) or isinstance(rev, bool) or not 0 <= rev <= 1_000_000:
        raise Invalid("revision must be an integer")
    if rev < cfg.min_revision:
        raise Invalid("outdated policy revision")
    cats = body.get("categories")
    if not isinstance(cats, dict) or not 1 <= len(cats) <= MAX_CATEGORIES:
        raise Invalid("categories must be an object")
    out_cats = {}
    for k, v in cats.items():
        if not isinstance(k, str) or not CATEGORY_RE.match(k) or not isinstance(v, bool):
            raise Invalid("invalid category")
        out_cats[k] = v
    action = body.get("action", "custom")
    if action not in ACTIONS:
        raise Invalid("invalid action")
    oldest = now_ms - cfg.max_age_days * DAY_MS - DAY_MS
    newest = now_ms + 5 * 60_000

    def ts(name, default):
        v = body.get(name, default)
        if not isinstance(v, (int, float)) or isinstance(v, bool) or not oldest <= v <= newest:
            raise Invalid(f"invalid {name}")
        return int(min(v, now_ms))

    updated = ts("updated", now_ms)
    created = min(ts("created", updated), updated)
    lang = body.get("language")
    lang = lang if isinstance(lang, str) and LANG_RE.match(lang) else None
    source = body.get("source", "builtin")
    source = source if isinstance(source, str) and TOKEN_RE.match(source) else "builtin"
    module = body.get("module")
    module = module if isinstance(module, str) and TOKEN_RE.match(module) else None
    profile = body.get("profile")
    profile = profile if isinstance(profile, str) and PROFILE_RE.match(profile) else None
    gpc = body.get("gpc") is True
    return {"consent_id": cid, "revision": rev, "categories": out_cats, "action": action, "created": created,
            "updated": updated, "language": lang, "source": source, "module": module, "profile": profile, "gpc": gpc}


def cookie_header(d, now_ms, cfg):
    """Set-Cookie with the same record format the script writes (schema 1) plus k = issue time on the server."""
    remaining_s = (d["updated"] + cfg.max_age_days * DAY_MS - now_ms) // 1000
    max_age = int(min(cfg.cookie_cap_days * 86400, remaining_s))
    if max_age <= 0:
        raise Invalid("decision expired")
    value = json.dumps({"s": 1, "r": d["revision"], "id": d["consent_id"], "t0": d["created"], "t": d["updated"],
                        "c": {k: 1 if v else 0 for k, v in d["categories"].items()}, "src": d["source"], "k": now_ms,
                        **({"p": d["profile"]} if d.get("profile") else {})},
                       separators=(",", ":"))
    parts = [f"{cfg.cookie_name}={urllib.parse.quote(value, safe='-_.!~*()')}", f"Max-Age={max_age}",
             f"Path={cfg.cookie_path}", "SameSite=Lax"]
    if cfg.cookie_domain:
        parts.append(f"Domain={cfg.cookie_domain}")
    if cfg.cookie_secure:
        parts.append("Secure")
    return "; ".join(parts), max_age  # never HttpOnly: the script must read the decision


class RateLimiter:
    """Token bucket per client address, in memory only (addresses are never stored)."""

    def __init__(self, per_min, burst):
        self.rate, self.burst, self.buckets, self.lock = per_min / 60.0, burst, {}, threading.Lock()

    def allow(self, key, now=None):
        now = time.monotonic() if now is None else now
        with self.lock:
            tokens, last = self.buckets.get(key, (self.burst, now))
            tokens = min(self.burst, tokens + (now - last) * self.rate)
            ok = tokens >= 1
            self.buckets[key] = (tokens - 1 if ok else tokens, now)
            if len(self.buckets) > 50_000:  # forget idle clients
                for k in [k for k, (t, ts) in self.buckets.items() if now - ts > 600]:
                    del self.buckets[k]
            return ok


# ---------------------------------------------------------------------------------------------------------------------
# Storage
# ---------------------------------------------------------------------------------------------------------------------
SCHEMA_SQL = [
    """CREATE TABLE IF NOT EXISTS consent_record (
        id bigserial PRIMARY KEY,
        consent_id uuid NOT NULL,
        policy_revision integer NOT NULL,
        categories jsonb NOT NULL,
        action text NOT NULL,
        decided_at timestamptz NOT NULL DEFAULT now(),
        client_decided_at timestamptz,
        ip_prefix cidr,
        ua_family text,
        language text,
        source text,
        module text)""",
    "ALTER TABLE consent_record ADD COLUMN IF NOT EXISTS profile text",
    "ALTER TABLE consent_record ADD COLUMN IF NOT EXISTS gpc boolean",
    "CREATE INDEX IF NOT EXISTS consent_record_consent_id_idx ON consent_record (consent_id)",
    "CREATE INDEX IF NOT EXISTS consent_record_decided_at_idx ON consent_record (decided_at)",
    "COMMENT ON TABLE consent_record IS 'DX Cookie Consent: proof of consent (GDPR art. 7.1); no personal data beyond "
    "truncated IP and browser family; purged after the retention period'",
]


class MemoryStore:
    def __init__(self):
        self.rows, self.lock = [], threading.Lock()

    def insert(self, row):
        with self.lock:
            self.rows.append(dict(row, decided_at=time.time()))

    def purge(self, days):
        with self.lock:
            limit = time.time() - days * 86400
            before = len(self.rows)
            self.rows = [r for r in self.rows if r["decided_at"] >= limit]
            return before - len(self.rows)

    def ping(self):
        return True


class PostgresStore:
    def __init__(self):
        import pg8000.native  # noqa: F401  (imported here so STORE=memory needs nothing installed)
        self.lock, self.conn = threading.Lock(), None
        with self.lock:
            self._run_locked("SELECT 1")
            for sql in SCHEMA_SQL:
                self._run_locked(sql)

    def _connect(self):
        import pg8000.native
        url = os.environ.get("DATABASE_URL")
        if url:
            u = urllib.parse.urlsplit(url)
            kw = dict(host=u.hostname, port=u.port or 5432, user=urllib.parse.unquote(u.username or ""),
                      password=urllib.parse.unquote(u.password or ""), database=(u.path or "/").lstrip("/"))
        else:
            kw = dict(host=os.environ.get("PGHOST", "localhost"), port=env_int("PGPORT", 5432),
                      user=os.environ.get("PGUSER", "consent"), password=os.environ.get("PGPASSWORD", ""),
                      database=os.environ.get("PGDATABASE", "consent"))
        ssl = os.environ.get("PGSSLMODE", "prefer")
        if ssl in ("require", "verify-ca", "verify-full"):
            import ssl as _ssl
            ctx = _ssl.create_default_context()
            if ssl == "require":
                ctx.check_hostname, ctx.verify_mode = False, _ssl.CERT_NONE
            kw["ssl_context"] = ctx
        return pg8000.native.Connection(timeout=10, application_name="dxcc-consent", **kw)

    def _run_locked(self, sql, **params):
        for attempt in (1, 2):
            try:
                if self.conn is None:
                    self.conn = self._connect()
                return self.conn.run(sql, **params)
            except Exception:
                try:
                    self.conn and self.conn.close()
                except Exception:
                    pass
                self.conn = None
                if attempt == 2:
                    raise

    def insert(self, row):
        with self.lock:
            self._run_locked(
                "INSERT INTO consent_record (consent_id, policy_revision, categories, action, client_decided_at, "
                "ip_prefix, ua_family, language, source, module, profile, gpc) VALUES (CAST(:cid AS uuid), :rev, "
                "CAST(:cats AS jsonb), :action, to_timestamp(:upd / 1000.0), CAST(:ip AS cidr), :ua, :lang, :src, :mod, :prof, :gpc)",
                cid=row["consent_id"], rev=row["revision"], cats=json.dumps(row["categories"]), action=row["action"],
                upd=row["updated"], ip=row["ip_prefix"], ua=row["ua_family"], lang=row["language"], src=row["source"],
                mod=row["module"], prof=row.get("profile"), gpc=bool(row.get("gpc")))

    def purge(self, days):
        with self.lock:
            self._run_locked("DELETE FROM consent_record WHERE decided_at < now() - make_interval(days => :d)", d=days)
            return self.conn.row_count if self.conn else 0

    def ping(self):
        with self.lock:
            self._run_locked("SELECT 1")
            return True


# ---------------------------------------------------------------------------------------------------------------------
# HTTP
# ---------------------------------------------------------------------------------------------------------------------
def make_handler(cfg, store, limiter):
    class Handler(BaseHTTPRequestHandler):
        server_version = "dxcc-consent"
        sys_version = ""
        protocol_version = "HTTP/1.1"

        def log_message(self, fmt, *args):  # no client addresses in the logs
            pass

        def _send(self, status, payload=None, extra=None):
            body = b"" if payload is None else json.dumps(payload).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            for k, v in (extra or []):
                self.send_header(k, v)
            if status >= 400:  # the body may not have been read: do not reuse the connection
                self.send_header("Connection", "close")
                self.close_connection = True
            self.end_headers()
            if body and self.command != "HEAD":
                self.wfile.write(body)

        def do_GET(self):
            if self.path == "/healthz":
                return self._send(200, {"ok": True, "version": VERSION})
            if self.path == "/readyz":
                try:
                    store.ping()
                    return self._send(200, {"ok": True})
                except Exception:
                    return self._send(503, {"ok": False})
            if self.path.split("?")[0] == cfg.path + "/country" and cfg.country_header:
                c = (self.headers.get(cfg.country_header) or "").strip().upper()[:2]
                return self._send(200, {"country": c if re.match(r"^[A-Z]{2}$", c) and c not in ("XX", "T1") else None})
            return self._send(405 if self.path.split("?")[0] == cfg.path else 404, {"error": "not found"})

        def do_POST(self):
            if self.path.split("?")[0] != cfg.path:
                return self._send(404, {"error": "not found"})
            ip = client_ip(self.headers, self.client_address[0], cfg.client_ip_header)
            if not limiter.allow(ip):
                return self._send(429, {"error": "too many requests"}, [("Retry-After", "60")])
            ctype = (self.headers.get("Content-Type") or "").split(";")[0].strip().lower()
            if ctype != "application/json":
                return self._send(415, {"error": "application/json expected"})
            site = self.headers.get("Sec-Fetch-Site")
            if site and site not in ("same-origin", "same-site", "none"):
                return self._send(403, {"error": "cross-site request"})
            origin = (self.headers.get("Origin") or "").rstrip("/")
            if origin and cfg.allowed_origins and origin not in cfg.allowed_origins:
                return self._send(403, {"error": "origin not allowed"})
            try:
                length = int(self.headers.get("Content-Length") or "0")
            except ValueError:
                length = -1
            if length <= 0 or length > cfg.max_body:
                return self._send(413 if length > cfg.max_body else 411, {"error": "invalid body size"})
            now_ms = int(time.time() * 1000)
            try:
                d = validate(json.loads(self.rfile.read(length).decode("utf-8")), now_ms, cfg)
                set_cookie, max_age = cookie_header(d, now_ms, cfg)
            except (Invalid, ValueError, UnicodeDecodeError) as e:
                return self._send(400, {"error": str(e) if isinstance(e, Invalid) else "invalid JSON"})
            stored = None
            if d["action"] != "refresh":  # a refresh only re-issues the cookie; the decision was stored already
                row = dict(d, ip_prefix=truncate_ip(ip), ua_family=ua_family(self.headers.get("User-Agent")))
                if (self.headers.get("Sec-GPC") or "").strip() == "1":
                    row["gpc"] = True
                try:
                    store.insert(row)
                    stored = True
                except Exception as e:  # the visitor's choice is honoured anyway (cookie); the error is logged
                    stored = False
                    log.error("store failed: %s", type(e).__name__)
                log.info("consent action=%s revision=%s profile=%s ua=%s stored=%s", d["action"], d["revision"], d.get("profile"),
                         row["ua_family"], stored)
            expires = datetime.fromtimestamp((d["updated"] + cfg.max_age_days * DAY_MS) / 1000, timezone.utc)
            return self._send(200, {"ok": True, "consentId": d["consent_id"], "stored": stored, "cookieMaxAge": max_age,
                                    "reaskAfter": expires.isoformat().replace("+00:00", "Z")},
                              [("Set-Cookie", set_cookie)])

        def do_PUT(self):
            self._send(405, {"error": "method not allowed"})

        do_DELETE = do_PATCH = do_PUT

    return Handler


def purge_loop(store, cfg, stop):
    while not stop.is_set():
        try:
            n = store.purge(cfg.retention_days)
            log.info("purge: %s records older than %s days removed", n, cfg.retention_days)
        except Exception as e:
            log.error("purge failed: %s", type(e).__name__)
        stop.wait(cfg.purge_interval_s)


def build(cfg):
    store = MemoryStore() if cfg.store == "memory" else PostgresStore()
    server = ThreadingHTTPServer(("0.0.0.0", cfg.port), make_handler(cfg, store, RateLimiter(cfg.rate_per_min, cfg.rate_burst)))
    server.daemon_threads = True
    return server, store


def main():
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s", stream=sys.stdout)
    cfg = Config()
    server, store = build(cfg)
    stop = threading.Event()
    threading.Thread(target=purge_loop, args=(store, cfg, stop), daemon=True).start()
    log.info("dxcc-consent %s listening on :%s%s store=%s retention=%sd", VERSION, server.server_address[1], cfg.path, cfg.store,
             cfg.retention_days)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        stop.set()
        server.server_close()


if __name__ == "__main__":
    main()
