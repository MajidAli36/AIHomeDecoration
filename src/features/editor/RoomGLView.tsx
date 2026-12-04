import { ExpoWebGLRenderingContext, GLView } from 'expo-gl';
import { useEffect, useRef } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';

import { fitRoomCamera, type EditorCameraMode } from '@/features/editor/camera';
import type { EditorSceneState } from '@/types/editor';

interface RoomGLViewProps {
  scene: EditorSceneState;
  /** Full-bleed when omitted / '100%'. */
  height?: number | '100%';
  cameraMode?: EditorCameraMode;
  /** Bump to force a camera reset to the auto-fit pose. */
  cameraResetKey?: number;
  backgroundHex?: string;
}

/**
 * Real OpenGL ES room preview via expo-gl.
 * Auto-fits camera (~30° elevation, 45° azimuth). Soft shadow pads under furniture.
 * Facing walls render with slight transparency for a dollhouse feel.
 */
export function RoomGLView({
  scene,
  height = '100%',
  cameraMode = 'perspective',
  cameraResetKey = 0,
  backgroundHex = '#F0EFEC',
}: RoomGLViewProps) {
  const sceneRef = useRef(scene);
  const glRef = useRef<ExpoWebGLRenderingContext | null>(null);
  const sizeRef = useRef({ width: 1, height: 1 });
  const modeRef = useRef(cameraMode);
  const bgRef = useRef(backgroundHex);

  useEffect(() => {
    sceneRef.current = scene;
    modeRef.current = cameraMode;
    bgRef.current = backgroundHex;
    if (glRef.current) {
      drawRoom(glRef.current, sceneRef.current, sizeRef.current, modeRef.current, bgRef.current);
    }
  }, [scene, cameraMode, cameraResetKey, backgroundHex]);

  return (
    <View
      style={[styles.wrap, height === '100%' ? styles.fill : { height }]}
      onLayout={(e: LayoutChangeEvent) => {
        sizeRef.current = {
          width: e.nativeEvent.layout.width,
          height: e.nativeEvent.layout.height,
        };
        if (glRef.current) {
          drawRoom(glRef.current, sceneRef.current, sizeRef.current, modeRef.current, bgRef.current);
        }
      }}
    >
      <GLView
        style={StyleSheet.absoluteFill}
        onContextCreate={(gl) => {
          glRef.current = gl;
          drawRoom(gl, sceneRef.current, sizeRef.current, modeRef.current, bgRef.current);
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
  const value = Number.parseInt(full, 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

function drawRoom(
  gl: ExpoWebGLRenderingContext,
  scene: EditorSceneState,
  size: { width: number; height: number },
  cameraMode: EditorCameraMode,
  backgroundHex: string,
) {
  const width = Math.max(1, Math.floor(size.width));
  const height = Math.max(1, Math.floor(size.height));
  gl.viewport(0, 0, width, height);

  const bg = hexToRgb(backgroundHex);
  gl.clearColor(bg[0], bg[1], bg[2], 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const vertSrc = `
    attribute vec3 position;
    attribute vec4 color;
    varying vec4 vColor;
    uniform mat4 uMVP;
    void main() {
      vColor = color;
      gl_Position = uMVP * vec4(position, 1.0);
    }
  `;
  const fragSrc = `
    precision mediump float;
    varying vec4 vColor;
    void main() {
      gl_FragColor = vColor;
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

  const wall = hexToRgb(scene.surfaces.wallColour);
  const floor = hexToRgb(scene.surfaces.floorColour);
  const ceiling = hexToRgb(scene.surfaces.ceilingColour);

  const w = Math.max(1, scene.roomWidthM);
  const l = Math.max(1, scene.roomLengthM);
  const h = Math.max(1, scene.roomHeightM);

  const opaque: number[] = [];
  const translucent: number[] = [];

  // Floor
  pushQuad(opaque, [0, 0, 0], [w, 0, 0], [w, 0, l], [0, 0, l], [...floor, 1]);
  // Ceiling (subtle)
  pushQuad(opaque, [0, h, 0], [0, h, l], [w, h, l], [w, h, 0], [...dim(ceiling, 0.98), 1]);

  // Soft shadows under furniture (drawn before opaque furniture pads)
  for (const item of scene.furniture) {
    const fw = item.widthCm / 100;
    const fd = item.depthCm / 100;
    const pad = 0.06;
    const x0 = item.x - fw / 2 - pad;
    const z0 = item.z - fd / 2 - pad;
    pushQuad(
      opaque,
      [x0, 0.005, z0],
      [x0 + fw + pad * 2, 0.005, z0],
      [x0 + fw + pad * 2, 0.005, z0 + fd + pad * 2],
      [x0, 0.005, z0 + fd + pad * 2],
      [0.05, 0.05, 0.05, 0.18],
    );
  }

  for (const item of scene.furniture) {
    const fw = item.widthCm / 100;
    const fd = item.depthCm / 100;
    const x0 = item.x - fw / 2;
    const z0 = item.z - fd / 2;
    const colour = hexToRgb(item.colour || '#2F5D50');
    const selected = scene.selectedFurnitureId === item.id;
    pushQuad(
      opaque,
      [x0, 0.02, z0],
      [x0 + fw, 0.02, z0],
      [x0 + fw, 0.02, z0 + fd],
      [x0, 0.02, z0 + fd],
      selected ? [colour[0], colour[1], colour[2], 1] : [...colour, 1],
    );
    if (selected) {
      const o = 0.04;
      pushQuad(
        opaque,
        [x0 - o, 0.025, z0 - o],
        [x0 + fw + o, 0.025, z0 - o],
        [x0 + fw + o, 0.025, z0 + fd + o],
        [x0 - o, 0.025, z0 + fd + o],
        [0.18, 0.55, 0.42, 0.35],
      );
    }
  }

  // Fixtures (opaque markers)
  for (const fixture of scene.fixtures ?? []) {
    const colour = hexToRgb(fixture.colour || '#2F5D50');
    const fw = Math.max(0.05, fixture.widthCm / 100);
    const fh = Math.max(0.05, fixture.heightCm / 100);
    const y0 = Math.max(0.05, fixture.v * h - fh / 2);
    const y1 = Math.min(h - 0.05, y0 + fh);
    if (fixture.wall === 'north' || fixture.wall === 'south') {
      const x0 = Math.max(0, fixture.u * w - fw / 2);
      const x1 = Math.min(w, x0 + fw);
      const z = fixture.wall === 'north' ? 0.03 : l - 0.03;
      pushQuad(opaque, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [...colour, 1]);
    } else {
      const z0 = Math.max(0, fixture.u * l - fw / 2);
      const z1 = Math.min(l, z0 + fw);
      const x = fixture.wall === 'west' ? 0.03 : w - 0.03;
      pushQuad(opaque, [x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], [...colour, 1]);
    }
  }

  // Walls — slight transparency on camera-facing sides (back + right for 45° view)
  const wallAlphaNear = 0.72;
  const wallAlphaFar = 0.92;
  pushQuad(
    translucent,
    [0, 0, 0],
    [0, h, 0],
    [w, h, 0],
    [w, 0, 0],
    [...dim(wall, 0.96), wallAlphaNear],
  ); // north / back
  pushQuad(
    translucent,
    [0, 0, 0],
    [0, 0, l],
    [0, h, l],
    [0, h, 0],
    [...dim(wall, 0.9), wallAlphaFar],
  ); // west
  pushQuad(
    translucent,
    [w, 0, 0],
    [w, h, 0],
    [w, h, l],
    [w, 0, l],
    [...dim(wall, 0.88), wallAlphaNear],
  ); // east / facing

  const mvpLoc = gl.getUniformLocation(program, 'uMVP');
  const pose = fitRoomCamera(w, l, h, cameraMode);
  const aspect = width / Math.max(1, height);
  const mvp = buildMVP(pose, aspect);
  gl.uniformMatrix4fv(mvpLoc, false, mvp);

  drawBuffer(gl, program, opaque);
  // Draw translucent walls after opaque so blending reads correctly
  gl.depthMask(false);
  drawBuffer(gl, program, translucent);
  gl.depthMask(true);

  gl.flush();
  gl.endFrameEXP();
}

function drawBuffer(
  gl: ExpoWebGLRenderingContext,
  program: WebGLProgram,
  vertices: number[],
) {
  if (vertices.length === 0) return;
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

  const stride = 7 * 4;
  const posLoc = gl.getAttribLocation(program, 'position');
  const colorLoc = gl.getAttribLocation(program, 'color');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(colorLoc);
  gl.vertexAttribPointer(colorLoc, 4, gl.FLOAT, false, stride, 12);
  gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 7);
}

function dim(rgb: [number, number, number], factor: number): [number, number, number] {
  return [rgb[0] * factor, rgb[1] * factor, rgb[2] * factor];
}

function pushQuad(
  out: number[],
  a: number[],
  b: number[],
  c: number[],
  d: number[],
  color: [number, number, number, number] | number[],
) {
  pushTri(out, a, b, c, color);
  pushTri(out, a, c, d, color);
}

function pushTri(
  out: number[],
  a: number[],
  b: number[],
  c: number[],
  color: [number, number, number, number] | number[],
) {
  const rgba = [color[0]!, color[1]!, color[2]!, color[3] ?? 1];
  for (const p of [a, b, c]) {
    out.push(p[0]!, p[1]!, p[2]!, rgba[0]!, rgba[1]!, rgba[2]!, rgba[3]!);
  }
}

function compile(
  gl: ExpoWebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function buildMVP(
  pose: ReturnType<typeof fitRoomCamera>,
  aspect: number,
): Float32Array {
  const view = lookAt(pose.eye, pose.center, pose.up);
  const proj = perspective(pose.fovyDeg, aspect, 0.08, 80);
  return multiply(proj, view);
}

function perspective(fovyDeg: number, aspect: number, near: number, far: number): number[] {
  const f = 1 / Math.tan((fovyDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  return [
    f / aspect,
    0,
    0,
    0,
    0,
    f,
    0,
    0,
    0,
    0,
    (far + near) * nf,
    -1,
    0,
    0,
    2 * far * near * nf,
    0,
  ];
}

function lookAt(eye: number[], center: number[], up: number[]): number[] {
  const z = normalize(sub(eye, center));
  const x = normalize(cross(up, z));
  const y = cross(z, x);
  return [
    x[0]!,
    y[0]!,
    z[0]!,
    0,
    x[1]!,
    y[1]!,
    z[1]!,
    0,
    x[2]!,
    y[2]!,
    z[2]!,
    0,
    -dot(x, eye),
    -dot(y, eye),
    -dot(z, eye),
    1,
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
  return [
    a[1]! * b[2]! - a[2]! * b[1]!,
    a[2]! * b[0]! - a[0]! * b[2]!,
    a[0]! * b[1]! - a[1]! * b[0]!,
  ];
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
    overflow: 'hidden',
    backgroundColor: '#F0EFEC',
  },
  fill: {
    flex: 1,
  },
});
