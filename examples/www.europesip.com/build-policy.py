#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 EuropeSIP Communications, S.L.
"""Cookie policy of www.europesip.com (ES/EN/AR), written from the same cookie list as dxcc-config.json.
Writes politica-de-cookies-<lang>.html: the HTML element of the WCM content of each language.
This is an example of a real policy for a DX portal; it is not legal advice."""
import html
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, "dxcc-config.json"), encoding="utf-8"))
REVIEW = {"es": "7 de diciembre de 2026", "en": "7 December 2026", "ar": "7 ديسمبر 2026"}

T = {
    "es": dict(
        title="Política de Cookies",
        intro=["EUROPE SIP COMMUNICATIONS, S.L. (en adelante, «EuropeSIP»), titular de www.europesip.com, explica en esta "
               "política qué cookies y tecnologías similares usa el sitio, para qué, durante cuánto tiempo y cómo puedes "
               "aceptarlas, rechazarlas o retirar tu consentimiento en cualquier momento, conforme al artículo 22.2 de la "
               "Ley 34/2002 (LSSI), el Reglamento (UE) 2016/679 (RGPD) y la Guía sobre el uso de las cookies de la Agencia "
               "Española de Protección de Datos (AEPD)."],
        what_h="¿Qué son las cookies?",
        what=["Una cookie es un pequeño fichero que un sitio web guarda en tu navegador para recordar información entre "
              "páginas o visitas. Las cookies técnicas son necesarias para que el sitio funcione y no necesitan tu "
              "consentimiento; las demás (por ejemplo, las analíticas) solo se usan si las aceptas."],
        how_h="Cómo gestionamos tu consentimiento",
        how=["En tu primera visita aparece un aviso con dos botones iguales, «Rechazar todas» y «Aceptar todas», y la "
             "opción «Configurar» para elegir por categorías. Seguir navegando no es aceptar.",
             "Antes de que decidas no se instala ninguna cookie que no sea técnica. Usamos el modo de consentimiento de "
             "Google (Consent Mode v2) en su modalidad «avanzada»: Google Tag Manager y Google Analytics se cargan al "
             "abrir la página con todas las señales de consentimiento denegadas, de modo que no escriben ni leen "
             "cookies y no se usa ninguna señal de publicidad. Sí envían mediciones anónimas sin cookies: lo "
             "explicamos en el apartado «Medición sin cookies antes de tu decisión».",
             "Tu elección se guarda en la cookie dxcc_consent. Te volveremos a preguntar a los 24 meses de tu última "
             "decisión o antes si cambia esta política."],
        cookieless_h="Medición sin cookies antes de tu decisión",
        cookieless=["Mientras no aceptes las cookies analíticas, y también si las rechazas, Google Analytics envía a Google "
                    "peticiones de medición anónimas y sin cookies (los «pings» del modo avanzado de Consent Mode): "
                    "indican que se ha visto una página y que el consentimiento está denegado, sin ningún identificador "
                    "de usuario ni cookie. Como son peticiones a servidores de Google, estos reciben tu dirección IP y "
                    "datos técnicos del navegador (tipo y versión, idioma, tamaño de pantalla) y la página visitada.",
                    "Google las usa para estimar de forma agregada visitas y conversiones (modelado); no se usan para "
                    "crear perfiles ni para publicidad. Si aceptas las cookies analíticas, Google Analytics funciona con "
                    "normalidad con las cookies _ga indicadas abajo. Si prefieres evitar también estas peticiones, puedes "
                    "bloquearlas con la protección contra rastreo o un bloqueador de contenidos de tu navegador."],
        dxa_h="Qué medimos con Google Analytics",
        dxa=["Las mediciones se envían a Google Analytics a través de Google Tag Manager con DX Analytics, by EUROPESIP, "
             "un módulo de nuestro portal HCL DX. Cada medición incluye el contexto de la página (página, sección, tipo de "
             "contenido, idioma y si la visita es anónima o con sesión iniciada), sin datos personales, y eventos de "
             "interacción: páginas vistas, descargas, enlaces externos, alta en la newsletter, cambio de idioma y vídeos.",
             "Siempre según tu consentimiento: antes de decidir, o si rechazas las cookies analíticas, solo se envían las "
             "mediciones sin cookies descritas en el apartado anterior; las cookies de Google Analytics solo se usan si "
             "aceptas las cookies analíticas."],
        change_h="Cómo cambiar o retirar tu consentimiento",
        change=["Puedes cambiar tu elección o retirar el consentimiento cuando quieras, tan fácilmente como lo diste, con "
                "el botón «Configurar cookies» que aparece en la esquina inferior de todas las páginas o con este botón:"],
        button="Configurar cookies",
        change2=["Si retiras el consentimiento de las cookies analíticas, borramos las cookies _ga de tu navegador y la "
                 "página se recarga sin Google Analytics."],
        list_h="Cookies que utilizamos",
        cats={"necessary": ("Técnicas o necesarias (no requieren consentimiento)",
                            "Imprescindibles para que el sitio funcione y para recordar tu elección sobre cookies."),
              "analytics": ("Analíticas (solo con tu consentimiento)",
                            "Google Analytics 4, cargado mediante Google Tag Manager (contenedor GTM-PPQSKJKS), mide de "
                            "forma agregada qué páginas se visitan, desde qué tipo de dispositivo y navegador y cómo se "
                            "llega a ellas, para mejorar el sitio. El titular de estas cookies es Google Ireland Limited.")},
        cols=("Cookie", "Titular", "Finalidad", "Duración"),
        other_h="Otros contenidos y servicios",
        other=["Vídeos de YouTube: se muestran con el modo de privacidad mejorada de YouTube (youtube-nocookie.com). En las "
               "páginas de producto el reproductor solo se carga cuando pulsas sobre el vídeo. Según Google, en este modo "
               "YouTube no guarda información sobre ti hasta que reproduces el vídeo; a partir de ese momento se aplica la "
               "política de privacidad de Google.",
               "Formulario de la newsletter: no instala cookies. El tratamiento de los datos de suscripción se explica en "
               "la política de privacidad.",
               "Los enlaces a redes sociales (LinkedIn, YouTube) son enlaces normales: no cargan contenido de esas redes "
               "ni instalan cookies hasta que haces clic y vas a su sitio.",
               "La cookie europesip_cookie_consent del aviso anterior ya no se usa y se borra automáticamente."],
        proof_h="Registro de tu consentimiento",
        proof=["Para poder demostrar que nos diste o negaste el consentimiento (artículo 7.1 del RGPD), cada decisión se "
               "registra en un servidor de EuropeSIP con: un identificador anónimo del consentimiento, la revisión de "
               "esta política, las categorías aceptadas o rechazadas, la fecha y hora, la dirección IP truncada (los "
               "tres primeros bloques en IPv4 o los tres primeros grupos en IPv6, que no identifican tu conexión), la "
               "familia del navegador (por ejemplo, «Firefox») y el idioma. No guardamos tu nombre, tu correo, la IP "
               "completa ni la página que visitabas, y no se cruza con otros datos.",
               "Base jurídica: cumplimiento de una obligación legal (artículo 6.1.c del RGPD). Conservación: 3 años, "
               "transcurridos los cuales el registro se borra automáticamente."],
        browser_h="Cookies y navegador",
        browser=["También puedes ver, bloquear o borrar las cookies desde la configuración de tu navegador:"],
        transfer_h="Transferencias internacionales",
        transfer=["Google puede tratar en Estados Unidos los datos de las mediciones sin cookies y, si aceptas las cookies analíticas, los de Google Analytics. Google LLC está adherida "
                  "al Marco de Privacidad de Datos UE-EE. UU. (Data Privacy Framework). Más información en "
                  "policies.google.com/privacy y en policies.google.com/technologies/partner-sites."],
        rights_h="Tus derechos",
        rights=["Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad "
                "como se indica en la política de privacidad, y presentar una reclamación ante la Agencia Española de "
                "Protección de Datos (www.aepd.es)."],
        privacy_link="Política de privacidad",
        updated="Última revisión: {date} (revisión {rev} de la configuración de cookies: al cambiarla, el aviso vuelve a "
                "pedir tu consentimiento).",
    ),
    "en": dict(
        title="Cookie Policy",
        intro=["EUROPE SIP COMMUNICATIONS, S.L. («EuropeSIP»), owner of www.europesip.com, explains in this policy which "
               "cookies and similar technologies the site uses, what for, for how long, and how you can accept them, "
               "reject them or withdraw your consent at any time, in accordance with article 22.2 of Spanish Law 34/2002 "
               "(LSSI), Regulation (EU) 2016/679 (GDPR) and the cookie guidelines of the Spanish Data Protection Agency "
               "(AEPD)."],
        what_h="What are cookies?",
        what=["A cookie is a small file that a website stores in your browser to remember information between pages or "
              "visits. Technical cookies are necessary for the site to work and do not need your consent; the others "
              "(for example, analytics cookies) are only used if you accept them."],
        how_h="How we manage your consent",
        how=["On your first visit a notice shows two equal buttons, «Reject all» and «Accept all», and the «Configure» "
             "option to choose by category. Continuing to browse is not consent.",
             "Before you decide, no cookie other than technical ones is set. We use Google's consent mode (Consent Mode "
             "v2) in its «advanced» form: Google Tag Manager and Google Analytics load when the page opens with every "
             "consent signal denied, so they neither write nor read cookies and no advertising signal is used. They do "
             "send anonymous cookieless measurements, explained in «Cookieless measurement before your choice».",
             "Your choice is stored in the dxcc_consent cookie. We will ask you again 24 months after your last choice, "
             "or earlier if this policy changes."],
        cookieless_h="Cookieless measurement before your choice",
        cookieless=["While you have not accepted analytics cookies, and also if you reject them, Google Analytics sends "
                    "Google anonymous, cookieless measurement requests (the «pings» of Consent Mode advanced): they "
                    "report that a page was viewed and that consent is denied, with no user identifier and no cookie. "
                    "Because they are requests to Google servers, Google receives your IP address, technical browser data "
                    "(type and version, language, screen size) and the page visited.",
                    "Google uses them to estimate visits and conversions in aggregate (modelling); they are not used for "
                    "profiling or advertising. If you accept analytics cookies, Google Analytics works normally with the "
                    "_ga cookies listed below. If you also want to avoid these requests, you can block them with your "
                    "browser's tracking protection or a content blocker."],
        dxa_h="What we measure with Google Analytics",
        dxa=["Measurements are sent to Google Analytics through Google Tag Manager by DX Analytics, by EUROPESIP, a module "
             "of our HCL DX portal. Each measurement includes the page context (page, section, content type, language and "
             "whether the visit is anonymous or signed in), with no personal data, and interaction events: page views, "
             "downloads, outbound links, newsletter sign-up, language change and videos.",
             "Always as your consent allows: before you decide, or if you reject analytics cookies, only the cookieless "
             "measurements described in the previous section are sent; Google Analytics cookies are only used if you "
             "accept analytics cookies."],
        change_h="How to change or withdraw your consent",
        change=["You can change your choice or withdraw your consent at any time, as easily as you gave it, with the "
                "«Cookie settings» button in the bottom corner of every page or with this button:"],
        button="Cookie settings",
        change2=["If you withdraw your consent to analytics cookies, we delete the _ga cookies from your browser and the "
                 "page reloads without Google Analytics."],
        list_h="Cookies we use",
        cats={"necessary": ("Technical or necessary (no consent required)",
                            "Essential for the site to work and to remember your cookie choice."),
              "analytics": ("Analytics (only with your consent)",
                            "Google Analytics 4, loaded through Google Tag Manager (container GTM-PPQSKJKS), measures in "
                            "aggregate which pages are visited, from which kind of device and browser and how visitors "
                            "arrive, to improve the site. These cookies belong to Google Ireland Limited.")},
        cols=("Cookie", "Owner", "Purpose", "Duration"),
        other_h="Other content and services",
        other=["YouTube videos are shown in YouTube's privacy-enhanced mode (youtube-nocookie.com). On product pages the "
               "player is only loaded when you click on the video. According to Google, in this mode YouTube does not "
               "store information about you until you play the video; from then on Google's privacy policy applies.",
               "Newsletter form: it does not set cookies. The processing of subscription data is explained in the "
               "privacy policy.",
               "Links to social networks (LinkedIn, YouTube) are plain links: they load no content from those networks "
               "and set no cookies until you click and go to their site.",
               "The europesip_cookie_consent cookie of the former notice is no longer used and is deleted automatically."],
        proof_h="Record of your consent",
        proof=["To be able to show that you gave or refused consent (article 7.1 GDPR), each choice is recorded on a "
               "EuropeSIP server with: an anonymous consent identifier, the revision of this policy, the categories "
               "accepted or rejected, the date and time, the truncated IP address (the first three blocks in IPv4 or the "
               "first three groups in IPv6, which do not identify your connection), the browser family (for example, "
               "«Firefox») and the language. We do not store your name, e-mail, full IP address or the page you were "
               "visiting, and the record is not combined with other data.",
               "Legal basis: compliance with a legal obligation (article 6.1.c GDPR). Retention: 3 years, after which the "
               "record is deleted automatically."],
        browser_h="Cookies and your browser",
        browser=["You can also view, block or delete cookies in your browser settings:"],
        transfer_h="International transfers",
        transfer=["Google may process in the United States the data of the cookieless measurements and, if you accept analytics cookies, the Google Analytics data. Google LLC is certified "
                  "under the EU-U.S. Data Privacy Framework. More information at policies.google.com/privacy and "
                  "policies.google.com/technologies/partner-sites."],
        rights_h="Your rights",
        rights=["You can exercise your rights of access, rectification, erasure, objection, restriction and portability "
                "as explained in the privacy policy, and lodge a complaint with the Spanish Data Protection Agency "
                "(www.aepd.es)."],
        privacy_link="Privacy Policy",
        updated="Last reviewed: {date} (revision {rev} of the cookie settings: when it changes, the notice asks for your "
                "consent again).",
    ),
    "ar": dict(
        title="سياسة ملفات تعريف الارتباط",
        intro=["توضّح شركة EUROPE SIP COMMUNICATIONS, S.L. (المشار إليها بـ «EuropeSIP»)، مالكة الموقع www.europesip.com، "
               "في هذه السياسة ملفات تعريف الارتباط والتقنيات المشابهة التي يستخدمها الموقع، والغرض منها، ومدة "
               "الاحتفاظ بها، وكيف يمكنك قبولها أو رفضها أو سحب موافقتك في أي وقت، وفقًا للمادة 22.2 من القانون "
               "الإسباني 34/2002 (LSSI) واللائحة الأوروبية 2016/679 (اللائحة العامة لحماية البيانات) ودليل ملفات "
               "تعريف الارتباط الصادر عن الوكالة الإسبانية لحماية البيانات (AEPD)."],
        what_h="ما هي ملفات تعريف الارتباط؟",
        what=["ملف تعريف الارتباط هو ملف صغير يحفظه الموقع في متصفحك لتذكّر معلومات بين الصفحات أو الزيارات. ملفات "
              "تعريف الارتباط التقنية ضرورية لعمل الموقع ولا تحتاج إلى موافقتك؛ أما غيرها (مثل ملفات التحليلات) فلا "
              "تُستخدم إلا إذا قبلتها."],
        how_h="كيف ندير موافقتك",
        how=["في زيارتك الأولى يظهر إشعار يتضمن زرّين متساويين، «رفض الكل» و«قبول الكل»، وخيار «الإعدادات» للاختيار "
             "حسب الفئة. الاستمرار في التصفح لا يُعدّ موافقة.",
             "قبل أن تقرّر لا يُثبَّت أي ملف تعريف ارتباط غير تقني. نستخدم وضع الموافقة من Google (Consent Mode v2) "
             "في صيغته «المتقدمة»: يُحمَّل Google Tag Manager وGoogle Analytics عند فتح الصفحة مع رفض جميع إشارات "
             "الموافقة، فلا يكتبان ملفات تعريف الارتباط ولا يقرآنها ولا تُستخدم أي إشارة إعلانية. لكنهما يرسلان "
             "قياسات مجهولة بدون ملفات تعريف الارتباط، كما نوضّح في قسم «القياس بدون ملفات تعريف الارتباط قبل قرارك».",
             "يُحفظ اختيارك في ملف تعريف الارتباط dxcc_consent. سنسألك مجددًا بعد 24 شهرًا من آخر اختيار لك، أو قبل "
             "ذلك إذا تغيّرت هذه السياسة."],
        cookieless_h="القياس بدون ملفات تعريف الارتباط قبل قرارك",
        cookieless=["ما دمت لم تقبل ملفات التحليلات، وكذلك إذا رفضتها، يرسل Google Analytics إلى Google طلبات قياس "
                    "مجهولة وبدون ملفات تعريف الارتباط (إشارات الوضع المتقدم من Consent Mode): تفيد بأن صفحة قد عُرضت "
                    "وأن الموافقة مرفوضة، دون أي معرّف للمستخدم أو ملف تعريف ارتباط. ولأنها طلبات إلى خوادم Google، "
                    "تتلقى هذه الخوادم عنوان IP الخاص بك وبيانات تقنية عن المتصفح (النوع والإصدار واللغة وحجم الشاشة) "
                    "والصفحة التي زرتها.",
                    "تستخدمها Google لتقدير الزيارات والتحويلات بشكل إجمالي (النمذجة)؛ ولا تُستخدم لإنشاء ملفات تعريفية "
                    "أو للإعلانات. إذا قبلت ملفات التحليلات، يعمل Google Analytics بشكل طبيعي مع ملفات _ga المذكورة "
                    "أدناه. وإذا أردت تجنّب هذه الطلبات أيضًا، يمكنك حظرها بميزة الحماية من التتبع في متصفحك أو بأداة "
                    "حظر المحتوى."],
        dxa_h="ما الذي نقيسه بـ Google Analytics",
        dxa=["تُرسَل القياسات إلى Google Analytics عبر Google Tag Manager بواسطة DX Analytics, by EUROPESIP، وهي وحدة في "
             "بوابة HCL DX الخاصة بنا. يتضمن كل قياس سياق الصفحة (الصفحة والقسم ونوع المحتوى واللغة وما إذا كانت الزيارة "
             "مجهولة أو بعد تسجيل الدخول)، دون بيانات شخصية، وأحداث التفاعل: مشاهدات الصفحات والتنزيلات والروابط الخارجية "
             "والاشتراك في النشرة الإخبارية وتغيير اللغة ومقاطع الفيديو.",
             "دائمًا وفقًا لموافقتك: قبل أن تقرّر، أو إذا رفضت ملفات التحليلات، لا تُرسَل إلا القياسات بدون ملفات تعريف "
             "الارتباط الموضّحة في القسم السابق؛ ولا تُستخدم ملفات تعريف ارتباط Google Analytics إلا إذا قبلت ملفات "
             "التحليلات."],
        change_h="كيف تغيّر موافقتك أو تسحبها",
        change=["يمكنك تغيير اختيارك أو سحب موافقتك في أي وقت وبالسهولة نفسها التي منحتها بها، من زر «إعدادات ملفات "
                "تعريف الارتباط» الموجود في الزاوية السفلية من كل الصفحات أو من هذا الزر:"],
        button="إعدادات ملفات تعريف الارتباط",
        change2=["إذا سحبت موافقتك على ملفات التحليلات، نحذف ملفات _ga من متصفحك وتُعاد تحميل الصفحة بدون Google "
                 "Analytics."],
        list_h="ملفات تعريف الارتباط التي نستخدمها",
        cats={"necessary": ("تقنية أو ضرورية (لا تتطلب موافقة)",
                            "أساسية لعمل الموقع ولتذكّر اختيارك بشأن ملفات تعريف الارتباط."),
              "analytics": ("التحليلات (بموافقتك فقط)",
                            "يقيس Google Analytics 4، الذي يُحمَّل عبر Google Tag Manager (الحاوية GTM-PPQSKJKS)، بشكل "
                            "إجمالي الصفحات التي تُزار ونوع الجهاز والمتصفح وطريقة الوصول إليها، لتحسين الموقع. مالك هذه "
                            "الملفات هو Google Ireland Limited.")},
        cols=("ملف تعريف الارتباط", "المالك", "الغرض", "المدة"),
        other_h="محتويات وخدمات أخرى",
        other=["تُعرض مقاطع YouTube في وضع الخصوصية المحسّن (youtube-nocookie.com). في صفحات المنتجات لا يُحمَّل المشغّل "
               "إلا عند النقر على الفيديو. ووفقًا لـ Google، لا يحفظ YouTube في هذا الوضع معلومات عنك حتى تشغّل "
               "الفيديو؛ ومن تلك اللحظة تنطبق سياسة خصوصية Google.",
               "نموذج النشرة الإخبارية لا يثبّت ملفات تعريف ارتباط. وتُشرح معالجة بيانات الاشتراك في سياسة الخصوصية.",
               "روابط الشبكات الاجتماعية (LinkedIn وYouTube) روابط عادية: لا تحمّل أي محتوى من تلك الشبكات ولا تثبّت "
               "ملفات تعريف ارتباط حتى تنقر عليها وتنتقل إلى موقعها.",
               "لم يعد ملف europesip_cookie_consent الخاص بالإشعار السابق مستخدمًا ويُحذف تلقائيًا."],
        proof_h="سجلّ موافقتك",
        proof=["لكي نتمكّن من إثبات أنك منحت الموافقة أو رفضتها (المادة 7.1 من اللائحة العامة لحماية البيانات)، يُسجَّل "
               "كل اختيار على خادم تابع لـ EuropeSIP مع: معرّف موافقة مجهول، ومراجعة هذه السياسة، والفئات المقبولة أو "
               "المرفوضة، والتاريخ والوقت، وعنوان IP مقتطع (الكتل الثلاث الأولى في IPv4 أو المجموعات الثلاث الأولى في "
               "IPv6، وهي لا تحدّد اتصالك)، وعائلة المتصفح (مثل «Firefox») واللغة. لا نحفظ اسمك أو بريدك الإلكتروني أو "
               "عنوان IP الكامل أو الصفحة التي كنت تزورها، ولا يُربط السجل ببيانات أخرى.",
               "الأساس القانوني: الوفاء بالتزام قانوني (المادة 6.1.ج من اللائحة العامة لحماية البيانات). مدة الاحتفاظ: "
               "3 سنوات، يُحذف بعدها السجل تلقائيًا."],
        browser_h="ملفات تعريف الارتباط والمتصفح",
        browser=["يمكنك أيضًا عرض ملفات تعريف الارتباط أو حظرها أو حذفها من إعدادات متصفحك:"],
        transfer_h="عمليات النقل الدولية",
        transfer=["قد تعالج Google في الولايات المتحدة بيانات القياسات بدون ملفات تعريف الارتباط، وكذلك بيانات Google Analytics إذا قبلت ملفات التحليلات. شركة Google LLC معتمدة ضمن إطار "
                  "خصوصية البيانات بين الاتحاد الأوروبي والولايات المتحدة (Data Privacy Framework). لمزيد من المعلومات: "
                  "policies.google.com/privacy وpolicies.google.com/technologies/partner-sites."],
        rights_h="حقوقك",
        rights=["يمكنك ممارسة حقوقك في الوصول والتصحيح والمحو والاعتراض والتقييد ونقل البيانات كما هو موضّح في سياسة "
                "الخصوصية، وتقديم شكوى إلى الوكالة الإسبانية لحماية البيانات (www.aepd.es)."],
        privacy_link="سياسة الخصوصية",
        updated="آخر مراجعة: {date} (المراجعة {rev} لإعدادات ملفات تعريف الارتباط: عند تغييرها يطلب الإشعار موافقتك مجددًا).",
    ),
}

