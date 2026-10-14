const SCENE_NAMES = [
  'SCAN FIELD',
  'MOIRÉ ORBITS',
  'DUST VECTOR',
  'RADIAL SIGNAL',
  'POINT MATRIX',
  'WAVEFORM RIBBONS',
  'BROKEN BARCODE',
  'STAR TUNNEL',
  'TOPOGRAPHY',
  'DIAGONAL SLITS',
  'KALEIDO SHARDS',
  'SINE TERRAIN',
  'VORTEX ARRAY',
  'DATA RAIN',
  'INTERFERENCE',
  'CAMERA STREAK',
  'FAULT CHECKER',
  'FORCE VECTORS',
  'GRANULAR CLOUD',
  'WIRE HORIZON',
  'GLYPH MATRIX',
  'SPIRAL PULSE',
  'POLYGON SÉANCE',
  'SYMBOL SHREDS',
  'ORBITAL DUST',
  'RITUAL FIELD',
  'LISSAJOUS MESH',
  'VORONOI STATIC',
  'HEX CURRENT',
  'MAGNETIC DIPOLE',
  'XY OSCILLOSCOPE',
  'PHASE CONSTELLATION',
  'TORUS WIRES',
  'STRANGE ATTRACTOR',
  'QUANTUM SLITS',
  'FOLDED SIGNAL',
  'RAZOR RINGS',
  'NEEDLE RAIN',
  'DOUBLE HELIX',
  'INK CURRENT',
  'CUBIC TUNNEL',
  'ECLIPSE ARCS',
  'MANDALA NODES',
  'SONAR GHOSTS',
  'PLASMA CONTOURS',
  'BRUTAL BLOCKS',
  'CAMERA CONTOURS',
  'CAMERA DATAMOSH',
  'CAMERA SCOPE',
  'CAMERA POINTCLOUD',
  'PHI PI ORBITAL',
  'GIELIS ORGANISM',
  'VOGEL PHYLLOTAXIS',
  'MODULAR ENVELOPE',
  'BESSEL CHLADNI',
  'GYROID SLICE',
  'CLIFFORD ORBIT',
  'DE JONG CURRENT',
  'MOBIUS NET',
  'VESICA BLOOM',
  'METATRON DRIFT',
  'TORUS KNOT TRACE',
  'HOPF FIBRES',
  'METALLIC ROSE',
  'THUE MORSE CELLS',
  'FORD FAREY FOAM'
];

const SPACE_NAMES = [
  'PLAIN', 'MIRROR X', 'QUADRANT', 'TILED', 'MIRROR TILE', 'POLAR', 'KALEIDO', 'TWIST',
  'FISHEYE', 'PINCH', 'TUNNEL', 'WAVE SPACE', 'PERSPECTIVE', 'ROTATE TILE', 'SCAN WARP', 'HYPERBOLIC',
  'GOLDEN SECTOR', 'MOBIUS LENS', 'LOG POLAR', 'QUASICRYSTAL'
];

const POST_NAMES = [
  'RAW', 'BARREL', 'PINCH', 'VHS WAVE', 'PIXEL', 'TILE', 'MIRROR TILE', 'POLAR TWIST',
  'DATAMOSH', 'ROLL', 'QUADRANT', 'LENS ARRAY', 'FISHEYE', 'SCAN JITTER', 'PRISM', 'CENTER STRETCH',
  'BROKEN LENS', 'H FOLD', 'SPIRAL', 'CRT', 'BLOCK SHIFT', 'SLICE ZOOM', 'RADIAL ECHO', 'SOLARIZE', 'QUANTIZE'
];

const MOTION_NAMES = ['SINE', 'TRIANGLE', 'SQUARE', 'S&H', 'RANDOM', 'BIN', 'JITTER', 'IMPULSE'];
const SAFE_SPACE_MODES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19];
const SAFE_FEEDBACK_FX = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15];
const SAFE_POST_FX = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 22, 23, 24];
const TEAR_POST_FX = [8, 13, 20, 21];
// The 66 scene families are split into three programs. Field and space warps
// are deliberately kept as uniform branches: they are compact, while making
// them compile-time variants multiplied first-use shader stalls by four on
// entry-level Android GPUs.
const SCENE_PROGRAM_KEYS = Array.from({ length: 3 }, (_, scene) => String(scene));

export function densityControlToScale(value) {
  const safe = Math.max(0.15, Math.min(1.65, Number(value) || 0.75));
  if (safe <= 0.75) return 0.08 + ((safe - 0.15) / 0.6) * 0.67;
  return 0.75 + ((safe - 0.75) / 0.9) * 1.05;
}

