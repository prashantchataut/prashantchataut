'use client';

import { useEffect, useRef } from 'react';
import { calm } from '@/lib/calm';

type Props = { name: string; width: number; height: number; alt: string };

/** Plays while it is on screen. The still shows before that, and whenever a browser refuses to play. */
export default function Film({ name, width, height, alt }: Props) {
    const ref = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const video = ref.current!;
        let inView = false;
        const act = () => {
            if (inView && !calm.matches) video.play().catch(() => {});
            else video.pause();
        };
        const view = new IntersectionObserver(([e]) => { inView = e.isIntersecting; act(); }, { threshold: 0.12 });
        view.observe(video);
        const unwatch = calm.watch(act);
        return () => { view.disconnect(); unwatch(); };
    }, []);

    return (
        <video
            ref={ref}
            src={`/film/${name}.mp4`}
            poster={`/film/${name}.webp`}
            width={width}
            height={height}
            role="img"
            aria-label={alt}
            preload="none"
            muted
            loop
            playsInline
            disablePictureInPicture
        />
    );
}
