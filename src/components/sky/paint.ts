import type { Stroke } from './ink';
import { compile, noiseTexture } from '../picture/press';

const VERTEX = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uDpr, uScroll, uTime, uNameGone, uInkGone;
uniform vec3 uPlane;
uniform sampler2D uNoise, uSky, uFar, uNear, uName, uInk;

float n(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  float a = texture2D(uNoise, (i+.5)/256.).r, b = texture2D(uNoise, (i+vec2(1.5,.5))/256.).r;
  float c = texture2D(uNoise, (i+vec2(.5,1.5))/256.).r, d = texture2D(uNoise, (i+1.5)/256.).r;
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}

/* The painting is 2400 by 1500. Cover the hero, pinned to its bottom edge.
   Short, wide windows sink it so the clouds stay below the name. */
vec2 cover(vec2 px, float zoom){
  px.y -= max(0., uSize.x*.625-uSize.y)*.85;
  float k = max(uSize.x/2400., uSize.y/1500.)*zoom;
  return vec2((px.x-uSize.x*.5)/(2400.*k)+.5, 1.-(uSize.y-px.y)/(1500.*k));
}

vec3 cloud(sampler2D bank, vec2 uv, vec3 col){
  vec4 c = texture2D(bank, uv);
  return col*(1.-c.a) + c.rgb;
}

/* Smoke from a pen stroke: the stored falloff, bent by moving air and broken into specks. */
float smoke(sampler2D ink, vec2 px, vec2 j, float rough, float gone){
  vec2 air = vec2(n(px/70.+vec2(uTime*.10,3.)), n(px/70.+vec2(9.,uTime*.08)))-.5;
  vec2 q = px + air*(11.+gone*120.) + j*(3.5+gone*200.) + vec2(-gone*gone*60., gone*gone*18.);
  float d = texture2D(ink, q/uSize).a;
  return smoothstep(rough*.14+.22+gone*.62, rough*.14+.62+gone*.62, d);
}

