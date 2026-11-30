import { useEffect, useRef, useState } from 'react';
import type { GlassesLook } from './model';

export interface ProductModel {
    kind: 'procedural' | 'glb' | 'turntable';
    glb?: string;
    frames?: string[];
}

/** Turntable photos: drag to spin through the captured frames. */
function Turntable({ frames }: { frames: string[] }) {
    const [index, setIndex] = useState(0);
    const [zoom, setZoom] = useState(1);
    const drag = useRef({ active: false, x: 0, index: 0 });
    const count = frames.length;

    const spin = (dx: number) => {
        const step = Math.round(dx / 14);
        setIndex(((drag.current.index + step) % count + count) % count);
    };

    return (
        <div className="seab-viewer-stage seab-turntable">
            <img
                src={frames[index]}
                alt=""
                draggable={false}
                style={{ transform: `scale(${zoom})` }}
                onPointerDown={(e) => {
                    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                    drag.current = { active: true, x: e.clientX, index };
                }}
                onPointerMove={(e) => {
                    if (!drag.current.active) return;
                    spin(e.clientX - drag.current.x);
                }}
                onPointerUp={() => { drag.current.active = false; }}
                onPointerCancel={() => { drag.current.active = false; }}
                onWheel={(e) => {
                    e.preventDefault();
                    setZoom((z) => Math.min(2.2, Math.max(0.7, z * (1 - e.deltaY * 0.0012))));
                }}
                onDoubleClick={() => { setZoom(1); setIndex(0); }}
            />
        </div>
    );
}

/** Lazy chunk wrapper: mounts the WebGL viewer and cleans it up. */
export default function GlassesViewer({ look, model }: { look: GlassesLook; model?: ProductModel }) {
    const ref = useRef<HTMLDivElement>(null);
    const key = `${look.shape}|${look.finish}|${look.frameColor}|${look.lensColor}|${look.mirror ? 1 : 0}|${model?.kind}|${model?.glb ?? ''}`;
    const turntable = model?.kind === 'turntable' && (model.frames?.length ?? 0) > 1;

    useEffect(() => {
        if (turntable) return undefined;
        let handle: { dispose(): void } | null = null;
        let cancelled = false;
        import('./viewer').then(({ mountViewer }) => {
            if (cancelled || !ref.current) return;
            handle = mountViewer(ref.current, look, { glb: model?.kind === 'glb' ? model.glb : undefined });
        });
        return () => {
            cancelled = true;
            handle?.dispose();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    if (turntable) return <Turntable frames={model!.frames!} />;
    return <div className="seab-viewer-stage" ref={ref} />;
}
