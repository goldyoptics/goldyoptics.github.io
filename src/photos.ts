// Image registry. products.json references these keys; the real
// system will replace them with uploaded photo URLs from the backend.
import heroWebp from './photos/hero.webp';
import p1 from './photos/p1-round-gold.webp';
import p2 from './photos/p2-cateye.webp';
import p3 from './photos/p3-aviator.webp';
import p4 from './photos/p4-navy-optical.webp';
import p5 from './photos/p5-rimless.webp';
import p6 from './photos/p6-sport.webp';

export const heroImg = heroWebp;

export const PHOTOS: Record<string, string> = {
    'p1-round-gold': p1,
    'p2-cateye': p2,
    'p3-aviator': p3,
    'p4-navy-optical': p4,
    'p5-rimless': p5,
    'p6-sport': p6,
};
