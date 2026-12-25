import { build, isNext, rooms, THICK, trees, type Hung, type Room } from './plan';

// Draws the building in WebGL, the way a pen would: paper where the sun falls, hatching where it doesn't, and a line along
// every edge. The sun casts real shadows; after dark a lamp comes on in every room. Nothing here knows about the page: it's
// told where to look and what time it is.

type M4 = Float32Array;
export type Shot = { x: number; y: number; z: number; away: number; pitch: number; yaw: number; fov: number };
export type Look = { room?: string; piece?: number };

const RAD = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function mul(a: M4, b: M4): M4 {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}
const m4 = (...v: number[]) => new Float32Array(v);
const moved = (x: number, y: number, z: number) => m4(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1);
const tipped = (a: number) => m4(1, 0, 0, 0, 0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1);
const turned = (a: number) => m4(Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1);
const lens = (fov: number, aspect: number, near: number, far: number) => {
  const f = 1 / Math.tan((fov * RAD) / 2);
  return m4(f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0);
};
const seenFrom = (s: Shot) => mul(moved(0, 0, -s.away), mul(tipped(s.pitch * RAD), mul(turned(s.yaw * RAD), moved(-s.x, -s.y, -s.z))));

const RISE = `uniform float uRise;
float up(float late){ float t=clamp(uRise*1.9-late*.9,0.,1.); return max(t*t*(3.-2.*t),.0005); }`;

const SOLID_V = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float late;
uniform mat4 uView, uSun; ${RISE}
out vec3 vP; out vec3 vN; out vec4 vS;
void main(){ vec3 q=p; q.y*=up(late); vP=q; vN=n; vS=uSun*vec4(q,1.); gl_Position=uView*vec4(q,1.); }`;

const LIGHT = `uniform highp sampler2DShadow uShadow; uniform vec3 uTo; uniform float uDay;
uniform vec4 uRooms[${rooms.length}]; uniform float uLamp[${rooms.length}];
float sunlight(vec3 n, vec4 s){
  float face=dot(n,uTo); if(face<=0.) return 0.;
  vec3 c=s.xyz*.5+.5; c.z-=.0012+.0016*(1.-face);
  if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>.999) return smoothstep(0.,.25,face);
  float o=0.; for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) o+=texture(uShadow,c+vec3(x,y,0)*.00045);
  return o/9.*smoothstep(0.,.25,face); }
float lamplight(vec3 p, vec3 n){
  vec3 q=p+n*.3; float l=0.;
  for(int i=0;i<${rooms.length};i++){ vec4 r=uRooms[i];
    if(q.x>r.x&&q.x<r.z&&q.z>r.y&&q.z<r.w){
      vec3 at=vec3(clamp(p.x,r.x+2.5,r.z-2.5),4.4,r.y+3.4); vec3 d=at-p; float k=length(d);
      l=uLamp[i]*clamp(.35+.65*dot(n,d/k),0.,1.)*1.5/(1.+k*k*.055); } }
  return l; }
// Corners gather a little shade: how near a point is to the edges of its room.
float corner(vec3 p, vec3 n){
  vec3 q=p+n*.3; float a=0.;
  for(int i=0;i<${rooms.length};i++){ vec4 r=uRooms[i];
    if(q.x>r.x&&q.x<r.z&&q.z>r.y&&q.z<r.w){
      float ex=min(p.x-r.x,r.z-p.x)-.15, ez=min(p.z-r.y,r.w-p.z)-.15;
      if(abs(n.y)>.5) a=p.y<.1?exp(-max(ex,0.)*1.1)+exp(-max(ez,0.)*1.1):0.;
      else a=exp(-p.y*1.1)+exp(-max(abs(n.x)>.5?ez:ex,0.)*1.1); } }
  return min(a,1.4); }`;

const SOLID_F = `#version 300 es
precision highp float; in vec3 vP; in vec3 vN; in vec4 vS; out vec4 o;
uniform vec3 uPaper, uInk, uDark, uWarm, uTint; uniform float uPx, uGround; uniform vec4 uHover; uniform vec3 uEye;
${LIGHT}
// Pen lines that keep their weight and spacing on screen however near you are: as they crowd, every other one fades.
float pen(float d, float weight){
  float f=length(vec2(dFdx(d),dFdy(d)))+1e-6; float lod=log2(f*uPx*5.5/.02); float i=floor(lod), r=lod-i; float p=.02*exp2(i);
  float w=f*uPx*weight*.5, aa=f*.7;
  float a=1.-smoothstep(w-aa,w+aa,abs(fract(d/(p*2.)+.5)-.5)*p*2.);
  float b=1.-smoothstep(w-aa,w+aa,abs(fract(d/p+.5)-.5)*p);
  return max(a,b*(1.-r))*clamp(weight*1.6,0.,1.); }
