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

/** A tube whose radius tapers from r0 at the start to r1 at the end. */
function taperedTube(curve: THREE.Curve<THREE.Vector3>, r0: number, r1: number, segments = 48, radial = 12): THREE.BufferGeometry {
    const frames = curve.computeFrenetFrames(segments, false);
    const positions: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];
    const point = new THREE.Vector3();
    for (let i = 0; i <= segments; i += 1) {
        const t = i / segments;
        curve.getPointAt(t, point);
        const radius = r0 + (r1 - r0) * t;
        const N = frames.normals[i];
        const B = frames.binormals[i];
        for (let j = 0; j <= radial; j += 1) {
            const v = (j / radial) * Math.PI * 2;
            const sin = Math.sin(v);
            const cos = -Math.cos(v);
            const nx = cos * N.x + sin * B.x;
            const ny = cos * N.y + sin * B.y;
            const nz = cos * N.z + sin * B.z;
            positions.push(point.x + radius * nx, point.y + radius * ny, point.z + radius * nz);
            normals.push(nx, ny, nz);
        }
    }
    for (let i = 0; i < segments; i += 1) {
        for (let j = 0; j < radial; j += 1) {
            const a = i * (radial + 1) + j;
            const b = a + radial + 1;
            indices.push(a, b, a + 1, b, b + 1, a + 1);
        }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    return geo;
}

/** Build one complete pair of glasses. Caller owns disposal. */
export function buildGlasses(look: GlassesLook, opts: { temples?: boolean } = {}): THREE.Group {
    const withTemples = opts.temples !== false;
    const group = new THREE.Group();
    const metal = frameMaterial(look);
    const lensMat = lensMaterial(look);
    const padMat = new THREE.MeshPhysicalMaterial({ color: '#e9e6df', roughness: 0.65, metalness: 0, clearcoat: 0.2 });
    const acetate = look.finish === 'acetate';
    const rimThickness = acetate ? 0.17 : 0.07;
    const depth = acetate ? 0.26 : 0.16;

    const outer = outline(look.shape, 1);
    const innerScale = 1 - rimThickness;
    const inner = outline(look.shape, innerScale);

    for (const side of [1, -1] as const) {
        const lensGroup = new THREE.Group();
        lensGroup.position.x = side * LENS_X;

        if (look.shape !== 'rimless') {
            const rimShape = shapeFrom(outer);
            rimShape.holes.push(new THREE.Path(inner.slice().reverse()));
            const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
                depth, bevelEnabled: true, bevelSize: acetate ? 0.05 : 0.028,
                bevelThickness: acetate ? 0.05 : 0.028, bevelSegments: 5,
            });
            rimGeo.translate(0, 0, -depth / 2);
            lensGroup.add(new THREE.Mesh(rimGeo, metal));
        }

        // Lens with a slight dome so highlights curve like real glass.
        const lensGeo = new THREE.ShapeGeometry(shapeFrom(outline(look.shape, innerScale * 0.995)));
        const pos = lensGeo.attributes.position as THREE.BufferAttribute;
        const dome = acetate ? 0.09 : 0.12;
        for (let i = 0; i < pos.count; i += 1) {
            const x = pos.getX(i) / (SHAPES[look.shape].a * innerScale);
            const y = pos.getY(i) / (SHAPES[look.shape].b * innerScale);
            const r2 = Math.min(1, x * x + y * y);
            pos.setZ(i, dome * (1 - r2));
        }
        pos.needsUpdate = true;
        lensGeo.computeVertexNormals();
        lensGroup.add(new THREE.Mesh(lensGeo, lensMat));

        // Nose pad + arm, on the inner lower corner of the rim.
        const pad = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), padMat);
        pad.scale.set(0.65, 1.15, 0.5);
        pad.position.set(side * -(LENS_A - 0.2), -0.42, 0.12);
        lensGroup.add(pad);
        const padArm = new THREE.Mesh(
            new THREE.TubeGeometry(
                new THREE.CatmullRomCurve3([
                    new THREE.Vector3(side * -(LENS_A - 0.32), -0.18, 0.02),
                    new THREE.Vector3(side * -(LENS_A - 0.26), -0.34, 0.07),
                    new THREE.Vector3(side * -(LENS_A - 0.2), -0.42, 0.11),
                ]),
                12, 0.018, 8, false,
            ),
            metal,
        );
        lensGroup.add(padArm);

        group.add(lensGroup);
    }

    // Bridge.
    const bridgeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-(LENS_GAP + 0.06), 0.4, 0.02),
        new THREE.Vector3(0, 0.56, 0.07),
        new THREE.Vector3(LENS_GAP + 0.06, 0.4, 0.02),
    ]);
    group.add(new THREE.Mesh(
        new THREE.TubeGeometry(bridgeCurve, 24, acetate ? 0.07 : 0.05, 10, false),
        metal,
    ));

    // Hinges and temples.
    const hingeX = LENS_X + SHAPES[look.shape].a * 1.0 + 0.02;
    const templeRadius = acetate ? 0.075 : 0.045;
    for (const side of [1, -1] as const) {
        if (!withTemples) {
            // Camera try-on: only the front is drawn, the arms sit behind the head.
            const stub = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, depth * 0.8), metal);
            stub.position.set(side * (hingeX - 0.02), 0.16, 0);
            group.add(stub);
            continue;
        }
        const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, depth * 0.9), metal);
        hinge.position.set(side * hingeX, 0.16, 0);
        group.add(hinge);

        // Hinge: a barrel and its screw, so the arm reads as jointed.
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 14), metal);
        barrel.position.set(side * (hingeX + 0.02), 0.16, -0.03);
        group.add(barrel);
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 10), metal);
        screw.rotation.x = Math.PI / 2;
        screw.position.set(side * (hingeX + 0.02), 0.16, 0.05);
        group.add(screw);

        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * (hingeX + 0.02), 0.16, -0.06),
            new THREE.Vector3(side * (hingeX + 0.05), 0.14, -1.1),
            new THREE.Vector3(side * (hingeX - 0.02), 0.06, -2.55),
            new THREE.Vector3(side * (hingeX - 0.1), -0.52, -2.98),
        ]);
        group.add(new THREE.Mesh(taperedTube(curve, templeRadius * 1.15, templeRadius * 0.8), metal));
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
