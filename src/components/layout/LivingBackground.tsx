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
  float majorSize = 80.0;
  float minorSize = 20.0;

  // Subtle scroll-linked drift
  vec2 shifted = vec2(frag.x, frag.y + u_scroll * 110.0);
  vec2 majorUv = fract(shifted / majorSize);
  vec2 minorUv = fract(shifted / minorSize);
  vec2 cellId = floor(shifted / majorSize);

  // Crisp 1px architectural blueprint lines
  float lineX = smoothstep(1.0, 0.0, min(majorUv.x, 1.0 - majorUv.x) * majorSize);
  float lineY = smoothstep(1.0, 0.0, min(majorUv.y, 1.0 - majorUv.y) * majorSize);
  float majorGrid = max(lineX, lineY);

  // Subtle 20px micro-dot matrix
  vec2 minorCenter = (minorUv - 0.5) * minorSize;
  float microDot = smoothstep(1.1, 0.2, length(minorCenter));

  // Precision '+' registration crosshairs at major intersections
  vec2 crossOffset = abs(majorUv - 0.5) * majorSize;
  float crossArmX = step(crossOffset.y, 0.7) * step(crossOffset.x, 4.0);
  float crossArmY = step(crossOffset.x, 0.7) * step(crossOffset.y, 4.0);
  float crosshair = max(crossArmX, crossArmY);

  float cellRand = hash21(cellId);
  float pulse = 0.5 + 0.5 * sin(u_time * 1.4 + cellRand * 24.0);
  float activeCross = crosshair * smoothstep(0.76, 0.99, cellRand) * pulse;

  // Clean obsidian radial vignette (zero muddy green haze)
  float centerDist = length(v_uv - vec2(0.5, 0.42));
  float vignette = smoothstep(0.95, 0.15, centerDist);

  // Scroll-coupled thin precision scanline
  float sweepY = fract(u_time * 0.045 + u_scroll * 0.55);
  float sweepBand = exp(-abs(v_uv.y - (1.0 - sweepY)) * 42.0) * (0.25 + u_velocity * 0.75);

  // Fine-pointer architectural spotlight
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  float pointerDist = length((v_uv - u_pointer) * vec2(aspect, 1.0));
  float pointerGlow = u_pointerActive * exp(-pointerDist * 5.2);

  // Subtle film micro-grain so dark surfaces look crisp
  float grain = (hash21(frag + fract(u_time) * 13.7) - 0.5) * 0.014;

  vec3 deepBg = vec3(0.051, 0.055, 0.051);        // #0D0E0D
  vec3 midBg = vec3(0.068, 0.072, 0.068);         // #111211
  vec3 gridCol = vec3(0.135, 0.142, 0.135);       // Crisp subtle #222422
  vec3 dotCol = vec3(0.165, 0.172, 0.165);
  vec3 acidLime = vec3(0.718, 0.953, 0.420);      // #B7F36B

  vec3 col = mix(deepBg, midBg, vignette);
  col += gridCol * majorGrid * (0.36 + pointerGlow * 0.45);
  col += dotCol * microDot * (0.14 + pointerGlow * 0.24);
  col += acidLime * activeCross * (0.22 + u_velocity * 0.25);
  col += acidLime * majorGrid * pointerGlow * 0.22;
  col += acidLime * crosshair * pointerGlow * 0.35;
  col += acidLime * sweepBand * 0.04;
  col += grain;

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
