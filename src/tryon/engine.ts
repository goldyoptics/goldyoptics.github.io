// Lazy face-tracking engine. This module (and the ~1.3 MB face-api bundle it
// pulls in) is only fetched when someone taps "Try on", never on page load.
// Everything runs on the device: the camera stream is never uploaded.

export interface FaceFit {
    /** Eye centres, image pixels. */
    eyeA: { x: number; y: number };
    eyeB: { x: number; y: number };
    /** Top of the nose bridge (between the eyes) and nose tip. */
    bridge: { x: number; y: number };
    noseTip: { x: number; y: number };
    /** Frame width on the face, image pixels (front width incl. wrap). */
    faceWidth: number;
    /** Where the frame's optical centre sits, image pixels. */
    origin: { x: number; y: number };
    /** Mean reprojection error of the pose solve, pixels. */
    poseError: number;
    /** Head pose, radians. */
    roll: number;
    yaw: number;
    pitch: number;
}

type FaceApi = any;

export interface Engine {
    detect(video: HTMLVideoElement): Promise<FaceFit | null>;
}


// ---------------------------------------------------------------------------
// Head pose: a small perspective-n-point solve on the 68 landmarks.
//
// A generic 3D face (millimetres, x to image right, y up, z toward the camera)
// is fitted to the detected landmarks with a Gauss-Newton iteration. The pose
// gives the frame a single consistent orientation and a real projection, so a
// tilted or turned head moves the frame the way it would move on a face.
// ---------------------------------------------------------------------------

const FACE_3D: { i: number; p: [number, number, number] }[] = [
    { i: 36, p: [-44, 4, 18] },  // right eye, outer corner
    { i: 39, p: [-16, 6, 26] },  // right eye, inner corner
    { i: 42, p: [16, 6, 26] },   // left eye, inner corner
    { i: 45, p: [44, 4, 18] },   // left eye, outer corner
    { i: 27, p: [0, 2, 30] },    // nose bridge
    { i: 30, p: [0, -24, 46] },  // nose tip
    { i: 48, p: [-26, -38, 20] },// mouth corner
    { i: 54, p: [26, -38, 20] }, // mouth corner
    { i: 8, p: [0, -70, 28] },   // chin
    { i: 0, p: [-62, 8, -8] },   // jaw, image left
    { i: 16, p: [62, 8, -8] },   // jaw, image right
];

type Vec3 = [number, number, number];

function rodrigues(r: Vec3): number[][] {
    const th = Math.hypot(r[0], r[1], r[2]);
    if (th < 1e-8) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const kx = r[0] / th;
    const ky = r[1] / th;
    const kz = r[2] / th;
    const c = Math.cos(th);
    const s = Math.sin(th);
    const v = 1 - c;
    return [
        [c + kx * kx * v, kx * ky * v - kz * s, kx * kz * v + ky * s],
        [ky * kx * v + kz * s, c + ky * ky * v, ky * kz * v - kx * s],
        [kz * kx * v - ky * s, kz * ky * v + kx * s, c + kz * kz * v],
    ];
}

function solveLinear(A: number[][], b: number[]): number[] | null {
    const n = b.length;
    const M = A.map((row, i) => [...row, b[i]]);
    for (let col = 0; col < n; col += 1) {
        let piv = col;
        for (let r = col + 1; r < n; r += 1) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
        if (Math.abs(M[piv][col]) < 1e-12) return null;
        [M[col], M[piv]] = [M[piv], M[col]];
        for (let r = 0; r < n; r += 1) {
            if (r === col) continue;
            const f = M[r][col] / M[col][col];
            if (!f) continue;
            for (let c = col; c <= n; c += 1) M[r][c] -= f * M[col][c];
        }
    }
    return M.map((row, i) => row[n] / row[i]);
}

interface Pose { R: number[][]; t: Vec3; error: number }

