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
        titleDesktop: 'ثبّت لوحة التحكم على الجهاز ده',
        ios1: 'افتح اللوحة في سفاري، واضغط زر المشاركة (المربع اللي فيه سهم لفوق).',
        ios2: 'اختار «إضافة إلى الشاشة الرئيسية».',
        ios3: 'اضغط «إضافة»، وهتلاقي أيقونة Goldy Console مع تطبيقاتك.',
        android: 'اضغط «تثبيت» في الرسالة اللي هتظهر، أو من قائمة المتصفح اختار «تثبيت التطبيق».',
        desktop: 'من كروم أو إيدج على الكمبيوتر: اضغط أيقونة التثبيت في شريط العنوان (شاشة صغيرة جنب النجمة)، أو افتح قائمة المتصفح ⋮ واختار «حفظ ومشاركة» ثم «تثبيت الصفحة كتطبيق».',
        note: 'بتفتح على طول من غير شريط المتصفح، وبنفس بياناتك المحفوظة على الجهاز.',
        done: 'اللوحة فاتحة عندك كتطبيق دلوقتي. لو عايزها على جهاز تاني، اعمل الخطوات دي عليه.',
        asApp: 'انت فاتح اللوحة كتطبيق من غير شريط المتصفح.',
        close: 'إغلاق',
        installedOk: 'التطبيق متثبت ✓',
        other: 'تحميل التطبيق على جهاز تاني',
        otherChip: 'جهاز تاني',
        otherTitle: 'حمّل التطبيق على جهاز تاني',
        otherIntro: 'ابعت الرابط ده للجهاز التاني وافتحه هناك في المتصفح:',
        copy: 'نسخ الرابط',
        copied: 'اتنسخ ✓',
        share: 'مشاركة الرابط',
        shareText: 'لوحة تحكم Goldy Optics',
    },
    en: {
        btn: 'Install the panel',
        chip: 'Install',
        title: 'Keep the panel on your home screen',
        titleDesktop: 'Install the panel on this device',
        ios1: 'Open the panel in Safari and tap Share (the square with the arrow).',
        ios2: 'Choose "Add to Home Screen".',
        ios3: 'Tap "Add" and Goldy Console sits with your apps.',
        android: 'Tap Install in the prompt, or use the browser menu and choose "Install app".',
        desktop: 'On Chrome or Edge: click the install icon in the address bar (a small screen next to the star), or open the browser menu and choose "Save and share" then "Install page as app".',
        note: 'It opens straight from your screen, with the same saved data on this device.',
        done: 'The panel is open as an app right now. To put it on another device, follow these steps there.',
        asApp: 'You are viewing the panel as an app, without the browser bar.',
        close: 'Close',
        installedOk: 'App installed ✓',
        other: 'Get the app on another device',
        otherChip: 'Other device',
        otherTitle: 'Get the app on another device',
        otherIntro: 'Send this link to the other device and open it there in the browser:',
        copy: 'Copy link',
        copied: 'Copied ✓',
        share: 'Share link',
        shareText: 'Goldy Optics control panel',
    },
};

