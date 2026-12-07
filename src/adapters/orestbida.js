/*!
 * DX Cookie Consent, by EUROPESIP - adapter for CookieConsent v3 by Orest Bida (MIT)
 * https://github.com/orestbida/cookieconsent
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * The CMP draws the banner and stores its own cookie (cc_cookie); the DX Cookie Consent core keeps doing Consent
 * Mode, integrations, script/iframe blocking and events, so the rest of the portal does not change.
 * Config: adapter: { name: 'orestbida', version, baseUrl, integrity: { js, css }, guiOptions, cookieName }
 */
(function (w) {
  'use strict';
  var DEFAULT_VERSION = '3.3.0';
  var SRI = { // only valid for DEFAULT_VERSION from jsDelivr
    js: 'sha384-IcEhyS/6Gw/4ltNrdjg54dtIIW42QAapmyUllUalmQ2Exmd8docXcuKnUVMIC7I6',
    css: 'sha384-J2G7WCDaSVMf7TcKzuKtLDOeYx0euWJAKBZwt+oKF3cTeiZUFc1B3OrsXktUVRXy'
  };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  w.DXCookieConsent.registerAdapter('orestbida', function (core, opts) {
    var CC = null;
    var version = opts.version || DEFAULT_VERSION;
    var base = opts.baseUrl || ('https://cdn.jsdelivr.net/npm/vanilla-cookieconsent@' + version + '/dist/');
    var sri = opts.integrity || (version === DEFAULT_VERSION && !opts.baseUrl ? SRI : {});

    function read() {
      var o = {};
      core.categories().forEach(function (c) { o[c] = core.isReadOnly(c) || CC.acceptedCategory(c); });
      return o;
    }

    function translations() {
      var cfg = core.config(), lang = core.language();
      var link = '<a href="' + esc(core.policyUrl()) + '">' + esc(core.t('policyLinkText')) + '</a>';
      var sections = [{ description: esc(core.t('prefsIntro')) + ' ' + link }];
      core.categories().forEach(function (c) {
        var list = (cfg.categories[c] || {}).cookies || [];
        var sec = { title: esc(core.categoryText(c, 'title')), description: esc(core.categoryText(c, 'description')), linkedCategory: c };
        if (list.length) {
          sec.cookieTable = {
            headers: { name: core.t('colName'), provider: core.t('colProvider'), purpose: core.t('colPurpose'), duration: core.t('colDuration') },
            body: list.map(function (ck) {
              if (typeof ck === 'string') ck = { name: ck };
              var loc = function (v) { return v && typeof v === 'object' ? (v[lang] || v[cfg.defaultLanguage] || '') : (v || ''); };
              return { name: esc(ck.name), provider: esc(loc(ck.provider)), purpose: esc(loc(ck.purpose)), duration: esc(loc(ck.duration)) };
            })
          };
        }
        sections.push(sec);
      });
      var tr = {};
      tr[lang] = {
        consentModal: {
          title: esc(core.t('bannerTitle')),
          description: esc(core.t('bannerText')).replace('{policy}', link),
          acceptAllBtn: core.t('acceptAll'),
          acceptNecessaryBtn: core.t('rejectAll'),
          showPreferencesBtn: core.t('configure')
        },
        preferencesModal: {
          title: core.t('prefsTitle'),
          acceptAllBtn: core.t('acceptAll'),
          acceptNecessaryBtn: core.t('rejectAll'),
          savePreferencesBtn: core.t('save'),
          closeIconLabel: core.t('close'),
          sections: sections
        }
      };
      return tr;
    }

    function ccConfig() {
      var cfg = core.config(), lang = core.language();
      var categories = {};
      core.categories().forEach(function (c) {
        var cookies = ((cfg.categories[c] || {}).cookies || []).map(function (ck) {
          var n = typeof ck === 'string' ? ck : ck.name;
          return { name: /\*/.test(n) ? new RegExp('^' + n.replace(/\*/g, '.*')) : n };
        });
        categories[c] = core.isReadOnly(c) ? { enabled: true, readOnly: true } : { enabled: false, autoClear: { cookies: cookies } };
      });
      return {
        revision: cfg.revision,
        manageScriptTags: false,          // the core handles <script type="text/plain" data-category>
        autoClearCookies: true,
        disablePageInteraction: false,    // no cookie wall
        hideFromBots: opts.hideFromBots !== false, // CookieConsent hides itself from crawlers (and from headless tests)
        cookie: { name: opts.cookieName || 'cc_cookie', expiresAfterDays: Math.min(cfg.maxAgeDays, 400), sameSite: 'Lax' },
        guiOptions: opts.guiOptions || {
          consentModal: { layout: 'box wide', position: 'bottom center', equalWeightButtons: true, flipButtons: false },
          preferencesModal: { layout: 'box', equalWeightButtons: true, flipButtons: false }
        },
        categories: categories,
        language: { default: lang, rtl: ['ar', 'he', 'fa', 'ur'], translations: translations() },
        onFirstConsent: function () { core.setConsent(read(), { action: 'first', source: 'orestbida' }); },
        onConsent: function () { if (!core.consent()) core.setConsent(read(), { initial: true, source: 'orestbida' }); },
        onChange: function () { core.setConsent(read(), { action: 'change', source: 'orestbida' }); }
      };
    }

    return {
      name: 'orestbida',
      init: function () {
        core.loadCss(base + 'cookieconsent.css', { integrity: sri.css, crossorigin: sri.css ? 'anonymous' : null });
        return core.loadScript(base + 'cookieconsent.umd.js', { integrity: sri.js, crossorigin: sri.js ? 'anonymous' : null }).then(function () {
          CC = w.CookieConsent;
          if (!CC || !CC.run) throw new Error('CookieConsent v3 not found');
          return CC.run(ccConfig());
        });
      },
      showBanner: function () { CC.show(true); },
      showPreferences: function () { CC.showPreferences(); },
      hidePreferences: function () { CC.hidePreferences(); },
      accept: function (cats) {
        var list = Object.keys(cats).filter(function (c) { return cats[c]; });
        CC.acceptCategory(list); // fires onFirstConsent / onChange, which call core.setConsent
        CC.hide(); CC.hidePreferences();
      },
      reset: function () { CC.reset(true); core.clearConsent(); return CC.run(ccConfig()); },
      setLanguage: function (l) { return CC.setLanguage(l, true); }
    };
  });
})(window);
