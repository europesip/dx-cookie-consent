/*!
 * DX Cookie Consent, by EUROPESIP - adapter for Cookiebot (Usercentrics), SaaS. EXPERIMENTAL: not tested yet.
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Needs a Cookiebot account (Domain Group ID). Cookiebot runs in manual blocking mode and with its own Consent Mode
 * disabled, so the core keeps blocking, Consent Mode and integrations. The cookie list lives in the Cookiebot
 * dashboard (its scanner), not in the DX configuration.
 * Config: adapter: { name: 'cookiebot', cbid: '00000000-0000-0000-0000-000000000000',
 *                    categoryMap: { preferences: 'preferences', analytics: 'statistics', marketing: 'marketing' } }
 * Documented API: window.Cookiebot.consent.<category>, Cookiebot.renew(), Cookiebot.submitCustomConsent(),
 * events CookiebotOnConsentReady / CookiebotOnAccept / CookiebotOnDecline on window.
 */
(function (w) {
  'use strict';
  w.DXCookieConsent.registerAdapter('cookiebot', function (core, opts) {
    var map = opts.categoryMap || { preferences: 'preferences', analytics: 'statistics', marketing: 'marketing' };
    function read() {
      var o = {}, c = (w.Cookiebot && w.Cookiebot.consent) || {};
      core.categories().forEach(function (k) { o[k] = core.isReadOnly(k) || !!c[map[k] || k]; });
      return o;
    }
    function onDecision() { core.setConsent(read(), { action: core.consent() ? 'change' : 'first', source: 'cookiebot' }); }
    return {
      name: 'cookiebot',
      init: function () {
        if (!opts.cbid) return Promise.reject(new Error('adapter.cbid is required'));
        w.addEventListener('CookiebotOnAccept', onDecision);
        w.addEventListener('CookiebotOnDecline', onDecision);
        return new Promise(function (resolve, reject) {
          w.addEventListener('CookiebotOnConsentReady', function once() {
            w.removeEventListener('CookiebotOnConsentReady', once);
            if (w.Cookiebot.hasResponse && !core.consent()) core.setConsent(read(), { initial: true, source: 'cookiebot' });
            resolve();
          });
          core.loadScript('https://consent.cookiebot.com/uc.js', {
            id: 'Cookiebot', 'data-cbid': opts.cbid, 'data-blockingmode': 'manual', 'data-consentmode': 'disabled',
            'data-culture': core.language().toUpperCase()
          }).catch(reject);
        });
      },
      showBanner: function () { w.Cookiebot.show(); },
      showPreferences: function () { w.Cookiebot.renew(); },
      accept: function (cats) {
        // submitCustomConsent(preferences, statistics, marketing)
        w.Cookiebot.submitCustomConsent(!!cats.preferences, !!cats.analytics, !!cats.marketing);
      },
      reset: function () { w.Cookiebot.withdraw(); core.clearConsent(); }
    };
  });
})(window);
