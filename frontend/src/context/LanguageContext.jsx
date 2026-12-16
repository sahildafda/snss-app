import { createContext, useContext, useState } from "react";
import { translations } from "../i18n/translations";

const LanguageContext = createContext({
    lang: "en",
    setLang: () => {},
    t: (key) => translations.en[key] || key,
});

export const LanguageProvider = ({ children }) => {
    const [lang, setLangState] = useState(() => {
        try {
            const saved = localStorage.getItem("sarthi_lang");
            return saved && translations[saved] ? saved : "en";
        } catch {
            return "en";
        }
    });

    const setLang = (nextLang) => {
        if (!translations[nextLang]) return;
        setLangState(nextLang);
        try {
            localStorage.setItem("sarthi_lang", nextLang);
        } catch {
            // ignore
        }
    };

    const t = (key) => translations[lang]?.[key] || translations.en[key] || key;

    return (
        <LanguageContext.Provider value={{ lang, setLang, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = () => useContext(LanguageContext);
