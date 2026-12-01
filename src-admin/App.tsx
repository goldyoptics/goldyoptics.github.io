// Goldy Optics — admin panel.
// Arabic first (the shop owner reads Arabic), English one tap away.
// Everything is plain words and big buttons: pick a PIN, edit, press publish.
import { useEffect, useState } from 'react';
import {
    DEFAULT_PRODUCTS, DEFAULT_SETTINGS, LANGS, PHOTO_CHOICES, DEFAULT_SERVICES, DEFAULT_BRANDS, DEFAULT_BRANCHES, SPEC_FIELDS, LOOK_SHAPES, LOOK_FINISHES, DEFAULT_LOOK, MODEL_KINDS,
    type DemoProduct, type DemoBrand, type DemoService, type DemoBranch, type Lang, type StoreSettings,
} from './content';
import { Services } from './Services';
import { Brands } from './Brands';
import { Branches } from './Branches';
import { AdminInstall } from './AdminInstall';
import { getToken, saveToken, hasToken, publishAll, verifyToken } from './publish';
import { LangProvider, LangToggle, useT } from './i18n';
import { PIN_LENGTH, hasLock, setLock, checkPin, clearLock } from './lock';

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
// without storage the panel still works for the session (in-memory).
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

export function App() {
    return (
        <LangProvider>
            <Shell />
        </LangProvider>
    );
}