const VERTEX_SHADER = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 position = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = position;
  gl_Position = vec4(position * 2.0 - 1.0, 0.0, 1.0);
}`;

const SCENE_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform vec2 uResolution;
uniform float uTime;
uniform float uSeed;
uniform float uDensity;
uniform float uDensityAmount;
uniform float uDrive;
uniform float uTransient;
uniform float uLead;
uniform float uPitch;
uniform float uPitchAmount;
uniform float uExtreme;
uniform float uMotion;
uniform float uMotionAlt;
uniform float uMotionDepth;
uniform float uTear;
uniform vec4 uMath;
uniform int uModel;
uniform int uResponse;
uniform int uSpaceMode;
uniform int uFieldMode;
uniform int uOverlay;
uniform int uCameraActive;
uniform int uEasterEgg;
uniform int uPitchMode;
uniform float uCameraMix;
uniform float uCameraAspect;
uniform vec4 uAudio;
uniform sampler2D uSpectrum;
uniform sampler2D uWaveform;
uniform sampler2D uSymbol;
uniform sampler2D uSymbolNext;
uniform sampler2D uLogo;
uniform sampler2D uCredit;
uniform sampler2D uCamera;
uniform int uSymbolActive;
uniform int uSymbolMode;
uniform float uSymbolBlend;
uniform float uSymbolMix;

#define PI 3.14159265359

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  float n = hash21(p);
  return vec2(n, hash11(n + 19.17));
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1)), f.x), f.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 m = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    value += amplitude * noise(p);
    p = m * p * 2.03 + 11.7;
    amplitude *= 0.5;
  }
  return value;
}

mat2 rotate2d(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float stroke(float d, float width) {
  return 1.0 - smoothstep(width, width + max(fwidth(d), 0.0007) * 1.7, abs(d));
}

float band(float value, float width) {
  float d = abs(fract(value) - 0.5);
  return 1.0 - smoothstep(width, width + fwidth(value) * 1.5, d);
}

float spectrum(float x) {
  return texture(uSpectrum, vec2(clamp(x, 0.002, 0.998), 0.5)).r;
}

float waveform(float x) {
  return texture(uWaveform, vec2(fract(x), 0.5)).r * 2.0 - 1.0;
}

float symbolMask(vec2 uv) {
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  vec2 safeUv = clamp(uv, 0.0, 1.0);
  float first = texture(uSymbol, safeUv).r;
  float second = texture(uSymbolNext, safeUv).r;
  float combined = mix(first, second, uSymbolBlend);
  if (uSymbolMode == 6) combined = max(first, second * (0.72 + uSymbolBlend * 0.28));
  return combined * inside;
}

float logoMask(vec2 uv) {
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  return texture(uLogo, clamp(uv, 0.0, 1.0)).r * inside;
}

float creditMask(vec2 uv) {
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  return texture(uCredit, clamp(uv, 0.0, 1.0)).r * inside;
}

float logoRadiance(vec2 uv) {
  float core = logoMask(uv);
  vec2 nearStep = vec2(0.0065, 0.0);
  float nearGlow = max(max(logoMask(uv + nearStep), logoMask(uv - nearStep)),
    max(logoMask(uv + nearStep.yx), logoMask(uv - nearStep.yx)));
  vec2 farStep = vec2(0.012, 0.009);
  float farGlow = max(max(logoMask(uv + farStep), logoMask(uv - farStep)),
    max(logoMask(uv + farStep * vec2(1.0, -1.0)), logoMask(uv + farStep * vec2(-1.0, 1.0))));
  return max(core * 1.34, nearGlow * 1.04) + farGlow * 0.31;
}

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
  return length(pa - ba * h);
}

float besselJ0Approx(float x) {
  float ax = abs(x);
  if (ax < 3.0) {
    float y = x * x;
    return 1.0 - y * 0.25 + y * y * 0.015625 - y * y * y * 0.0004340278;
  }
  return sqrt(2.0 / max(PI * ax, 0.0001)) * cos(ax - PI * 0.25);
}

float superRadius(float angle, float m, float n1, float n2, float n3) {
  float a = pow(abs(cos(m * angle * 0.25)), n2);
  float b = pow(abs(sin(m * angle * 0.25)), n3);
  return pow(max(a + b, 0.0001), -1.0 / max(n1, 0.08));
}

float sevenGlyph(vec2 p, float width) {
  return stroke(sdSegment(p, vec2(-0.105, 0.12), vec2(0.105, 0.12)), width)
    + stroke(sdSegment(p, vec2(0.105, 0.12), vec2(-0.055, -0.15)), width);
}

float moonGlyph(vec2 p) {
  float outer = 1.0 - smoothstep(0.125, 0.137, length(p));
  float cut = 1.0 - smoothstep(0.105, 0.117, length(p - vec2(-0.052, 0.022)));
  return max(0.0, outer - cut);
}

float cancerGlyph(vec2 p, float width) {
  float value = stroke(length(p - vec2(-0.07, 0.045)) - 0.035, width);
  value += stroke(length(p - vec2(0.07, -0.045)) - 0.035, width);
  value += stroke(sdSegment(p, vec2(-0.104, 0.045), vec2(0.112, 0.105)), width);
  value += stroke(sdSegment(p, vec2(0.104, -0.045), vec2(-0.112, -0.105)), width);
  return value;
}

float thirtyNineGlyph(vec2 p, float width) {
  vec2 three = p - vec2(-0.085, 0.0);
  vec2 nine = p - vec2(0.085, 0.0);
  float value = 0.0;
  value += stroke(sdSegment(three, vec2(-0.055, 0.105), vec2(0.055, 0.105)), width);
  value += stroke(sdSegment(three, vec2(-0.045, 0.0), vec2(0.055, 0.0)), width);
  value += stroke(sdSegment(three, vec2(-0.055, -0.105), vec2(0.055, -0.105)), width);
  value += stroke(sdSegment(three, vec2(0.055, 0.105), vec2(0.055, 0.0)), width);
  value += stroke(sdSegment(three, vec2(0.055, 0.0), vec2(0.055, -0.105)), width);
  value += stroke(sdSegment(nine, vec2(-0.055, 0.105), vec2(0.055, 0.105)), width);
  value += stroke(sdSegment(nine, vec2(-0.055, 0.0), vec2(0.055, 0.0)), width);
  value += stroke(sdSegment(nine, vec2(-0.055, 0.105), vec2(-0.055, 0.0)), width);
  value += stroke(sdSegment(nine, vec2(0.055, 0.105), vec2(0.055, 0.0)), width);
  value += stroke(sdSegment(nine, vec2(0.055, 0.0), vec2(0.055, -0.105)), width);
  return value;
}

float pentacleGlyph(vec2 p, float radius, float width) {
  float value = 0.0;
  for (int i = 0; i < 5; i++) {
    float a = float(i) / 5.0 * PI * 2.0 + PI * 0.5;
    float b = float((i + 2) % 5) / 5.0 * PI * 2.0 + PI * 0.5;
    value += stroke(sdSegment(p, vec2(cos(a), sin(a)) * radius,
      vec2(cos(b), sin(b)) * radius), width);
  }
  return value;
}

float seventhMoon(vec2 p) {
  float energy = max(uAudio.w, max(uTransient, uLead * 0.68));
  float pitchBend = (uPitch - 0.5) * 2.0 * uPitchAmount;
  float layoutIndex = floor(uMath.x * 7.0);
  float golden = 2.39996323;
  float layoutAngle = layoutIndex * golden + (uMath.y - 0.5) * 0.72 + uMotion * 0.08;
  vec2 q = rotate2d(uMotionAlt * 0.045 + pitchBend * 0.035) * p
    * (1.0 + uMotion * 0.035 + pitchBend * 0.018);

  vec2 logoPos = vec2(0.0);
  if (layoutIndex == 1.0) logoPos = vec2(-0.16, 0.02);
  else if (layoutIndex == 2.0) logoPos = vec2(0.16, 0.02);
  else if (layoutIndex == 3.0) logoPos = vec2(0.0, 0.12);
  else if (layoutIndex == 4.0) logoPos = vec2(0.0, -0.1);
  else if (layoutIndex == 5.0) logoPos = vec2(-0.12, 0.1);
  else if (layoutIndex == 6.0) logoPos = vec2(0.12, -0.08);
  float logoScale = layoutIndex == 0.0 ? 0.57 : 0.63;

  vec2 orbitCenter = vec2(0.0);
  vec2 orbitScale = vec2(0.76 + uMath.z * 0.08, 0.49 + uMath.w * 0.09);
  vec2 sevenPos = orbitCenter + vec2(cos(layoutAngle), sin(layoutAngle)) * orbitScale;
  vec2 moonPos = orbitCenter + vec2(cos(layoutAngle + PI * 0.5), sin(layoutAngle + PI * 0.5)) * orbitScale;
  vec2 cancerPos = orbitCenter + vec2(cos(layoutAngle + PI), sin(layoutAngle + PI)) * orbitScale;
  vec2 digitsPos = orbitCenter + vec2(cos(layoutAngle + PI * 1.5), sin(layoutAngle + PI * 1.5)) * orbitScale;

  vec2 logoUv = rotate2d(-layoutAngle * 0.035) * (q - logoPos) * logoScale + 0.5;
  float value = logoRadiance(logoUv) * (1.72 + energy * 2.75);
  vec2 creditOffset = vec2((uMath.z - 0.5) * 0.18, layoutIndex == 3.0 ? 0.18 : 0.0);
  value += creditMask((q - creditOffset) * vec2(0.42, 0.55) + vec2(0.5, 0.62))
    * (1.38 + energy * 2.15);

  float glyphWidth = 0.0065 + uTransient * 0.006;
  value += sevenGlyph(rotate2d(-layoutAngle * 0.16) * (q - sevenPos), glyphWidth)
    * (0.92 + energy * 1.35);
  value += moonGlyph(rotate2d(layoutAngle * 0.1) * (q - moonPos)) * (0.88 + uLead * 0.82);
  value += cancerGlyph(rotate2d(layoutAngle * 0.12) * (q - cancerPos), glyphWidth)
    * (0.82 + energy * 1.22);
  value += thirtyNineGlyph(rotate2d(-layoutAngle * 0.09) * (q - digitsPos), glyphWidth)
    * (0.92 + uTransient * 1.42);

  float ringRadius = 0.55 + uMath.z * 0.09 + uAudio.x * 0.045;
  value += stroke(length(q - orbitCenter) - ringRadius, 0.0045 + uTransient * 0.008)
    * (0.38 + energy * 0.9);
  value += pentacleGlyph(q - logoPos, 0.27 + uMath.w * 0.045, 0.0025 + uTransient * 0.002)
    * (0.16 + uTransient * 0.56);

  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float angle = fi / 7.0 * PI * 2.0 + layoutAngle + uMotion * 0.12;
    vec2 node = orbitCenter + vec2(cos(angle), sin(angle)) * (0.66 + uAudio.y * 0.05);
    float nodeRadius = 0.012 + spectrum(fi / 7.0) * 0.023 + uTransient * 0.014;
    value += stroke(length(q - node) - nodeRadius, 0.0045) * (0.58 + energy * 1.32);
    value += stroke(sdSegment(q, node * 0.78, logoPos - node * 0.22), 0.0022)
      * (0.055 + uLead * 0.18);
  }
  return value;
}

vec2 cameraUv(vec2 uv) {
  vec2 q = uv;
  float screenAspect = uResolution.x / max(uResolution.y, 1.0);
  if (uCameraAspect > screenAspect) {
    q.x = (q.x - 0.5) * screenAspect / max(uCameraAspect, 0.01) + 0.5;
  } else {
    q.y = (q.y - 0.5) * uCameraAspect / max(screenAspect, 0.01) + 0.5;
  }
  return vec2(q.x, 1.0 - q.y);
}

float cameraLuma(vec2 uv) {
  vec3 rgb = texture(uCamera, clamp(cameraUv(uv), 0.0, 1.0)).rgb;
  return dot(rgb, vec3(0.299, 0.587, 0.114));
}

float cameraSignal(vec2 uv) {
  if (uCameraActive == 0) return symbolMask(uv);
  vec2 px = 1.0 / max(uResolution, vec2(1.0));
  float center = cameraLuma(uv);
  float edge = abs(center - cameraLuma(uv + vec2(px.x * 2.0, 0.0)))
    + abs(center - cameraLuma(uv + vec2(0.0, px.y * 2.0)));
  float shadows = pow(max(0.0, 1.0 - center), 1.35) * 0.42;
  return clamp(edge * 4.8 + shadows, 0.0, 1.0);
}

float inputLuma(vec2 uv) {
  return uCameraActive == 1 ? cameraLuma(uv) : symbolMask(uv);
}

float voronoiEdge(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  float first = 9.0;
  float second = 9.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 point = offset + hash22(cell + offset) - f;
      float dist = dot(point, point);
      if (dist < first) { second = first; first = dist; }
      else if (dist < second) second = dist;
    }
  }
  return sqrt(second) - sqrt(first);
}

vec2 kaleido(vec2 p, float segments) {
  float angle = atan(p.y, p.x);
  float radius = length(p);
  float sector = 2.0 * PI / segments;
  angle = abs(mod(angle + sector * 0.5, sector) - sector * 0.5);
  return vec2(cos(angle), sin(angle)) * radius;
}

float customSymbolLayer(vec2 p, vec2 uv) {
  if (uSymbolActive == 0) return 0.0;
  float energy = max(uAudio.w, max(uTransient * 0.8, uLead * 0.5));
  vec2 q = uv;
  if (uSymbolMode == 1) {
    vec2 centered = rotate2d(uMotionAlt * 0.12 + (uPitch - 0.5) * uLead * 0.08) * p;
    centered *= 0.72 - energy * 0.08 + uMotion * 0.025;
    q = centered * 0.5 + 0.5;
  } else if (uSymbolMode == 2) {
    float tiles = 2.0 + floor(uDensity * 2.2);
    q = fract(uv * tiles + vec2(uMotion, uMotionAlt) * 0.035);
    if (mod(floor(uv.x * tiles) + floor(uv.y * tiles), 2.0) > 0.5) q.x = 1.0 - q.x;
  } else if (uSymbolMode == 3) {
    vec2 folded = kaleido(rotate2d(uMotion * 0.16) * p, 4.0 + floor(uMath.x * 5.0));
    q = folded * (0.42 + uMath.y * 0.16) + 0.5;
  } else if (uSymbolMode == 4) {
    q.x += sin(q.y * (9.0 + uMath.x * 17.0) + uTime * 0.42) * (0.012 + energy * 0.075);
    q.y += waveform(q.x + uSeed) * (0.012 + uLead * 0.075);
  } else if (uSymbolMode == 5) {
    q = (q - 0.5) * (0.86 + uMotion * 0.035) + 0.5;
    q += vec2(uSymbolBlend - 0.5, 0.5 - uSymbolBlend) * energy * 0.035;
  } else {
    vec2 echo = rotate2d(PI * (0.5 + uMath.z * 0.5)) * p * (0.7 + uMath.w * 0.18) + 0.5;
    float base = symbolMask(q);
    float repeated = symbolMask(fract(echo * (1.0 + floor(uDensity * 1.5))));
    return max(base, repeated * (0.42 + energy * 0.4));
  }

  float image = symbolMask(q);
  if (uSymbolMode == 4) {
    vec2 px = 1.5 / max(uResolution, vec2(1.0));
    float edge = abs(image - symbolMask(q + vec2(px.x, 0.0)))
      + abs(image - symbolMask(q + vec2(0.0, px.y)));
    image = max(image * (0.32 + uAudio.x * 0.42), edge * (3.4 + uTransient * 2.2));
  }
  return image;
}

float scene(vec2 p, vec2 uv) {
  float t = uTime;
  float bass = uAudio.x;
  float mid = uAudio.y;
  float high = uAudio.z;
  float hit = uAudio.w;
  float transient = uTransient;
  float lead = uLead;
  float d = 0.0;

#if SCENE_VARIANT == 0
  if (uModel == 0) {
    float warp = (noise(vec2(p.y * 2.0, t * 0.3 + uSeed)) - 0.5) * (0.18 + bass * 0.8);
    float scan = p.y * (42.0 * uDensity) + sin(p.x * 4.0 + t) * (2.0 + mid * 7.0);
    d = band(scan + warp * 18.0, 0.035 + high * 0.08);
    d *= 0.25 + spectrum(abs(p.x) * 0.6) * 1.7;
    d += stroke(p.x + warp * 1.8, 0.003 + hit * 0.015);
  } else if (uModel == 1) {
    vec2 a = p - vec2(sin(t * 0.31), cos(t * 0.27)) * 0.22;
    vec2 b = p + vec2(cos(t * 0.23), sin(t * 0.29)) * 0.3;
    float rings = sin(length(a) * (72.0 + bass * 45.0)) + sin(length(b) * 67.0);
    d = stroke(rings, 0.075 + high * 0.13);
    d *= smoothstep(1.45, 0.08, length(p));
  } else if (uModel == 2) {
    vec2 q = p * (6.0 + uDensity * 4.0);
    vec2 cell = floor(q);
    vec2 local = fract(q) - 0.5;
    vec2 rnd = hash22(cell + floor(uSeed * 31.0));
    float phase = fract(t * (0.12 + rnd.x * 0.45) + rnd.y);
    vec2 flow = vec2(cos(rnd.x * 9.0 + t * 0.3), sin(rnd.x * 9.0 + t * 0.3));
    local -= flow * (phase - 0.5) * (0.7 + bass);
    float point = 0.012 + high * 0.025 + rnd.x * 0.018;
    d = 1.0 - smoothstep(point, point + 0.035, dot(local, local));
    d += stroke(dot(local, normalize(flow + 0.001)), 0.008) * step(0.46, rnd.x) * 0.22;
  } else if (uModel == 3) {
    float angle = atan(p.y, p.x) / (2.0 * PI) + 0.5;
    float radius = length(p);
    float bins = 34.0 + floor(uDensity * 24.0);
    float ray = band(angle * bins + sin(radius * 7.0 - t) * 0.4, 0.06 + high * 0.11);
    float energy = spectrum(fract(angle + 0.5));
    d = ray * smoothstep(1.35, 0.18 + energy * 0.72 + bass * 0.2, radius);
    d += stroke(radius - (0.18 + bass * 0.3), 0.006) * 0.8;
  } else if (uModel == 4) {
    vec2 q = p * (11.0 + uDensity * 5.0);
    vec2 id = floor(q);
    vec2 f = fract(q) - 0.5;
    float n = hash21(id + uSeed * 17.0);
    f.x += sin(id.y * 0.7 + t * (0.8 + n)) * (0.12 + bass * 0.35);
    f.y += cos(id.x * 0.5 - t * 0.6) * mid * 0.2;
    float r = 0.035 + spectrum(fract(id.x / 32.0)) * 0.11;
    d = 1.0 - smoothstep(r, r + 0.025, length(f));
    d *= 0.25 + n;
  } else if (uModel == 5) {
    for (int i = 0; i < 7; i++) {
      float fi = float(i) - 3.0;
      float y = waveform(uv.x + fi * 0.017) * (0.17 + bass * 0.34);
      y += fi * (0.075 + mid * 0.025) + sin(p.x * (3.0 + fi * 0.2) + t + fi) * 0.025;
      d += stroke(p.y - y, 0.0025 + high * 0.005) * (0.55 - abs(fi) * 0.045);
    }
  } else if (uModel == 6) {
    float column = floor((uv.x + noise(vec2(uv.y * 2.0, uSeed)) * 0.015) * (55.0 + uDensity * 45.0));
    float width = 0.035 + hash11(column + uSeed) * 0.22;
    float bars = band(uv.x * (55.0 + uDensity * 45.0), width);
    float slice = floor(uv.y * 21.0 - t * 4.0);
    float gate = step(0.24, hash21(vec2(column, slice) + uSeed));
    d = bars * gate * (0.18 + spectrum(fract(column / 64.0)) * 1.3);
  } else if (uModel == 7) {
    float radius = max(length(p), 0.001);
    float angle = atan(p.y, p.x) / PI;
    vec2 tunnel = vec2(angle * (12.0 + uDensity * 8.0), 1.4 / radius + t * (1.2 + bass * 2.0));
    vec2 id = floor(tunnel);
    vec2 f = fract(tunnel) - 0.5;
    float n = hash21(id + floor(uSeed * 10.0));
    float star = 1.0 - smoothstep(0.025, 0.08 + high * 0.08, length(f));
    d = star * step(0.72, n) * smoothstep(0.02, 0.5, radius);
  } else if (uModel == 8) {
    float terrain = fbm(p * (2.5 + uDensity) + vec2(t * 0.09, -t * 0.06));
    terrain += waveform(uv.x) * bass * 0.18;
    d = band(terrain * (13.0 + uDensity * 8.0), 0.035 + high * 0.07);
    d *= 0.25 + smoothstep(0.35, 0.8, terrain);
  } else if (uModel == 9) {
    vec2 q = rotate2d(-0.28 + sin(t * 0.17) * 0.08) * p;
    float row = floor((q.y + 1.5) * 19.0);
    float offset = (hash11(row + floor(t * 3.0) + uSeed) - 0.5) * (0.2 + bass * 1.2);
    float slits = band((q.x + offset) * (12.0 + uDensity * 8.0), 0.045 + high * 0.1);
    d = slits * step(0.2, hash11(row + uSeed * 9.0));
    d *= 0.35 + spectrum(fract(row / 32.0));
  } else if (uModel == 10) {
    vec2 q = kaleido(rotate2d(t * 0.08) * p, 5.0 + floor(uDensity * 3.0));
    float shards = sin(q.x * 18.0 + sin(q.y * 11.0 - t) * (2.0 + bass * 5.0));
    shards += sin(length(q) * 44.0 - t * 3.0) * 0.55;
    d = stroke(shards, 0.08 + high * 0.13);
    d *= smoothstep(1.4, 0.04, length(p));
  } else if (uModel == 11) {
    vec2 q = p;
    q.y += sin(q.x * (5.0 + uDensity * 2.0) + t) * (0.18 + bass * 0.5);
    float perspective = 1.0 / max(0.25, q.y + 1.35);
    float lines = band(q.y * (18.0 + uDensity * 10.0) + sin(q.x * 4.0) * 0.9, 0.04);
    float cross = band(q.x * (8.0 + uDensity * 5.0) * perspective, 0.035 + high * 0.07);
    d = max(lines, cross * 0.55) * smoothstep(1.5, 0.1, length(p));
  } else if (uModel == 12) {
    vec2 q = rotate2d(length(p) * (2.3 + bass * 4.0) - t * 0.25) * p;
    q *= 9.0 + uDensity * 4.0;
    vec2 id = floor(q);
    vec2 f = fract(q) - 0.5;
    float n = hash21(id + uSeed * 14.0);
    f += (hash22(id) - 0.5) * sin(t + n * 12.0) * 0.32;
    d = (1.0 - smoothstep(0.06, 0.11 + high * 0.08, length(f))) * step(0.28, n);
  } else if (uModel == 13) {
    vec2 grid = vec2(42.0 + uDensity * 24.0, 34.0);
    vec2 id = floor(uv * grid);
    vec2 f = fract(uv * grid);
    float speed = 0.7 + hash11(id.x + uSeed) * 2.5;
    float y = fract(f.y + t * speed + hash11(id.x * 3.7) * 10.0);
    float glyph = step(0.35, hash21(id + floor(t * speed))) * step(0.12, f.x) * step(f.x, 0.88);
    glyph *= step(0.18, y) * step(y, 0.82);
    d = glyph * (0.18 + spectrum(fract(id.x / grid.x)) * 1.35);
  } else if (uModel == 14) {
    vec2 a = p - vec2(-0.38, sin(t * 0.3) * 0.22);
    vec2 b = p - vec2(0.38, cos(t * 0.27) * 0.22);
    float field = sin(length(a) * (70.0 + bass * 50.0)) + sin(length(b) * (73.0 + mid * 35.0));
    d = stroke(field, 0.065 + high * 0.12);
    d += stroke(abs(length(a) - length(b)), 0.005) * 0.6;
  } else if (uModel == 15) {
    vec2 q = p;
    float row = floor((q.y + 1.2) * 70.0);
    q.x += (hash11(row + floor(t * 9.0) + uSeed) - 0.5) * bass * 1.1;
    float grain = hash21(floor(q * vec2(160.0, 90.0)) + floor(t * 18.0));
    float source = smoothstep(0.62, 0.06, abs(q.x + sin(q.y * 3.0 + t) * 0.22));
    d = step(0.965 - high * 0.08 - transient * 0.045, grain) * source;
    d += band(q.y * 85.0, 0.025) * source * 0.22;
  } else if (uModel == 16) {
    vec2 q = p * (7.0 + uDensity * 3.0);
    q.x += floor(q.y) * 0.5 + sin(floor(q.y) + t) * bass;
    vec2 id = floor(q);
    vec2 f = fract(q);
    float checker = mod(id.x + id.y, 2.0);
    float edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
    d = mix(checker, 1.0 - checker, step(0.79, hash21(id + floor(t * 2.0)))) * stroke(edge, 0.04 + high * 0.05);
  } else if (uModel == 17) {
    vec2 q = p * (7.0 + uDensity * 3.0);
    vec2 id = floor(q);
    vec2 f = fract(q) - 0.5;
    float angle = noise(id * 0.18 + vec2(t * 0.13, uSeed)) * PI * 4.0 + bass * 3.0;
    vec2 direction = vec2(cos(angle), sin(angle));
    float along = dot(f, direction);
    float across = dot(f, vec2(-direction.y, direction.x));
    float arrow = stroke(across, 0.022 + high * 0.035) * step(-0.3, along) * step(along, 0.32);
    float tip = stroke(abs(across) - (0.32 - along), 0.025) * step(0.1, along);
    d = (arrow + tip) * (0.25 + spectrum(fract(id.x / 18.0)));
  } else if (uModel == 18) {
    vec2 q = p * (2.0 + uDensity);
    float cloud = fbm(q + vec2(t * 0.1, -t * 0.07));
    cloud += fbm(q * 2.7 - t * 0.05) * 0.35;
    float grain = hash21(floor(uv * uResolution * 0.52) + floor(t * 24.0));
    d = step(0.92 - cloud * 0.27 - high * 0.12, grain) * smoothstep(0.32, 0.82, cloud);
    d += band(cloud * 18.0, 0.025) * 0.28;
  } else if (uModel == 19) {
    vec2 q = p;
    q.y += 0.22 + bass * 0.12;
    float z = 1.0 / max(0.08, q.y + 0.72);
    float xLine = band(q.x * z * (4.0 + uDensity * 2.0), 0.035 + high * 0.05);
    float yLine = band(z * 1.45 - t * (0.8 + bass * 1.8), 0.035);
    float horizon = stroke(q.y + 0.72, 0.004 + hit * 0.008);
    d = max(xLine * 0.55, yLine) * step(-0.71, q.y) + horizon;
    d *= smoothstep(1.6, 0.05, abs(q.x));
  } else if (uModel == 20) {
    vec2 scale = vec2(3.0 + floor(uDensity * 3.0));
    vec2 q = uv * scale;
    vec2 id = floor(q);
    vec2 f = fract(q);
    f.x += waveform(f.y + id.y * 0.07) * (0.025 + lead * 0.09);
    f.y += sin(id.x * 1.7 + t) * bass * 0.045;
    float glyph = pow(symbolMask(f), 0.82);
    float cellGate = step(0.18, hash21(id + floor(uSeed * 3.0)));
    d = glyph * cellGate * (0.18 + spectrum(fract((id.x + id.y) / 16.0)) * 1.25);
  } else if (uModel == 21) {
    float radius = length(p);
    float angle = atan(p.y, p.x) / (2.0 * PI);
    float spiral = angle * (7.0 + floor(uDensity * 5.0)) + radius * (8.0 + mid * 8.0) - t * 0.8;
    float filament = band(spiral, 0.026 + high * 0.045);
    float beads = band(radius * (18.0 + uDensity * 10.0) - t * (0.5 + bass), 0.045);
    d = filament * (0.28 + beads * 1.2 + spectrum(fract(angle)) * 0.72);
    d *= smoothstep(1.45, 0.04, radius);
  } else if (uModel == 22) {
    float angle = atan(p.y, p.x);
    float sides = 3.0 + floor(uDensity * 5.0);
    float sector = 2.0 * PI / sides;
    float polygon = cos(floor(0.5 + angle / sector) * sector - angle) * length(p);
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float ring = 0.17 + fi * 0.15 + bass * 0.05 * sin(fi + t);
      d += stroke(polygon - ring, 0.003 + high * 0.006) * (0.78 - fi * 0.075);
    }
    d += stroke(sin(angle * sides + t) * 0.12 + length(p) - (0.42 + lead * 0.18), 0.004) * 0.5;
  } else if (uModel == 23) {
    vec2 q = uv;
    float row = floor(q.y * (36.0 + uDensity * 42.0));
    q.x += (hash11(row + floor(t * 16.0) + uSeed) - 0.5) * (0.025 + transient * 0.34);
    q = (q - 0.5) * (0.86 + bass * 0.22) + 0.5;
    float whole = symbolMask(q);
    vec2 tile = fract(q * (2.0 + floor(uDensity * 3.0)) + vec2(mid * 0.11, 0.0));
    float mosaic = symbolMask(tile) * step(0.55, hash11(row + uSeed));
    d = max(whole, mosaic * 0.6) * (0.35 + high * 0.92);
  } else {
    float radius = max(length(p), 0.002);
    float angle = atan(p.y, p.x) / (2.0 * PI);
    vec2 polar = vec2(angle * (28.0 + uDensity * 22.0) + radius * 7.0, radius * 22.0 - t * (0.8 + bass));
    vec2 id = floor(polar);
    vec2 f = fract(polar) - 0.5;
    float rnd = hash21(id + uSeed);
    float point = 1.0 - smoothstep(0.018, 0.055 + high * 0.045, length(f));
    d = point * step(0.61, rnd) * smoothstep(1.4, 0.06, radius);
  }
#elif SCENE_VARIANT == 1
  if (uModel == 25) {
    vec2 q = rotate2d((uPitch - 0.5) * 0.5 + t * 0.035) * p;
    q *= 0.74 + bass * 0.18;
    vec2 suv = q * 0.5 + 0.5;
    float sigil = symbolMask(suv);
    float echoA = symbolMask(fract(suv * 2.0 + vec2(t * 0.015, -t * 0.01)));
    float echoB = symbolMask(fract(rotate2d(PI * 0.5) * q * 0.72 + 0.5));
    float field = band(fbm(q * (3.0 + uDensity * 2.0) + t * 0.04) * 14.0, 0.035);
    d = sigil * (0.42 + lead * 0.9) + max(echoA, echoB) * 0.26 + field * sigil * 0.62;
  } else if (uModel == 26) {
    float lx = sin(p.x * (7.0 + uDensity * 4.0) + t * 0.7);
    float ly = sin(p.y * (9.0 + uDensity * 5.0) - t * 0.53 + uSeed);
    float mesh = lx - ly + sin((p.x + p.y) * 5.0 + t) * mid * 0.7;
    d = stroke(mesh, 0.035 + high * 0.08);
    d *= 0.28 + spectrum(fract((p.x + p.y) * 0.15 + 0.5));
  } else if (uModel == 27) {
    vec2 q = p * (4.0 + uDensity * 3.0) + vec2(t * 0.08, -t * 0.05);
    float edge = voronoiEdge(q + noise(q * 0.22) * bass);
    d = 1.0 - smoothstep(0.025, 0.065 + high * 0.06, edge);
    d *= 0.2 + hash21(floor(q)) * 0.75;
  } else if (uModel == 28) {
    vec2 q = p * (6.0 + uDensity * 4.0);
    vec2 h = vec2(q.x + q.y * 0.57735, q.y * 1.1547);
    float hex = min(abs(fract(h.x) - 0.5), min(abs(fract(h.y) - 0.5), abs(fract(h.x - h.y) - 0.5)));
    d = 1.0 - smoothstep(0.035, 0.075 + high * 0.04, hex);
    d *= 0.22 + spectrum(fract((h.x + h.y) * 0.08)) * 1.1;
  } else if (uModel == 29) {
    vec2 a = p - vec2(-0.34 - bass * 0.08, 0.0);
    vec2 b = p - vec2(0.34 + bass * 0.08, 0.0);
    float potential = atan(a.y, a.x) - atan(b.y, b.x);
    potential += (1.0 / max(length(a), 0.08) - 1.0 / max(length(b), 0.08)) * 0.11;
    d = band(potential * (4.0 + uDensity * 3.0), 0.035 + high * 0.06);
    d += stroke(length(a) - 0.055, 0.008) + stroke(length(b) - 0.055, 0.008);
  } else if (uModel == 30) {
    float xTrace = waveform(uv.y + t * 0.013) * (0.34 + bass * 0.35);
    float yTrace = waveform(uv.x + 0.23 + t * 0.017) * (0.34 + mid * 0.3);
    d = stroke(p.x - xTrace, 0.004 + high * 0.008) * 0.7;
    d += stroke(p.y - yTrace, 0.004 + high * 0.008) * 0.7;
    d += stroke(length(p - vec2(xTrace, yTrace)) - 0.035, 0.008) * hit;
  } else if (uModel == 31) {
    vec2 q = p * (8.0 + uDensity * 5.0);
    vec2 id = floor(q);
    vec2 f = fract(q) - 0.5;
    float phase = hash21(id + uSeed) * PI * 2.0 + t * (0.2 + bass);
    f -= vec2(cos(phase), sin(phase)) * (0.08 + lead * 0.18);
    float point = 1.0 - smoothstep(0.025, 0.07 + high * 0.05, length(f));
    float link = stroke(dot(f, vec2(cos(phase), sin(phase))), 0.015) * step(0.68, hash21(id));
    d = (point + link * 0.22) * (0.25 + spectrum(fract(id.x * 0.09)));
  } else if (uModel == 32) {
    vec2 q = p;
    float r = length(q);
    float torus = length(vec2(r - (0.48 + bass * 0.12), q.y * 0.58));
    float longitude = atan(q.y, q.x) * (6.0 + floor(uDensity * 5.0));
    d = stroke(torus - 0.18, 0.004 + high * 0.008);
    d += band(longitude + r * 8.0 - t * 0.4, 0.035) * smoothstep(0.72, 0.22, abs(torus - 0.18)) * 0.75;
  } else if (uModel == 33) {
    vec2 q = rotate2d(t * 0.045) * p;
    float attractor = sin(q.x * 7.0 + sin(q.y * 4.0 + t)) + cos(q.y * 8.0 - sin(q.x * 5.0));
    attractor += sin((q.x * q.x - q.y * q.y) * (7.0 + uDensity * 3.0) + uSeed) * 0.65;
    d = stroke(attractor, 0.055 + high * 0.09);
    d *= smoothstep(1.5, 0.08, length(q));
  } else if (uModel == 34) {
    float slits = band((p.x + 0.24) * (18.0 + uDensity * 11.0), 0.045)
      + band((p.x - 0.24) * (18.0 + uDensity * 11.0), 0.045);
    float diffraction = band(length(p) * (20.0 + bass * 9.0) - t * 0.35, 0.035 + high * 0.05);
    d = min(1.0, slits * 0.55 + diffraction * smoothstep(1.3, 0.12, abs(p.y)));
  } else if (uModel == 35) {
    vec2 q = p * (3.0 + uDensity * 2.0);
    q = abs(fract(q * 0.5 + 0.5) * 2.0 - 1.0);
    float fold = abs(q.x - q.y + sin((q.x + q.y) * 8.0 + t) * bass * 0.15);
    d = stroke(fold, 0.018 + high * 0.04);
    d += band((q.x + q.y) * 9.0, 0.035) * 0.28;
  } else if (uModel == 36) {
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      vec2 center = vec2(sin(fi * 2.1 + uSeed), cos(fi * 1.7 + uSeed)) * 0.38;
      float radius = 0.16 + fi * 0.055 + bass * 0.04 * sin(t + fi);
      d += stroke(length(p - center) - radius, 0.0025 + high * 0.005) * (0.72 - fi * 0.045);
    }
  } else if (uModel == 37) {
    vec2 q = p * vec2(13.0 + uDensity * 8.0, 8.0 + uDensity * 4.0);
    vec2 id = floor(q);
    vec2 f = fract(q) - 0.5;
    float fall = fract(t * (0.15 + hash11(id.x) * 0.5) + hash21(id));
    f.y += fall * 1.5 - 0.75;
    float angle = (hash21(id + uSeed) - 0.5) * 1.4;
    vec2 needle = rotate2d(angle) * f;
    d = stroke(needle.x, 0.012 + high * 0.02) * step(-0.38, needle.y) * step(needle.y, 0.38);
  } else if (uModel == 38) {
    float amp = 0.28 + bass * 0.18;
    float waveA = sin(p.y * (7.0 + uDensity * 3.0) - t) * amp;
    float waveB = sin(p.y * (7.0 + uDensity * 3.0) - t + PI) * amp;
    d = stroke(p.x - waveA, 0.005 + high * 0.009) + stroke(p.x - waveB, 0.005 + high * 0.009);
    d += band(p.y * 12.0, 0.035) * smoothstep(0.08, 0.0, min(abs(p.x - waveA), abs(p.x - waveB))) * 0.65;
  } else if (uModel == 39) {
    vec2 q = p * (2.1 + uDensity) + vec2(t * 0.04, -t * 0.06);
    float ink = fbm(q + fbm(q * 1.9 + 7.0));
    ink += waveform(uv.x) * lead * 0.12;
    d = band(ink * (18.0 + uDensity * 9.0), 0.028 + high * 0.05);
    d *= smoothstep(0.2, 0.84, ink);
  } else if (uModel == 40) {
    float z = 1.0 / max(0.08, abs(p.y) + 0.13);
    vec2 q = vec2(p.x * z, z + t * (0.7 + bass));
    float cube = max(band(q.x * (3.0 + uDensity * 2.0), 0.04), band(q.y * 1.7, 0.04));
    d = cube * smoothstep(1.5, 0.05, abs(p.x));
    d += stroke(abs(p.y) - 0.13, 0.005 + hit * 0.012);
  } else if (uModel == 41) {
    vec2 a = p - vec2(-0.23, 0.0);
    vec2 b = p - vec2(0.23, 0.0);
    float arcs = stroke(length(a) - (0.43 + bass * 0.08), 0.005 + high * 0.008);
    arcs += stroke(length(b) - (0.43 + mid * 0.08), 0.005 + high * 0.008);
    float occlusion = smoothstep(0.18, 0.5, abs(p.x)) + hit * 0.4;
    d = arcs * occlusion + stroke(length(p) - 0.08, 0.012) * 0.6;
  } else if (uModel == 42) {
    float radius = length(p);
    float angle = atan(p.y, p.x);
    float spokes = 7.0 + floor(uDensity * 7.0);
    vec2 polar = vec2(angle / (2.0 * PI) * spokes, radius * (7.0 + uDensity * 4.0));
    vec2 f = fract(polar) - 0.5;
    float node = 1.0 - smoothstep(0.05, 0.15 + high * 0.08, length(f));
    d = node * smoothstep(1.35, 0.08, radius);
    d += band(angle / (2.0 * PI) * spokes + radius * 2.0 - t * 0.2, 0.025) * 0.32;
  } else if (uModel == 43) {
    float radius = length(p);
    float angle = atan(p.y, p.x);
    float sweep = fract(t * 0.14 + uSeed * 0.01) * 2.0 * PI - PI;
    float beam = stroke(sin(angle - sweep) * radius, 0.008 + lead * 0.025) * step(0.0, cos(angle - sweep));
    float echo = band(radius * (13.0 + uDensity * 7.0) - t * (0.6 + bass), 0.035 + high * 0.05);
    d = beam * 0.7 + echo * (0.2 + spectrum(fract(angle / (2.0 * PI))) * 0.9);
  } else if (uModel == 44) {
    vec2 q = p * (3.2 + uDensity * 1.8);
    float plasma = sin(q.x + t * 0.2) + sin(q.y * 1.3 - t * 0.17);
    plasma += sin((q.x + q.y) * 0.72 + t * 0.11) + sin(length(q) * 1.8 - t * 0.24);
    d = band(plasma * (2.2 + uDensity), 0.035 + high * 0.06);
  } else if (uModel == 45) {
    vec2 q = p * vec2(7.0 + uDensity * 4.0, 5.0 + uDensity * 3.0);
    vec2 id = floor(q);
    vec2 f = fract(q);
    float block = step(0.12, f.x) * step(f.x, 0.88) * step(0.1, f.y) * step(f.y, 0.9);
    float gate = step(0.5, hash21(id + floor(t * (0.5 + hit * 4.0))));
    d = block * gate * (0.18 + spectrum(fract(id.x * 0.12)));
  } else if (uModel == 46) {
    float image = inputLuma(uv);
    float contour = band(image * (10.0 + uDensity * 8.0) + waveform(uv.x) * lead, 0.045 + high * 0.06);
    d = max(contour * 0.72, cameraSignal(uv) * (0.28 + hit));
  } else if (uModel == 47) {
    vec2 q = uv;
    float row = floor(q.y * (28.0 + uDensity * 30.0));
    q.x += (hash11(row + floor(t * 13.0) + uSeed) - 0.5) * (0.025 + transient * 0.4);
    vec2 tile = floor(q * vec2(12.0, 18.0));
    q += (hash22(tile + floor(t * 3.0)) - 0.5) * hit * 0.08;
    d = inputLuma(fract(q)) * 0.62 + cameraSignal(q) * 0.58;
  } else if (uModel == 48) {
    float image = inputLuma(vec2(uv.x, fract(uv.y + waveform(uv.x) * 0.08)));
    float trace = (image - 0.5) * (0.55 + bass * 0.4);
    d = stroke(p.y - trace, 0.004 + high * 0.009);
    d += band(p.y * (55.0 + uDensity * 35.0), 0.018) * cameraSignal(uv) * 0.32;
  } else {
    vec2 grid = vec2(48.0 + uDensity * 34.0, 32.0 + uDensity * 20.0);
    vec2 id = floor(uv * grid);
    vec2 f = fract(uv * grid) - 0.5;
    float image = inputLuma((id + 0.5) / grid);
    f.y += (image - 0.5) * (0.45 + lead * 0.3);
    float point = 1.0 - smoothstep(0.025, 0.055 + image * 0.14 + high * 0.05, length(f));
    d = point * (0.12 + image * 1.2);
  }
#else
  if (uModel == 50) {
    float phiBase = 1.52 + uMath.x * 0.2 + bass * 0.025;
    vec2 previous = vec2(0.0);
    for (int i = 1; i <= 18; i++) {
      float fi = float(i);
      float anchored = PI * pow(phiBase, fi - PI);
      float radius = 0.075 * log(1.0 + anchored) * (0.82 + uMath.z * 0.44);
      float angle = 2.0 * PI * fract(anchored * (0.11 + uMath.y * 0.37) + uSeed * 0.013);
      vec2 point = vec2(cos(angle), sin(angle)) * radius;
      d += stroke(length(p - point), 0.004 + high * 0.007) * (0.5 + spectrum(fi / 19.0));
      if (i > 1) d += stroke(sdSegment(p, previous, point), 0.0018 + hit * 0.004) * 0.32;
      previous = point;
    }
  } else if (uModel == 51) {
    float angle = atan(p.y, p.x) + t * 0.035;
    float m = 2.0 + floor(uMath.x * 11.0);
    float n1 = 0.28 + uMath.y * 2.7 + mid * 0.24;
    float n2 = 0.3 + uMath.z * 3.6;
    float n3 = 0.3 + uMath.w * 3.6;
    float radius = clamp(superRadius(angle, m, n1, n2, n3), 0.08, 2.8) * (0.28 + bass * 0.055);
    d = stroke(length(p) - radius, 0.004 + high * 0.009);
    d += stroke(length(p) - radius * (0.56 + uMath.x * 0.25), 0.0025) * (0.18 + lead * 0.34);
  } else if (uModel == 52) {
    float radius = length(p);
    float spacing = 0.058 + uMath.x * 0.035;
    float index = clamp(floor(radius * radius / (spacing * spacing) + 0.5), 1.0, 150.0);
    float golden = 2.39996323 + (uMath.y - 0.5) * 0.055 + (uPitch - 0.5) * 0.018;
    float angle = index * golden + t * 0.055;
    vec2 seedPoint = vec2(cos(angle), sin(angle)) * spacing * sqrt(index);
    float seed = 1.0 - smoothstep(0.012, 0.027 + high * 0.018, length(p - seedPoint));
    float parastichy = band(atan(p.y, p.x) / (2.0 * PI) * (5.0 + floor(uMath.z * 9.0))
      + radius * (4.0 + uMath.w * 7.0), 0.026);
    d = seed * (0.45 + spectrum(fract(index * 0.027))) + parastichy * 0.17;
  } else if (uModel == 53) {
    float count = 9.0 + floor(uMath.x * 15.0);
    float multiplier = 1.0 + floor(uMath.y * 11.0) + bass * 1.5;
    float offset = floor(uMath.z * count);
    for (int i = 0; i < 24; i++) {
      float fi = float(i);
      float enabled = 1.0 - step(count, fi + 0.5);
      float a = fi / count * 2.0 * PI;
      float target = mod(fi * multiplier + offset, count) / count * 2.0 * PI;
      vec2 from = vec2(cos(a), sin(a)) * 0.58;
      vec2 to = vec2(cos(target), sin(target)) * 0.58;
      d += stroke(sdSegment(p, from, to), 0.0015 + high * 0.004) * enabled * 0.44;
    }
    d += stroke(length(p) - 0.58, 0.0025) * 0.42;
  } else if (uModel == 54) {
    float m = 1.0 + floor(uMath.x * 8.0);
    float n = 1.0 + floor(uMath.y * 8.0);
    float membrane = sin(m * PI * (p.x + 1.0) * 0.5) * sin(n * PI * (p.y + 1.0) * 0.5);
    float radial = besselJ0Approx(length(p) * (5.0 + uMath.z * 15.0));
    float nodal = membrane * (0.45 + uMath.w) + radial * (0.45 + mid * 0.42);
    d = stroke(nodal + sin(atan(p.y, p.x) * (1.0 + floor(uMath.w * 7.0))) * lead * 0.16,
      0.018 + high * 0.05);
  } else if (uModel == 55) {
    vec2 q = p * (3.2 + uMath.x * 4.6);
    float z = t * (0.12 + uMath.y * 0.18) + uMath.z * PI * 2.0;
    float gyroid = sin(q.x) * cos(q.y) + sin(q.y) * cos(z) + sin(z) * cos(q.x);
    gyroid += sin((q.x + q.y) * 0.5 + z) * bass * 0.36;
    d = stroke(gyroid - (uMath.w - 0.5) * 0.8, 0.035 + high * 0.07);
  } else if (uModel == 56) {
    vec2 q = p * (1.25 + uMath.w * 0.45);
    float a = -2.0 + uMath.x * 4.0;
    float b = -2.0 + uMath.y * 4.0;
    float c = -1.5 + uMath.z * 3.0;
    float e = -1.5 + uMath.w * 3.0;
    float orbit = 9.0;
    for (int i = 0; i < 8; i++) {
      q = vec2(sin(a * q.y) + c * cos(a * q.x), sin(b * q.x) + e * cos(b * q.y)) * 0.58;
      orbit = min(orbit, length(p - q));
    }
    d = stroke(orbit - 0.055 - bass * 0.025, 0.018 + high * 0.035);
  } else if (uModel == 57) {
    vec2 q = p * 1.3;
    float a = -2.4 + uMath.x * 4.8;
    float b = -2.4 + uMath.y * 4.8;
    float c = -2.4 + uMath.z * 4.8;
    float e = -2.4 + uMath.w * 4.8;
    float trace = 8.0;
    for (int i = 0; i < 9; i++) {
      q = vec2(sin(a * q.y) - cos(b * q.x), sin(c * q.x) - cos(e * q.y)) * 0.48;
      trace = min(trace, length(p - q));
    }
    d = 1.0 - smoothstep(0.012, 0.06 + high * 0.035, trace);
  } else if (uModel == 58) {
    vec2 z = p;
    vec2 numerator = rotate2d((uMath.x - 0.5) * PI) * z + (uMath.yz - 0.5) * 0.55;
    vec2 c = (uMath.zw - 0.5) * 0.72;
    vec2 denominator = vec2(1.0 + dot(c, z), c.x * z.y - c.y * z.x);
    float inv = 1.0 / max(dot(denominator, denominator), 0.035);
    vec2 mobius = vec2(numerator.x * denominator.x + numerator.y * denominator.y,
      numerator.y * denominator.x - numerator.x * denominator.y) * inv;
    d = max(band(mobius.x * (6.0 + uDensity * 5.0), 0.028),
      band(mobius.y * (6.0 + uDensity * 5.0), 0.028));
  } else if (uModel == 59) {
    float radius = 0.26 + uMath.x * 0.16 + bass * 0.035;
    vec2 h = vec2(p.x + p.y * 0.57735027, p.y * 1.15470054) / radius;
    vec2 cell = floor(h + 0.5);
    vec2 center = vec2(cell.x - cell.y * 0.5, cell.y * 0.8660254) * radius;
    float ring = stroke(length(p - center) - radius, 0.003 + high * 0.006);
    vec2 vesicaA = p - vec2(-radius * 0.5, 0.0);
    vec2 vesicaB = p - vec2(radius * 0.5, 0.0);
    d = ring * 0.72 + (stroke(length(vesicaA) - radius, 0.003)
      + stroke(length(vesicaB) - radius, 0.003)) * 0.34;
  } else if (uModel == 60) {
    float radius = 0.52 + bass * 0.055;
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      float angle = fi / 7.0 * 2.0 * PI + t * 0.035;
      vec2 node = vec2(cos(angle), sin(angle)) * radius;
      float targetAngle = mod(fi * (2.0 + floor(uMath.x * 3.0)), 7.0) / 7.0 * 2.0 * PI + t * 0.035;
      vec2 target = vec2(cos(targetAngle), sin(targetAngle)) * radius;
      d += stroke(length(p - node) - (0.018 + high * 0.018), 0.003) * 0.65;
      d += stroke(sdSegment(p, node, target), 0.0018 + hit * 0.003) * 0.46;
      d += stroke(sdSegment(p, node, -node * 0.62), 0.0014) * (0.12 + lead * 0.22);
    }
  } else if (uModel == 61) {
    float knotsP = 2.0 + floor(uMath.x * 5.0);
    float knotsQ = 3.0 + floor(uMath.y * 7.0);
    vec2 previous = vec2(0.0);
    for (int i = 0; i < 28; i++) {
      float fi = float(i) / 27.0 * 2.0 * PI;
      float ring = 0.43 + 0.14 * cos(knotsQ * fi);
      vec3 point3 = vec3(ring * cos(knotsP * fi), ring * sin(knotsP * fi), 0.14 * sin(knotsQ * fi));
      vec2 point = point3.xy / (1.0 + point3.z * (0.8 + uMath.z));
      if (i > 0) d += stroke(sdSegment(p, previous, point), 0.0025 + high * 0.004) * 0.62;
      previous = point;
    }
  } else if (uModel == 62) {
    for (int i = 0; i < 7; i++) {
      float fi = float(i) - 3.0;
      float phase = fi * (0.33 + uMath.x * 0.16) + t * 0.035;
      vec2 center = vec2(sin(phase), cos(phase * 1.17)) * fi * 0.055;
      float radius = 0.29 + abs(fi) * 0.068 + bass * 0.035;
      d += stroke(length(p - center) - radius, 0.0025 + high * 0.005) * (0.72 - abs(fi) * 0.055);
    }
  } else if (uModel == 63) {
    float metallic = 0.5 * (1.0 + floor(uMath.x * 8.0)
      + sqrt(pow(1.0 + floor(uMath.x * 8.0), 2.0) + 4.0));
    float angle = atan(p.y, p.x);
    float petals = 2.0 + floor(uMath.y * 11.0);
    float rose = abs(cos(angle * petals + t * 0.04)) * (0.28 + 0.16 / metallic);
    rose += 0.08 * sin(angle * metallic * 5.0 + uSeed);
    d = stroke(length(p) - rose * (1.0 + bass * 0.22), 0.004 + high * 0.008);
  } else if (uModel == 64) {
    vec2 q = floor((p + 1.0) * (9.0 + uDensity * 8.0));
    int value = int(mod(q.x + q.y * (3.0 + floor(uMath.x * 5.0)), 256.0));
    int parity = 0;
    for (int i = 0; i < 8; i++) { parity ^= value & 1; value >>= 1; }
    vec2 f = fract((p + 1.0) * (9.0 + uDensity * 8.0));
    float cell = step(0.08, f.x) * step(f.x, 0.92) * step(0.08, f.y) * step(f.y, 0.92);
    d = cell * mix(0.08, 0.72 + hit * 0.42, float(parity));
  } else {
    vec2 q = p;
    for (int denominator = 1; denominator <= 9; denominator++) {
      float fd = float(denominator);
      float numerator = floor((q.x * 0.72 + 0.5) * fd + 0.5);
      float cx = (numerator / fd - 0.5) / 0.72;
      float radius = 0.34 / (fd * fd);
      vec2 center = vec2(cx, -0.72 + radius);
      d += stroke(length(q - center) - radius, 0.0018 + high * 0.003) * (0.78 - fd * 0.045);
      d += stroke(sdSegment(q, vec2(0.0, -0.72), center), 0.0012) * hit * 0.15;
    }
  }
#endif

  return max(d, 0.0);
}

vec2 fieldWarp(vec2 p, vec2 uv) {
  float drive = max(uAudio.w, max(uAudio.x * 0.78, uAudio.y * 0.62));
  if (uFieldMode == 1) {
    p = rotate2d((0.18 + uAudio.x * 1.3) / (0.28 + length(p))) * p;
  } else if (uFieldMode == 2) {
    vec2 a = vec2(-0.42, sin(uTime * 0.31) * 0.28);
    vec2 b = vec2(0.42, cos(uTime * 0.27) * 0.28);
    p += normalize(p - a + 0.001) * sin(length(p - a) * 18.0) * (0.025 + uAudio.x * 0.075);
    p -= normalize(p - b + 0.001) * sin(length(p - b) * 21.0) * (0.022 + uAudio.y * 0.07);
  } else if (uFieldMode == 3) {
    p += vec2(sin(p.y * 7.0 + uTime), cos(p.x * 6.0 - uTime * 0.8)) * (0.025 + uLead * 0.09);
  } else if (uFieldMode == 4) {
    float n = noise(p * 2.4 + vec2(uTime * 0.08, -uTime * 0.06));
    p += vec2(cos(n * PI * 4.0), sin(n * PI * 4.0)) * (0.02 + drive * 0.11);
  } else if (uFieldMode == 5) {
    p += normalize(p + 0.001) * sin(length(p) * (28.0 + uDensity * 12.0) - uTime * 3.0) * (0.012 + uTransient * 0.075);
  } else if (uFieldMode == 6) {
    p.y += (spectrum(fract(uv.x)) - 0.5) * (0.035 + uAudio.y * 0.2);
  } else if (uFieldMode == 7) {
    p.x += waveform(uv.y + uSeed) * (0.025 + uLead * 0.14);
    p.y += (uPitch - 0.5) * uLead * 0.22;
  } else if (uFieldMode == 8) {
    vec2 cell = floor((p + 2.0) * 2.5);
    vec2 center = (cell + 0.5) / 2.5 - 2.0;
    p += normalize(p - center + 0.001) * sin(length(p - center) * 24.0) * (0.018 + uAudio.z * 0.06);
  } else if (uFieldMode == 9) {
    p.x += p.y * (uAudio.y - uAudio.z) * 0.24;
  } else if (uFieldMode == 10) {
    float ring = length(p) - (0.48 + uAudio.x * 0.16);
    p += normalize(p + 0.001) * exp(-abs(ring) * 8.0) * sin(ring * 35.0) * (0.025 + uTransient * 0.07);
  } else if (uFieldMode == 11) {
    float flow = fbm(p * 1.7 + uSeed + uTime * 0.035);
    p = rotate2d((flow - 0.5) * (0.25 + drive * 0.65)) * p;
  } else if (uFieldMode == 12) {
    p += vec2(sign(p.x), -sign(p.y)) * sin((abs(p.x) + abs(p.y)) * 16.0) * (0.012 + uAudio.z * 0.055);
  } else if (uFieldMode == 13) {
    vec2 orbit = vec2(cos(uTime * 0.37), sin(uTime * 0.29)) * 0.38;
    p = rotate2d((0.03 + drive * 0.24) / (0.12 + length(p - orbit))) * (p - orbit) + orbit;
  } else if (uFieldMode == 14) {
    float z = 1.0 + (p.y + 1.0) * (0.08 + uAudio.x * 0.12);
    p.x *= z;
  } else if (uFieldMode == 15) {
    p = abs(p) - vec2(0.46 + uAudio.x * 0.12, 0.34 + uAudio.y * 0.1);
  } else if (uFieldMode == 16) {
    float radius = max(length(p), 0.075);
    p *= mix(1.0, (0.34 + uMath.x * 0.28) / (radius * radius), 0.16 + drive * 0.28);
  } else if (uFieldMode == 17) {
    float golden = 2.39996323;
    float phase = atan(p.y, p.x) + log(1.0 + length(p) * (2.0 + uMath.x * 5.0)) * golden;
    p += vec2(cos(phase), sin(phase)) * (0.012 + drive * 0.075);
  } else if (uFieldMode == 18) {
    float radius = max(length(p), 0.001);
    float angle = atan(p.y, p.x);
    float power = 0.72 + uMath.y * 1.45 + uAudio.y * 0.2;
    p = pow(radius, power) * vec2(cos(angle * power), sin(angle * power));
  } else if (uFieldMode == 19) {
    vec2 center = (uMath.xy - 0.5) * 0.7;
    vec2 delta = p - center;
    p = center + delta * (0.18 + uMath.z * 0.28) / max(dot(delta, delta), 0.08);
  } else if (uFieldMode == 20) {
    float a = -2.0 + uMath.x * 4.0;
    float b = -2.0 + uMath.y * 4.0;
    p += vec2(sin(a * p.y) + cos(a * p.x), sin(b * p.x) - cos(b * p.y)) * (0.012 + drive * 0.045);
  } else if (uFieldMode == 21) {
    float selfA = sin(p.x * (3.0 + uMath.x * 6.0) + sin(p.y * 2.0));
    float selfB = cos(p.y * (3.0 + uMath.y * 6.0) - cos(p.x * 2.0));
    p += vec2(selfA, selfB) * (0.018 + drive * 0.07);
  } else if (uFieldMode == 22) {
    float z = uTime * 0.12 + uSeed;
    float gyroid = sin(p.x * 4.0) * cos(p.y * 4.0) + sin(p.y * 4.0) * cos(z) + sin(z) * cos(p.x * 4.0);
    p = rotate2d(gyroid * (0.04 + drive * 0.18)) * p;
  } else if (uFieldMode == 23) {
    float radius = length(p);
    float angle = atan(p.y, p.x);
    float sectors = 5.0 + floor(uMath.w * 9.0);
    angle = floor(angle / (2.0 * PI) * sectors + 0.5) / sectors * 2.0 * PI;
    p = vec2(cos(angle), sin(angle)) * mix(radius, floor(radius * 12.0 + 0.5) / 12.0, 0.22 + drive * 0.3);
  }
  return p;
}

vec2 spaceWarp(vec2 p) {
  float drive = max(uAudio.w, uLead * 0.55);
  if (uSpaceMode == 1) p.x = abs(p.x);
  else if (uSpaceMode == 2) p = abs(p);
  else if (uSpaceMode == 3) p = fract((p + 1.5) * (1.0 + floor(uDensity * 1.5))) - 0.5;
  else if (uSpaceMode == 4) p = abs(fract((p + 1.0) * (1.5 + floor(uDensity))) * 2.0 - 1.0) - 0.5;
  else if (uSpaceMode == 5) p = vec2(atan(p.y, p.x) / PI, length(p) - 0.58);
  else if (uSpaceMode == 6) p = kaleido(p, 3.0 + floor(uDensity * 6.0));
  else if (uSpaceMode == 7) p = rotate2d(length(p) * (1.2 + uAudio.x * 3.0)) * p;
  else if (uSpaceMode == 8) p *= 0.72 + dot(p, p) * (0.16 + uAudio.y * 0.18);
  else if (uSpaceMode == 9) p *= 1.0 / max(0.55, 1.25 - length(p) * (0.32 + uAudio.x * 0.12));
  else if (uSpaceMode == 10) p = vec2(atan(p.y, p.x) / PI, 0.72 / max(length(p), 0.08) - uTime * 0.08);
  else if (uSpaceMode == 11) p += vec2(sin(p.y * 5.0 + uTime), cos(p.x * 4.0 - uTime)) * (0.035 + drive * 0.09);
  else if (uSpaceMode == 12) p.x /= max(0.4, p.y * 0.18 + 1.0);
  else if (uSpaceMode == 13) p = rotate2d(floor((p.y + 1.5) * 3.0) * PI * 0.5) * fract(p + 0.5) - 0.5;
  else if (uSpaceMode == 14) p.x += (hash11(floor(p.y * 32.0) + floor(uTime * 23.0) + uSeed) - 0.5)
    * uTear * step(0.62, uTransient) * uTransient * 0.22;
  else if (uSpaceMode == 15) p = vec2(p.x / max(0.2, abs(p.y) + 0.35), sign(p.y) * log(1.0 + abs(p.y) * 2.0));
  else if (uSpaceMode == 16) {
    float radius = length(p);
    float angle = atan(p.y, p.x) + radius * 2.39996323;
    p = vec2(cos(angle), sin(angle)) * radius;
  } else if (uSpaceMode == 17) {
    vec2 c = (uMath.xy - 0.5) * 0.55;
    vec2 denominator = vec2(1.0 + dot(c, p), c.x * p.y - c.y * p.x);
    p = vec2(p.x * denominator.x + p.y * denominator.y,
      p.y * denominator.x - p.x * denominator.y) / max(dot(denominator, denominator), 0.08);
  } else if (uSpaceMode == 18) {
    p = vec2(atan(p.y, p.x) / PI, log(1.0 + length(p) * (2.0 + uMath.z * 5.0)) - 0.62);
  } else if (uSpaceMode == 19) {
    float a = p.x * 2.0 + sin(p.y * 3.2360679);
    float b = p.y * 2.0 + sin(p.x * 2.41421356);
    p += vec2(sin(a * PI), cos(b * PI)) * (0.025 + drive * 0.055);
  }
  return p;
}

void main() {
  vec2 uv = vUv;
  vec2 p = uv * 2.0 - 1.0;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  p.x *= aspect;
  p *= 1.0 + uMotion * uMotionDepth * 0.038;
  p = rotate2d(uMotionAlt * uMotionDepth * 0.026) * p;
  p += vec2(uMotionAlt, uMotion) * uMotionDepth * 0.012;
  float pitchCentered = (uPitch - 0.5) * 2.0;
  if (uPitchMode == 0) {
    p *= 1.0 + pitchCentered * uPitchAmount * 0.19;
  } else if (uPitchMode == 1) {
    p = rotate2d(pitchCentered * uPitchAmount * 0.34) * p;
    p *= vec2(1.0 + pitchCentered * uPitchAmount * 0.13,
      1.0 - pitchCentered * uPitchAmount * 0.09);
  }
  if (uEasterEgg == 1) {
    float ritual = seventhMoon(p);
    ritual *= 0.92 + uDrive * 1.68 + uTransient * 2.35 + uLead * 0.78 + uExtreme * 1.12;
    outColor = vec4(vec3(ritual), 1.0);
    return;
  }
  float kickResponse = uResponse == 0 ? 1.0 : 0.38;
  float voiceResponse = uResponse == 1 ? 1.0 : 0.42;
  float tearResponse = uResponse == 2 ? 1.0 : 0.32;
  float fieldResponse = uResponse == 3 ? 1.0 : 0.38;
  float slice = floor((uv.y + uSeed * 0.013) * 54.0);
  float tearEvent = uTear * step(0.62, uTransient) * step(0.72, max(uExtreme, uTransient));
  float sliceGate = step(0.965, hash21(vec2(slice, floor(uTime * 31.0) + uSeed)));
  p.x += (hash11(slice + floor(uTime * 31.0) + uSeed) - 0.5)
    * tearEvent * uTransient * tearResponse * sliceGate * 0.18;
  p *= 1.0 - uAudio.x * 0.11 - uTransient * kickResponse * 0.115;
  p.y += (uPitch - 0.5) * uLead * voiceResponse * 0.14;
  p = rotate2d((uAudio.y - uAudio.z) * 0.06 + uTransient * tearResponse * 0.075
    + (uPitch - 0.5) * uLead * 0.07) * p;
  p.x += sin(p.y * (5.0 + uLead * 7.0) + uTime * 0.7) * (uAudio.z * 0.038 + uLead * voiceResponse * 0.052);
  p.y += waveform(uv.x * 0.86 + uSeed) * uLead * voiceResponse * 0.045;
  p += normalize(p + vec2(0.0001)) * sin(length(p) * 58.0 - uTime * 4.0) * uTransient * fieldResponse * 0.018;
  p = spaceWarp(fieldWarp(p, uv));
  vec2 sceneUv = p;
  sceneUv.x /= aspect;
  sceneUv = sceneUv * 0.5 + 0.5;
  float value = scene(p, sceneUv);
  float proceduralValue = value;
  float densityPresence = smoothstep(0.12, 0.9, uDensityAmount);
  float loadedSymbol = 0.0;

  if (uOverlay == 1) value += band(sceneUv.y * (70.0 + uDensity * 45.0), 0.018) * 0.16;
  else if (uOverlay == 2) value += stroke(p.y - waveform(sceneUv.x) * 0.35, 0.004 + uAudio.z * 0.008) * 0.45;
  else if (uOverlay == 3) value += band(length(p) * (18.0 + uDensity * 9.0) - uTime * 0.2, 0.025) * spectrum(fract(atan(p.y, p.x) / (2.0 * PI))) * 0.42;
  else if (uOverlay == 4) value += (stroke(p.x, 0.003) + stroke(p.y, 0.003)) * (0.16 + uTransient * 0.45);
  else if (uOverlay == 5) value += step(0.986 - uAudio.z * 0.035, hash21(floor(sceneUv * uResolution * 0.28) + floor(uTime * 13.0))) * 0.5;
  else if (uOverlay == 6) value += band(fbm(p * 2.3 + uTime * 0.03) * 16.0, 0.025) * 0.25;
  else if (uOverlay == 7) value += max(band(p.x * 14.0, 0.018), band(p.y * 14.0, 0.018)) * 0.16;
  else if (uOverlay == 8) value += symbolMask(fract(sceneUv * (1.0 + floor(uDensity * 2.0)))) * 0.22;
  else if (uOverlay == 9) value += cameraSignal(vUv) * uCameraMix * 0.58;
  else if (uOverlay == 10) value += step(0.74, hash21(floor(sceneUv * vec2(24.0, 16.0)) + floor(uTime * (1.0 + uTransient * 8.0)))) * uTransient * 0.5;
  else if (uOverlay == 11) value += band((p.x + p.y) * 21.0 + uTime, 0.018) * uLead * 0.32;

  value = proceduralValue + (value - proceduralValue) * densityPresence;
  value = max(0.0, value - (1.0 - densityPresence) * 0.16);

  if (uSymbolActive == 1) {
    loadedSymbol = customSymbolLayer(p, sceneUv);
    float symbolPresence = 0.68 + uSymbolMix * 0.48 + uDrive * 0.32 + uTransient * 0.48 + uLead * 0.16;
    value = max(value * (0.5 + uSymbolMix * 0.12), loadedSymbol * symbolPresence);
  }

  if (uCameraActive == 1 && uCameraMix > 0.0) {
    value = max(value, cameraSignal(vUv) * uCameraMix * (0.28 + uAudio.w * 0.72 + uLead * 0.22));
  }
  value *= 0.04 + uCameraMix * 0.2 + uDrive * (1.04 + uAudio.w * 0.46) + uTransient * 1.05 + uLead * 0.24 + uExtreme * 0.42;
  if (uSymbolActive == 1) {
    value += loadedSymbol * uSymbolMix * (0.035 + uDrive * 0.34 + uTransient * 0.62 + uLead * 0.14);
  }
  outColor = vec4(vec3(value), 1.0);
}`;

