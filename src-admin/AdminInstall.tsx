// "Install the panel" for the shop owner: Android gets the browser prompt,
// iPhone gets the Share -> Add to Home Screen guide. Hidden once installed.
import { useEffect, useState } from 'react';
import { IconDownload } from '../src/icons';

interface BipEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

const T = {
    ar: {
        btn: 'ثبّت اللوحة على شاشتك',
        title: 'خلي لوحة التحكم على شاشة الموبايل',
        ios1: 'افتح اللوحة في سفاري، واضغط زر المشاركة (المربع اللي فيه سهم لفوق).',
        ios2: 'اختار «إضافة إلى الشاشة الرئيسية».',
        ios3: 'اضغط «إضافة»، وهتلاقي أيقونة Goldy Admin مع تطبيقاتك.',
        android: 'اضغط «تثبيت» في الرسالة اللي هتظهر، أو من قائمة المتصفح اختار «تثبيت التطبيق».',
        note: 'بتفتح على طول من غير شريط المتصفح، وبنفس بياناتك المحفوظة على الجهاز.',
        close: 'إغلاق',
    },
    en: {
        btn: 'Install the panel',
        title: 'Keep the panel on your home screen',
        ios1: 'Open the panel in Safari and tap Share (the square with the arrow).',
        ios2: 'Choose "Add to Home Screen".',
        ios3: 'Tap "Add" and Goldy Admin sits with your apps.',
        android: 'Tap Install in the prompt, or use the browser menu and choose "Install app".',
        note: 'It opens straight from your screen, with the same saved data on this device.',
        close: 'Close',
    },
};

export function AdminInstall({ lang = 'ar' }: { lang?: 'ar' | 'en' }) {
    const t = T[lang];
    const [prompt, setPrompt] = useState<BipEvent | null>(null);
    const [installed, setInstalled] = useState(false);
    const [guide, setGuide] = useState(false);
    const [ios, setIos] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia('(display-mode: standalone)');
        const check = () => setInstalled(mq.matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
        check();
        mq.addEventListener?.('change', check);
        const ua = navigator.userAgent;
        setIos(/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && 'ontouchend' in document));
        const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as BipEvent); };
        const onInstalled = () => { setInstalled(true); setPrompt(null); setGuide(false); };
        window.addEventListener('beforeinstallprompt', onPrompt);
        window.addEventListener('appinstalled', onInstalled);
        return () => {
            window.removeEventListener('beforeinstallprompt', onPrompt);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    if (installed) return null;

    const click = async () => {
        if (prompt) {
            try { await prompt.prompt(); await prompt.userChoice; } catch { /* dismissed */ }
            setPrompt(null);
            return;
        }
        setGuide(true);
    };

    return (
        <>
            <button type="button" className="adm-btn adm-btn-block" onClick={click} style={{ marginBottom: 12 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <IconDownload />{t.btn}
                </span>
            </button>
            {guide && (
                <div className="adm-sheet-backdrop" role="dialog" aria-modal="true" onClick={() => setGuide(false)}>
                    <div className="adm-sheet" onClick={(e) => e.stopPropagation()}>
                        <h3 className="adm-h" style={{ marginTop: 0 }}>{t.title}</h3>
                        {ios ? (
                            <ol className="adm-steps">
                                <li>{t.ios1}</li>
                                <li>{t.ios2}</li>
                                <li>{t.ios3}</li>
                            </ol>
                        ) : (
                            <p className="adm-muted">{t.android}</p>
                        )}
                        <p className="adm-muted">{t.note}</p>
                        <button className="adm-btn adm-btn-block" onClick={() => setGuide(false)}>{t.close}</button>
                    </div>
                </div>
            )}
        </>
    );
}