function Shell() {
    const { t, lang } = useT();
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

    const published = () =>
        setData((d) => ({ ...d, pub: { pending: 0, lastPublished: new Date().toISOString() } }));

    const go = (s: Screen) => { setScreen(s); window.scrollTo({ top: 0 }); };

    const openEditor = (id: string | 'new') => { setEditingId(id); go('editor'); };

    const fmtDate = (iso: string) =>
        new Date(iso).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });

    if (!authed || screen === 'login') {
        return <Login onEnter={() => { setAuthed(true); go('dashboard'); }} />;
    }

    return (
        <div className="adm-shell">
            <header className="adm-top">
                <div className="adm-brand">
                    <span className="adm-logo">Goldy <b>Optics</b></span>
                    <span className="adm-sub">{t('لوحة التحكم', 'Control panel')}</span>
                </div>
                <div className="adm-topright">
                    <AdminInstall lang={lang} variant="chip" />
                    <LangToggle />
                    <button className="adm-logout" onClick={() => { setAuthed(false); go('login'); }}>
                        {t('خروج', 'Exit')}
                    </button>
                </div>
            </header>

            <AdminInstall lang={lang} variant="bar" />

            <div className="adm-demobar">
                {t('أي تعديل بيتحفظ على الجهاز ده، وبيظهر للناس لما تضغط «انشر».',
                    'Your edits are saved on this device and go live when you press Publish.')}
            </div>

            {screen === 'dashboard' && (
                <Dashboard data={data} published={published} go={go} openEditor={openEditor} fmtDate={fmtDate} />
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
            {screen === 'services' && <Services data={data} mutate={mutate} />}
            {screen === 'brands' && <Brands data={data} mutate={mutate} />}
            {screen === 'branches' && (
                <Branches branches={data.branches} onChange={(next) => mutate((d) => ({ ...d, branches: next }))} />
            )}
            {screen === 'publish' && <Publish data={data} published={published} />}
            {screen === 'settings' && (
                <Settings data={data} mutate={mutate} reset={() => setData(defaults())} />
            )}

            <nav className="adm-nav">
                <button className={screen === 'dashboard' ? 'on' : ''} onClick={() => go('dashboard')}>
                    <i>⌂</i>{t('الرئيسية', 'Home')}
                </button>
                <button className={screen === 'products' || screen === 'editor' ? 'on' : ''} onClick={() => go('products')}>
                    <i>◫</i>{t('المنتجات', 'Products')}
                </button>
                <button className={screen === 'branches' ? 'on' : ''} onClick={() => go('branches')}>
                    <i>◉</i>{t('الفروع', 'Branches')}
                </button>
                <button className={screen === 'publish' ? 'on' : ''} onClick={() => go('publish')}>
                    <i>↑</i>{t('انشر', 'Publish')}
                </button>
                <button className={screen === 'settings' ? 'on' : ''} onClick={() => go('settings')}>
                    <i>⚙</i>{t('بياناتي', 'My data')}
                </button>
            </nav>
        </div>
    );
}

/* ------------------------------ Login ------------------------------ */

type PinMode = 'unlock' | 'create' | 'confirm';

function Login({ onEnter }: { onEnter: () => void }) {
    const { t, lang } = useT();
    const [mode, setMode] = useState<PinMode>(hasLock() ? 'unlock' : 'create');
    const [pin, setPin] = useState('');
    const [first, setFirst] = useState('');
    const [msg, setMsg] = useState('');
    const [tries, setTries] = useState(0);
    const [wait, setWait] = useState(0);
    const [resetOpen, setResetOpen] = useState(false);
    const [token, setToken] = useState('');
    const [busy, setBusy] = useState(false);
    const [wrong, setWrong] = useState(0);

    useEffect(() => {
        if (wait <= 0) return;
        const id = window.setInterval(() => setWait((w) => (w <= 1 ? 0 : w - 1)), 1000);
        return () => window.clearInterval(id);
    }, [wait]);

    const submit = (value: string) => {
        if (value.length !== PIN_LENGTH) return;
        if (mode === 'create') {
            setFirst(value);
            setPin('');
            setMode('confirm');
            setMsg(t('اكتب نفس الرقم تاني للتأكيد.', 'Type the same PIN again to confirm.'));
            return;
        }
        if (mode === 'confirm') {
            if (value === first) {
                setLock(value);
                onEnter();
                return;
            }
            setMode('create');
            setFirst('');
            setPin('');
            setMsg(t('الرقمين مش زي بعض. اختار رقم من جديد.', 'The two PINs did not match. Pick a new one.'));
            return;
        }
        if (checkPin(value)) {
            onEnter();
            return;
        }
        const next = tries + 1;
        setTries(next);
        setPin('');
        setWrong((w) => w + 1);
        if (next >= 5) {
            setTries(0);
            setWait(30);
            setMsg(t('استنى ٣٠ ثانية وجرب تاني.', 'Wait 30 seconds and try again.'));
        } else {
            setMsg(t('الرقم مش صح. جرب تاني.', 'That PIN is not right. Try again.'));
        }
    };

    const press = (d: string) => {
        if (wait > 0) return;
        const next = pin + d;
        if (next.length > PIN_LENGTH) return;
        setPin(next);
        if (next.length === PIN_LENGTH) window.setTimeout(() => submit(next), 150);
    };

    const reset = async () => {
        setBusy(true);
        setMsg('');
        const ok = await verifyToken(token);
        setBusy(false);
        if (!ok) {
            setMsg(t('التوكن مش صح. جرب تاني.', 'That token is not right. Try again.'));
            return;
        }
        saveToken(token);
        clearLock();
        setResetOpen(false);
        setToken('');
        setMode('create');
        setFirst('');
        setPin('');
        setMsg(t('تم التحقق ✓ اختار رقم سري جديد.', 'Checked ✓ Pick a new PIN.'));
    };

    const title = mode === 'unlock'
        ? t('اكتب الرقم السري', 'Enter your PIN')
        : mode === 'create'
            ? t('اختار رقم سري للوحة', 'Choose a PIN for the panel')
            : t('اكتب الرقم تاني', 'Type the PIN again');

    const note = mode === 'unlock'
        ? t('الرقم اللي اخترته أول مرة.', 'The PIN you chose the first time.')
        : t('٤ أرقام تحفظها. اللوحة بتفتح بيهم على الجهاز ده.', 'Four digits you will remember. The panel opens with it on this device.');

    return (
        <div className="adm-login">
            <div className="adm-login-card">
                <div className="adm-login-top"><LangToggle /></div>
                <span className="adm-login-logo">Goldy <b>Optics</b></span>
                <h1>{title}</h1>
                <p className="adm-login-note">{note}</p>

                <AdminInstall lang={lang} />

                <div className={`adm-dots ${wrong ? 'shake' : ''}`} key={wrong}>
                    {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                        <span key={i} className={i < pin.length ? 'on' : ''} />
                    ))}
                </div>

                {msg && <p className="adm-pinmsg">{wait > 0 ? `${msg} (${wait})` : msg}</p>}

                <div className="adm-keypad">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                        <button key={d} type="button" onClick={() => press(d)} disabled={wait > 0}>{d}</button>
                    ))}
                    <button type="button" className="adm-key-alt" onClick={() => setPin(pin.slice(0, -1))} disabled={wait > 0} aria-label={t('مسح', 'Delete')}>⌫</button>
                    <button type="button" onClick={() => press('0')} disabled={wait > 0}>0</button>
                    <button type="button" className="adm-key-ok" onClick={() => submit(pin)} disabled={wait > 0 || pin.length !== PIN_LENGTH} aria-label={t('تأكيد', 'Confirm')}>✓</button>
                </div>

                {mode === 'unlock' && !resetOpen && (
                    <button type="button" className="adm-link" onClick={() => setResetOpen(true)}>
                        {t('نسيت الرقم؟', 'Forgot the PIN?')}
                    </button>
                )}

                {resetOpen && (
                    <div className="adm-resetbox">
                        <b>{t('تصفير الرقم', 'Reset the PIN')}</b>
                        <small className="adm-muted">
                            {t('الصق توكن الموقع اللي اتحفظ عندك، وبعدها تختار رقم جديد.',
                                'Paste the site token you saved, then choose a new PIN.')}
                        </small>
                        <input dir="ltr" type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_…" />
                        <div className="adm-viewrow">
                            <button type="button" className="adm-btn adm-btn-coral" disabled={busy || token.trim().length < 20} onClick={reset}>
                                {busy ? t('جاري التحقق…', 'Checking…') : t('تحقق وصفّر', 'Check and reset')}
                            </button>
                            <button type="button" className="adm-link" onClick={() => { setResetOpen(false); setMsg(''); }}>
                                {t('إلغاء', 'Cancel')}
                            </button>
                        </div>
                    </div>
                )}

                <span className="adm-login-demo">{t('الرقم بيتحفظ على الجهاز ده بس.', 'The PIN stays on this device only.')}</span>
            </div>
        </div>
    );
}

