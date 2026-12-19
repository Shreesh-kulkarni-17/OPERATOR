import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/motion';

const VERTEX_SHADER = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_scroll;
uniform float u_velocity;
uniform vec2 u_pointer;
uniform float u_pointerActive;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 frag = v_uv * u_resolution;
  float cellSize = 64.0;

  // Subtle scroll-linked vertical drift on the tactical grid
  vec2 shifted = vec2(frag.x, frag.y + u_scroll * 140.0);
  vec2 gridUv = fract(shifted / cellSize);
  vec2 cellId = floor(shifted / cellSize);

  float lineX = smoothstep(1.2, 0.0, min(gridUv.x, 1.0 - gridUv.x) * cellSize);
  float lineY = smoothstep(1.2, 0.0, min(gridUv.y, 1.0 - gridUv.y) * cellSize);
  float gridLine = max(lineX, lineY);

  // Intersection node pulse
  vec2 cornerDist = min(gridUv, 1.0 - gridUv) * cellSize;
  float nodeDist = length(cornerDist);
  float nodeMask = smoothstep(2.4, 0.4, nodeDist);
  float cellRand = hash21(cellId);
  float nodePulse = 0.5 + 0.5 * sin(u_time * 1.15 + cellRand * 18.0 + u_scroll * 4.0);
  float activeNode = nodeMask * smoothstep(0.62, 0.98, cellRand) * nodePulse;

  // Ambient SOC radial depth
  float amb1 = exp(-length(v_uv - vec2(0.18, 0.80)) * 2.6);
  float amb2 = exp(-length(v_uv - vec2(0.84, 0.22)) * 2.9);

  // Scroll-coupled horizontal telemetry sweep
  float sweepY = fract(u_time * 0.055 + u_scroll * 0.65);
  float sweepBand = exp(-abs(v_uv.y - (1.0 - sweepY)) * 18.0) * (0.35 + u_velocity * 0.65);

  // Pointer proximity field
  float pointerDist = length((v_uv - u_pointer) * vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0));
  float pointerGlow = u_pointerActive * exp(-pointerDist * 4.8);

  vec3 base = vec3(0.0627, 0.0667, 0.0627);       // #101110
  vec3 gridCol = vec3(0.188, 0.192, 0.184);       // #30312F
  vec3 mutedGreen = vec3(0.122, 0.216, 0.0);      // #1F3700
  vec3 acidLime = vec3(0.718, 0.953, 0.420);      // #B7F36B

  vec3 col = base;
  col += mutedGreen * (amb1 * 0.34 + amb2 * 0.22);
  col += gridCol * gridLine * (0.28 + pointerGlow * 0.35 + u_velocity * 0.14);
  col += acidLime * activeNode * (0.28 + u_velocity * 0.25);
  col += acidLime * gridLine * pointerGlow * 0.26;
  col += acidLime * sweepBand * 0.045;
  col += acidLime * pointerGlow * 0.055;

  outColor = vec4(col, 1.0);
}`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * Persistent scroll-aware WebGL2 GLSL background field.
 * Reacts to scroll progress, scroll velocity, and fine-pointer proximity,
 * with static reduced-motion rendering and automatic CSS fallback.
 */
export function LivingBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power',
    });

    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    const posLoc = gl.getAttribLocation(program, 'a_position');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const scrollLoc = gl.getUniformLocation(program, 'u_scroll');
    const velLoc = gl.getUniformLocation(program, 'u_velocity');
    const ptrLoc = gl.getUniformLocation(program, 'u_pointer');
    const ptrActiveLoc = gl.getUniformLocation(program, 'u_pointerActive');

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    let width = 1;
    let height = 1;
    let rafId: number | null = null;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let targetPointerX = 0.5;
    let targetPointerY = 0.5;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let pointerActive = 0;

    function resize() {
      if (!canvas || !gl) return;
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 800;
      const dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.25 : 1.75);
      width = Math.max(1, Math.floor(w * dpr));
      height = Math.max(1, Math.floor(h * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }

    function render(nowMs: number) {
      if (!gl || !program) return;

      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const scrollNorm = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      const deltaY = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollVelocity = Math.min(1, scrollVelocity * 0.88 + deltaY * 0.015);

      pointerX += (targetPointerX - pointerX) * 0.08;
      pointerY += (targetPointerY - pointerY) * 0.08;

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(resLoc, width, height);
      gl.uniform1f(timeLoc, reducedMotion ? 0 : nowMs * 0.001);
      gl.uniform1f(scrollLoc, reducedMotion ? 0 : scrollNorm);
      gl.uniform1f(velLoc, reducedMotion ? 0 : scrollVelocity);
      gl.uniform2f(ptrLoc, pointerX, pointerY);
      gl.uniform1f(ptrActiveLoc, reducedMotion ? 0 : pointerActive);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    function tick(now: number) {
      render(now);
      if (!reducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function start() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (reducedMotion) {
        render(0);
      } else if (!document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    }

    const onMouseMove = (e: MouseEvent) => {
      if (!finePointer || reducedMotion) return;
      targetPointerX = e.clientX / Math.max(1, window.innerWidth);
      targetPointerY = 1 - e.clientY / Math.max(1, window.innerHeight);
      pointerActive = 1;
    };

    const onMouseLeave = () => {
      pointerActive = 0;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        start();
      }
    };

    resize();
    start();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [reducedMotion]);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden soc-grid-bg soc-ambient-bg"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
    </div>
  );
}