const FEEDBACK_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform sampler2D uScene;
uniform sampler2D uPrevious;
uniform vec2 uResolution;
uniform float uTime;
uniform float uSeed;
uniform float uFeedback;
uniform float uPulse;
uniform float uTransient;
uniform float uLead;
uniform float uMotion;
uniform float uMotionAlt;
uniform float uPitch;
uniform float uPitchAmount;
uniform float uTear;
uniform int uMirror;
uniform int uKaleido;
uniform int uResponse;
uniform int uFeedbackFx;
uniform int uPitchMode;

#define PI 3.14159265359

mat2 rotate2d(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 uv = vUv;
  vec2 p = uv - 0.5;
  p.x *= uResolution.x / max(uResolution.y, 1.0);

  float kickResponse = uResponse == 0 ? 1.0 : 0.4;
  float tearResponse = uResponse == 2 ? 1.0 : 0.38;
  float zoom = 1.0 - uPulse * 0.016 - uTransient * kickResponse * 0.065 - uMotion * 0.006;
  float rotation = uPulse * (0.003 + sin(uTime * 0.13 + uSeed) * 0.0045) + uMotionAlt * 0.004;
  rotation += uTransient * tearResponse * (hash21(vec2(floor(uTime * 24.0), uSeed)) - 0.5) * 0.13;
  p = rotate2d(rotation) * p * zoom;

  float pitchCentered = (uPitch - 0.5) * 2.0;
  if (uPitchMode == 2) {
    p.x += sin(p.y * (9.0 + uPitch * 23.0) + uSeed) * pitchCentered * uPitchAmount * 0.068;
    p.y += cos(p.x * (7.0 + uPitch * 17.0) - uSeed) * pitchCentered * uPitchAmount * 0.032;
  } else if (uPitchMode == 3) {
    p = rotate2d(length(p) * pitchCentered * uPitchAmount * 1.05) * p;
    p += normalize(p + 0.001) * sin(length(p) * (18.0 + uPitch * 42.0))
      * pitchCentered * uPitchAmount * 0.038;
  }

  if (uKaleido > 0) {
    float segments = float(uKaleido);
    float a = atan(p.y, p.x);
    float r = length(p);
    float sector = 2.0 * PI / segments;
    a = abs(mod(a + sector * 0.5, sector) - sector * 0.5);
    p = vec2(cos(a), sin(a)) * r;
  }

  if (uFeedbackFx == 1) p = abs(p);
  else if (uFeedbackFx == 2) p = fract(p * 2.0 + 0.5) - 0.5;
  else if (uFeedbackFx == 3) p = abs(fract(p * 2.0 + 0.5) * 2.0 - 1.0) - 0.5;
  else if (uFeedbackFx == 4) p = rotate2d(length(p) * (0.18 + uPulse * 1.4)) * p;
  else if (uFeedbackFx == 5) p.x += sin(p.y * 21.0 + uTime) * (0.003 + uLead * 0.025);
  else if (uFeedbackFx == 6) p.y += sin(p.x * 17.0 - uTime * 0.8) * (0.003 + uPulse * 0.03);
  else if (uFeedbackFx == 7) p = floor(p * uResolution * 0.035) / max(uResolution * 0.035, vec2(1.0));
  else if (uFeedbackFx == 8) p = vec2(atan(p.y, p.x) / PI * 0.5, length(p) - 0.3);
  else if (uFeedbackFx == 9) p *= 0.84 + dot(p, p) * (0.28 + uPulse * 0.16);
  else if (uFeedbackFx == 10) p.x += p.y * (uLead - uPulse) * 0.04;
  else if (uFeedbackFx == 11) p.x += (hash21(vec2(floor(p.y * 24.0), floor(uTime * 19.0) + uSeed)) - 0.5)
    * uTear * step(0.66, uTransient) * uTransient * 0.1;
  else if (uFeedbackFx == 12) p *= 0.96 - uPulse * 0.045;
  else if (uFeedbackFx == 13) p = vec2(abs(p.x), sign(p.y) * abs(p.y - p.x * 0.12));
  else if (uFeedbackFx == 14) p += normalize(p + 0.001) * sin(length(p) * 42.0 - uTime * 2.0) * uTransient * 0.018;
  else if (uFeedbackFx == 15) p.x += (hash21(floor((p + 0.5) * 18.0) + floor(uTime * 5.0)) - 0.5) * (uPulse + uTransient) * 0.065;

  p.x /= uResolution.x / max(uResolution.y, 1.0);
  vec2 oldUv = p + 0.5;
  if (uMirror == 1) oldUv.x = abs(oldUv.x - 0.5) + 0.5;
  if (uMirror == 2) oldUv.y = abs(oldUv.y - 0.5) + 0.5;

  float tear = step(0.994, hash21(vec2(floor(uv.y * 84.0), floor(uTime * 29.0 + uSeed))));
  tear *= uTear * step(0.68, uTransient) * step(0.76, max(uPulse, uTransient));
  oldUv.x += tear * (hash21(vec2(floor(uv.y * 84.0), floor(uTime * 29.0) + uSeed)) - 0.5)
    * uTransient * tearResponse * 0.22;

  vec3 fresh = texture(uScene, uv).rgb;
  vec3 previous = texture(uPrevious, oldUv).rgb;
  float edge = step(0.0, oldUv.x) * step(oldUv.x, 1.0) * step(0.0, oldUv.y) * step(oldUv.y, 1.0);
  previous *= edge * (0.965 - uPulse * 0.04 - uTransient * 0.17);
  vec3 combined = fresh + previous * uFeedback;
  combined = min(combined, vec3(2.5));
  outColor = vec4(combined, 1.0);
}`;

const POST_SHADER = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uSeed;
uniform float uBlur;
uniform float uChromatic;
uniform float uPulse;
uniform float uTransient;
uniform float uLead;
uniform float uMotion;
uniform float uMotionAlt;
uniform float uHue;
uniform float uPitch;
uniform float uPitchAmount;
uniform float uTear;
uniform int uPalette;
uniform int uResponse;
uniform int uPostFx;
uniform int uPitchMode;
uniform float uFxStrength;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

mat2 rotate2d(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

vec3 sampleBlur(vec2 uv, vec2 offset) {
  vec3 color = texture(uTexture, uv).rgb * 0.46;
  color += texture(uTexture, uv + offset).rgb * 0.135;
  color += texture(uTexture, uv - offset).rgb * 0.135;
  color += texture(uTexture, uv + vec2(offset.y, -offset.x)).rgb * 0.135;
  color += texture(uTexture, uv - vec2(offset.y, -offset.x)).rgb * 0.135;
  return color;
}

vec3 spectralPalette(float phase) {
  return 0.54 + 0.46 * cos(6.2831853 * (phase + vec3(0.0, 0.34, 0.67)));
}

vec3 hueRotate(vec3 color, float angle) {
  vec3 axis = normalize(vec3(1.0));
  float c = cos(angle);
  float s = sin(angle);
  return color * c + cross(axis, color) * s + axis * dot(axis, color) * (1.0 - c);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = uv - 0.5;
  p.x *= aspect;
  float energy = max(uPulse, max(uTransient * 0.8, uLead * 0.45));
  float fx = uFxStrength * (0.42 + energy * 0.9);
  if (uPostFx == 1) p *= 1.0 + dot(p, p) * fx * 0.34;
  else if (uPostFx == 2) p *= 1.0 / max(0.58, 1.0 - length(p) * fx * 0.24);
  else if (uPostFx == 3) p.x += sin(p.y * 25.0 + uTime * 1.4) * fx * 0.018;
  else if (uPostFx == 4) p = floor(p * uResolution * (0.018 + (1.0 - fx) * 0.035)) / max(uResolution * (0.018 + (1.0 - fx) * 0.035), vec2(1.0));
  else if (uPostFx == 5) p = fract(p * (1.0 + floor(1.0 + uFxStrength * 2.0)) + 0.5) - 0.5;
  else if (uPostFx == 6) p = abs(fract(p * (1.0 + floor(uFxStrength * 3.0)) + 0.5) * 2.0 - 1.0) - 0.5;
  else if (uPostFx == 7) p = rotate2d(length(p) * fx * 2.1) * p;
  else if (uPostFx == 8) p.x += (hash21(vec2(floor(p.y * 60.0), floor(uTime * 27.0) + uSeed)) - 0.5)
    * uTear * step(0.66, uTransient) * fx * 0.11;
  else if (uPostFx == 9) p.y = fract(p.y + 0.5 + uTime * energy * 0.08) - 0.5;
  else if (uPostFx == 10) p = abs(p) - vec2(0.22 + fx * 0.08);
  else if (uPostFx == 11) p = fract(p * (2.0 + floor(uFxStrength * 2.0)) + 0.5) - 0.5;
  else if (uPostFx == 12) p *= 0.78 + dot(p, p) * fx * 0.42;
  else if (uPostFx == 13) p.x += (hash21(vec2(floor(p.y * 145.0), floor(uTime * 31.0))) - 0.5)
    * uTear * step(0.7, uTransient) * energy * fx * 0.04;
  else if (uPostFx == 14) p = rotate2d((p.x - p.y) * fx * 0.18) * p;
  else if (uPostFx == 15) p.x *= 1.0 + exp(-abs(p.y) * 9.0) * fx * 0.34;
  else if (uPostFx == 16) p += (hash21(floor((p + 0.5) * vec2(9.0, 13.0)) + floor(uTime * 5.0)) - 0.5) * energy * fx * 0.06;
  else if (uPostFx == 17) p.y = abs(p.y) - 0.18 - fx * 0.05;
  else if (uPostFx == 18) p = rotate2d(length(p) * (0.35 + fx * 1.7)) * p;
  else if (uPostFx == 19) p *= 0.94 + dot(p, p) * 0.12;
  else if (uPostFx == 20) p.x += (hash21(vec2(floor(p.y * 18.0), floor(uTime * 23.0))) - 0.5)
    * uTear * step(0.68, uTransient) * energy * fx * 0.08;
  else if (uPostFx == 21) p *= 1.0 - step(0.86, hash21(vec2(floor(p.y * 34.0), floor(uTime * 19.0) + uSeed)))
    * uTear * step(0.72, uTransient) * energy * fx * 0.06;
  p.x /= aspect;
  uv = p + 0.5;
  float row = floor(uv.y * 180.0);
  float tearResponse = uResponse == 2 ? 1.0 : 0.35;
  float voiceResponse = uResponse == 1 ? 1.0 : 0.4;
  float glitch = step(0.997, hash21(vec2(row, floor(uTime * 33.0 + uSeed))));
  glitch *= uTear * step(0.72, uTransient) * step(0.78, max(uPulse, uTransient));
  uv.x += glitch * (hash21(vec2(row, floor(uTime * 33.0) + uSeed * 4.1)) - 0.5)
    * uTransient * tearResponse * 0.16;
  uv.x += sin(uv.y * 31.0 + uTime * 1.7 + uSeed) * uLead * voiceResponse * 0.0035;

  vec2 px = 1.0 / uResolution;
  vec2 blurOffset = px * (0.3 + uBlur * 2.5);
  vec3 source = sampleBlur(uv, blurOffset);
  if (uPostFx == 22) {
    vec2 radial = normalize(vUv - 0.5 + 0.0001) * px * (3.0 + uFxStrength * 8.0);
    source = source * 0.62 + texture(uTexture, uv + radial).rgb * 0.22 + texture(uTexture, uv - radial).rgb * 0.16;
  }
  float luma = dot(source, vec3(0.299, 0.587, 0.114));
  vec3 color;

  if (uPalette == 0) {
    color = vec3(luma);
  } else if (uPalette == 1) {
    float amount = (0.8 + uPulse * 2.2 + uTransient * 8.5 + uLead * 1.4) * uChromatic * px.x * 8.0;
    float red = texture(uTexture, uv + vec2(amount, 0.0)).r;
    float green = source.g;
    float blue = texture(uTexture, uv - vec2(amount, 0.0)).b;
    color = vec3(red * 1.05, green * 0.94, blue * 1.18);
  } else if (uPalette == 2) {
    vec3 shadow = vec3(0.005, 0.055, 0.075);
    vec3 washed = vec3(1.0, 0.42, 0.18);
    color = mix(shadow, washed, smoothstep(0.015, 0.92, luma));
    color += vec3(0.06, 0.27, 0.32) * smoothstep(0.0, 0.3, luma) * (1.0 - luma);
  } else if (uPalette == 3) {
    color = vec3(0.15, 1.0, 0.57) * luma;
    color += vec3(0.04, 0.24, 0.14) * smoothstep(0.02, 0.3, luma);
  } else if (uPalette == 4) {
    float pearl = luma * 0.78 + uv.x * 0.16 - uv.y * 0.11 + uSeed * 0.013;
    pearl += sin(uTime * 0.22 + uv.y * 8.0 + uMotion * 1.4) * (0.025 + uLead * 0.045);
    color = spectralPalette(pearl) * (0.08 + luma * 1.08);
    color = mix(color, vec3(luma * 1.08), 0.24 + smoothstep(0.75, 1.0, luma) * 0.38);
  } else if (uPalette == 5) {
    vec3 violet = vec3(0.17, 0.015, 0.34);
    vec3 cyan = vec3(0.04, 0.92, 1.0);
    vec3 pink = vec3(1.0, 0.08, 0.72);
    color = mix(violet, cyan, smoothstep(0.02, 0.58, luma));
    color = mix(color, pink, smoothstep(0.48, 1.0, luma));
  } else if (uPalette == 6) {
    float phase = luma * 1.35 + uv.x * 0.28 + uv.y * 0.17 + uSeed * 0.031;
    phase += uTime * 0.035 + uTransient * 0.28 + uLead * 0.12 + uMotionAlt * 0.18;
    color = spectralPalette(phase) * (0.04 + luma * 1.18);
  } else if (uPalette == 7) {
    vec3 smoke = vec3(0.035, 0.02, 0.055);
    vec3 radiant = vec3(1.0, 0.72, 0.9);
    color = mix(smoke, radiant, pow(clamp(luma, 0.0, 1.0), 0.72));
    color += vec3(0.08, 0.28, 0.42) * smoothstep(0.02, 0.4, luma) * (1.0 - luma);
  } else {
    vec3 voidColor = vec3(0.002, 0.012, 0.014);
    vec3 alienGrey = vec3(0.31, 0.52, 0.48);
    vec3 moonlight = vec3(0.82, 0.95, 0.89);
    color = mix(voidColor, alienGrey, smoothstep(0.01, 0.46, luma));
    color = mix(color, moonlight, smoothstep(0.5, 1.0, luma));
    color += vec3(0.025, 0.075, 0.09) * smoothstep(0.02, 0.42, luma) * (1.0 - luma);
    color *= 1.38 + uPulse * 0.64 + uTransient * 0.86;
  }

  float pitchHue = 0.0;
  if (uPitchMode == 4) pitchHue = (uPitch - 0.5) * uPitchAmount * 0.58;
  else if (uPitchMode == 5) pitchHue = (uPitch - 0.5) * uPitchAmount * 1.04;
  if (uPalette > 0) color = max(vec3(0.0), hueRotate(color, (uHue + pitchHue) * 6.2831853));
  else if (uPitchMode >= 4 && uPitchAmount > 0.0) {
    color *= 0.78 + uPitch * uPitchAmount * 0.62;
  }
  if (uPitchMode == 5 && uPitchAmount > 0.0) {
    float iridescence = 0.84 + 0.16 * cos((uPitch * 17.0 + luma * 3.0 + uv.x - uv.y) * 6.2831853);
    color *= mix(1.0, iridescence, uPitchAmount);
  }

  if (uPostFx == 23) color = mix(color, abs(color * 2.0 - 1.0), 0.32 + uFxStrength * 0.38);
  if (uPostFx == 24) {
    float levels = 4.0 + floor((1.0 - uFxStrength) * 7.0);
    color = floor(color * levels + 0.5) / levels;
  }

  float scanline = 0.975 + 0.025 * sin(uv.y * uResolution.y * 3.14159);
  float noise = (hash21(floor(uv * uResolution) + floor(uTime * 30.0)) - 0.5)
    * (0.025 + uPulse * 0.02 + uTransient * 0.065);
  vec2 centered = vUv * 2.0 - 1.0;
  float vignette = smoothstep(1.48, 0.28, dot(centered, centered));
  color = max(vec3(0.0), color * scanline * vignette
    * (0.62 + uPulse * 0.78 + uTransient * 1.18 + uLead * 0.24) + noise);
  color = color / (1.0 + color * 0.42);
  color = pow(color, vec3(0.88));
  outColor = vec4(color, 1.0);
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader error: ${info}`);
  }
  return shader;
}

