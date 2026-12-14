const _math = typeof math !== 'undefined' ? math : require('./math.js');
const _levels = typeof levels !== 'undefined' ? levels : require('./levels.js');

const {
  clamp, dist2D,
  mat4Identity, mat4Multiply, mat4Perspective, mat4LookAt,
  mat4Translate, mat4Scale, mat4RotY
} = _math;

const VS_SRC = `
attribute vec3 aPos;
attribute vec2 aUv;
attribute vec3 aColor;

uniform mat4 uMvp;
uniform float uSnap;

varying vec2 vUv;
varying vec3 vColor;
varying float vFogDepth;

void main() {
  vec4 clip = uMvp * vec4(aPos, 1.0);
  if (uSnap > 0.5 && clip.w > 0.0001) {
    vec2 screenPos = clip.xy / clip.w;
    vec2 snapped = floor(screenPos * uSnap + 0.5) / uSnap;
    clip.xy = snapped * clip.w;
  }
  gl_Position = clip;
  vUv = aUv;
  vColor = aColor;
  vFogDepth = max(0.0, clip.w);
}
`;

const FS_SRC = `
precision mediump float;

varying vec2 vUv;
varying vec3 vColor;
varying float vFogDepth;

uniform sampler2D uTex;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

void main() {
  vec4 texel = texture2D(uTex, vUv);
  vec3 lit = vColor * texel.rgb;
  float fogFactor = clamp((vFogDepth - uFogNear) / max(0.001, (uFogFar - uFogNear)), 0.0, 1.0);
  vec3 finalRgb = mix(lit, uFogColor, fogFactor);
  gl_FragColor = vec4(finalRgb, texel.a);
}
`;

function createPs1Texture(gl, kind) {
  const size = 32;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      let r = 180, g = 180, b = 180, a = 255;
      const hash = ((x * 73856093) ^ (y * 19349663)) & 255;

      if (kind === 'floor') {
        const seam = (x === 0 || y === 0) ? -38 : 0;
        const grain = (hash % 18) - 9;
        r = clamp(82 + seam + grain, 20, 255);
        g = clamp(104 + seam + grain, 25, 255);
        b = clamp(114 + seam + grain, 30, 255);
      } else if (kind === 'wall') {
        const band = (y % 8 === 0) ? -42 : ((x % 16 === 0) ? -22 : 0);
        const grain = (hash % 22) - 11;
        r = clamp(92 + band + grain, 24, 255);
        g = clamp(112 + band + grain, 28, 255);
        b = clamp(128 + band + grain, 35, 255);
      } else if (kind === 'bush') {
        const grain = (hash % 24) - 12;
        r = clamp(48 + grain, 18, 255);
        g = clamp(116 + grain, 35, 255);
        b = clamp(72 + grain, 22, 255);
      } else if (kind === 'rail') {
        const stripe = ((x + y) % 8 < 2) ? 45 : -20;
        const grain = (hash % 14) - 7;
        r = clamp(135 + stripe + grain, 40, 255);
        g = clamp(165 + stripe + grain, 50, 255);
        b = clamp(172 + stripe + grain, 55, 255);
      } else if (kind === 'actor') {
        const grain = (hash % 14) - 7;
        r = clamp(210 + grain, 50, 255);
        g = clamp(212 + grain, 50, 255);
        b = clamp(216 + grain, 50, 255);
      } else if (kind === 'cone') {
        r = 255; g = 224; b = 150;
        const edge = Math.min(x, y, size - 1 - x, size - 1 - y);
        a = edge < 3 ? 65 : 135;
      }

      data[idx + 0] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = a;
    }
  }

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.WRAP_T, gl.REPEAT);
  return tex;
}

function buildBoxGeometry() {
  const verts = [];
  function pushQuad(p0, p1, p2, p3, shade) {
    const c = [shade * 0.92, shade * 0.98, shade * 1.04];
    const uvs = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const pts = [p0, p1, p2, p3];
    const triIdx = [0, 1, 2, 0, 2, 3];
    for (let k = 0; k < triIdx.length; k++) {
      const pt = pts[triIdx[k]];
      const uv = uvs[triIdx[k]];
      verts.push(pt[0], pt[1], pt[2], uv[0], uv[1], c[0], c[1], c[2]);
    }
  }

  pushQuad([-0.5, 1, 0.5], [0.5, 1, 0.5], [0.5, 1, -0.5], [-0.5, 1, -0.5], 1.05);
  pushQuad([-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 1, 0.5], [-0.5, 1, 0.5], 0.92);
  pushQuad([0.5, 0, -0.5], [-0.5, 0, -0.5], [-0.5, 1, -0.5], [0.5, 1, -0.5], 0.72);
  pushQuad([0.5, 0, 0.5], [0.5, 0, -0.5], [0.5, 1, -0.5], [0.5, 1, 0.5], 0.84);
  pushQuad([-0.5, 0, -0.5], [-0.5, 0, 0.5], [-0.5, 1, 0.5], [-0.5, 1, -0.5], 0.78);

  return new Float32Array(verts);
}