export function AdminInstall({ lang = 'ar', variant = 'block' }: { lang?: 'ar' | 'en'; variant?: 'block' | 'chip' }) {
    const t = T[lang];
    const [prompt, setPrompt] = useState<BipEvent | null>(null);
    const [installed, setInstalled] = useState(false);
    const [guide, setGuide] = useState(false);
    const [ios, setIos] = useState(false);
    const [desktop, setDesktop] = useState(false);
    const [standalone, setStandalone] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia('(display-mode: standalone)');
        const check = () => setStandalone(mq.matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
        check();
        mq.addEventListener?.('change', check);
        const ua = navigator.userAgent;
        setIos(/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && 'ontouchend' in document));
        setDesktop(!/iphone|ipad|ipod|android|mobile/i.test(ua));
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

    const LINK = 'https://goldyoptics.github.io/admin/';
    const copy = async () => {
        try { await navigator.clipboard.writeText(LINK); }
        catch {
            const ta = document.createElement('textarea');
            ta.value = LINK; document.body.appendChild(ta); ta.select();
            try { document.execCommand('copy'); } catch { /* ignore */ }
            ta.remove();
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };
    const share = async () => {
        try { await (navigator as Navigator & { share: (d: object) => Promise<void> }).share({ title: t.shareText, url: LINK }); }
        catch { /* dismissed */ }
    };
    const canShare = typeof navigator !== 'undefined' && typeof (navigator as Navigator & { share?: unknown }).share === 'function';

    const click = async () => {
        if (standalone) { setGuide(true); return; }
        if (prompt) {
            // The browser prompt is single-use: clear it first so a stuck or
            // dismissed prompt never blocks the help sheet on the next tap.
            const p = prompt;
            setPrompt(null);
            try { await p.prompt(); await p.userChoice; } catch { /* dismissed */ }
            return;
        }
        // No browser prompt (iPhone, or already installed): always explain the steps.
        setGuide(true);
    };

    return (
        <>
            {standalone && variant === 'bar' ? (
                <button type="button" className="adm-installbar" onClick={click}>
                    <IconDownload />
                    <span className="adm-installbar-text">{t.other}</span>
                    <span className="adm-installbar-go adm-installbar-ok">{t.installedOk}</span>
                </button>
            ) : standalone && variant === 'chip' ? (
                <button type="button" className="adm-installchip" onClick={click} aria-label={t.other}>
                    <IconDownload />
                    <span>{t.otherChip}</span>
                </button>
            ) : standalone ? (
                <div className="adm-installdone">
                    <p className="adm-saved" style={{ margin: '0 0 10px' }}>{t.installedOk}</p>
                    <button type="button" className="adm-btn adm-btn-block adm-installbtn" onClick={click}>
                        <span className="adm-installbtn-in"><IconDownload />{t.other}</span>
                    </button>
                </div>
            ) : variant === 'bar' ? (
                <button type="button" className="adm-installbar" onClick={click}>
                    <IconDownload />
                    <span className="adm-installbar-text">{t.btn}</span>
                    <span className="adm-installbar-go">{t.chip}</span>
                </button>
            ) : variant === 'chip' ? (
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
                        <h3 className="adm-h" style={{ marginTop: 0 }}>{standalone ? t.otherTitle : desktop ? t.titleDesktop : t.title}</h3>
                        {standalone && <p className="adm-saved">{t.installedOk}</p>}
                        {standalone ? (
                            <>
                                <p className="adm-muted">{t.otherIntro}</p>
                                <div className="adm-linkbox" dir="ltr">{LINK}</div>
                                <div className="adm-linkrow">
                                    <button className="adm-btn adm-btn-block adm-installbtn" onClick={copy}>{copied ? t.copied : t.copy}</button>
                                    {canShare && <button className="adm-btn adm-btn-block" onClick={share}>{t.share}</button>}
                                </div>
                                <p className="adm-muted" style={{ marginTop: 12 }}><b>iPhone:</b> {t.ios1} {t.ios2} {t.ios3}</p>
                                <p className="adm-muted"><b>Android:</b> {t.android}</p>
                                <p className="adm-muted"><b>{lang === 'ar' ? 'كمبيوتر' : 'Desktop'}:</b> {t.desktop}</p>
                            </>
                        ) : ios ? (
                            <ol className="adm-steps">
                                <li>{t.ios1}</li>
                                <li>{t.ios2}</li>
                                <li>{t.ios3}</li>
                            </ol>
                        ) : desktop ? (
                            <p className="adm-muted">{t.desktop}</p>
                        ) : (
                            <p className="adm-muted">{t.android}</p>
                        )}
                        {!standalone && <p className="adm-muted">{t.note}</p>}
                        <button className="adm-btn adm-btn-block" onClick={() => setGuide(false)}>{t.close}</button>
                    </div>
                </div>
            )}
        </>
    );
}
