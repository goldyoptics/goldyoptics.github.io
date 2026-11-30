// ============================================================
// Floating product viewer: the frame hangs in the air, drag to
// turn it to any angle, pinch or scroll to zoom, gentle idle float.
// Loaded only when a product sheet opens (lazy chunk).
// ============================================================
import * as THREE from 'three';
import { buildGlasses, disposeObject, FRONT_WIDTH, type GlassesLook } from './model';
import { createEnvironment } from './env';

export interface ViewerHandle {
    reset(): void;
    dispose(): void;
}

export function mountViewer(container: HTMLElement, look: GlassesLook, opts: { glb?: string } = {}): ViewerHandle {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const canvas = renderer.domElement;
    canvas.className = 'seab-viewer-canvas';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.environment = createEnvironment(renderer);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0.35, 8.2);
    camera.lookAt(0, 0, 0);

    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(2, 3, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 0.8);
    rim.position.set(-3, -1, -3);
    scene.add(rim);
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));

    const model = new THREE.Group();
    scene.add(model);
    let loaded: THREE.Object3D | null = null;
    if (opts.glb) {
        // A real frame: the owner's own .glb replaces the procedural model.
        import('three/examples/jsm/loaders/GLTFLoader.js').then(({ GLTFLoader }) => {
            new GLTFLoader().load(opts.glb!, (gltf) => {
                if (disposed) return;
                const obj = gltf.scene;
                const box = new THREE.Box3().setFromObject(obj);
                const size = new THREE.Vector3();
                box.getSize(size);
                const scale = FRONT_WIDTH / (size.x || 1);
                obj.scale.setScalar(scale);
                box.setFromObject(obj);
                const centre = new THREE.Vector3();
                box.getCenter(centre);
                obj.position.sub(centre);
                loaded = obj;
                model.add(obj);
            });
        }).catch(() => { /* fall back to the procedural frame */ });
    } else {
        model.add(buildGlasses(look));
    }

    let rotX = 0.06;
    let rotY = -0.22;
    let zoom = 8.2;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastMove = 0;
    let disposed = false;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinchStart = 0;
    let pinchZoom = 0;

    const resize = () => {
        const w = container.clientWidth || 1;
        const h = container.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const onDown = (e: PointerEvent) => {
        try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 1) {
            dragging = true;
            lastX = e.clientX;
            lastY = e.clientY;
        } else if (pointers.size === 2) {
            dragging = false;
            const [a, b] = [...pointers.values()];
            pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
            pinchZoom = zoom;
        }
        lastMove = performance.now();
    };

    const onMove = (e: PointerEvent) => {
        if (!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size >= 2) {
            const [a, b] = [...pointers.values()];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (pinchStart > 0) zoom = THREE.MathUtils.clamp((pinchZoom * pinchStart) / dist, 5.2, 12);
            return;
        }
        if (!dragging) return;
        rotY += (e.clientX - lastX) * 0.009;
        rotX = THREE.MathUtils.clamp(rotX + (e.clientY - lastY) * 0.007, -0.75, 0.75);
        lastX = e.clientX;
        lastY = e.clientY;
        lastMove = performance.now();
    };

    const onUp = (e: PointerEvent) => {
        pointers.delete(e.pointerId);
        if (pointers.size < 2) pinchStart = 0;
        if (pointers.size === 0) dragging = false;
        lastMove = performance.now();
    };

    const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        zoom = THREE.MathUtils.clamp(zoom * (1 + e.deltaY * 0.0012), 5.2, 12);
        lastMove = performance.now();
    };

    const reset = () => {
        rotX = 0.06;
        rotY = -0.22;
        zoom = 8.2;
    };
    const onDouble = () => reset();

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('dblclick', onDouble);

    let visible = true;
    const io = new IntersectionObserver((entries) => {
        visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(container);

    const clock = new THREE.Clock();
    let raf = 0;
    const frame = () => {
        if (disposed) return;
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime();
        const idle = performance.now() - lastMove > 2600 && !dragging && pointers.size === 0;
        if (idle) rotY += 0.0026;

        model.rotation.y = rotY + Math.sin(t * 0.5) * 0.035;
        model.rotation.x = rotX + Math.sin(t * 0.37) * 0.022;
        model.rotation.z = Math.sin(t * 0.29) * 0.014;
        model.position.y = Math.sin(t * 0.85) * 0.055;

        camera.position.z += (zoom - camera.position.z) * 0.12;
        renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(frame);

    return {
        reset,
        dispose() {
            disposed = true;
            cancelAnimationFrame(raf);
            ro.disconnect();
            io.disconnect();
            canvas.removeEventListener('pointerdown', onDown);
            canvas.removeEventListener('pointermove', onMove);
            canvas.removeEventListener('pointerup', onUp);
            canvas.removeEventListener('pointercancel', onUp);
            canvas.removeEventListener('wheel', onWheel);
            canvas.removeEventListener('dblclick', onDouble);
            disposeObject(model);
            if (loaded) disposeObject(loaded);
            scene.environment?.dispose();
            renderer.dispose();
            canvas.remove();
        },
    };
}
