export type Point = [number, number];
export type Stroke = Point[];
export type Box = { x: number; y: number; w: number; h: number };

// Single-line cursive, traced from the public Hershey Script alphabet (cap height 21 units).
const SCRIPT: Record<string, { d: string; to: number }> = {
    P: { to: 17, d: 'M13,3 L14,4 14,7 13,11 12,14 11,16 9,19 7,21 5,22 4,22 3,21 3,18 4,13 5,10 6,8 8,5 10,3 12,2 15,1 20,1 22,2 23,3 24,5 24,8 23,10 22,11 20,12 17,12 15,11 14,10' },
    r: { to: 13, d: 'M0,17 L2,14 3,12 3,14 6,14 7,15 7,17 6,20 6,21 7,22 8,22 10,21 11,20 13,17' },
    a: { to: 16, d: 'M9,16 L8,14 6,13 4,13 2,14 1,15 0,17 0,19 1,21 3,22 5,22 7,21 8,19 10,13 9,18 9,21 10,22 11,22 13,21 14,20 16,17' },
    s: { to: 11, d: 'M0,17 L2,14 3,12 3,14 5,17 6,19 6,21 4,22 M0,21 L2,22 6,22 8,21 9,20 11,17' },
    h: { to: 15, d: 'M0,17 L2,14 5,9 6,7 7,4 7,2 6,1 4,2 3,4 2,8 1,14 0,22 M0,22 L1,19 2,17 4,14 6,13 8,13 9,14 9,16 8,19 8,21 9,22 10,22 12,21 13,20 15,17' },
    n: { to: 18, d: 'M0,17 L2,14 4,13 5,14 5,15 4,19 3,22 M4,19 L5,17 7,14 9,13 11,13 12,14 12,16 11,19 11,21 12,22 13,22 15,21 16,20 18,17' },
    t: { to: 9, d: 'M0,17 L2,14 4,10 M7,1 L1,19 1,21 2,22 4,22 6,21 7,20 9,17 M1,9 L8,9' },
    e: { to: 11, d: 'M1,19 L3,18 4,17 5,15 5,14 4,13 3,13 1,14 0,16 0,19 1,21 3,22 5,22 7,21 8,20 11,17' },
    l: { to: 8, d: 'M0,17 L2,14 5,9 6,7 7,4 7,2 6,1 4,2 3,4 2,8 1,15 1,21 2,22 3,22 5,21 6,20 8,17' },
    o: { to: 14, d: 'M6,13 L4,13 2,14 1,15 0,17 0,19 1,21 3,22 5,22 7,21 8,20 9,18 9,16 8,14 6,13 5,14 5,16 6,18 8,19 11,19 13,18 14,17' },
    w: { to: 21, d: 'M3,13 L1,15 0,18 0,20 1,22 3,22 5,21 7,19 M9,13 L7,19 7,21 8,22 10,22 12,21 14,19 15,16 15,13 M15,13 L16,17 17,18 19,18 21,17' },
    d: { to: 16, d: 'M9,16 L8,14 6,13 4,13 2,14 1,15 0,17 0,19 1,21 3,22 5,22 7,21 8,19 14,1 M10,13 L9,18 9,21 10,22 11,22 13,21 14,20 16,17' },
    ' ': { to: 8, d: '' },
};

function smooth(points: Stroke): Stroke {
    if (points.length < 3) return points;
    const out: Stroke = [];
    for (let i = 0; i < points.length - 1; i++) {
        const a = points[i - 1] ?? points[i], b = points[i], c = points[i + 1], d = points[i + 2] ?? c;
        for (let s = 0; s < 6; s++) {
            const t = s / 6, t2 = t * t, t3 = t2 * t;
            out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)) as Point);
        }
    }
    out.push(points[points.length - 1]);
    return out;
}

