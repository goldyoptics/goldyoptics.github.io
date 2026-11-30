// Branch editor: name, address, hours, map link, WhatsApp and the storefront
// photo, per branch. Saved with the rest of the shop when the owner publishes.
import { useState } from 'react';
import type { DemoBranch } from './content';
import { useT } from './i18n';

const LANGS = ['ar', 'en'] as const;

export function Branches({ branches, onChange }: {
    branches: DemoBranch[];
    onChange: (next: DemoBranch[]) => void;
}) {
    const { t } = useT();
    const [openId, setOpenId] = useState<string | null>(branches[0]?.id ?? null);

    const patch = (id: string, fn: (b: DemoBranch) => DemoBranch) =>
        onChange(branches.map((b) => (b.id === id ? fn(b) : b)));

    const add = () => {
        const id = `branch-${Date.now().toString(36)}`;
        onChange([...branches, {
            id,
            name: { ar: 'فرع جديد', en: 'New branch', ru: 'New branch', de: 'New branch', cs: 'New branch', pl: 'New branch' },
            address: { ar: '', en: '', ru: '', de: '', cs: '', pl: '' },
            hours: { ar: 'مفتوح 24 ساعة', en: 'Open 24 hours', ru: 'Open 24 hours', de: 'Open 24 hours', cs: 'Open 24 hours', pl: 'Open 24 hours' },
            mapsUrl: '', whatsapp: '', photo: '',
        }]);
        setOpenId(id);
    };

    const remove = (id: string) => onChange(branches.filter((b) => b.id !== id));

    return (
        <main className="adm-main">
            <h2 className="adm-h">{t('الفروع', 'Branches')}</h2>
            <p className="adm-muted">{t('كل فرع باسمه وعنوانه ومواعيده ولينك الخريطة ورقم واتساب وصورة الواجهة.', 'Each branch with its name, address, hours, map link, WhatsApp number and photo.')}</p>

            {branches.map((b) => (
                <section className="adm-card" key={b.id}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <b>{b.name.ar || b.id}</b>
                        <button className="adm-mini" onClick={() => setOpenId(openId === b.id ? null : b.id)}>
                            {openId === b.id ? t('إغلاق', 'Close') : t('تعديل', 'Edit')}
                        </button>
                    </div>
                    {openId === b.id && (
                        <div style={{ marginTop: 10 }}>
                            {LANGS.map((l) => (
                                <label className="adm-field" key={l}>
                                    {t('الاسم', 'Name')} ({l === 'ar' ? t('عربي', 'Arabic') : t('إنجليزي', 'English')})
                                    <input
                                        dir={l === 'ar' ? 'rtl' : 'ltr'}
                                        value={b.name[l] ?? ''}
                                        onChange={(e) => patch(b.id, (x) => ({ ...x, name: { ...x.name, [l]: e.target.value } }))}
                                    />
                                </label>
                            ))}
                            <label className="adm-field">{t('العنوان', 'Address')}
                                <input value={b.address.ar ?? ''} onChange={(e) => patch(b.id, (x) => ({ ...x, address: { ...x.address, ar: e.target.value } }))} />
                            </label>
                            <label className="adm-field">{t('المواعيد', 'Hours')}
                                <input value={b.hours.ar ?? ''} onChange={(e) => patch(b.id, (x) => ({ ...x, hours: { ...x.hours, ar: e.target.value } }))} />
                            </label>
                            <label className="adm-field">{t('لينك الخريطة (Google Maps)', 'Map link (Google Maps)')}
                                <input dir="ltr" value={b.mapsUrl ?? ''} onChange={(e) => patch(b.id, (x) => ({ ...x, mapsUrl: e.target.value }))} />
                            </label>
                            <label className="adm-field">{t('رقم واتساب الفرع', 'Branch WhatsApp')}
                                <input dir="ltr" value={b.whatsapp ?? ''} onChange={(e) => patch(b.id, (x) => ({ ...x, whatsapp: e.target.value }))} />
                            </label>
                            <label className="adm-field">{t('صورة الواجهة (رابط)', 'Storefront photo (link)')}
                                <input dir="ltr" value={b.photo ?? ''} onChange={(e) => patch(b.id, (x) => ({ ...x, photo: e.target.value }))} />
                            </label>
                            <button className="adm-mini adm-mini-danger" onClick={() => remove(b.id)}>{t('حذف الفرع', 'Delete branch')}</button>
                        </div>
                    )}
                </section>
            ))}

            <button className="adm-btn adm-btn-coral adm-btn-block" onClick={add}>{t('إضافة فرع', 'Add a branch')}</button>
        </main>
    );
}
