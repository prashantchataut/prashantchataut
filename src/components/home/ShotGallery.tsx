'use client';
import { useState } from 'react';
import PixelBed from '@/components/pixel/PixelBed';

export interface Shot {
    name: string;
    src: string;
    alt: string;
}

interface Props {
    shots: Shot[];
    /** "window" frames wide desktop captures, "phone" frames tall phone captures. */
    variant: 'window' | 'phone';
    label: string;
    title?: string;
    bed: 'forget' | 'dandelion' | 'sunflower' | 'rose';
    className?: string;
    width: number;
    height: number;
}

/** A small, keyboard friendly screenshot switcher used for Luminos and Apex. */
export default function ShotGallery({ shots, variant, label, title, bed, className = '', width, height }: Props) {
    const [active, setActive] = useState(0);
    const shot = shots[active];
    return (
        <div className={`project-visual shot-gallery shot-gallery-${variant} ${className}`}>
            <PixelBed kind={bed} />
            {variant === 'window' ? (
                <div className="shot-window">
                    <div className="shot-window-bar" aria-hidden="true">
                        <i /><i /><i />
                        <span>{title}</span>
                    </div>
                    <img key={shot.src} src={shot.src} alt={shot.alt} width={width} height={height} loading="lazy" decoding="async" />
                </div>
            ) : (
                <div className="gallery-phone shot-phone">
                    <img key={shot.src} src={shot.src} alt={shot.alt} width={width} height={height} loading="lazy" decoding="async" />
                </div>
            )}
            <div className="gallery-controls" role="group" aria-label={label}>
                {shots.map((s, i) => (
                    <button type="button" key={s.name} onClick={() => setActive(i)} aria-pressed={active === i}>
                        {s.name}
                    </button>
                ))}
            </div>
        </div>
    );
}