BROWSERS = {
    "es": [("Google Chrome", "https://support.google.com/chrome/answer/95647?hl=es"),
           ("Mozilla Firefox", "https://support.mozilla.org/es/kb/Borrar%20cookies"),
           ("Microsoft Edge", "https://support.microsoft.com/es-es/microsoft-edge/eliminar-las-cookies-en-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"),
           ("Safari", "https://support.apple.com/es-es/guide/safari/sfri11471/mac")],
    "en": [("Google Chrome", "https://support.google.com/chrome/answer/95647?hl=en"),
           ("Mozilla Firefox", "https://support.mozilla.org/en-US/kb/clear-cookies-and-site-data-firefox"),
           ("Microsoft Edge", "https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"),
           ("Safari", "https://support.apple.com/guide/safari/sfri11471/mac")],
    "ar": [("Google Chrome", "https://support.google.com/chrome/answer/95647?hl=ar"),
           ("Mozilla Firefox", "https://support.mozilla.org/ar/kb/clear-cookies-and-site-data-firefox"),
           ("Microsoft Edge", "https://support.microsoft.com/ar-sa/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"),
           ("Safari", "https://support.apple.com/ar-sa/guide/safari/sfri11471/mac")],
}


def loc(v, lang):
    return v.get(lang, v.get("es")) if isinstance(v, dict) else v