function solvePose(
    obs: { u: number; v: number }[],
    f: number,
    cx: number,
    cy: number,
    seed: { roll: number; yaw: number; pitch: number; tz: number },
): Pose {
    const p: number[] = [seed.pitch, seed.yaw, seed.roll, 0, 0, seed.tz];
    const project = (pt: Vec3, params: number[]) => {
        const R = rodrigues([params[0], params[1], params[2]]);
        const X = R[0][0] * pt[0] + R[0][1] * pt[1] + R[0][2] * pt[2] + params[3];
        const Y = R[1][0] * pt[0] + R[1][1] * pt[1] + R[1][2] * pt[2] + params[4];
        const Z = R[2][0] * pt[0] + R[2][1] * pt[1] + R[2][2] * pt[2] + params[5];
        const z = Math.max(30, Z);
        return { u: cx + (f * X) / z, v: cy - (f * Y) / z };
    };
    const residuals = (params: number[]) => {
        const out: number[] = [];
        FACE_3D.forEach((fp, k) => {
            const q = project(fp.p, params);
            out.push(q.u - obs[k].u, q.v - obs[k].v);
        });
        return out;
    };

    let lambda = 1e-2;
    let best = residuals(p).reduce((a, r) => a + r * r, 0);
    for (let iter = 0; iter < 24; iter += 1) {
        const r0 = residuals(p);
        const J: number[][] = [];
        for (let k = 0; k < p.length; k += 1) {
            const step = k < 3 ? 1e-4 : 1;
            const q = p.slice();
            q[k] += step;
            const r1 = residuals(q);
            J.push(r0.map((v, i) => (r1[i] - v) / step));
        }
        const A: number[][] = Array.from({ length: 6 }, () => new Array(6).fill(0));
        const b: number[] = new Array(6).fill(0);
        for (let a = 0; a < 6; a += 1) {
            for (let c = 0; c < 6; c += 1) {
                let sum = 0;
                for (let i = 0; i < r0.length; i += 1) sum += J[a][i] * J[c][i];
                A[a][c] = sum + (a === c ? lambda * sum : 0);
            }
            let sum = 0;
            for (let i = 0; i < r0.length; i += 1) sum -= J[a][i] * r0[i];
            b[a] = sum;
        }
        const d = solveLinear(A, b);
        if (!d) break;
        const next = p.map((v, i) => v + d[i]);
        const err = residuals(next).reduce((a, r) => a + r * r, 0);
        if (err < best) {
            best = err;
            for (let i = 0; i < 6; i += 1) p[i] = next[i];
            lambda = Math.max(1e-6, lambda * 0.5);
        } else {
            lambda *= 4;
            if (lambda > 1e6) break;
        }
    }
    const R = rodrigues([p[0], p[1], p[2]]);
    const err = Math.sqrt(best / (FACE_3D.length * 2));
    return { R, t: [p[3], p[4], p[5]], error: err };
}

/** Project a face-space point through a pose. */
function projectPoint(pt: Vec3, R: number[][], t: Vec3, f: number, cx: number, cy: number) {
    const X = R[0][0] * pt[0] + R[0][1] * pt[1] + R[0][2] * pt[2] + t[0];
    const Y = R[1][0] * pt[0] + R[1][1] * pt[1] + R[1][2] * pt[2] + t[1];
    const Z = Math.max(30, R[2][0] * pt[0] + R[2][1] * pt[1] + R[2][2] * pt[2] + t[2]);
    return { x: cx + (f * X) / Z, y: cy - (f * Y) / Z };
}

