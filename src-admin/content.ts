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
import siteJson from '../src/data/site.json';
import productsJson from '../src/data/products.json';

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
    /** Lens / frame specs, editable per language. */
    specs?: Record<string, L>;
    /** Angle photos: front, side, top, bottom. */
    views?: Record<string, string>;
}

export interface DemoServiceItem { name: L; desc: L }
export interface DemoService { id: string; icon: string; name: L; desc: L; items: DemoServiceItem[] }

/** Services and their types, shared with the public site data. */
export const DEFAULT_SERVICES = (siteJson as { services: DemoService[] }).services;

export const SPEC_FIELDS: { key: string; label: string }[] = [
    { key: 'frame', label: 'الإطار' },
    { key: 'lens', label: 'العدسة' },
    { key: 'tint', label: 'لون العدسة' },
    { key: 'uv', label: 'الحماية' },
    { key: 'size', label: 'المقاس' },
];

export const VIEW_SLOTS: { key: string; label: string }[] = [
    { key: 'front', label: 'أمامي' },
    { key: 'side', label: 'جانبي' },
    { key: 'top', label: 'من فوق' },
    { key: 'bottom', label: 'من تحت' },
];

// PLACEHOLDER: imagined products and prices, not real stock.
export const DEFAULT_PRODUCTS: DemoProduct[] = [
    {
        id: 'round-gold', img: p1, price: 2450, inStock: true, hidden: false,
        name: { ar: 'Round Gold', en: 'Round Gold', ru: 'Round Gold', de: 'Round Gold', cs: 'Round Gold', pl: 'Round Gold' },
    },
    {
        id: 'cat-eye', img: p2, price: 1980, inStock: true, hidden: false,
        name: { ar: 'Cat-Eye Tortoise', en: 'Cat-Eye Tortoise', ru: 'Cat-Eye Tortoise', de: 'Cat-Eye Tortoise', cs: 'Cat-Eye Tortoise', pl: 'Cat-Eye Tortoise' },
    },
    {
        id: 'aviator', img: p3, price: 2200, inStock: true, hidden: false,
        name: { ar: 'Classic Aviator', en: 'Classic Aviator', ru: 'Classic Aviator', de: 'Classic Aviator', cs: 'Classic Aviator', pl: 'Classic Aviator' },
    },
    {
        id: 'navy-square', img: p4, price: 1750, inStock: false, hidden: false,
        name: { ar: 'Navy Square Optical', en: 'Navy Square Optical', ru: 'Navy Square Optical', de: 'Navy Square Optical', cs: 'Navy Square Optical', pl: 'Navy Square Optical' },
    },
    {
        id: 'rimless-gold', img: p5, price: 2900, inStock: true, hidden: true,
        name: { ar: 'Rimless Gold Titanium', en: 'Rimless Gold Titanium', ru: 'Rimless Gold Titanium', de: 'Rimless Gold Titanium', cs: 'Rimless Gold Titanium', pl: 'Rimless Gold Titanium' },
    },
    {
        id: 'red-sea-sport', img: p6, price: 1650, inStock: true, hidden: false,
        name: { ar: 'Red Sea Sport', en: 'Red Sea Sport', ru: 'Red Sea Sport', de: 'Red Sea Sport', cs: 'Red Sea Sport', pl: 'Red Sea Sport' },
    },
];

// Seed the demo products with the real specs and angle slots from the site data.
const SITE_PRODUCTS = (productsJson as { products: any[] }).products;
DEFAULT_PRODUCTS.forEach((p) => {
    const match = SITE_PRODUCTS.find((x) => x.id === p.id);
    if (match) {
        p.specs = match.specs;
        p.views = match.views;
    }
});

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
    owner: string;
    ownerEn: string;
    whatsapp: string;
    phone: string;
    address: string;
    hours: string;
}

// PLACEHOLDER: imagined contact details.
export const DEFAULT_SETTINGS: StoreSettings = {
    owner: 'محمد ابوالدهب',
    ownerEn: 'Mohamed Abu El-Dahab',
    whatsapp: WHATSAPP_NUMBER,
    phone: '+20 100 000 0000',
    address: 'طريق شيراتون، الغردقة، البحر الأحمر',
    hours: 'يوميًا من 10 صباحًا حتى 11 مساءً',
};