def paras(items):
    return "".join(f"\n      <p>{html.escape(p)}</p>\n" for p in items)


def build(lang):
    t, e = T[lang], html.escape
    out = [f'<div class="container py-5" lang="{lang}"{" dir=\"rtl\"" if lang == "ar" else ""}>\n  <div class="sheet sheet-lg">\n\n'
           f'    <div class="sheet-header">\n      <h2 class="sheet-title">{e(t["title"])}</h2>\n    </div>\n\n'
           f'    <div class="sheet-section text-cuerpo">\n', paras(t["intro"])]
    for key in ("what", "how", "cookieless", "dxa"):
        out.append(f'\n      <h2 class="h4 mt-4">{e(t[key + "_h"])}</h2>\n' + paras(t[key]))
    out.append(f'\n      <h2 class="h4 mt-4" id="cambiar-consentimiento">{e(t["change_h"])}</h2>\n' + paras(t["change"]))
    out.append(f'\n      <p><a href="#dxcc-preferences" class="btn btn-primary" data-dxcc-open role="button">{e(t["button"])}</a></p>\n')
    out.append(paras(t["change2"]))
    out.append(f'\n      <h2 class="h4 mt-4">{e(t["list_h"])}</h2>\n')
    for cat, (title, desc) in t["cats"].items():
        rows = "".join(
            "\n            <tr><td><code>{}</code></td><td>{}</td><td>{}</td><td>{}</td></tr>".format(
                e(c["name"]), e(loc(c["provider"], lang)), e(loc(c["purpose"], lang)), e(loc(c["duration"], lang)))
            for c in CFG["categories"][cat]["cookies"])
        out.append(f'\n      <h3 class="h5 mt-4">{e(title)}</h3>\n      <p>{e(desc)}</p>\n'
                   '      <div class="table-responsive">\n        <table class="table table-bordered table-sm">\n'
                   '          <thead>\n            <tr>' + "".join(f"<th>{e(c)}</th>" for c in t["cols"]) + '</tr>\n          </thead>\n'
                   f'          <tbody>{rows}\n          </tbody>\n        </table>\n      </div>\n')
    for key in ("other", "proof"):
        out.append(f'\n      <h2 class="h4 mt-4">{e(t[key + "_h"])}</h2>\n' + paras(t[key]))
    out.append(f'\n      <h2 class="h4 mt-4">{e(t["browser_h"])}</h2>\n' + paras(t["browser"]) + "\n      <ul>\n" +
               "".join(f'        <li>{e(n)}: <a href="{e(u)}" target="_blank" rel="noopener noreferrer">{e(u)}</a></li>\n'
                       for n, u in BROWSERS[lang]) + "      </ul>\n")
    for key in ("transfer", "rights"):
        out.append(f'\n      <h2 class="h4 mt-4">{e(t[key + "_h"])}</h2>\n' + paras(t[key]))
    out.append(f'\n      <p><a href="/{lang}/europesip/politica-de-privacidad">{e(t["privacy_link"])}</a></p>\n')
    out.append(f'\n      <p class="mt-4"><strong>{e(t["updated"].format(date=REVIEW[lang], rev=CFG["revision"]))}</strong></p>\n'
               "    </div>\n  </div>\n</div>\n")
    return "".join(out)


if __name__ == "__main__":
    for lang in ("es", "en", "ar"):
        with open(os.path.join(HERE, f"politica-de-cookies-{lang}.html"), "w", encoding="utf-8") as f:
            f.write(build(lang))
    print("politica-de-cookies-{es,en,ar}.html written")
