// One fragment shader over the whole canvas: all either proof needs to draw.
const VERTEX = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';

export type Stage = {
  gl: WebGLRenderingContext;
  set(name: string, ...values: number[]): void;
  /** Puts a picture or the current frame of a video in a slot the shader reads by `name`. */
  picture(name: string, unit: number, from: TexImageSource): void;
  /** Sizes the canvas to its box. Returns its width over its height. */
  fit(sharpness: number): number;
  draw(): void;
  dispose(): void;
};

export function stage(canvas: HTMLCanvasElement, fragment: string, clear = false): Stage | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: clear, powerPreference: 'high-performance' });
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

  const places = new Map<string, WebGLUniformLocation | null>();
  const place = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    return places.get(name)!;
  };
  const textures = new Map<number, WebGLTexture>();

  return {
    gl,
    set(name, ...v) {
      const where = place(name);
      if (!where) return;
      if (v.length === 1) gl.uniform1f(where, v[0]!);
      else if (v.length === 2) gl.uniform2f(where, v[0]!, v[1]!);
      else if (v.length === 3) gl.uniform3f(where, v[0]!, v[1]!, v[2]!);
      else gl.uniform4f(where, v[0]!, v[1]!, v[2]!, v[3]!);
    },
    picture(name, unit, from) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      let texture = textures.get(unit);
      if (!texture) {
        texture = gl.createTexture()!;
        textures.set(unit, texture);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      } else gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, from);
      const where = place(name);
      if (where) gl.uniform1i(where, unit);
    },
    fit(sharpness) {
      const box = canvas.getBoundingClientRect();
      const width = Math.max(2, Math.round(box.width * sharpness));
      const height = Math.max(2, Math.round(box.height * sharpness));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      return width / height;
    },
    draw() {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

export function still() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Whether this is a picture of the view, such as its card, where nothing can be pressed. A view that waits in the dark for a press
 * shows itself lit there, without its sound. */
export const pictured = () => document.documentElement.dataset.previewInert === 'true';
