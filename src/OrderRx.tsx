// Made-to-prescription order: the customer types his prescription (or sends a
// photo on WhatsApp), picks a frame and a lens package, sees how the deposit
// works, and the whole order goes to the shop on WhatsApp. No server, no card.
import { useState } from 'react';
import { STRINGS, type Lang } from './i18n';
import { waHref, type Product } from './lib/store';

const LENS_TYPES = ['single', 'varifocal'] as const;
const LENS_INDEX = ['1.50', '1.60', '1.67'] as const;
const COATINGS = ['ar', 'blue', 'photo'] as const;

export function OrderRx({ lang, frames, whatsapp }: { lang: Lang; frames: Product[]; whatsapp: string }) {
    const t = (key: string) => (STRINGS[key] ? STRINGS[key][lang] : key);
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [hotel, setHotel] = useState('');
    const [frameId, setFrameId] = useState(frames[0]?.id ?? '');
    const [rx, setRx] = useState({ rsph: '', rcyl: '', raxis: '', lsph: '', lcyl: '', laxis: '' });
    const [type, setType] = useState<(typeof LENS_TYPES)[number]>('single');
    const [index, setIndex] = useState<(typeof LENS_INDEX)[number]>('1.60');
    const [coats, setCoats] = useState<string[]>(['ar']);
    const [pay, setPay] = useState<'branch' | 'instapay'>('branch');

    const frame = frames.find((f) => f.id === frameId);
    const ready = name.trim().length > 1 && phone.trim().length > 5;
    const toggleCoat = (c: string) => setCoats((list) => (list.includes(c) ? list.filter((x) => x !== c) : [...list, c]));

    const message = [
        t('rxWaHead'),
        `${t('rxName')}: ${name}`,
        `${t('rxPhone')}: ${phone}`,
        `${t('rxHotel')}: ${hotel}`,
        frame ? `${t('rxFrame')}: ${frame.name[lang]} (${frame.id})` : '',
        rx.rsph || rx.lsph ? `${t('rxRight')}: SPH ${rx.rsph || '-'} CYL ${rx.rcyl || '-'} AXIS ${rx.raxis || '-'}` : '',
        rx.lsph ? `${t('rxLeft')}: SPH ${rx.lsph || '-'} CYL ${rx.lcyl || '-'} AXIS ${rx.laxis || '-'}` : '',
        `${t('rxLens')}: ${t('rxType_' + type)} · ${t('rxIndex')} ${index}`,
        `${t('rxCoatings')}: ${coats.map((c) => t('rxCoat_' + c)).join(' / ') || '-'}`,
        `${t('rxDeposit')}: ${pay === 'branch' ? t('rxPayBranch') : t('rxPayInsta')}`,
        t('rxPhotoNote'),
    ].filter(Boolean).join('\n');

    return (
        <>
            <button type="button" className="seab-btn seab-btn-coral" onClick={() => setOpen(true)}>
                <span aria-hidden style={{ marginInlineEnd: 6 }}>👓</span>{t('rxOrderBtn')}
            </button>
            {open && (
                <div className="seab-modal" role="dialog" aria-modal="true" aria-label={t('rxOrderBtn')} onClick={() => setOpen(false)}>
                    <div className="seab-modal-card" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="seab-modal-close" onClick={() => setOpen(false)} aria-label={t('closeLabel')}>×</button>
                        <div className="seab-modal-body">
                            <h3 className="seab-h2">{t('rxOrderBtn')}</h3>
                            <p className="seab-desc">{t('rxOrderDesc')}</p>

                            <label className="seab-field">{t('rxName')}
                                <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                            </label>
                            <label className="seab-field">{t('rxPhone')}
                                <input dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" />
                            </label>
                            <label className="seab-field">{t('rxHotel')}
                                <input value={hotel} onChange={(e) => setHotel(e.target.value)} />
                            </label>

                            <label className="seab-field">{t('rxFrame')}
                                <select value={frameId} onChange={(e) => setFrameId(e.target.value)}>
                                    {frames.map((f) => <option key={f.id} value={f.id}>{f.name[lang]}</option>)}
                                </select>
                            </label>

                            <p className="seab-desc" style={{ marginBottom: 4 }}>{t('rxPrescription')}</p>
                            <div className="seab-rx-grid">
                                <span />
                                <small>SPH</small><small>CYL</small><small>AXIS</small>
                                <small>{t('rxRight')}</small>
                                <input dir="ltr" value={rx.rsph} onChange={(e) => setRx({ ...rx, rsph: e.target.value })} />
                                <input dir="ltr" value={rx.rcyl} onChange={(e) => setRx({ ...rx, rcyl: e.target.value })} />
                                <input dir="ltr" value={rx.raxis} onChange={(e) => setRx({ ...rx, raxis: e.target.value })} />
                                <small>{t('rxLeft')}</small>
                                <input dir="ltr" value={rx.lsph} onChange={(e) => setRx({ ...rx, lsph: e.target.value })} />
                                <input dir="ltr" value={rx.lcyl} onChange={(e) => setRx({ ...rx, lcyl: e.target.value })} />
                                <input dir="ltr" value={rx.laxis} onChange={(e) => setRx({ ...rx, laxis: e.target.value })} />
                            </div>
                            <p className="seab-muted">{t('rxPhotoNote')}</p>

                            <label className="seab-field">{t('rxLens')}
                                <select value={type} onChange={(e) => setType(e.target.value as typeof type)}>
                                    {LENS_TYPES.map((v) => <option key={v} value={v}>{t('rxType_' + v)}</option>)}
                                </select>
                            </label>
                            <label className="seab-field">{t('rxIndex')}
                                <select value={index} onChange={(e) => setIndex(e.target.value as typeof index)}>
                                    {LENS_INDEX.map((v) => <option key={v} value={v}>{v} — {t('rxIndex_' + v.replace('.', '') )}</option>)}
                                </select>
                            </label>

                            <p className="seab-desc" style={{ marginBottom: 4 }}>{t('rxCoatings')}</p>
                            <div className="seab-chips">
                                {COATINGS.map((c) => (
                                    <button
                                        key={c}
                                        type="button"
                                        className={`seab-chip${coats.includes(c) ? ' is-on' : ''}`}
                                        onClick={() => toggleCoat(c)}
                                    >{t('rxCoat_' + c)}</button>
                                ))}
                            </div>

                            <label className="seab-field">{t('rxDeposit')}
                                <select value={pay} onChange={(e) => setPay(e.target.value as typeof pay)}>
                                    <option value="branch">{t('rxPayBranch')}</option>
                                    <option value="instapay">{t('rxPayInsta')}</option>
                                </select>
                            </label>
                            <p className="seab-muted">{t('rxReady')}</p>

                            <a
                                className="seab-btn seab-btn-coral seab-btn-block"
                                href={ready ? waHref(whatsapp, message) : undefined}
                                aria-disabled={!ready}
                                style={ready ? undefined : { opacity: 0.5, pointerEvents: 'none' }}
                                target="_blank"
                                rel="noreferrer"
                            >{t('rxSend')}</a>
                            <p className="seab-muted">{t('pickupPrivacy')}</p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
