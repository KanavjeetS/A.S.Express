'use client';

import React, { useEffect, useRef } from 'react';
import { observeVisibility } from '@/src/utils/observeVisibility';

interface AuroraProps {
  colorStops?: [string, string, string];
  speed?: number;
  blend?: number;
  amplitude?: number;
  className?: string;
}

const VERT_SRC = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

uniform float uTime;
uniform float uAmplitude;
uniform float uBlend;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec3 uColor0;
uniform vec3 uColor1;
uniform vec3 uColor2;

out vec4 fragColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
  );
  vec3 m = max(
    0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
    0.0
  );
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec2 mouseOffset = (uMouse - 0.5) * 0.14;

  float n1 = snoise(vec2(uv.x * 1.9 + uTime * 0.09 + mouseOffset.x, uTime * 0.14));
  float n2 = snoise(vec2(uv.x * 3.1 - uTime * 0.07, uv.y * 1.4 + uTime * 0.1 + mouseOffset.y));
  float wave = (n1 * 0.65 + n2 * 0.35) * uAmplitude;

  float band = smoothstep(0.0, uBlend, 0.56 - abs(uv.y - (0.52 + wave * 0.28)));
  float secondary = smoothstep(0.0, uBlend * 1.15, 0.44 - abs(uv.y - (0.34 - wave * 0.22)));

  vec3 colA = mix(uColor0, uColor1, smoothstep(0.15, 0.85, uv.x + n1 * 0.2));
  vec3 colB = mix(uColor1, uColor2, smoothstep(0.1, 0.9, uv.x - n2 * 0.2));

  vec3 color = colA * band * 0.85 + colB * secondary * 0.65;
  float alpha = clamp(band * 0.58 + secondary * 0.42, 0.0, 0.92);
  fragColor = vec4(color * alpha, alpha);
}
`;

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

/**
 * WebGL2 Aurora atmospheric shader background (StrictMode-safe with CSS fallback).
 */
export default function Aurora({
  colorStops = ['#FF4F00', '#0EA5E9', '#F59E0B'],
  speed = 1.0,
  blend = 0.55,
  amplitude = 1.0,
  className = '',
}: AuroraProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<[number, number]>([0.5, 0.5]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });

    if (!gl) return;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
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

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, 'position');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uAmplitude = gl.getUniformLocation(program, 'uAmplitude');
    const uBlend = gl.getUniformLocation(program, 'uBlend');
    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uMouse = gl.getUniformLocation(program, 'uMouse');
    const uColor0 = gl.getUniformLocation(program, 'uColor0');
    const uColor1 = gl.getUniformLocation(program, 'uColor1');
    const uColor2 = gl.getUniformLocation(program, 'uColor2');

    const c0 = hexToRgbTuple(colorStops[0]);
    const c1 = hexToRgbTuple(colorStops[1]);
    const c2 = hexToRgbTuple(colorStops[2]);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      // Soft gradient shader: 1x render resolution is visually near-identical
      // and avoids shading several times more pixels on high-DPI screens.
      const dpr = 1;
      const w = Math.max(1, Math.floor(parent.clientWidth * dpr));
      const h = Math.max(1, Math.floor(parent.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      mouseRef.current = [
        (e.clientX - rect.left) / rect.width,
        1.0 - (e.clientY - rect.top) / rect.height,
      ];
    };

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    resize();

    let rafId = 0;
    let visible = true;
    const start = performance.now();

    const draw = (now: number) => {
      const elapsed = prefersReduced ? 1.2 : ((now - start) / 1000) * speed;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);

      gl.enableVertexAttribArray(posLoc);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uAmplitude, amplitude);
      gl.uniform1f(uBlend, blend);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mouseRef.current[0], mouseRef.current[1]);
      gl.uniform3f(uColor0, c0[0], c0[1], c0[2]);
      gl.uniform3f(uColor1, c1[0], c1[1], c1[2]);
      gl.uniform3f(uColor2, c2[0], c2[1], c2[2]);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    // Render loop only runs while the hero is on screen.
    const frame = (now: number) => {
      draw(now);
      rafId =
        visible && !prefersReduced ? window.requestAnimationFrame(frame) : 0;
    };

    const startLoop = () => {
      if (rafId === 0 && !prefersReduced) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    const stopVisibility = observeVisibility(canvas, (isVisible) => {
      visible = isVisible;
      if (isVisible) startLoop();
    });

    // Draw one frame immediately (also covers prefers-reduced-motion).
    draw(performance.now());
    startLoop();

    return () => {
      stopVisibility();
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, [colorStops, speed, blend, amplitude]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Pure CSS radial fallback underneath in case WebGL is unavailable */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 25% 30%, rgba(255,79,0,0.22), transparent 65%), radial-gradient(ellipse 75% 55% at 78% 60%, rgba(14,165,233,0.18), transparent 65%)',
        }}
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
      />
    </div>
  );
}
