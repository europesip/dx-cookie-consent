// SPDX-License-Identifier: MIT
// Copyright (c) 2026 EuropeSIP Communications, S.L.
// Fake matomo.js for the demo and the tests: no request leaves the browser. Records that it was loaded and, like the
// real tracker, writes the _pk_id cookie only when cookies are allowed (requireCookieConsent / setCookieConsentGiven).
(function () {
  var demo = window.__dxccDemo = window.__dxccDemo || {};
  demo.matomo = true;
  var needs = false, given = false;
  function sync() { if (!needs || given) document.cookie = '_pk_id.1.demo=x; path=/'; else document.cookie = '_pk_id.1.demo=; path=/; max-age=0'; }
  function run(cmd) {
    var name = cmd[0];
    if (name === 'requireCookieConsent') needs = true;
    else if (name === 'setCookieConsentGiven') given = true;
    else if (name === 'forgetCookieConsentGiven') given = false;
    (demo.matomoCalls = demo.matomoCalls || []).push(name);
    sync();
  }
  var q = window._paq || [];
  window._paq = { push: function () { for (var i = 0; i < arguments.length; i++) run(arguments[i]); } };
  q.forEach(run);
})();
