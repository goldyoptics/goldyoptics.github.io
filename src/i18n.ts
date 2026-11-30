// UI strings (interface copy only). Product/store content lives in
// src/data/*.json behind src/lib/store.ts.
// PLACEHOLDER: ru/de/cs/pl are machine translations — have a native
// speaker review them before launch.

export type Lang = 'ar' | 'en' | 'ru' | 'de' | 'cs' | 'pl';

export const LANGS: { code: Lang; label: string; dir: 'rtl' | 'ltr' }[] = [
    { code: 'ar', label: 'عربي', dir: 'rtl' },
    { code: 'en', label: 'EN', dir: 'ltr' },
    { code: 'ru', label: 'RU', dir: 'ltr' },
    { code: 'de', label: 'DE', dir: 'ltr' },
    { code: 'cs', label: 'CS', dir: 'ltr' },
    { code: 'pl', label: 'PL', dir: 'ltr' },
];

interface L { ar: string; en: string; ru: string; de: string; cs: string; pl: string }

export const STRINGS: Record<string, L> = {
    siteTitle: {
        ar: 'جولدي أوبتيكس | نظارات شمسية وطبية',
        en: 'Goldy Optics | Sunglasses & Optical Frames',
        ru: 'Goldy Optics | Солнечные и оптические очки',
        de: 'Goldy Optics | Sonnenbrillen & Fassungen',
        cs: 'Goldy Optics | Sluneční a dioptrické brýle',
        pl: 'Goldy Optics | Okulary przeciwsłoneczne i korekcyjne',
    },
    metaDesc: {
        ar: 'نظارات شمسية وطبية بإطارات فاخرة، عدسات مضبوطة على مقاسك، وفحص نظر داخل المحل. اطلب عبر واتساب.',
        en: 'Sunglasses and prescription frames in fine materials, lenses cut to your prescription, eye tests in store. Order via WhatsApp.',
        ru: 'Солнцезащитные и диоптрийные очки в благородных оправах, линзы по рецепту, проверка зрения в магазине. Заказ через WhatsApp.',
        de: 'Sonnenbrillen und Korrektionsfassungen aus feinen Materialien, Gläser nach Ihren Werten, Sehtest im Laden. Bestellung per WhatsApp.',
        cs: 'Sluneční a dioptrické brýle v ušlechtilých obroučkách, čočky na míru, vyšetření zraku v obchodě. Objednávka přes WhatsApp.',
        pl: 'Okulary przeciwsłoneczne i korekcyjne w szlachetnych oprawach, soczewki na receptę, badanie wzroku na miejscu. Zamów przez WhatsApp.',
    },
    tagline: {
        ar: 'نظارات مختارة بعناية، لرؤية أوضح وإطلالة أرقى',
        en: 'Eyewear chosen with care, for clearer sight and a finer look',
        ru: 'Очки, выбранные с вниманием: ясный взгляд и безупречный стиль',
        de: 'Brillen mit Sorgfalt gewählt: klarer Blick, feiner Auftritt',
        cs: 'Brýle vybírané pečlivě: jasnější pohled a vytříbený styl',
        pl: 'Okulary wybierane starannie: wyraźniejsze spojrzenie i szlachetny styl',
    },
    heroTitle: {
        ar: 'رؤية أوضح.. وإطلالة تليق بك',
        en: 'Clearer sight. A look that suits you.',
        ru: 'Ясный взгляд. Стиль, который вам идёт.',
        de: 'Klarer Blick. Ein Stil, der zu Ihnen passt.',
        cs: 'Jasnější pohled. Styl, který vám sedne.',
        pl: 'Wyraźniejsze spojrzenie. Styl, który do Ciebie pasuje.',
    },
    heroSub: {
        ar: 'نظارات شمسية وطبية بإطارات فاخرة وعدسات مضبوطة على مقاسك، مع فحص نظر داخل المحل.',
        en: 'Sunglasses and prescription frames in fine materials, lenses cut to your prescription, with eye tests in store.',
        ru: 'Солнцезащитные и диоптрийные очки в благородных оправах, линзы по вашему рецепту, проверка зрения в магазине.',
        de: 'Sonnenbrillen und Korrektionsfassungen aus feinen Materialien, Gläser nach Ihren Werten, Sehtest im Laden.',
        cs: 'Sluneční a dioptrické brýle v ušlechtilých obroučkách, čočky na míru, vyšetření zraku v obchodě.',
        pl: 'Okulary przeciwsłoneczne i korekcyjne w szlachetnych oprawach, soczewki na receptę, badanie wzroku na miejscu.',
    },
    themeDark: {
        ar: 'الوضع الليلي', en: 'Dark mode', ru: 'Тёмная тема',
        de: 'Dunkelmodus', cs: 'Tmavý režim', pl: 'Tryb ciemny',
    },
    themeLight: {
        ar: 'الوضع النهاري', en: 'Light mode', ru: 'Светлая тема',
        de: 'Hellmodus', cs: 'Světlý režim', pl: 'Tryb jasny',
    },
    qrTitle: {
        ar: 'امسح الكود وافتح الموقع', en: 'Scan to open the site',
        ru: 'Отсканируйте, чтобы открыть сайт', de: 'Scannen und die Seite öffnen',
        cs: 'Naskenujte a otevřete web', pl: 'Zeskanuj i otwórz stronę',
    },
    qrHint: {
        ar: 'الكود بيوصلك لنفس المتجر على موبايلك.', en: 'The code takes you to the same shop on your phone.',
        ru: 'Код открывает тот же магазин на телефоне.', de: 'Der Code öffnet denselben Laden auf dem Handy.',
        cs: 'Kód otevře stejný obchod v telefonu.', pl: 'Kod otwiera ten sam sklep w telefonie.',
    },
    shareSite: {
        ar: 'شارك الموقع', en: 'Share the site', ru: 'Поделиться сайтом',
        de: 'Seite teilen', cs: 'Sdílet web', pl: 'Udostępnij stronę',
    },
    shareCopied: {
        ar: 'تم نسخ الرابط', en: 'Link copied', ru: 'Ссылка скопирована',
        de: 'Link kopiert', cs: 'Odkaz zkopírován', pl: 'Link skopiowany',
    },
    qrDownload: {
        ar: 'تحميل الكود', en: 'Download the code', ru: 'Скачать код',
        de: 'Code herunterladen', cs: 'Stáhnout kód', pl: 'Pobierz kod',
    },
    ctaWhatsApp: {
        ar: 'اطلب على واتساب', en: 'Order on WhatsApp', ru: 'Заказать в WhatsApp',
        de: 'Per WhatsApp bestellen', cs: 'Objednat přes WhatsApp', pl: 'Zamów przez WhatsApp',
    },
    ctaCatalog: {
        ar: 'شوف التشكيلة', en: 'Browse the collection', ru: 'Смотреть коллекцию',
        de: 'Kollektion ansehen', cs: 'Prohlédnout kolekci', pl: 'Zobacz kolekcję',
    },
    catalogTitle: {
        ar: 'التشكيلة', en: 'The collection', ru: 'Коллекция',
        de: 'Die Kollektion', cs: 'Kolekce', pl: 'Kolekcja',
    },
    brandsTitle: {
        ar: 'الماركات', en: 'Brands', ru: 'Бренды',
        de: 'Marken', cs: 'Značky', pl: 'Marki',
    },
    brandsHint: {
        ar: 'اختار ماركة تشوف تشكيلتها', en: 'Pick a brand to see its collection',
        ru: 'Выберите бренд, чтобы увидеть коллекцию',
        de: 'Marke wählen und die Kollektion sehen',
        cs: 'Vyberte značku a prohlédněte kolekci',
        pl: 'Wybierz markę i zobacz kolekcję',
    },
    brandAll: {
        ar: 'كل الماركات', en: 'All brands', ru: 'Все бренды',
        de: 'Alle Marken', cs: 'Všechny značky', pl: 'Wszystkie marki',
    },
    modelsLabel: {
        ar: 'موديل', en: 'models', ru: 'моделей', de: 'Modelle', cs: 'modelů', pl: 'modeli',
    },
    close: {
        ar: 'إغلاق', en: 'Close', ru: 'Закрыть', de: 'Schließen', cs: 'Zavřít', pl: 'Zamknij',
    },
    brandEmpty: {
        ar: 'مفيش موديلات لهذه الماركة معروضة حاليًا. اسألنا على واتساب.',
        en: 'No models from this brand are shown yet. Ask us on WhatsApp.',
        ru: 'Моделей этого бренда пока нет. Спросите нас в WhatsApp.',
        de: 'Von dieser Marke sind noch keine Modelle gezeigt. Fragen Sie uns per WhatsApp.',
        cs: 'Modely této značky zatím nejsou. Zeptejte se na WhatsAppu.',
        pl: 'Modeli tej marki jeszcze nie ma. Zapytaj nas na WhatsAppie.',
    },
    servicesTitle: {
        ar: 'خدماتنا', en: 'What we do', ru: 'Наши услуги',
        de: 'Unsere Leistungen', cs: 'Naše služby', pl: 'Nasze usługi',
    },
    branchesBtn: {
        ar: 'فروعنا', en: 'Our branches', ru: 'Наши филиалы', de: 'Unsere Filialen', cs: 'Naše pobočky', pl: 'Nasze oddziały',
    },
    branchesTitle: {
        ar: 'فروعنا', en: 'Our branches', ru: 'Наши филиалы',
        de: 'Unsere Filialen', cs: 'Naše pobočky', pl: 'Nasze salony',
    },
    branchesHint: {
        ar: 'خمسة فروع في الغردقة، كلها مفتوحة 24 ساعة.',
        en: 'Five branches in Hurghada, all open 24 hours.',
        ru: 'Пять филиалов в Хургаде, все открыты круглосуточно.',
        de: 'Fünf Filialen in Hurghada, alle rund um die Uhr geöffnet.',
        cs: 'Pět poboček v Hurghadě, všechny otevřené 24 hodin.',
        pl: 'Pięć salonów w Hurghadzie, wszystkie otwarte 24 godziny.',
    },
    mainBranch: {
        ar: 'الفرع الرئيسي', en: 'Main branch', ru: 'Главный филиал',
        de: 'Hauptfiliale', cs: 'Hlavní pobočka', pl: 'Główny salon',
    },
    branchMap: {
        ar: 'الخريطة', en: 'Map', ru: 'Карта', de: 'Karte', cs: 'Mapa', pl: 'Mapa',
    },
    visitTitle: {
        ar: 'زورونا', en: 'Visit us', ru: 'Как нас найти',
        de: 'Besuchen Sie uns', cs: 'Navštivte nás', pl: 'Odwiedź nas',
    },
    addressLabel: {
        ar: 'العنوان', en: 'Address', ru: 'Адрес', de: 'Adresse', cs: 'Adresa', pl: 'Adres',
    },
    hoursLabel: {
        ar: 'مواعيد العمل', en: 'Opening hours', ru: 'Часы работы', de: 'Öffnungszeiten', cs: 'Otevírací doba', pl: 'Godziny otwarcia',
    },
    mapsLink: {
        ar: 'افتح على الخريطة', en: 'Open in Maps', ru: 'Открыть на карте',
        de: 'In Karten öffnen', cs: 'Otevřít v Mapách', pl: 'Otwórz w mapach',
    },
    demoBanner: {
        ar: 'نسخة تجريبية: كل الصور والأسعار والبيانات placeholders لحين اعتماد المحتوى الحقيقي.',
        en: 'Demo version: all photos, prices and details are placeholders until the real content is approved.',
        ru: 'Демо-версия: все фото, цены и данные являются временными до утверждения реального контента.',
        de: 'Demo-Version: Alle Fotos, Preise und Angaben sind Platzhalter bis zur Freigabe der echten Inhalte.',
        cs: 'Demo verze: všechny fotky, ceny a údaje jsou zástupné, dokud nebude schválen skutečný obsah.',
        pl: 'Wersja demo: wszystkie zdjęcia, ceny i dane są tymczasowe do czasu zatwierdzenia prawdziwych treści.',
    },
    footerNote: {
        ar: 'عرض تجريبي لاعتماد الفكرة فقط، مش الموقع النهائي.',
        en: 'A concept demo for approval only, not the final website.',
        ru: 'Демо концепции для согласования, не финальный сайт.',
        de: 'Konzept-Demo zur Freigabe, nicht die finale Website.',
        cs: 'Koncept demo ke schválení, ne finální web.',
        pl: 'Demo koncepcji do akceptacji, nie finalna strona.',
    },
    swipeHint: {
        ar: 'اسحب لعرض باقي الموديلات', en: 'Swipe to see more frames', ru: 'Листайте, чтобы увидеть больше',
        de: 'Wischen für mehr Modelle', cs: 'Potáhněte pro další modely', pl: 'Przesuń, aby zobaczyć więcej',
    },
    waMessage: {
        ar: 'أهلاً جولدي أوبتيكس، عايز أسأل عن نظارة',
        en: 'Hello Goldy Optics, I would like to ask about a pair of glasses',
        ru: 'Здравствуйте, Goldy Optics! Хочу спросить про очки',
        de: 'Hallo Goldy Optics, ich habe eine Frage zu einer Brille',
        cs: 'Dobrý den Goldy Optics, chci se zeptat na brýle',
        pl: 'Dzień dobry Goldy Optics, chcę zapytać o okulary',
    },
    orderThis: {
        ar: 'اطلب هذا الموديل', en: 'Order this frame', ru: 'Заказать эту модель',
        de: 'Dieses Modell bestellen', cs: 'Objednat tento model', pl: 'Zamów ten model',
    },
    waOrderPrefix: {
        ar: 'أهلاً جولدي أوبتيكس، عايز أسأل عن موديل: ',
        en: 'Hello Goldy Optics, I would like to ask about this frame: ',
        ru: 'Здравствуйте, Goldy Optics! Интересует модель: ',
        de: 'Hallo Goldy Optics, ich interessiere mich für dieses Modell: ',
        cs: 'Dobrý den Goldy Optics, zajímá mě tento model: ',
        pl: 'Dzień dobry Goldy Optics, interesuje mnie ten model: ',
    },
    inStock: {
        ar: 'متوفر', en: 'In stock', ru: 'В наличии',
        de: 'Auf Lager', cs: 'Skladem', pl: 'Dostępne',
    },
    outOfStock: {
        ar: 'غير متوفر حاليًا', en: 'Out of stock', ru: 'Нет в наличии',
        de: 'Nicht vorrätig', cs: 'Není skladem', pl: 'Niedostępne',
    },
    closeLabel: {
        ar: 'إغلاق', en: 'Close', ru: 'Закрыть',
        de: 'Schließen', cs: 'Zavřít', pl: 'Zamknij',
    },
    detailsLabel: {
        ar: 'التفاصيل', en: 'Details', ru: 'Подробнее',
        de: 'Details', cs: 'Podrobnosti', pl: 'Szczegóły',
    },
    specsTitle: {
        ar: 'المواصفات', en: 'Specs', ru: 'Характеристики',
        de: 'Technische Daten', cs: 'Parametry', pl: 'Dane techniczne',
    },
    specFrame: {
        ar: 'الإطار', en: 'Frame', ru: 'Оправа',
        de: 'Gestell', cs: 'Obroučka', pl: 'Oprawa',
    },
    specLens: {
        ar: 'العدسة', en: 'Lens', ru: 'Линзы',
        de: 'Gläser', cs: 'Čočky', pl: 'Soczewki',
    },
    specTint: {
        ar: 'لون العدسة', en: 'Lens tint', ru: 'Тонировка',
        de: 'Tönung', cs: 'Tónování', pl: 'Przyciemnienie',
    },
    specUV: {
        ar: 'الحماية', en: 'Protection', ru: 'Защита',
        de: 'Schutz', cs: 'Ochrana', pl: 'Ochrona',
    },
    specSize: {
        ar: 'المقاس', en: 'Size', ru: 'Размер',
        de: 'Größe', cs: 'Velikost', pl: 'Rozmiar',
    },
    tryOn: {
        ar: 'جربها بالكاميرا', en: 'Try on', ru: 'Примерить',
        de: 'Anprobieren', cs: 'Vyzkoušet', pl: 'Przymierz',
    },
    rxOrderBtn: {
        ar: 'اعملها على مقاس نظرك', en: 'Order with your prescription', ru: 'Заказать по рецепту',
        de: 'Nach Rezept bestellen', cs: 'Objednat na předpis', pl: 'Zamów na receptę',
    },
    rxOrderDesc: {
        ar: 'ابعت مقاس نظرك، اختار الإطار والعدسة، وإحنا بنعمله ونظبطه في المحل. جاهز في 3 أيام.',
        en: 'Send your prescription, choose the frame and the lens, and we cut and fit it in the shop. Ready in 3 days.',
        ru: 'Пришлите рецепт, выберите оправу и линзы — мы изготовим и подгоним их в магазине. Готово за 3 дня.',
        de: 'Senden Sie Ihr Rezept, wählen Sie Fassung und Gläser — wir fertigen und passen sie im Geschäft an. Fertig in 3 Tagen.',
        cs: 'Pošlete předpis, vyberte obrubu a čočky — vyrobíme a osadíme je v obchodě. Hotovo za 3 dny.',
        pl: 'Wyślij receptę, wybierz oprawę i soczewki — wykonamy i dopasujemy je w sklepie. Gotowe w 3 dni.',
    },
    rxName: { ar: 'الاسم', en: 'Name', ru: 'Имя', de: 'Name', cs: 'Jméno', pl: 'Imię' },
    rxPhone: { ar: 'رقم التواصل', en: 'Contact number', ru: 'Телефон', de: 'Telefonnummer', cs: 'Telefon', pl: 'Numer telefonu' },
    rxHotel: { ar: 'اسم الفندق أو العنوان', en: 'Hotel or address', ru: 'Отель или адрес', de: 'Hotel oder Adresse', cs: 'Hotel nebo adresa', pl: 'Hotel lub adres' },
    rxFrame: { ar: 'الإطار', en: 'Frame', ru: 'Оправa', de: 'Fassung', cs: 'Obroučka', pl: 'Oprawa' },
    rxPrescription: { ar: 'مقاس النظر (لو معاك)', en: 'Your prescription (if you have it)', ru: 'Ваш рецепт (если есть)', de: 'Ihr Rezept (falls vorhanden)', cs: 'Váš předpis (pokud ho máte)', pl: 'Twoja recepta (jeśli masz)' },
    rxRight: { ar: 'العين اليمين', en: 'Right', ru: 'Правый', de: 'Rechts', cs: 'Pravé', pl: 'Prawe' },
    rxLeft: { ar: 'العين الشمال', en: 'Left', ru: 'Левый', de: 'Links', cs: 'Levé', pl: 'Lewe' },
    rxPhotoNote: {
        ar: 'لو المقاس في صورة، ابعتها معانا على واتساب بعد ما تبعت الطلب.',
        en: 'If your prescription is a photo, send it to us on WhatsApp after you send the order.',
        ru: 'Если рецепт на фото, пришлите его в WhatsApp после заказа.',
        de: 'Wenn Ihr Rezept ein Foto ist, senden Sie es uns nach der Bestellung per WhatsApp.',
        cs: 'Pokud je předpis na fotce, pošlete nám ji na WhatsApp po odeslání objednávky.',
        pl: 'Jeśli recepta jest na zdjęciu, wyślij je nam na WhatsApp po złożeniu zamówienia.',
    },
    rxLens: { ar: 'نوع العدسة', en: 'Lens type', ru: 'Тип линз', de: 'Glastyp', cs: 'Typ čoček', pl: 'Typ soczewek' },
    rxType_single: { ar: 'عدسة واحدة (قريب أو بعيد)', en: 'Single vision', ru: 'Однофокальные', de: 'Einstärkengläser', cs: 'Jednoohniskové', pl: 'Jednoogniskowe' },
    rxType_varifocal: { ar: 'متعددة المسافات (قريب وبعيد)', en: 'Varifocal (near and far)', ru: 'Прогрессивные (близь и даль)', de: 'Gleitsicht (nah und fern)', cs: 'Progresivní (na blízko i dálku)', pl: 'Progresywne (blisko i daleko)' },
    rxIndex: { ar: 'سُمك العدسة', en: 'Lens thickness', ru: 'Толщина линз', de: 'Glasdicke', cs: 'Tloušťka čoček', pl: 'Grubość soczewek' },
    rxIndex_150: { ar: 'عادية', en: 'standard', ru: 'стандарт', de: 'Standard', cs: 'standard', pl: 'standard' },
    rxIndex_160: { ar: 'أرفع', en: 'thinner', ru: 'тоньше', de: 'dünner', cs: 'tenčí', pl: 'cieńsze' },
    rxIndex_167: { ar: 'الأرفع', en: 'thinnest', ru: 'самые тонкие', de: 'am dünnsten', cs: 'nejtenčí', pl: 'najcieńsze' },
    rxCoatings: { ar: 'الطلاءات', en: 'Coatings', ru: 'Покрытия', de: 'Beschichtungen', cs: 'Vrstvy', pl: 'Powłoki' },
    rxCoat_ar: { ar: 'ضد الانعكاس', en: 'Anti-reflective', ru: 'Антиблик', de: 'Entspiegelt', cs: 'Antireflexní', pl: 'Antyrefleks' },
    rxCoat_blue: { ar: 'حماية من الضوء الأزرق', en: 'Blue light', ru: 'Защита от синего', de: 'Blaufilter', cs: 'Modré světlo', pl: 'Niebieskie światło' },
    rxCoat_photo: { ar: 'متغيرة مع الشمس', en: 'Photochromic', ru: 'Фотохромные', de: 'Photochrom', cs: 'Fotochromní', pl: 'Fotochromowe' },
    rxDeposit: { ar: 'العربون', en: 'Deposit', ru: 'Депозит', de: 'Anzahlung', cs: 'Záloha', pl: 'Zaliczka' },
    rxPayBranch: { ar: 'أدفع العربون في الفرع بماكينة الكارت', en: 'Pay the deposit at the branch by card machine', ru: 'Оплачу депозит в филиале картой', de: 'Anzahlung in der Filiale per Karte', cs: 'Zálohu zaplatím na pobočce kartou', pl: 'Zapłacę zaliczkę w oddziale kartą' },
    rxPayInsta: { ar: 'أدفع العربون بإنستا باي (الفريق يبعتلي الرابط)', en: 'Pay the deposit by InstaPay (the team sends the details)', ru: 'Оплачу депозит через InstaPay (мы пришлём реквизиты)', de: 'Anzahlung per InstaPay (wir senden die Daten)', cs: 'Zálohu přes InstaPay (pošleme údaje)', pl: 'Zapłacę zaliczkę przez InstaPay (wyślemy dane)' },
    rxReady: { ar: 'بعد تأكيد العربون بنبدأ الشغل، والنظارة جاهزة في 3 أيام.', en: 'Once the deposit is confirmed we start, and the glasses are ready in 3 days.', ru: 'После подтверждения депозита мы начинаем, очки готовы через 3 дня.', de: 'Nach Bestätigung der Anzahlung beginnen wir, die Brille ist in 3 Tagen fertig.', cs: 'Po potvrzení zálohy začneme, brýle budou hotové za 3 dny.', pl: 'Po potwierdzeniu zaliczki zaczynamy, okulary gotowe w 3 dni.' },
    rxSend: { ar: 'ابعت الطلب على واتساب', en: 'Send the order on WhatsApp', ru: 'Отправить заказ в WhatsApp', de: 'Bestellung per WhatsApp senden', cs: 'Odeslat objednávku přes WhatsApp', pl: 'Wyślij zamówienie przez WhatsApp' },
    rxWaHead: { ar: 'طلب نظارة طبية من الموقع', en: 'Prescription order from the site', ru: 'Заказ очков с сайта', de: 'Bestellung nach Rezept über die Website', cs: 'Objednávka brýlí z webu', pl: 'Zamówienie okularów ze strony' },
    pickupBtn: {
        ar: 'نوصلك من مكانك', en: 'We pick you up', ru: 'Заберём вас', de: 'Wir holen Sie ab', cs: 'Vyzdvihneme vás', pl: 'Odbierzemy Cię',
    },
    pickupTitle: {
        ar: 'عربية المحل تجيلك', en: 'Our car comes to you', ru: 'Наш автомобиль приедет к вам',
        de: 'Unser Wagen kommt zu Ihnen', cs: 'Naše auto přijede k vám', pl: 'Nasze auto przyjedzie do Ciebie',
    },
    pickupDesc: {
        ar: 'ابعتلنا اسمك ورقمك ومكان إقامتك، وفريق المحل هيتواصل معاك ويحدد معاك ميعاد العربية. الخدمة مجانية.',
        en: 'Send your name, number and where you are staying. The team will call you and arrange the car. The service is free.',
        ru: 'Отправьте имя, номер и где вы остановились. Мы свяжемся с вами и договоримся о машине. Услуга бесплатная.',
        de: 'Senden Sie Namen, Nummer und Ihre Unterkunft. Das Team ruft Sie an und organisiert den Wagen. Der Service ist kostenlos.',
        cs: 'Pošlete jméno, číslo a kde bydlíte. Tým vám zavolá a domluví auto. Služba je zdarma.',
        pl: 'Wyślij imię, numer i miejsce pobytu. Zespół zadzwoni i ustali samochód. Usługa jest bezpłatna.',
    },
    pickupName: {
        ar: 'الاسم', en: 'Name', ru: 'Имя', de: 'Name', cs: 'Jméno', pl: 'Imię',
    },
    pickupPhone: {
        ar: 'رقم التواصل', en: 'Contact number', ru: 'Телефон', de: 'Telefonnummer', cs: 'Telefon', pl: 'Numer telefonu',
    },
    pickupHotel: {
        ar: 'اسم الفندق أو العنوان', en: 'Hotel or address', ru: 'Отель или адрес', de: 'Hotel oder Adresse', cs: 'Hotel nebo adresa', pl: 'Hotel lub adres',
    },
    pickupShare: {
        ar: 'ابعت مكاني على الخريطة', en: 'Share my location', ru: 'Отправить моё местоположение',
        de: 'Standort teilen', cs: 'Sdílet polohu', pl: 'Udostępnij lokalizację',
    },
    pickupLocating: {
        ar: 'بنجيب مكانك…', en: 'Getting your location…', ru: 'Определяем местоположение…',
        de: 'Standort wird ermittelt…', cs: 'Zjišťuji polohu…', pl: 'Ustalam lokalizację…',
    },
    pickupLocated: {
        ar: '✓ مكانك اتحدد', en: '✓ Location added', ru: '✓ Местоположение добавлено',
        de: '✓ Standort hinzugefügt', cs: '✓ Poloha přidána', pl: '✓ Lokalizacja dodana',
    },
    pickupDenied: {
        ar: 'مفيش مشكلة، اكتب اسم الفندق أو العنوان فوق وفريق المحل هيوصلك.',
        en: 'No problem, just type the hotel or address above and the team will find you.',
        ru: 'Ничего страшного, напишите отель или адрес выше, и мы вас найдём.',
        de: 'Kein Problem, schreiben Sie oben Hotel oder Adresse, wir finden Sie.',
        cs: 'Nevadí, napište výše hotel nebo adresu a najdeme vás.',
        pl: 'Nie ma problemu, wpisz hotel lub adres powyżej, a znajdziemy Cię.',
    },
    pickupBranch: {
        ar: 'الفرع', en: 'Branch', ru: 'Филиал', de: 'Filiale', cs: 'Pobočka', pl: 'Oddział',
    },
    pickupSend: {
        ar: 'ابعت على واتساب', en: 'Send on WhatsApp', ru: 'Отправить в WhatsApp',
        de: 'Per WhatsApp senden', cs: 'Poslat přes WhatsApp', pl: 'Wyślij przez WhatsApp',
    },
    pickupPrivacy: {
        ar: 'بياناتك بتروح للمحل على واتساب بس، ومش بتتخزن على الموقع.',
        en: 'Your details go to the shop on WhatsApp only, nothing is stored on the site.',
        ru: 'Данные уходят в магазин только через WhatsApp и не сохраняются на сайте.',
        de: 'Ihre Angaben gehen nur per WhatsApp an das Geschäft, nichts wird auf der Seite gespeichert.',
        cs: 'Údaje jdou jen obchodu přes WhatsApp, na webu se nic neukládá.',
        pl: 'Dane trafiają tylko do sklepu przez WhatsApp, nic nie jest zapisywane na stronie.',
    },
    pickupWaHead: {
        ar: 'طلب توصيل من الموقع — عربية المحل',
        en: 'Pick-up request from the site — shop car',
        ru: 'Заявка на трансфер с сайта — машина магазина',
        de: 'Abholung über die Website — Wagen des Geschäfts',
        cs: 'Žádost o vyzvednutí z webu — auto obchodu',
        pl: 'Prośba o odbiór ze strony — auto sklepu',
    },
    pickupPin: {
        ar: 'الموقع على الخريطة', en: 'Map pin', ru: 'Точка на карте', de: 'Kartenstandort', cs: 'Poloha na mapě', pl: 'Punkt na mapie',
    },
    rxTitle: {
        ar: 'نظارات طبية', en: 'Prescription glasses', ru: 'Очки по рецепту',
        de: 'Brillen nach Rezept', cs: 'Brýle na předpis', pl: 'Okulary na recept',
    },
    rxHint: {
        ar: 'بنعملها على مقاس نظرك', en: 'Made to your prescription', ru: 'Сделаем по вашему рецепту',
        de: 'Nach Ihrem Rezept gefertigt', cs: 'Vyrobíme na váš předpis', pl: 'Robimy na Twoją receptę',
    },
    installApp: {
        ar: 'ثبّت التطبيق', en: 'Install app', ru: 'Установить', de: 'App installieren', cs: 'Nainstalovat', pl: 'Zainstaluj',
    },
    installIosTitle: {
        ar: 'ثبّت جولدي على شاشتك', en: 'Add Goldy to your home screen', ru: 'Добавьте Goldy на главный экран',
        de: 'Goldy zum Home-Bildschirm', cs: 'Přidat Goldy na plochu', pl: 'Dodaj Goldy na ekran',
    },
    installAndroidTitle: {
        ar: 'ثبّت جولدي على شاشتك', en: 'Add Goldy to your home screen', ru: 'Добавьте Goldy на главный экран',
        de: 'Goldy zum Home-Bildschirm', cs: 'Přidat Goldy na plochu', pl: 'Dodaj Goldy na ekran',
    },
    installIos1: {
        ar: 'اضغط زر المشاركة في سفاري (المربع اللي فيه سهم لفوق).',
        en: 'Tap the Share button in Safari (the square with the arrow).',
        ru: 'Нажмите «Поделиться» в Safari (квадрат со стрелкой).',
        de: 'Tippen Sie in Safari auf Teilen (Quadrat mit Pfeil).',
        cs: 'Klepněte v Safari na Sdílet (čtverec se šipkou).',
        pl: 'Dotknij Udostępnij w Safari (kwadrat ze strzałką).',
    },
    installIos2: {
        ar: 'اختار «إضافة إلى الشاشة الرئيسية».',
        en: 'Choose "Add to Home Screen".',
        ru: 'Выберите «На экран „Домой“».',
        de: 'Wählen Sie „Zum Home-Bildschirm“.',
        cs: 'Zvolte „Přidat na plochu“.',
        pl: 'Wybierz „Dodaj do ekranu początkowego“.',
    },
    installIos3: {
        ar: 'اضغط «إضافة» وهتلاقي جولدي مع تطبيقاتك.',
        en: 'Tap "Add" and Goldy sits with your apps.',
        ru: 'Нажмите «Добавить» — Goldy появится среди приложений.',
        de: 'Tippen Sie auf „Hinzufügen“ — Goldy liegt dann bei Ihren Apps.',
        cs: 'Klepněte na „Přidat“ a Goldy bude mezi aplikacemi.',
        pl: 'Dotknij „Dodaj“ i Goldy będzie wśród aplikacji.',
    },
    installAndroid: {
        ar: 'اضغط «تثبيت» في الرسالة اللي هتظهر، أو من قائمة المتصفح اختار «تثبيت التطبيق».',
        en: 'Tap Install in the prompt, or use the browser menu and choose "Install app".',
        ru: 'Нажмите «Установить» в подсказке или выберите в меню браузера «Установить приложение».',
        de: 'Tippen Sie auf Installieren oder wählen Sie im Browsermenü „App installieren“.',
        cs: 'Klepněte na Instalovat, nebo v nabídce prohlížeče zvolte „Nainstalovat aplikaci“.',
        pl: 'Dotknij Zainstaluj lub wybierz w menu przeglądarki „Zainstaluj aplikację“.',
    },
    installNote: {
        ar: 'التطبيق نفس الموقع، بس بيفتح على طول من غير شريط المتصفح.',
        en: 'Same site, it just opens straight from your screen without the browser bar.',
        ru: 'Тот же сайт, только открывается сразу с экрана, без строки браузера.',
        de: 'Dieselbe Seite, nur direkt vom Bildschirm ohne Browserleiste.',
        cs: 'Stejný web, jen se otevře přímo z plochy bez lišty prohlížeče.',
        pl: 'Ta sama strona, tylko otwiera się prosto z ekranu, bez paska przeglądarki.',
    },
    tryOnUp: {
        ar: 'أعلى', en: 'Up', ru: 'Вверх',
        de: 'Hoch', cs: 'Nahoru', pl: 'W górę',
    },
    tryOnDown: {
        ar: 'أسفل', en: 'Down', ru: 'Вниз',
        de: 'Runter', cs: 'Dolů', pl: 'W dół',
    },
    tryOnBigger: {
        ar: 'أكبر', en: 'Bigger', ru: 'Крупнее',
        de: 'Größer', cs: 'Větší', pl: 'Większe',
    },
    tryOnSmaller: {
        ar: 'أصغر', en: 'Smaller', ru: 'Мельче',
        de: 'Kleiner', cs: 'Menší', pl: 'Mniejsze',
    },
    tryOnSize: {
        ar: 'الحجم', en: 'Size', ru: 'Размер',
        de: 'Größe', cs: 'Velikost', pl: 'Rozmiar',
    },
    tryOnHeight: {
        ar: 'الارتفاع', en: 'Height', ru: 'Высота',
        de: 'Höhe', cs: 'Výška', pl: 'Wysokość',
    },
    tryOnLoading: {
        ar: 'جاري تحميل تجربة النظارة…', en: 'Loading try-on…', ru: 'Загрузка примерки…',
        de: 'Anprobe wird geladen…', cs: 'Načítání zkoušení…', pl: 'Ładowanie przymiarki…',
    },
    tryOnHint: {
        ar: 'قف قدام النور وخلّي وشك في الكادر',
        en: 'Face the light and keep your face in frame',
        ru: 'Встаньте к свету и держите лицо в кадре',
        de: 'Stellen Sie sich ins Licht und halten Sie Ihr Gesicht in den Rahmen',
        cs: 'Postavte se ke světlu a držte obličej v záběru',
        pl: 'Stań w świetle i trzymaj twarz w kadrze',
    },
    tryOnPrivacy: {
        ar: 'الكاميرا شغالة على جهازك بس — مفيش صور بتترفع أو بتتخزن.',
        en: 'The camera runs on your device only — nothing is uploaded or stored.',
        ru: 'Камера работает только на вашем устройстве — ничего не загружается и не сохраняется.',
        de: 'Die Kamera läuft nur auf Ihrem Gerät — nichts wird hochgeladen oder gespeichert.',
        cs: 'Kamera běží jen na vašem zařízení — nic se neodesílá ani neukládá.',
        pl: 'Kamera działa tylko na Twoim urządzeniu — nic nie jest wysyłane ani zapisywane.',
    },
    tryOnDenied: {
        ar: 'لازم تسمح بالكاميرا عشان تجرب النظارة. من إعدادات المتصفح اسمح بالكاميرا وجرب تاني.',
        en: 'Camera access is needed to try frames on. Allow the camera in your browser settings and try again.',
        ru: 'Для примерки нужен доступ к камере. Разрешите камеру в настройках браузера и попробуйте снова.',
        de: 'Für die Anprobe wird Kamerazugriff benötigt. Erlauben Sie die Kamera in den Browsereinstellungen.',
        cs: 'Pro zkoušení je potřeba přístup ke kameře. Povolte kameru v nastavení prohlížeče.',
        pl: 'Do przymiarki potrzebny jest dostęp do kamery. Zezwól na kamerę w ustawieniach przeglądarki.',
    },
    tryOnError: {
        ar: 'تجربة النظارة مش شغالة على المتصفح ده.',
        en: 'Try-on is not supported in this browser.',
        ru: 'Примерка не поддерживается в этом браузере.',
        de: 'Die Anprobe wird in diesem Browser nicht unterstützt.',
        cs: 'Zkoušení v tomto prohlížeči nefunguje.',
        pl: 'Przymiarka nie działa w tej przeglądarce.',
    },
    tryOnFlip: {
        ar: 'تبديل الكاميرا', en: 'Flip camera', ru: 'Сменить камеру',
        de: 'Kamera wechseln', cs: 'Přepnout kameru', pl: 'Przełącz kamerę',
    },
    tryOnNoFace: {
        ar: 'مش لاقيين وش — قرّب من الكاميرا',
        en: 'No face yet — move closer to the camera',
        ru: 'Лицо не найдено — подойдите ближе',
        de: 'Kein Gesicht erkannt — näher an die Kamera',
        cs: 'Obličej nenalezen — přibližte se',
        pl: 'Nie wykryto twarzy — podejdź bliżej',
    },
    serviceTypes: {
        ar: 'الأنواع', en: 'Types', ru: 'Виды',
        de: 'Arten', cs: 'Druhy', pl: 'Rodzaje',
    },
    askAboutService: {
        ar: 'اسأل عن الخدمة', en: 'Ask about this service', ru: 'Спросить об услуге',
        de: 'Nach dieser Leistung fragen', cs: 'Zeptat se na službu', pl: 'Zapytaj o usługę',
    },
    viewFront: {
        ar: 'أمامي', en: 'Front', ru: 'Спереди',
        de: 'Vorne', cs: 'Přední', pl: 'Przód',
    },
    viewSide: {
        ar: 'جانبي', en: 'Side', ru: 'Сбоку',
        de: 'Seite', cs: 'Boční', pl: 'Bok',
    },
    viewTop: {
        ar: 'من فوق', en: 'Top', ru: 'Сверху',
        de: 'Oben', cs: 'Shora', pl: 'Góra',
    },
    viewBottom: {
        ar: 'من تحت', en: 'Bottom', ru: 'Снизу',
        de: 'Unten', cs: 'Zdola', pl: 'Dół',
    },
    viewsHint: {
        ar: 'اسحب لتشوف الزوايا', en: 'Swipe for more angles', ru: 'Смахните, чтобы увидеть ракурсы',
        de: 'Wischen für weitere Ansichten', cs: 'Přejeďte pro další pohledy', pl: 'Przesuń, aby zobaczyć inne ujęcia',
    },
    viewerHint: {
        ar: 'اسحب النظارة لتدويرها، وبإصبعين للتقريب',
        en: 'Drag the frame to turn it, pinch to zoom',
        ru: 'Потяните оправу, чтобы повернуть, щипком — масштаб',
        de: 'Ziehen zum Drehen, mit zwei Fingern zoomen',
        cs: 'Tažením otáčíte, dvěma prsty přiblížíte',
        pl: 'Przeciągnij, aby obrócić, uszczypnij, aby powiększyć',
    },
    viewPhoto: {
        ar: 'الصورة', en: 'Photo', ru: 'Фото',
        de: 'Foto', cs: 'Fotka', pl: 'Zdjęcie',
    },
    view3d: {
        ar: 'مجسم 3D', en: '3D view', ru: '3D-вид',
        de: '3D-Ansicht', cs: '3D náhled', pl: 'Widok 3D',
    },
    photoHint: {
        ar: 'صورة النظارة الحقيقية كما استلمها المتجر',
        en: 'The real frame as photographed in the shop',
        ru: 'Настоящая оправа, снятая в магазине',
        de: 'Die echte Fassung, im Laden fotografiert',
        cs: 'Skutečná obruba vyfocená v obchodě',
        pl: 'Prawdziwa oprawa sfotografowana w sklepie',
    },
    viewerLoading: {
        ar: 'بنجهّز النظارة بالشكل ثلاثي الأبعاد…',
        en: 'Preparing the 3D frame…',
        ru: 'Готовим 3D-оправу…',
        de: '3D-Fassung wird vorbereitet…',
        cs: 'Připravujeme 3D obrubu…',
        pl: 'Przygotowujemy oprawę 3D…',
    },
    ownerLabel: {
        ar: 'المالك', en: 'Owner', ru: 'Владелец',
        de: 'Inhaber', cs: 'Majitel', pl: 'Właściciel',
    },
    aboutTitle: {
        ar: 'عن المحل', en: 'About the store', ru: 'О магазине',
        de: 'Über den Laden', cs: 'O obchodě', pl: 'O sklepie',
    },
};

/** Locale used for money formatting, with Latin digits kept for Arabic. */
const PRICE_LOCALES: Record<Lang, string> = {
    ar: 'ar-EG-u-nu-latn', en: 'en-US', ru: 'ru-RU', de: 'de-DE', cs: 'cs-CZ', pl: 'pl-PL',
};

/** Tourist pricing: US dollars and euros side by side, formatted for the language. */
export function priceLabel(prices: { usd: number; eur: number }, lang: Lang): string {
    const locale = PRICE_LOCALES[lang] ?? 'en-US';
    const money = (value: number, currency: 'USD' | 'EUR') =>
        new Intl.NumberFormat(locale, {
            style: 'currency', currency, maximumFractionDigits: 0, minimumFractionDigits: 0,
        }).format(value);
    return `${money(prices.usd, 'USD')} · ${money(prices.eur, 'EUR')}`;
}
