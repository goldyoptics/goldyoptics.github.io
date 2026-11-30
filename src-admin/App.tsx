// Goldy Optics — لوحة تحكم تجريبية (front-end demo, no real backend)
// All state lives in the browser (localStorage). Nothing is sent anywhere.
import { useEffect, useMemo, useState } from 'react';
import {
    DEFAULT_PRODUCTS, DEFAULT_SETTINGS, LANGS, PHOTO_CHOICES, DEFAULT_SERVICES, DEFAULT_BRANDS, DEFAULT_BRANCHES, SPEC_FIELDS, LOOK_SHAPES, LOOK_FINISHES, DEFAULT_LOOK, MODEL_KINDS,
    type DemoProduct, type DemoBrand, type DemoService, type DemoBranch, type Lang, type StoreSettings,
} from './content';
import { Services } from './Services';
import { Brands } from './Brands';
import { Branches } from './Branches';
import { AdminInstall } from './AdminInstall';
import { getToken, saveToken, hasToken, publishAll } from './publish';

type Screen = 'login' | 'dashboard' | 'products' | 'editor' | 'services' | 'brands' | 'branches' | 'settings' | 'publish';

interface PubState { pending: number; lastPublished: string }

interface Persisted {
    products: DemoProduct[];
    services: DemoService[];
    brands: DemoBrand[];
    branches: DemoBranch[];
    settings: StoreSettings;
    pub: PubState;
}

const STORE_KEY = 'goldy-admin-demo-v1';

function defaults(): Persisted {
    return {
        products: DEFAULT_PRODUCTS,
        services: DEFAULT_SERVICES,
        brands: DEFAULT_BRANDS,
        branches: DEFAULT_BRANCHES,
        settings: DEFAULT_SETTINGS,
        pub: { pending: 0, lastPublished: new Date().toISOString() },
    };
}

// The demo host can sandbox storage, so every access is guarded;
// without storage the demo still works for the session (in-memory).
const storage = {
    get(): string | null {
        try { return localStorage.getItem(STORE_KEY); } catch { return null; }
    },
    set(v: string) {
        try { localStorage.setItem(STORE_KEY, v); } catch { /* storage unavailable */ }
    },
};

function load(): Persisted {
    try {
        const raw = storage.get();
        if (raw) {
            const parsed = JSON.parse(raw) as Persisted;
            if (!parsed.services) parsed.services = DEFAULT_SERVICES;
            if (!parsed.brands) parsed.brands = DEFAULT_BRANDS;
            if (!parsed.branches || parsed.branches.length === 0) parsed.branches = DEFAULT_BRANCHES;
            // The site's own catalogue is the source of truth: every product that is
            // live today is always here, and a saved draft only overrides the fields
            // it actually changed. Without this a stale browser could publish a
            // short list and wipe the rest of the shop.
            const savedProducts = parsed.products ?? [];
            parsed.products = DEFAULT_PRODUCTS.map((base) => {
                const saved = savedProducts.find((p) => p.id === base.id);
                return saved ? { ...base, ...saved } : base;
            });
            savedProducts.filter((p) => !DEFAULT_PRODUCTS.some((b) => b.id === p.id)).forEach((p) => parsed.products.push(p));
            return parsed;
        }
    } catch { /* fall through to defaults */ }
    return defaults();
}

const fmtPrice = (prices?: { usd: number; eur: number }) =>
    prices ? `$${Number(prices.usd || 0).toLocaleString('en-US')} · €${Number(prices.eur || 0).toLocaleString('en-US')}` : '—';
const fmtDate = (iso: string) =>
    new Date(iso).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' });

