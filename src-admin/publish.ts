// ============================================================
// LIVE PUBLISHING
// The admin saves the shop's data straight into the site's own
// GitHub repository. GitHub rebuilds the site and it is live for
// every visitor in about a minute. No server, no card, nothing to
// install.
//
// The token is a fine-grained GitHub token with Contents read+write
// on this one repository. It is typed once by the owner on his own
// phone and kept in that browser only. It is never part of the site.
// ============================================================

import productsJson from '../src/data/products.json';
import siteJson from '../src/data/site.json';

const REPO = 'goldyoptics/goldyoptics.github.io';
const BRANCH = 'main';
const TOKEN_KEY = 'goldy-admin-token';
const PIN_KEY = 'goldy-admin-pin';

export const getToken = (): string => { try { return localStorage.getItem(TOKEN_KEY) ?? ''; } catch { return ''; } };
export const saveToken = (t: string) => { try { localStorage.setItem(TOKEN_KEY, t.trim()); } catch { /* private mode */ } };
export const getPin = (): string => { try { return localStorage.getItem(PIN_KEY) ?? ''; } catch { return ''; } };
export const savePin = (p: string) => { try { localStorage.setItem(PIN_KEY, p); } catch { /* private mode */ } };
export const hasToken = (): boolean => getToken().length > 20;

async function gh(path: string, init: RequestInit = {}): Promise<Response> {
    return fetch(`https://api.github.com${path}`, {
        ...init,
        headers: {
            Authorization: `Bearer ${getToken()}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
            'Content-Type': 'application/json',
            ...(init.headers ?? {}),
        },
    });
}

function b64(text: string): string {
    const bytes = new TextEncoder().encode(text);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
}

async function putFile(pathInRepo: string, text: string, message: string): Promise<string> {
    const head = await gh(`/repos/${REPO}/contents/${pathInRepo}?ref=${BRANCH}`);
    let sha: string | undefined;
    if (head.ok) sha = (await head.json()).sha as string;
    else if (head.status !== 404) throw new Error(`GitHub ${head.status}: ${(await head.json()).message ?? 'cannot read the file'}`);

    const put = await gh(`/repos/${REPO}/contents/${pathInRepo}`, {
        method: 'PUT',
        body: JSON.stringify({ message, content: b64(text), branch: BRANCH, ...(sha ? { sha } : {}) }),
    });
    if (!put.ok) {
        const body = await put.json().catch(() => ({}));
        throw new Error(`GitHub ${put.status}: ${body.message ?? 'save refused'}`);
    }
    return (await put.json()).commit.sha as string;
}

export interface PublishInput {
    products: any[];
    services: any[];
    brands: any[];
    branches: any[];
    settings: any;
}

/** Writes the shop's data into the repository. Returns the commit id. */
export async function publishAll(input: PublishInput): Promise<{ commit: string; products: number }> {
    if (!hasToken()) throw new Error('no-token');
    // A publish that would shrink the catalogue to a handful of rows is a stale
    // browser, not an edit. Refuse it instead of deleting the shop.
    const liveCount = (productsJson as { products: any[] }).products.length;
    if (input.products.length < liveCount) {
        throw new Error(`too-few:${input.products.length}/${liveCount}`);
    }

    const original = productsJson as { products: any[] };
    const byId = new Map(original.products.map((p) => [p.id, p]));

    const products = input.products.map((p) => {
        const seed = byId.get(p.id) ?? {};
        const name = p.name ?? seed.name ?? { ar: p.id, en: p.id, ru: p.id, de: p.id, cs: p.id, pl: p.id };
        return {
            ...seed,
            id: p.id,
            brand: p.brand ?? seed.brand,
            img: p.img ?? seed.img,
            inStock: p.inStock !== false,
            hidden: !!p.hidden,
            name,
            desc: p.desc ?? seed.desc ?? name,
            specs: p.specs ?? seed.specs,
            tryon: p.tryon ?? seed.tryon ?? '',
            look: p.look ?? seed.look,
            prices: { usd: Number(p.prices?.usd ?? 0), eur: Number(p.prices?.eur ?? 0) },
            model: p.model ?? seed.model ?? { kind: 'procedural' },
        };
    });

    const site = siteJson as any;
    const s = input.settings ?? {};
    const same = (a?: string, b?: string) => (a ?? '').trim() === (b ?? '').trim();
    const spread = (value: string, old: any) => {
        // The panel edits one line; it replaces that line in every language.
        const out: Record<string, string> = { ...(old ?? {}) };
        Object.keys(out).forEach((k) => { out[k] = value; });
        return out;
    };
    const nextSite = {
        ...site,
        whatsapp: s.whatsapp || site.whatsapp,
        phone: s.phone || site.phone,
        owner: same(s.owner, site.owner?.ar) ? site.owner : spread(s.owner, site.owner),
        address: same(s.address, site.address?.ar) ? site.address : spread(s.address, site.address),
        hours: same(s.hours, site.hours?.ar) ? site.hours : spread(s.hours, site.hours),
        brands: input.brands.map((b, i) => ({ id: b.id, name: b.name, order: i, ...(b.logo ? { logo: b.logo } : {}) })),
        services: input.services.map((sv) => ({ ...sv })),
        branches: input.branches?.length ? input.branches : site.branches,
    };

    const message = `Shop update from the admin panel (${products.length} products)`;
    await putFile('src/data/products.json', JSON.stringify({ products }, null, 2) + '\n', message);
    const commit = await putFile('src/data/site.json', JSON.stringify(nextSite, null, 2) + '\n', message);
    return { commit: commit.slice(0, 7), products: products.length };
}

/** Check a typed token against GitHub before trusting it (used to reset the PIN). */
export async function verifyToken(token: string): Promise<boolean> {
    const clean = token.trim();
    if (clean.length < 20) return false;
    try {
        const r = await fetch(`https://api.github.com/repos/${REPO}`, {
            headers: {
                Authorization: `Bearer ${clean}`,
                Accept: 'application/vnd.github+json',
                'X-GitHub-Api-Version': '2022-11-28',
            },
        });
        return r.ok;
    } catch {
        return false;
    }
}
