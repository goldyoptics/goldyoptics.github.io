// Services editor (demo): each service on the site opens a page of types.
// Edits live in this browser only until the backend exists.
import { useState } from 'react';
import { LANGS, type DemoService, type Lang } from './content';

const EMPTY = { ar: '', en: '', ru: '', de: '', cs: '', pl: '' } as Record<Lang, string>;

export function Services({ data, mutate }: {
    data: { services: DemoService[] };
    mutate: (fn: (d: any) => any) => void;
}) {
    const [openId, setOpenId] = useState<string | null>(null);
    const [lang, setLang] = useState<Lang>('ar');
    const active = LANGS.find((l) => l.code === lang) ?? LANGS[0];
    const service = data.services.find((s) => s.id === openId) ?? null;

    const update = (fn: (s: DemoService) => DemoService) => {
        if (!openId) return;
        mutate((d: any) => ({
            ...d,
            services: d.services.map((s: DemoService) => (s.id === openId ? fn(s) : s)),
        }));
    };

    if (!service) {
        return (
            <main className="adm-main">
                <div className="adm-listhead">
                    <h2 className="adm-h">الخدمات</h2>
                </div>
                <p className="adm-muted">كل خدمة في الموقع بتفتح صفحة بأنواعها. عدّل الاسم والوصف والأنواع من هنا.</p>
                <div className="adm-svclist">
                    {data.services.map((s) => (
                        <button key={s.id} className="adm-svcrow" onClick={() => setOpenId(s.id)}>
                            <span className="adm-svcicon" aria-hidden>{s.icon}</span>
                            <span className="adm-svcmain">
                                <b>{s.name.ar}</b>
                                <small>{s.items.length} أنواع</small>
                            </span>
                            <span aria-hidden>›</span>
                        </button>
                    ))}
                </div>
            </main>
        );
    }

    return (
        <main className="adm-main">
            <div className="adm-listhead">
                <h2 className="adm-h">{service.name.ar}</h2>
                <button className="adm-mini" onClick={() => setOpenId(null)}>رجوع</button>
            </div>

            <section className="adm-card">
                <div className="adm-langtabs">
                    {LANGS.map((l) => (
                        <button key={l.code} className={lang === l.code ? 'on' : ''} onClick={() => setLang(l.code)}>
                            {l.label}
                        </button>
                    ))}
                </div>
                <label className="adm-field">اسم الخدمة
                    <input
                        dir={active.dir}
                        value={service.name[lang]}
                        onChange={(e) => update((s) => ({ ...s, name: { ...s.name, [lang]: e.target.value } }))}
                    />
                </label>
                <label className="adm-field">وصف مختصر
                    <input
                        dir={active.dir}
                        value={service.desc[lang]}
                        onChange={(e) => update((s) => ({ ...s, desc: { ...s.desc, [lang]: e.target.value } }))}
                    />
                </label>

                <span className="adm-label">الأنواع</span>
                {service.items.map((item, i) => (
                    <div className="adm-svcitem" key={`${service.id}-${i}`}>
                        <input
                            dir={active.dir}
                            placeholder="اسم النوع"
                            value={item.name[lang]}
                            onChange={(e) => update((s) => ({
                                ...s,
                                items: s.items.map((x, j) => (j === i ? { ...x, name: { ...x.name, [lang]: e.target.value } } : x)),
                            }))}
                        />
                        <input
                            dir={active.dir}
                            placeholder="وصف قصير"
                            value={item.desc[lang]}
                            onChange={(e) => update((s) => ({
                                ...s,
                                items: s.items.map((x, j) => (j === i ? { ...x, desc: { ...x.desc, [lang]: e.target.value } } : x)),
                            }))}
                        />
                        <button
                            className="adm-mini adm-mini-danger"
                            onClick={() => update((s) => ({ ...s, items: s.items.filter((_, j) => j !== i) }))}
                        >حذف</button>
                    </div>
                ))}
                <button
                    className="adm-btn adm-btn-block"
                    onClick={() => update((s) => ({ ...s, items: [...s.items, { name: { ...EMPTY }, desc: { ...EMPTY } }] }))}
                >+ إضافة نوع</button>
            </section>
        </main>
    );
}
