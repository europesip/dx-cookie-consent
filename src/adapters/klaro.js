/*!
 * DX Cookie Consent, by EUROPESIP - adapter for Klaro! (BSD-3-Clause, https://github.com/klaro-org/klaro-js)
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Each DX Cookie Consent category becomes one Klaro "service" (dxcc-<category>), so Klaro shows one switch per
 * category. Klaro stores its own cookie (klaro); the core keeps Consent Mode, integrations, blocking and events.
 * Config: adapter: { name: 'klaro', version, baseUrl, integrity: { js, css }, klaro: { ...extra Klaro options } }
 */
(function (w) {
  'use strict';
  var DEFAULT_VERSION = '0.7.21';
  var SRI = {
    js: 'sha384-Ic9lh4j2DStMyU7efUMc+JhotSEr4FuO24wWW401qG38mAPzx46ZGO464HmCsOmg',
    css: 'sha384-taFXrNMi1VZwc+Zky3cqPQ5bod5e1b2OIvxdRIOsdrP6eJlkh89oUgWoYAJfhCiY'
  };
  var PREFIX = 'dxcc-';

  w.DXCookieConsent.registerAdapter('klaro', function (core, opts) {
    var K = null, conf = null, manager = null, ready = false;
    var version = opts.version || DEFAULT_VERSION;
    var base = opts.baseUrl || ('https://cdn.jsdelivr.net/npm/klaro@' + version + '/dist/');
    var sri = opts.integrity || (version === DEFAULT_VERSION && !opts.baseUrl ? SRI : {});

    function read() {
      var o = {};
      core.categories().forEach(function (c) { o[c] = core.isReadOnly(c) || !!manager.getConsent(PREFIX + c); });
      return o;
    }

    function klaroConfig() {
      var cfg = core.config(), lang = core.language();
      var tr = { privacyPolicyUrl: core.policyUrl(), consentModal: { title: core.t('prefsTitle'), description: core.t('prefsIntro') },
        consentNotice: { description: core.t('bannerText').replace('{policy}', '').replace(/\s+\.$/, '.') + ' {privacyPolicy}', learnMore: core.t('configure') },
        privacyPolicy: { name: core.t('policyLinkText'), text: '{privacyPolicy}' },
        ok: core.t('acceptAll'), acceptAll: core.t('acceptAll'), acceptSelected: core.t('save'), decline: core.t('rejectAll'), close: core.t('close'),
        purposes: {} };
      var services = core.categories().map(function (c) {
        tr[PREFIX + c] = { title: core.categoryText(c, 'title'), description: core.categoryText(c, 'description') };
        tr.purposes[c] = core.categoryText(c, 'title');
        return {
          name: PREFIX + c, purposes: [c], required: core.isReadOnly(c), default: core.isReadOnly(c), optOut: false,
          cookies: ((cfg.categories[c] || {}).cookies || []).map(function (ck) {
            var n = typeof ck === 'string' ? ck : ck.name;
            return /\*/.test(n) ? new RegExp('^' + n.replace(/\*/g, '.*')) : n;
          })
        };
      });
      var translations = {}; translations[lang] = tr;
      var k = {
        version: 1, elementID: 'klaro', styling: { theme: ['light', 'bottom', 'wide'] },
        storageMethod: 'cookie', cookieName: opts.cookieName || 'klaro', cookieExpiresAfterDays: Math.min(cfg.maxAgeDays, 400),
        default: false, mustConsent: false, acceptAll: true, hideDeclineAll: false, hideLearnMore: false, noticeAsModal: false,
        htmlTexts: false, groupByPurpose: false, lang: lang, translations: translations, services: services
      };
      for (var key in (opts.klaro || {})) k[key] = opts.klaro[key];
      return k;
    }

    return {
      name: 'klaro',
      init: function () {
        core.loadCss(base + 'klaro.min.css', { integrity: sri.css, crossorigin: sri.css ? 'anonymous' : null });
        return core.loadScript(base + 'klaro-no-css.js', { integrity: sri.js, crossorigin: sri.js ? 'anonymous' : null }).then(function () {
          K = w.klaro;
          if (!K || !K.setup) throw new Error('Klaro not found');
          conf = klaroConfig();
          K.setup(conf);
          manager = K.getManager(conf);
          if (manager.confirmed) core.setConsent(read(), { initial: true, source: 'klaro' });
          manager.watch({
            update: function (obj, name) {
              if (name !== 'saveConsents') return;
              core.setConsent(read(), { action: core.consent() ? 'change' : 'first', source: 'klaro' });
            }
          });
          ready = true;
          if (core.isRtl()) { var e = document.getElementById('klaro'); if (e) e.setAttribute('dir', 'rtl'); }
        });
      },
      showBanner: function () { K.show(conf, false); },
      showPreferences: function () { K.show(conf, true); },
      accept: function (cats) {
        core.categories().forEach(function (c) { manager.updateConsent(PREFIX + c, !!cats[c]); });
        manager.saveAndApplyConsents();
      },
      reset: function () { manager.resetConsents(); core.clearConsent(); K.show(conf, false); },
      isReady: function () { return ready; }
    };
  });
})(window);
