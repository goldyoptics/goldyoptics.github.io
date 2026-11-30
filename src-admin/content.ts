// ============================================================
// PLACEHOLDER CONTENT — DEMO ONLY
// Same imagined sample data as the Goldy Optics v2 demo site.
// In the real system this data would come from a database
// through an API, not from a file. Swap these defaults with
// the store's real data before launch.
// ============================================================

import p1 from '../src/photos/p1-round-gold.webp';
import p2 from '../src/photos/p2-cateye.webp';
import p3 from '../src/photos/p3-aviator.webp';
import p4 from '../src/photos/p4-navy-optical.webp';
import p5 from '../src/photos/p5-rimless.webp';
import p6 from '../src/photos/p6-sport.webp';
import heroImg from '../src/photos/hero.webp';

export type Lang = 'ar' | 'en' | 'ru' | 'de' | 'cs' | 'pl';

export const LANGS: { code: Lang; label: string; dir: 'rtl' | 'ltr' }[] = [
    { code: 'ar', label: 'عربي', dir: 'rtl' },
    { code: 'en', label: 'EN', dir: 'ltr' },
    { code: 'ru', label: 'RU', dir: 'ltr' },
    { code: 'de', label: 'DE', dir: 'ltr' },
    { code: 'cs', label: 'CS', dir: 'ltr' },
    { code: 'pl', label: 'PL', dir: 'ltr' },
];

// PLACEHOLDER: not the store's real number.
export const WHATSAPP_NUMBER = '201000000000';

interface L { ar: string; en: string; ru: string; de: string; cs: string; pl: string }

export interface DemoProduct {
    id: string;
    img: string;
    price: number;
    name: L;
    inStock: boolean;
    hidden: boolean;
}

// PLACEHOLDER: imagined products and prices, not real stock.
export const DEFAULT_PRODUCTS: DemoProduct[] = [
    {
        id: 'round-gold', img: p1, price: 2450, inStock: true, hidden: false,
        name: { ar: 'راوند جولد', en: 'Round Gold', ru: 'Раунд Голд', de: 'Round Gold', cs: 'Round Gold', pl: 'Round Gold' },
    },
    {
        id: 'cat-eye', img: p2, price: 1980, inStock: true, hidden: false,
        name: { ar: 'كات آي تورتويز', en: 'Cat-Eye Tortoise', ru: 'Кэт-Ай Черепаха', de: 'Cat-Eye Havanna', cs: 'Cat-Eye Želvovina', pl: 'Kocie Oko Żółw' },
    },
    {
        id: 'aviator', img: p3, price: 2200, inStock: true, hidden: false,
        name: { ar: 'أفياتور كلاسيك', en: 'Classic Aviator', ru: 'Авиатор Классик', de: 'Klassische Aviator', cs: 'Klasický Aviator', pl: 'Klasyczny Aviator' },
    },
    {
        id: 'navy-square', img: p4, price: 1750, inStock: false, hidden: false,
        name: { ar: 'نايفي سكوير طبية', en: 'Navy Square Optical', ru: 'Нейви Сквер Оптика', de: 'Navy Square Optisch', cs: 'Navy Square Dioptrické', pl: 'Navy Square Korekcyjne' },
    },
    {
        id: 'rimless-gold', img: p5, price: 2900, inStock: true, hidden: true,
        name: { ar: 'ريملس جولد تيتانيوم', en: 'Rimless Gold Titanium', ru: 'Безободковая Голд Титан', de: 'Randlos Gold Titan', cs: 'Bezobrúčková Gold Titan', pl: 'Bezoprawkowa Gold Tytan' },
    },
    {
        id: 'red-sea-sport', img: p6, price: 1650, inStock: true, hidden: false,
        name: { ar: 'ريد سي سبورت', en: 'Red Sea Sport', ru: 'Ред Си Спорт', de: 'Red Sea Sport', cs: 'Red Sea Sport', pl: 'Red Sea Sport' },
    },
];

// Sample photos the demo editor can pick from.
// In the real system the owner would upload photos from their phone.
export const PHOTO_CHOICES: { src: string; label: string }[] = [
    { src: p1, label: 'راوند جولد' },
    { src: p2, label: 'كات آي' },
    { src: p3, label: 'أفياتور' },
    { src: p4, label: 'نايفي سكوير' },
    { src: p5, label: 'ريملس' },
    { src: p6, label: 'سبورت' },
    { src: heroImg, label: 'صورة المارينا' },
];

export interface StoreSettings {
    whatsapp: string;
    phone: string;
    address: string;
    hours: string;
}

// PLACEHOLDER: imagined contact details.
export const DEFAULT_SETTINGS: StoreSettings = {
    whatsapp: WHATSAPP_NUMBER,
    phone: '+20 100 000 0000',
    address: 'طريق شيراتون، الغردقة، البحر الأحمر',
    hours: 'يوميًا من 10 صباحًا حتى 11 مساءً',
};