export function App() {
    const [data, setData] = useState<Persisted>(load);
    const [screen, setScreen] = useState<Screen>('login');
    const [authed, setAuthed] = useState(false);
    const [editingId, setEditingId] = useState<string | 'new' | null>(null);

    useEffect(() => {
        storage.set(JSON.stringify(data));
    }, [data]);

    // Every mutation marks unpublished changes, like a real CMS draft flow.
    const mutate = (fn: (d: Persisted) => Persisted) =>
        setData((d) => { const next = fn(d); return { ...next, pub: { ...next.pub, pending: next.pub.pending + 1 } }; });

    const publish = () =>
        setData((d) => ({ ...d, pub: { pending: 0, lastPublished: new Date().toISOString() } }));

    const go = (s: Screen) => { setScreen(s); window.scrollTo({ top: 0 }); };

    const openEditor = (id: string | 'new') => { setEditingId(id); go('editor'); };

    if (!authed || screen === 'login') {
        return <Login onEnter={() => { setAuthed(true); go('dashboard'); }} />;
    }

    return (
        <div className="adm-shell">
            <header className="adm-top">
                <div className="adm-brand">
                    <span className="adm-logo">Goldy <b>Optics</b></span>
                    <span className="adm-sub">لوحة التحكم</span>
                </div>
                <button className="adm-logout" onClick={() => { setAuthed(false); go('login'); }}>خروج</button>
            </header>

            <div className="adm-demobar">نسخة تجريبية — التعديلات تُحفظ في هذا المتصفح فقط ولا تغيّر موقعًا حقيقيًا.</div>

            {screen === 'dashboard' && (
                <div className="adm-main" style={{ paddingBottom: 0 }}>
                    <AdminInstall />
                </div>
            )}
            {screen === 'dashboard' && (
                <Dashboard data={data} publish={publish} go={go} openEditor={openEditor} />
            )}
            {screen === 'products' && (
                <Products data={data} mutate={mutate} openEditor={openEditor} />
            )}
            {screen === 'editor' && editingId !== null && (
                <Editor
                    key={String(editingId)}
                    productId={editingId}
                    data={data}
                    mutate={mutate}
                    done={() => go('products')}
                />
            )}
            {screen === 'services' && (
                <Services data={data} mutate={mutate} />
            )}
            {screen === 'brands' && (
                <Brands data={data} mutate={mutate} />
            )}
            {screen === 'branches' && (
                <Branches branches={data.branches} onChange={(next) => mutate((d) => ({ ...d, branches: next }))} />
            )}
            {screen === 'publish' && <Publish data={data} />}
            {screen === 'settings' && (
                <Settings data={data} mutate={mutate} reset={() => setData(defaults())} />
            )}

            <nav className="adm-nav">
                <button className={screen === 'dashboard' ? 'on' : ''} onClick={() => go('dashboard')}>
                    <i>⌂</i>الرئيسية
                </button>
                <button className={screen === 'products' || screen === 'editor' ? 'on' : ''} onClick={() => go('products')}>
                    <i>◫</i>المنتجات
                </button>
                <button className={screen === 'services' ? 'on' : ''} onClick={() => go('services')}>
                    <i>◎</i>الخدمات
                </button>
                <button className={screen === 'brands' ? 'on' : ''} onClick={() => go('brands')}>
                    <i>✦</i>الماركات
                </button>
                <button className={screen === 'branches' ? 'on' : ''} onClick={() => go('branches')}>
                    الفروع
                </button>
                <button className={screen === 'publish' ? 'on' : ''} onClick={() => go('publish')}>
                    النشر على الموقع
                </button>
                <button className={screen === 'settings' ? 'on' : ''} onClick={() => go('settings')}>
                    <i>⚙</i>الإعدادات
                </button>
            </nav>
        </div>
    );
}

/* ------------------------------ Login ------------------------------ */

function Login({ onEnter }: { onEnter: () => void }) {
    const [user, setUser] = useState('manager');
    const [pass, setPass] = useState('demo1234');
    return (
        <div className="adm-login">
            <div className="adm-login-card">
                <span className="adm-login-logo">Goldy <b>Optics</b></span>
                <h1>لوحة تحكم المتجر</h1>
                <p className="adm-login-note">
                    شاشة دخول تجريبية: أي اسم مستخدم وكلمة مرور تعمل هنا.
                </p>
                <label>اسم المستخدم
                    <input value={user} onChange={(e) => setUser(e.target.value)} dir="ltr" />
                </label>
                <label>كلمة المرور
                    <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} dir="ltr" />
                </label>
                <button className="adm-btn adm-btn-coral adm-btn-block" onClick={onEnter}>دخول</button>
                <AdminInstall />
                <span className="adm-login-demo">عرض تجريبي — لا توجد قاعدة بيانات حقيقية</span>
            </div>
        </div>
    );
}

