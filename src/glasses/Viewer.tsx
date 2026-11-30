import { useEffect, useRef } from 'react';
import type { GlassesLook } from './model';

/** Lazy chunk wrapper: mounts the WebGL viewer and cleans it up. */
export default function GlassesViewer({ look }: { look: GlassesLook }) {
    const ref = useRef<HTMLDivElement>(null);
    const key = `${look.shape}|${look.finish}|${look.frameColor}|${look.lensColor}|${look.mirror ? 1 : 0}`;

    useEffect(() => {
        let handle: { dispose(): void } | null = null;
        let cancelled = false;
        import('./viewer').then(({ mountViewer }) => {
            if (cancelled || !ref.current) return;
            handle = mountViewer(ref.current, look);
        });
        return () => {
            cancelled = true;
            handle?.dispose();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    return <div className="seab-viewer-stage" ref={ref} />;
}
