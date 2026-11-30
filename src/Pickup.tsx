// "We'll pick you up": the customer leaves a name, a number and where he is
// staying, optionally shares his location once, and the message goes to the
// shop on WhatsApp with the nearest branch. Nothing is stored anywhere.
import { useState } from 'react';
import { STRINGS, type Lang } from './i18n';
import { waHref, type Branch } from './lib/store';

export function Pickup({ lang, branches, whatsapp }: { lang: Lang; branches: Branch[]; whatsapp: string }) {
    const t = (key: string) => (STRINGS[key] ? STRINGS[key][lang] : key);
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [hotel, setHotel] = useState('');
    const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
    const [state, setState] = useState<'idle' | 'asking' | 'ok' | 'denied'>('idle');
    const [branchId, setBranchId] = useState<string>(branches.find((b) => b.isMain)?.id ?? branches[0]?.id ?? '');

    const share = () => {
        if (!navigator.geolocation) { setState('denied'); return; }
        setState('asking');
        navigator.geolocation.getCurrentPosition(
            (pos) => { setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setState('ok'); },
            () => setState('denied'),
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
        );
    };

    const branch = branches.find((b) => b.id === branchId);
    const message = [
        t('pickupWaHead'),
        `${t('pickupName')}: ${name}`,
        `${t('pickupPhone')}: ${phone}`,
        `${t('pickupHotel')}: ${hotel}`,
        coords ? `${t('pickupPin')}: https://maps.google.com/?q=${coords.lat.toFixed(6)},${coords.lng.toFixed(6)}` : '',
        branch ? `${t('pickupBranch')}: ${branch.name[lang]}` : '',
    ].filter(Boolean).join('\n');

    const ready = name.trim().length > 1 && phone.trim().length > 5;

    return (
        <>
            <button type="button" className="seab-btn seab-btn-coral" onClick={() => setOpen(true)}>
                <span aria-hidden style={{ marginInlineEnd: 6 }}>🚗</span>{t('pickupBtn')}
            </button>
            {open && (
                <div className="seab-modal" role="dialog" aria-modal="true" aria-label={t('pickupTitle')} onClick={() => setOpen(false)}>
                    <div className="seab-modal-card" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="seab-modal-close" onClick={() => setOpen(false)} aria-label={t('closeLabel')}>×</button>
                        <div className="seab-modal-body">
                            <h3 className="seab-h2">{t('pickupTitle')}</h3>
                            <p className="seab-desc">{t('pickupDesc')}</p>

                            <label className="seab-field">{t('pickupName')}
                                <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                            </label>
                            <label className="seab-field">{t('pickupPhone')}
                                <input dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" />
                            </label>
                            <label className="seab-field">{t('pickupHotel')}
                                <input value={hotel} onChange={(e) => setHotel(e.target.value)} />
                            </label>

                            <button type="button" className="seab-btn seab-btn-ghost" onClick={share} disabled={state === 'asking'}>
                                <span aria-hidden style={{ marginInlineEnd: 6 }}>◎</span>
                                {state === 'asking' ? t('pickupLocating') : coords ? t('pickupLocated') : t('pickupShare')}
                            </button>
                            {state === 'denied' && <p className="seab-muted">{t('pickupDenied')}</p>}

                            <label className="seab-field">{t('pickupBranch')}
                                <select value={branchId} onChange={(e) => setBranchId(e.target.value)}>
                                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name[lang]}</option>)}
                                </select>
                            </label>

                            <a
                                className="seab-btn seab-btn-coral seab-btn-block"
                                href={ready ? waHref(whatsapp, message) : undefined}
                                aria-disabled={!ready}
                                style={ready ? undefined : { opacity: 0.5, pointerEvents: 'none' }}
                                target="_blank"
                                rel="noreferrer"
                            >{t('pickupSend')}</a>
                            <p className="seab-muted">{t('pickupPrivacy')}</p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