void main(){
  vec3 n=normalize(vN); vec2 q=abs(n.y)>.5?vP.xz:abs(n.x)>.5?vP.zy:vP.xy;
  float sun=sunlight(n,vS); float lamp=lamplight(vP,n); float shade=1.-sun;
  float turned=abs(n.x)>.5?.5:0.;
  float one=pen((q.x+q.y)*.7071, shade*(.85+turned*.3)); float two=abs(n.x)>.5?pen((q.x-q.y)*.7071,shade*.55):0.;
  float ink=max(one,two*.7);
  vec3 day=mix(uPaper*uTint,uPaper*vec3(.925,.91,.89),shade)*(1.-corner(vP,n)*vec3(.055,.065,.08)); day=mix(day,uInk,ink*.62);
  // After dark it's a scratchboard: the light is what's drawn.
  float glow=clamp(lamp,0.,1.); vec3 night=mix(uDark,uWarm*vec3(1.,.86,.7),glow*glow*.3); night=mix(night,uWarm,pen((q.x+q.y)*.7071,.15+glow*1.1)*(.04+glow*.36));
  vec3 c=mix(night,day,uDay);
  if(uHover.x<uHover.z&&vP.x>uHover.x&&vP.x<uHover.z&&vP.z>uHover.y&&vP.z<uHover.w&&abs(n.y)>.5&&vP.y<.1) c=mix(c,mix(uWarm,uInk,uDay*.8),.14);
  if(uGround>.5){ vec2 g=abs(fract(vP.xz+.5)-.5); float fw=length(fwidth(vP.xz))*.7; float dot_=1.-smoothstep(uPx*fw*.7,uPx*fw*1.3,length(g)); dot_*=clamp(.12/fw,0.,1.);
    bool in_=vP.x>-21.&&vP.x<21.&&vP.z>-15.&&vP.z<16.; if(!in_) c=mix(c,mix(uWarm,uInk,uDay),dot_*.3);
    float far=smoothstep(38.,80.,length(vP.xz)); c=mix(c,mix(uDark,uPaper*uTint,uDay),far); }
  o=vec4(c,1.); }`;

const LINE_V = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in float late; uniform mat4 uView; ${RISE}
void main(){ vec3 q=p; q.y*=up(late); gl_Position=uView*vec4(q,1.); gl_Position.z-=.00012*gl_Position.w; }`;
const LINE_F = `#version 300 es
precision highp float; uniform vec3 uInk, uWarm; uniform float uDay; out vec4 o; void main(){ o=vec4(mix(uWarm*.75,uInk,uDay),mix(.5,.85,uDay)); }`;

