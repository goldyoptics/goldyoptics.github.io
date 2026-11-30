// ============================================================
// Parametric glasses model (three.js).
//
// Built from the product's own data: shape, frame colour, lens
// tint and finish. Used by both the floating product viewer and
// the camera try-on, so a frame looks the same in both places.
//
// Units: the front of the frame is ~4.9 units wide; callers scale
// that to a face width or to the viewer's field of view.
// ============================================================
import * as THREE from 'three';

export type GlassesShape = 'round' | 'square' | 'cat-eye' | 'aviator' | 'sport' | 'rimless';
export type GlassesFinish = 'metal' | 'acetate' | 'titanium' | 'tr90';

export interface GlassesLook {
    shape: GlassesShape;
    finish: GlassesFinish;
    /** Frame colour, hex. */
    frameColor: string;
    /** Lens tint, hex. */
    lensColor: string;
    /** Mirror coating on the lenses. */
    mirror?: boolean;
}

export const FRONT_WIDTH = 4.9;

const LENS_A = 1.0; // half width of one lens
const LENS_GAP = 0.34; // half distance between the two lenses
const LENS_X = LENS_GAP + LENS_A;

interface ShapeSpec {
    a: number;
    b: number;
    n: number;
    /** Cat-eye: lift the outer top corner. */
    cat?: boolean;
    /** Aviator: taper the lower half. */
    taper?: number;
    /** Sport: extra wrap width. */
    wrap?: number;
}

const SHAPES: Record<GlassesShape, ShapeSpec> = {
    round: { a: 1.0, b: 0.94, n: 2.05 },
    square: { a: 0.98, b: 0.78, n: 3.6 },
    'cat-eye': { a: 1.02, b: 0.74, n: 2.6, cat: true },
    aviator: { a: 1.04, b: 0.92, n: 2.2, taper: 0.34 },
    sport: { a: 1.1, b: 0.66, n: 3.1, wrap: 0.06 },
    rimless: { a: 0.98, b: 0.78, n: 3.6 },
};

/** Outline of one lens, centred on the origin. */
function outline(shape: GlassesShape, scale = 1, segments = 72): THREE.Vector2[] {
    const spec = SHAPES[shape];
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i < segments; i += 1) {
        const t = (i / segments) * Math.PI * 2;
        const c = Math.cos(t);
        const s = Math.sin(t);
        let x = spec.a * Math.sign(c) * Math.pow(Math.abs(c), 2 / spec.n);
        let y = spec.b * Math.sign(s) * Math.pow(Math.abs(s), 2 / spec.n);
        if (spec.cat) {
            const up = Math.max(0, s);
            const out = Math.max(0, c);
            y += 0.34 * Math.pow(up, 0.8) * Math.pow(out, 1.6);
            x += 0.05 * Math.pow(out, 2);
        }
        if (spec.taper) {
            const down = Math.max(0, -s);
            x *= 1 - spec.taper * Math.pow(down, 1.3);
        }
        if (spec.wrap) x *= 1 + spec.wrap * Math.pow(Math.abs(c), 2);
        pts.push(new THREE.Vector2(x * scale, y * scale));
    }
    return pts;
}

function shapeFrom(pts: THREE.Vector2[]): THREE.Shape {
    const s = new THREE.Shape();
    s.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i += 1) s.lineTo(pts[i].x, pts[i].y);
    s.closePath();
    return s;
}