/* ---------------------------- Dashboard ---------------------------- */

function Dashboard({ data, published, go, openEditor, fmtDate }: {
    data: Persisted; published: () => void;
    go: (s: Screen) => void; openEditor: (id: string | 'new') => void;
    fmtDate: (iso: string) => string;
}) {
    const { t, lang } = useT();
    const total = data.products.length;
    const available = data.products.filter((p) => p.inStock && !p.hidden).length;
    const hidden = data.products.filter((p) => p.hidden).length;
    const pending = data.pub.pending;

    return (
        <main className="adm-main">
            <h2 className="adm-h">{t('أهلًا بك', 'Welcome')}</h2>
            <p className="adm-muted">{t('نظرة سريعة على متجرك.', 'A quick look at your shop.')}</p>

            <section className={`adm-pub ${pending ? 'is-pending' : 'is-live'}`}>
                <div className="adm-pub-row">
                    <span className="adm-dot" />
                    <div>
                        {pending === 0 ? (
                            <>
                                <b>{t('الموقع منشور', 'The site is published')}</b>
                                <small>{t('آخر نشر: ', 'Last publish: ')}{fmtDate(data.pub.lastPublished)}</small>
                            </>
                        ) : (
                            <>
                                <b>{t(`عندك ${pending} ${pending === 1 ? 'تغيير' : 'تغييرات'} لسه مش منشورة`, `${pending} unpublished change${pending === 1 ? '' : 's'}`)}</b>
                                <small>{t('مش هتظهر للناس غير لما تنشر.', 'They stay hidden until you publish.')}</small>
                            </>
                        )}
                    </div>
                </div>
                {pending > 0 && (
                    <button className="adm-btn adm-btn-coral adm-btn-block adm-btn-big" onClick={() => go('publish')}>
                        {t('انشر دلوقتي', 'Publish now')}
                    </button>
                )}
            </section>

            <section className="adm-stats">
                <div className="adm-stat"><b>{total}</b><span>{t('منتج', 'products')}</span></div>
                <div className="adm-stat"><b>{available}</b><span>{t('متوفر', 'in stock')}</span></div>
                <div className="adm-stat"><b>{hidden}</b><span>{t('مخفي', 'hidden')}</span></div>
            </section>

            <section className="adm-tiles">
                <button className="adm-tile" onClick={() => go('products')}>
                    <i>◫</i>
                    <b>{t('المنتجات', 'Products')}</b>
                    <small>{t('تعديل، إخفاء، إضافة', 'Edit, hide, add')}</small>
                </button>
                <button className="adm-tile" onClick={() => go('branches')}>
                    <i>◉</i>
                    <b>{t('الفروع', 'Branches')}</b>
                    <small>{t('العنوان والمواعيد', 'Address and hours')}</small>
                </button>
                <button className="adm-tile" onClick={() => go('services')}>
                    <i>◎</i>
                    <b>{t('الخدمات', 'Services')}</b>
                    <small>{t('الفحص، العدسات، الإصلاح', 'Eye test, lenses, repair')}</small>
                </button>
                <button className="adm-tile" onClick={() => go('brands')}>
                    <i>✦</i>
                    <b>{t('الماركات', 'Brands')}</b>
                    <small>{t('اللي بتظهر في الموقع', 'Shown on the site')}</small>
                </button>
                <button className="adm-tile" onClick={() => go('settings')}>
                    <i>☎</i>
                    <b>{t('بياناتي', 'My data')}</b>
                    <small>{t('واتساب، هاتف، عنوان', 'WhatsApp, phone, address')}</small>
                </button>
                <button className="adm-tile" onClick={() => openEditor('new')}>
                    <i>＋</i>
                    <b>{t('أضف منتج', 'Add a product')}</b>
                    <small>{t('صورة وسعر واسم', 'Photo, price, name')}</small>
                </button>
                <a className="adm-tile adm-tile-link" href="/" target="_blank" rel="noreferrer">
                    <i>↗</i>
                    <b>{t('شوف الموقع', 'See the site')}</b>
                    <small>{t('زي ما الزائر بيشوفه', 'As visitors see it')}</small>
                </a>
                <button className="adm-tile" onClick={() => go('publish')}>
                    <i>↑</i>
                    <b>{t('انشر', 'Publish')}</b>
                    <small>{t('تطلع التعديلات للناس', 'Send your edits live')}</small>
                </button>
            </section>

            <div className="adm-installwrap"><AdminInstall lang={lang} /></div>
        </main>
    );
}