function createProgram(gl, fragmentSource) {
  const program = gl.createProgram();
  const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program error: ${info}`);
  }
  return program;
}

function beginParallelProgram(gl, fragmentSource) {
  const program = gl.createProgram();
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(vertex, VERTEX_SHADER);
  gl.shaderSource(fragment, fragmentSource);
  gl.compileShader(vertex);
  gl.compileShader(fragment);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  return program;
}

function sceneShaderVariant(sceneVariant) {
  return SCENE_SHADER.replace(
    '#version 300 es',
    `#version 300 es\n#define SCENE_VARIANT ${sceneVariant}`
  );
}

function createTarget(gl, width, height) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error('Framebuffer WebGL incomplet.');
  }
  return { texture, framebuffer };
}

function createAudioTexture(gl, data) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, data.length, 1, 0, gl.RED, gl.UNSIGNED_BYTE, data);
  return texture;
}

function createCameraTexture(gl) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(16));
  return texture;
}

function createFallbackSymbol(size = 512) {
  const data = new Uint8Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const nx = x / size * 2 - 1;
      const ny = y / size * 2 - 1;
      const radius = Math.hypot(nx, ny);
      const spiral = Math.abs(Math.sin(Math.atan2(ny, nx) * 3 + radius * 15));
      const rings = Math.exp(-Math.pow((radius - 0.52) / 0.075, 2));
      const current = Math.exp(-Math.pow((ny - Math.sin(nx * 5) * 0.18) / 0.055, 2));
      const fade = Math.max(0, Math.min(1, (1.05 - radius) * 3));
      const level = Math.max(rings * (0.3 + spiral * 0.7), current * 0.72) * fade;
      data[y * size + x] = Math.round(Math.max(0, Math.min(1, level)) * 255);
    }
  }
  return data;
}