function frameMaterial(look: GlassesLook): THREE.MeshPhysicalMaterial {
    const color = new THREE.Color(look.frameColor || '#c9a227');
    switch (look.finish) {
        case 'metal': {
            const mat = new THREE.MeshPhysicalMaterial({
                color, metalness: 1, roughness: 0.2, envMapIntensity: 2.0,
                clearcoat: 0.5, clearcoatRoughness: 0.04,
            });
            // Brushed metal: stretched highlights, where the renderer supports it.
            const anyMat = mat as unknown as { anisotropy?: number; anisotropyRotation?: number };
            if ('anisotropy' in mat) {
                anyMat.anisotropy = 0.55;
                anyMat.anisotropyRotation = Math.PI / 2;
            }
            return mat;
        }
        case 'titanium':
            return new THREE.MeshPhysicalMaterial({
                color, metalness: 1, roughness: 0.3, envMapIntensity: 1.6,
            });
        case 'tr90':
            return new THREE.MeshPhysicalMaterial({
                color, metalness: 0.18, roughness: 0.3, clearcoat: 0.9,
                clearcoatRoughness: 0.14, envMapIntensity: 1.2,
            });
        default:
            return new THREE.MeshPhysicalMaterial({
                color, metalness: 0.0, roughness: 0.26, clearcoat: 1,
                clearcoatRoughness: 0.025, envMapIntensity: 1.5,
                sheen: 0.25, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: 0.5,
            });
    }
}

let lensGradient: THREE.CanvasTexture | null = null;
function gradientTexture(): THREE.CanvasTexture {
    if (lensGradient) return lensGradient;
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#7a7a7a');
    g.addColorStop(0.45, '#c8c8c8');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 128);
    lensGradient = new THREE.CanvasTexture(c);
    lensGradient.colorSpace = THREE.SRGBColorSpace;
    return lensGradient;
}

function lensMaterial(look: GlassesLook): THREE.MeshPhysicalMaterial {
    return new THREE.MeshPhysicalMaterial({
        map: gradientTexture(),
        color: new THREE.Color(look.lensColor || '#23372c'),
        metalness: look.mirror ? 0.92 : 0.0,
        roughness: look.mirror ? 0.06 : 0.03,
        transparent: true,
        opacity: look.mirror ? 0.66 : 0.5,
        envMapIntensity: 2.4,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        side: THREE.DoubleSide,
        depthWrite: false,
    });
}


/** How strongly the front wraps around the face (smaller radius = more wrap). */
function wrapRadius(shape: GlassesShape): number {
    if (shape === 'sport') return 4.6;
    if (shape === 'aviator') return 5.2;
    if (shape === 'cat-eye') return 6.2;
    if (shape === 'round') return 6.6;
    return 6.6;
}

/**
 * Sweep a rounded (elliptical) section along a path. `radii[i].n` is the
 * half-size along the reference normal, `radii[i].b` the half-size along the
 * binormal, so a section can be thick at the brow and thin at the bottom, or
 * tall at the hinge and thin at the ear.
 */