/* ---------------------------- Products ----------------------------- */

function Products({ data, mutate, openEditor }: {
    data: Persisted;
    mutate: (fn: (d: Persisted) => Persisted) => void;
    openEditor: (id: string | 'new') => void;
}) {
    const { t } = useT();
    const [confirmId, setConfirmId] = useState<string | null>(null);
    const [q, setQ] = useState('');

    const toggle = (id: string, key: 'inStock' | 'hidden') =>
        mutate((d) => ({
            ...d,
            products: d.products.map((p) => (p.id === id ? { ...p, [key]: !p[key] } : p)),
        }));

    const remove = (id: string) =>
        mutate((d) => ({ ...d, products: d.products.filter((p) => p.id !== id) }));

    const needle = q.trim().toLowerCase();
    const list = needle
        ? data.products.filter((p) => (p.name.ar + ' ' + (p.name.en ?? '')).toLowerCase().includes(needle))
        : data.products;

    return (
        <main className="adm-main">
            <div className="adm-listhead">
                <div>
                    <h2 className="adm-h">{t('المنتجات', 'Products')}</h2>
                    <p className="adm-muted">{t(`${data.products.length} منتج في الكتالوج`, `${data.products.length} products in the catalogue`)}</p>
                </div>
                <button className="adm-btn adm-btn-coral" onClick={() => openEditor('new')}>＋ {t('منتج جديد', 'New')}</button>
            </div>

            <input
                className="adm-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('دوّر على منتج بالاسم…', 'Search a product…')}
            />

            <div className="adm-plist">
                {list.map((p) => (
                    <article key={p.id} className={`adm-prow ${p.hidden ? 'is-hidden' : ''}`}>
                        <img src={p.img} alt={p.name.ar} />
                        <div className="adm-pinfo">
                            <b>{p.name.ar}</b>
                            <span className="adm-price">{fmtPrice(p.prices)}</span>
                            <div className="adm-toggles">
                                <label className="adm-switch">
                                    <input type="checkbox" checked={p.inStock} onChange={() => toggle(p.id, 'inStock')} />
                                    <span className="adm-slider" />
                                    <em>{t('متوفر', 'In stock')}</em>
                                </label>
                                <label className="adm-switch">
                                    <input type="checkbox" checked={!p.hidden} onChange={() => toggle(p.id, 'hidden')} />
                                    <span className="adm-slider" />
                                    <em>{t('ظاهر', 'Shown')}</em>
                                </label>
                            </div>
                        </div>
                        <div className="adm-pbtns">
                            <button className="adm-mini" onClick={() => openEditor(p.id)}>{t('تعديل', 'Edit')}</button>
                            {confirmId === p.id ? (
                                <>
                                    <button className="adm-mini adm-mini-danger" onClick={() => { remove(p.id); setConfirmId(null); }}>
                                        {t('تأكيد الحذف', 'Confirm')}
                                    </button>
                                    <button className="adm-mini" onClick={() => setConfirmId(null)}>{t('تراجع', 'Back')}</button>
                                </>
                            ) : (
                                <button className="adm-mini adm-mini-outline" onClick={() => setConfirmId(p.id)}>{t('حذف', 'Delete')}</button>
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
    const { t } = useT();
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
                <h2 className="adm-h">{isNew ? t('منتج جديد', 'New product') : t('تعديل المنتج', 'Edit product')}</h2>
                <button className="adm-mini" onClick={done}>{t('إلغاء', 'Cancel')}</button>
            </div>

            <section className="adm-card">
                <span className="adm-label">{t('صورة المنتج', 'Product photo')}</span>
                <div className="adm-photo" onClick={() => setPickerOpen(true)}>
                    <img src={img} alt={t('الصورة المختارة', 'Chosen photo')} />
                    <span className="adm-photo-cta">{t('اضغط لتغيير الصورة', 'Tap to change the photo')}</span>
                </div>

                <span className="adm-label">{t('السعر (دولار ويورو)', 'Price (USD and EUR)')}</span>
                <div className="adm-prices">
                    <label className="adm-field">{t('دولار', 'USD')}
                        <input inputMode="decimal" dir="ltr" placeholder="49"
                            value={usd} onChange={(e) => setUsd(e.target.value.replace(/[^0-9.]/g, ''))} />
                    </label>
                    <label className="adm-field">{t('يورو', 'EUR')}
                        <input inputMode="decimal" dir="ltr" placeholder="45"
                            value={eur} onChange={(e) => setEur(e.target.value.replace(/[^0-9.]/g, ''))} />
                    </label>
                </div>

                <label className="adm-field">{t('الماركة', 'Brand')}
                    <select value={brand} onChange={(e) => setBrand(e.target.value)}>
                        <option value="">{t('بدون ماركة', 'No brand')}</option>
                        {data.brands.slice().sort((x, y) => x.order - y.order).map((b) => (
                            <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                    </select>
                </label>

                <span className="adm-label">{t('اسم المنتج بكل اللغات', 'Product name in every language')}</span>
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
                    placeholder={active.code === 'ar' ? t('الاسم بالعربية (مطلوب)', 'Name in Arabic (required)') : `Name (${active.label})`}
                    value={name[lang]}
                    onChange={(e) => setName({ ...name, [lang]: e.target.value })}
                />

                <span className="adm-label">{t('مواصفات العدسة والإطار (باللغة المختارة)', 'Lens and frame details (in the chosen language)')}</span>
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

                <span className="adm-label">{t('شكل النظارة ثلاثي الأبعاد', 'How the glasses look in 3D')}</span>
                <label className="adm-field">{t('شكل الإطار', 'Frame shape')}
                    <select value={look.shape} onChange={(e) => setLook({ ...look, shape: e.target.value })}>
                        {LOOK_SHAPES.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
                    </select>
                </label>
                <label className="adm-field">{t('خامة الإطار', 'Frame finish')}
                    <select value={look.finish} onChange={(e) => setLook({ ...look, finish: e.target.value })}>
                        {LOOK_FINISHES.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
                    </select>
                </label>
                <label className="adm-field">{t('لون الإطار', 'Frame colour')}
                    <div className="adm-viewrow">
                        <input type="color" className="adm-color" value={look.frameColor} onChange={(e) => setLook({ ...look, frameColor: e.target.value })} />
                        <input dir="ltr" value={look.frameColor} onChange={(e) => setLook({ ...look, frameColor: e.target.value })} />
                    </div>
                </label>
                <label className="adm-field">{t('لون العدسة', 'Lens colour')}
                    <div className="adm-viewrow">
                        <input type="color" className="adm-color" value={look.lensColor} onChange={(e) => setLook({ ...look, lensColor: e.target.value })} />
                        <input dir="ltr" value={look.lensColor} onChange={(e) => setLook({ ...look, lensColor: e.target.value })} />
                    </div>
                </label>
                <label className="adm-switch adm-switch-row adm-inline">
                    <input type="checkbox" checked={look.mirror} onChange={() => setLook({ ...look, mirror: !look.mirror })} />
                    <span className="adm-slider" />
                    <em>{t('عدسة معكوسة (مرايا)', 'Mirrored lens')}</em>
                </label>

                <label className="adm-switch adm-switch-row">
                    <input type="checkbox" checked={inStock} onChange={() => setInStock(!inStock)} />
                    <span className="adm-slider" />
                    <em>{t('متوفر في المخزون', 'In stock')}</em>
                </label>

                <button className="adm-btn adm-btn-coral adm-btn-block adm-btn-big" disabled={!valid} onClick={save}>
                    {isNew ? t('إضافة المنتج', 'Add the product') : t('حفظ التعديلات', 'Save changes')}
                </button>
                {!valid && <small className="adm-muted">{t('اكتب الاسم بالعربية والسعر الأول.', 'Enter the Arabic name and the price first.')}</small>}
            </section>

            {pickerOpen && (
                <div className="adm-modal" onClick={() => setPickerOpen(false)}>
                    <div className="adm-modal-card" onClick={(e) => e.stopPropagation()}>
                        <b>{t('اختر صورة', 'Choose a photo')}</b>
                        <div className="adm-photogrid">
                            {PHOTO_CHOICES.map((c) => (
                                <button key={c.src} className={img === c.src ? 'on' : ''}
                                    onClick={() => { setImg(c.src); setPickerOpen(false); }}>
                                    <img src={c.src} alt={c.label} />
                                </button>
                            ))}
                        </div>
                        <button className="adm-mini" onClick={() => setPickerOpen(false)}>{t('إغلاق', 'Close')}</button>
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
    const { t } = useT();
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
            <h2 className="adm-h">{t('بياناتي وبيانات المتجر', 'My data and the shop')}</h2>
            <p className="adm-muted">{t('البيانات دي بتظهر في قسم «زورونا» وعلى زر واتساب.', 'These show in the Visit us section and on the WhatsApp button.')}</p>

            <section className="adm-card">
                <label className="adm-field">{t('اسم صاحب المتجر (عربي)', 'Owner name (Arabic)')}
                    <input value={form.owner} onChange={set('owner')} />
                </label>
                <label className="adm-field">{t('اسم صاحب المتجر (إنجليزي)', 'Owner name (English)')}
                    <input dir="ltr" value={form.ownerEn} onChange={set('ownerEn')} />
                </label>
                <label className="adm-field">{t('رقم واتساب (بصيغة دولية)', 'WhatsApp number (international)')}
                    <input dir="ltr" value={form.whatsapp} onChange={set('whatsapp')} />
                </label>
                <label className="adm-field">{t('رقم الهاتف', 'Phone number')}
                    <input dir="ltr" value={form.phone} onChange={set('phone')} />
                </label>
                <label className="adm-field">{t('العنوان', 'Address')}
                    <input value={form.address} onChange={set('address')} />
                </label>
                <label className="adm-field">{t('مواعيد العمل', 'Opening hours')}
                    <input value={form.hours} onChange={set('hours')} />
                </label>
                <button className="adm-btn adm-btn-coral adm-btn-block adm-btn-big" onClick={save}>
                    {t('حفظ البيانات', 'Save')}
                </button>
                {saved && <small className="adm-saved">✓ {t('اتحفظت — باقي تنشر', 'Saved — still to publish')}</small>}
            </section>

            <section className="adm-card adm-danger">
                <b>{t('إرجاع البيانات للأصل', 'Reset the data')}</b>
                <p className="adm-muted">{t('كل المنتجات والبيانات ترجع زي الأول.', 'Every product and setting goes back to how it started.')}</p>
                <button className="adm-mini adm-mini-danger" onClick={reset}>{t('إرجاع الآن', 'Reset now')}</button>
            </section>
        </main>
    );
}

/* ----------------------------- Publish ----------------------------- */

function Publish({ data, published }: { data: Persisted; published: () => void }) {
    const { t } = useT();
    const [token, setToken] = useState(getToken());
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
    const [setupOpen, setSetupOpen] = useState(!hasToken());
    const [checking, setChecking] = useState(false);

    const save = async () => {
        setChecking(true);
        const ok = await verifyToken(token);
        setChecking(false);
        if (!ok) {
            setResult({ ok: false, text: t('التوكن مش صح أو مش مسموح له. راجع الرابط اللي فوق.', 'That token is not right or not allowed. Check the link above.') });
            return;
        }
        saveToken(token);
        setSetupOpen(false);
        setResult({ ok: true, text: t('✓ الجهاز اتوصل بالموقع. تقدر تنشر من هنا.', '✓ This device is connected. You can publish from here.') });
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
            published();
            setResult({
                ok: true,
                text: t(`✓ تم النشر (${r.products} منتج). الموقع بيتحدث لكل الناس خلال دقيقة.`,
                    `✓ Published (${r.products} products). The site updates for everyone within a minute.`),
            });
        } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            const plain = msg === 'no-token'
                ? t('الجهاز مش متوصل بالموقع. اضغط «اربط الجهاز» فوق.', 'This device is not connected. Tap "Connect this device" above.')
                : msg.includes('401') ? t('التوكن غير صحيح أو انتهى.', 'The token is wrong or expired.')
                : msg.includes('403') ? t('التوكن مش مسموح له يكتب في المستودع.', 'The token is not allowed to write to the repository.')
                : msg.includes('404') ? t('المستودع أو الملف مش موجود — راجع صلاحيات التوكن.', 'Repository or file not found — check the token permissions.')
                : msg.startsWith('too-few') ? t('النسخة اللي في المتصفح أقدم من الموقع. اعمل تحديث للصفحة وجرب تاني.', 'This browser copy is older than the site. Reload the page and try again.')
                : msg;
            setResult({ ok: false, text: `✗ ${plain}` });
        } finally {
            setBusy(false);
        }
    };

    const connected = hasToken();

    return (
        <main className="adm-main">
            <h2 className="adm-h">{t('النشر على الموقع', 'Publish to the site')}</h2>
            <p className="adm-muted">
                {t('اضغط الزر الكبير، والتعديلات بتظهر لكل الناس خلال دقيقة.',
                    'Press the big button and your changes reach everyone within a minute.')}
            </p>

            <section className={`adm-pub ${connected ? 'is-live' : 'is-pending'}`}>
                <div className="adm-pub-row">
                    <span className="adm-dot" />
                    <div>
                        <b>{connected ? t('الجهاز متوصل بالموقع', 'This device is connected') : t('الجهاز لسه مش متوصل', 'This device is not connected yet')}</b>
                        <small>
                            {connected
                                ? t('الربط اتعمل مرة واحدة وباقي على الجهاز ده.', 'Connected once and kept on this device.')
                                : t('محتاج تربطه مرة واحدة بس، وبعدها مفيش أي إعدادات.', 'You connect it once, and then there is nothing else to set up.')}
                        </small>
                    </div>
                </div>
                {!connected && !setupOpen && (
                    <button className="adm-btn adm-btn-block" onClick={() => setSetupOpen(true)}>
                        {t('اربط الجهاز بالموقع', 'Connect this device')}
                    </button>
                )}
            </section>

            <section className="adm-card">
                <button className="adm-btn adm-btn-coral adm-btn-block adm-btn-huge" disabled={busy || !connected} onClick={publish}>
                    {busy ? t('جاري النشر…', 'Publishing…') : t('انشر على الموقع الآن', 'Publish to the site now')}
                </button>
                {!connected && <small className="adm-muted">{t('اربط الجهاز الأول بزر «اربط الجهاز بالموقع».', 'Connect the device first with "Connect this device".')}</small>}
                {result && (
                    <small className={result.ok ? 'adm-saved' : 'adm-muted'} style={result.ok ? undefined : { color: '#c0392b' }}>
                        {result.text}
                    </small>
                )}
                {result?.ok && (
                    <a className="adm-btn adm-btn-block adm-btn-ghost" href="/" target="_blank" rel="noreferrer">
                        {t('شوف الموقع', 'See the site')}
                    </a>
                )}
            </section>

            {(setupOpen || connected) && (
                <section className="adm-card">
                    <b>{t('إعداد الجهاز', 'Device setup')}</b>
                    <p className="adm-muted">
                        {t('بيتعمل مرة واحدة على جهاز صاحب المتجر، ومش محتاجه تاني.',
                            'Done once on the owner\'s device, never needed again.')}
                    </p>
                    {setupOpen && (
                        <>
                            <details className="adm-details">
                                <summary>{t('إزاي أجيب التوكن؟ (خطوات)', 'How do I get the token? (steps)')}</summary>
                                <ol className="adm-steps">
                                    <li>{t('افتح github.com/settings/tokens?type=beta من الكمبيوتر.', 'Open github.com/settings/tokens?type=beta on a computer.')}</li>
                                    <li>{t('Generate new token، واختار المستودع goldyoptics.github.io بس.', 'Generate new token, pick only the goldyoptics.github.io repository.')}</li>
                                    <li>{t('في Repository permissions خلّي Contents = Read and write.', 'In Repository permissions set Contents = Read and write.')}</li>
                                    <li>{t('انسخ التوكن والصقه هنا، واضغط «تحقق واحفظ».', 'Copy the token, paste it here, tap "Check and save".')}</li>
                                </ol>
                            </details>
                            <label className="adm-field">{t('توكن الموقع', 'Site token')}
                                <input dir="ltr" type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_..." />
                            </label>
                            <button className="adm-btn adm-btn-block" disabled={checking || token.trim().length < 20} onClick={save}>
                                {checking ? t('جاري التحقق…', 'Checking…') : t('تحقق واحفظ', 'Check and save')}
                            </button>
                        </>
                    )}
                    {!setupOpen && (
                        <button className="adm-mini" onClick={() => setSetupOpen(true)}>{t('تغيير التوكن', 'Change the token')}</button>
                    )}
                </section>
            )}
        </main>
    );
}
