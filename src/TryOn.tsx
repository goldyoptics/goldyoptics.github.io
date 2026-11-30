import { useEffect, useRef, useState } from 'react';
import { STRINGS, type Lang } from './i18n';
import type { Product } from './lib/store';

type Status = 'starting' | 'ready' | 'denied' | 'error';

/**
 * Camera try-on: live video with the frame drawn over the eyes.
 * Face tracking and the camera feed stay on the device; nothing is uploaded.
 */
export default function TryOn({ product, lang, onClose }: { product: Product; lang: Lang; onClose: () => void }) {
    const t = (key: string) => STRINGS[key][lang];
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [status, setStatus] = useState<Status>('starting');
    const [facing, setFacing] = useState<'user' | 'environment'>('user');
    const [noFace, setNoFace] = useState(false);
    const fit = useRef({ cx: 0, cy: 0, w: 0, angle: 0, has: false });

    useEffect(() => {
        let cancelled = false;
        let raf = 0;
        let timer: number | undefined;
        let busy = false;
        let lastNoFace = false;
        let stream: MediaStream | null = null;
        fit.current.has = false;

        const stop = () => {
            cancelled = true;
            if (timer) window.clearInterval(timer);
            cancelAnimationFrame(raf);
            stream?.getTracks().forEach((track) => track.stop());
        };

        (async () => {
            try {
                if (!navigator.mediaDevices?.getUserMedia) {
                    setStatus('error');
                    return;
                }
                const glasses = new Image();
                glasses.src = product.tryon;
                await glasses.decode().catch(() => undefined);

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
                if (video.videoWidth && canvasRef.current) {
                    canvasRef.current.width = video.videoWidth;
                    canvasRef.current.height = video.videoHeight;
                }
                setStatus('ready');

                const { createEngine } = await import('./tryon/engine');
                const engine = await createEngine();
                if (cancelled) return;

                const tick = async () => {
                    if (busy || cancelled) return;
                    busy = true;
                    try {
                        const eyes = await engine.detect(video);
                        if (eyes) {
                            const canvas = canvasRef.current;
                            if (canvas) {
                                const sx = canvas.width / video.videoWidth;
                                const sy = canvas.height / video.videoHeight;
                                // The canvas shows a mirrored selfie view.
                                const ax = canvas.width - eyes.ax * sx;
                                const ay = eyes.ay * sy;
                                const bx = canvas.width - eyes.bx * sx;
                                const by = eyes.by * sy;
                                const dx = bx - ax;
                                const dy = by - ay;
                                const dist = Math.hypot(dx, dy);
                                const width = dist * 2.1;
                                const angle = Math.atan2(dy, dx);
                                const f = fit.current;
                                const k = f.has ? 0.4 : 1;
                                f.cx += ((ax + bx) / 2 - f.cx) * k;
                                f.cy += ((ay + by) / 2 + width * 0.02 - f.cy) * k;
                                f.w += (width - f.w) * k;
                                let delta = angle - f.angle;
                                while (delta > Math.PI) delta -= Math.PI * 2;
                                while (delta < -Math.PI) delta += Math.PI * 2;
                                f.angle += delta * k;
                                f.has = true;
                            }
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

                const draw = () => {
                    const canvas = canvasRef.current;
                    const video2 = videoRef.current;
                    if (canvas && video2 && canvas.width) {
                        const ctx = canvas.getContext('2d');
                        if (ctx) {
                            ctx.save();
                            ctx.translate(canvas.width, 0);
                            ctx.scale(-1, 1);
                            ctx.drawImage(video2, 0, 0, canvas.width, canvas.height);
                            ctx.restore();
                            const f = fit.current;
                            if (f.has && glasses.complete && glasses.naturalWidth) {
                                const height = f.w * 0.4;
                                ctx.save();
                                ctx.translate(f.cx, f.cy);
                                ctx.rotate(f.angle);
                                ctx.drawImage(glasses, -f.w / 2, -height * 0.45, f.w, height);
                                ctx.restore();
                            }
                        }
                    }
                    raf = requestAnimationFrame(draw);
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
    }, [facing, product.tryon]);

    return (
        <div className="seab-tryon" role="dialog" aria-modal="true" aria-label={t('tryOn')}>
            <div className="seab-tryon-stage">
                <video ref={videoRef} className="seab-tryon-video" playsInline muted />
                <canvas ref={canvasRef} className="seab-tryon-canvas" />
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
