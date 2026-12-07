/*!
 * DX Cookie Consent, by EUROPESIP - v0.5.0
 * Cookie consent module for HCL DX (DX Compose / DX Core) portals.
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2026 EuropeSIP Communications, S.L.
 */
(function (w, d) {
  'use strict';

  if (w.DXCookieConsent && w.DXCookieConsent.__loaded) return; // rendered twice by WCM (head + foot): keep the first

  var VERSION = '0.5.0';
  var SCHEMA = 1;
  var DAY = 864e5;
  var BROWSER_COOKIE_CAP_DAYS = 400; // Chrome caps cookie lifetime at 400 days
  var RTL = ['ar', 'he', 'fa', 'ur'];

  // ---------------------------------------------------------------------------------------------------------------
  // Default texts (ES / EN / AR). Business users override any key per language with config.texts.<lang>.
  // ---------------------------------------------------------------------------------------------------------------
  var TEXTS = {
    es: {
      bannerTitle: 'Tu privacidad en este sitio',
      bannerText: 'Usamos cookies técnicas necesarias para que el sitio funcione. Con tu consentimiento usaremos también cookies de preferencias, analíticas y de marketing. Puedes aceptarlas, rechazarlas o elegir por categorías, y cambiar de opinión cuando quieras. Más información en la {policy}.',
      policyLinkText: 'Política de cookies',
      acceptAll: 'Aceptar todas',
      rejectAll: 'Rechazar todas',
      configure: 'Configurar',
      prefsTitle: 'Configuración de cookies',
      prefsIntro: 'Elige qué categorías de cookies permites. Las cookies técnicas son necesarias y no se pueden desactivar. Puedes cambiar tu elección en cualquier momento con el botón «Cookies» o el enlace del pie de página.',
      save: 'Guardar selección',
      close: 'Cerrar',
      alwaysOn: 'Siempre activas',
      showCookies: 'Ver las cookies ({n})',
      colName: 'Cookie',
      colProvider: 'Titular',
      colPurpose: 'Finalidad',
      colDuration: 'Duración',
      floatingLabel: 'Cookies',
      floatingAria: 'Configurar cookies',
      embedText: 'Este contenido de {service} usa cookies de la categoría «{category}». No se ha cargado porque no has dado tu consentimiento.',
      embedLoad: 'Cargar solo este contenido',
      embedAllow: 'Permitir «{category}»',
      bannerTextOptOut: 'Usamos cookies y tecnologías similares para que el sitio funcione y, salvo que te opongas, para analítica y publicidad. Puedes oponerte a la venta o el intercambio de tu información personal en cualquier momento. Más información en la {policy}.',
      bannerTextNotice: 'Este sitio usa cookies para funcionar y para medir su uso. Puedes configurarlas en cualquier momento. Más información en la {policy}.',
      ok: 'Aceptar',
      doNotSell: 'No vender ni compartir mi información personal',
      privacyChoices: 'Tus opciones de privacidad',
      gpcText: 'Hemos recibido tu señal Global Privacy Control (GPC) y la respetamos: no vendemos ni compartimos tu información personal.',
      transferText: 'Algunos proveedores (por ejemplo, Google) pueden tratar datos fuera de tu país. Solo ocurrirá si das tu consentimiento y con las garantías que exige la ley aplicable.',
      categories: {
        necessary: { title: 'Técnicas o necesarias', description: 'Imprescindibles para el funcionamiento del portal: sesión, seguridad, equilibrio de carga y la propia elección de cookies.' },
        preferences: { title: 'Preferencias', description: 'Recuerdan opciones como el idioma o la región para ofrecerte una experiencia personalizada.' },
        analytics: { title: 'Analíticas', description: 'Miden de forma agregada cómo se usa el sitio para mejorar contenidos y rendimiento.' },
        marketing: { title: 'Marketing', description: 'Permiten mostrar publicidad relevante y medir campañas, también en sitios de terceros, y cargar contenidos de redes sociales y vídeos.' }
      }
    },
    en: {
      bannerTitle: 'Your privacy on this site',
      bannerText: 'We use technical cookies that are necessary for the site to work. With your consent we will also use preference, analytics and marketing cookies. You can accept them, reject them or choose by category, and change your mind at any time. Find out more in our {policy}.',
      policyLinkText: 'Cookie Policy',
      acceptAll: 'Accept all',
      rejectAll: 'Reject all',
      configure: 'Configure',
      prefsTitle: 'Cookie settings',
      prefsIntro: 'Choose which cookie categories you allow. Technical cookies are necessary and cannot be switched off. You can change your choice at any time with the «Cookies» button or the link in the footer.',
      save: 'Save selection',
      close: 'Close',
      alwaysOn: 'Always active',
      showCookies: 'Show cookies ({n})',
      colName: 'Cookie',
      colProvider: 'Owner',
      colPurpose: 'Purpose',
      colDuration: 'Duration',
      floatingLabel: 'Cookies',
      floatingAria: 'Cookie settings',
      embedText: 'This {service} content uses cookies of the «{category}» category. It has not been loaded because you have not given your consent.',
      embedLoad: 'Load this content only',
      embedAllow: 'Allow «{category}»',
      bannerTextOptOut: 'We use cookies and similar technologies to run this site and, unless you opt out, for analytics and advertising. You can opt out of the sale or sharing of your personal information at any time. Find out more in our {policy}.',
      bannerTextNotice: 'This site uses cookies to work and to measure how it is used. You can configure them at any time. Find out more in our {policy}.',
      ok: 'OK',
      doNotSell: 'Do Not Sell or Share My Personal Information',
      privacyChoices: 'Your Privacy Choices',
      gpcText: 'We have received your Global Privacy Control (GPC) signal and honoured it: we do not sell or share your personal information.',
      transferText: 'Some providers (for example, Google) may process data outside your country. This only happens with your consent and with the safeguards required by the applicable law.',
      categories: {
        necessary: { title: 'Technical or necessary', description: 'Essential for the portal to work: session, security, load balancing and storing your cookie choice.' },
        preferences: { title: 'Preferences', description: 'Remember choices such as language or region to give you a personalised experience.' },
        analytics: { title: 'Analytics', description: 'Measure in aggregate how the site is used to improve content and performance.' },
        marketing: { title: 'Marketing', description: 'Show relevant advertising and measure campaigns, also on third-party sites, and load social media and video content.' }
      }
    },
    ar: {
      bannerTitle: 'خصوصيتك على هذا الموقع',
      bannerText: 'نستخدم ملفات تعريف الارتباط التقنية الضرورية لعمل الموقع. وبموافقتك سنستخدم أيضًا ملفات تعريف الارتباط الخاصة بالتفضيلات والتحليلات والتسويق. يمكنك قبولها أو رفضها أو الاختيار حسب الفئة، وتغيير رأيك في أي وقت. لمزيد من المعلومات راجع {policy}.',
      policyLinkText: 'سياسة ملفات تعريف الارتباط',
      acceptAll: 'قبول الكل',
      rejectAll: 'رفض الكل',
      configure: 'الإعدادات',
      prefsTitle: 'إعدادات ملفات تعريف الارتباط',
      prefsIntro: 'اختر فئات ملفات تعريف الارتباط التي تسمح بها. ملفات تعريف الارتباط التقنية ضرورية ولا يمكن تعطيلها. يمكنك تغيير اختيارك في أي وقت من زر «ملفات تعريف الارتباط» أو من الرابط في تذييل الصفحة.',
      save: 'حفظ الاختيار',
      close: 'إغلاق',
      alwaysOn: 'مفعّلة دائمًا',
      showCookies: 'عرض ملفات تعريف الارتباط ({n})',
      colName: 'ملف تعريف الارتباط',
      colProvider: 'المالك',
      colPurpose: 'الغرض',
      colDuration: 'المدة',
      floatingLabel: 'ملفات تعريف الارتباط',
      floatingAria: 'إعدادات ملفات تعريف الارتباط',
      embedText: 'يستخدم هذا المحتوى من {service} ملفات تعريف ارتباط من فئة «{category}». لم يتم تحميله لأنك لم تمنح موافقتك.',
      embedLoad: 'تحميل هذا المحتوى فقط',
      embedAllow: 'السماح بفئة «{category}»',
      bannerTextOptOut: 'نستخدم ملفات تعريف الارتباط والتقنيات المشابهة لتشغيل الموقع، وما لم تعترض، للتحليلات والإعلانات. يمكنك الاعتراض على بيع معلوماتك الشخصية أو مشاركتها في أي وقت. لمزيد من المعلومات راجع {policy}.',
      bannerTextNotice: 'يستخدم هذا الموقع ملفات تعريف الارتباط ليعمل ولقياس استخدامه. يمكنك ضبطها في أي وقت. لمزيد من المعلومات راجع {policy}.',
      ok: 'موافق',
      doNotSell: 'لا تبع معلوماتي الشخصية ولا تشاركها',
      privacyChoices: 'خيارات الخصوصية',
      gpcText: 'تلقّينا إشارة Global Privacy Control (GPC) الخاصة بك واحترمناها: لا نبيع معلوماتك الشخصية ولا نشاركها.',
      transferText: 'قد يعالج بعض المزوّدين (مثل Google) البيانات خارج بلدك. ولا يحدث ذلك إلا بموافقتك ومع الضمانات التي يشترطها القانون المعمول به.',
      categories: {
        necessary: { title: 'تقنية أو ضرورية', description: 'أساسية لعمل البوابة: الجلسة والأمان وموازنة الحمل وحفظ اختيارك بشأن ملفات تعريف الارتباط.' },
        preferences: { title: 'التفضيلات', description: 'تتذكر خيارات مثل اللغة أو المنطقة لتقديم تجربة مخصصة لك.' },
        analytics: { title: 'التحليلات', description: 'تقيس بشكل إجمالي كيفية استخدام الموقع لتحسين المحتوى والأداء.' },
        marketing: { title: 'التسويق', description: 'تعرض إعلانات ملائمة وتقيس الحملات، بما في ذلك على مواقع أخرى، وتحمّل محتوى الشبكات الاجتماعية ومقاطع الفيديو.' }
      }
    },
    pt: {
      bannerTitle: 'A sua privacidade neste site',
      bannerText: 'Usamos cookies técnicos necessários para o funcionamento do site. Com o seu consentimento usaremos também cookies de preferências, analíticos e de marketing. Pode aceitá-los, recusá-los ou escolher por categoria, e mudar de ideia quando quiser. Mais informações na {policy}.',
      bannerTextOptOut: 'Usamos cookies e tecnologias semelhantes para o funcionamento do site e, salvo oposição sua, para análise e publicidade. Pode opor-se à venda ou partilha das suas informações pessoais a qualquer momento. Mais informações na {policy}.',
      bannerTextNotice: 'Este site usa cookies para funcionar e medir a sua utilização. Pode configurá-los a qualquer momento. Mais informações na {policy}.',
      policyLinkText: 'Política de cookies',
      acceptAll: 'Aceitar todos',
      rejectAll: 'Recusar todos',
      configure: 'Configurar',
      ok: 'OK',
      doNotSell: 'Não vender nem partilhar as minhas informações pessoais',
      privacyChoices: 'As suas opções de privacidade',
      gpcText: 'Recebemos o seu sinal Global Privacy Control (GPC) e respeitámo-lo: não vendemos nem partilhamos as suas informações pessoais.',
      transferText: 'Alguns fornecedores (por exemplo, a Google) podem tratar dados fora do seu país. Isso só acontece com o seu consentimento e com as garantias exigidas pela lei aplicável.',
      prefsTitle: 'Configuração de cookies',
      prefsIntro: 'Escolha que categorias de cookies permite. Os cookies técnicos são necessários e não podem ser desativados. Pode mudar a sua escolha a qualquer momento com o botão «Cookies» ou a ligação no rodapé.',
      save: 'Guardar seleção',
      close: 'Fechar',
      alwaysOn: 'Sempre ativos',
      showCookies: 'Ver os cookies ({n})',
      colName: 'Cookie',
      colProvider: 'Titular',
      colPurpose: 'Finalidade',
      colDuration: 'Duração',
      floatingLabel: 'Cookies',
      floatingAria: 'Configurar cookies',
      embedText: 'Este conteúdo de {service} usa cookies da categoria «{category}». Não foi carregado porque não deu o seu consentimento.',
      embedLoad: 'Carregar só este conteúdo',
      embedAllow: 'Permitir «{category}»',
      categories: {
        necessary: { title: 'Técnicos ou necessários', description: 'Imprescindíveis para o funcionamento do portal: sessão, segurança, balanceamento de carga e a própria escolha de cookies.' },
        preferences: { title: 'Preferências', description: 'Lembram opções como o idioma ou a região para lhe oferecer uma experiência personalizada.' },
        analytics: { title: 'Analíticos', description: 'Medem de forma agregada como o site é usado para melhorar conteúdos e desempenho.' },
        marketing: { title: 'Marketing', description: 'Permitem mostrar publicidade relevante e medir campanhas, também em sites de terceiros, e carregar conteúdos de redes sociais e vídeos.' }
      }
    }
  };

  // ---------------------------------------------------------------------------------------------------------------
  // Jurisdiction profiles: the legal model of each region. Language is independent (Arabic text does not mean KSA).
  // model: 'opt-in' (nothing non-essential before consent), 'opt-out' (on by default, the visitor can opt out of
  // sale/sharing; GPC honoured), 'notice' (information only, categories on, configurable).
  // Not legal advice: each site owner reviews its profile with counsel (see docs/PERFILES.md).
  // ---------------------------------------------------------------------------------------------------------------
  var PROFILES = {
    'eu-gdpr': { model: 'opt-in', reject: true, reaskDays: 730, proofRetentionDays: 1096 },
    'uk': { model: 'opt-in', reject: true, reaskDays: 730, proofRetentionDays: 1096 },
    'us-opt-out': { model: 'opt-out', doNotSell: true, gpc: true, reaskDays: 365, proofRetentionDays: 730, saleCategories: ['analytics', 'marketing'] },
    'ksa-pdpl': { model: 'opt-in', reject: true, transferNotice: true, reaskDays: 730, proofRetentionDays: 1096, languages: ['ar', 'en'] },
    'uae': { model: 'opt-in', reject: true, transferNotice: true, reaskDays: 730, proofRetentionDays: 1096, languages: ['ar', 'en'] },
    'brazil-lgpd': { model: 'opt-in', reject: true, reaskDays: 730, proofRetentionDays: 1096, languages: ['pt', 'en'] },
    'notice-only': { model: 'notice', reaskDays: 365, proofRetentionDays: 365 }
  };
  // ISO 3166-1 alpha-2 -> profile, for jurisdiction 'auto'. Unknown or missing country -> the strictest (eu-gdpr).
  var EU = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH'.split(' ');
  var COUNTRY_PROFILES = { GB: 'uk', US: 'us-opt-out', SA: 'ksa-pdpl', AE: 'uae', BR: 'brazil-lgpd' };
  EU.forEach(function (c) { COUNTRY_PROFILES[c] = 'eu-gdpr'; });

  var DEFAULTS = {
    autoInit: true,
    language: null,               // null = <html lang>, then /es/ /en/ /ar/ in the URL, then defaultLanguage
    defaultLanguage: 'es',
    policyUrl: '/politica-de-cookies',  // string or { es: '...', en: '...' }
    revision: 1,                  // bump it when the policy or the cookie list changes: everybody is asked again
    maxAgeDays: 730,              // re-ask after this many days (AEPD: 24 months at most); if not set, the profile's
    jurisdiction: 'eu-gdpr',      // profile id (eu-gdpr, uk, us-opt-out, ksa-pdpl, uae, brazil-lgpd, notice-only,
                                  // or one of config.profiles), or 'auto' (by visitor country, see country)
    country: null,                // ISO 3166-1 alpha-2 for 'auto'; else <meta name="dxcc-country"> or <html data-dxcc-country>
    countryProfiles: {},          // overrides of the country -> profile map
    fallbackProfile: 'eu-gdpr',   // unknown country: the strictest
    profiles: {},                 // custom profiles or overrides: { custom: { model: 'opt-in', reject: true, ... } }
    countryEndpoint: null,        // optional: GET URL returning {"country":"US"} (consent service /consent/country)
    cookie: { name: 'dxcc_consent', domain: null, path: '/', sameSite: 'Lax', secure: null },
    categories: {
      necessary: { readOnly: true, cookies: [] },
      preferences: { cookies: [] },
      analytics: { cookies: [] },
      marketing: { cookies: [] }
    },
    ui: { floatingButton: true, floatingPosition: 'left', autoFocus: true, theme: 'light' },
    googleConsentMode: {
      enabled: true,
      // 'advanced': Google tags (gtm, ga4 integrations) load before the decision with every signal denied and send
      // cookieless pings; 'basic': nothing from Google until the analytics/marketing categories are accepted.
      // Legal note: the EDPB (Guidelines 2/2023 on Art. 5(3) ePrivacy) and the AEPD consider such requests in scope;
      // the site owner decides (see docs).
      mode: 'advanced',
      waitForUpdate: 500,
      adsDataRedaction: true,
      urlPassthrough: false,
      regions: [],                // [{ region: ['US-CA', 'US'], profile: 'us-opt-out' }]: extra region-specific defaults
      mapping: {
        analytics_storage: ['analytics'],
        ad_storage: ['marketing'],
        ad_user_data: ['marketing'],
        ad_personalization: ['marketing'],
        functionality_storage: ['preferences'],
        personalization_storage: ['preferences']
      }
    },
    integrations: {},
    reloadOnWithdraw: true,
    logEndpoint: null,
    consentEndpoint: null,        // e.g. '/consent': same-site consent service that re-issues the cookie from the server
                                  // (Safari ITP caps cookies written by JavaScript to 7 days) and keeps the proof of consent
    consentRefreshDays: 30,       // with consentEndpoint: ask the service to re-issue the cookie after this many days
    adapter: { name: 'builtin' },
    texts: {}
  };

  // ---------------------------------------------------------------------------------------------------------------
  // Small helpers
  // ---------------------------------------------------------------------------------------------------------------
  function isObj(o) { return o && typeof o === 'object' && !Array.isArray(o); }
  function merge(target) {
    for (var i = 1; i < arguments.length; i++) {
      var src = arguments[i];
      if (!isObj(src)) continue;
      for (var k in src) {
        if (!Object.prototype.hasOwnProperty.call(src, k)) continue;
        if (isObj(src[k])) target[k] = merge(isObj(target[k]) ? target[k] : {}, src[k]);
        else target[k] = src[k];
      }
    }
    return target;
  }
  function qsa(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }
  function el(tag, attrs, children) {
    var n = d.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) continue;
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    (children || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? d.createTextNode(c) : c); });
    return n;
  }
  function fmt(s, vars) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] !== undefined ? vars[k] : m; }); }
  function uuid() {
    if (w.crypto && w.crypto.randomUUID) return w.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }
  function emit(name, detail) {
    var ev;
    try { ev = new CustomEvent(name, { detail: detail }); }
    catch (e) { ev = d.createEvent('CustomEvent'); ev.initCustomEvent(name, false, false, detail); }
    d.dispatchEvent(ev);
  }
  function localized(v, lang, fallback) {
    if (isObj(v)) return v[lang] !== undefined ? v[lang] : (v[fallback] !== undefined ? v[fallback] : v[Object.keys(v)[0]]);
    return v;
  }

  // ---------------------------------------------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------------------------------------------
  var cfg = merge({}, DEFAULTS);
  var lang = 'es';
  var state = null;           // { id, revision, created, updated, categories: {cat: bool}, source }
  var adapter = null;
  var adapters = {};
  var loaded = {};            // integrations already loaded
  var ui = {};                // DOM references of the built-in banner
  var initialized = false;
  var observer = null;
  var profileId = 'eu-gdpr', profile = PROFILES['eu-gdpr'], country = null, gpc = false;
  var userMaxAge = false;

  function allProfiles() { return merge({}, PROFILES, cfg.profiles || {}); }
  function readCountry() {
    var c = cfg.country;
    if (!c) { var m = d.querySelector('meta[name="dxcc-country"]'); c = m && m.getAttribute('content'); }
    if (!c) c = d.documentElement.getAttribute('data-dxcc-country');
    if (!c) { try { c = w.sessionStorage.getItem('dxcc_country'); } catch (e) { c = null; } }
    c = (c || '').trim().toUpperCase();
    return /^[A-Z]{2}$/.test(c) ? c : null;
  }
  function resolveProfile(id) {
    var all = allProfiles();
    id = id || cfg.jurisdiction || 'eu-gdpr';
    country = null;
    if (id === 'auto') {
      country = readCountry();
      var map = merge({}, COUNTRY_PROFILES, cfg.countryProfiles || {});
      id = (country && map[country]) || cfg.fallbackProfile || 'eu-gdpr';
    }
    if (!all[id]) { if (w.console) console.warn('dxcc: unknown profile "' + id + '", using ' + (cfg.fallbackProfile || 'eu-gdpr')); id = cfg.fallbackProfile || 'eu-gdpr'; }
    profileId = id; profile = all[id];
    if (!userMaxAge && profile.reaskDays) cfg.maxAgeDays = profile.reaskDays;
    gpc = !!(profile.gpc && w.navigator && w.navigator.globalPrivacyControl === true);
  }
  function optIn() { return (profile.model || 'opt-in') === 'opt-in'; }
  // Categories before any decision in opt-out / notice profiles (GPC turns the sale/sharing categories off)
  function implicitCategories() {
    var o = {};
    categoryNames().forEach(function (c) { o[c] = true; });
    if (gpc) (profile.saleCategories || []).forEach(function (c) { o[c] = false; });
    return o;
  }

  function categoryNames() { return Object.keys(cfg.categories); }
  function isReadOnly(cat) { return !!(cfg.categories[cat] && cfg.categories[cat].readOnly); }

  function t(key, vars) {
    var own = cfg.texts[lang] || {};
    var base = TEXTS[lang] || TEXTS[cfg.defaultLanguage] || TEXTS.es;
    var v = own[key] !== undefined ? own[key] : base[key];
    if (v === undefined) v = TEXTS.en[key];
    return fmt(v === undefined ? key : v, vars);
  }
  function catText(cat, field) {
    var c = cfg.categories[cat] || {};
    var own = c[field] !== undefined ? localized(c[field], lang, cfg.defaultLanguage) : undefined;
    if (own !== undefined) return own;
    var tx = (cfg.texts[lang] && cfg.texts[lang].categories && cfg.texts[lang].categories[cat]) ||
      ((TEXTS[lang] || TEXTS.es).categories[cat]) || (TEXTS.en.categories[cat]) || {};
    return tx[field] || cat;
  }
  function policyUrl() { return localized(cfg.policyUrl, lang, cfg.defaultLanguage); }

  function detectLanguage() {
    var known = Object.keys(TEXTS).concat(Object.keys(cfg.texts || {}));
    var cand = [];
    if (cfg.language) cand.push(cfg.language);
    cand.push((d.documentElement.getAttribute('lang') || '').toLowerCase());
    var m = /^\/(?:[^/]+\/)*?([a-z]{2})(?:\/|$)/.exec(w.location.pathname);
    if (m) cand.push(m[1]);
    for (var i = 0; i < cand.length; i++) {
      var l = (cand[i] || '').split(/[-_]/)[0];
      if (l && known.indexOf(l) !== -1) return l;
    }
    return cfg.defaultLanguage;
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Storage: first-party cookie with schema, revision, consent id, dates and the decision per category
  // ---------------------------------------------------------------------------------------------------------------
  function readCookie(name) {
    var parts = d.cookie ? d.cookie.split(/;\s*/) : [];
    for (var i = 0; i < parts.length; i++) {
      var idx = parts[i].indexOf('=');
      if (parts[i].slice(0, idx) === name) {
        try { return decodeURIComponent(parts[i].slice(idx + 1)); } catch (e) { return null; }
      }
    }
    return null;
  }
  function writeCookie(name, value, days) {
    var c = cfg.cookie;
    var secure = c.secure === null ? w.location.protocol === 'https:' : !!c.secure;
    var s = name + '=' + encodeURIComponent(value) + '; Path=' + (c.path || '/') + '; SameSite=' + (c.sameSite || 'Lax');
    if (days !== undefined) s += '; Max-Age=' + Math.max(0, Math.floor(days * 86400));
    if (c.domain) s += '; Domain=' + c.domain;
    if (secure) s += '; Secure';
    d.cookie = s;
  }
  function deleteCookie(name) {
    var host = w.location.hostname;
    var domains = [null, host];
    var parts = host.split('.');
    for (var i = 1; i < parts.length - 1; i++) domains.push('.' + parts.slice(i).join('.'));
    domains.forEach(function (dom) {
      d.cookie = name + '=; Max-Age=0; Path=/' + (dom ? '; Domain=' + dom : '');
    });
  }
  function encode(s) {
    var c = {};
    categoryNames().forEach(function (k) { c[k] = s.categories[k] ? 1 : 0; });
    var o = { s: SCHEMA, r: s.revision, id: s.id, t0: s.created, t: s.updated, c: c, src: s.source, p: s.profile || profileId };
    if (s.issued) o.k = s.issued;   // last time the consent service issued the cookie (server side)
    return JSON.stringify(o);
  }
  function decode(raw) {
    try {
      var o = JSON.parse(raw);
      if (!o || o.s !== SCHEMA || !isObj(o.c)) return null;
      var cats = {};
      Object.keys(o.c).forEach(function (k) { cats[k] = !!o.c[k]; });
      return { id: o.id, revision: o.r, created: o.t0, updated: o.t, categories: cats, source: o.src || 'builtin', issued: o.k || 0, profile: o.p || null };
    } catch (e) { return null; }
  }
  function isValid(s) {
    if (!s) return false;
    if (s.revision !== cfg.revision) return false;                          // policy changed
    if (s.profile && s.profile !== profileId) return false;                 // another jurisdiction: ask again
    if (!s.updated || Date.now() - s.updated > cfg.maxAgeDays * DAY) return false; // too old: ask again
    var names = categoryNames();
    for (var i = 0; i < names.length; i++) if (!(names[i] in s.categories)) return false; // new category
    return true;
  }
  function persist(s) {
    var remaining = (s.updated + cfg.maxAgeDays * DAY - Date.now()) / DAY;
    // Sliding cookie: never above the browser cap; the re-ask date stays in the value (t), not in the cookie expiry.
    writeCookie(cfg.cookie.name, encode(s), Math.min(remaining, BROWSER_COOKIE_CAP_DAYS));
  }
  function loadStored() {
    var s = decode(readCookie(cfg.cookie.name));
    if (!isValid(s)) return null;
    if (cfg.consentEndpoint) {
      // The service owns the expiry: rewriting the cookie from JavaScript would downgrade it to 7 days in Safari.
      // Ask the service to re-issue it from time to time so the 24 months stay reachable despite the 400-day cap.
      if (!s.issued || Date.now() - s.issued > cfg.consentRefreshDays * DAY) sendConsent(s, 'refresh');
    } else persist(s);   // refresh the expiry so the 24 months are reachable despite the 400-day cap
    return s;
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Google Consent Mode v2
  // ---------------------------------------------------------------------------------------------------------------
  function gtag() { w.dataLayer = w.dataLayer || []; w.dataLayer.push(arguments); }
  function gcmSignals(cats) {
    var out = {}, map = cfg.googleConsentMode.mapping;
    Object.keys(map).forEach(function (signal) {
      var needed = map[signal];
      out[signal] = needed.every(function (c) { return cats && cats[c]; }) ? 'granted' : 'denied';
    });
    out.security_storage = 'granted';
    return out;
  }
  function gcmDefault() {
    var g = cfg.googleConsentMode;
    if (!g.enabled) return;
    if (typeof w.gtag !== 'function') w.gtag = gtag;
    var all = allProfiles();
    (g.regions || []).forEach(function (r) {
      var pr = all[r.profile]; if (!pr || !r.region || !r.region.length) return;
      var cats = {}; categoryNames().forEach(function (c) { cats[c] = pr.model !== 'opt-in'; });
      var sig = gcmSignals(pr.model === 'opt-in' ? null : cats); sig.region = r.region;
      if (g.waitForUpdate) sig.wait_for_update = g.waitForUpdate;
      w.gtag('consent', 'default', sig);
    });
    var def = gcmSignals(optIn() ? null : implicitCategories());
    if (g.waitForUpdate) def.wait_for_update = g.waitForUpdate;
    w.gtag('consent', 'default', def);
    if (g.adsDataRedaction) w.gtag('set', 'ads_data_redaction', true);
    if (g.urlPassthrough) w.gtag('set', 'url_passthrough', true);
  }
  function gcmUpdate(cats) {
    if (!cfg.googleConsentMode.enabled) return;
    w.gtag('consent', 'update', gcmSignals(cats));
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Integrations: GA4, GTM, Matomo, Clarity, Meta Pixel, LinkedIn Insight (declarative, loaded only with consent)
  // ---------------------------------------------------------------------------------------------------------------
  function loadScript(src, attrs) {
    return new Promise(function (resolve, reject) {
      var s = d.createElement('script');
      s.src = src; s.async = true;
      if (attrs) for (var k in attrs) if (attrs[k]) s.setAttribute(k, attrs[k]);
      s.onload = function () { resolve(s); };
      s.onerror = function () { reject(new Error('dxcc: cannot load ' + src)); };
      (d.head || d.documentElement).appendChild(s);
    });
  }
  function loadCss(href, attrs) {
    var l = d.createElement('link');
    l.rel = 'stylesheet'; l.href = href;
    if (attrs) for (var k in attrs) if (attrs[k]) l.setAttribute(k, attrs[k]);
    d.head.appendChild(l);
    return l;
  }

  var INTEGRATIONS = {
    gtm: {
      category: ['analytics'],
      load: function (o) {
        w.dataLayer = w.dataLayer || [];
        w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
        return loadScript(o.src || ('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(o.id)));
      }
    },
    ga4: {
      category: ['analytics'],
      load: function (o) {
        if (typeof w.gtag !== 'function') w.gtag = gtag;
        w.gtag('js', new Date());
        w.gtag('config', o.id, o.config || {});
        return loadScript(o.src || ('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(o.id)));
      }
    },
    matomo: {
      category: ['analytics'],
      load: function (o, cats) {
        var p = w._paq = w._paq || [];
        var base = o.url.replace(/\/?$/, '/');
        // Cookieless mode (opt-in): Matomo tracks without cookies until setCookieConsentGiven (see matomoConsent)
        if (o.cookieless) { p.push(['requireCookieConsent']); if (allowed(cats, o.category || ['analytics'])) p.push(['setCookieConsentGiven']); }
        p.push(['trackPageView']); p.push(['enableLinkTracking']);
        p.push(['setTrackerUrl', base + 'matomo.php']); p.push(['setSiteId', String(o.siteId)]);
        return loadScript(o.src || (base + 'matomo.js'));
      }
    },
    clarity: {
      category: ['analytics'],
      load: function (o, cats) {
        w.clarity = w.clarity || function () { (w.clarity.q = w.clarity.q || []).push(arguments); };
        w.clarity('consentv2', { ad_Storage: cats.marketing ? 'granted' : 'denied', analytics_Storage: 'granted' });
        return loadScript(o.src || ('https://www.clarity.ms/tag/' + encodeURIComponent(o.id)));
      }
    },
    metaPixel: {
      category: ['marketing'],
      load: function (o) {
        if (!w.fbq) {
          var n = w.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
          if (!w._fbq) w._fbq = n;
          n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
        }
        w.fbq('consent', 'grant'); w.fbq('init', String(o.id)); w.fbq('track', 'PageView');
        return loadScript(o.src || 'https://connect.facebook.net/en_US/fbevents.js');
      }
    },
    linkedin: {
      category: ['marketing'],
      load: function (o) {
        w._linkedin_partner_id = String(o.partnerId);
        w._linkedin_data_partner_ids = w._linkedin_data_partner_ids || [];
        w._linkedin_data_partner_ids.push(String(o.partnerId));
        return loadScript(o.src || 'https://snap.licdn.com/li.lms-analytics/insight.min.js');
      }
    }
  };

  function allowed(cats, required) {
    var list = Array.isArray(required) ? required : String(required || '').split(/[\s,]+/);
    return list.filter(Boolean).every(function (c) { return isReadOnly(c) || (cats && cats[c]); });
  }

  var GOOGLE_TAGS = ['gtm', 'ga4'];   // tags that honour Consent Mode and may run cookieless in advanced mode
  function advancedMode() { var g = cfg.googleConsentMode || {}; return !!g.enabled && g.mode !== 'basic'; }
  // Integrations that run before the decision without cookies: Google tags in advanced mode, Matomo with cookieless
  function cookielessIntegration(name) {
    var o = (cfg.integrations || {})[name];
    if (!o || o.enabled === false) return false;
    if (name === 'matomo') return !!o.cookieless;
    return advancedMode() && GOOGLE_TAGS.indexOf(name) !== -1;
  }
  function anyCookieless() { return Object.keys(cfg.integrations || {}).some(cookielessIntegration); }
  // Matomo cookieless mode: cookie consent follows the analytics category on every page and every decision
  function matomoConsent(cats) {
    var o = (cfg.integrations || {}).matomo;
    if (!o || !o.cookieless || !loaded.matomo) return;
    var p = w._paq = w._paq || [];
    p.push([allowed(cats, o.category || INTEGRATIONS.matomo.category) ? 'setCookieConsentGiven' : 'forgetCookieConsentGiven']);
  }

  function runIntegrations(cats) {
    var conf = cfg.integrations || {};
    Object.keys(conf).forEach(function (name) {
      var o = conf[name], def = INTEGRATIONS[name];
      if (!o || o.enabled === false || !def || loaded[name]) return;
      var cookieless = cookielessIntegration(name);
      if (!cookieless && !allowed(cats, o.category || def.category)) return;
      loaded[name] = true;
      def.load(o, cats).catch(function (e) { if (w.console) console.warn(e.message); });
    });
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Declarative blocking: <script type="text/plain" data-category="...">, iframes/img with data-src, video embeds
  // ---------------------------------------------------------------------------------------------------------------
  function activateScript(s) {
    var n = d.createElement('script');
    for (var i = 0; i < s.attributes.length; i++) {
      var a = s.attributes[i];
      if (['type', 'data-src', 'data-type', 'src'].indexOf(a.name) === -1) n.setAttribute(a.name, a.value);
    }
    n.setAttribute('data-dxcc-executed', '');
    n.type = s.getAttribute('data-type') || 'text/javascript';
    var src = s.getAttribute('data-src') || s.getAttribute('src');
    if (src) { n.async = false; n.src = src; } else n.text = s.text;
    s.parentNode.replaceChild(n, s);
  }

  function serviceName(node) {
    var sv = node.getAttribute('data-service');
    if (sv) return sv === 'youtube' ? 'YouTube' : sv === 'vimeo' ? 'Vimeo' : sv;
    try { return new URL(node.getAttribute('data-src'), w.location.href).hostname; } catch (e) { return ''; }
  }

  function embedUrl(node) {
    var sv = node.getAttribute('data-service'), id = node.getAttribute('data-video-id');
    if (sv === 'youtube' && id) return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
    if (sv === 'vimeo' && id) return 'https://player.vimeo.com/video/' + encodeURIComponent(id) + '?dnt=1&autoplay=1';
    return node.getAttribute('data-src');
  }

  function loadEmbed(node) {
    var ph = node.__dxccPlaceholder;
    if (node.tagName === 'IFRAME' || node.tagName === 'IMG' || node.tagName === 'VIDEO') {
      node.src = node.getAttribute('data-src');
      node.removeAttribute('hidden');
    } else {
      var f = el('iframe', {
        src: embedUrl(node), title: node.getAttribute('data-title') || serviceName(node),
        allow: 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen',
        allowfullscreen: true, loading: 'lazy', referrerpolicy: 'strict-origin-when-cross-origin', 'class': 'dxcc-embed-frame'
      });
      node.appendChild(f);
    }
    node.setAttribute('data-dxcc-loaded', '');
    if (ph && ph.parentNode) ph.parentNode.removeChild(ph);
    node.__dxccPlaceholder = null;
  }

  function placeholder(node) {
    if (node.__dxccPlaceholder) return;
    var cat = (node.getAttribute('data-category') || '').split(/[\s,]+/)[0];
    var vars = { service: serviceName(node) || 'terceros', category: catText(cat, 'title') };
    var ph = el('div', { 'class': 'dxcc-placeholder', role: 'region', 'aria-label': vars.service, dir: RTL.indexOf(lang) !== -1 ? 'rtl' : 'ltr', lang: lang }, [
      el('p', { text: t('embedText', vars) }),
      el('div', { 'class': 'dxcc-placeholder-actions' }, [
        el('button', { type: 'button', 'class': 'dxcc-btn dxcc-btn--primary', text: t('embedLoad'), onclick: function () { loadEmbed(node); } }),
        el('button', { type: 'button', 'class': 'dxcc-btn dxcc-btn--secondary', text: t('embedAllow', vars), onclick: function () { grantCategory(cat); } })
      ])
    ]);
    var thumb = node.getAttribute('data-thumbnail'); // local image only: an i.ytimg.com thumbnail would already be a third-party request
    if (thumb) ph.style.backgroundImage = 'url("' + thumb.replace(/"/g, '') + '")';
    node.__dxccPlaceholder = ph;
    if (node.tagName === 'IFRAME' || node.tagName === 'IMG' || node.tagName === 'VIDEO') {
      node.setAttribute('hidden', '');
      node.parentNode.insertBefore(ph, node);
    } else node.appendChild(ph);
  }

  function processDom(root) {
    var cats = state ? state.categories : null;
    root = root || d;
    qsa('script[type="text/plain"][data-category]:not([data-dxcc-executed])', root).forEach(function (s) {
      if (allowed(cats, s.getAttribute('data-category'))) activateScript(s);
    });
    qsa('[data-category][data-src]:not(script):not([data-dxcc-loaded]), .dxcc-embed[data-category]:not([data-dxcc-loaded])', root).forEach(function (n) {
      if (allowed(cats, n.getAttribute('data-category'))) loadEmbed(n); else placeholder(n);
    });
  }

  function observe() {
    if (observer || !w.MutationObserver) return;
    // Script Applications and portlets may render after DOMContentLoaded: process what they add as well
    observer = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1 || (n.closest && n.closest('.dxcc-root, .dxcc-placeholder'))) return;
          if (n.matches && (n.matches('[data-category]') || n.querySelector('[data-category]'))) processDom(n.parentNode || d);
        });
      });
    });
    observer.observe(d.documentElement, { childList: true, subtree: true });
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Applying a decision
  // ---------------------------------------------------------------------------------------------------------------
  function normalize(cats) {
    var out = {};
    categoryNames().forEach(function (c) { out[c] = isReadOnly(c) ? true : !!(cats && cats[c]); });
    return out;
  }

  function withdrawn(prev, next) {
    if (!prev) return [];
    return categoryNames().filter(function (c) { return prev[c] && !next[c]; });
  }

  function cleanCookies(cats) {
    cats.forEach(function (c) {
      ((cfg.categories[c] || {}).cookies || []).forEach(function (ck) {
        var name = typeof ck === 'string' ? ck : ck.name;
        if (!name) return;
        if (/[*]/.test(name) || (ck.regex)) {
          var re = ck.regex ? new RegExp(ck.regex) : new RegExp('^' + name.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
          (d.cookie ? d.cookie.split(/;\s*/) : []).forEach(function (p) { var n = p.split('=')[0]; if (re.test(n)) deleteCookie(n); });
        } else deleteCookie(name);
      });
    });
  }

  function apply(cats, meta) {
    meta = meta || {};
    var prev = state ? state.categories : null;
    var next = normalize(cats);
    var first = !state;
    var now = Date.now();
    state = {
      id: (state && state.id) || meta.id || uuid(),
      revision: cfg.revision,
      created: (state && state.created) || meta.created || now,
      updated: meta.updated || now,
      categories: next,
      source: meta.source || (adapter && adapter.name) || 'builtin',
      issued: meta.issued || 0,
      profile: profileId,
      implicit: !!meta.implicit     // opt-out / notice default, not a decision of the visitor (never stored)
    };
    if (meta.persist !== false) persist(state);
    gcmUpdate(next);
    var lost = withdrawn(prev, next);
    if (lost.length) cleanCookies(lost);
    // A new decision also removes cookies of every refused category that a previous banner or tag left behind
    if (!meta.initial) cleanCookies(categoryNames().filter(function (c) { return !next[c] && lost.indexOf(c) === -1; }));
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: 'dxcc_consent_update', dxcc_categories: next });
    var matomoBefore = !!loaded.matomo;
    runIntegrations(next);
    if (matomoBefore && !meta.initial) matomoConsent(next);
    processDom(d);
    var detail = { consent: api.getConsent(), changed: lost, first: first, initial: !!meta.initial };
    if (!meta.initial) {
      log(state, meta.action);
      var sent = meta.persist !== false ? sendConsent(state, meta.action) : null;
      emit('dxcc:changed', detail);
      emit('consent:changed', detail);
      if (lost.length && cfg.reloadOnWithdraw) {
        // Scripts already running cannot be unloaded: reload so the page restarts without them (after the consent
        // service has answered, so its Set-Cookie is not lost; at most 1.5 s)
        var reload = function () { w.location.reload(); };
        if (sent) Promise.race([sent, new Promise(function (r) { setTimeout(r, 1500); })]).then(reload, reload);
        else setTimeout(reload, 50);
      }
    }
    return detail;
  }

  function log(s, action) {
    if (!cfg.logEndpoint) return;
    var body = JSON.stringify({
      consentId: s.id, revision: s.revision, created: new Date(s.created).toISOString(), updated: new Date(s.updated).toISOString(),
      categories: s.categories, action: action || 'save', source: s.source, language: lang, url: w.location.href,
      profile: s.profile || profileId, country: country, gpc: gpc,
      userAgent: navigator.userAgent, module: 'dx-cookie-consent/' + VERSION
    });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(cfg.logEndpoint, new Blob([body], { type: 'application/json' }))) return;
      w.fetch && w.fetch(cfg.logEndpoint, { method: 'POST', body: body, headers: { 'Content-Type': 'application/json' }, keepalive: true, credentials: 'same-origin' });
    } catch (e) { /* the decision is stored in the cookie anyway */ }
  }

  // Consent service (consentEndpoint): same-site POST; the answer carries Set-Cookie with the same record, issued by
  // the server (not capped by Safari ITP), and the service keeps the proof of consent. Without it everything works.
  function sendConsent(s, action) {
    if (!cfg.consentEndpoint || !w.fetch) return null;
    var body = JSON.stringify({
      consentId: s.id, revision: s.revision, created: s.created, updated: s.updated, categories: s.categories,
      action: action || 'custom', source: s.source, language: lang, module: 'dx-cookie-consent/' + VERSION,
      profile: s.profile || profileId, gpc: gpc,
      maxAgeDays: cfg.maxAgeDays
    });
    try {
      return w.fetch(cfg.consentEndpoint, {
        method: 'POST', body: body, credentials: 'same-origin', keepalive: true, cache: 'no-store',
        headers: { 'Content-Type': 'application/json' }
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        var fresh = decode(readCookie(cfg.cookie.name));
        if (state && fresh && fresh.id === state.id) state.issued = fresh.issued;
        emit('dxcc:stored', { ok: true, action: action });
        return true;
      }).catch(function (e) {
        if (w.console) console.warn('dxcc: consent service not available (' + (e && e.message) + '); the decision stays in the browser');
        emit('dxcc:stored', { ok: false, action: action });
        return false;
      });
    } catch (e) { return null; }
  }

  function grantCategory(cat) {
    var cats = merge({}, state ? state.categories : {});
    cats[cat] = true;
    decide(cats, 'embed');
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Built-in banner (first layer) and preferences dialog (second layer)
  // ---------------------------------------------------------------------------------------------------------------
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary, [tabindex]:not([tabindex="-1"])';

  function policyParagraph(text, id) {
    var parts = text.split('{policy}');
    var p = el('p', { id: id, 'class': 'dxcc-text' }, [parts[0]]);
    if (parts.length > 1) {
      p.appendChild(el('a', { href: policyUrl(), 'class': 'dxcc-link', text: t('policyLinkText') }));
      p.appendChild(d.createTextNode(parts.slice(1).join('')));
    }
    return p;
  }

  function cookieTable(cat) {
    var list = (cfg.categories[cat] || {}).cookies || [];
    if (!list.length) return null;
    var rows = list.map(function (ck) {
      if (typeof ck === 'string') ck = { name: ck };
      return el('tr', null, [
        el('th', { scope: 'row', text: ck.name }),
        el('td', { text: localized(ck.provider, lang, cfg.defaultLanguage) || '' }),
        el('td', { text: localized(ck.purpose, lang, cfg.defaultLanguage) || '' }),
        el('td', { text: localized(ck.duration, lang, cfg.defaultLanguage) || '' })
      ]);
    });
    return el('details', { 'class': 'dxcc-details' }, [
      el('summary', { text: t('showCookies', { n: list.length }) }),
      el('div', { 'class': 'dxcc-table-wrap' }, [
        el('table', { 'class': 'dxcc-table' }, [
          el('thead', null, [el('tr', null, [
            el('th', { scope: 'col', text: t('colName') }), el('th', { scope: 'col', text: t('colProvider') }),
            el('th', { scope: 'col', text: t('colPurpose') }), el('th', { scope: 'col', text: t('colDuration') })
          ])]),
          el('tbody', null, rows)
        ])
      ])
    ]);
  }

  // Cookie Policy page: <div data-dxcc-cookie-table></div> (all categories) or data-dxcc-cookie-table="analytics".
  // The table comes from the same configuration as the banner, so the policy and the banner never disagree.
  function renderPolicyTables() {
    qsa('[data-dxcc-cookie-table]:not([data-dxcc-rendered])').forEach(function (host) {
      var only = host.getAttribute('data-dxcc-cookie-table');
      var wrap = el('div', { 'class': 'dxcc-policy', dir: RTL.indexOf(lang) !== -1 ? 'rtl' : 'ltr', lang: lang });
      categoryNames().filter(function (c) { return !only || only === c; }).forEach(function (c) {
        wrap.appendChild(el('h3', { text: catText(c, 'title') }));
        wrap.appendChild(el('p', { text: catText(c, 'description') }));
        var det = cookieTable(c);
        if (det) { var tbl = det.querySelector('.dxcc-table-wrap'); wrap.appendChild(tbl); }
      });
      host.appendChild(wrap);
      host.setAttribute('data-dxcc-rendered', '');
    });
  }

  function buildUi() {
    if (ui.root) ui.root.parentNode && ui.root.parentNode.removeChild(ui.root);
    ui = {};
    var dir = RTL.indexOf(lang) !== -1 ? 'rtl' : 'ltr';
    var root = el('div', { 'class': 'dxcc-root dxcc-theme-' + (cfg.ui.theme || 'light'), dir: dir, lang: lang });

    // First layer: not modal, no overlay, the page stays usable (no cookie wall)
    var banner = el('section', {
      'class': 'dxcc-banner', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'dxcc-banner-title',
      'aria-describedby': 'dxcc-banner-text', tabindex: '-1', hidden: true
    }, [
      el('h2', { id: 'dxcc-banner-title', 'class': 'dxcc-title', text: t('bannerTitle') }),
      policyParagraph(t(profile.model === 'opt-out' ? 'bannerTextOptOut' : profile.model === 'notice' ? 'bannerTextNotice' : 'bannerText'), 'dxcc-banner-text'),
      profile.transferNotice ? el('p', { 'class': 'dxcc-text dxcc-transfer', text: t('transferText') }) : null,
      gpc ? el('p', { 'class': 'dxcc-text dxcc-gpc', role: 'status', text: t('gpcText') }) : null,
      el('div', { 'class': 'dxcc-actions' }, bannerButtons())
    ]);

    // Second layer: modal dialog with a toggle and the cookie table per category
    var cats = categoryNames().map(function (c) {
      var titleId = 'dxcc-cat-' + c, descId = 'dxcc-cat-desc-' + c;
      var control = isReadOnly(c)
        ? el('span', { 'class': 'dxcc-always', text: t('alwaysOn') })
        : el('label', { 'class': 'dxcc-switch' }, [
          el('input', { type: 'checkbox', role: 'switch', 'data-dxcc-category': c, 'aria-labelledby': titleId, 'aria-describedby': descId }),
          el('span', { 'class': 'dxcc-slider', 'aria-hidden': 'true' })
        ]);
      return el('div', { 'class': 'dxcc-cat' }, [
        el('div', { 'class': 'dxcc-cat-head' }, [el('h3', { id: titleId, text: catText(c, 'title') }), control]),
        el('p', { id: descId, 'class': 'dxcc-cat-desc', text: catText(c, 'description') }),
        cookieTable(c)
      ]);
    });
    var modal = el('div', { 'class': 'dxcc-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dxcc-prefs-title', tabindex: '-1' }, [
      el('div', { 'class': 'dxcc-modal-head' }, [
        el('h2', { id: 'dxcc-prefs-title', 'class': 'dxcc-title', text: t('prefsTitle') }),
        el('button', { type: 'button', 'class': 'dxcc-close', 'aria-label': t('close'), text: '×', onclick: function () { api.hidePreferences(); } })
      ]),
      el('div', { 'class': 'dxcc-modal-body' }, [policyParagraph(t('prefsIntro') + ' {policy}', 'dxcc-prefs-intro')].concat(cats)),
      el('div', { 'class': 'dxcc-actions dxcc-modal-foot' }, [
        el('button', { type: 'button', 'class': 'dxcc-btn dxcc-btn--primary', 'data-dxcc-action': 'reject', text: t('rejectAll'), onclick: function () { api.rejectAll(); } }),
        el('button', { type: 'button', 'class': 'dxcc-btn dxcc-btn--primary', 'data-dxcc-action': 'accept', text: t('acceptAll'), onclick: function () { api.acceptAll(); } }),
        el('button', { type: 'button', 'class': 'dxcc-btn dxcc-btn--secondary', 'data-dxcc-action': 'save', text: t('save'), onclick: function () { api.savePreferences(); } })
      ])
    ]);
    var backdrop = el('div', { 'class': 'dxcc-backdrop', hidden: true }, [modal]);
    backdrop.addEventListener('keydown', trapKeys);
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) api.hidePreferences(); });

    var fab = null;
    if (cfg.ui.floatingButton) {
      fab = el('button', {
        type: 'button', 'class': 'dxcc-fab dxcc-fab--' + (cfg.ui.floatingPosition || 'left'), 'aria-label': t('floatingAria'),
        hidden: true, onclick: function (e) { api.showPreferences(e.currentTarget); }
      }, [svgIcon(), el('span', { text: profile.model === 'opt-out' ? t('privacyChoices') : t('floatingLabel') })]);
    }
    root.appendChild(banner); root.appendChild(backdrop); if (fab) root.appendChild(fab);
    // First in the body so keyboard and screen-reader users reach it before the page content
    d.body.insertBefore(root, d.body.firstChild);
    ui = { root: root, banner: banner, backdrop: backdrop, modal: modal, fab: fab };
  }

  // First-layer buttons per legal model. Opt-in: reject and accept equally prominent (AEPD, EDPB). Opt-out (US):
  // «Do Not Sell or Share My Personal Information» next to OK. Notice: OK and configure.
  function bannerButtons() {
    var cfgBtn = el('button', { type: 'button', 'class': 'dxcc-btn dxcc-btn--secondary', 'data-dxcc-action': 'configure', text: t('configure'), onclick: function (e) { api.showPreferences(e.currentTarget); } });
    if (profile.model === 'opt-out') return [
      el('button', { type: 'button', 'class': 'dxcc-btn dxcc-btn--primary', 'data-dxcc-action': 'do-not-sell', text: t('doNotSell'), onclick: function () { api.doNotSell(); } }),
      el('button', { type: 'button', 'class': 'dxcc-btn dxcc-btn--primary', 'data-dxcc-action': 'ok', text: t('ok'), onclick: function () { api.acceptDefaults(); } }),
      cfgBtn];
    if (profile.model === 'notice') return [
      el('button', { type: 'button', 'class': 'dxcc-btn dxcc-btn--primary', 'data-dxcc-action': 'ok', text: t('ok'), onclick: function () { api.acceptDefaults(); } }),
      cfgBtn];
    return [
      el('button', { type: 'button', 'class': 'dxcc-btn dxcc-btn--primary', 'data-dxcc-action': 'reject', text: t('rejectAll'), onclick: function () { api.rejectAll(); } }),
      el('button', { type: 'button', 'class': 'dxcc-btn dxcc-btn--primary', 'data-dxcc-action': 'accept', text: t('acceptAll'), onclick: function () { api.acceptAll(); } }),
      cfgBtn];
  }

  function svgIcon() {
    var ns = 'http://www.w3.org/2000/svg';
    var s = d.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
    var p = d.createElementNS(ns, 'path');
    p.setAttribute('d', 'M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5Zm-3.5 7a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm7 6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm-6 2a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z');
    p.setAttribute('fill', 'currentColor');
    s.appendChild(p);
    return s;
  }

  function trapKeys(e) {
    if (ui.backdrop.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); api.hidePreferences(); return; }
    if (e.key !== 'Tab') return;
    var f = qsa(FOCUSABLE, ui.modal).filter(function (n) { return n.offsetParent !== null || n === d.activeElement; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (d.activeElement === first || d.activeElement === ui.modal)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function showBanner() {
    if (!ui.banner) return;
    ui.banner.hidden = false;
    if (ui.fab) ui.fab.hidden = true;
    if (cfg.ui.autoFocus) ui.banner.focus({ preventScroll: true });
    emit('dxcc:banner', { visible: true });
  }
  function hideBanner() {
    if (!ui.banner) return;
    ui.banner.hidden = true;
    if (ui.fab) ui.fab.hidden = false;
  }

  function builtinAdapter() {
    return {
      name: 'builtin',
      init: function () {
        buildUi();
        if (state && !state.implicit) hideBanner(); else showBanner();
        return Promise.resolve();
      },
      showBanner: showBanner,
      showPreferences: function (opener) {
        ui.opener = opener || d.activeElement;
        var cats = state ? state.categories : {};
        qsa('input[data-dxcc-category]', ui.modal).forEach(function (i) { i.checked = !!cats[i.getAttribute('data-dxcc-category')]; });
        ui.backdrop.hidden = false;
        d.documentElement.classList.add('dxcc-modal-open');
        ui.modal.focus();
        emit('dxcc:preferences', { visible: true });
      },
      hidePreferences: function () {
        ui.backdrop.hidden = true;
        d.documentElement.classList.remove('dxcc-modal-open');
        var back = ui.opener && d.contains(ui.opener) && !ui.opener.closest('[hidden]') ? ui.opener : (state ? ui.fab : ui.banner);
        if (back) back.focus();
      },
      selected: function () {
        var cats = {};
        qsa('input[data-dxcc-category]', ui.modal).forEach(function (i) { cats[i.getAttribute('data-dxcc-category')] = i.checked; });
        return cats;
      },
      decided: function () { hideBanner(); if (!ui.backdrop.hidden) this.hidePreferences(); }
    };
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------------------------------------------
  function decide(cats, action) {
    // With a third-party CMP the decision goes through the CMP, which stores it and calls core.setConsent back
    if (adapter && adapter.name !== 'builtin') {
      if (adapter.accept) return adapter.accept(normalize(cats), action);
      if (adapter.showPreferences) adapter.showPreferences(); // CMP without an API to set a decision: open its UI
      return null;
    }
    var r = apply(cats, { action: action });
    if (adapter && adapter.decided) adapter.decided();
    return r;
  }
  function allCats(v) { var o = {}; categoryNames().forEach(function (c) { o[c] = v; }); return o; }

  var api = {
    __loaded: true,
    version: VERSION,
    init: function (userCfg) {
      if (initialized) return Promise.resolve(api.getConsent());
      initialized = true;
      configure(userCfg);
      var name = (cfg.adapter && cfg.adapter.name) || 'builtin';
      var factory = name === 'builtin' ? builtinAdapter : adapters[name];
      if (!factory) {
        if (w.console) console.warn('dxcc: adapter "' + name + '" not loaded, using the built-in banner');
        factory = builtinAdapter;
      }
      adapter = factory(core, cfg.adapter || {});
      adapter.name = adapter.name || name;
      bindOpeners();
      observe();
      return Promise.resolve(adapter.init(cfg.adapter || {})).catch(function (e) {
        if (w.console) console.warn('dxcc: adapter "' + name + '" failed (' + (e && e.message) + '), using the built-in banner');
        adapter = builtinAdapter(core);
        return adapter.init();
      }).then(function () {
        processDom(d);
        renderPolicyTables();
        emit('dxcc:ready', { consent: api.getConsent(), adapter: adapter.name, language: lang });
        return api.getConsent();
      });
    },
    getConsent: function () {
      if (!state) return null;
      return {
        id: state.id, revision: state.revision, created: new Date(state.created).toISOString(),
        updated: new Date(state.updated).toISOString(),
        expires: new Date(state.updated + cfg.maxAgeDays * DAY).toISOString(),
        categories: merge({}, state.categories), source: state.source, profile: state.profile || profileId,
        implicit: !!state.implicit
      };
    },
    getJurisdiction: function () { return { profile: profileId, model: profile.model, country: country, gpc: gpc, definition: merge({}, profile) }; },
    // Change the profile at run time (e.g. after countryEndpoint answers). A stored decision of another profile is
    // asked again; in opt-out / notice profiles the defaults apply until the visitor decides.
    setJurisdiction: function (id, c) {
      if (c) { cfg.country = String(c).toUpperCase(); try { w.sessionStorage.setItem('dxcc_country', cfg.country); } catch (e) { /* private mode */ } }
      var before = profileId; resolveProfile(id || cfg.jurisdiction);
      if (before === profileId) return profileId;
      var s = loadStored(); state = null;
      if (s) apply(s.categories, { initial: true, persist: false, id: s.id, created: s.created, updated: s.updated, source: s.source, issued: s.issued });
      else if (!optIn()) apply(implicitCategories(), { initial: true, persist: false, implicit: true });
      if (adapter && adapter.name === 'builtin' && ui.root) { buildUi(); if (state && !state.implicit) hideBanner(); else showBanner(); }
      return profileId;
    },
    // US opt-out: «Do Not Sell or Share My Personal Information»
    doNotSell: function () {
      var cats = merge({}, state ? state.categories : allCats(true));
      (profile.saleCategories || ['analytics', 'marketing']).forEach(function (c) { if (c in cats) cats[c] = false; });
      return decide(cats, 'do_not_sell');
    },
    // Opt-out / notice: keep the defaults shown in the notice (stores an explicit decision)
    acceptDefaults: function () { return decide(state ? state.categories : (optIn() ? allCats(false) : implicitCategories()), 'ok'); },
    // Integrations running without cookies before the decision (Consent Mode advanced, Matomo cookieless)
    isCookieless: function (name) { return cookielessIntegration(name); },
    hasConsent: function (cat) { return allowed(state ? state.categories : null, cat); },
    acceptAll: function () { return decide(allCats(true), 'accept_all'); },
    rejectAll: function () { return decide(allCats(false), 'reject_all'); },
    accept: function (cats) {
      var o = allCats(false);
      (Array.isArray(cats) ? cats : [cats]).forEach(function (c) { o[c] = true; });
      return decide(o, 'custom');
    },
    savePreferences: function () { return decide(adapter && adapter.selected ? adapter.selected() : (state ? state.categories : {}), 'custom'); },
    showBanner: function () { if (adapter && adapter.showBanner) adapter.showBanner(); },
    showPreferences: function (opener) { if (adapter && adapter.showPreferences) adapter.showPreferences(opener); },
    hidePreferences: function () { if (adapter && adapter.hidePreferences) adapter.hidePreferences(); },
    reset: function () {
      deleteCookie(cfg.cookie.name);
      state = null;
      if (adapter && adapter.reset) adapter.reset(); else api.showBanner();
    },
    setLanguage: function (l) {
      lang = l;
      if (adapter && adapter.name === 'builtin') { var open = ui.banner && !ui.banner.hidden; buildUi(); if (open || !state) showBanner(); else hideBanner(); }
      else if (adapter && adapter.setLanguage) adapter.setLanguage(l);
    },
    getLanguage: function () { return lang; },
    on: function (evt, fn) { d.addEventListener('dxcc:' + evt, fn); return function () { d.removeEventListener('dxcc:' + evt, fn); }; },
    registerAdapter: function (name, factory) { adapters[name] = factory; },
    getConfig: function () { return merge({}, cfg); },
    loadScript: loadScript
  };

  // What adapters see
  var core = {
    version: VERSION,
    config: function () { return cfg; },
    language: function () { return lang; },
    isRtl: function () { return RTL.indexOf(lang) !== -1; },
    categories: categoryNames,
    isReadOnly: isReadOnly,
    t: t,
    categoryText: catText,
    policyUrl: policyUrl,
    consent: function () { return state ? merge({}, state.categories) : null; },
    // The CMP stores its own record: the core keeps the decision in memory and applies it (persist: false)
    setConsent: function (cats, meta) { return apply(cats, merge({ persist: false }, meta || {})); },
    clearConsent: function () { state = null; },
    loadScript: loadScript,
    loadCss: loadCss,
    fallback: builtinAdapter
  };

  function bindOpeners() {
    // Any element of the page (footer link, menu entry) with data-dxcc-open opens the preferences
    d.addEventListener('click', function (e) {
      var dns = e.target && e.target.closest && e.target.closest('[data-dxcc-do-not-sell], a[href="#dxcc-do-not-sell"]');
      if (dns) { e.preventDefault(); api.doNotSell(); return; }
      var o = e.target && e.target.closest && e.target.closest('[data-dxcc-open], a[href="#dxcc-preferences"]');
      if (!o) return;
      e.preventDefault();
      api.showPreferences(o);
    });
  }

  function configure(userCfg) {
    var inline = d.getElementById('dxcc-config');
    var fromJson = null;
    if (inline) { try { fromJson = JSON.parse(inline.textContent); } catch (e) { if (w.console) console.warn('dxcc: invalid JSON in #dxcc-config'); } }
    var base = merge({}, DEFAULTS);
    var given = merge({}, fromJson || {}, w.DXCookieConsentConfig || {}, userCfg || {});
    if (given.categories) base.categories = {}; // the categories of the portal replace the default ones
    cfg = merge(base, given);
    userMaxAge = given.maxAgeDays !== undefined;
    resolveProfile();
    if (!cfg.categories.necessary) cfg.categories = merge({ necessary: { readOnly: true, cookies: [] } }, cfg.categories);
    if (cfg.maxAgeDays > 730 && w.console) console.warn('dxcc: maxAgeDays above 24 months is not recommended by the AEPD');
    lang = detectLanguage();
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Boot: Consent Mode defaults and a valid stored decision are applied synchronously (in the <head>), the UI waits
  // for the DOM.
  // ---------------------------------------------------------------------------------------------------------------
  function boot() {
    configure();
    gcmDefault();
    if (!cfg.adapter || !cfg.adapter.name || cfg.adapter.name === 'builtin') { // with a CMP, the CMP owns the record
      var s = loadStored();
      if (s) {
        var cats = s.categories;
        if (gpc) { cats = merge({}, cats); (profile.saleCategories || []).forEach(function (c) { cats[c] = false; }); } // GPC wins
        state = null; apply(cats, { initial: true, persist: false, id: s.id, created: s.created, updated: s.updated, source: s.source, issued: s.issued });
      } else if (!optIn()) {
        state = null; apply(implicitCategories(), { initial: true, persist: false, implicit: true });
      }
    }
    if (cfg.jurisdiction === 'auto' && !country && cfg.countryEndpoint && w.fetch) {
      // Country unknown in the page: start with the strictest profile and switch when the server answers
      w.fetch(cfg.countryEndpoint, { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && /^[A-Za-z]{2}$/.test(j.country || '')) api.setJurisdiction('auto', j.country); })
        .catch(function () { /* keep the fallback profile */ });
    }
    // Consent Mode advanced: Google tags start now, after the default (denied) and any stored update
    if (anyCookieless()) runIntegrations(state ? state.categories : null);
  }

  w.DXCookieConsent = api;
  boot();
  if (cfg.autoInit) {
    var start = function () { api.init(); };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
  }
})(window, document);
