// The WebGL2 plumbing every pattern shares: programs, textures, framebuffers and a full-screen pass.

export type GL = WebGL2RenderingContext;

export interface Program {
  program: WebGLProgram;
  /** Uniform locations, looked up once and cached. */
  u: Record<string, WebGLUniformLocation | null>;
  /** Attribute locations, looked up once and cached. */
  a: Record<string, number>;
}

export const FULLSCREEN_VERT = `#version 300 es
in vec2 aCorner;
void main() { gl_Position = vec4(aCorner, 0.0, 1.0); }`;

export function createProgram(gl: GL, vert: string, frag: string): Program {
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(`${gl.getShaderInfoLog(shader)}\n${numbered(source)}`);
    }
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vert));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link failed');
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const attributes: Record<string, number> = {};
  return {
    program,
    u: new Proxy(uniforms, { get: (cache, name: string) => (name in cache ? cache[name] : (cache[name] = gl.getUniformLocation(program, name))) }),
    a: new Proxy(attributes, { get: (cache, name: string) => (name in cache ? cache[name] : (cache[name] = gl.getAttribLocation(program, name))) }),
  };
}

function numbered(source: string) {
  return source.split('\n').map((line, i) => `${String(i + 1).padStart(3)} ${line}`).join('\n');
}

/** A vertex array holding one triangle that covers the screen. */
export function fullscreenTriangle(gl: GL, program: Program): WebGLVertexArrayObject {
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  buffer(gl, new Float32Array([-1, -1, 3, -1, -1, 3]));
  gl.enableVertexAttribArray(program.a.aCorner);
  gl.vertexAttribPointer(program.a.aCorner, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return vao;
}

export function buffer(gl: GL, data: AllowSharedBufferSource, target: number = gl.ARRAY_BUFFER): WebGLBuffer {
  const b = gl.createBuffer()!;
  gl.bindBuffer(target, b);
  gl.bufferData(target, data, gl.STATIC_DRAW);
  return b;
}

/** Binds float attributes from one interleaved buffer: [name, size] pairs in order. */
export function attributes(gl: GL, program: Program, data: Float32Array, layout: [string, number][], divisor = 0) {
  buffer(gl, data);
  const stride = layout.reduce((sum, [, size]) => sum + size, 0) * 4;
  let offset = 0;
  for (const [name, size] of layout) {
    const loc = program.a[name];
    if (loc >= 0) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset);
      gl.vertexAttribDivisor(loc, divisor);
    }
    offset += size * 4;
  }
}

export interface Target {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

/** A texture to draw into. Float targets need EXT_color_buffer_float, which every WebGL2 browser we serve has. */
export function createTarget(gl: GL, width: number, height: number, format: 'rgba8' | 'rgba16f' | 'rgba32f' = 'rgba8', data: ArrayBufferView | null = null, wrap: number = gl.CLAMP_TO_EDGE): Target {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  let filter: number = gl.LINEAR;
  if (format === 'rgba8') {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  } else {
    gl.getExtension('EXT_color_buffer_float');
    if (format === 'rgba16f') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.FLOAT, data);
    else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, width, height, 0, gl.RGBA, gl.FLOAT, data);
      if (!gl.getExtension('OES_texture_float_linear')) filter = gl.NEAREST;
    }
  }
  textureParams(gl, filter, wrap);
  const framebuffer = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { texture, framebuffer, width, height };
}

export function textureParams(gl: GL, filter: number, wrap: number) {
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
}

export function deleteTarget(gl: GL, target: Target) {
  gl.deleteTexture(target.texture);
  gl.deleteFramebuffer(target.framebuffer);
}

export const hexToRgb = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
