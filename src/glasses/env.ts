// ============================================================
// Studio environment for reflections, built in a canvas.
// No HDRI file to download: a soft gradient sky plus three
// softboxes gives metal its sheen and lenses their highlights.
// ============================================================
import * as THREE from 'three';

export function createEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    const sky = ctx.createLinearGradient(0, 0, 0, 256);
    sky.addColorStop(0, '#ffffff');
    sky.addColorStop(0.34, '#e8eef4');
    sky.addColorStop(0.5, '#b9c2cb');
    sky.addColorStop(0.52, '#6b747d');
    sky.addColorStop(0.7, '#3a4046');
    sky.addColorStop(1, '#191c1f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 256);

    const softbox = (x: number, y: number, w: number, h: number, alpha: number) => {
        const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, Math.max(w, h) / 1.5);
        g.addColorStop(0, `rgba(255,255,255,${alpha})`);
        g.addColorStop(0.55, `rgba(255,255,255,${alpha * 0.45})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
    };
    softbox(20, 10, 170, 110, 1);
    softbox(300, 26, 140, 90, 0.9);
    softbox(190, 150, 150, 70, 0.35);
    softbox(430, 120, 90, 60, 0.5);

    const tex = new THREE.CanvasTexture(canvas);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromEquirectangular(tex).texture;
    pmrem.dispose();
    tex.dispose();
    return env;
}
