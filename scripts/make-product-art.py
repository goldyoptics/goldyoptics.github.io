# Draws a unique product image per model from its own look (shape, frame colour,
# lens tint, mirror). Same outline maths as the 3D model, so the picture and the
# 3D viewer agree. Free and local: no stock photos, no third-party service.
#   python3 scripts/make-product-art.py
import json, math, os

SHAPES = {
    'round':    dict(a=1.00, b=0.94, n=2.05),
    'square':   dict(a=0.98, b=0.78, n=3.60),
    'cat-eye':  dict(a=1.02, b=0.74, n=2.60, cat=True),
    'aviator':  dict(a=1.04, b=0.92, n=2.20, taper=0.34),
    'sport':    dict(a=1.10, b=0.66, n=3.10, wrap=0.06),
    'rimless':  dict(a=0.98, b=0.78, n=3.60),
}
LENS_GAP = 0.34
LENS_X = LENS_GAP + 1.0
U = 118.0            # pixels per model unit
CX, CY = 400.0, 258.0


def outline(shape, scale=1.0, segments=140):
    s = SHAPES[shape]
    pts = []
    for i in range(segments):
        t = (i / segments) * 2 * math.pi
        c, sn = math.cos(t), math.sin(t)
        x = s['a'] * (1 if c >= 0 else -1) * abs(c) ** (2 / s['n'])
        y = s['b'] * (1 if sn >= 0 else -1) * abs(sn) ** (2 / s['n'])
        if s.get('cat'):
            up, out = max(0.0, sn), max(0.0, c)
            y += 0.34 * up ** 0.8 * out ** 1.6
            x += 0.05 * out ** 2
        if s.get('taper'):
            x *= 1 - s['taper'] * max(0.0, -sn) ** 1.3
        if s.get('wrap'):
            x *= 1 + s['wrap'] * abs(c) ** 2
        pts.append((x * scale, y * scale))
    return pts


def path_of(pts, side, sx, sy, flip):
    out = []
    for (x, y) in pts:
        gx = side * LENS_X + x
        if flip:
            gx = -gx
        out.append(f"{CX + gx * U:.1f},{CY - y * U:.1f}")
    return 'M' + ' L'.join(out) + ' Z'


def lighten(hex_color, amount):
    h = hex_color.lstrip('#')
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    r = int(r + (255 - r) * amount); g = int(g + (255 - g) * amount); b = int(b + (255 - b) * amount)
    return f"#{r:02x}{g:02x}{b:02x}"


def shift(hex_color, dl, dh=0):
    import colorsys
    h = hex_color.lstrip('#')
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
    hh = (hh + dh) % 1.0
    ll = max(0.05, min(0.95, ll + dl))
    r, g, b = colorsys.hls_to_rgb(hh, ll, ss)
    return '#%02x%02x%02x' % (int(r * 255), int(g * 255), int(b * 255))


def svg(product, index=0, brand_name=''):
    look = dict(product.get('look') or {})
    shape = look.get('shape', 'round')
    finish = look.get('finish', 'metal')
    # A small per-model shift so no two cards in the line look the same.
    step = (index % 5) - 2
    frame = shift(look.get('frameColor', '#c9a227'), step * 0.035, step * 0.012)
    lens = shift(look.get('lensColor', '#1d4a33'), step * 0.03, -step * 0.02)
    mirror = bool(look.get('mirror'))
    acetate = finish == 'acetate'
    rim_w = 13 if acetate else 7
    pid = product['id']
    inner = outline(shape, 0.88)

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500" role="img">',
        f'<defs>'
        f'<linearGradient id="bg{pid}" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="#f8f5ef"/><stop offset="1" stop-color="#ffffff"/></linearGradient>'
        f'<linearGradient id="ln{pid}" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="{lighten(lens, 0.30)}"/><stop offset="0.55" stop-color="{lens}"/>'
        f'<stop offset="1" stop-color="{lighten(lens, 0.16)}"/></linearGradient>'
        f'<radialGradient id="sh{pid}" cx="0.5" cy="0.5" r="0.5">'
        f'<stop offset="0" stop-color="#0b2b2c" stop-opacity="0.28"/><stop offset="1" stop-color="#0b2b2c" stop-opacity="0"/></radialGradient>'
        f'</defs>',
        f'<rect width="800" height="500" fill="url(#bg{pid})"/>',
        f'<ellipse cx="400" cy="392" rx="290" ry="34" fill="url(#sh{pid})"/>',
    ]

    # temples behind the front: out and slightly down, rounded tip
    for side in (1, -1):
        x0 = CX + side * (LENS_X + SHAPES[shape]['a'] * 0.92) * U
        x1 = x0 + side * 118
        parts.append(
            f'<path d="M{x0:.0f},{CY - 14:.0f} Q{x0 + side * 56:.0f},{CY - 8:.0f} {x1:.0f},{CY + 40:.0f}"'
            f' fill="none" stroke="{frame}" stroke-width="{15 if acetate else 9}" stroke-linecap="round" opacity="0.96"/>'
        )

    # bridge
    top = SHAPES[shape]['b'] * 0.72
    parts.append(
        f'<path d="M{CX - LENS_GAP * U - 40:.0f},{CY - top * U - 10:.0f} Q{CX:.0f},{CY - top * U - 46:.0f} {CX + LENS_GAP * U + 40:.0f},{CY - top * U - 10:.0f}"'
        f' fill="none" stroke="{frame}" stroke-width="{14 if acetate else 8}" stroke-linecap="round"/>'
    )

    for side in (1, -1):
        outer_d = path_of(outline(shape), side, 0, 0, False)
        inner_d = path_of(inner, side, 0, 0, False)
        if shape != 'rimless':
            parts.append(f'<path d="{outer_d}" fill="none" stroke="{frame}" stroke-width="{rim_w}" stroke-linejoin="round"/>')
        parts.append(f'<path d="{inner_d}" fill="url(#ln{pid})" opacity="{0.94 if mirror else 0.8}"/>')
        if mirror:
            cx = CX + side * LENS_X * U
            parts.append(
                f'<path d="{inner_d}" fill="none" stroke="#ffffff" stroke-width="26" opacity="0.22" clip-path="url(#c{pid}{side})"/>'
            )
            parts.append(f'<clipPath id="c{pid}{side}"><path d="{inner_d}"/></clipPath>')
        # a soft highlight so the lens reads as glass
        parts.append(f'<path d="{inner_d}" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.35"/>')

    if brand_name:
        parts.append(
            f'<text x="742" y="466" text-anchor="end" font-family="Georgia, serif" font-size="19"'
            f' letter-spacing="2.5" fill="{shift(frame, -0.18)}" opacity="0.85">{brand_name.upper()}</text>'
        )
    parts.append('</svg>')
    return ''.join(parts)


os.makedirs('public/products', exist_ok=True)
data = json.load(open('src/data/products.json', encoding='utf-8'))
brands = {b['id']: b['name'] for b in json.load(open('src/data/site.json', encoding='utf-8'))['brands']}
for i, p in enumerate(data['products']):
    open(f"public/products/{p['id']}.svg", 'w', encoding='utf-8').write(svg(p, i, brands.get(p.get('brand', ''), '')))
    p['img'] = f"/products/{p['id']}.svg"
json.dump(data, open('src/data/products.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('wrote', len(data['products']), 'images')
