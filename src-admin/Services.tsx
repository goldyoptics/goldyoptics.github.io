// Services editor (demo): each service on the site opens a page of types.
// Edits live in this browser only until the backend exists.
import { useState } from 'react';
import { LANGS, type DemoService, type Lang } from './content';
import { useT } from './i18n';

const EMPTY = { ar: '', en: '', ru: '', de: '', cs: '', pl: '' } as Record<Lang, string>;

export function Services({ data, mutate }: {
    data: { services: DemoService[] };
    mutate: (fn: (d: any) => any) => void;
}) {
    const { t } = useT();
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
                    <h2 className="adm-h">{t('الخدمات', 'Services')}</h2>
                </div>
                <p className="adm-muted">{t('كل خدمة في الموقع بتفتح صفحة بأنواعها. عدّل الاسم والوصف والأنواع من هنا.', 'Each service opens a page of types. Edit the name, the description and the types here.')}</p>
                <div className="adm-svclist">
                    {data.services.map((s) => (
                        <button key={s.id} className="adm-svcrow" onClick={() => setOpenId(s.id)}>
                            <span className="adm-svcicon" aria-hidden>{s.icon}</span>
                            <span className="adm-svcmain">
                                <b>{s.name.ar}</b>
                                <small>{t(`${s.items.length} أنواع`, `${s.items.length} types`)}</small>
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
                <button className="adm-mini" onClick={() => setOpenId(null)}>{t('رجوع', 'Back')}</button>
            </div>

            <section className="adm-card">
                <div className="adm-langtabs">
                    {LANGS.map((l) => (
                        <button key={l.code} className={lang === l.code ? 'on' : ''} onClick={() => setLang(l.code)}>
                            {l.label}
                        </button>
                    ))}
                </div>
                <label className="adm-field">{t('اسم الخدمة', 'Service name')}
                    <input
                        dir={active.dir}
                        value={service.name[lang]}
                        onChange={(e) => update((s) => ({ ...s, name: { ...s.name, [lang]: e.target.value } }))}
                    />
                </label>
                <label className="adm-field">{t('وصف مختصر', 'Short description')}
                    <input
                        dir={active.dir}
                        value={service.desc[lang]}
                        onChange={(e) => update((s) => ({ ...s, desc: { ...s.desc, [lang]: e.target.value } }))}
                    />
                </label>

                <span className="adm-label">{t('الأنواع', 'Types')}</span>
                {service.items.map((item, i) => (
                    <div className="adm-svcitem" key={`${service.id}-${i}`}>
                        <input
                            dir={active.dir}
                            placeholder={t('اسم النوع', 'Type name')}
                            value={item.name[lang]}
                            onChange={(e) => update((s) => ({
                                ...s,
                                items: s.items.map((x, j) => (j === i ? { ...x, name: { ...x.name, [lang]: e.target.value } } : x)),
                            }))}
                        />
                        <input
                            dir={active.dir}
                            placeholder={t('وصف قصير', 'Short description')}
                            value={item.desc[lang]}
                            onChange={(e) => update((s) => ({
                                ...s,
                                items: s.items.map((x, j) => (j === i ? { ...x, desc: { ...x.desc, [lang]: e.target.value } } : x)),
                            }))}
                        />
                        <button
                            className="adm-mini adm-mini-danger"
                            onClick={() => update((s) => ({ ...s, items: s.items.filter((_, j) => j !== i) }))}
                        >{t('حذف', 'Delete')}</button>
                    </div>
                ))}
                <button
                    className="adm-btn adm-btn-block"
                    onClick={() => update((s) => ({ ...s, items: [...s.items, { name: { ...EMPTY }, desc: { ...EMPTY } }] }))}
                >+ {t('إضافة نوع', 'Add a type')}</button>
            </section>
        </main>
    );
}