function buildConeGeometry() {
  const halfAngle = 0.52;
  const xL = Math.sin(-halfAngle);
  const zL = Math.cos(-halfAngle);
  const xR = Math.sin(halfAngle);
  const zR = Math.cos(halfAngle);
  return new Float32Array([
    0, 0.06, 0, 0.5, 0.0, 1.0, 1.0, 0.9,
    xL, 0.06, zL, 0.0, 1.0, 0.75, 0.75, 0.65,
    xR, 0.06, zR, 1.0, 1.0, 0.75, 0.75, 0.65
  ]);
}

function create2dFallback(canvas) {
  const ctx = canvas.getContext ? canvas.getContext('2d') : null;
  let w = 320;
  let h = 180;

  function resize(cssW, cssH) {
    w = Math.max(220, Math.round((cssW || 320) * 0.5));
    h = Math.max(140, Math.round((cssH || 180) * 0.5));
    canvas.width = w;
    canvas.height = h;
  }

  function render(state) {
    if (!ctx || !state || !state.stage) return;
    const st = state.stage;
    const p = st.player;
    ctx.fillStyle = '#07141a';
    ctx.fillRect(0, 0, w, h);

    const tilePx = Math.max(12, Math.min(28, Math.floor(Math.min(w / (st.w + 2), h / (st.h + 2)))));
    const ox = Math.floor((w - st.w * tilePx) * 0.5 - (p.x - st.w * 0.5) * tilePx * 0.35);
    const oy = Math.floor((h - st.h * tilePx) * 0.5 - (p.y - st.h * 0.5) * tilePx * 0.35);

    for (let y = 0; y < st.h; y++) {
      for (let x = 0; x < st.w; x++) {
        const px = ox + x * tilePx;
        const py = oy + y * tilePx;
        const t = st.tiles[y][x];
        ctx.fillStyle = '#12262f';
        ctx.fillRect(px, py, tilePx - 1, tilePx - 1);
        if (t === 1) {
          ctx.fillStyle = '#335260';
          ctx.fillRect(px, py, tilePx - 1, tilePx - 1);
        } else if (t === 2) {
          ctx.fillStyle = '#2d6a49';
          ctx.fillRect(px + 2, py + 2, tilePx - 5, tilePx - 5);
        } else if (t === 3) {
          ctx.fillStyle = '#79a8ad';
          ctx.fillRect(px + 2, py + Math.floor(tilePx * 0.35), tilePx - 4, Math.max(3, Math.floor(tilePx * 0.3)));
        }
      }
    }

    if (st.wrench && !st.wrench.taken) {
      ctx.fillStyle = '#6ec4b4';
      ctx.fillRect(ox + (st.wrench.x + 0.3) * tilePx, oy + (st.wrench.y + 0.3) * tilePx, 6, 6);
    }
    if (st.weaponCache && !st.weaponCache.taken) {
      ctx.fillStyle = '#e89f42';
      ctx.fillRect(ox + (st.weaponCache.x + 0.3) * tilePx, oy + (st.weaponCache.y + 0.3) * tilePx, 6, 6);
    }
    if (st.terminal) {
      ctx.fillStyle = '#f0a642';
      ctx.fillRect(ox + st.terminal.x * tilePx + 3, oy + st.terminal.y * tilePx + 3, tilePx - 6, tilePx - 6);
    }

    for (const g of st.guards) {
      ctx.fillStyle = g.mode === 'reading' ? '#f2c35c' : '#e0583c';
      ctx.beginPath();
      ctx.arc(ox + g.x * tilePx, oy + g.y * tilePx, Math.max(4, tilePx * 0.28), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#fff0b8';
    ctx.beginPath();
    ctx.arc(ox + p.x * tilePx, oy + p.y * tilePx, Math.max(4, tilePx * 0.3), 0, Math.PI * 2);
    ctx.fill();
  }

  return { resize, render, mode: '2D' };
}

function createRenderer(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function') return null;
  const gl =
    canvas.getContext('webgl', { antialias: false, alpha: false, depth: true }) ||
    canvas.getContext('experimental-webgl', { antialias: false, alpha: false, depth: true });
  if (!gl) return create2dFallback(canvas);

  function compile(type, src) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
    return sh;
  }

  const vs = compile(gl.VERTEX_SHADER, VS_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FS_SRC);
  if (!vs || !fs) return create2dFallback(canvas);

  const prog = gl.createProgram();
  if (!prog) return create2dFallback(canvas);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return create2dFallback(canvas);
  gl.useProgram(prog);

  const aPos = gl.getAttribLocation(prog, 'aPos');
  const aUv = gl.getAttribLocation(prog, 'aUv');
  const aColor = gl.getAttribLocation(prog, 'aColor');
  const uMvp = gl.getUniformLocation(prog, 'uMvp');
  const uSnap = gl.getUniformLocation(prog, 'uSnap');
  const uTex = gl.getUniformLocation(prog, 'uTex');
  const uFogColor = gl.getUniformLocation(prog, 'uFogColor');
  const uFogNear = gl.getUniformLocation(prog, 'uFogNear');
  const uFogFar = gl.getUniformLocation(prog, 'uFogFar');

  const boxData = buildBoxGeometry();
  const boxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, boxBuf);
  gl.bufferData(gl.ARRAY_BUFFER, boxData, gl.STATIC_DRAW);
  const boxVertCount = boxData.length / 8;

  const coneData = buildConeGeometry();
  const coneBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, coneBuf);
  gl.bufferData(gl.ARRAY_BUFFER, coneData, gl.STATIC_DRAW);
  const coneVertCount = coneData.length / 8;

  const textures = {
    floor: createPs1Texture(gl, 'floor'),
    wall: createPs1Texture(gl, 'wall'),
    bush: createPs1Texture(gl, 'bush'),
    rail: createPs1Texture(gl, 'rail'),
    actor: createPs1Texture(gl, 'actor'),
    cone: createPs1Texture(gl, 'cone')
  };

  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0.025, 0.065, 0.085, 1.0);

  let viewW = 320;
  let viewH = 180;

  function resize(cssW, cssH) {
    const scale = 0.5;
    viewW = Math.max(220, Math.round((cssW || 320) * scale));
    viewH = Math.max(140, Math.round((cssH || 180) * scale));
    canvas.width = viewW;
    canvas.height = viewH;
    gl.viewport(0, 0, viewW, viewH);
  }

  function bindBuffer(buf) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const stride = 8 * 4;
    if (aPos >= 0) {
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, stride, 0);
    }
    if (aUv >= 0) {
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, stride, 3 * 4);
    }
    if (aColor >= 0) {
      gl.enableVertexAttribArray(aColor);
      gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, stride, 5 * 4);
    }
  }

  function drawPart(vp, texKey, x, y, z, sx, sy, sz, yaw, tint, snap) {
    let m = mat4Identity();
    m = mat4Translate(m, x, y, z);
    if (yaw) m = mat4RotY(m, yaw);
    m = mat4Scale(m, sx, sy, sz);
    const mvp = mat4Multiply(vp, m);
    gl.uniformMatrix4fv(uMvp, false, mvp);
    gl.uniform1f(uSnap, snap ? 120.0 : 0.0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures[texKey] || textures.actor);
    gl.uniform1i(uTex, 0);
    if (aColor >= 0) gl.vertexAttrib3f(aColor, tint[0], tint[1], tint[2]);
    gl.drawArrays(gl.TRIANGLES, 0, boxVertCount);
  }

  function drawCharacter(vp, x, z, face, crouch, bodyTint, accentTint) {
    const rotY = Math.PI * 0.5 - face;
    const hScale = crouch ? 0.68 : 1.0;
    const legH = 0.36 * hScale;
    const torsoH = 0.46 * hScale;
    const headH = 0.28 * hScale;
    const stride = crouch ? 0.04 : 0.09;

    drawPart(vp, 'actor', x - Math.cos(face) * stride, 0, z - Math.sin(face) * stride, 0.16, legH, 0.16, rotY, [bodyTint[0] * 0.8, bodyTint[1] * 0.8, bodyTint[2] * 0.8], true);
    drawPart(vp, 'actor', x + Math.cos(face) * stride, 0, z + Math.sin(face) * stride, 0.16, legH, 0.16, rotY, [bodyTint[0] * 0.8, bodyTint[1] * 0.8, bodyTint[2] * 0.8], true);
    drawPart(vp, 'actor', x, legH, z, 0.42, torsoH, 0.26, rotY, bodyTint, true);

    const headY = legH + torsoH;
    drawPart(vp, 'actor', x, headY, z, 0.26, headH, 0.26, rotY, [0.92, 0.78, 0.64], true);
    drawPart(vp, 'actor', x + Math.cos(face) * 0.12, headY + headH * 0.42, z + Math.sin(face) * 0.12, 0.22, 0.08, 0.12, rotY, accentTint, true);
  }

  function drawCone(vp, x, z, yaw, range, halfFov, rgb) {
    bindBuffer(coneBuf);
    let m = mat4Identity();
    m = mat4Translate(m, x, 0.02, z);
    m = mat4RotY(m, Math.PI * 0.5 - yaw);
    const spread = Math.tan(halfFov) * 2.0;
    m = mat4Scale(m, range * spread, 1.0, range);
    const mvp = mat4Multiply(vp, m);
    gl.uniformMatrix4fv(uMvp, false, mvp);
    gl.uniform1f(uSnap, 0.0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, textures.cone);
    gl.uniform1i(uTex, 0);
    if (aColor >= 0) gl.vertexAttrib3f(aColor, rgb[0], rgb[1], rgb[2]);
    gl.drawArrays(gl.TRIANGLES, 0, coneVertCount);
    bindBuffer(boxBuf);
  }

  function render(state) {
    const st = state.stage;
    const p = st.player;

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(uFogColor, 0.03, 0.08, 0.105);
    gl.uniform1f(uFogNear, 6.5);
    gl.uniform1f(uFogFar, 19.5);

    const camDist = 3.2;
    const camHeight = 2.15;
    const eyeX = p.x - Math.cos(p.face) * camDist;
    const eyeZ = p.y - Math.sin(p.face) * camDist;
    const targetX = p.x + Math.cos(p.face) * 1.4;
    const targetZ = p.y + Math.sin(p.face) * 1.4;

    const proj = mat4Perspective(1.02, viewW / Math.max(1, viewH), 0.15, 36.0);
    const view = mat4LookAt([eyeX, camHeight, eyeZ], [targetX, 0.72, targetZ], [0, 1, 0]);
    const vp = mat4Multiply(proj, view);

    bindBuffer(boxBuf);

    for (let y = 0; y < st.h; y++) {
      for (let x = 0; x < st.w; x++) {
        const cx = x + 0.5;
        const cz = y + 0.5;
        if (dist2D(eyeX, eyeZ, cx, cz) > 22.0) continue;

        const t = st.tiles[y][x];
        drawPart(vp, 'floor', cx, -0.2, cz, 1.0, 0.2, 1.0, 0, [0.85, 0.92, 0.96], false);

        if (t === 1) {
          drawPart(vp, 'wall', cx, 0.0, cz, 1.0, 1.75, 1.0, 0, [0.78, 0.88, 0.95], true);
        } else if (t === 2) {
          drawPart(vp, 'bush', cx, 0.0, cz, 0.86, 0.54, 0.86, 0, [0.76, 0.95, 0.82], true);
        } else if (t === 3) {
          drawPart(vp, 'rail', cx, 0.0, cz, 0.92, 0.56, 0.22, 0, [0.75, 0.95, 0.92], true);
        }
      }
    }

    if (st.wrench && !st.wrench.taken) {
      drawPart(vp, 'rail', st.wrench.x + 0.5, 0.05, st.wrench.y + 0.5, 0.36, 0.12, 0.16, state.time, [0.45, 0.92, 0.84], true);
    }
    if (st.weaponCache && !st.weaponCache.taken) {
      drawPart(vp, 'rail', st.weaponCache.x + 0.5, 0.05, st.weaponCache.y + 0.5, 0.42, 0.16, 0.22, 0.2, [0.95, 0.65, 0.25], true);
    }
    if (st.terminal) {
      const pulse = 0.75 + 0.25 * Math.sin(state.time * 6.0);
      drawPart(vp, 'rail', st.terminal.x + 0.5, 0.0, st.terminal.y + 0.5, 0.78, 1.15, 0.78, 0, [0.95 * pulse, 0.65 * pulse, 0.25], true);
    }

    for (const g of st.guards) {
      const isReading = g.mode === 'reading';
      const isInv = g.mode === 'investigate';
      const bodyTint = isReading ? [0.92, 0.68, 0.38] : (isInv ? [0.95, 0.52, 0.34] : [0.52, 0.66, 0.74]);
      const accentTint = isReading ? [0.95, 0.85, 0.35] : [0.95, 0.32, 0.24];
      drawCharacter(vp, g.x, g.y, g.face, isReading, bodyTint, accentTint);
      if (!isReading) {
        drawCone(vp, g.x, g.y, g.face, p.crouch ? 3.3 : 4.9, 0.48, isInv ? [0.95, 0.55, 0.25] : [0.92, 0.35, 0.25]);
      }
    }

    for (const l of st.lights) {
      drawCone(vp, l.x, l.y, l.yaw, p.crouch ? l.range * 0.78 : l.range, l.halfFov, [0.95, 0.84, 0.45]);
    }

    drawCharacter(vp, p.x, p.y, p.face, p.crouch, [0.35, 0.45, 0.55], [0.95, 0.72, 0.32]);
  }

  return { resize, render, mode: 'GL1' };
}

if (typeof module !== 'undefined') {
  module.exports = { createRenderer };
}
