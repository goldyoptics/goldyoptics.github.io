// ============================================================
// Studio environment for reflections, built in a canvas.
// No HDRI file to download: a gradient sky, three softboxes and
// two coloured strips give metal its sheen and lenses their
// highlights, at the cost of a few kilobytes.
// ============================================================
import * as THREE from 'three';

export function createEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Sky to floor.
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#ffffff');
    sky.addColorStop(0.3, '#eef2f6');
    sky.addColorStop(0.48, '#c3ccd5');
    sky.addColorStop(0.52, '#5d666f');
    sky.addColorStop(0.72, '#2f353b');
    sky.addColorStop(1, '#15181b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 512);

    const softbox = (x: number, y: number, w: number, h: number, alpha: number) => {
        const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h) / 1.6);
        g.addColorStop(0, `rgba(255,255,255,${alpha})`);
        g.addColorStop(0.5, `rgba(255,255,255,${alpha * 0.5})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
    };
    softbox(30, 10, 260, 150, 1);
    softbox(360, 0, 200, 120, 0.85);
    softbox(690, 20, 240, 140, 0.95);
    softbox(250, 300, 220, 90, 0.3);

    // Warm and cool strips: the two reflections that sell metal.
    const strip = (x: number, w: number, color: string, alpha: number) => {
        const g = ctx.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, `rgba(${color},0)`);
        g.addColorStop(0.5, `rgba(${color},${alpha})`);
        g.addColorStop(1, `rgba(${color},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x, 120, w, 220);
    };
    strip(120, 70, '255,236,205', 0.55);
    strip(520, 60, '205,228,255', 0.5);

    const tex = new THREE.CanvasTexture(canvas);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromEquirectangular(tex).texture;
    pmrem.dispose();
    tex.dispose();
    return env;
}
