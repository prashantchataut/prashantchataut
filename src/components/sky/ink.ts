export type Point = [number, number];
export type Stroke = Point[];
export type Box = { x: number; y: number; w: number; h: number };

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
