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

function lensMaterial(look: GlassesLook, soft = false): THREE.MeshPhysicalMaterial {
    return new THREE.MeshPhysicalMaterial({
        map: gradientTexture(),
        color: new THREE.Color(look.lensColor || '#23372c'),
        metalness: look.mirror ? 0.92 : 0.0,
        roughness: look.mirror ? 0.06 : 0.03,
        transparent: true,
        opacity: look.mirror ? 0.78 : 0.62,
        envMapIntensity: soft ? 0.85 : 2.4,
        clearcoat: soft ? 0.35 : 1,
        clearcoatRoughness: 0.03,
        side: THREE.DoubleSide,
        depthWrite: false,
    });
}



/** How strongly the front wraps around the face (smaller radius = more wrap). */
function wrapRadius(shape: GlassesShape): number {
    if (shape === 'sport') return 4.3;
    if (shape === 'aviator') return 4.8;
    if (shape === 'cat-eye') return 5.0;
    return 5.2;
}

/** Point on a superellipse: a rounded rectangle section, flat sides. */
function section(a: number, rx: number, ry: number, e = 3.2): [number, number] {
    const c = Math.cos(a);
    const s = Math.sin(a);
    const k = 2 / e;
    return [Math.sign(c) * Math.pow(Math.abs(c), k) * rx, Math.sign(s) * Math.pow(Math.abs(s), k) * ry];
}

/**
 * Sweep a rounded-rectangle section along a path, tapering from (x0, y0) to
 * (x1, y1). Used for the temple arms: tall and thin at the hinge, thinner and
 * narrower at the ear.
 */
