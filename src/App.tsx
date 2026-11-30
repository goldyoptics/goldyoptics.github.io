import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { LANGS, STRINGS, priceLabel, type Lang } from './i18n';
import { InstallApp } from './InstallApp';
import { Pickup } from './Pickup';
import { OrderRx } from './OrderRx';
import { Safe } from './Safe';
import { getProducts, getSite, photoUrl, waHref, type Product, type Service, type SpecKey } from './lib/store';
import { heroImg } from './photos';

// Try-on pulls ~600 KB of face-tracking code, so it only loads when tapped.
const TryOn = lazy(() => import('./TryOn'));
const GlassesViewer = lazy(() => import('./glasses/Viewer'));

const LANG_KEY = 'goldy-lang';

// Language choice memory: ?lang= URL param wins, then the stored
// choice, then Arabic. Storage is guarded — the demo host can
// sandbox it, and the site must still work without it.
function storedLang(): Lang | null {
    try {
        const v = localStorage.getItem(LANG_KEY);
        return LANGS.some((l) => l.code === v) ? (v as Lang) : null;
    } catch { return null; }
}

function initialLang(): Lang {
    try {
        const p = new URLSearchParams(window.location?.search || '').get('lang');
        if (p && LANGS.some((l) => l.code === p)) return p as Lang;
    } catch { /* no URL access */ }
    return storedLang() ?? 'ar';
}

function persistLang(l: Lang) {
    try { localStorage.setItem(LANG_KEY, l); } catch { /* sandboxed storage */ }
    try {
        const url = new URL(window.location.href);
        url.searchParams.set('lang', l);
        window.history.replaceState(null, '', url.toString());
    } catch { /* sandboxed history */ }
}

