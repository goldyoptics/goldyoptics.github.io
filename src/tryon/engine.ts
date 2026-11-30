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
    /** Face width at the temples, image pixels. */
    faceWidth: number;
    /** Head pose, radians. */
    roll: number;
    yaw: number;
    pitch: number;
}

type FaceApi = any;

export interface Engine {
    detect(video: HTMLVideoElement): Promise<FaceFit | null>;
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
            const boxWidth = result.detection?.box?.width ?? 0;
            // Temple width tracks the jaw width and the eye spacing; the larger
            // of the two keeps the frame from shrinking on a turned head.
            const jawWidth = Math.hypot(jawB.x - jawA.x, jawB.y - jawA.y);
            const roll = Math.atan2(eyeB.y - eyeA.y, eyeB.x - eyeA.x);
            const yaw = clamp(((noseTip.x - eyeMidX) / (eyeDist || 1)) * 1.15, -0.85, 0.85);
            const noseRatio = (noseTip.y - eyeMidY) / (eyeDist || 1);
            const pitch = clamp((noseRatio - 0.62) * 1.2, -0.5, 0.5);

            // A frame front is about 2.3 interpupillary distances wide. The face
            // box and the jaw keep it from shrinking as the head turns, and the
            // cosine term undoes the foreshortening of a turned head.
            const faceWidth = (Math.max(boxWidth, jawWidth * 1.16, eyeDist * 2.3) / Math.max(0.72, Math.cos(yaw))) * 1.02;

            return { eyeA, eyeB, bridge: { x: bridge.x, y: bridge.y }, noseTip: { x: noseTip.x, y: noseTip.y }, faceWidth, roll, yaw, pitch };
        },
    };
}