function sweepArm(
    points: THREE.Vector3[],
    sizes: { x: number; y: number }[],
    radial = 16,
): THREE.BufferGeometry {
    const count = points.length;
    const positions: number[] = [];
    const indices: number[] = [];
    const T = new THREE.Vector3();
    const N = new THREE.Vector3();
    const B = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < count; i += 1) {
        const prev = points[Math.max(0, i - 1)];
        const next = points[Math.min(count - 1, i + 1)];
        T.copy(next).sub(prev);
        if (T.lengthSq() < 1e-9) T.set(0, 0, -1);
        T.normalize();
        N.copy(up).addScaledVector(T, -up.dot(T));
        if (N.lengthSq() < 1e-6) N.set(1, 0, 0).addScaledVector(T, -T.x);
        N.normalize();
        B.crossVectors(T, N).normalize();
        const p = points[i];
        for (let j = 0; j <= radial; j += 1) {
            const uv = section((j / radial) * Math.PI * 2, sizes[i].x, sizes[i].y);
            positions.push(p.x + B.x * uv[0] + N.x * uv[1], p.y + B.y * uv[0] + N.y * uv[1], p.z + B.z * uv[0] + N.z * uv[1]);
        }
    }
    for (let i = 0; i < count - 1; i += 1) {
        const i0 = i * (radial + 1);
        const i1 = (i + 1) * (radial + 1);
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

/** Bend a flat front geometry around a vertical cylinder centred behind it. */
function wrapGeometry(geo: THREE.BufferGeometry, side: number, R: number) {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i += 1) {
        const x = side * LENS_X + pos.getX(i);
        const th = x / R;
        pos.setX(i, R * Math.sin(th));
        pos.setZ(i, pos.getZ(i) - R * (1 - Math.cos(th)));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
}

/** Build one complete pair of glasses. Caller owns disposal. */
export function buildGlasses(look: GlassesLook, opts: { temples?: boolean; softLights?: boolean } = {}): THREE.Group {
    const withTemples = opts.temples !== false;
    const group = new THREE.Group();
    const metal = frameMaterial(look);
    const lensMat = lensMaterial(look, opts.softLights === true);
    const padMat = new THREE.MeshPhysicalMaterial({ color: '#e9e6df', roughness: 0.65, metalness: 0, clearcoat: 0.2 });
    const acetate = look.finish === 'acetate';
    const rimT = acetate ? 0.2 : 0.075;
    const depth = acetate ? 0.3 : 0.16;
    const spec = SHAPES[look.shape];
    const R = wrapRadius(look.shape);
    const innerScale = 1 - rimT;

    for (const side of [1, -1] as const) {
        if (look.shape !== 'rimless') {
            const rimShape = shapeFrom(outline(look.shape, 1, 96));
            rimShape.holes.push(new THREE.Path(outline(look.shape, innerScale, 96).slice().reverse()));
            const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
                depth,
                bevelEnabled: true,
                bevelSize: acetate ? 0.055 : 0.03,
                bevelThickness: acetate ? 0.055 : 0.03,
                bevelSegments: 5,
                curveSegments: 24,
            });
            rimGeo.translate(0, 0, -depth / 2);
            group.add(new THREE.Mesh(wrapGeometry(rimGeo, side, R), metal));
        }

        // Lens: domed, then bent with the front so highlights curve like glass.
        const lensGeo = new THREE.ShapeGeometry(shapeFrom(outline(look.shape, innerScale * 0.99, 96)), 30);
        const pos = lensGeo.attributes.position as THREE.BufferAttribute;
        const dome = acetate ? 0.1 : 0.13;
        for (let i = 0; i < pos.count; i += 1) {
            const x = pos.getX(i);
            const y = pos.getY(i);
            const r2 = Math.min(1, (x / (spec.a * innerScale)) ** 2 + (y / (spec.b * innerScale)) ** 2);
            pos.setZ(i, dome * (1 - r2 * 0.8));
        }
        pos.needsUpdate = true;
        group.add(new THREE.Mesh(wrapGeometry(lensGeo, side, R), lensMat));

        // Nose pad on its arm, tucked behind the lens at the inner lower corner.
        const padGlobal = side * (LENS_X - LENS_A + 0.22);
        const th = padGlobal / R;
        const padX = R * Math.sin(th);
        const padZ = -R * (1 - Math.cos(th));
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), padMat);
        pad.scale.set(0.6, 1.15, 0.5);
        pad.position.set(padX, -0.42, padZ - 0.2);
        group.add(pad);
        const armTop = new THREE.Vector3(padX, -0.14, padZ + 0.02);
        const padArm = new THREE.Mesh(
            new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3([
                    armTop,
                    new THREE.Vector3(padX * 0.94, -0.3, padZ - 0.1),
                    new THREE.Vector3(pad.position.x, -0.4, pad.position.z + 0.03),
                ]),
                14, 0.017, 8, false,
            ),
            metal,
        );
        group.add(padArm);
    }

    // Bridge: a smooth arched bar that follows the front's curvature.
    const bridgeLocal: THREE.Vector3[] = [];
    const bridgeSteps = 18;
    for (let i = 0; i <= bridgeSteps; i += 1) {
        const t = (i / bridgeSteps) * 2 - 1;
        const x = t * (LENS_GAP + 0.08);
        const y = 0.4 + 0.18 * (1 - Math.pow(Math.abs(t), 1.5));
        const th = x / R;
        bridgeLocal.push(new THREE.Vector3(R * Math.sin(th), y, -R * (1 - Math.cos(th)) + 0.01));
    }
    const bridgeCurve = new THREE.CatmullRomCurve3(bridgeLocal);
    group.add(new THREE.Mesh(
        new THREE.TubeGeometry(bridgeCurve, 28, acetate ? 0.075 : 0.05, 12, false),
        metal,
    ));

    // Hinges and temples.
    const hingeX = LENS_X + spec.a * 0.94;
    for (const side of [1, -1] as const) {
        const th = (side * hingeX) / R;
        const anchor = new THREE.Vector3(R * Math.sin(th), 0.14, -R * (1 - Math.cos(th)));

        if (!withTemples) {
            const stub = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, depth * 0.8), metal);
            stub.position.set(anchor.x, anchor.y, anchor.z - 0.03);
            stub.rotation.y = th;
            group.add(stub);
            continue;
        }

        // Hinge block flush with the rim's outer edge, plus its barrel and screw.
        const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, depth * 0.85), metal);
        hinge.position.set(anchor.x, anchor.y, anchor.z - 0.01);
        hinge.rotation.y = th;
        group.add(hinge);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 16), metal);
        barrel.position.set(anchor.x, anchor.y, anchor.z - 0.08);
        group.add(barrel);
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10), metal);
        screw.rotation.x = Math.PI / 2;
        screw.rotation.y = th;
        screw.position.set(anchor.x, anchor.y + 0.01, anchor.z + 0.01);
        group.add(screw);

        // Temple: out and back from the hinge, then a bend down over the ear.
        const hx = anchor.x;
        const hy = anchor.y;
        const hz = anchor.z - 0.1;
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(hx, hy, hz),
            new THREE.Vector3(hx + side * 0.07, hy - 0.03, hz - 0.7),
            new THREE.Vector3(hx + side * 0.06, hy - 0.08, hz - 1.6),
            new THREE.Vector3(hx, hy - 0.16, hz - 2.3),
            new THREE.Vector3(hx - side * 0.05, hy - 0.34, hz - 2.72),
            new THREE.Vector3(hx - side * 0.09, hy - 0.62, hz - 2.86),
        ]);
        const segs = 44;
        const pts: THREE.Vector3[] = [];
        const sizes: { x: number; y: number }[] = [];
        const x0 = acetate ? 0.055 : 0.035;
        const x1 = acetate ? 0.028 : 0.02;
        const y0 = acetate ? 0.15 : 0.105;
        const y1 = acetate ? 0.07 : 0.05;
        for (let i = 0; i <= segs; i += 1) {
            const t = i / segs;
            pts.push(curve.getPointAt(t));
            const k = Math.pow(t, 0.8);
            sizes.push({ x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k });
        }
        group.add(new THREE.Mesh(sweepArm(pts, sizes), metal));

        // Rounded tip.
        const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), metal);
        cap.scale.set(x1, y1, x1 * 1.6);
        cap.position.copy(pts[pts.length - 1]);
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
