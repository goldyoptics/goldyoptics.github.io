// The panel speaks Arabic by default and English on one tap.
// Strings live next to the markup as t('عربي', 'English').
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type UiLang = 'ar' | 'en';

const KEY = 'goldy-admin-lang';

interface Ctx {
    lang: UiLang;
    setLang: (l: UiLang) => void;
    t: (ar: string, en: string) => string;
}

const LangCtx = createContext<Ctx>({ lang: 'ar', setLang: () => { }, t: (ar) => ar });

function readLang(): UiLang {
    try {
        const saved = localStorage.getItem(KEY);
        if (saved === 'en' || saved === 'ar') return saved;
    } catch { /* storage unavailable */ }
    return 'ar';
}

export function LangProvider({ children }: { children: ReactNode }) {
    const [lang, setLangState] = useState<UiLang>(readLang);

    const setLang = (l: UiLang) => {
        setLangState(l);
        try { localStorage.setItem(KEY, l); } catch { /* private mode */ }
    };

    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
    }, [lang]);

    const t = (ar: string, en: string) => (lang === 'ar' ? ar : en);

    return (
        <LangCtx.Provider value={{ lang, setLang, t }}>
            {children}
        </LangCtx.Provider>
    );
}

export const useT = () => useContext(LangCtx);

export function LangToggle() {
    const { lang, setLang } = useT();
    return (
        <div className="adm-langtoggle" role="group" aria-label="Language">
            <button type="button" className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')}>عربي</button>
            <button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
        </div>
    );
}
