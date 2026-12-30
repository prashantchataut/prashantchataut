import type { Box, Stroke } from './ink';

const VERTEX = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uDpr, uScroll, uHero, uTime, uShade, uNameGone, uInkGone;
uniform vec4 uNameBox;
uniform sampler2D uNoise, uName, uInk;

float n(vec2 p){
  p += .5;
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return texture2D(uNoise, (i+f-.5)/256.).r;
}
float fbm(vec2 p){
  return n(p)*.5 + n(p*2.03+.17)*.26 + n(p*4.07+.41)*.14 + n(p*8.1+.73)*.1;
}
// Print screen: 1 inside a dot whose size follows the tone.
float dots(vec2 p, float tone){
  p = mat2(.866,-.5,.5,.866)*p/5.;
  float r = length(fract(p)-.5);
  return smoothstep(.09,-.09, r - tone*.72);
}
float puff(sampler2D ink, vec2 uv, vec2 world, float gone){
  vec2 q = world/95.;
  vec2 warp = vec2(fbm(q*1.7+uTime*.11), fbm(q*1.7+31.5-uTime*.08))-.5;
  uv += warp*vec2(.010,.018)*(1.+gone*9.) - vec2(gone*gone*.05, gone*.02);
  float d = texture2D(ink, uv).a;
  float grain = fbm(world/26. + vec2(uTime*.14,0.));
  return smoothstep(.16,.62, d + (grain-.5)*.55*step(.01,d) - gone*(.5+grain*1.1));
}
float bank(vec2 p){
  float lift = smoothstep(.46,.80,p.y/uHero);
  float d = fbm(vec2(p.x,p.y*1.75)/290. + vec2(uTime*.018,7.));
  float curl = n(p/34.+vec2(uTime*.05,3.))*.055 + n(p/15.)*.025;
  return smoothstep(.0,.075, d + curl - .775 + lift*.27);
}
float ridge(float x, float seed, float scale){
  return n(vec2(x/scale/52., seed*97.))*.72 + n(vec2(x/scale/17., seed*97.+40.))*.28 - .5;
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, uSize.y-gl_FragCoord.y)/uDpr;
  float w = uSize.x/uDpr;
  vec2 world = vec2(px.x, px.y+uScroll);
  vec3 col;

  float nearY = world.y;
  float nearTop = uHero*.885 + ridge(px.x+200., .62, 7.)*uHero*.075 + (px.x/w-.5)*(px.x/w-.5)*uHero*.09;

  if(nearY < nearTop){
    vec2 far = vec2(px.x, px.y+uScroll*.72);
    float t = clamp(far.y/uHero, 0., 1.);
    col = mix(vec3(.098,.318,.612), vec3(.255,.545,.812), smoothstep(0.,.55,t));
    col = mix(col, vec3(.690,.843,.902), smoothstep(.45,.86,t));

    float c = bank(far);
    if(c > .002){
      float lit = c - bank(far+vec2(-16.,-30.));
      float shade = clamp(.52 - lit*.85 + (far.y/uHero-.62)*.9, 0., 1.);
      vec3 cloud = mix(vec3(1.,.988,.957), vec3(.773,.851,.918), shade*.75);
      cloud = mix(cloud, vec3(.545,.690,.835), dots(far, shade*.62)*.55);
      col = mix(col, cloud, c);
    }

    vec2 uv = vec2(px.x/w, world.y/uHero);
    if(uv.y < 1.){
      float a = 0.;
      float s = 0.;
      if(uNameGone < 1. && all(greaterThan(uv,uNameBox.xy)) && all(lessThan(uv,uNameBox.zw))){
        a = puff(uName, uv, world, uNameGone);
        if(a > .002) s = puff(uName, uv+vec2(7./w,9./uHero), world, uNameGone);
      }
      if(uInkGone < 1.){
        float b = puff(uInk, uv, world, uInkGone);
        if(b > a) s = puff(uInk, uv+vec2(7./w,9./uHero), world, uInkGone);
        a = max(a,b);
      }
      vec3 smoke = mix(vec3(.820,.894,.957), vec3(1.), clamp(s*1.1,0.,1.));
      col = mix(col, smoke, a);
    }

    float farTop = uHero*.80 + ridge(px.x, .13, 11.)*uHero*.13;
    float midTop = uHero*.865 + ridge(px.x+900., .37, 8.)*uHero*.12;
    float fy = px.y+uScroll*.82, my = px.y+uScroll*.92;
    if(fy > farTop){
      float d = clamp((fy-farTop)/(uHero*.12),0.,1.);
      col = mix(vec3(.408,.588,.655), vec3(.502,.667,.690), d);
      col = mix(col, vec3(.322,.498,.580), dots(vec2(px.x,fy), (.62-d)*.7*n(vec2(px.x,fy)/120.)*1.7)*.7);
    }
    if(my > midTop){
      float d = clamp((my-midTop)/(uHero*.10),0.,1.);
      float wood = smoothstep(.44,.62, fbm(vec2(px.x,my*2.4)/130.+60.));
      col = mix(vec3(.373,.541,.388), vec3(.525,.647,.392), d);
      col = mix(col, vec3(.227,.408,.337), dots(vec2(px.x,my), wood*(.95-d*.6)));
    }
  } else {
    float d = nearY-nearTop;
    float patchy = fbm(world/vec2(330.,210.)+20.);
    col = mix(vec3(.729,.737,.373), vec3(.624,.671,.318), smoothstep(.38,.64,patchy));
    col = mix(vec3(.812,.796,.471), col, smoothstep(0.,uHero*.10,d));

    // Grass: one printed stroke per cell, denser where the patch is darker.
    float near = clamp(d/(uHero*.5),.35,1.);
    vec2 cell = vec2(9.,17.)*near;
    float row = floor(world.y/cell.y);
    vec2 g = vec2(world.x + fract(row*.5)*cell.x + n(vec2(row*7.31,.5))*40., world.y);
    vec2 id = floor(g/cell), f = fract(g/cell);
    vec4 r = texture2D(uNoise, (id+.5)/256.);
    float here = step(1.-smoothstep(.36,.66,patchy)*.75-.05, r.r);
    float lean = (f.x-.25-r.g*.5) + (f.y-.5)*(.25+r.b*.3);
    float blade = smoothstep(.13,.04,abs(lean)) * smoothstep(.02,.2,f.y-r.b*.35) * smoothstep(.0,.15,.95-f.y);
    col = mix(col, r.g > .82 ? vec3(.878,.859,.561) : vec3(.408,.502,.239), blade*here*.72);
  }

  // A cloud crosses the sun when something is picked up.
  if(uShade > 0.){
    float edge = (px.x/w)*.45 + (px.y*uDpr/uSize.y)*.25 + (fbm(px/260.)-.5)*.6;
    float s = smoothstep(edge-.1, edge+.32, uShade*1.75);
    col = mix(col, col*vec3(.13,.19,.23)+vec3(.012,.028,.045), s*.96);
  }
  float grain = texture2D(uNoise, gl_FragCoord.xy/256.).b;
  gl_FragColor = vec4(col + (grain-.5)*.045, 1.);
}`;

export type Scene = {
    scroll: number; time: number; shade: number; nameGone: number; inkGone: number;
};

/** Draws strokes as a soft falloff, which the shader erodes into smoke. */
class Smoke {
    readonly canvas = document.createElement('canvas');
    private ctx = this.canvas.getContext('2d')!;
    dirty = true;
    private scale = 0.5;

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
        for (const [k, alpha] of [[2.3, 0.12], [1.75, 0.16], [1.3, 0.22], [0.9, 0.34], [0.5, 0.5]]) {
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
    readonly name = new Smoke();
    readonly ink = new Smoke();
    private gl: WebGLRenderingContext;
    private at: Record<string, WebGLUniformLocation | null> = {};
    private textures: WebGLTexture[] = [];
    private hero = 1;
    private width = 1;
    private dpr = 1;
    quality = 1;
    nameBox: Box = { x: 0, y: 0, w: 1, h: 1 };

    static create(canvas: HTMLCanvasElement): Painter | null {
        const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
        if (!gl) return null;
        try { return new Painter(canvas, gl); } catch { return null; }
    }

    private constructor(private canvas: HTMLCanvasElement, gl: WebGLRenderingContext) {
        this.gl = gl;
        const program = gl.createProgram()!;
        for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
            const shader = gl.createShader(type)!;
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
            gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const p = gl.getAttribLocation(program, 'p');
        gl.enableVertexAttribArray(p);
        gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
        for (const u of ['uSize', 'uDpr', 'uScroll', 'uHero', 'uTime', 'uShade', 'uNameGone', 'uInkGone', 'uNameBox', 'uNoise', 'uName', 'uInk']) {
            this.at[u] = gl.getUniformLocation(program, u);
        }

        // Seeded so the hills look the same on every visit.
        let seed = 20;
        const random = () => {
            seed = (seed + 0x6d2b79f5) | 0;
            let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return (t ^ (t >>> 14)) >>> 0;
        };
        const noise = new Uint8Array(256 * 256 * 4).map(() => random() & 255);
        this.textures = [0, 1, 2].map(i => {
            const texture = gl.createTexture()!;
            const wrap = i ? gl.CLAMP_TO_EDGE : gl.REPEAT;
            gl.activeTexture(gl.TEXTURE0 + i);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            if (!i) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise);
            return texture;
        });
        gl.uniform1i(this.at.uNoise, 0);
        gl.uniform1i(this.at.uName, 1);
        gl.uniform1i(this.at.uInk, 2);
    }

    resize(w: number, h: number, hero: number) {
        // Soft artwork doesn't need every retina pixel; 2.6 million is plenty.
        this.dpr = Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(2.6e6 / (w * h))) * this.quality;
        this.hero = hero;
        this.width = w;
        this.canvas.width = Math.round(w * this.dpr);
        this.canvas.height = Math.round(h * this.dpr);
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
        this.name.resize(w, hero);
        this.ink.resize(w, hero);
    }

    draw(scene: Scene) {
        const { gl, at } = this;
        [this.name, this.ink].forEach((smoke, i) => {
            if (!smoke.dirty) return;
            gl.activeTexture(gl.TEXTURE1 + i);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, smoke.canvas);
            smoke.dirty = false;
        });
        gl.uniform2f(at.uSize, this.canvas.width, this.canvas.height);
        gl.uniform1f(at.uDpr, this.dpr);
        gl.uniform1f(at.uHero, this.hero);
        const { x, y, w, h } = this.nameBox, room = 70;
        gl.uniform4f(at.uNameBox, (x - room) / this.width, (y - room) / this.hero, (x + w + room) / this.width, (y + h + room) / this.hero);
        gl.uniform1f(at.uScroll, scene.scroll);
        gl.uniform1f(at.uTime, scene.time);
        gl.uniform1f(at.uShade, scene.shade);
        gl.uniform1f(at.uNameGone, scene.nameGone);
        gl.uniform1f(at.uInkGone, scene.inkGone);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    dispose() {
        this.textures.forEach(t => this.gl.deleteTexture(t));
    }
}
