// Lazy face-tracking engine. This module (and the ~1.3 MB face-api bundle it
// pulls in) is only fetched when someone taps "Try on", never on page load.
// Everything runs on the device: the camera stream is never uploaded.

export type EyeLine = { ax: number; ay: number; bx: number; by: number } | null;

type FaceApi = any;

export interface Engine {
    detect(video: HTMLVideoElement): Promise<EyeLine>;
}

export async function createEngine(): Promise<Engine> {
    const faceapi: FaceApi = await import('@vladmandic/face-api/dist/face-api.esm.js');

    await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
    await faceapi.nets.faceLandmark68TinyNet.loadFromUri('/models');

    const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.25 });

    const eyeCentre = (points: { x: number; y: number }[], from: number, to: number) => {
        let x = 0;
        let y = 0;
        for (let i = from; i < to; i += 1) {
            x += points[i].x;
            y += points[i].y;
        }
        const n = to - from;
        return { x: x / n, y: y / n };
    };

    return {
        async detect(video: HTMLVideoElement) {
            const result = await faceapi
                .detectSingleFace(video, options)
                .withFaceLandmarks(true);
            if (!result) return null;
            const points = result.landmarks.positions;
            // iBUG-68: 36-41 right eye, 42-47 left eye.
            const right = eyeCentre(points, 36, 42);
            const left = eyeCentre(points, 42, 48);
            return { ax: right.x, ay: right.y, bx: left.x, by: left.y };
        },
    };
}
