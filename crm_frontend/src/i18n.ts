import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import Backend from "i18next-http-backend";
import LanguageDetector from "i18next-browser-languagedetector";

// Brauzer xotirasidan saqlangan tilni olish
const getLocale = () => {
    try {
        return localStorage.getItem("i18nextLng") || localStorage.getItem("language");
    } catch (error) {
        return null;
    }
};

i18n
    .use(Backend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        lng: getLocale() || "uz",
        fallbackLng: "uz",
        supportedLngs: ["en", "ru", "uz"],
        debug: false,
        interpolation: {
            escapeValue: false, // React avtomatik himoyalaydi
        },
        backend: {
            // Tarjima fayllarining turgan joyi (public/locales...)
            loadPath: '/locales/{{lng}}/{{ns}}.json?v=2',
        }
    });

export default i18n;