function sweep(
    points: THREE.Vector3[],
    radii: { n: number; b: number }[],
    upRef: THREE.Vector3,
    closed: boolean,
    radial = 14,
): THREE.BufferGeometry {
    const count = points.length;
    const rings = closed ? count : count;
    const positions: number[] = [];
    const indices: number[] = [];
    const T = new THREE.Vector3();
    const N = new THREE.Vector3();
    const B = new THREE.Vector3();
    const up = upRef.clone().normalize();
    for (let i = 0; i < rings; i += 1) {
        const prev = points[(i - 1 + count) % count];
        const next = points[(i + 1) % count];
        if (!closed && i === 0) T.copy(points[1]).sub(points[0]);
        else if (!closed && i === count - 1) T.copy(points[count - 1]).sub(points[count - 2]);
        else T.copy(next).sub(prev);
        if (T.lengthSq() < 1e-9) T.set(0, 0, 1);
        T.normalize();
        N.copy(up).addScaledVector(T, -up.dot(T));
        if (N.lengthSq() < 1e-6) N.set(0, 0, 1).addScaledVector(T, -T.z);
        N.normalize();
        B.crossVectors(T, N).normalize();
        const p = points[i];
        const rn = radii[i].n;
        const rb = radii[i].b;
        for (let j = 0; j <= radial; j += 1) {
            const a = (j / radial) * Math.PI * 2;
            const cn = Math.cos(a) * rn;
            const sb = Math.sin(a) * rb;
            positions.push(p.x + N.x * cn + B.x * sb, p.y + N.y * cn + B.y * sb, p.z + N.z * cn + B.z * sb);
        }
    }
    const segs = closed ? rings : rings - 1;
    for (let i = 0; i < segs; i += 1) {
        const i0 = i * (radial + 1);
        const i1 = ((i + 1) % rings) * (radial + 1);
        for (let j = 0; j < radial; j += 1) {
            indices.push(i0 + j, i1 + j, i0 + j + 1, i1 + j, i1 + j + 1, i0 + j + 1);
        }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
}

/** Resample a curve into evenly spaced points with matching radii. */
function sampleCurve(
    curve: THREE.Curve<THREE.Vector3>,
    n0: number,
    n1: number,
    b0: number,
    b1: number,
    segments = 40,
): { points: THREE.Vector3[]; radii: { n: number; b: number }[] } {
    const points: THREE.Vector3[] = [];
    const radii: { n: number; b: number }[] = [];
    for (let i = 0; i <= segments; i += 1) {
        const t = i / segments;
        points.push(curve.getPointAt(t));
        const k = Math.pow(t, 0.75);
        radii.push({ n: n0 + (n1 - n0) * k, b: b0 + (b1 - b0) * k });
    }
    return { points, radii };
}

/** Build one complete pair of glasses. Caller owns disposal. */
export function buildGlasses(look: GlassesLook, opts: { temples?: boolean } = {}): THREE.Group {
    const withTemples = opts.temples !== false;
    const group = new THREE.Group();
    const metal = frameMaterial(look);
    const lensMat = lensMaterial(look);
    const padMat = new THREE.MeshPhysicalMaterial({ color: '#e9e6df', roughness: 0.65, metalness: 0, clearcoat: 0.2 });
    const acetate = look.finish === 'acetate';
    const rimT = acetate ? 0.2 : 0.08;
    const depth = acetate ? 0.3 : 0.18;
    const spec = SHAPES[look.shape];
    const R = wrapRadius(look.shape);
    // Bend the flat front around a cylinder: the outer edges sweep back.
    const wrap = (x: number, y: number, z: number) => {
        const th = x / R;
        return new THREE.Vector3(R * Math.sin(th), y, z - R * (1 - Math.cos(th)));
    };

    const innerScale = 1 - rimT;
    const midScale = 1 - rimT / 2;

    for (const side of [1, -1] as const) {
        if (look.shape !== 'rimless') {
            // Rim: a rounded section swept along the lens outline, thicker at the
            // brow and at the temple side, thinner along the bottom.
            const mid = outline(look.shape, midScale, 96);
            const pts = mid.map((p) => wrap(side * LENS_X + p.x, p.y, 0));
            const radii = mid.map((p) => {
                const up = Math.max(0, p.y / (spec.b * midScale));
                const out = Math.max(0, (p.x * side) / (spec.a * midScale));
                const k = 0.8 + 0.24 * up + 0.1 * out;
                return { n: (depth * 0.5) * k, b: (rimT * 0.5) * k };
            });
            group.add(new THREE.Mesh(sweep(pts, radii, new THREE.Vector3(0, 0, 1), true, 16), metal));
        }

        // Lens: domed and bent with the front, so the surface curves like glass.
        const lensGeo = new THREE.ShapeGeometry(shapeFrom(outline(look.shape, innerScale * 0.995)), 26);
        const pos = lensGeo.attributes.position as THREE.BufferAttribute;
        const dome = acetate ? 0.1 : 0.14;
        for (let i = 0; i < pos.count; i += 1) {
            const x = pos.getX(i);
            const y = pos.getY(i);
            const r2 = Math.min(1, (x / (spec.a * innerScale)) ** 2 + (y / (spec.b * innerScale)) ** 2);
            const p = wrap(side * LENS_X + x, y, dome * (1 - r2 * 0.85));
            pos.setXYZ(i, p.x, p.y, p.z);
        }
        pos.needsUpdate = true;
        lensGeo.computeVertexNormals();
        group.add(new THREE.Mesh(lensGeo, lensMat));

        // Nose pad on its arm, tucked behind the lens at the inner lower corner.
        const padX = side * (LENS_X - LENS_A + 0.22);
        const padBase = wrap(padX, -0.42, 0.02);
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), padMat);
        pad.scale.set(0.6, 1.15, 0.5);
        pad.position.set(padBase.x, padBase.y, padBase.z - 0.16);
        group.add(pad);
        const armTop = wrap(padX, -0.16, 0.03);
        const padArm = new THREE.Mesh(
            new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3([
                    new THREE.Vector3(armTop.x, armTop.y, armTop.z),
                    new THREE.Vector3((armTop.x + pad.position.x) / 2, -0.32, armTop.z - 0.09),
                    new THREE.Vector3(pad.position.x, -0.4, pad.position.z + 0.02),
                ]),
                12, 0.018, 8, false,
            ),
            metal,
        );
        group.add(padArm);
    }

    // Bridge: a smooth arched bar following the front's curvature.
    const bridgeY = 0.4;
    const bridgePts: THREE.Vector3[] = [];
    const bridgeRadii: { n: number; b: number }[] = [];
    const steps = 20;
    for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const x = (t * 2 - 1) * (LENS_GAP + 0.1);
        const y = bridgeY + 0.17 * (1 - Math.pow(Math.abs(x) / (LENS_GAP + 0.1), 1.4));
        bridgePts.push(wrap(x, y, 0.01));
        const mid = 1 - Math.pow(Math.abs(t * 2 - 1), 2);
        const k = 0.85 + 0.35 * mid;
        bridgeRadii.push({ n: depth * 0.5 * k, b: (acetate ? rimT * 0.9 : rimT * 0.7) * k });
    }
    group.add(new THREE.Mesh(sweep(bridgePts, bridgeRadii, new THREE.Vector3(0, 0, 1), false, 16), metal));

    // Hinges and temples.
    const hingeX = LENS_X + spec.a * 0.99;
    const angle = (side0: number) => (side0 * hingeX) / R;
    for (const side of [1, -1] as const) {
        const anchor = wrap(side * hingeX, 0.18, 0);
        const th = angle(side);

        if (!withTemples) {
            const stub = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, depth * 0.9), metal);
            stub.position.set(anchor.x, anchor.y, anchor.z - 0.04);
            stub.rotation.y = th;
            group.add(stub);
            continue;
        }

        // Hinge block, aligned with the wrap of the front.
        const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, depth * 1.05), metal);
        hinge.position.set(anchor.x, anchor.y, anchor.z - 0.02);
        hinge.rotation.y = th;
        group.add(hinge);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.22, 16), metal);
        barrel.position.set(anchor.x, anchor.y, anchor.z - 0.09);
        group.add(barrel);
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 10), metal);
        screw.rotation.x = Math.PI / 2;
        screw.rotation.y = th;
        screw.position.set(anchor.x, anchor.y + 0.02, anchor.z + 0.02);
        group.add(screw);

        // Temple: sweeps back and slightly out, then bends down over the ear.
        const hx = anchor.x;
        const hy = anchor.y;
        const hz = anchor.z - 0.06;
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(hx, hy, hz),
            new THREE.Vector3(hx + side * 0.09, hy - 0.01, hz - 0.75),
            new THREE.Vector3(hx + side * 0.05, hy - 0.05, hz - 1.75),
            new THREE.Vector3(hx - side * 0.02, hy - 0.11, hz - 2.7),
            new THREE.Vector3(hx - side * 0.1, hy - 0.5, hz - 2.95),
            new THREE.Vector3(hx - side * 0.16, hy - 0.95, hz - 2.82),
        ]);
        const h0 = acetate ? 0.15 : 0.11;
        const h1 = acetate ? 0.075 : 0.05;
        const t0 = acetate ? 0.055 : 0.035;
        const t1 = acetate ? 0.03 : 0.022;
        const sampled = sampleCurve(curve, h0, h1, t0, t1, 48);
        group.add(new THREE.Mesh(sweep(sampled.points, sampled.radii, new THREE.Vector3(0, 1, 0), false, 14), metal));

        // Rounded temple tip.
        const tip = curve.getPointAt(1);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), metal);
        cap.scale.set(t1, h1, t1 * 1.4);
        cap.position.copy(tip);
        group.add(cap);
    }

    return group;
}

export function disposeObject(root: THREE.Object3D) {
    root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
    });
}
