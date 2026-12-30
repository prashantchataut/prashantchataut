'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { world } from '@/components/sky/world';
import { work } from '@/data/work';
import { things } from './objects';
import styles from './work.module.css';

type Body = {
    el: HTMLElement; shadow: HTMLElement; home: HTMLElement; w: number; h: number; turn: number;
    // now, velocity and target for: x, y, spin, scale, tilt x, tilt y, lift, then where its spot has been carried to
    p: number[]; v: number[]; t: number[];
    rest: [number, number, number];
};

const REST = [0, 0, 0, 1, 0, 0, 0, 0, 0];
const STIFF = [170, 170, 120, 170, 140, 140, 220, 260, 260];
const DAMP = [21, 21, 13, 23, 15, 15, 24, 27, 27];

const settled = (b: Body) => [0, 0, b.rest[2], 1, 0, 0, 0, b.rest[0], b.rest[1]];

const ids = work.map(p => p.id);

export default function Work() {
    const stage = useRef<HTMLUListElement>(null);
    const dialog = useRef<HTMLDivElement>(null);
    const bodies = useRef<Record<string, Body>>({});
    const wake = useRef(() => {});
    const opener = useRef<string | null>(null);
    const [open, setOpen] = useState<string | null>(null);
    const openRef = useRef<string | null>(null);

    /** Send every object where it belongs: the open one to its slot, the rest to where they were left. */
    const place = useCallback((id: string | null) => {
        for (const key of ids) {
            const body = bodies.current[key];
            if (!body) continue;
            const slot = key === id && dialog.current?.querySelector<HTMLElement>(`[data-slot="${key}"]`);
            if (slot) {
                const to = slot.getBoundingClientRect(), from = body.home.getBoundingClientRect();
                const k = body.home.offsetWidth / body.w;
                const tall = key === 'kairos' ? 1.6 : 1.08, wide = key === 'nebians' ? 1.5 : 1.08;
                const scale = Math.min(to.width / (body.w * k * wide), to.height / (body.h * k * tall), 2.3 / k);
                body.t = [
                    to.left + to.width / 2 - from.left - from.width / 2 + body.p[7] - body.rest[0],
                    to.top + to.height / 2 - from.top - from.height / 2 + body.p[8] - body.rest[1] + (key === 'kairos' ? body.h * k * scale * 0.26 : 0),
                    -body.turn * 0.7, scale, 0, 0, 1, body.rest[0], body.rest[1],
                ];
            } else {
                body.t = settled(body);
            }
        }
        wake.current();
    }, []);

    const show = useCallback((id: string | null, history: 'push' | 'replace' | 'none' = 'push') => {
        const was = openRef.current;
        if (was === id) return;
        if (!was) opener.current = id;
        openRef.current = id;
        setOpen(id);
        const url = id ? `#${id}` : location.pathname;
        if (history === 'push') window.history.pushState(null, '', url);
        if (history === 'replace') window.history.replaceState(null, '', url);
    }, []);

    useEffect(() => {
        const calm = matchMedia('(prefers-reduced-motion: reduce)');
        let raf = 0, last = 0;

        for (const id of ids) {
            const home = stage.current!.querySelector<HTMLElement>(`[data-id="${id}"]`)!;
            const { w, h, turn } = things[id];
            bodies.current[id] = {
                home, w, h, turn,
                el: home.querySelector<HTMLElement>('[data-body]')!,
                shadow: home.querySelector<HTMLElement>('[data-shadow]')!,
                p: [...REST], v: REST.map(() => 0), t: [...REST], rest: [0, 0, 0],
            };
        }

        const step = (now: number) => {
            raf = 0;
            const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016);
            last = now;
            let moving = false;
            for (const id of ids) {
                const b = bodies.current[id];
                let still = true;
                for (let i = 0; i < REST.length; i++) {
                    if (calm.matches) { b.p[i] = b.t[i]; b.v[i] = 0; continue; }
                    for (let n = 0; n < 2; n++) {
                        b.v[i] += ((b.t[i] - b.p[i]) * STIFF[i] - b.v[i] * DAMP[i]) * dt / 2;
                        b.p[i] += b.v[i] * dt / 2;
                    }
                    const fine = i === 3 || i === 6 ? 0.001 : 0.05;
                    if (Math.abs(b.v[i]) > fine * 4 || Math.abs(b.t[i] - b.p[i]) > fine) still = false;
                }
                if (still) { b.p = [...b.t]; b.v = b.v.map(() => 0); } else moving = true;
                const [x, y, spin, scale, rx, ry, lift, hx, hy] = b.p;
                b.home.style.translate = `${hx}px ${hy}px`;
                const k = 'var(--k)';
                b.el.style.transform = `translate3d(${x}px,${y - lift * 7}px,0) scale(calc(${k} * ${scale + lift * 0.015})) perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${b.turn + spin}deg)`;
                b.shadow.style.transform = `translate3d(${x + 5 + lift * 12}px,${y + 7 + lift * 18}px,0) scale(calc(${k} * ${scale * (1 + lift * 0.02)})) rotate(${b.turn + spin}deg)`;
                b.shadow.style.opacity = String(0.62 - lift * 0.27);
            }
            if (moving) raf = requestAnimationFrame(step); else last = 0;
        };
        wake.current = () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
        wake.current();

        const pick = (e: Event) => {
            const id = (e as CustomEvent<string>).detail;
            const target = bodies.current[id].home;
            target.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
            let y = NaN, quiet = 0;
            const settle = () => {
                quiet = scrollY === y ? quiet + 1 : 0;
                y = scrollY;
                if (quiet > 5) show(id); else requestAnimationFrame(settle);
            };
            requestAnimationFrame(settle);
        };
        const fromUrl = () => {
            const id = location.hash.slice(1);
            show(ids.includes(id) ? id : null, 'none');
        };
        const onResize = () => place(openRef.current);

        if (ids.includes(location.hash.slice(1))) {
            stage.current!.scrollIntoView({ behavior: 'auto' });
            fromUrl();
        }
        addEventListener('pick-up', pick);
        addEventListener('popstate', fromUrl);
        addEventListener('resize', onResize);
        return () => {
            cancelAnimationFrame(raf);
            removeEventListener('pick-up', pick);
            removeEventListener('popstate', fromUrl);
            removeEventListener('resize', onResize);
        };
    }, [place, show]);

    useEffect(() => {
        world.shade = open ? 1 : 0;
        world.wake();
        const root = document.documentElement;
        root.style.paddingRight = open ? `${innerWidth - root.clientWidth}px` : '';
        root.toggleAttribute('data-held', !!open);
        for (const el of [stage.current!, ...Array.from(document.querySelectorAll('[data-behind]'))]) el.toggleAttribute('inert', !!open);
        place(open);
        if (open) {
            dialog.current?.querySelector<HTMLElement>(`#${open} h3`)?.focus({ preventScroll: true });
        } else if (opener.current) {
            bodies.current[opener.current]?.home.focus({ preventScroll: true });
            opener.current = null;
        }
        return () => { root.style.paddingRight = ''; root.removeAttribute('data-held'); };
    }, [open, place]);

    const turn = (by: number) => {
        const i = ids.indexOf(openRef.current!);
        show(ids[(i + by + ids.length) % ids.length], 'replace');
    };

    const tilt = (id: string, e: React.PointerEvent, box: DOMRect, amount: number) => {
        if (e.pointerType === 'touch') return;
        const b = bodies.current[id];
        b.t[4] = -((e.clientY - box.top) / box.height - 0.5) * amount;
        b.t[5] = ((e.clientX - box.left) / box.width - 0.5) * amount;
        wake.current();
    };
    const flat = (id: string) => {
        const b = bodies.current[id];
        b.t[4] = b.t[5] = 0;
        if (openRef.current !== id) b.t[6] = 0;
        wake.current();
    };

    /** Mouse and pen can carry things around. Touch is left alone so the page still scrolls. */
    const grab = (id: string) => (e: React.PointerEvent<HTMLButtonElement>) => {
        if (e.pointerType === 'touch' || e.button) return;
        const b = bodies.current[id], el = e.currentTarget;
        const from = [e.clientX, e.clientY], start = [...b.rest];
        const grip = (e.clientX - el.getBoundingClientRect().left) / el.offsetWidth - 0.5;
        let carried = false, prev = [e.clientX, e.clientY, e.timeStamp], vx = 0, vy = 0;
        const move = (m: PointerEvent) => {
            const dx = m.clientX - from[0], dy = m.clientY - from[1];
            if (!carried && Math.hypot(dx, dy) < 6) return;
            if (!carried) { carried = true; el.setPointerCapture(m.pointerId); el.dataset.carried = 'true'; }
            const dt = Math.max(1, m.timeStamp - prev[2]);
            vx = vx * 0.6 + (m.clientX - prev[0]) / dt * 0.4;
            vy = vy * 0.6 + (m.clientY - prev[1]) / dt * 0.4;
            prev = [m.clientX, m.clientY, m.timeStamp];
            b.rest = [start[0] + dx, start[1] + dy, start[2]];
            b.t[7] = b.rest[0]; b.t[8] = b.rest[1];
            b.t[2] = b.rest[2] + Math.max(-22, Math.min(22, vx * 11 - vy * grip * 16));
            b.t[6] = 1;
            wake.current();
        };
        const drop = (u: PointerEvent) => {
            if (u.timeStamp - prev[2] > 80) vx = vy = 0;
            el.removeEventListener('pointermove', move);
            el.removeEventListener('pointerup', drop);
            el.removeEventListener('pointercancel', drop);
            if (!carried) return;
            const area = stage.current!, { offsetLeft: x, offsetTop: y } = el.parentElement!;
            const keep = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
            b.rest = [
                keep(b.rest[0] + vx * 130, -x, area.offsetWidth - x - el.offsetWidth),
                keep(b.rest[1] + vy * 130, -y, area.offsetHeight - y - el.offsetHeight),
                keep(b.rest[2] + vx * 5, -14, 14),
            ];
            b.t = settled(b);
            wake.current();
            setTimeout(() => { delete el.dataset.carried; });
        };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', drop);
        el.addEventListener('pointercancel', drop);
    };

    const keys = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') show(null);
        else if (e.key === 'ArrowRight') turn(1);
        else if (e.key === 'ArrowLeft') turn(-1);
        else if (e.key === 'Tab') {
            const stops = Array.from(dialog.current!.querySelectorAll<HTMLElement>('a, button')).filter(el => el.offsetParent);
            const first = stops[0], end = stops[stops.length - 1], here = document.activeElement;
            if (e.shiftKey ? here === first || here?.tagName === 'H3' : here === end) {
                e.preventDefault();
                (e.shiftKey ? end : first).focus();
            }
        }
    };

    return (
        <section id="work" className={styles.work} aria-labelledby="work-title">
            <h2 id="work-title" className="unseen">Work</h2>
            <ul ref={stage} className={styles.stage} data-away={!!open}>
                {work.map(({ id, name, kind }) => (
                    <li key={id} className={styles.spot} data-name={id} data-held={open === id}>
                        <button
                            type="button"
                            data-id={id}
                            className={styles.thing}
                            style={{ '--w': things[id].w, '--h': things[id].h } as React.CSSProperties}
                            aria-haspopup="dialog"
                            onPointerDown={grab(id)}
                            onPointerEnter={e => { if (e.pointerType !== 'touch') { bodies.current[id].t[6] = 1; wake.current(); } }}
                            onPointerMove={e => tilt(id, e, e.currentTarget.getBoundingClientRect(), 16)}
                            onPointerLeave={() => flat(id)}
                            onDragStart={e => e.preventDefault()}
                            onClick={e => { if (!e.currentTarget.dataset.carried) show(id); }}
                        >
                            <span className={styles.shadow} data-shadow aria-hidden="true" />
                            <span className={styles.body} data-body data-open={open === id} aria-hidden="true">{things[id].draw}</span>
                            <span className={styles.label}><strong>{name}</strong> {kind}</span>
                        </button>
                    </li>
                ))}
            </ul>

            <div
                ref={dialog}
                className={styles.dialog}
                hidden={!open}
                role="dialog"
                aria-modal="true"
                aria-labelledby={open ? `${open}-name` : undefined}
                onKeyDown={keys}
                onClick={e => { if (!(e.target as HTMLElement).closest('a, button, [data-text]')) show(null); }}
            >
                {work.map((p, i) => {
                    const prev = work[(i + work.length - 1) % work.length], next = work[(i + 1) % work.length];
                    return (
                        <article key={p.id} id={p.id} hidden={open !== p.id} className={styles.detail}>
                            <div
                                data-slot={p.id}
                                className={styles.slot}
                                onPointerMove={e => tilt(p.id, e, e.currentTarget.getBoundingClientRect(), 34)}
                                onPointerLeave={() => flat(p.id)}
                            />
                            <div className={styles.text} data-text>
                                <h3 id={`${p.id}-name`} tabIndex={-1}>{p.name}</h3>
                                <p>{p.about}</p>
                                {p.note && <p className={styles.note}>{p.note}</p>}
                                <ul>
                                    {p.links.map(l => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}
                                </ul>
                                <div className={styles.along}>
                                    <button type="button" onClick={() => turn(-1)} aria-label={`Previous: ${prev.name}`}><Arrow back />{prev.name}</button>
                                    <button type="button" onClick={() => turn(1)} aria-label={`Next: ${next.name}`}>{next.name}<Arrow /></button>
                                </div>
                            </div>
                        </article>
                    );
                })}
                <button type="button" className={styles.close} onClick={() => show(null)}>Put it back</button>
            </div>
        </section>
    );
}

function Arrow({ back }: { back?: boolean }) {
    return (
        <svg viewBox="0 0 28 14" width="28" height="14" aria-hidden="true" style={back ? { transform: 'scaleX(-1)' } : undefined}>
            <path d="M1 8c7-2 15-2 25-1M20 1.500c1.500 3 3.500 4.500 6 5.500-2.500.8-4.500 2.500-6 5.500" fill="none" stroke="currentColor" strokeWidth="1.500" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}
