import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { STRINGS, type Lang } from './i18n';
import type { Product } from './lib/store';
import { buildGlasses, disposeObject, FRONT_WIDTH } from './glasses/model';
import { createEnvironment } from './glasses/env';

type Status = 'starting' | 'ready' | 'denied' | 'error';

const FOV = 38;

/**
 * Camera try-on: live video with the 3D frame sitting on the face.
 * The frame is scaled to the measured face width, follows head tilt and
 * turn, and keeps the product's own frame colour and lens tint.
 * Face tracking and the camera feed stay on the device; nothing is uploaded.
 */
export default function TryOn({ product, lang, onClose }: { product: Product; lang: Lang; onClose: () => void }) {
    const t = (key: string) => (STRINGS[key] ? STRINGS[key][lang] : key);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const glRef = useRef<HTMLCanvasElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const [status, setStatus] = useState<Status>('starting');
    const [facing, setFacing] = useState<'user' | 'environment'>('user');
    const [noFace, setNoFace] = useState(false);
    const fit = useRef({ cx: 0, cy: 0, w: 0, roll: 0, yaw: 0, pitch: 0, bridgeY: 0, has: false });
    // The customer can nudge the fit to their own face; the shop's phones vary
    // a lot, so this is kept between visits.
    const [adjust, setAdjust] = useState<{ dy: number; ds: number }>(() => {
        try {
            const raw = localStorage.getItem('goldy-tryon-adjust');
            if (raw) {
                const v = JSON.parse(raw);
                if (typeof v?.dy === 'number' && typeof v?.ds === 'number') return { dy: v.dy, ds: v.ds };
            }
        } catch { /* private mode */ }
        return { dy: 0, ds: 1 };
    });
    const adjustRef = useRef(adjust);
    adjustRef.current = adjust;
    const bump = (key: 'dy' | 'ds', by: number) => {
        setAdjust((a) => {
            const next = { ...a, [key]: Math.round((a[key] + by) * 100) / 100 };
            next.dy = Math.max(-1.5, Math.min(1.5, next.dy));
            next.ds = Math.max(0.75, Math.min(1.35, next.ds));
            try { localStorage.setItem('goldy-tryon-adjust', JSON.stringify(next)); } catch { /* private mode */ }
            return next;
        });
    };
    const raw = useRef<{ ax: number; ay: number; bx: number; by: number; bridge: { x: number; y: number } } | null>(null);

    useEffect(() => {
        let cancelled = false;
        let raf = 0;
        let timer: number | undefined;
        let busy = false;
        let lastNoFace = false;
        let stream: MediaStream | null = null;
        let renderer: THREE.WebGLRenderer | null = null;
        let scene: THREE.Scene | null = null;
        let model: THREE.Group | null = null;
        let camera: THREE.OrthographicCamera | null = null;
        fit.current.has = false;

        const stop = () => {
            cancelled = true;
            if (timer) window.clearInterval(timer);
            cancelAnimationFrame(raf);
            stream?.getTracks().forEach((track) => track.stop());
            if (model) disposeObject(model);
            scene?.environment?.dispose();
            renderer?.dispose();
        };

        (async () => {
            try {
                if (!navigator.mediaDevices?.getUserMedia) {
                    setStatus('error');
                    return;
                }

                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
                    audio: false,
                });
                if (cancelled) {
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }
                const video = videoRef.current!;
                video.srcObject = stream;
                await video.play().catch(() => undefined);
                const dpr = Math.min(window.devicePixelRatio || 1, 2);
                let cssW = 0;
                let cssH = 0;
                const sizeCanvas = () => {
                    const canvas = canvasRef.current;
                    const stageEl = stageRef.current;
                    if (!canvas || !stageEl) return;
                    cssW = stageEl.clientWidth || 1;
                    cssH = stageEl.clientHeight || 1;
                    canvas.width = Math.round(cssW * dpr);
                    canvas.height = Math.round(cssH * dpr);
                };
                sizeCanvas();

                // ---- 3D overlay --------------------------------------------
                const stage = stageRef.current!;
                const gl = glRef.current!;
                renderer = new THREE.WebGLRenderer({ canvas: gl, alpha: true, antialias: true, powerPreference: 'high-performance' });
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
                renderer.outputColorSpace = THREE.SRGBColorSpace;
                renderer.toneMapping = THREE.ACESFilmicToneMapping;
                renderer.toneMappingExposure = 1.05;
                scene = new THREE.Scene();
                scene.environment = createEnvironment(renderer);
                const key = new THREE.DirectionalLight(0xffffff, 1.7);
                key.position.set(1.5, 2.5, 3);
                scene.add(key);
                const fill = new THREE.DirectionalLight(0xffffff, 0.7);
                fill.position.set(-2, -1, 2);
                scene.add(fill);
                // Mild perspective: the frame is a real object in front of the face,
                // so it foreshortens when the head turns instead of staying flat.
                camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 2000);
                model = buildGlasses(product.look, { softLights: true, temples: false });
                scene.add(model);

                // An invisible head volume: it writes depth only, so the temple
                // arms disappear behind the face instead of drawing over it.
                const head = new THREE.Mesh(
                    new THREE.SphereGeometry(1, 24, 18),
                    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true }),
                );
                head.scale.set(2.35, 3.0, 2.0);
                head.position.set(0, -0.2, -1.5);
                model.add(head);

                const resize = () => {
                    sizeCanvas();
                    if (!renderer || !camera) return;
                    const w = stage.clientWidth || 1;
                    const h = stage.clientHeight || 1;
                    renderer.setSize(w, h, false);
                    camera.aspect = w / h;
                    camera.updateProjectionMatrix();
                };
                resize();
                const ro = new ResizeObserver(resize);
                ro.observe(stage);
                setStatus('ready');

                // ---- face tracking -----------------------------------------
                const { createEngine } = await import('./tryon/engine');
                const engine = await createEngine();
                if (cancelled) return;

                const tick = async () => {
                    if (busy || cancelled) return;
                    busy = true;
                    try {
                        const face = await engine.detect(video);
                        if (face) {
                            raw.current = { ax: face.eyeA.x, ay: face.eyeA.y, bx: face.eyeB.x, by: face.eyeB.y, bridge: face.bridge };
                            const f = fit.current;
                            const k = f.has ? 0.35 : 1;
                            const lerp = (from: number, to: number) => from + (to - from) * k;
                            f.cx = lerp(f.cx, face.origin.x);
                            f.cy = lerp(f.cy, face.origin.y);
                            f.w = lerp(f.w, face.faceWidth);
                            let dRoll = face.roll - f.roll;
                            while (dRoll > Math.PI) dRoll -= Math.PI * 2;
                            while (dRoll < -Math.PI) dRoll += Math.PI * 2;
                            f.roll += dRoll * k;
                            f.yaw = lerp(f.yaw, face.yaw);
                            f.pitch = lerp(f.pitch, face.pitch);
                            f.bridgeY = lerp(f.bridgeY, face.bridge.y);
                            f.has = true;
                            if (lastNoFace) {
                                lastNoFace = false;
                                setNoFace(false);
                            }
                        } else if (!lastNoFace) {
                            lastNoFace = true;
                            setNoFace(true);
                        }
                    } catch {
                        /* one bad frame is not fatal */
                    }
                    busy = false;
                };
                timer = window.setInterval(tick, 90);

                // ---- draw --------------------------------------------------
                const draw = () => {
                    raf = requestAnimationFrame(draw);
                    if (cancelled) return;
                    const canvas = canvasRef.current;
                    const video2 = videoRef.current;
                    if (!canvas || !video2 || !cssW || !cssH) return;
                    const ctx = canvas.getContext('2d');
                    const vw = video2.videoWidth || cssW;
                    const vh = video2.videoHeight || cssH;
                    // The camera fills the stage like object-fit: cover; work out the
                    // same mapping here so the frame lands exactly on the face.
                    const cover = Math.max(cssW / vw, cssH / vh);
                    const dx = (cssW - vw * cover) / 2;
                    const dy = (cssH - vh * cover) / 2;

                    if (ctx) {
                        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                        ctx.save();
                        ctx.translate(cssW, 0);
                        ctx.scale(-1, 1);
                        ctx.drawImage(video2, dx, dy, vw * cover, vh * cover);
                        ctx.restore();
                    }

                    const f = fit.current;
                    if (renderer && scene && camera && model) {
                        if (f.has) {
                            // Mirrored selfie view: video x maps to the other side.
                            const px = dx + (vw - f.cx) * cover;
                            const s2pre = (f.w * cover) / FRONT_WIDTH || 1;
                            // Rest on the nose bridge, but never above the eye line.
                            // Lens centres just below the pupils: the brow line of the
                            // frame lands on the eyebrows, the bridge on the nose.
                            const adj = adjustRef.current;
                            // ±68 mm over-reads the front by about a tenth and sits a
                            // touch low, so the default fit is pulled in and lifted.
                            const py = dy + f.cy * cover - f.w * cover * 0.05 + adj.dy * s2pre;
                            const faceW = f.w * cover * adj.ds * 0.90;
                            const s2 = faceW / FRONT_WIDTH || 1;
                            model.visible = true;
                            model.scale.setScalar(1);
                            model.position.set((px - cssW / 2) / s2, (cssH / 2 - py) / s2, 0);
                            // Level with the eye line, turned and pitched with the head.
                            // Mirrored selfie view: roll and yaw flip with the mirror.
                            model.rotation.set(f.pitch, -f.yaw, -f.roll, 'ZYX');
                            const dist = (cssH / 2) / (Math.tan((FOV * Math.PI) / 360) * s2);
                            camera.position.set(0, 0, dist);
                            camera.lookAt(0, 0, 0);
                        } else {
                            model.visible = false;
                        }
                        renderer.render(scene, camera);
                    }
                };
                raf = requestAnimationFrame(draw);
            } catch (err) {
                if (cancelled) return;
                const name = (err as { name?: string } | null)?.name;
                const blocked = name === 'NotAllowedError' || name === 'SecurityError' || name === 'NotReadableError';
                setStatus(blocked ? 'denied' : 'error');
            }
        })();

        return stop;
    }, [facing, product.look.shape, product.look.frameColor, product.look.lensColor, product.look.finish, product.look.mirror]);

    return (
        <div className="seab-tryon" role="dialog" aria-modal="true" aria-label={t('tryOn')}>
            <div className="seab-tryon-stage" ref={stageRef}>
                <video ref={videoRef} className="seab-tryon-video" playsInline muted />
                <canvas ref={canvasRef} className="seab-tryon-canvas" />
                <canvas ref={glRef} className="seab-tryon-gl" />
                {status === 'starting' && <p className="seab-tryon-note">{t('tryOnLoading')}</p>}
                {(status === 'denied' || status === 'error') && (
                    <p className="seab-tryon-note seab-tryon-note-strong">
                        {status === 'denied' ? t('tryOnDenied') : t('tryOnError')}
                    </p>
                )}
                {status === 'ready' && noFace && <p className="seab-tryon-hint">{t('tryOnNoFace')}</p>}
                {status === 'ready' && !noFace && <p className="seab-tryon-hint">{t('tryOnHint')}</p>}
            </div>
            <div className="seab-tryon-bar">
                <span className="seab-tryon-name">{product.name[lang]}</span>
                <div className="seab-tryon-adjust" dir="ltr">
                    <span className="seab-tryon-adjust-label">{t('tryOnSize')}</span>
                    <button type="button" onClick={() => bump('ds', -0.03)} aria-label={t('tryOnSmaller')}>−</button>
                    <button type="button" onClick={() => bump('ds', 0.03)} aria-label={t('tryOnBigger')}>+</button>
                    <span className="seab-tryon-adjust-label">{t('tryOnHeight')}</span>
                    <button type="button" onClick={() => bump('dy', -0.06)} aria-label={t('tryOnUp')}>↑</button>
                    <button type="button" onClick={() => bump('dy', 0.06)} aria-label={t('tryOnDown')}>↓</button>
                </div>
                <div className="seab-tryon-actions">
                    <button type="button" className="seab-btn seab-btn-ghost seab-btn-sm" onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}>
                        {t('tryOnFlip')}
                    </button>
                    <button type="button" className="seab-btn seab-btn-coral seab-btn-sm" onClick={onClose}>
                        {t('closeLabel')}
                    </button>
                </div>
                <p className="seab-tryon-privacy">{t('tryOnPrivacy')}</p>
            </div>
        </div>
    );
}