/* ---------------------------- Dashboard ---------------------------- */

function Dashboard({ data, publish, go, openEditor }: {
    data: Persisted; publish: () => void;
    go: (s: Screen) => void; openEditor: (id: string | 'new') => void;
}) {
    const total = data.products.length;
    const available = data.products.filter((p) => p.inStock && !p.hidden).length;
    const hidden = data.products.filter((p) => p.hidden).length;
    const pending = data.pub.pending;

    return (
        <main className="adm-main">
            <h2 className="adm-h">أهلًا بك 👋</h2>
            <p className="adm-muted">نظرة سريعة على حالة متجرك اليوم.</p>

            <section className={`adm-pub ${pending ? 'is-pending' : 'is-live'}`}>
                <div className="adm-pub-row">
                    <span className="adm-dot" />
                    <div>
                        {pending === 0 ? (
                            <>
                                <b>الموقع منشور</b>
                                <small>آخر نشر: {fmtDate(data.pub.lastPublished)}</small>
                            </>
                        ) : (
                            <>
                                <b>لديك {pending} {pending === 1 ? 'تغيير' : 'تغييرات'} بانتظار النشر</b>
                                <small>لن تظهر على الموقع حتى تنشرها</small>
                            </>
                        )}
                    </div>
                </div>
                {pending > 0 && (
                    <button className="adm-btn adm-btn-coral adm-btn-block" onClick={publish}>
                        انشر التغييرات الآن
                    </button>
                )}
            </section>

            <section className="adm-stats">
                <div className="adm-stat"><b>{total}</b><span>منتج</span></div>
                <div className="adm-stat"><b>{available}</b><span>متوفر</span></div>
                <div className="adm-stat"><b>{hidden}</b><span>مخفي</span></div>
            </section>

            <section className="adm-actions">
                <button className="adm-action" onClick={() => go('products')}>
                    <i>◫</i>
                    <b>إدارة المنتجات</b>
                    <small>تعديل، إخفاء، حذف، إضافة</small>
                </button>
                <button className="adm-action" onClick={() => go('settings')}>
                    <i>⚙</i>
                    <b>بيانات التواصل</b>
                    <small>واتساب، الهاتف، العنوان، المواعيد</small>
                </button>
                <button className="adm-action" onClick={() => openEditor('new')}>
                    <i>＋</i>
                    <b>أضف منتجًا جديدًا</b>
                    <small>صورة وسعر واسم بست لغات</small>
                </button>
                <a className="adm-action" href="/" target="_blank" rel="noreferrer">
                    <i>↗</i>
                    <b>معاينة موقع المتجر</b>
                    <small>النسخة التجريبية كما يراها الزائر</small>
                </a>
            </section>
        </main>
    );
}

/* ---------------------------- Products ----------------------------- */

function Products({ data, mutate, openEditor }: {
    data: Persisted;
    mutate: (fn: (d: Persisted) => Persisted) => void;
    openEditor: (id: string | 'new') => void;
}) {
    const [confirmId, setConfirmId] = useState<string | null>(null);

    const toggle = (id: string, key: 'inStock' | 'hidden') =>
        mutate((d) => ({
            ...d,
            products: d.products.map((p) => (p.id === id ? { ...p, [key]: !p[key] } : p)),
        }));

    const remove = (id: string) =>
        mutate((d) => ({ ...d, products: d.products.filter((p) => p.id !== id) }));

    return (
        <main className="adm-main">
            <div className="adm-listhead">
                <div>
                    <h2 className="adm-h">المنتجات</h2>
                    <p className="adm-muted">{data.products.length} منتجات في الكتالوج</p>
                </div>
                <button className="adm-btn adm-btn-coral" onClick={() => openEditor('new')}>＋ منتج جديد</button>
            </div>

            <div className="adm-plist">
                {data.products.map((p) => (
                    <article key={p.id} className={`adm-prow ${p.hidden ? 'is-hidden' : ''}`}>
                        <img src={p.img} alt={p.name.ar} />
                        <div className="adm-pinfo">
                            <b>{p.name.ar}</b>
                            <span className="adm-price">{fmtPrice(p.prices)}</span>
                            <div className="adm-toggles">
                                <label className="adm-switch">
                                    <input type="checkbox" checked={p.inStock} onChange={() => toggle(p.id, 'inStock')} />
                                    <span className="adm-slider" />
                                    <em>متوفر</em>
                                </label>
                                <label className="adm-switch">
                                    <input type="checkbox" checked={!p.hidden} onChange={() => toggle(p.id, 'hidden')} />
                                    <span className="adm-slider" />
                                    <em>ظاهر</em>
                                </label>
                            </div>
                        </div>
                        <div className="adm-pbtns">
                            <button className="adm-mini" onClick={() => openEditor(p.id)}>تعديل</button>
                            {confirmId === p.id ? (
                                <>
                                    <button className="adm-mini adm-mini-danger" onClick={() => { remove(p.id); setConfirmId(null); }}>تأكيد الحذف</button>
                                    <button className="adm-mini" onClick={() => setConfirmId(null)}>تراجع</button>
                                </>
                            ) : (
                                <button className="adm-mini adm-mini-outline" onClick={() => setConfirmId(p.id)}>حذف</button>
                            )}
                        </div>
                    </article>
                ))}
            </div>
        </main>
    );
}