function createCreditPattern() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.fillStyle = '#000';
  context.fillRect(0, 0, 512, 512);
  context.fillStyle = '#fff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  // WebGL textures use a bottom-left origin; pre-flip so the credit reads upright.
  context.translate(0, 512);
  context.scale(1, -1);
  context.font = '500 24px Arial Narrow, sans-serif';
  context.fillText('made with love by arthur lombard', 256, 392, 480);
  context.font = '400 20px Arial Narrow, sans-serif';
  context.fillText('07/2026', 256, 428, 220);
  return grayscaleSymbol(canvas);
}

function createSymbolTexture(gl, data) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 512, 512, 0, gl.RED, gl.UNSIGNED_BYTE, data);
  return texture;
}

function grayscaleSymbol(source) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const width = source.naturalWidth || source.videoWidth || source.width;
  const height = source.naturalHeight || source.videoHeight || source.height;
  // Preserve the whole imported mark. A small safety margin keeps edge detail
  // visible after kaleidoscope, feedback and projection overscan.
  const scale = Math.min(488 / width, 488 / height);
  const drawWidth = width * scale;
  const drawHeight = height * scale;
  context.fillStyle = '#000';
  context.fillRect(0, 0, 512, 512);
  context.drawImage(source, (512 - drawWidth) * 0.5, (512 - drawHeight) * 0.5, drawWidth, drawHeight);
  const pixels = context.getImageData(0, 0, 512, 512).data;
  const histogram = new Uint32Array(256);
  let mean = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const luma = Math.round(pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114);
    histogram[luma] += 1;
    mean += luma;
  }
  const total = 512 * 512;
  mean /= total;
  const percentile = (ratio) => {
    const target = total * ratio;
    let cumulative = 0;
    for (let value = 0; value < 256; value += 1) {
      cumulative += histogram[value];
      if (cumulative >= target) return value;
    }
    return 255;
  };
  const low = percentile(0.015);
  const high = Math.max(low + 12, percentile(0.985));
  const invert = mean > 142;
  const output = new Uint8Array(total);
  for (let pixel = 0; pixel < total; pixel += 1) {
    const offset = pixel * 4;
    const luma = pixels[offset] * 0.299 + pixels[offset + 1] * 0.587 + pixels[offset + 2] * 0.114;
    let level = Math.max(0, Math.min(1, (luma - low) / (high - low)));
    if (invert) level = 1 - level;
    output[pixel] = Math.round(Math.pow(level, 0.9) * 255);
  }
  return output;
}

