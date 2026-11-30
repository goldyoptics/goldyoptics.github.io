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
export const WHATSAPP_NUMBER = '201002621614';

interface L { ar: string; en: string; ru: string; de: string; cs: string; pl: string }

export interface DemoLook {
    shape: string;
    finish: string;
    frameColor: string;
    lensColor: string;
    mirror: boolean;
}


export interface DemoBranch {
    id: string;
    name: L;
    address: L;
    hours: L;
    mapsUrl?: string;
    whatsapp?: string;
    photo?: string;
    isMain?: boolean;
}

export const DEFAULT_BRANCHES: DemoBranch[] = ((siteJson as unknown as { branches?: DemoBranch[] }).branches ?? []);

export interface DemoProduct {
    id: string;
    /** Brand id from the brands list. */
    brand?: string;
    img: string;
    /** US dollars and euros, typed by the owner. */
    prices: { usd: number; eur: number };
    name: L;
    inStock: boolean;
    hidden: boolean;
    /** Lens / frame specs, editable per language. */
    specs?: Record<string, L>;
    /** 3D frame look: shape, finish, frame colour, lens tint. */
    look?: DemoLook;
    /** Real frame source: procedural, a .glb file, or turntable photos. */
    model?: { kind: string; glb?: string; frames?: string[] };
}

export interface DemoBrand {
    id: string;
    name: string;
    order: number;
    logo?: string;
    /** Card look: background, text colour and wordmark style. */
    bg?: string;
    fg?: string;
    style?: string;
}

export interface DemoServiceItem { name: L; desc: L }
export interface DemoService { id: string; icon: string; name: L; desc: L; items: DemoServiceItem[] }

/** Services and their types, shared with the public site data. */
export const DEFAULT_SERVICES = (siteJson as { services: DemoService[] }).services;

/** Brand wordmarks shown on the site, shared with the public data. */
export const DEFAULT_BRANDS = ((siteJson as { brands?: DemoBrand[] }).brands ?? []).slice();

export const SPEC_FIELDS: { key: string; label: string }[] = [
    { key: 'frame', label: 'الإطار' },
    { key: 'lens', label: 'العدسة' },
    { key: 'tint', label: 'لون العدسة' },
    { key: 'uv', label: 'الحماية' },
    { key: 'size', label: 'المقاس' },
];

export const LOOK_SHAPES: { key: string; label: string }[] = [
    { key: 'round', label: 'دائري' },
    { key: 'square', label: 'مربع' },
    { key: 'cat-eye', label: 'كات آي' },
    { key: 'aviator', label: 'أفياتور' },
    { key: 'sport', label: 'سبورت' },
    { key: 'rimless', label: 'بدون إطار' },
];

export const MODEL_KINDS: { key: string; label: string }[] = [
    { key: 'procedural', label: 'موديل تقديري (تلقائي)' },
    { key: 'glb', label: 'ملف 3D حقيقي (.glb)' },
    { key: 'turntable', label: 'صور دوران (24-36 صورة)' },
];

export const LOOK_FINISHES: { key: string; label: string }[] = [
    { key: 'metal', label: 'معدن لامع' },
    { key: 'acetate', label: 'أسيتات' },
    { key: 'titanium', label: 'تيتانيوم' },
    { key: 'tr90', label: 'TR-90' },
];

export const DEFAULT_LOOK: DemoLook = {
    shape: 'round', finish: 'metal', frameColor: '#c9a227', lensColor: '#1d4a33', mirror: false,
};

// PLACEHOLDER: imagined products and prices, not real stock.
export const DEFAULT_PRODUCTS: DemoProduct[] = [
    {
        id: 'round-gold', prices: { usd: 49, eur: 45 }, img: p1, inStock: true, hidden: false,
        name: { ar: 'Round Gold', en: 'Round Gold', ru: 'Round Gold', de: 'Round Gold', cs: 'Round Gold', pl: 'Round Gold' },
    },
    {
        id: 'cat-eye', prices: { usd: 40, eur: 37 }, img: p2, inStock: true, hidden: false,
        name: { ar: 'Cat-Eye Tortoise', en: 'Cat-Eye Tortoise', ru: 'Cat-Eye Tortoise', de: 'Cat-Eye Tortoise', cs: 'Cat-Eye Tortoise', pl: 'Cat-Eye Tortoise' },
    },
    {
        id: 'aviator', prices: { usd: 44, eur: 41 }, img: p3, inStock: true, hidden: false,
        name: { ar: 'Classic Aviator', en: 'Classic Aviator', ru: 'Classic Aviator', de: 'Classic Aviator', cs: 'Classic Aviator', pl: 'Classic Aviator' },
    },
    {
        id: 'navy-square', prices: { usd: 35, eur: 32 }, img: p4, inStock: false, hidden: false,
        name: { ar: 'Navy Square Optical', en: 'Navy Square Optical', ru: 'Navy Square Optical', de: 'Navy Square Optical', cs: 'Navy Square Optical', pl: 'Navy Square Optical' },
    },
    {
        id: 'rimless-gold', prices: { usd: 58, eur: 54 }, img: p5, inStock: true, hidden: true,
        name: { ar: 'Rimless Gold Titanium', en: 'Rimless Gold Titanium', ru: 'Rimless Gold Titanium', de: 'Rimless Gold Titanium', cs: 'Rimless Gold Titanium', pl: 'Rimless Gold Titanium' },
    },
    {
        id: 'red-sea-sport', prices: { usd: 33, eur: 30 }, img: p6, inStock: true, hidden: false,
        name: { ar: 'Red Sea Sport', en: 'Red Sea Sport', ru: 'Red Sea Sport', de: 'Red Sea Sport', cs: 'Red Sea Sport', pl: 'Red Sea Sport' },
    },
];

// Seed the demo products with the real specs and angle slots from the site data.
const SITE_PRODUCTS = (productsJson as { products: any[] }).products;
DEFAULT_PRODUCTS.forEach((p) => {
    const match = SITE_PRODUCTS.find((x) => x.id === p.id);
    if (match) {
        p.specs = match.specs;
        p.look = match.look;
        if (match.model) p.model = match.model;
        if (match.prices) p.prices = match.prices;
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
    phone: '+20 10 02621614',
    address: 'طريق شيراتون، الغردقة، البحر الأحمر',
    hours: 'مفتوح 24 ساعة، طول الأسبوع',
};
