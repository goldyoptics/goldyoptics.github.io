import React, { useEffect, useState } from 'react';
import { LANGS, STRINGS, priceLabel, type Lang } from './i18n';
import { getProducts, getSite, photoUrl, waHref, type Product } from './lib/store';
import { heroImg } from './photos';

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

    const setLang = (l: Lang) => { setLangState(l); persistLang(l); };

    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    const t = (key: string) => STRINGS[key][lang];

    const site = getSite();
    const products = getProducts();
    const open = products.find((p) => p.id === openId) ?? null;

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

    return (
        <div className="seab-app" lang={lang} dir={dir}>
            <div className="seab-root">
                <header className="seab-topbar">
                    <span className="seab-brand">Goldy <em>Optics</em></span>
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
                </header>

                <main>
                    <section className="seab-hero">
                        <p className="seab-kicker">{t('tagline')}</p>
                        <h1 className="seab-h1">{t('heroTitle')}</h1>
                        <p className="seab-sub">{t('heroSub')}</p>
                        <div className="seab-ctas">
                            <a className="seab-btn seab-btn-coral" href={waHref(site.whatsapp, t('waMessage'))} target="_blank" rel="noreferrer">{t('ctaWhatsApp')}</a>
                            <a className="seab-btn seab-btn-ghost" href="#seab-catalog">{t('ctaCatalog')}</a>
                        </div>
                    </section>

                    <figure className="seab-hero-img">
                        <img src={heroImg} alt={STRINGS.heroTitle[lang]} loading="eager" />
                    </figure>

                    <p className="seab-demo" role="note">{t('demoBanner')}</p>

                    <section className="seab-section" id="seab-catalog">
                        <div className="seab-section-head">
                            <h2 className="seab-h2">{t('catalogTitle')}</h2>
                            <span className="seab-hint">{t('swipeHint')}</span>
                        </div>
                        <div className="seab-track">
                            {products.map((p) => (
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
                                        <h3 className="seab-h3">{p.name[lang]}</h3>
                                        <p className="seab-desc">{p.desc[lang]}</p>
                                        <div className="seab-card-foot">
                                            <span className="seab-price">{priceLabel(p.price, lang)}</span>
                                            <span className="seab-more">{t('detailsLabel')}</span>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>

                    <section className="seab-section">
                        <h2 className="seab-h2">{t('servicesTitle')}</h2>
                        <div className="seab-svc-grid">
                            {site.services.map((s) => (
                                <div className="seab-svc" key={s.name.en}>
                                    <span className="seab-svc-icon" aria-hidden>{s.icon}</span>
                                    <h3 className="seab-h3">{s.name[lang]}</h3>
                                    <p className="seab-desc">{s.desc[lang]}</p>
                                </div>
                            ))}
                        </div>
                    </section>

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
                            <a className="seab-btn seab-btn-teal" href={site.mapsUrl} target="_blank" rel="noreferrer">{t('mapsLink')}</a>
                        </div>
                    </section>
                </main>

                <footer className="seab-footer">
                    <a className="seab-btn seab-btn-coral seab-btn-big" href={waHref(site.whatsapp, t('waMessage'))} target="_blank" rel="noreferrer">{t('ctaWhatsApp')}</a>
                    <p className="seab-footnote">{t('footerNote')}</p>
                </footer>

                {open && (
                    <ProductDetail product={open} lang={lang} whatsapp={site.whatsapp} onClose={() => setOpenId(null)} />
                )}
            </div>
        </div>
    );
}

function ProductDetail({ product, lang, whatsapp, onClose }: {
    product: Product; lang: Lang; whatsapp: string; onClose: () => void;
}) {
    const t = (key: string) => STRINGS[key][lang];
    return (
        <div className="seab-modal" role="dialog" aria-modal="true" aria-label={product.name[lang]} onClick={onClose}>
            <div className="seab-modal-card" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="seab-modal-close" aria-label={t('closeLabel')} onClick={onClose}>×</button>
                <img className="seab-modal-img" src={photoUrl(product.img)} alt={product.name[lang]} />
                <div className="seab-modal-body">
                    <div className="seab-modal-head">
                        <h3 className="seab-h2">{product.name[lang]}</h3>
                        <span className={`seab-badge ${product.inStock ? 'is-in' : 'is-out'}`}>
                            {product.inStock ? t('inStock') : t('outOfStock')}
                        </span>
                    </div>
                    <p className="seab-desc">{product.desc[lang]}</p>
                    <div className="seab-modal-foot">
                        <span className="seab-price seab-price-big">{priceLabel(product.price, lang)}</span>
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