function bindTexture(gl, texture, unit, location) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(location, unit);
}

function pick(values, random = Math.random) {
  return values[Math.floor(random() * values.length)];
}

function createSymbolPlan(random, patternCount) {
  const count = Math.max(0, Math.floor(Number(patternCount) || 0));
  if (!count) {
    return {
      symbolMode: 0,
      symbolIndex: 0,
      symbolIndices: [0, 0],
      symbolSequenceRate: 0,
      symbolMix: 0
    };
  }
  const primary = Math.floor(random() * count);
  let secondary = primary;
  if (count > 1) secondary = (primary + 1 + Math.floor(random() * (count - 1))) % count;
  return {
    symbolMode: 1 + Math.floor(random() * 6),
    symbolIndex: primary,
    symbolIndices: [primary, secondary],
    symbolSequenceRate: 0.12 + random() * 0.34,
    symbolMix: 0.78 + random() * 0.34
  };
}

function generatePresetId() {
  const values = new Uint32Array(2);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(values);
  else {
    values[0] = Date.now() >>> 0;
    values[1] = Math.floor(Math.random() * 0xffffffff) >>> 0;
  }
  const token = (value) => value.toString(36).toUpperCase().padStart(7, '0').slice(-7);
  return `G8-${token(values[0])}-${token(values[1])}`;
}

