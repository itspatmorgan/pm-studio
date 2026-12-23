import { useEffect, useRef, useState } from 'react';
import { ART } from './SublimeUI';
import { PRISM_FRAGMENT, PRISM_VERTEX } from './prismShader';

/** ADÉ at work: its prism as turning glass over the light it casts. Where WebGL is missing, ADÉ's still art stands in. */
export function AdePrism({ reduced = false }: { reduced?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState(false);
  useEffect(() => {
    // Each mount gets a context of its own, on a canvas of its own, and gives it back when it leaves.
    const host = ref.current!, canvas = host.cloneNode() as HTMLCanvasElement;
    host.after(canvas); host.style.display = 'none';
    const done = () => { canvas.remove(); host.style.display = ''; };
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!gl) { setStill(true); return done; }
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, PRISM_VERTEX], [gl.FRAGMENT_SHADER, PRISM_FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    const release = () => { gl.getExtension('WEBGL_lose_context')?.loseContext(); done(); };
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { setStill(true); return release; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(corner); gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(gl.getUniformLocation(program, 'size'), canvas.width, canvas.height);
    const time = gl.getUniformLocation(program, 'time');
    const draw = (seconds: number) => { gl.uniform1f(time, seconds); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    let frame = 0;
    const start = performance.now(), tick = (now: number) => { draw(1.2 + (now - start) / 1000); frame = requestAnimationFrame(tick); };
    if (reduced) draw(1.2); else frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); release(); };
  }, [reduced]);
  if (still) return <img src={ART.ade} alt="" draggable={false} className="sb-art sb-working-art" />;
  return <div className="sb-prism" aria-hidden="true"><canvas ref={ref} width={1000} height={520} /></div>;
}