export async function createEngine(): Promise<Engine> {
    const faceapi: FaceApi = await import('@vladmandic/face-api/dist/face-api.esm.js');

    await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
    await faceapi.nets.faceLandmark68TinyNet.loadFromUri('/models');

    const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.25 });

    const centre = (points: { x: number; y: number }[], from: number, to: number) => {
        let x = 0;
        let y = 0;
        for (let i = from; i < to; i += 1) {
            x += points[i].x;
            y += points[i].y;
        }
        const n = to - from;
        return { x: x / n, y: y / n };
    };
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

    return {
        async detect(video: HTMLVideoElement) {
            const result = await faceapi
                .detectSingleFace(video, options)
                .withFaceLandmarks(true);
            if (!result) return null;
            const p = result.landmarks.positions;
            // iBUG-68: 36-41 right eye, 42-47 left eye, 27 nose bridge, 30 nose tip,
            // 0 and 16 the jaw edges, 8 the chin.
            const eyeA = centre(p, 36, 42);
            const eyeB = centre(p, 42, 48);
            const bridge = p[27];
            const noseTip = p[30];
            const jawA = p[0];
            const jawB = p[16];

            const eyeMidX = (eyeA.x + eyeB.x) / 2;
            const eyeMidY = (eyeA.y + eyeB.y) / 2;
            const eyeDist = Math.hypot(eyeB.x - eyeA.x, eyeB.y - eyeA.y) || 1;
            // Temple width tracks the jaw width and the eye spacing; the larger
            // of the two keeps the frame from shrinking on a turned head.
            const jawWidth = Math.hypot(jawB.x - jawA.x, jawB.y - jawA.y);
            const roll = Math.atan2(eyeB.y - eyeA.y, eyeB.x - eyeA.x);
            const yaw = clamp(((noseTip.x - eyeMidX) / (eyeDist || 1)) * 1.15, -0.85, 0.85);
            const noseRatio = (noseTip.y - eyeMidY) / (eyeDist || 1);
            const pitch = clamp((noseRatio - 0.62) * 1.2, -0.5, 0.5);

            const faceWidth2D = (eyeDist * 2.4) / Math.max(0.78, Math.pow(Math.cos(yaw), 0.6));

            // Head pose from the landmarks. The camera's focal length is unknown;
            // a typical phone front camera is about 60 degrees wide.
            const W = video.videoWidth || 640;
            const H = video.videoHeight || 480;
            const f = 0.92 * W;
            const tz0 = (f * 88) / eyeDist; // 88 mm between the pupils
            const pose = solvePose(
                FACE_3D.map((fp) => ({ u: p[fp.i].x, v: p[fp.i].y })),
                f, W / 2, H / 2,
                { roll, yaw, pitch, tz: tz0 },
            );
            const usable = pose.error < 12 && Number.isFinite(pose.error);
            if (usable) {
                // Euler from R = Rz(roll) Ry(yaw) Rx(pitch).
                const R = pose.R;
                const poseRoll = Math.atan2(R[1][0], R[0][0]);
                const poseYaw = Math.asin(Math.max(-1, Math.min(1, -R[2][0])));
                const posePitch = Math.atan2(R[2][1], R[2][2]);
                // The frame's optical centre sits between the eyes, on the nose bridge.
                const origin = projectPoint([0, 4, 26], R, pose.t, f, W / 2, H / 2);
                const left = projectPoint([-68, 4, 26], R, pose.t, f, W / 2, H / 2);
                const right = projectPoint([68, 4, 26], R, pose.t, f, W / 2, H / 2);
                const frameWidth = Math.hypot(right.x - left.x, right.y - left.y) || faceWidth2D;
                return {
                    eyeA, eyeB,
                    bridge: { x: bridge.x, y: bridge.y },
                    noseTip: { x: noseTip.x, y: noseTip.y },
                    faceWidth: frameWidth,
                    origin,
                    poseError: pose.error,
                    roll: poseRoll,
                    yaw: poseYaw,
                    pitch: posePitch,
                };
            }

            return {
                eyeA, eyeB,
                bridge: { x: bridge.x, y: bridge.y },
                noseTip: { x: noseTip.x, y: noseTip.y },
                faceWidth: faceWidth2D,
                origin: { x: eyeMidX, y: eyeMidY + faceWidth2D * 0.03 },
                poseError: pose.error,
                roll, yaw, pitch,
            };
        },
    };
}
