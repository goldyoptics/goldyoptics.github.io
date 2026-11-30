// "Install the panel" for the shop owner, always reachable:
// a chip in the header on every screen, plus a big button on the first screens.
// Android/Chrome gets the browser's own install prompt; iPhone/Safari gets the
// Share -> Add to Home Screen steps, because Safari never fires that prompt.
import { useEffect, useState } from 'react';
import { IconDownload } from '../src/icons';

interface BipEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

const T = {
    ar: {
        btn: 'ثبّت اللوحة على شاشتك',
        chip: 'تثبيت',
        title: 'خلي لوحة التحكم على شاشة الموبايل',
        ios1: 'افتح اللوحة في سفاري، واضغط زر المشاركة (المربع اللي فيه سهم لفوق).',
        ios2: 'اختار «إضافة إلى الشاشة الرئيسية».',
        ios3: 'اضغط «إضافة»، وهتلاقي أيقونة Goldy Console مع تطبيقاتك.',
        android: 'اضغط «تثبيت» في الرسالة اللي هتظهر، أو من قائمة المتصفح اختار «تثبيت التطبيق».',
        note: 'بتفتح على طول من غير شريط المتصفح، وبنفس بياناتك المحفوظة على الجهاز.',
        done: 'اللوحة فاتحة عندك كتطبيق دلوقتي. لو عايزها على جهاز تاني، اعمل الخطوات دي عليه.',
        asApp: 'انت فاتح اللوحة كتطبيق من غير شريط المتصفح.',
        close: 'إغلاق',
    },
    en: {
        btn: 'Install the panel',
        chip: 'Install',
        title: 'Keep the panel on your home screen',
        ios1: 'Open the panel in Safari and tap Share (the square with the arrow).',
        ios2: 'Choose "Add to Home Screen".',
        ios3: 'Tap "Add" and Goldy Console sits with your apps.',
        android: 'Tap Install in the prompt, or use the browser menu and choose "Install app".',
        note: 'It opens straight from your screen, with the same saved data on this device.',
        done: 'The panel is open as an app right now. To put it on another device, follow these steps there.',
        asApp: 'You are viewing the panel as an app, without the browser bar.',
        close: 'Close',
    },
};

export function AdminInstall({ lang = 'ar', variant = 'block' }: { lang?: 'ar' | 'en'; variant?: 'block' | 'chip' }) {
    const t = T[lang];
    const [prompt, setPrompt] = useState<BipEvent | null>(null);
    const [installed, setInstalled] = useState(false);
    const [guide, setGuide] = useState(false);
    const [ios, setIos] = useState(false);
    const [standalone, setStandalone] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia('(display-mode: standalone)');
        const check = () => setStandalone(mq.matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
        check();
        mq.addEventListener?.('change', check);
        const ua = navigator.userAgent;
        setIos(/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && 'ontouchend' in document));
        const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as BipEvent); };
        try { setInstalled(localStorage.getItem('goldy-admin-installed') === '1'); } catch { /* private mode */ }
        const onInstalled = () => {
            setInstalled(true);
            try { localStorage.setItem('goldy-admin-installed', '1'); } catch { /* private mode */ }
            setPrompt(null);
            setGuide(false);
        };
        window.addEventListener('beforeinstallprompt', onPrompt);
        window.addEventListener('appinstalled', onInstalled);
        return () => {
            window.removeEventListener('beforeinstallprompt', onPrompt);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    // Inside the installed app there is nothing to install: no chip, no sheet.
    if (standalone) return null;

    const click = async () => {
        if (prompt) {
            try { await prompt.prompt(); await prompt.userChoice; } catch { /* dismissed */ }
            setPrompt(null);
            return;
        }
        // No browser prompt (iPhone, or already installed): always explain the steps.
        setGuide(true);
    };

    return (
        <>
            {variant === 'chip' ? (
                <button type="button" className="adm-installchip" onClick={click} aria-label={t.btn}>
                    <IconDownload />
                    <span>{t.chip}</span>
                </button>
            ) : (
                <button type="button" className="adm-btn adm-btn-block adm-installbtn" onClick={click}>
                    <span className="adm-installbtn-in">
                        <IconDownload />{t.btn}
                    </span>
                </button>
            )}
            {guide && (
                <div className="adm-sheet-backdrop" role="dialog" aria-modal="true" onClick={() => setGuide(false)}>
                    <div className="adm-sheet" onClick={(e) => e.stopPropagation()}>
                        <h3 className="adm-h" style={{ marginTop: 0 }}>{t.title}</h3>
                        {installed && <p className="adm-saved">{t.done}</p>}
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
