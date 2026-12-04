import { ExpoWebGLRenderingContext, GLView } from 'expo-gl';
import { useEffect, useRef } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';

import type { HouseProject } from '@/types/house';

import { houseBounds } from './HouseRenderer';

interface HouseGLViewProps {
  house: HouseProject;
  height?: number;
}

/**
 * Expo GL multi-room house preview (box geometry).
 * Dollhouse: orbit camera. Walkthrough: first-person eye.
 * Not GLB meshes — replaceable renderer later.
 */
export function HouseGLView({ house, height = 300 }: HouseGLViewProps) {
  const houseRef = useRef(house);
  const glRef = useRef<ExpoWebGLRenderingContext | null>(null);
  const sizeRef = useRef({ width: 1, height: 1 });

  useEffect(() => {
    houseRef.current = house;
    if (glRef.current) drawHouse(glRef.current, houseRef.current, sizeRef.current);
  }, [house]);

  return (
    <View
      style={[styles.wrap, { height }]}
      onLayout={(e: LayoutChangeEvent) => {
        sizeRef.current = {
          width: e.nativeEvent.layout.width,
          height: e.nativeEvent.layout.height,
        };
        if (glRef.current) drawHouse(glRef.current, houseRef.current, sizeRef.current);
      }}
    >
      <GLView
        style={StyleSheet.absoluteFill}
        onContextCreate={(gl) => {
          glRef.current = gl;
          drawHouse(gl, houseRef.current, sizeRef.current);
        }}
      />
    </View>
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized;
  const value = Number.parseInt(full || 'EAF5FF', 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

function drawHouse(
  gl: ExpoWebGLRenderingContext,
  house: HouseProject,
  size: { width: number; height: number },
) {
  const width = Math.max(1, Math.floor(size.width));
  const height = Math.max(1, Math.floor(size.height));
  gl.viewport(0, 0, width, height);
  const night = house.lighting.mode === 'night';
  const bg = hexToRgb(night ? '#1B2735' : '#F4F9FF');
  gl.clearColor(bg[0], bg[1], bg[2], 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);

  const vertSrc = `
    attribute vec3 position;
    attribute vec3 color;
    varying vec3 vColor;
    uniform mat4 uMVP;
    void main() {
      vColor = color;
      gl_Position = uMVP * vec4(position, 1.0);
    }
  `;
  const fragSrc = `
    precision mediump float;
    varying vec3 vColor;
    uniform float uAmbient;
    void main() {
      gl_FragColor = vec4(vColor * uAmbient, 1.0);
    }
  `;

  const vert = compile(gl, gl.VERTEX_SHADER, vertSrc);
  const frag = compile(gl, gl.FRAGMENT_SHADER, fragSrc);
  const program = gl.createProgram();
  if (!program || !vert || !frag) return;
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.useProgram(program);

  const vertices: number[] = [];
  const visibleFloors = new Set(house.floors.filter((f) => f.visible).map((f) => f.id));

  for (const room of house.rooms) {
    if (!visibleFloors.has(room.floorId)) continue;
    const floor = house.floors.find((f) => f.id === room.floorId);
    const y0 = floor?.elevationM ?? 0;
    const h = Math.max(0.05, room.ceilingHeightM);
    const { x, z, width: rw, depth: rd } = room.footprint;
    const wall = hexToRgb(room.wallColour);
    const fl = hexToRgb(room.floorColour);
    const cl = hexToRgb(room.ceilingColour);
    // Floor
    pushQuad(vertices, [x, y0, z], [x + rw, y0, z], [x + rw, y0, z + rd], [x, y0, z + rd], fl);
    if (h > 0.2) {
      // Ceiling
      pushQuad(
        vertices,
        [x, y0 + h, z],
        [x, y0 + h, z + rd],
        [x + rw, y0 + h, z + rd],
        [x + rw, y0 + h, z],
        cl,
      );
      // Walls (simple open top boxes)
      pushQuad(vertices, [x, y0, z], [x + rw, y0, z], [x + rw, y0 + h, z], [x, y0 + h, z], wall);
      pushQuad(
        vertices,
        [x, y0, z + rd],
        [x, y0 + h, z + rd],
        [x + rw, y0 + h, z + rd],
        [x + rw, y0, z + rd],
        dim(wall, 0.9),
      );
      pushQuad(vertices, [x, y0, z], [x, y0, z + rd], [x, y0 + h, z + rd], [x, y0 + h, z], dim(wall, 0.85));
      pushQuad(
        vertices,
        [x + rw, y0, z],
        [x + rw, y0 + h, z],
        [x + rw, y0 + h, z + rd],
        [x + rw, y0, z + rd],
        dim(wall, 0.8),
      );
    }
    for (const item of room.furniture) {
      const colour = hexToRgb(item.colour);
      const fw = item.widthM;
      const fd = item.depthM;
      pushQuad(
        vertices,
        [item.x - fw / 2, y0 + 0.03, item.z - fd / 2],
        [item.x + fw / 2, y0 + 0.03, item.z - fd / 2],
        [item.x + fw / 2, y0 + 0.03, item.z + fd / 2],
        [item.x - fw / 2, y0 + 0.03, item.z + fd / 2],
        colour,
      );
    }
  }

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  const stride = 6 * 4;
  const posLoc = gl.getAttribLocation(program, 'position');
  const colorLoc = gl.getAttribLocation(program, 'color');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(colorLoc);
  gl.vertexAttribPointer(colorLoc, 3, gl.FLOAT, false, stride, 12);

  const ambient =
    (house.lighting.mode === 'night' ? 0.45 : 0.9) *
    (0.7 + house.lighting.ambient * 0.3) *
    (house.lighting.artificial || house.lighting.ceilingLights ? 1.05 : 1);
  gl.uniform1f(gl.getUniformLocation(program, 'uAmbient'), Math.min(1.2, ambient));

  const mvpLoc = gl.getUniformLocation(program, 'uMVP');
  gl.uniformMatrix4fv(mvpLoc, false, buildMVP(house));
  gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 6);
  gl.flush();
  gl.endFrameEXP();
}

function buildMVP(house: HouseProject): Float32Array {
  const b = houseBounds(house);
  const cx = (b.minX + b.maxX) / 2;
  const cz = (b.minZ + b.maxZ) / 2;
  const cam = house.camera;
  if (cam.mode === 'walkthrough') {
    const yaw = (cam.yawDeg * Math.PI) / 180;
    const pitch = (cam.pitchDeg * Math.PI) / 180;
    const eye = [cam.eyeX, cam.eyeY, cam.eyeZ];
    const center = [
      cam.eyeX + Math.sin(yaw) * Math.cos(pitch),
      cam.eyeY + Math.sin(pitch),
      cam.eyeZ + Math.cos(yaw) * Math.cos(pitch),
    ];
    return multiply(perspective(70, 1.2, 0.05, 80), lookAt(eye, center, [0, 1, 0]));
  }
  const yaw = (cam.yawDeg * Math.PI) / 180;
  const pitch = (cam.pitchDeg * Math.PI) / 180;
  const dist = cam.distance;
  const eye = [
    cx + Math.sin(yaw) * Math.cos(pitch) * dist,
    b.maxY * 0.4 + Math.sin(pitch) * dist,
    cz + Math.cos(yaw) * Math.cos(pitch) * dist,
  ];
  return multiply(perspective(48, 1.2, 0.1, 100), lookAt(eye, [cx, b.maxY * 0.25, cz], [0, 1, 0]));
}

function dim(rgb: [number, number, number], f: number): [number, number, number] {
  return [rgb[0] * f, rgb[1] * f, rgb[2] * f];
}

function pushQuad(
  out: number[],
  a: number[],
  b: number[],
  c: number[],
  d: number[],
  color: [number, number, number],
) {
  pushTri(out, a, b, c, color);
  pushTri(out, a, c, d, color);
}

function pushTri(
  out: number[],
  a: number[],
  b: number[],
  c: number[],
  color: [number, number, number],
) {
  for (const p of [a, b, c]) out.push(p[0]!, p[1]!, p[2]!, color[0], color[1], color[2]);
}

function compile(gl: ExpoWebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function perspective(fovyDeg: number, aspect: number, near: number, far: number): number[] {
  const f = 1 / Math.tan((fovyDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
}

function lookAt(eye: number[], center: number[], up: number[]): number[] {
  const z = normalize(sub(eye, center));
  const x = normalize(cross(up, z));
  const y = cross(z, x);
  return [
    x[0]!, y[0]!, z[0]!, 0,
    x[1]!, y[1]!, z[1]!, 0,
    x[2]!, y[2]!, z[2]!, 0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1,
  ];
}

function multiply(a: number[], b: number[]): Float32Array {
  const out = new Float32Array(16);
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      out[i * 4 + j] =
        a[j]! * b[i * 4]! +
        a[4 + j]! * b[i * 4 + 1]! +
        a[8 + j]! * b[i * 4 + 2]! +
        a[12 + j]! * b[i * 4 + 3]!;
    }
  }
  return out;
}

function sub(a: number[], b: number[]) {
  return [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!];
}
function cross(a: number[], b: number[]) {
  return [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
}
function dot(a: number[], b: number[]) {
  return a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
}
function normalize(v: number[]) {
  const len = Math.hypot(v[0]!, v[1]!, v[2]!) || 1;
  return [v[0]! / len, v[1]! / len, v[2]! / len];
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#EAF5FF',
  },
});
