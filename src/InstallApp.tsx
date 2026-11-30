// "Install the app" button. Android/Chrome get the real install prompt;
// iPhone Safari has no prompt, so it shows a short Share -> Add to Home
// Screen guide instead. Hidden once the site is already installed.
import { useEffect, useState } from 'react';
import { STRINGS, type Lang } from './i18n';

interface BipEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

export function InstallApp({ lang }: { lang: Lang }) {
    const t = (key: string) => (STRINGS[key] ? STRINGS[key][lang] : key);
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
            <button type="button" className="seab-btn seab-btn-ghost" onClick={click}>
                <span aria-hidden style={{ marginInlineEnd: 6 }}>⤓</span>{t('installApp')}
            </button>
            {guide && (
                <div className="seab-modal" role="dialog" aria-modal="true" aria-label={t('installIosTitle')} onClick={() => setGuide(false)}>
                    <div className="seab-sheet" onClick={(e) => e.stopPropagation()}>
                        <button type="button" className="seab-close" onClick={() => setGuide(false)} aria-label={t('closeLabel')}>×</button>
                        <h3 className="seab-h2">{ios ? t('installIosTitle') : t('installAndroidTitle')}</h3>
                        {ios ? (
                            <ol className="seab-install-steps">
                                <li><span aria-hidden>􀈂</span> {t('installIos1')}</li>
                                <li><span aria-hidden>＋</span> {t('installIos2')}</li>
                                <li><span aria-hidden>✓</span> {t('installIos3')}</li>
                            </ol>
                        ) : (
                            <p className="seab-desc">{t('installAndroid')}</p>
                        )}
                        <p className="seab-muted">{t('installNote')}</p>
                    </div>
                </div>
            )}
        </>
    );
}