float seg(vec2 p, vec2 a, vec2 b, float r0, float r1){
  vec2 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0., 1.);
  return length(pa-ba*h) - mix(r0,r1,h);
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, uDpr*uSize.y-gl_FragCoord.y)/uDpr;
  vec4 r = texture2D(uNoise, (floor(gl_FragCoord.xy)+.5)/256.);
  vec4 s = texture2D(uNoise, (floor(gl_FragCoord.xy*.5)+vec2(91.5,37.5))/256.);
  vec2 j = (r.xy+s.xy-1.)*.22;

  vec3 col = texture2D(uSky, cover(px+j*6., 1.)).rgb;
  col = cloud(uFar, cover(px + j*5. + vec2(sin(uTime*.021)*34., uScroll*.10), 1.06), col);

  float a = 0., lit = 0.;
  vec2 below = vec2(-3.,-9.);
  if(uNameGone < 1.){
    a = smoke(uName, px, j, r.z, uNameGone);
    lit = smoke(uName, px+below, j, r.z, uNameGone);
  }
  if(uInkGone < 1.){
    float b = smoke(uInk, px, j, r.z, uInkGone);
    if(b > a) lit = smoke(uInk, px+below, j, r.z, uInkGone);
    a = max(a,b);
  }
  col = mix(col, mix(vec3(.80,.83,.97), vec3(1.), lit), a*.97);

  vec2 q = px+j*2.2-uPlane.xy;
  if(dot(q,q) < 1600.){
    float ca = cos(uPlane.z), sa = sin(uPlane.z);
    q = vec2(ca*q.x+sa*q.y, -sa*q.x+ca*q.y);
    float body = seg(q, vec2(-17.,0.), vec2(12.,0.), 1.7, 3.6);
    float wing = min(seg(q, vec2(2.,0.), vec2(-4.,-19.), 4.2, 2.4), seg(q, vec2(2.,0.), vec2(-4.,19.), 4.2, 2.4));
    float tail = min(seg(q, vec2(-16.,0.), vec2(-19.,-7.), 2.2, 1.5), seg(q, vec2(-16.,0.), vec2(-19.,7.), 2.2, 1.5));
    float d = min(body, min(wing, tail));
    vec3 paint = mix(vec3(.93,.27,.16), vec3(.72,.13,.16), step(0.,q.y)*.7);
    paint = mix(paint, vec3(.13,.13,.24), step(seg(q,vec2(5.,0.),vec2(8.,0.),1.9,1.6),0.));
    col = mix(col, paint, smoothstep(.9,-.6,d));
  }

  col = cloud(uNear, cover(px + j*6. + vec2(sin(uTime*.017+1.)*-52., uScroll*-.06), 1.08), col);

  /* Paper comes up through the paint at the bottom. */
  float paper = smoothstep(.80,.985, px.y/uSize.y);
  col = mix(col, vec3(1.), smoothstep(r.w*.7, r.w*.7+.3, paper));
  col += (r.w-.5)*.03*(1.-paper);
  gl_FragColor = vec4(col, 1.);
}`;

export type Scene = { scroll: number; time: number; nameGone: number; inkGone: number; plane: [number, number, number] };

const picture = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
});

/** Strokes drawn as a soft falloff, which the shader turns into smoke. */
class Falloff {
    readonly canvas = document.createElement('canvas');
    private ctx = this.canvas.getContext('2d')!;
    private scale = 0.5;
    dirty = true;

    resize(w: number, h: number) {
        this.canvas.width = Math.round(w * this.scale);
        this.canvas.height = Math.round(h * this.scale);
        this.dirty = true;
    }
    draw(strokes: Stroke[], width: number) {
        const { ctx, scale } = this;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.strokeStyle = '#fff';
        for (const [k, alpha] of [[2.5, 0.10], [2, 0.13], [1.55, 0.18], [1.1, 0.30], [0.65, 0.55]]) {
            ctx.globalAlpha = alpha;
            ctx.lineWidth = width * k;
            ctx.beginPath();
            for (const stroke of strokes) {
                stroke.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
                if (stroke.length === 1) ctx.lineTo(stroke[0][0] + 0.1, stroke[0][1]);
            }
            ctx.stroke();
        }
        this.dirty = true;
    }
}

export class Painter {
    readonly name = new Falloff();
    readonly ink = new Falloff();
    private at: Record<string, WebGLUniformLocation | null> = {};
    private w = 1;
    private h = 1;
    private dpr = 1;
    quality = 1;
    ready = false;

    static create(canvas: HTMLCanvasElement): Painter | null {
        const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
        if (!gl) return null;
        try { return new Painter(canvas, gl); } catch { return null; }
    }

    private constructor(private canvas: HTMLCanvasElement, private gl: WebGLRenderingContext) {
        const program = compile(gl, VERTEX, FRAGMENT);
        for (const u of ['uSize', 'uDpr', 'uScroll', 'uTime', 'uNameGone', 'uInkGone', 'uPlane']) this.at[u] = gl.getUniformLocation(program, u);
        noiseTexture(gl, 0, gl.NEAREST);
        ['uNoise', 'uSky', 'uFar', 'uNear', 'uName', 'uInk'].forEach((u, i) => {
            gl.uniform1i(gl.getUniformLocation(program, u), i);
            if (!i) return;
            gl.activeTexture(gl.TEXTURE0 + i);
            gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
            for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
                gl.texParameteri(gl.TEXTURE_2D, key, value);
            }
        });
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    }

    async load() {
        const layers = await Promise.all(['/art/sky.webp', '/art/far.webp', '/art/near.webp'].map(picture));
        layers.forEach((image, i) => {
            this.gl.activeTexture(this.gl.TEXTURE1 + i);
            this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, image);
        });
        this.ready = true;
    }

    resize(w: number, h: number) {
        // Grain is meant to be seen, so there is no use in every retina pixel.
        this.dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / (w * h))) * this.quality;
        this.w = w;
        this.h = h;
        this.canvas.width = Math.round(w * this.dpr);
        this.canvas.height = Math.round(h * this.dpr);
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        this.name.resize(w, h);
        this.ink.resize(w, h);
    }

    draw(scene: Scene) {
        if (!this.ready) return;
        const { gl, at } = this;
        [this.name, this.ink].forEach((layer, i) => {
            if (!layer.dirty) return;
            gl.activeTexture(gl.TEXTURE4 + i);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer.canvas);
            layer.dirty = false;
        });
        gl.uniform2f(at.uSize, this.w, this.h);
        gl.uniform1f(at.uDpr, this.dpr);
        gl.uniform1f(at.uScroll, scene.scroll);
        gl.uniform1f(at.uTime, scene.time);
        gl.uniform1f(at.uNameGone, scene.nameGone);
        gl.uniform1f(at.uInkGone, scene.inkGone);
        gl.uniform3f(at.uPlane, ...scene.plane);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
}