const HUNG_V = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 uv; uniform mat4 uView, uSun; uniform vec3 uN; uniform float uLate; ${RISE}
out vec2 vU; out vec3 vP; out vec4 vS; void main(){ vec3 q=p; q.y*=up(uLate); vU=uv; vP=q; vS=uSun*vec4(q,1.); gl_Position=uView*vec4(q,1.); gl_Position.z-=.00006*gl_Position.w; }`;
const HUNG_F = `#version 300 es
precision highp float; in vec2 vU; in vec3 vP; in vec4 vS; out vec4 o; uniform sampler2D uPic; uniform vec3 uN, uTint, uWarm, uInk; uniform float uWords, uSeen;
${LIGHT}
void main(){ vec4 t=texture(uPic,vU); float s=sunlight(uN,vS); float l=clamp(lamplight(vP,uN),0.,1.);
  if(uWords>.5){ o=vec4(mix(mix(uWarm,vec3(1.,.95,.87),l),uInk*.35,uDay),t.a*uSeen); if(o.a<.01) discard; return; }
  vec3 day=t.rgb*mix(vec3(.86,.85,.86),uTint,s); vec3 night=t.rgb*(vec3(1.,.87,.7)*l*1.05+.03);
  o=vec4(mix(night,day,uDay),uSeen); }`;
const CAST_V = `#version 300 es
layout(location=0) in vec3 p; layout(location=2) in float late; uniform mat4 uSun; ${RISE}
void main(){ vec3 q=p; q.y*=up(late); gl_Position=uSun*vec4(q,1.); }`;
const CAST_F = `#version 300 es
precision lowp float; void main(){}`;

const hex = (v: string) => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16) / 255);

/** Where the sun is at an hour of the day: up in the east at six, south at its highest, down in the west by half past seven. */
export function sunAt(hour: number) {
  const t = (hour - 6) / 13.5;
  const high = Math.sin(clamp(t, 0, 1) * Math.PI) * 54 + 5;
  const turn = mix(14, 166, clamp(t, 0, 1));
  const flat = Math.cos(high * RAD);
  const day = smooth((hour - 5.4) / 1.1) * (1 - smooth((hour - 19) / 1.1));
  return { to: [flat * Math.cos(turn * RAD), Math.sin(high * RAD), flat * Math.sin(turn * RAD)] as const, day, low: hour < 12 ? 0.6 * (1 - clamp((high - 6) / 26)) : 1 - clamp((high - 8) / 40) };
}

export function createBuilding(canvas: HTMLCanvasElement, opts: { still: boolean; onFrame: (project: (x: number, y: number, z: number) => [number, number] | null, settled: boolean) => void; onArrive: () => void }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const program = (v: string, f: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    const spots = new Map<string, WebGLUniformLocation | null>();
    return { p, at: (n: string) => (spots.has(n) ? spots.get(n)! : (spots.set(n, gl.getUniformLocation(p, n)), spots.get(n)!)) };
  };
  const solid = program(SOLID_V, SOLID_F);
  const line = program(LINE_V, LINE_F);
  const hang = program(HUNG_V, HUNG_F);
  const cast = program(CAST_V, CAST_F);

  // The geometry: boxes for what stands, and the lines of their edges.
  const tri: number[] = [];
  const lines: number[] = [];
  const late = (x: number, z: number) => clamp(Math.hypot(x + 14, z - 15) / 48);
  const face = (a: number[], b: number[], c: number[], d: number[], n: number[], l: number) => {
    for (const v of [a, b, c, a, c, d]) tri.push(...v, ...n, l);
  };
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, edges = true, l = late(x + w / 2, z + d / 2)) => {
    const [X, Y, Z] = [x + w, y + h, z + d];
    const c = [[x, y, z], [X, y, z], [X, y, Z], [x, y, Z], [x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]];
    face(c[7], c[6], c[5], c[4], [0, 1, 0], l);
    face(c[3], c[2], c[6], c[7], [0, 0, 1], l);
    face(c[1], c[0], c[4], c[5], [0, 0, -1], l);
    face(c[2], c[1], c[5], c[6], [1, 0, 0], l);
    face(c[0], c[3], c[7], c[4], [-1, 0, 0], l);
    if (edges) for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) lines.push(...c[a], l, ...c[b], l);
  };
  for (const b of build()) box(b.x, b.y, b.z, b.w, b.h, b.d);
  const wallZ = (r: Room) => r.z + THICK / 2;
  for (const r of rooms) for (const h of r.hung) if (h.src && !h.bare) box(r.x + r.w / 2 + h.x - h.w / 2 - 0.03, h.y - h.h / 2 - 0.03, wallZ(r), h.w + 0.06, h.h + 0.06, 0.07, true, late(r.x + r.w / 2, r.z));
  // Paper trees, as on a model.
  const g = (1 + Math.sqrt(5)) / 2;
  const ico = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(v => v.map(n => n / Math.hypot(1, g)));
  const sides = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (const [x, z, r] of trees) {
    const l = late(x, z);
    box(x - 0.06, 0, z - 0.06, 0.12, r * 1.4, 0.12, true, l);
    const at = ico.map(([a, b, c]) => [x + (a * Math.cos(x) - c * Math.sin(x)) * r, r * 2.1 + b * r * 1.15, z + (a * Math.sin(x) + c * Math.cos(x)) * r]);
    for (const s of sides) {
      const [a, b, c] = s.map(i => at[i]);
      const n = [0, 1, 2].map(i => (a[i] + b[i] + c[i]) / 3 - [x, r * 2.1, z][i]);
      const k = Math.hypot(...n);
      for (const v of [a, b, c]) tri.push(...v, ...n.map(q => q / k), l);
      for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) if (s[i] < s[j]) lines.push(...at[s[i]], l, ...at[s[j]], l);
    }
  }
  const groundAt = tri.length / 7;
  const G = 130;
  face([-G, 0, G], [G, 0, G], [G, 0, -G], [-G, 0, -G], [0, 1, 0], 0);

  const upload = (data: number[], layout: [number, number][], stride: number) => {
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    let off = 0;
    for (const [loc, size] of layout) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, off * 4);
      off += size;
    }
    return vao;
  };
  const solidVao = upload(tri, [[0, 3], [1, 3], [2, 1]], 7);
  const lineVao = upload(lines, [[0, 3], [1, 1]], 4);

  // What hangs on the walls.
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  type Piece = { room: Room; h: Hung; index: number; vao: WebGLVertexArrayObject; tex: WebGLTexture; n: number[]; film?: HTMLVideoElement; ready: number };
  const paint = (tex: WebGLTexture, from: TexImageSource, repeat = false, mips = true) => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  };
  const write = (h: Hung) => {
    const c = document.createElement('canvas');
    const k = h.flat ? 130 : 340;
    c.width = h.w * k;
    c.height = h.h * k;
    const ctx = c.getContext('2d')!;
    ctx.textBaseline = 'top';
    let y = 0;
    const set = (text: string, weight: string, family: string, size: number, lead: number) => {
      ctx.font = `${weight} ${size}px ${family}`;
      let row = '';
      for (const word of [...text.split(' '), '']) {
        if (word && ctx.measureText(`${row} ${word}`).width < c.width || !row) row = row ? `${row} ${word}` : word;
        else {
          ctx.fillText(row, 0, y);
          y += size * lead;
          row = word;
        }
      }
      if (row) ctx.fillText(row, 0, y);
    };
    if (h.flat) set(h.words!.title, h.lean ? 'italic 400' : '400', '"Wow Newsreader", Georgia, serif', h.flat * k, 1.04);
    else {
      set(h.words!.title, '420', '"Wow Newsreader", Georgia, serif', 0.3 * k, 1.08);
      y += 0.1 * k;
      if (h.words!.says) set(h.words!.says, '400', 'Geist, system-ui, sans-serif', 0.138 * k, 1.42);
    }
    return c;
  };
  const pieces: Piece[] = [];
  let gone = false;
  let raf = 0;
  const wake = () => {
    if (!raf && !gone) raf = requestAnimationFrame(frame);
  };
  for (const room of rooms)
    room.hung.forEach((h, index) => {
      const cx = room.x + room.w / 2 + h.x;
      const z = wallZ(room) + (h.src && !h.bare ? 0.075 : 0.01);
      const [u, v] = h.tiles ? [h.w / h.tiles, h.h / h.tiles] : [1, 1];
      const [l, r] = [cx - h.w / 2, cx + h.w / 2];
      const q = h.flat
        ? [l, 0.01, room.z + h.y + h.h / 2, 0, 0, r, 0.01, room.z + h.y + h.h / 2, 1, 0, l, 0.01, room.z + h.y - h.h / 2, 0, 1, r, 0.01, room.z + h.y - h.h / 2, 1, 1]
        : [l, h.y - h.h / 2, z, 0, 0, r, h.y - h.h / 2, z, u, 0, l, h.y + h.h / 2, z, 0, v, r, h.y + h.h / 2, z, u, v];
      const piece: Piece = { room, h, index, vao: upload(q, [[0, 3], [1, 2]], 5), tex: gl.createTexture()!, n: h.flat ? [0, 1, 0] : [0, 0, 1], ready: 0 };
      pieces.push(piece);
      if (h.src) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (gone) return;
          paint(piece.tex, img, !!h.tiles);
          piece.ready = performance.now();
          wake();
        };
        img.src = h.src;
      } else
        void Promise.all([document.fonts.load('420 40px "Wow Newsreader"'), document.fonts.load('italic 400 40px "Wow Newsreader"'), document.fonts.load('400 20px Geist')]).catch(() => {}).then(() => {
          if (gone) return;
          paint(piece.tex, write(h));
          piece.ready = performance.now();
          wake();
        });
      if (h.film && !opts.still) {
        const film = document.createElement('video');
        Object.assign(film, { src: h.film, muted: true, loop: true, playsInline: true, preload: 'none', crossOrigin: 'anonymous' });
        piece.film = film;
      }
    });

  // The sun's own view, for shadows.
  const SIZE = 3072;
  const depth = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIZE, SIZE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const shade = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, shade);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const size = () => ({ w: canvas.clientWidth || 1, h: canvas.clientHeight || 1 });
  const tall = () => size().w < size().h * 0.9;
  const CORNERS = [[-25.2, 0, -15], [25.2, 8, -15], [-25.2, 0, 18.6], [25.2, 0, 16], [25.2, 0, -15], [-25.2, 5.8, -5]];
  /** The whole building, as near as it can be with every corner in view, clear of the name at the top. */
  const whole = (flat: boolean): Shot => {
    const s: Shot = { x: 0, y: flat ? 0 : 1, z: 1, away: 60, pitch: flat ? 90 : tall() ? 50 : 45, yaw: flat ? 0 : tall() ? 62 : 30, fov: flat ? 14 : 24 };
    const { w, h } = size();
    const room = tall() ? [0.96, 0.66] : [0.96, 0.88];
    for (let i = 0; i < 30; i++) {
      const m = mul(lens(s.fov, w / h, 1, 900), seenFrom(s));
      const most = Math.max(...CORNERS.map(([x, y, z]) => {
        const k = m[3] * x + m[7] * y + m[11] * z + m[15];
        return Math.max(Math.abs((m[0] * x + m[4] * y + m[8] * z + m[12]) / k) / room[0], Math.abs((m[1] * x + m[5] * y + m[9] * z + m[13]) / k) / room[1]);
      }));
      s.away *= mix(1, most, 0.8);
    }
    // Lower in the window, under the name.
    s.y += s.away * Math.tan((s.fov * RAD) / 2) * (flat ? 0 : tall() ? 0.04 : 0.07);
    return s;
  };
  const shotOf = (look: Look): Shot => {
    const r = rooms.find(q => q.id === look.room);
    if (!r) return whole(false);
    const { w, h } = size();
    const aspect = w / h;
    // Wide enough to see the side walls come toward you.
    const fov = aspect < 0.9 ? 60 : clamp((Math.atan(Math.min(r.w * 1.2, r.span + 6) / aspect / 2 / (r.d - 0.9)) * 2) / RAD, 42, 62);
    const near = Math.tan((fov * RAD) / 2) * 2;
    const p = look.piece === undefined ? undefined : r.hung[look.piece];
    const cx = r.x + r.w / 2;
    if (p) return { x: cx + p.x, y: p.y, z: wallZ(r), away: Math.max(p.h / near, p.w / near / aspect) * 1.16 + 0.1, pitch: 0, yaw: 0, fov };
    const main = r.hung.filter(q => q.src && !q.bare).sort((a, b) => b.w * b.h - a.w * a.h)[0];
    // On a phone a room starts at its main picture, or the first four of many, and you slide along the wall from there.
    const many = r.hung.filter(q => q.src && !q.bare).length > 6;
    const x = aspect < 0.9 ? cx + (main?.x ?? 0.3) + (many ? 0.97 : 0) : cx;
    const away = aspect < 0.9 ? clamp((many ? 4 : (main?.w ?? 3) + 0.5) / near / aspect, 3, r.d - 0.9) : r.d - 0.9;
    return { x, y: Math.min(r.high / 2 + 0.05, 2.2), z: wallZ(r), away, pitch: 2.5, yaw: 0, fov };
  };

  let look: Look = {};
  let from: Shot = whole(true);
  let to: Shot = from;
  let cur: Shot = { ...from };
  let start = 0;
  let ms = 1;
  let path: 'straight' | 'down' | 'up' | 'over' = 'straight';
  let rise = opts.still ? 1 : 0;
  let arriving = !opts.still;
  let began = 0;
  let hour = 10;
  let hourTo = 10;
  let hover: Room | null = null;
  let stale = true;
  const lean = { x: 0, y: 0, tx: 0, ty: 0, drag: 0, dragTo: 0, slide: 0, slideTo: 0 };
  const seen = new Map<Piece, number>();
  if (opts.still) cur = from = to = whole(false);

  const fly = (next: Shot, how: typeof path, time: number) => {
    from = { ...cur };
    to = next;
    path = how;
    ms = opts.still ? 1 : time;
    start = performance.now();
    wake();
  };
  const along = (t: number): Shot => {
    const k = smooth(t);
    const blend = (kx: number, kd: number, kp: number): Shot => ({
      x: mix(from.x, to.x, kx),
      y: mix(from.y, to.y, kx),
      z: mix(from.z, to.z, kx),
      away: Math.exp(mix(Math.log(from.away), Math.log(to.away), kd)),
      pitch: mix(from.pitch, to.pitch, kp),
      yaw: mix(from.yaw, to.yaw, kp),
      fov: mix(from.fov, to.fov, k),
    });
    // Into a room, it comes down over the wall and only then looks level. Out again is the same shot backward.
    if (path === 'down') return blend(smooth(t / 0.72), smooth(t / 0.86), smooth((t - 0.22) / 0.78));
    if (path === 'up') return blend(smooth((t - 0.28) / 0.72), smooth((t - 0.14) / 0.86), smooth(t / 0.78));
    if (path === 'over') {
      // Looks down first, which carries it up over the walls, then crosses, then looks level again.
      const m = smooth((t - 0.18) / 0.64);
      const s = blend(m, m, k);
      s.pitch += smooth(t / 0.36) * (1 - smooth((t - 0.64) / 0.36)) * 52;
      s.away += smooth((t - 0.14) / 0.34) * (1 - smooth((t - 0.5) / 0.34)) * 14;
      return s;
    }
    return blend(k, k, k);
  };

  let matrix: M4 = moved(0, 0, 0);
  const project = (x: number, y: number, z: number): [number, number] | null => {
    const m = matrix;
    const k = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (k <= 0.1) return null;
    const { w, h } = size();
    return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / k / 2 + 0.5) * w, (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / k / 2) * h];
  };
  /** The eye, and the way a spot on the canvas looks from it. */
  const ray = (px: number, py: number) => {
    const { w, h } = size();
    const s = cur;
    const t = Math.tan((s.fov * RAD) / 2);
    const [a, b] = [(px / w - 0.5) * 2 * t * (w / h), (0.5 - py / h) * 2 * t];
    const [p, q] = [s.pitch * RAD, (s.yaw + lean.drag) * RAD];
    const spin = (x: number, y: number, z: number): [number, number, number] => {
      const y1 = y * Math.cos(p) + z * Math.sin(p);
      const z1 = -y * Math.sin(p) + z * Math.cos(p);
      return [x * Math.cos(q) - z1 * Math.sin(q), y1, x * Math.sin(q) + z1 * Math.cos(q)];
    };
    const e = spin(0, 0, s.away);
    return { eye: [e[0] + s.x + lean.slide, e[1] + s.y, e[2] + s.z], way: spin(a, b, -1) };
  };

  const common = (p: ReturnType<typeof program>, sunM: M4, sun: ReturnType<typeof sunAt>) => {
    gl.useProgram(p.p);
    gl.uniformMatrix4fv(p.at('uView'), false, matrix);
    gl.uniformMatrix4fv(p.at('uSun'), false, sunM);
    gl.uniform1f(p.at('uRise'), rise);
    gl.uniform1f(p.at('uDay'), sun.day);
    gl.uniform3fv(p.at('uTo'), sun.to);
    gl.uniform3fv(p.at('uInk'), hex('#7a5136'));
    gl.uniform3fv(p.at('uPaper'), hex('#fbf9f4'));
    gl.uniform3fv(p.at('uDark'), hex('#0f0b08'));
    gl.uniform3fv(p.at('uWarm'), hex('#f0c48c'));
    gl.uniform3f(p.at('uTint'), 1, mix(1, 0.925, sun.low), mix(1, 0.84, sun.low));
    gl.uniform1i(p.at('uShadow'), 1);
    gl.uniform4fv(p.at('uRooms'), rooms.flatMap(r => [r.x, r.z, r.x + r.w, r.z + r.d]));
    gl.uniform1fv(p.at('uLamp'), rooms.map(r => (r === hover ? 1.25 : 0.92)));
  };

  function frame(now: number) {
    raf = 0;
    if (gone || !gl) return;
    const { w, h } = size();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    let busy = false;
    if (arriving) {
      began ||= now;
      const t = (now - began - 900) / 3400;
      rise = clamp(t * 1.05);
      stale = true;
      busy = true;
      const k = smooth(t);
      const [a, b] = [whole(true), whole(false)];
      cur = { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k), pitch: mix(a.pitch, b.pitch, k), yaw: mix(a.yaw, b.yaw, k), fov: mix(a.fov, b.fov, k), away: 0 };
      // Keeps its size as the lens changes.
      cur.away = mix(a.away * Math.tan((a.fov * RAD) / 2), b.away * Math.tan((b.fov * RAD) / 2), k) / Math.tan((cur.fov * RAD) / 2);
      if (t >= 1) {
        arriving = false;
        rise = 1;
        cur = from = to = b;
        opts.onArrive();
      }
    } else {
      const t = clamp((now - start) / ms);
      cur = t < 1 ? along(t) : { ...to };
      busy = t < 1;
    }
    const settled = !busy;
    if (Math.abs(hourTo - hour) > 0.004) {
      hour += (hourTo - hour) * (opts.still ? 1 : 0.16);
      stale = busy = true;
    } else if (hour !== hourTo) {
      hour = hourTo;
      stale = true;
    }
    for (const a of ['x', 'y'] as const) {
      const want = a === 'x' ? lean.tx : lean.ty;
      if (Math.abs(want - lean[a]) > 0.002) {
        lean[a] += (want - lean[a]) * 0.08;
        busy = true;
      }
    }
    if (Math.abs(lean.dragTo - lean.drag) > 0.02) {
      lean.drag += (lean.dragTo - lean.drag) * 0.14;
      busy = true;
    }
    if (Math.abs(lean.slideTo - lean.slide) > 0.003) {
      lean.slide += (lean.slideTo - lean.slide) * 0.18;
      busy = true;
    }
    const inside = !!look.room;
    const view: Shot = { ...cur, x: cur.x + lean.slide, yaw: cur.yaw + lean.drag + lean.x * (inside ? 2.2 : 1.6), pitch: cur.pitch + lean.y * (inside ? 1 : 0.8) };
    matrix = mul(lens(view.fov, w / h, Math.max(0.25, view.away - 55), 420), seenFrom(view));

    const sun = sunAt(hour);
    const R = 34;
    const sunPitch = Math.asin(sun.to[1]);
    const sunYaw = Math.atan2(-sun.to[0], sun.to[2]);
    const sunM = mul(m4(1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / 60, 0, 0, 0, -1, 1), mul(moved(0, 0, -60), mul(tipped(sunPitch), turned(sunYaw))));
    gl.enable(gl.DEPTH_TEST);
    if (stale) {
      stale = false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, shade);
      gl.viewport(0, 0, SIZE, SIZE);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(cast.p);
      gl.uniformMatrix4fv(cast.at('uSun'), false, sunM);
      gl.uniform1f(cast.at('uRise'), rise);
      gl.bindVertexArray(solidVao);
      gl.drawArrays(gl.TRIANGLES, 0, groundAt);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    // The sky, which only shows over the walls from inside: pale blue by day, peach toward evening.
    const clear = hex('#e9eff0');
    const [pa, dk] = [hex('#f7dcc0').map((v, i) => mix(clear[i], v, sun.low)), hex('#0f0b08')];
    gl.clearColor(mix(dk[0], pa[0], sun.day), mix(dk[1], pa[1], sun.day), mix(dk[2], pa[2], sun.day), 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, depth);
    gl.activeTexture(gl.TEXTURE0);
    common(solid, sunM, sun);
    gl.uniform1f(solid.at('uPx'), dpr);
    gl.uniform4f(solid.at('uHover'), ...(hover && !inside ? ([hover.x, hover.z, hover.x + hover.w, hover.z + hover.d] as const) : ([1, 0, 0, 0] as const)));
    gl.bindVertexArray(solidVao);
    gl.uniform1f(solid.at('uGround'), 0);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1, 1);
    if (rise > 0.001) gl.drawArrays(gl.TRIANGLES, 0, groundAt);
    gl.polygonOffset(3, 3);
    gl.uniform1f(solid.at('uGround'), 1);
    gl.drawArrays(gl.TRIANGLES, groundAt, 6);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    common(line, sunM, sun);
    gl.bindVertexArray(lineVao);
    gl.drawArrays(gl.LINES, 0, lines.length / 4);
    common(hang, sunM, sun);
    for (const p of pieces) {
      if (!p.ready) continue;
      const on = !!p.film && p.room.id === look.room;
      if (p.film) {
        if (on && p.film.paused) void p.film.play().catch(() => {});
        if (!on && !p.film.paused) p.film.pause();
        if (on && p.film.readyState >= 2) {
          paint(p.tex, p.film, false, true);
          busy = true;
        }
      }
      const there = opts.still ? 1 : clamp((now - p.ready) / 600);
      const l = late(p.room.x + p.room.w / 2, p.room.z);
      // The names on the floors are for reading from above; the inscription in the court stays.
      const standing = p.h.flat ? smooth((rise - 0.35) / 0.4) * (p.h.lean ? 1 : tall() ? 0 : smooth((cur.pitch - 10) / 22)) : 1;
      if (there < 1) busy = true;
      gl.bindTexture(gl.TEXTURE_2D, p.tex);
      gl.uniform3fv(hang.at('uN'), p.n);
      gl.uniform1f(hang.at('uLate'), l);
      gl.uniform1f(hang.at('uWords'), p.h.words ? 1 : 0);
      gl.uniform1f(hang.at('uSeen'), there * standing);
      gl.bindVertexArray(p.vao);
      if (rise > 0.02) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    seen.clear();
    gl.disable(gl.BLEND);
    opts.onFrame(project, settled && !arriving);
    if (busy) wake();
  }

  return {
    wake,
    size() {
      if (arriving) return wake();
      from = to = shotOf(look);
      cur = { ...to };
      start = 0;
      wake();
    },
    go(next: Look) {
      if (arriving) {
        arriving = false;
        rise = 1;
        stale = true;
        opts.onArrive();
      }
      const a = rooms.find(r => r.id === look.room);
      const b = rooms.find(r => r.id === next.room);
      const same = a === b;
      look = next;
      lean.dragTo = lean.slideTo = 0;
      const far = a && b ? Math.abs(a.x + a.w / 2 - b.x - b.w / 2) : 0;
      if (same) fly(shotOf(next), 'straight', 900);
      else if (!a) fly(shotOf(next), 'down', 2300);
      else if (!b) fly(shotOf(next), 'up', 1900);
      else if (isNext(a, b)) fly(shotOf(next), 'straight', 1300 + far * 45);
      else fly(shotOf(next), 'over', 2400);
    },
    skip() {
      if (arriving && began) began = Math.min(began, performance.now() - 2600);
    },
    at(h: number, jump = false) {
      hourTo = h;
      if (jump) {
        hour = h;
        stale = true;
      }
      wake();
    },
    point(x: number, y: number) {
      const { w, h } = size();
      lean.tx = (x / w - 0.5) * 2;
      lean.ty = (y / h - 0.5) * 2;
      wake();
    },
    /** A drag: around the building from outside, along the wall from inside. */
    turn(by: number) {
      const r = rooms.find(q => q.id === look.room);
      if (r) {
        if (look.piece !== undefined) return;
        const perMeter = size().h / (2 * Math.tan((to.fov * RAD) / 2) * to.away);
        const reach = Math.max(0, r.w / 2 - (size().w / perMeter) * 0.4);
        const mid = to.x - r.x - r.w / 2;
        lean.slideTo = clamp(lean.slideTo - by / perMeter, Math.min(0, -reach - mid), Math.max(0, reach - mid));
        return wake();
      }
      lean.dragTo = clamp(lean.dragTo + by * 0.16, -70, 70);
      wake();
    },
    hover(id?: string) {
      const r = rooms.find(q => q.id === id) ?? null;
      if (r === hover) return;
      hover = r;
      wake();
    },
    /** What's under a spot: a room from above, or something on the wall from inside. */
    pick(x: number, y: number): Look {
      const { eye, way } = ray(x, y);
      const r = rooms.find(q => q.id === look.room);
      if (r) {
        const t = (wallZ(r) - eye[2]) / way[2];
        const [px, py] = [eye[0] + way[0] * t - r.x - r.w / 2, eye[1] + way[1] * t];
        const piece = r.hung.findIndex(h => h.src && !h.bare && Math.abs(px - h.x) < h.w / 2 && Math.abs(py - h.y) < h.h / 2);
        return { room: r.id, piece: piece < 0 ? undefined : piece };
      }
      const t = -eye[1] / way[1];
      const [px, pz] = [eye[0] + way[0] * t, eye[2] + way[2] * t];
      return { room: rooms.find(q => px > q.x && px < q.x + q.w && pz > q.z && pz < q.z + q.d)?.id };
    },
    stop() {
      gone = true;
      cancelAnimationFrame(raf);
      for (const p of pieces) if (p.film) {
        p.film.pause();
        p.film.removeAttribute('src');
        p.film.load();
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