/** Cursive strokes for a word, in alphabet units. */
export function script(word: string): Stroke[] {
    let x = 0;
    const strokes: Stroke[] = [];
    for (const letter of word) {
        const glyph = SCRIPT[letter];
        for (const part of glyph.d.split('M').filter(Boolean)) {
            const points = part.trim().replace('L', '').split(/\s+/).map(p => p.split(',').map(Number) as Point);
            strokes.push(smooth(points).map(([px, py]) => [px + x, py]));
        }
        x += glyph.to;
    }
    return strokes;
}

export function bounds(strokes: Stroke[]): Box {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const stroke of strokes) for (const [x, y] of stroke) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export function fit(strokes: Stroke[], to: Box): Stroke[] {
    const from = bounds(strokes);
    const k = Math.min(to.w / from.w, to.h / from.h);
    const ox = to.x + (to.w - from.w * k) / 2, oy = to.y + (to.h - from.h * k) / 2;
    return strokes.map(s => s.map(([x, y]) => [ox + (x - from.x) * k, oy + (y - from.y) * k]));
}

export function toPath(strokes: Stroke[]): string {
    return strokes.map(s => 'M' + s.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')).join('');
}

/** The first `length` pixels of a set of strokes, and where the pen is. */
export function upTo(strokes: Stroke[], length: number): { drawn: Stroke[]; tip: Point; angle: number; done: boolean } {
    const drawn: Stroke[] = [];
    let left = length, tip: Point = strokes[0][0], angle = 0;
    for (const stroke of strokes) {
        const part: Stroke = [stroke[0]];
        drawn.push(part);
        for (let i = 1; i < stroke.length; i++) {
            const [ax, ay] = stroke[i - 1], [bx, by] = stroke[i];
            const d = Math.hypot(bx - ax, by - ay);
            if (d) angle = Math.atan2(by - ay, bx - ax);
            const k = d ? Math.min(1, left / d) : 1;
            tip = [ax + (bx - ax) * k, ay + (by - ay) * k];
            part.push(tip);
            left -= d;
            if (left <= 0) return { drawn, tip, angle, done: false };
        }
    }
    return { drawn, tip, angle, done: true };
}

export function lengthOf(strokes: Stroke[]): number {
    return strokes.reduce((n, s) => n + s.reduce((m, p, i) => i ? m + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : m, 0), 0);
}

/** One 64px-high line, dark on light, in the geometry Glyph was trained on. */
export function toLine(strokes: Stroke[]): { gray: Float32Array; width: number; height: number } {
    const height = 64, pad = 9, stretch = 1.25;
    const box = bounds(strokes);
    // Short words like "a" or a dash shouldn't be blown up to full height.
    const k = Math.min((height - pad * 2) / Math.max(box.h, 1), (1536 / stretch - pad * 4) / Math.max(box.w, 1));
    const width = Math.max(16, Math.round((box.w * k + pad * 4) * stretch));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, width, height);
    ctx.setTransform(stretch, 0, 0, 1, 0, 0);
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2.3;
    ctx.lineCap = ctx.lineJoin = 'round';
    const oy = (height - box.h * k) / 2;
    for (const stroke of strokes) {
        ctx.beginPath();
        stroke.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo']((x - box.x) * k + pad * 2, (y - box.y) * k + oy));
        if (stroke.length === 1) ctx.lineTo((stroke[0][0] - box.x) * k + pad * 2 + 0.1, (stroke[0][1] - box.y) * k + oy);
        ctx.stroke();
    }
    const { data } = ctx.getImageData(0, 0, width, height);
    const gray = new Float32Array(width * height);
    for (let i = 0; i < gray.length; i++) gray[i] = data[i * 4] / 255;
    return { gray, width, height };
}

const distance = (a: string, b: string) => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++) {
            next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
        row = next;
    }
    return row[b.length];
};

/** Closest known name to what was read, allowing roughly one wrong letter in four. */
export function closest(text: string, names: Record<string, string>): string | null {
    const word = text.toLowerCase().replace(/[^a-z]/g, '');
    let best: string | null = null, score = Infinity;
    for (const name in names) {
        const d = distance(word, name);
        if (d <= Math.floor(name.length / 3.5) && d < score) { best = names[name]; score = d; }
    }
    return best;
}
