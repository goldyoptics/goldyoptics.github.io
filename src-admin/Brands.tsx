// Brands editor (demo): the wordmarks the shop shows, in display order.
// Logos are an optional URL — real brand logos come from the brand's own
// press assets, never copied off a shop page.
import { useState } from 'react';
import type { DemoBrand } from './content';
import { useT } from './i18n';

export function Brands({ data, mutate }: {
    data: { brands: DemoBrand[] };
    mutate: (fn: (d: any) => any) => void;
}) {
    const { t } = useT();
    const [openId, setOpenId] = useState<string | null>(null);
    const list = data.brands.slice().sort((a, b) => a.order - b.order);
    const active = list.find((b) => b.id === openId) ?? null;

    const update = (fn: (b: DemoBrand) => DemoBrand) => {
        if (!openId) return;
        mutate((d: any) => ({ ...d, brands: d.brands.map((b: DemoBrand) => (b.id === openId ? fn(b) : b)) }));
    };
    const move = (id: string, dir: -1 | 1) => {
        mutate((d: any) => {
            const sorted = d.brands.slice().sort((a: DemoBrand, b: DemoBrand) => a.order - b.order);
            const i = sorted.findIndex((b: DemoBrand) => b.id === id);
            const j = i + dir;
            if (i < 0 || j < 0 || j >= sorted.length) return d;
            const swapped = sorted.slice();
            [swapped[i], swapped[j]] = [swapped[j], swapped[i]];
            return { ...d, brands: swapped.map((b: DemoBrand, k: number) => ({ ...b, order: k + 1 })) };
        });
    };
    const add = () => {
        const id = `brand-${Date.now()}`;
        mutate((d: any) => ({ ...d, brands: [...d.brands, { id, name: 'ماركة جديدة', order: d.brands.length + 1 }] }));
        setOpenId(id);
    };
    const remove = (id: string) => {
        mutate((d: any) => ({ ...d, brands: d.brands.filter((b: DemoBrand) => b.id !== id) }));
        setOpenId(null);
    };

    if (!active) {
        return (
            <main className="adm-main">
                <div className="adm-listhead">
                    <h2 className="adm-h">{t('الماركات', 'Brands')}</h2>
                </div>
                <p className="adm-muted">{t('الماركات اللي بتظهر في قسم «الماركات» على الموقع، وبالترتيب ده.', 'The brands shown on the site, in this order.')}</p>
                <div className="adm-svclist">
                    {list.map((b) => (
                        <div key={b.id} className="adm-svcrow" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <button className="adm-mini" onClick={() => move(b.id, -1)} aria-label={t('لأعلى', 'Up')}>↑</button>
                            <button className="adm-mini" onClick={() => move(b.id, 1)} aria-label={t('لأسفل', 'Down')}>↓</button>
                            <button className="adm-svcmain" style={{ flex: 1, textAlign: 'start' }} onClick={() => setOpenId(b.id)}>
                                <b>{b.name}</b>
                                <small>{b.logo ? t('بلوجو', 'Logo') : t('اسم فقط', 'Name only')}</small>
                            </button>
                            <button className="adm-mini adm-mini-danger" onClick={() => remove(b.id)}>{t('حذف', 'Delete')}</button>
                        </div>
                    ))}
                </div>
                <button className="adm-btn adm-btn-block" onClick={add}>+ {t('إضافة ماركة', 'Add a brand')}</button>
            </main>
        );
    }

    return (
        <main className="adm-main">
            <div className="adm-listhead">
                <h2 className="adm-h">{active.name}</h2>
                <button className="adm-mini" onClick={() => setOpenId(null)}>{t('رجوع', 'Back')}</button>
            </div>
            <section className="adm-card">
                <label className="adm-field">{t('اسم الماركة', 'Brand name')}
                    <input dir="ltr" value={active.name} onChange={(e) => update((b) => ({ ...b, name: e.target.value }))} />
                </label>
                <label className="adm-field">{t('لون خلفية الكارت', 'Card background')}
                    <input type="color" dir="ltr" value={active.bg ?? '#111111'} onChange={(e) => update((b) => ({ ...b, bg: e.target.value }))} />
                </label>
                <label className="adm-field">{t('لون الاسم', 'Name colour')}
                    <input type="color" dir="ltr" value={active.fg ?? '#ffffff'} onChange={(e) => update((b) => ({ ...b, fg: e.target.value }))} />
                </label>
                <label className="adm-field">{t('شكل الاسم', 'Name style')}
                    <select value={active.style ?? 'serif'} onChange={(e) => update((b) => ({ ...b, style: e.target.value }))}>
                        <option value="serif">سيريف كلاسيك</option>
                        <option value="sans">سانس ناعم</option>
                        <option value="wide">حروف متباعدة</option>
                        <option value="bold">عريض</option>
                    </select>
                </label>
                <label className="adm-field">{t('لوجو (رابط صورة، اختياري)', 'Logo (image link, optional)')}
                    <input dir="ltr" placeholder="https://…/logo.svg" value={active.logo ?? ''} onChange={(e) => update((b) => ({ ...b, logo: e.target.value }))} />
                </label>
                <small className="adm-muted">سيب اللوجو فاضي والاسم هيتكتب ككلمة أنيقة. اللوجوهات الحقيقية تتاخد من ملفات الماركة الرسمية بس.</small>
            </section>
        </main>
    );
}
