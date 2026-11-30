// ============================================================
// SINGLE DATA SOURCE — the whole site reads products and store
// info ONLY through this module.
//
// Today: imports two JSON files bundled with the site
// (src/data/products.json, src/data/site.json).
//
// When the admin panel backend is ready, replace the bodies of
// getProducts() and getSite() below with fetch() calls to the
// API (same shapes) — no other file in the site changes.
// ============================================================

import productsJson from '../data/products.json';
import siteJson from '../data/site.json';
import { PHOTOS } from '../photos';
import type { GlassesLook } from '../glasses/model';

export interface LocalText { ar: string; en: string; ru: string; de: string; cs: string; pl: string }

export type SpecKey = 'frame' | 'lens' | 'tint' | 'uv' | 'size';

export interface Product {
    id: string;
    /** 'rx' for prescription frames, absent or 'sun' for sunglasses. */
    kind?: 'rx' | 'sun';
    /** Brand id from site.brands (wordmark shown on the card). */
    brand?: string;
    /** Tourist pricing: US dollars and euros, entered by hand in the admin. */
    prices: { usd: number; eur: number };
    img: string;
    inStock: boolean;
    hidden: boolean;
    name: LocalText;
    desc: LocalText;
    specs: Record<SpecKey, LocalText>;
    /** Transparent cut-out used by the camera try-on (placeholder art today). */
    tryon: string;
    /** What the 3D viewer and try-on build the frame from. */
    look: GlassesLook;
    /** Procedural frame, the owner's .glb, or turntable photos. */
    model?: { kind: 'procedural' | 'glb' | 'turntable'; glb?: string; frames?: string[] };
}

export interface Brand { id: string; name: string; order: number; logo?: string }
export interface Branch {
    id: string;
    name: LocalText;
    address: LocalText;
    hours: LocalText;
    mapsUrl: string;
    whatsapp: string;
    /** Head office branch. */
    isMain?: boolean;
    /** Storefront photo URL; empty until the owner uploads one. */
    photo?: string;
}
export interface ServiceItem { name: LocalText; desc: LocalText }
export interface Service { id: string; icon: string; name: LocalText; desc: LocalText; items: ServiceItem[] }

export interface SiteInfo {
    storeName: string;
    owner: LocalText;
    whatsapp: string;
    phone: string;
    address: LocalText;
    hours: LocalText;
    mapsUrl: string;
    services: Service[];
    brands: Brand[];
    branches: Branch[];
}

/** Products visible on the public site (hidden ones are kept in the data for the admin). */
const DEFAULT_LOOK: GlassesLook = {
    shape: 'round', finish: 'metal', frameColor: '#c9a227', lensColor: '#1d4a33', mirror: false,
};

export function getProducts(): Product[] {
    const all = (productsJson as { products: Product[] }).products;
    return all
        .filter((p) => !p.hidden)
        .map((p) => ({ ...p, look: { ...DEFAULT_LOOK, ...(p.look ?? {}) } }));
}

export function getSite(): SiteInfo {
    return siteJson as unknown as SiteInfo;
}

/** Resolve a product's photo: registry key today, plain URL in the backend future. */
export function photoUrl(img: string): string {
    return PHOTOS[img] ?? img;
}

/** WhatsApp deep link with a prefilled message. */
export function waHref(whatsapp: string, message: string): string {
    return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}