export function App() {
    const [lang, setLangState] = useState<Lang>(initialLang);
    const [openId, setOpenId] = useState<string | null>(null);
    const [shareNote, setShareNote] = useState<string | null>(null);
    const shareSite = async () => {
        const url = window.location.origin + window.location.pathname;
        const nav = navigator as Navigator & { canShare?: (d: { files?: File[] }) => boolean };
        try {
            const res = await fetch('/qr/site-qr.png');
            const blob = await res.blob();
            const file = new File([blob], 'goldy-optics-qr.png', { type: 'image/png' });
            if (nav.share && nav.canShare?.({ files: [file] })) {
                await nav.share({ title: 'Goldy Optics', text: STRINGS.siteTitle[lang], url, files: [file] });
                return;
            }
        } catch { /* fall through to a plain share */ }
        if (nav.share) {
            try { await nav.share({ title: 'Goldy Optics', text: STRINGS.siteTitle[lang], url }); return; } catch { /* cancelled */ }
        }
        try {
            await navigator.clipboard.writeText(url);
            setShareNote(t('shareCopied'));
            window.setTimeout(() => setShareNote(null), 2200);
        } catch {
            window.open(`https://wa.me/?text=${encodeURIComponent(url)}`, '_blank', 'noreferrer');
        }
    };
    const [brandSheetId, setBrandSheetId] = useState<string | null>(null);
    const [openedFromBrand, setOpenedFromBrand] = useState<string | null>(null);
    const [tryOn, setTryOn] = useState(false);
    const [svcId, setSvcId] = useState<string | null>(null);
    const [branchesOpen, setBranchesOpen] = useState(false);

    const setLang = (l: Lang) => { setLangState(l); persistLang(l); };

    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    const t = (key: string) => (STRINGS[key] ? STRINGS[key][lang] : key);

    const site = getSite();
    const allProducts = getProducts();
    const products = allProducts;
    const shown = products;
    // Prescription frames first, sunglasses after: the shop's specialty leads.
    const rxShown = shown.filter((p) => p.kind === 'rx');
    const sunShown = shown.filter((p) => p.kind !== 'rx');
    const open = products.find((p) => p.id === openId) ?? null;
    const brandSheet = brandSheetId ? (site.brands ?? []).find((b) => b.id === brandSheetId) ?? null : null;
    const brandList = brandSheetId ? products.filter((p) => p.brand === brandSheetId) : [];
    const service = site.services.find((s) => s.id === svcId) ?? null;

    // SEO: localized title + meta description per active language.
    useEffect(() => {
        document.title = STRINGS.siteTitle[lang];
        let meta = document.querySelector('meta[name="description"]');
        if (!meta) {
            meta = document.createElement('meta');
            meta.setAttribute('name', 'description');
            document.head.appendChild(meta);
        }
        meta.setAttribute('content', STRINGS.metaDesc[lang]);
        // Keep the document language/direction in sync for screen readers,
        // browser translation and the mobile address bar.
        document.documentElement.lang = lang;
        document.documentElement.dir = dir;
    }, [lang, dir]);

    // SEO: structured data so search engines read this as a local
    // optician business. PLACEHOLDER address/hours/phone until the
    // real details arrive.
    useEffect(() => {
        const ld = {
            '@context': 'https://schema.org',
            '@type': 'Optician',
            name: site.storeName,
            telephone: site.phone,
            address: site.address.en,
            openingHours: 'Mo-Su 10:00-23:00',
            url: window.location.origin,
        };
        const el = document.createElement('script');
        el.type = 'application/ld+json';
        el.textContent = JSON.stringify(ld);
        document.head.appendChild(el);
        return () => { el.remove(); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Light / dark theme: follows the system until the visitor picks one.
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        try {
            const saved = localStorage.getItem('goldy-theme');
            if (saved === 'light' || saved === 'dark') return saved;
        } catch { /* private mode */ }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    });
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b1214' : '#0e5f63');
    }, [theme]);
    useEffect(() => {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = (e: MediaQueryListEvent) => {
            let saved: string | null = null;
            try { saved = localStorage.getItem('goldy-theme'); } catch { /* private mode */ }
            if (!saved) setTheme(e.matches ? 'dark' : 'light');
        };
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);
    const toggleTheme = () => {
        setTheme((prev) => {
            const next = prev === 'dark' ? 'light' : 'dark';
            try { localStorage.setItem('goldy-theme', next); } catch { /* private mode */ }
            return next;
        });
    };

    // Lock background scroll while the product detail is open.
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    // ESC closes the detail view.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenId(null); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const renderCard = (p: (typeof products)[number]) => (
        <article
            className="seab-card"
            key={p.id}
            role="button"
            tabIndex={0}
            aria-label={`${p.name[lang]} — ${t('detailsLabel')}`}
            onClick={() => setOpenId(p.id)}
            onKeyDown={(e) => { if (e.key === 'Enter') setOpenId(p.id); }}
        >
            <img src={photoUrl(p.img)} alt={p.name[lang]} loading="lazy" />
            <div className="seab-card-body">
                {p.brand && (
                    <span className="seab-card-brand">
                        {(site.brands ?? []).find((b) => b.id === p.brand)?.name}
                    </span>
                )}
                <h3 className="seab-h3">{p.name[lang]}</h3>
                <p className="seab-desc">{p.desc[lang]}</p>
                <div className="seab-card-foot">
                    <span className="seab-price">{priceLabel(p.prices, lang)}</span>
                    <span className="seab-more">{t('detailsLabel')}</span>
                </div>
            </div>
        </article>
    );

    return (
        <div className="seab-app" lang={lang} dir={dir}>
            <div className="seab-root">
                <header className="seab-topbar">
                    <span className="seab-brand">Goldy <em>Optics</em></span>
                    <div className="seab-topbar-tools">
                        <button
                            type="button"
                            className="seab-theme"
                            onClick={toggleTheme}
                            aria-label={theme === 'dark' ? t('themeLight') : t('themeDark')}
                            title={theme === 'dark' ? t('themeLight') : t('themeDark')}
                        >{theme === 'dark' ? '☀' : '☾'}</button>
                        <nav className="seab-langs" aria-label="Language" dir="ltr">
                            {LANGS.map((l) => (
                                <button
                                    key={l.code}
                                    type="button"
                                    className={l.code === lang ? 'seab-lang is-active' : 'seab-lang'}
                                    onClick={() => setLang(l.code)}
                                >{l.label}</button>
                            ))}
                        </nav>
                    </div>
                </header>

                <main>
                    <Safe>
                    <section className="seab-hero">
                        <p className="seab-kicker">{t('tagline')}</p>
                        <h1 className="seab-h1">{t('heroTitle')}</h1>
                        <p className="seab-sub">{t('heroSub')}</p>
                        <div className="seab-ctas">
                            <a className="seab-btn seab-btn-coral" href={waHref(site.whatsapp, t('waMessage'))} target="_blank" rel="noreferrer">{t('ctaWhatsApp')}</a>
                            <a className="seab-btn seab-btn-ghost" href="#seab-catalog">{t('ctaCatalog')}</a>
                            <Pickup lang={lang} branches={site.branches ?? []} whatsapp={site.whatsapp} />
                            <InstallApp lang={lang} />
                        </div>
                    </section>

                    <figure className="seab-hero-img">
                        <img src={heroImg} alt={STRINGS.heroTitle[lang]} loading="eager" />
                    </figure>

                    <p className="seab-demo" role="note">{t('demoBanner')}</p>

                    <section className="seab-section" id="seab-brands">
                        <div className="seab-section-head">
                            <h2 className="seab-h2">{t('brandsTitle')}</h2>
                            <span className="seab-hint">{t('brandsHint')}</span>
                        </div>
                        <div className="seab-brands">
                            {(site.brands ?? []).slice().sort((a, b) => a.order - b.order).map((b) => (
                                <button
                                    type="button"
                                    key={b.id}
                                    className={`seab-brandcard is-${b.style || 'serif'}`}
                                    style={{ background: b.bg || undefined, color: b.fg || undefined }}
                                    onClick={() => setBrandSheetId(b.id)}
                                >
                                    {b.logo ? <img src={b.logo} alt={b.name} loading="lazy" /> : <span className="seab-brandmark" style={{ color: b.fg || undefined }}>{b.name}</span>}
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="seab-section" id="seab-rx">
                        <div className="seab-section-head">
                            <h2 className="seab-h2">{t('rxTitle')}</h2>
                            <OrderRx lang={lang} frames={rxShown} whatsapp={site.whatsapp} />
                        </div>
                        {rxShown.length === 0 && <p className="seab-desc">{t('brandEmpty')}</p>}
                        <div className="seab-track">
                            {rxShown.map(renderCard)}
                        </div>
                    </section>

                    <section className="seab-section" id="seab-catalog">
                        <div className="seab-section-head">
                            <h2 className="seab-h2">{t('catalogTitle')}</h2>
                            <span className="seab-hint">{t('swipeHint')}</span>
                        </div>
                        {sunShown.length === 0 && <p className="seab-desc">{t('brandEmpty')}</p>}
                        <div className="seab-track">
                            {sunShown.map(renderCard)}
                        </div>
                    </section>

                    <section className="seab-section">
                        <h2 className="seab-h2">{t('servicesTitle')}</h2>
                        <div className="seab-svc-grid">
                            {site.services.map((s) => (
                                <button type="button" className="seab-svc" key={s.id} onClick={() => setSvcId(s.id)}>
                                    <span className="seab-svc-icon" aria-hidden>{s.icon}</span>
                                    <h3 className="seab-h3">{s.name[lang]}</h3>
                                    <p className="seab-desc">{s.desc[lang]}</p>
                                    <span className="seab-svc-more">{t('detailsLabel')} <span aria-hidden>›</span></span>
                                </button>
                            ))}
                        </div>
                    </section>

                    <section className="seab-section" id="seab-branches">
                        <div className="seab-branches-row">
                            <div>
                                <h2 className="seab-h2">{t('branchesTitle')}</h2>
                                <span className="seab-hint">{t('branchesHint')}</span>
                            </div>
                            <button type="button" className="seab-btn seab-btn-teal" onClick={() => setBranchesOpen(true)}>
                                {t('branchesBtn')}
                            </button>
                        </div>
                    </section>

                    {branchesOpen && (
                        <Safe>
                            <div className="seab-modal" role="dialog" aria-modal="true" aria-label={t('branchesTitle')} onClick={() => setBranchesOpen(false)}>
                                <div className="seab-modal-card" onClick={(e) => e.stopPropagation()}>
                                    <button type="button" className="seab-modal-close" onClick={() => setBranchesOpen(false)} aria-label={t('closeLabel')}>×</button>
                                    <div className="seab-modal-body">
                                        <h3 className="seab-h2">{t('branchesTitle')}</h3>
                                        <p className="seab-muted">{t('branchesHint')}</p>
                                        <div className="seab-branch-grid">
                                            {(site.branches ?? []).map((b) => (
                                                <article className="seab-branch" key={b.id}>
                                                    {b.photo ? <img src={b.photo} alt={b.name[lang]} loading="lazy" /> : <div className="seab-branch-photo-empty" aria-hidden>◎</div>}
                                                    <div className="seab-branch-body">
                                                        {b.isMain && <span className="seab-branch-main">{t('mainBranch')}</span>}
                                                        <h3 className="seab-h3">{b.name[lang]}</h3>
                                                        <p className="seab-desc">{b.address[lang]}</p>
                                                        <p className="seab-branch-hours">{b.hours[lang]}</p>
                                                        <div className="seab-branch-actions">
                                                            <a className="seab-btn seab-btn-teal seab-btn-sm" href={b.mapsUrl} target="_blank" rel="noreferrer">{t('branchMap')}</a>
                                                            <a className="seab-btn seab-btn-coral seab-btn-sm" href={waHref(b.whatsapp, t('waMessage'))} target="_blank" rel="noreferrer">{t('ctaWhatsApp')}</a>
                                                        </div>
                                                    </div>
                                                </article>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Safe>
                    )}

                    <section className="seab-section">
                        <h2 className="seab-h2">{t('visitTitle')}</h2>
                        <div className="seab-visit-card">
                            <div className="seab-visit-row">
                                <span className="seab-label">{t('addressLabel')}</span>
                                <span className="seab-value">{site.address[lang]}</span>
                            </div>
                            <div className="seab-visit-row">
                                <span className="seab-label">{t('hoursLabel')}</span>
                                <span className="seab-value">{site.hours[lang]}</span>
                            </div>
                            <div className="seab-visit-row">
                                <span className="seab-label">{t('ownerLabel')}</span>
                                <span className="seab-value">{site.owner[lang]}</span>
                            </div>
                            <a className="seab-btn seab-btn-teal" href={site.mapsUrl} target="_blank" rel="noreferrer">{t('mapsLink')}</a>
                        </div>
                    </section>
                    </Safe>
                </main>

                <footer className="seab-footer">
                    <a className="seab-btn seab-btn-coral seab-btn-big" href={waHref(site.whatsapp, t('waMessage'))} target="_blank" rel="noreferrer">{t('ctaWhatsApp')}</a>
                    <div className="seab-qr">
                        <img src="/qr/site-qr.svg" alt={t('qrTitle')} width={112} height={112} loading="lazy" />
                        <div className="seab-qr-text">
                            <b>{t('qrTitle')}</b>
                            <span>{t('qrHint')}</span>
                            <div className="seab-qr-links">
                                <a className="seab-qr-dl" href="/qr/site-qr.png" download="goldy-optics-qr.png">{t('qrDownload')}</a>
                                <button type="button" className="seab-qr-share" onClick={shareSite}>{t('shareSite')}</button>
                            </div>
                            {shareNote && <span className="seab-qr-note">{shareNote}</span>}
                        </div>
                    </div>
                    <p className="seab-owner">{site.owner[lang]}</p>
                    <p className="seab-footnote">{t('footerNote')}</p>
                </footer>

                {brandSheet && (
                    <div className="seab-modal" role="dialog" aria-modal="true" aria-label={brandSheet.name} onClick={() => setBrandSheetId(null)}>
                        <div className="seab-modal-card" onClick={(e) => e.stopPropagation()}>
                            <button type="button" className="seab-modal-close" onClick={() => setBrandSheetId(null)} aria-label={t('close')}>×</button>
                            <div className="seab-brandsheet-head">
                                <span className="seab-brandmark" style={{ color: 'inherit' }}>{brandSheet.name}</span>
                                <span className="seab-hint">{brandList.length} {t('modelsLabel')}</span>
                            </div>
                            <div className="seab-brandlist">
                                {brandList.map((p) => (
                                    <button
                                        type="button"
                                        key={p.id}
                                        className="seab-brandrow"
                                        onClick={() => { setOpenedFromBrand(brandSheet.id); setOpenId(p.id); setBrandSheetId(null); }}
                                    >
                                        <img src={photoUrl(p.img)} alt={p.name[lang]} loading="lazy" />
                                        <span className="seab-brandrow-text">
                                            <b>{p.name[lang]}</b>
                                            <small>{p.desc[lang]}</small>
                                        </span>
                                        <span className="seab-price">{priceLabel(p.prices, lang)}</span>
                                    </button>
                                ))}
                            </div>
                            <button type="button" className="seab-btn seab-btn-teal seab-btn-block" onClick={() => setBrandSheetId(null)}>{t('brandAll')}</button>
                        </div>
                    </div>
                )}

                {open && (
                    <ProductDetail
                        product={open}
                        lang={lang}
                        whatsapp={site.whatsapp}
                        onClose={() => {
                            setOpenId(null);
                            if (openedFromBrand) { setBrandSheetId(openedFromBrand); setOpenedFromBrand(null); }
                        }}
                        onTryOn={() => setTryOn(true)}
                    />
                )}

                {service && (
                    <ServiceSheet service={service} lang={lang} whatsapp={site.whatsapp} onClose={() => setSvcId(null)} />
                )}

                {tryOn && open && (
                    <Suspense fallback={<div className="seab-tryon-loading">{t('tryOnLoading')}</div>}>
                        <TryOn product={open} lang={lang} onClose={() => setTryOn(false)} />
                    </Suspense>
                )}
            </div>
        </div>
    );
}

function ProductDetail({ product, lang, whatsapp, onClose, onTryOn }: {
    product: Product; lang: Lang; whatsapp: string; onClose: () => void; onTryOn: () => void;
}) {
    const t = (key: string) => (STRINGS[key] ? STRINGS[key][lang] : key);
    return (
        <div className="seab-modal" role="dialog" aria-modal="true" aria-label={product.name[lang]} onClick={onClose}>
            <div className="seab-modal-card" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="seab-modal-close" aria-label={t('closeLabel')} onClick={onClose}>×</button>
                <ProductViewer product={product} lang={lang} />
                <div className="seab-modal-body">
                    <div className="seab-modal-head">
                        <h3 className="seab-h2">{product.name[lang]}</h3>
                        <span className={`seab-badge ${product.inStock ? 'is-in' : 'is-out'}`}>
                            {product.inStock ? t('inStock') : t('outOfStock')}
                        </span>
                    </div>
                    <p className="seab-desc">{product.desc[lang]}</p>

                    <h4 className="seab-specs-title">{t('specsTitle')}</h4>
                    <dl className="seab-specs">
                        {SPEC_ROWS.map(([key, labelKey]) => (
                            <div className="seab-spec-row" key={key}>
                                <dt>{t(labelKey)}</dt>
                                <dd>{product.specs[key][lang]}</dd>
                            </div>
                        ))}
                    </dl>

                    <button type="button" className="seab-btn seab-btn-tryon" onClick={onTryOn}>
                        <span className="seab-tryon-dot" aria-hidden /> {t('tryOn')}
                    </button>

                    <div className="seab-modal-foot">
                        <span className="seab-price seab-price-big">{priceLabel(product.prices, lang)}</span>
                        <a
                            className="seab-btn seab-btn-coral"
                            href={waHref(whatsapp, `${t('waOrderPrefix')}${product.name[lang]}`)}
                            target="_blank"
                            rel="noreferrer"
                        >{t('orderThis')}</a>
                    </div>
                </div>
            </div>
        </div>
    );
}


const SPEC_ROWS: [SpecKey, string][] = [
    ['frame', 'specFrame'],
    ['lens', 'specLens'],
    ['tint', 'specTint'],
    ['uv', 'specUV'],
    ['size', 'specSize'],
];

function ServiceSheet({ service, lang, whatsapp, onClose }: {
    service: Service; lang: Lang; whatsapp: string; onClose: () => void;
}) {
    const t = (key: string) => (STRINGS[key] ? STRINGS[key][lang] : key);
    return (
        <div className="seab-modal" role="dialog" aria-modal="true" aria-label={service.name[lang]} onClick={onClose}>
            <div className="seab-modal-card seab-sheet" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="seab-modal-close" aria-label={t('closeLabel')} onClick={onClose}>×</button>
                <div className="seab-modal-body">
                    <div className="seab-sheet-head">
                        <span className="seab-svc-icon" aria-hidden>{service.icon}</span>
                        <h3 className="seab-h2">{service.name[lang]}</h3>
                    </div>
                    <p className="seab-desc">{service.desc[lang]}</p>
                    <h4 className="seab-specs-title">{t('serviceTypes')}</h4>
                    <ul className="seab-svc-items">
                        {service.items.map((it) => (
                            <li key={it.name.en}>
                                <b>{it.name[lang]}</b>
                                <span>{it.desc[lang]}</span>
                            </li>
                        ))}
                    </ul>
                    <a
                        className="seab-btn seab-btn-teal seab-btn-block"
                        href={waHref(whatsapp, `${t('askAboutService')}: ${service.name[lang]}`)}
                        target="_blank"
                        rel="noreferrer"
                    >{t('askAboutService')}</a>
                </div>
            </div>
        </div>
    );
}


/** Floating 3D viewer: drag to turn the frame, pinch or scroll to zoom. */
function ProductViewer({ product, lang }: { product: Product; lang: Lang }) {
    const t = (key: string) => (STRINGS[key] ? STRINGS[key][lang] : key);
    // The photo and the 3D frame are the same product: one tap compares them.
    const [mode, setMode] = useState<'3d' | 'photo'>('3d');
    return (
        <div className="seab-viewer">
            {mode === 'photo' ? (
                <div className="seab-viewer-stage seab-viewer-photo">
                    <img src={photoUrl(product.img)} alt={product.name[lang]} />
                </div>
            ) : (
                <Suspense
                    fallback={(
                        <div className="seab-viewer-stage seab-viewer-loading">
                            <img src={photoUrl(product.img)} alt={product.name[lang]} loading="lazy" />
                            <span>{t('viewerLoading')}</span>
                        </div>
                    )}
                >
                    <GlassesViewer look={product.look} model={product.model} />
                </Suspense>
            )}
            <div className="seab-viewtoggle" role="group" aria-label={t('view3d')}>
                <button type="button" className={mode === '3d' ? 'on' : ''} onClick={() => setMode('3d')}>{t('view3d')}</button>
                <button type="button" className={mode === 'photo' ? 'on' : ''} onClick={() => setMode('photo')}>{t('viewPhoto')}</button>
            </div>
            <p className="seab-viewer-hint">{mode === '3d' ? t('viewerHint') : t('photoHint')}</p>
        </div>
    );
}
