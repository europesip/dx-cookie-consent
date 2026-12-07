/*!
 * DX Cookie Consent, by EUROPESIP - adapter for CookieYes, SaaS. EXPERIMENTAL: not tested yet.
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Needs a CookieYes account (site key of the "client_data" script). Turn off the CookieYes script blocking and
 * its Google Consent Mode in the dashboard: the core does both. The cookie list lives in the CookieYes dashboard.
 * Config: adapter: { name: 'cookieyes', siteKey: 'xxxxxxxx',
 *                    categoryMap: { preferences: 'functional', analytics: 'analytics', marketing: 'advertisement' } }
 * Documented API: getCkyConsent(), revisitCkyConsent(), event 'cookieyes_consent_update' on document.
 */
(function (w, d) {
  'use strict';
  w.DXCookieConsent.registerAdapter('cookieyes', function (core, opts) {
    var map = opts.categoryMap || { preferences: 'functional', analytics: 'analytics', marketing: 'advertisement' };
    function read() {
      var o = {}, c = (w.getCkyConsent && w.getCkyConsent().categories) || {};
      core.categories().forEach(function (k) { o[k] = core.isReadOnly(k) || !!c[map[k] || k]; });
      return o;
    }
    return {
      name: 'cookieyes',
      init: function () {
        if (!opts.siteKey) return Promise.reject(new Error('adapter.siteKey is required'));
        d.addEventListener('cookieyes_consent_update', function () {
          core.setConsent(read(), { action: core.consent() ? 'change' : 'first', source: 'cookieyes' });
        });
        return new Promise(function (resolve, reject) {
          d.addEventListener('cookieyes_banner_load', function () {
            var s = w.getCkyConsent && w.getCkyConsent();
            if (s && s.isUserActionCompleted && !core.consent()) core.setConsent(read(), { initial: true, source: 'cookieyes' });
            resolve();
          }, { once: true });
          core.loadScript('https://cdn-cookieyes.com/client_data/' + encodeURIComponent(opts.siteKey) + '/script.js', { id: 'cookieyes' }).catch(reject);
        });
      },
      showBanner: function () { w.revisitCkyConsent(); },
      showPreferences: function () { w.revisitCkyConsent(); }
      // no accept(): CookieYes has no documented API to set a custom decision; the placeholders open its banner instead
    };
  });
})(window, document);