/* ----------------------------- Editor ------------------------------ */

function Editor({ productId, data, mutate, done }: {
    productId: string | 'new';
    data: Persisted;
    mutate: (fn: (d: Persisted) => Persisted) => void;
    done: () => void;
}) {
    const isNew = productId === 'new';
    const existing = !isNew ? data.products.find((p) => p.id === productId) : undefined;

    const [img, setImg] = useState(existing?.img ?? PHOTO_CHOICES[0].src);
    const [brand, setBrand] = useState(existing?.brand ?? '');
    const [usd, setUsd] = useState(existing?.prices ? String(existing.prices.usd) : '');
    const [eur, setEur] = useState(existing?.prices ? String(existing.prices.eur) : '');
    const [name, setName] = useState<Record<Lang, string>>(
        existing ? { ...existing.name } : { ar: '', en: '', ru: '', de: '', cs: '', pl: '' },
    );
    const [inStock, setInStock] = useState(existing?.inStock ?? true);
    const [specs, setSpecs] = useState<Record<string, Record<Lang, string>>>(() => {
        const base: Record<string, Record<Lang, string>> = {};
        SPEC_FIELDS.forEach((f) => {
            base[f.key] = (existing?.specs?.[f.key] as Record<Lang, string>) ?? { ar: '', en: '', ru: '', de: '', cs: '', pl: '' };
        });
        return base;
    });
    const [look, setLook] = useState(() => ({ ...DEFAULT_LOOK, ...(existing?.look ?? {}) }));
    const [modelKind, setModelKind] = useState(existing?.model?.kind ?? 'procedural');
    const [glbUrl, setGlbUrl] = useState(existing?.model?.glb ?? '');
    const [framesText, setFramesText] = useState((existing?.model?.frames ?? []).join('\n'));
    const [lang, setLang] = useState<Lang>('ar');
    const [pickerOpen, setPickerOpen] = useState(false);

    const frames = framesText.split(/[\n,]+/).map((f) => f.trim()).filter(Boolean);
    const model = {
        kind: modelKind,
        glb: modelKind === 'glb' ? glbUrl.trim() : undefined,
        frames: modelKind === 'turntable' ? frames : undefined,
    };
    const valid = name.ar.trim().length > 0 && Number(usd) > 0 && Number(eur) > 0;

    const save = () => {
        if (!valid) return;
        mutate((d) => {
            if (isNew) {
                const id = `p-${Date.now()}`;
                return {
                    ...d,
                    products: [{ id, img, brand, prices: { usd: Number(usd), eur: Number(eur) }, name: { ...name }, inStock, hidden: false, specs, look, model }, ...d.products],
                };
            }
            return {
                ...d,
                products: d.products.map((p) =>
                    p.id === productId ? { ...p, img, brand, prices: { usd: Number(usd), eur: Number(eur) }, name: { ...name }, inStock, specs, look, model } : p),
            };
        });
        done();
    };

    const active = LANGS.find((l) => l.code === lang)!;

    return (
        <main className="adm-main">
            <div className="adm-listhead">
                <h2 className="adm-h">{isNew ? 'منتج جديد' : 'تعديل المنتج'}</h2>
                <button className="adm-mini" onClick={done}>إلغاء</button>
            </div>

            <section className="adm-card">
                <span className="adm-label">صورة المنتج</span>
                <div className="adm-photo" onClick={() => setPickerOpen(true)}>
                    <img src={img} alt="الصورة المختارة" />
                    <span className="adm-photo-cta">اضغط لتغيير الصورة</span>
                </div>

                <span className="adm-label">السعر (دولار ويورو)</span>
                <div className="adm-prices">
                    <label className="adm-field">دولار (USD)
                        <input inputMode="decimal" dir="ltr" placeholder="49"
                            value={usd} onChange={(e) => setUsd(e.target.value.replace(/[^0-9.]/g, ''))} />
                    </label>
                    <label className="adm-field">يورو (EUR)
                        <input inputMode="decimal" dir="ltr" placeholder="45"
                            value={eur} onChange={(e) => setEur(e.target.value.replace(/[^0-9.]/g, ''))} />
                    </label>
                </div>
                <small className="adm-muted">الأسعار بالدولار واليورو فقط، وتظهر بكل اللغات بصيغة كل لغة.</small>

                <label className="adm-field">الماركة
                    <select value={brand} onChange={(e) => setBrand(e.target.value)}>
                        <option value="">بدون ماركة</option>
                        {data.brands.slice().sort((x, y) => x.order - y.order).map((b) => (
                            <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                    </select>
                </label>
                <small className="adm-muted">الماركة بتظهر على كارت المنتج وبتخلي الزائر يفلتر التشكيلة بيها.</small>

                <span className="adm-label">اسم المنتج بكل اللغات</span>
                <div className="adm-langtabs">
                    {LANGS.map((l) => (
                        <button key={l.code}
                            className={`${lang === l.code ? 'on' : ''} ${name[l.code].trim() ? 'has' : ''}`}
                            onClick={() => setLang(l.code)}>
                            {l.label}
                        </button>
                    ))}
                </div>
                <input
                    className="adm-langinput"
                    dir={active.dir}
                    placeholder={active.code === 'ar' ? 'الاسم بالعربية (مطلوب)' : `Name (${active.label})`}
                    value={name[lang]}
                    onChange={(e) => setName({ ...name, [lang]: e.target.value })}
                />
                <small className="adm-muted">اللغات ذات النقطة الخضراء لها اسم بالفعل.</small>

                <span className="adm-label">مواصفات العدسة والإطار (باللغة المختارة)</span>
                {SPEC_FIELDS.map((f) => (
                    <label className="adm-field" key={f.key}>{f.label}
                        <input
                            dir={active.dir}
                            placeholder={f.label}
                            value={specs[f.key][lang]}
                            onChange={(e) => setSpecs({ ...specs, [f.key]: { ...specs[f.key], [lang]: e.target.value } })}
                        />
                    </label>
                ))}

                <span className="adm-label">شكل النظارة ثلاثي الأبعاد</span>
                <label className="adm-field">شكل الإطار
                    <select value={look.shape} onChange={(e) => setLook({ ...look, shape: e.target.value })}>
                        {LOOK_SHAPES.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
                    </select>
                </label>
                <label className="adm-field">خامة الإطار
                    <select value={look.finish} onChange={(e) => setLook({ ...look, finish: e.target.value })}>
                        {LOOK_FINISHES.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
                    </select>
                </label>
                <label className="adm-field">لون الإطار
                    <div className="adm-viewrow">
                        <input type="color" className="adm-color" value={look.frameColor} onChange={(e) => setLook({ ...look, frameColor: e.target.value })} />
                        <input dir="ltr" value={look.frameColor} onChange={(e) => setLook({ ...look, frameColor: e.target.value })} />
                    </div>
                </label>
                <label className="adm-field">لون العدسة
                    <div className="adm-viewrow">
                        <input type="color" className="adm-color" value={look.lensColor} onChange={(e) => setLook({ ...look, lensColor: e.target.value })} />
                        <input dir="ltr" value={look.lensColor} onChange={(e) => setLook({ ...look, lensColor: e.target.value })} />
                    </div>
                </label>
                <label className="adm-switch adm-switch-row adm-inline">
                    <input type="checkbox" checked={look.mirror} onChange={() => setLook({ ...look, mirror: !look.mirror })} />
                    <span className="adm-slider" />
                    <em>عدسة معكوسة (مرايا)</em>
                </label>
                <small className="adm-muted">الشكل والألوان تُستخدم في العرض ثلاثي الأبعاد وفي تجربة الكاميرا.</small>

                <span className="adm-label">مصدر النظارة الحقيقي</span>
                <label className="adm-field">نوع العرض
                    <select value={modelKind} onChange={(e) => setModelKind(e.target.value)}>
                        {MODEL_KINDS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
                    </select>
                </label>
                {modelKind === 'glb' && (
                    <label className="adm-field">رابط ملف .glb
                        <input dir="ltr" placeholder="/models/round-gold.glb"
                            value={glbUrl} onChange={(e) => setGlbUrl(e.target.value)} />
                    </label>
                )}
                {modelKind === 'turntable' && (
                    <label className="adm-field">روابط صور الدوران (صورة بكل سطر)
                        <textarea dir="ltr" rows={4} placeholder="/turntable/round-gold/01.webp"
                            value={framesText} onChange={(e) => setFramesText(e.target.value)} />
                    </label>
                )}
                <small className="adm-muted">
                    موديل تقديري: يبنيه الموقع من الشكل والألوان (سريع، لكنه ليس نظارة المالك بالضبط).
                    ملف .glb: صورة مطابقة للنظارة الحقيقية. صور دوران: 24-36 صورة بزاوية كل 10-15 درجة.
                </small>

                <label className="adm-switch adm-switch-row">
                    <input type="checkbox" checked={inStock} onChange={() => setInStock(!inStock)} />
                    <span className="adm-slider" />
                    <em>متوفر في المخزون</em>
                </label>

                <button className="adm-btn adm-btn-coral adm-btn-block" disabled={!valid} onClick={save}>
                    {isNew ? 'إضافة المنتج' : 'حفظ التعديلات'}
                </button>
                {!valid && <small className="adm-muted">أدخل الاسم بالعربية والسعر أولًا.</small>}
            </section>

            {pickerOpen && (
                <div className="adm-modal" onClick={() => setPickerOpen(false)}>
                    <div className="adm-modal-card" onClick={(e) => e.stopPropagation()}>
                        <b>اختر صورة</b>
                        <small className="adm-muted">في النظام الحقيقي يرفع المالك صورًا من هاتفه.</small>
                        <div className="adm-photogrid">
                            {PHOTO_CHOICES.map((c) => (
                                <button key={c.src} className={img === c.src ? 'on' : ''}
                                    onClick={() => { setImg(c.src); setPickerOpen(false); }}>
                                    <img src={c.src} alt={c.label} />
                                </button>
                            ))}
                        </div>
                        <button className="adm-mini" onClick={() => setPickerOpen(false)}>إغلاق</button>
                    </div>
                </div>
            )}
        </main>
    );
}

/* ----------------------------- Settings ---------------------------- */

function Settings({ data, mutate, reset }: {
    data: Persisted;
    mutate: (fn: (d: Persisted) => Persisted) => void;
    reset: () => void;
}) {
    const [form, setForm] = useState<StoreSettings>({ ...data.settings });
    const [saved, setSaved] = useState(false);

    const set = (k: keyof StoreSettings) => (e: React.ChangeEvent<HTMLInputElement>) =>
        { setForm({ ...form, [k]: e.target.value }); setSaved(false); };

    const save = () => {
        mutate((d) => ({ ...d, settings: { ...form } }));
        setSaved(true);
    };

    return (
        <main className="adm-main">
            <h2 className="adm-h">بيانات التواصل والمتجر</h2>
            <p className="adm-muted">تظهر هذه البيانات في قسم «زورونا» وعلى زر واتساب في الموقع.</p>

            <section className="adm-card">
                <label className="adm-field">اسم المالك (عربي)
                    <input value={form.owner} onChange={set('owner')} />
                </label>
                <label className="adm-field">اسم المالك (إنجليزي)
                    <input dir="ltr" value={form.ownerEn} onChange={set('ownerEn')} />
                </label>
                <label className="adm-field">رقم واتساب (بصيغة دولية)
                    <input dir="ltr" value={form.whatsapp} onChange={set('whatsapp')} />
                </label>
                <label className="adm-field">رقم الهاتف
                    <input dir="ltr" value={form.phone} onChange={set('phone')} />
                </label>
                <label className="adm-field">العنوان
                    <input value={form.address} onChange={set('address')} />
                </label>
                <label className="adm-field">مواعيد العمل
                    <input value={form.hours} onChange={set('hours')} />
                </label>
                <button className="adm-btn adm-btn-coral adm-btn-block" onClick={save}>حفظ البيانات</button>
                {saved && <small className="adm-saved">✓ تم الحفظ — بانتظار النشر</small>}
            </section>

            <section className="adm-card adm-danger">
                <b>إعادة ضبط العرض التجريبي</b>
                <p className="adm-muted">ترجع كل المنتجات والبيانات إلى العينة الأصلية.</p>
                <button className="adm-mini adm-mini-danger" onClick={reset}>إعادة الضبط الآن</button>
            </section>
        </main>
    );
}

/* ----------------------------- Publish ----------------------------- */

function Publish({ data }: { data: Persisted }) {
    const [token, setToken] = useState(getToken());
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

    const save = () => {
        saveToken(token);
        setResult({ ok: true, text: token.trim().length > 20 ? '✓ تم حفظ التوكن على هذا الجهاز' : 'امسح التوكن كامل' });
    };

    const publish = async () => {
        setBusy(true);
        setResult(null);
        try {
            const r = await publishAll({
                products: data.products as any[],
                services: data.services as any[],
                brands: data.brands as any[],
                branches: data.branches as any[],
                settings: data.settings as any,
            });
            setResult({ ok: true, text: `✓ تم النشر (${r.products} منتج، إصدار ${r.commit}). الموقع بيتحدث خلال دقيقة.` });
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            const arabic = msg === 'no-token'
                ? 'لازم تحط التوكن الأول'
                : msg.includes('401') ? 'التوكن غير صحيح أو منتهي'
                : msg.includes('403') ? 'التوكن مش مسموح له يكتب في المستودع'
                : msg.includes('404') ? 'المستودع أو الملف مش موجود — راجع صلاحيات التوكن'
                : msg.startsWith('too-few') ? 'البيانات في المتصفح ده أقدم من الموقع، اتعمل تحديث للصفحة قبل النشر'
                : msg;
            setResult({ ok: false, text: `✗ ${arabic}` });
        } finally {
            setBusy(false);
        }
    };

    return (
        <main className="adm-main">
            <h2 className="adm-h">النشر على الموقع</h2>
            <p className="adm-muted">
                لما تضغط «انشر» التعديلات بتتحفظ في مستودع الموقع، والموقع بيتحدث لوحده لكل الزوار خلال دقيقة تقريبًا.
                مفيش أي حاجة بتتطلب منك غير التوكن مرة واحدة.
            </p>

            <section className="adm-card">
                <b>التوكن</b>
                <p className="adm-muted">
                    توكن GitHub خاص بالموقع (صلاحية Contents: Read and write على مستودع goldyoptics.github.io).
                    بيتحفظ في المتصفح ده بس، ومش بيظهر في الموقع ولا بيتبعت لأي حد.
                </p>
                <label className="adm-field">GitHub token
                    <input dir="ltr" type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_..." />
                </label>
                <button className="adm-btn adm-btn-block" onClick={save}>حفظ التوكن على هذا الجهاز</button>
                <small className="adm-muted">{hasToken() ? '✓ التوكن محفوظ على هذا الجهاز' : 'لا يوجد توكن محفوظ بعد'}</small>
            </section>

            <section className="adm-card">
                <b>نشر التعديلات</b>
                <p className="adm-muted">المنتجات والأقسام والبراندات وبيانات التواصل — كل اللي عدلته.</p>
                <button className="adm-btn adm-btn-coral adm-btn-block" disabled={busy || !hasToken()} onClick={publish}>
                    {busy ? 'جاري النشر…' : 'انشر على الموقع الآن'}
                </button>
                {result && (
                    <small className={result.ok ? 'adm-saved' : 'adm-muted'} style={result.ok ? undefined : { color: '#c0392b' }}>
                        {result.text}
                    </small>
                )}
            </section>
        </main>
    );
}