function createSeededRandom(seedText) {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return () => {
    hash += 0x6d2b79f5;
    let value = hash;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function signalHash(value, seed) {
  const x = Math.sin(value * 127.1 + seed * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function motionSignal(mode, phase, seed) {
  const cycle = phase - Math.floor(phase);
  if (mode === 0) return Math.sin(cycle * Math.PI * 2);
  if (mode === 1) return 1 - 4 * Math.abs(cycle - 0.5);
  if (mode === 2) return cycle < 0.5 ? 1 : -1;
  if (mode === 3) return signalHash(Math.floor(phase), seed) * 2 - 1;
  if (mode === 4) {
    const cell = Math.floor(phase);
    const blend = cycle * cycle * (3 - 2 * cycle);
    return (signalHash(cell, seed) * (1 - blend) + signalHash(cell + 1, seed) * blend) * 2 - 1;
  }
  if (mode === 5) return (Math.floor(cycle * 7) / 3 - 1);
  if (mode === 6) return (signalHash(Math.floor(phase * 13), seed + 17) * 2 - 1) * (cycle < 0.38 ? 1 : 0.24);
  return cycle < 0.12 ? 1 - cycle / 0.12 : -0.12;
}

export class GlitchEngine {
  constructor(canvas, audio) {
    this.canvas = canvas;
    this.audio = audio;
    this.gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false
    });
    if (!this.gl) throw new Error('WebGL 2 est nécessaire pour lancer GL1TCH3R.');

    const gl = this.gl;
    const scenePrimary = createProgram(gl, sceneShaderVariant(0));
    const feedback = createProgram(gl, FEEDBACK_SHADER);
    const post = createProgram(gl, POST_SHADER);
    this.programs = {
      feedback,
      post
    };
    this.scenePrograms = new Map([['0', scenePrimary]]);
    this.unavailableSceneVariants = new Set();
    this.parallelShaderCompile = gl.getExtension('KHR_parallel_shader_compile');
    // Entry-level Android WebViews often omit the parallel compile extension.
    // Compile the two remaining groups behind the launch screen in that case,
    // so the first dice press never pays a visible one-second shader stall.
    if (!this.parallelShaderCompile) {
      for (const key of SCENE_PROGRAM_KEYS.slice(1)) {
        try {
          this.scenePrograms.set(key, createProgram(gl, sceneShaderVariant(Number(key))));
        } catch (error) {
          console.warn(`Shader scene ${key} indisponible.`, error);
          this.unavailableSceneVariants.add(key);
        }
      }
    }
    this.pendingSceneProgram = null;
    this.shaderWarmupQueue = this.parallelShaderCompile ? SCENE_PROGRAM_KEYS.slice(1) : [];
    this.uniformLocations = new WeakMap();
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    this.frequencyTexture = createAudioTexture(gl, audio.frequencyData);
    this.waveformTexture = createAudioTexture(gl, audio.waveformData);
    this.cameraTexture = createCameraTexture(gl);
    this.cameraSource = null;
    this.cameraAspect = 4 / 3;
    this.cameraAllocatedWidth = 0;
    this.cameraAllocatedHeight = 0;
    this.lastCameraUpload = 0;
    const fallbackSymbol = createFallbackSymbol();
    this.symbolTexture = createSymbolTexture(gl, fallbackSymbol);
    this.symbolTextureNext = createSymbolTexture(gl, fallbackSymbol);
    this.logoTexture = createSymbolTexture(gl, new Uint8Array(512 * 512));
    this.creditTexture = createSymbolTexture(gl, createCreditPattern());
    this.symbolPatterns = [fallbackSymbol];
    this.defaultSymbolPattern = fallbackSymbol;
    this.customSymbols = false;
    this.symbolBlend = 0;
    this.symbolSequenceStep = -1;
    this.uploadedSymbolIndices = [-1, -1];
    this.targets = null;
    this.historyIndex = 0;
    this.width = 0;
    this.height = 0;
    this.startedAt = performance.now();
    this.previousFrame = this.startedAt;
    this.elapsed = 0;
    this.visualTime = 0;
    this.previousTransient = 0;
    this.silentRendered = false;
    this.previousModel = -1;
    this.densityControl = 0.75;
    this.densityScale = densityControlToScale(this.densityControl);
    this.qualityScale = 1;
    this.adaptiveScale = 1;
    this.frameIntervalEma = 16.7;
    this.slowFrameScore = 0;
    this.fastFrameScore = 0;
    this.colorsEnabled = false;
    this.easterEgg = false;
    this.maximumTargetSize = Math.min(
      gl.getParameter(gl.MAX_TEXTURE_SIZE),
      gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)
    );
    this.config = null;
    do this.randomize(); while (this.config.model >= 25 || this.config.field >= 16 || this.config.space >= 16);
    this.resize();
  }

  uniform(program, name) {
    let locations = this.uniformLocations.get(program);
    if (!locations) {
      locations = new Map();
      this.uniformLocations.set(program, locations);
    }
    if (!locations.has(name)) locations.set(name, this.gl.getUniformLocation(program, name));
    return locations.get(name);
  }

  finishPendingSceneProgram() {
    const pending = this.pendingSceneProgram;
    if (!pending) return;
    const extension = this.parallelShaderCompile;
    if (!this.gl.getProgramParameter(pending.program, extension.COMPLETION_STATUS_KHR)) return;
    this.pendingSceneProgram = null;
    if (!this.gl.getProgramParameter(pending.program, this.gl.LINK_STATUS)) {
      const info = this.gl.getProgramInfoLog(pending.program);
      this.gl.deleteProgram(pending.program);
      this.unavailableSceneVariants.add(pending.key);
      console.error(`Scene shader ${pending.key} unavailable; using a lightweight family.`, info);
      return;
    }
    this.scenePrograms.set(pending.key, pending.program);
    this.shaderWarmupQueue = this.shaderWarmupQueue.filter((key) => key !== pending.key);
  }

  warmScenePrograms() {
    if (!this.parallelShaderCompile || this.pendingSceneProgram) return;
    const key = this.shaderWarmupQueue.find((candidate) => (
      !this.scenePrograms.has(candidate) && !this.unavailableSceneVariants.has(candidate)
    ));
    if (key === undefined) return;
    this.pendingSceneProgram = {
      key,
      program: beginParallelProgram(this.gl, sceneShaderVariant(Number(key)))
    };
  }

  ensureSceneProgram(programKey) {
    if (this.scenePrograms.has(programKey)) return true;
    if (this.unavailableSceneVariants.has(programKey)) return false;
    if (this.parallelShaderCompile) {
      this.finishPendingSceneProgram();
      if (this.scenePrograms.has(programKey)) return true;
      if (this.pendingSceneProgram) return false;
      this.pendingSceneProgram = {
        key: programKey,
        program: beginParallelProgram(this.gl, sceneShaderVariant(Number(programKey)))
      };
      return false;
    }
    try {
      this.scenePrograms.set(
        programKey,
        createProgram(this.gl, sceneShaderVariant(Number(programKey)))
      );
      return true;
    } catch (error) {
      this.unavailableSceneVariants.add(programKey);
      console.error(`Scene shader ${programKey} unavailable; using a lightweight family.`, error);
      return false;
    }
  }

  randomize(presetId = generatePresetId()) {
    this.easterEgg = false;
    const random = createSeededRandom(String(presetId));
    const model = Math.floor(random() * SCENE_NAMES.length);
    this.previousModel = model;
    const palette = this.colorsEnabled ? 1 + Math.floor(random() * 7) : 0;
    const densityBase = 0.34 + random() * 0.58;
    const tearStage = random() < 0.09 ? 1 + Math.floor(random() * 3) : 0;
    const space = random() < 0.22 ? 0 : pick(SAFE_SPACE_MODES.slice(1), random);
    const field = random() < 0.2 ? 0 : 1 + Math.floor(random() * 23);
    const overlay = random() < 0.52 ? 0 : 1 + Math.floor(random() * 11);
    const feedbackFx = tearStage === 2 && random() < 0.42
      ? 11
      : random() < 0.27 ? 0 : pick(SAFE_FEEDBACK_FX.slice(1), random);
    const postFx = tearStage === 3 && random() < 0.46
      ? pick(TEAR_POST_FX, random)
      : random() < 0.15 ? 0 : pick(SAFE_POST_FX.slice(1), random);
    const monolith = random() < 0.07;
    const hueStatic = random() < 0.09;
    const symbolPlan = createSymbolPlan(random, this.customSymbols ? this.symbolPatterns.length : 0);
    this.config = {
      schema: 10,
      id: String(presetId),
      model,
      seed: random() * 999,
      math: [random(), random(), random(), random()],
      densityBase,
      density: densityBase * this.densityScale,
      speed: 0.38 + random() * 1.3,
      idleDrift: monolith ? 0.0015 : 0.014 + random() * 0.062,
      monolith,
      motionMode: Math.floor(random() * MOTION_NAMES.length),
      motionAltMode: Math.floor(random() * MOTION_NAMES.length),
      motionRate: 0.18 + random() * 1.82,
      motionAltRate: 0.08 + random() * 1.3,
      motionDepth: monolith ? 0.07 + random() * 0.1 : 0.4 + random() * 0.82,
      hueMode: Math.floor(random() * MOTION_NAMES.length),
      hueRate: 0.018 + Math.pow(random(), 1.7) * 0.82,
      hueDepth: hueStatic ? 0 : 0.1 + random() * 0.88,
      pitchMode: Math.floor(random() * 6),
      response: Math.floor(random() * 4),
      impactScale: 0.88 + random() * 0.5,
      leadScale: 0.78 + random() * 0.44,
      feedback: 0.06 + Math.pow(random(), 0.92) * 0.58,
      mirror: random() < 0.62 ? 0 : random() < 0.5 ? 1 : 2,
      kaleido: random() < 0.76 ? 0 : 3 + Math.floor(random() * 8),
      space,
      field,
      overlay,
      feedbackFx,
      postFx,
      tearStage,
      tearStrength: tearStage === 0 ? 0 : 0.22 + random() * 0.38,
      fxStrength: 0.24 + random() * 0.7,
      blur: Math.pow(random(), 2.6) * 0.58,
      chromatic: palette === 0 ? 0 : 0.38 + random() * 1.32,
      cameraMix: this.cameraSource ? 0.24 + random() * 0.58 : 0,
      ...symbolPlan,
      palette,
      easterEgg: false
    };
    this.silentRendered = false;
    this.symbolSequenceStep = -1;
    this.uploadSymbolPattern(this.config.symbolIndices[0], this.config.symbolIndices[1]);
    this.clearHistory();
    return this.describe();
  }

  describe() {
    const config = this.config;
    if (config.easterEgg) {
      return { id: config.id, palette: 8, easterEgg: true };
    }
    return { id: config.id, palette: config.palette, easterEgg: false };
  }

  exportPreset() {
    return JSON.parse(JSON.stringify(this.config));
  }

  exportInputSnapshot(size = 160) {
    if (!this.customSymbols && !this.cameraSource) return null;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (this.cameraSource?.readyState >= 2) {
      context.drawImage(this.cameraSource, 0, 0, size, size);
    } else {
      const activeIndex = this.uploadedSymbolIndices[0] >= 0
        ? this.uploadedSymbolIndices[0]
        : (this.config?.symbolIndex || 0);
      const pattern = this.symbolPatterns[activeIndex] || this.defaultSymbolPattern;
      const image = context.createImageData(size, size);
      for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size; x += 1) {
          const sourceX = Math.min(511, Math.floor(x / size * 512));
          const sourceY = Math.min(511, Math.floor(y / size * 512));
          const level = pattern[sourceY * 512 + sourceX];
          const offset = (y * size + x) * 4;
          image.data[offset] = level;
          image.data[offset + 1] = level;
          image.data[offset + 2] = level;
          image.data[offset + 3] = 255;
        }
      }
      context.putImageData(image, 0, 0);
    }
    return canvas.toDataURL('image/webp', 0.72);
  }

  loadPreset(saved) {
    if (!saved || typeof saved !== 'object') throw new Error('Preset invalide.');
    const presetId = typeof saved.id === 'string' && saved.id.length <= 64 ? saved.id : generatePresetId();
    this.randomize(presetId);
    const generated = this.config;
    for (const [key, fallback] of Object.entries(generated)) {
      const candidate = saved[key];
      if (Array.isArray(fallback)) {
        if (Array.isArray(candidate) && candidate.length === fallback.length
          && candidate.every((value) => Number.isFinite(Number(value)))) {
          generated[key] = candidate.map(Number);
        }
      } else if (typeof fallback === 'number' && Number.isFinite(Number(candidate))) {
        generated[key] = Number(candidate);
      } else if (typeof fallback === 'boolean' && typeof candidate === 'boolean') {
        generated[key] = candidate;
      } else if (typeof fallback === 'string' && typeof candidate === 'string') {
        generated[key] = candidate.slice(0, 64);
      }
    }
    generated.model = Math.max(0, Math.min(SCENE_NAMES.length - 1, Math.floor(generated.model)));
    generated.space = Math.max(0, Math.min(SPACE_NAMES.length - 1, Math.floor(generated.space)));
    generated.field = Math.max(0, Math.min(23, Math.floor(generated.field)));
    generated.postFx = Math.max(0, Math.min(POST_NAMES.length - 1, Math.floor(generated.postFx)));
    generated.pitchMode = Math.max(0, Math.min(5, Math.floor(generated.pitchMode)));
    generated.palette = Math.max(0, Math.min(8, Math.floor(generated.palette)));
    generated.symbolMode = this.customSymbols ? Math.max(1, Math.min(6, Math.floor(generated.symbolMode))) : 0;
    generated.symbolIndex = Math.max(0, Math.min(this.symbolPatterns.length - 1, Math.floor(generated.symbolIndex)));
    if (!Array.isArray(saved.symbolIndices)) generated.symbolIndices = [generated.symbolIndex, generated.symbolIndex];
    generated.symbolIndices = generated.symbolIndices.map((index) =>
      Math.max(0, Math.min(this.symbolPatterns.length - 1, Math.floor(index))));
    generated.symbolIndex = generated.symbolIndices[0];
    generated.symbolSequenceRate = Math.max(0.04, Math.min(0.8, generated.symbolSequenceRate));
    generated.symbolMix = this.customSymbols ? Math.max(0.62, Math.min(1.2, generated.symbolMix)) : 0;
    generated.density = generated.densityBase * this.densityScale;
    this.easterEgg = Boolean(generated.easterEgg);
    this.symbolSequenceStep = -1;
    this.uploadSymbolPattern(generated.symbolIndices[0], generated.symbolIndices[1]);
    this.clearHistory();
    this.silentRendered = false;
    return this.describe();
  }

  activateEasterEgg(presetId = generatePresetId()) {
    this.easterEgg = true;
    const random = createSeededRandom(`SEVENTH-MOON-${presetId}`);
    const ritualFeedback = [0, 4, 5, 6, 12, 14][Math.floor(random() * 6)];
    const ritualPost = [0, 1, 2, 7, 12, 14, 18, 19, 22][Math.floor(random() * 9)];
    const densityBase = 0.42 + random() * 0.32;
    this.config = {
      schema: 10,
      id: `LOVE-${String(presetId).replace(/^G8-/, '')}`,
      model: 0,
      seed: 7.072026 + random() * 392.7,
      math: [random(), random(), random(), random()],
      densityBase,
      density: densityBase * this.densityScale,
      speed: 0.72 + random() * 0.78,
      idleDrift: 0.012 + random() * 0.032,
      monolith: false,
      motionMode: Math.floor(random() * MOTION_NAMES.length),
      motionAltMode: Math.floor(random() * MOTION_NAMES.length),
      motionRate: 0.24 + random() * 1.18,
      motionAltRate: 0.12 + random() * 0.74,
      motionDepth: 0.54 + random() * 0.62,
      hueMode: Math.floor(random() * MOTION_NAMES.length),
      hueRate: 0.018 + random() * 0.12,
      hueDepth: 0.025 + random() * 0.11,
      pitchMode: Math.floor(random() * 6),
      response: Math.floor(random() * 4),
      impactScale: 1.24 + random() * 0.46,
      leadScale: 1.02 + random() * 0.42,
      feedback: 0.2 + random() * 0.3,
      mirror: random() < 0.78 ? 0 : random() < 0.5 ? 1 : 2,
      kaleido: random() < 0.86 ? 0 : 5 + Math.floor(random() * 3),
      space: 0,
      field: 0,
      overlay: 0,
      feedbackFx: ritualFeedback,
      postFx: ritualPost,
      tearStage: 0,
      tearStrength: 0,
      fxStrength: 0.26 + random() * 0.38,
      blur: 0.12 + random() * 0.22,
      chromatic: 0.18 + random() * 0.34,
      cameraMix: 0,
      symbolMode: 0,
      symbolIndex: 0,
      symbolIndices: [0, 0],
      symbolSequenceRate: 0,
      symbolMix: 0,
      palette: 8,
      easterEgg: true
    };
    this.silentRendered = false;
    this.clearHistory();
    return this.describe();
  }

  setOptions({ density, quality, colors } = {}) {
    if (density !== undefined || quality !== undefined || colors !== undefined) this.silentRendered = false;
    if (density !== undefined) {
      this.densityControl = Math.max(0.15, Math.min(1.65, Number(density) || 0.75));
      this.densityScale = densityControlToScale(this.densityControl);
      if (this.config) this.config.density = this.config.densityBase * this.densityScale;
    }
    if (quality !== undefined) {
      this.qualityScale = quality === 'balanced' ? 0.72 : 1;
      this.adaptiveScale = 1;
      this.slowFrameScore = 0;
      this.fastFrameScore = 0;
      this.width = 0;
      this.height = 0;
    }
    if (colors !== undefined) {
      this.colorsEnabled = Boolean(colors);
      if (this.config) {
        this.config.palette = this.config.easterEgg ? 8 : this.colorsEnabled ? 1 + Math.floor(Math.random() * 7) : 0;
        this.config.chromatic = this.config.easterEgg ? 0.16 : this.colorsEnabled ? 0.45 + Math.random() * 1.2 : 0;
        this.clearHistory();
      }
    }
  }

  setEasterEggLogo(source) {
    const pattern = grayscaleSymbol(source);
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.logoTexture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, 512, gl.RED, gl.UNSIGNED_BYTE, pattern);
    this.silentRendered = false;
    if (this.config?.easterEgg) this.clearHistory();
  }

  uploadSymbolTexture(texture, index, slot) {
    const safeIndex = Math.max(0, Math.min(this.symbolPatterns.length - 1, Math.floor(index) || 0));
    if (this.uploadedSymbolIndices[slot] === safeIndex) return;
    const pattern = this.symbolPatterns[safeIndex] || this.defaultSymbolPattern;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 512, 512, gl.RED, gl.UNSIGNED_BYTE, pattern);
    this.uploadedSymbolIndices[slot] = safeIndex;
  }

  uploadSymbolPattern(primaryIndex = 0, secondaryIndex = primaryIndex) {
    this.uploadSymbolTexture(this.symbolTexture, primaryIndex, 0);
    this.uploadSymbolTexture(this.symbolTextureNext, secondaryIndex, 1);
    this.symbolBlend = 0;
  }

  setDefaultSymbol(source) {
    this.defaultSymbolPattern = grayscaleSymbol(source);
    if (!this.customSymbols) {
      this.symbolPatterns = [this.defaultSymbolPattern];
      this.uploadedSymbolIndices = [-1, -1];
      if (this.config) {
        this.config.symbolMode = 0;
        this.config.symbolIndex = 0;
        this.config.symbolIndices = [0, 0];
        this.config.symbolSequenceRate = 0;
        this.config.symbolMix = 0;
      }
      this.uploadSymbolPattern(0, 0);
      this.clearHistory();
      this.silentRendered = false;
    }
  }

  setSymbolSources(sources) {
    const patterns = sources.slice(0, 8).map((source) => grayscaleSymbol(source));
    if (!patterns.length) return 0;
    this.symbolPatterns = patterns;
    this.customSymbols = true;
    this.uploadedSymbolIndices = [-1, -1];
    const plan = createSymbolPlan(Math.random, patterns.length);
    if (this.config) Object.assign(this.config, plan);
    this.symbolSequenceStep = -1;
    this.uploadSymbolPattern(plan.symbolIndices[0], plan.symbolIndices[1]);
    this.clearHistory();
    this.silentRendered = false;
    return patterns.length;
  }

  resetSymbolSource() {
    this.symbolPatterns = [this.defaultSymbolPattern];
    this.customSymbols = false;
    this.uploadedSymbolIndices = [-1, -1];
    this.symbolSequenceStep = -1;
    if (this.config) {
      this.config.symbolMode = 0;
      this.config.symbolIndex = 0;
      this.config.symbolIndices = [0, 0];
      this.config.symbolSequenceRate = 0;
      this.config.symbolMix = 0;
    }
    this.uploadSymbolPattern(0, 0);
    this.clearHistory();
    this.silentRendered = false;
  }

  setCameraSource(video) {
    this.cameraSource = video;
    this.cameraAllocatedWidth = 0;
    this.cameraAllocatedHeight = 0;
    this.cameraAspect = (video.videoWidth || 4) / Math.max(video.videoHeight || 3, 1);
    if (this.config) this.config.cameraMix = 0.4 + Math.random() * 0.38;
    this.clearHistory();
    this.silentRendered = false;
  }

  clearCameraSource() {
    this.cameraSource = null;
    this.cameraAllocatedWidth = 0;
    this.cameraAllocatedHeight = 0;
    if (this.config) this.config.cameraMix = 0;
    this.clearHistory();
    this.silentRendered = false;
  }

  updateCameraTexture(now) {
    const video = this.cameraSource;
    if (!video || video.readyState < 2 || now - this.lastCameraUpload < 41) return;
    const width = video.videoWidth;
    const height = video.videoHeight;
    if (!width || !height) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.cameraTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    try {
      if (width !== this.cameraAllocatedWidth || height !== this.cameraAllocatedHeight) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        this.cameraAllocatedWidth = width;
        this.cameraAllocatedHeight = height;
        this.cameraAspect = width / Math.max(height, 1);
      } else {
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, video);
      }
      this.lastCameraUpload = now;
    } catch {
      // A frame can become unavailable while Android switches camera state.
    }
  }

  deleteTargets() {
    if (!this.targets) return;
    const gl = this.gl;
    [this.targets.scene, ...this.targets.history].forEach((target) => {
      gl.deleteTexture(target.texture);
      gl.deleteFramebuffer(target.framebuffer);
    });
  }

  resize() {
    const dpr = Math.max(
      0.5,
      (window.devicePixelRatio || 1) * this.qualityScale * this.adaptiveScale
    );
    let width = Math.max(2, Math.floor(this.canvas.clientWidth * dpr));
    let height = Math.max(2, Math.floor(this.canvas.clientHeight * dpr));
    const hardwareScale = Math.min(1, this.maximumTargetSize / width, this.maximumTargetSize / height);
    width = Math.max(2, Math.floor(width * hardwareScale));
    height = Math.max(2, Math.floor(height * hardwareScale));
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
    this.deleteTargets();
    this.targets = {
      scene: createTarget(this.gl, width, height),
      history: [createTarget(this.gl, width, height), createTarget(this.gl, width, height)]
    };
    this.historyIndex = 0;
    this.clearHistory();
    this.silentRendered = false;
  }

  trackFrameCadence(frameMilliseconds) {
    if (this.qualityScale < 0.99 || frameMilliseconds <= 0 || frameMilliseconds > 120) return;
    this.frameIntervalEma += (frameMilliseconds - this.frameIntervalEma) * 0.055;
    if (this.frameIntervalEma > 23.5) {
      this.slowFrameScore = Math.min(90, this.slowFrameScore + 1);
      this.fastFrameScore = Math.max(0, this.fastFrameScore - 3);
    } else if (this.frameIntervalEma < 18.8) {
      this.fastFrameScore = Math.min(600, this.fastFrameScore + 1);
      this.slowFrameScore = Math.max(0, this.slowFrameScore - 1);
    } else {
      this.slowFrameScore = Math.max(0, this.slowFrameScore - 0.25);
      this.fastFrameScore = Math.max(0, this.fastFrameScore - 0.5);
    }

    // Keep MAX visually sharp by default. Only a sustained sub-43 fps cadence
    // engages a modest 12% render-scale relief; several seconds of stable
    // 60 fps restore the full target automatically.
    if (this.adaptiveScale === 1 && this.slowFrameScore >= 48) {
      this.adaptiveScale = 0.88;
      this.slowFrameScore = 0;
      this.fastFrameScore = 0;
      this.width = 0;
      this.height = 0;
    } else if (this.adaptiveScale < 1 && this.fastFrameScore >= 480) {
      this.adaptiveScale = 1;
      this.slowFrameScore = 0;
      this.fastFrameScore = 0;
      this.width = 0;
      this.height = 0;
    }
  }

  clearHistory() {
    if (!this.targets) return;
    const gl = this.gl;
    gl.clearColor(0, 0, 0, 1);
    for (const target of this.targets.history) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  updateAudioTextures() {
    const gl = this.gl;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.bindTexture(gl.TEXTURE_2D, this.frequencyTexture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.audio.frequencyData.length, 1, gl.RED, gl.UNSIGNED_BYTE, this.audio.frequencyData);
    gl.bindTexture(gl.TEXTURE_2D, this.waveformTexture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.audio.waveformData.length, 1, gl.RED, gl.UNSIGNED_BYTE, this.audio.waveformData);
  }

  updateSymbolSequence() {
    const count = this.symbolPatterns.length;
    if (!this.customSymbols || !this.config || this.config.symbolMode === 0 || count < 1) {
      this.symbolBlend = 0;
      return;
    }

    const indices = Array.isArray(this.config.symbolIndices)
      ? this.config.symbolIndices
      : [this.config.symbolIndex || 0, this.config.symbolIndex || 0];
    const primary = Math.max(0, Math.min(count - 1, Math.floor(indices[0]) || 0));
    const secondaryValue = Number(indices[1]);
    const secondary = Math.max(0, Math.min(
      count - 1,
      Number.isFinite(secondaryValue) ? Math.floor(secondaryValue) : primary
    ));

    if (this.config.symbolMode === 5 && count > 1) {
      const rate = Math.max(0.04, Number(this.config.symbolSequenceRate) || 0.18);
      const position = this.visualTime * rate + (Math.abs(this.config.seed) % count);
      const step = Math.floor(position);
      if (step !== this.symbolSequenceStep) {
        const current = (primary + step) % count;
        const next = (current + 1) % count;
        this.uploadSymbolPattern(current, next);
        this.symbolSequenceStep = step;
      }
      const phase = position - Math.floor(position);
      this.symbolBlend = phase * phase * (3 - 2 * phase);
      return;
    }

    if (this.symbolSequenceStep !== 0) {
      this.uploadSymbolPattern(primary, this.config.symbolMode === 6 ? secondary : primary);
      this.symbolSequenceStep = 0;
    }
    this.symbolBlend = this.config.symbolMode === 6 && count > 1 ? 0.56 : 0;
  }

  drawScene(audioValues, drive, transient, lead, motion, motionAlt, pitch, pitchAmount) {
    const gl = this.gl;
    const sceneVariant = this.config.model < 25 ? 0 : this.config.model < 50 ? 1 : 2;
    const programKey = String(sceneVariant);
    let p = this.scenePrograms.get('0');
    let drawModel = this.config.model;
    let drawField = this.config.field;
    let drawSpace = this.config.space;
    if (programKey !== '0') {
      if (this.ensureSceneProgram(programKey)) {
        p = this.scenePrograms.get(programKey);
      } else {
        drawModel = Math.floor(Math.abs(this.config.seed)) % 25;
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.targets.scene.framebuffer);
    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(p);
    gl.uniform2f(this.uniform(p, 'uResolution'), this.width, this.height);
    gl.uniform1f(this.uniform(p, 'uTime'), this.visualTime);
    gl.uniform1f(this.uniform(p, 'uSeed'), this.config.seed);
    gl.uniform1f(this.uniform(p, 'uDensity'), this.config.density);
    gl.uniform1f(this.uniform(p, 'uDensityAmount'), this.densityControl);
    gl.uniform1f(this.uniform(p, 'uDrive'), drive);
    gl.uniform1f(this.uniform(p, 'uTransient'), transient);
    gl.uniform1f(this.uniform(p, 'uLead'), lead);
    gl.uniform1f(this.uniform(p, 'uPitch'), pitch);
    gl.uniform1f(this.uniform(p, 'uPitchAmount'), pitchAmount);
    gl.uniform1f(this.uniform(p, 'uExtreme'), audioValues[7]);
    gl.uniform1f(this.uniform(p, 'uMotion'), motion);
    gl.uniform1f(this.uniform(p, 'uMotionAlt'), motionAlt);
    gl.uniform1f(this.uniform(p, 'uMotionDepth'), this.config.motionDepth);
    gl.uniform1f(this.uniform(p, 'uTear'), this.config.tearStage === 1 ? this.config.tearStrength : 0);
    gl.uniform4f(this.uniform(p, 'uMath'), ...this.config.math);
    gl.uniform1i(this.uniform(p, 'uModel'), drawModel);
    gl.uniform1i(this.uniform(p, 'uResponse'), this.config.response);
    gl.uniform1i(this.uniform(p, 'uSpaceMode'), drawSpace);
    gl.uniform1i(this.uniform(p, 'uFieldMode'), drawField);
    gl.uniform1i(this.uniform(p, 'uOverlay'), this.config.overlay);
    gl.uniform1i(this.uniform(p, 'uCameraActive'), this.cameraSource ? 1 : 0);
    gl.uniform1i(this.uniform(p, 'uSymbolActive'), this.customSymbols ? 1 : 0);
    gl.uniform1i(this.uniform(p, 'uSymbolMode'), this.config.symbolMode || 0);
    gl.uniform1i(this.uniform(p, 'uEasterEgg'), this.config.easterEgg ? 1 : 0);
    gl.uniform1i(this.uniform(p, 'uPitchMode'), this.config.pitchMode);
    gl.uniform1f(this.uniform(p, 'uCameraMix'), this.config.cameraMix);
    gl.uniform1f(this.uniform(p, 'uCameraAspect'), this.cameraAspect);
    gl.uniform1f(this.uniform(p, 'uSymbolBlend'), this.symbolBlend);
    gl.uniform1f(this.uniform(p, 'uSymbolMix'), this.config.symbolMix || 0);
    gl.uniform4f(this.uniform(p, 'uAudio'), audioValues[0], audioValues[1], audioValues[2], audioValues[3]);
    bindTexture(gl, this.frequencyTexture, 0, this.uniform(p, 'uSpectrum'));
    bindTexture(gl, this.waveformTexture, 1, this.uniform(p, 'uWaveform'));
    bindTexture(gl, this.symbolTexture, 2, this.uniform(p, 'uSymbol'));
    bindTexture(gl, this.cameraTexture, 3, this.uniform(p, 'uCamera'));
    bindTexture(gl, this.logoTexture, 4, this.uniform(p, 'uLogo'));
    bindTexture(gl, this.creditTexture, 5, this.uniform(p, 'uCredit'));
    bindTexture(gl, this.symbolTextureNext, 6, this.uniform(p, 'uSymbolNext'));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  drawFeedback(audioValues, transient, lead, motion, motionAlt, pitch, pitchAmount) {
    const gl = this.gl;
    const p = this.programs.feedback;
    const nextIndex = 1 - this.historyIndex;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.targets.history[nextIndex].framebuffer);
    gl.useProgram(p);
    gl.uniform2f(this.uniform(p, 'uResolution'), this.width, this.height);
    gl.uniform1f(this.uniform(p, 'uTime'), this.visualTime);
    gl.uniform1f(this.uniform(p, 'uSeed'), this.config.seed);
    gl.uniform1f(this.uniform(p, 'uFeedback'), this.config.feedback);
    gl.uniform1f(this.uniform(p, 'uPulse'), audioValues[3]);
    gl.uniform1f(this.uniform(p, 'uTransient'), transient);
    gl.uniform1f(this.uniform(p, 'uLead'), lead);
    gl.uniform1f(this.uniform(p, 'uMotion'), motion);
    gl.uniform1f(this.uniform(p, 'uMotionAlt'), motionAlt);
    gl.uniform1f(this.uniform(p, 'uPitch'), pitch);
    gl.uniform1f(this.uniform(p, 'uPitchAmount'), pitchAmount);
    gl.uniform1f(this.uniform(p, 'uTear'), this.config.tearStage === 2 ? this.config.tearStrength : 0);
    gl.uniform1i(this.uniform(p, 'uMirror'), this.config.mirror);
    gl.uniform1i(this.uniform(p, 'uKaleido'), this.config.kaleido);
    gl.uniform1i(this.uniform(p, 'uResponse'), this.config.response);
    gl.uniform1i(this.uniform(p, 'uFeedbackFx'), this.config.feedbackFx);
    gl.uniform1i(this.uniform(p, 'uPitchMode'), this.config.pitchMode);
    bindTexture(gl, this.targets.scene.texture, 0, this.uniform(p, 'uScene'));
    bindTexture(gl, this.targets.history[this.historyIndex].texture, 1, this.uniform(p, 'uPrevious'));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.historyIndex = nextIndex;
  }

  drawPost(audioValues, transient, lead, motion, motionAlt, hue, pitch, pitchAmount) {
    const gl = this.gl;
    const p = this.programs.post;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(p);
    gl.uniform2f(this.uniform(p, 'uResolution'), this.width, this.height);
    gl.uniform1f(this.uniform(p, 'uTime'), this.visualTime);
    gl.uniform1f(this.uniform(p, 'uSeed'), this.config.seed);
    gl.uniform1f(this.uniform(p, 'uBlur'), this.config.blur);
    gl.uniform1f(this.uniform(p, 'uChromatic'), this.config.chromatic);
    gl.uniform1f(this.uniform(p, 'uPulse'), audioValues[3]);
    gl.uniform1f(this.uniform(p, 'uTransient'), transient);
    gl.uniform1f(this.uniform(p, 'uLead'), lead);
    gl.uniform1f(this.uniform(p, 'uMotion'), motion);
    gl.uniform1f(this.uniform(p, 'uMotionAlt'), motionAlt);
    gl.uniform1f(this.uniform(p, 'uHue'), hue);
    gl.uniform1f(this.uniform(p, 'uPitch'), pitch);
    gl.uniform1f(this.uniform(p, 'uPitchAmount'), pitchAmount);
    gl.uniform1f(this.uniform(p, 'uTear'), this.config.tearStage === 3 ? this.config.tearStrength : 0);
    gl.uniform1i(this.uniform(p, 'uPalette'), this.config.palette);
    gl.uniform1i(this.uniform(p, 'uResponse'), this.config.response);
    gl.uniform1i(this.uniform(p, 'uPostFx'), this.config.postFx);
    gl.uniform1i(this.uniform(p, 'uPitchMode'), this.config.pitchMode);
    gl.uniform1f(this.uniform(p, 'uFxStrength'), this.config.fxStrength);
    bindTexture(gl, this.targets.history[this.historyIndex].texture, 0, this.uniform(p, 'uTexture'));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  frame = (now) => {
    const frameMilliseconds = now - this.previousFrame;
    const delta = Math.min(0.05, frameMilliseconds / 1000);
    this.previousFrame = now;
    this.elapsed += delta;
    this.trackFrameCadence(frameMilliseconds);
    this.resize();
    const audioValues = this.audio.update();
    const audioSilent = audioValues.every((value) => value < 0.001);
    const canFreeze = audioSilent && !this.cameraSource && this.config.idleDrift < 0.003;
    if (canFreeze && this.silentRendered) {
      this.animationFrame = requestAnimationFrame(this.frame);
      return;
    }
    const extreme = audioValues[7] || 0;
    const transient = Math.max(audioValues[4], extreme * 0.38) * this.config.impactScale;
    const lead = audioValues[5] * this.config.leadScale;
    const transientRise = Math.max(0, transient - this.previousTransient);
    const drive = Math.max(audioValues[3], audioValues[0] * 0.78, audioValues[1] * 0.62, lead * 0.46);
    const microphonePitchActive = this.audio.mode === 'microphone' && audioValues[3] > 0.004;
    const pitch = microphonePitchActive ? audioValues[6] : 0.5;
    const pitchAmount = microphonePitchActive
      ? Math.min(1, 0.62 + audioValues[3] * 0.2 + lead * 0.12 + transient * 0.08)
      : 0;
    const audioMotion = drive < 0.008 ? 0 : Math.pow(drive, 0.68);
    this.visualTime += delta * (this.config.idleDrift + audioMotion + transient * 0.82 + extreme * 0.34)
      * this.config.speed * 2.65;
    this.visualTime += transientRise * (0.06 + this.config.speed * 0.045);
    this.previousTransient = transient;
    const motionGain = 0.12 + audioMotion * 0.84 + transient * 0.58 + lead * 0.18;
    const motion = motionSignal(
      this.config.motionMode,
      this.visualTime * this.config.motionRate,
      this.config.seed
    ) * motionGain;
    const motionAlt = motionSignal(
      this.config.motionAltMode,
      this.visualTime * this.config.motionAltRate + 0.371,
      this.config.seed + 71
    ) * (0.1 + audioMotion * 0.58 + lead * 0.42 + extreme * 0.42);
    const hue = this.config.palette === 0 ? 0 : (
      motionSignal(this.config.hueMode, this.visualTime * this.config.hueRate, this.config.seed + 173)
        * this.config.hueDepth + transientRise * 0.42
    );
    this.updateAudioTextures();
    this.updateCameraTexture(now);
    this.updateSymbolSequence();
    this.drawScene(audioValues, drive, transient, lead, motion, motionAlt, pitch, pitchAmount);
    this.drawFeedback(audioValues, transient, lead, motion, motionAlt, pitch, pitchAmount);
    this.drawPost(audioValues, transient, lead, motion, motionAlt, hue, pitch, pitchAmount);
    this.finishPendingSceneProgram();
    this.warmScenePrograms();
    this.silentRendered = canFreeze;
    this.animationFrame = requestAnimationFrame(this.frame);
  };

  start() {
    if (!this.animationFrame) this.animationFrame = requestAnimationFrame(this.frame);
  }

  stop() {
    cancelAnimationFrame(this.animationFrame);
    this.animationFrame = null;
  }
}

export { SCENE_NAMES, SCENE_PROGRAM_KEYS, createSeededRandom, createSymbolPlan, generatePresetId };
