(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};
  const math = S.math || (typeof require === 'function' ? require('./math.js') : null);
  const {
    clamp, lerp,
    mat4Identity, mat4Multiply, mat4Perspective, mat4LookAt,
    mat4Translate, mat4Scale, mat4RotY
  } = math;

  const VS_SRC = `
precision mediump float;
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
    vec2 ndc = clip.xy / clip.w;
    clip.xy = (floor(ndc * uSnap + 0.5) / uSnap) * clip.w;
  }
  gl_Position = clip;
  vUv = aUv;
  vColor = aColor;
  vFogDepth = max(0.0, clip.w);
}`;

  const FS_SRC = `
precision mediump float;
varying vec2 vUv;
varying vec3 vColor;
varying float vFogDepth;
uniform sampler2D uTex;
uniform vec3 uTint;
uniform float uAlpha;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
void main() {
  vec4 texel = texture2D(uTex, vUv);
  vec3 lit = vColor * uTint * texel.rgb;
  float fog = clamp((vFogDepth - uFogNear) / max(0.001, uFogFar - uFogNear), 0.0, 1.0);
  gl_FragColor = vec4(mix(lit, uFogColor, fog), texel.a * uAlpha);
}`;

  function createPs1Texture(gl, kind) {
    const size = 64, data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4;
        const h = ((x * 73856093) ^ (y * 19349663) ^ ((x + y) * 83492791)) & 255;
        const grit = (h % 18) - 9;
        let r = 160, g = 168, b = 172, a = 255;
        if (kind === 'floor') {
          const seam = (x === 0 || y === 0 || x === 32 || y === 32) ? -22 : 0;
          const damp = ((x > 8 && x < 24 && y > 10 && y < 26) ? -10 : 0);
          r = clamp(66 + seam + damp + grit * 0.7, 22, 255);
          g = clamp(80 + seam + damp + grit * 0.7, 26, 255);
          b = clamp(88 + seam + damp + grit * 0.7, 30, 255);
        } else if (kind === 'wall') {
          const panel = (y === 0 || y === 18 || y === 38 || x === 0 || x === 32) ? -28 : 0;
          const grime = y > 50 ? -(y - 50) * 2.2 : 0;
          const snowTop = y < 4 ? 26 : 0;
          const hazard = (y >= 54 && y <= 59 && (((x + y) >> 3) & 1) === 0);
          if (hazard) {
            r = 152 + grit * 0.5; g = 122 + grit * 0.5; b = 36;
          } else {
            r = clamp(82 + panel + grime + snowTop + grit * 0.8, 20, 255);
            g = clamp(96 + panel + grime + snowTop + grit * 0.8, 24, 255);
            b = clamp(108 + panel + grime + snowTop + grit * 0.8, 28, 255);
          }
        } else if (kind === 'crate') {
          const edge = (x < 4 || x > 59 || y < 4 || y > 59) ? -28 : 0;
          const rib = (x % 10 < 2) ? -18 : 6;
          r = clamp(84 + edge + rib + grit * 0.7, 24, 255);
          g = clamp(92 + edge + rib + grit * 0.7, 28, 255);
          b = clamp(78 + edge + rib + grit * 0.7, 24, 255);
        } else if (kind === 'hedge') {
          const leaf = (h % 42) - 21;
          const darkBase = y > 44 ? -18 : 0;
          r = clamp(28 + leaf * 0.5 + darkBase, 10, 255);
          g = clamp(62 + leaf + darkBase, 18, 255);
          b = clamp(38 + leaf * 0.6 + darkBase, 12, 255);
        } else if (kind === 'rail') {
          const bar = (y < 10 || y > 52 || x % 16 < 3) ? 28 : -34;
          r = clamp(88 + bar + grit * 0.5, 22, 255);
          g = clamp(106 + bar + grit * 0.5, 26, 255);
          b = clamp(114 + bar + grit * 0.5, 30, 255);
        } else if (kind === 'water') {
          const wave = ((y % 8 < 2 && ((x + y * 3) % 14 < 5)) ? 20 : 0);
          r = clamp(16 + wave + grit * 0.4, 8, 255);
          g = clamp(34 + wave + grit * 0.4, 14, 255);
          b = clamp(46 + wave + grit * 0.4, 20, 255);
        } else if (kind === 'terminal') {
          const screen = (x > 10 && x < 54 && y > 10 && y < 38);
          if (screen) {
            const scan = (y & 1) ? -20 : 12;
            r = clamp(36 + scan, 10, 255); g = clamp(136 + scan, 30, 255); b = clamp(118 + scan, 25, 255);
          } else {
            r = clamp(48 + grit * 0.5, 16, 255); g = clamp(56 + grit * 0.5, 18, 255); b = clamp(62 + grit * 0.5, 20, 255);
          }
        } else if (kind === 'actor') {
          r = clamp(210 + grit * 0.6, 80, 255); g = clamp(214 + grit * 0.6, 80, 255); b = clamp(218 + grit * 0.6, 80, 255);
        } else if (kind === 'cone') {
          r = 255; g = 240; b = 200;
          const edge = Math.min(x, y, size - 1 - x, size - 1 - y);
          a = edge < 4 ? 85 : 170;
        }
        data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = a;
      }
    }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    return tex;
  }

  function buildBoxGeometry() {
    const v = [];
    function quad(p0, p1, p2, p3, topSh, botSh) {
      const uvs = [[0,1],[1,1],[1,0],[0,0]], pts = [p0,p1,p2,p3];
      const shs = [botSh, botSh, topSh, topSh], idx = [0,1,2,0,2,3];
      for (let k = 0; k < 6; k++) {
        const pt = pts[idx[k]], uv = uvs[idx[k]], sh = shs[idx[k]];
        v.push(pt[0], pt[1], pt[2], uv[0], uv[1], sh * 0.92, sh * 0.98, sh * 1.04);
      }
    }
    quad([-0.5,1,0.5],[0.5,1,0.5],[0.5,1,-0.5],[-0.5,1,-0.5], 0.92, 0.92);
    quad([-0.5,0,0.5],[0.5,0,0.5],[0.5,1,0.5],[-0.5,1,0.5], 1.06, 0.56);
    quad([0.5,0,-0.5],[-0.5,0,-0.5],[-0.5,1,-0.5],[0.5,1,-0.5], 0.72, 0.42);
    quad([0.5,0,0.5],[0.5,0,-0.5],[0.5,1,-0.5],[0.5,1,0.5], 0.86, 0.48);
    quad([-0.5,0,-0.5],[-0.5,0,0.5],[-0.5,1,0.5],[-0.5,1,-0.5], 0.78, 0.44);
    return new Float32Array(v);
  }

  function buildConeGeometry() {
    const a = 0.5;
    return new Float32Array([
      0, 0.05, 0, 0.5, 0, 1, 1, 1,
      Math.sin(-a), 0.05, Math.cos(-a), 0, 1, 0.72, 0.72, 0.68,
      Math.sin(a),  0.05, Math.cos(a),  1, 1, 0.72, 0.72, 0.68
    ]);
  }

  function create2dFallback(canvas) {
    let target = canvas;
    if (canvas && canvas.parentNode && typeof root.document !== 'undefined' && root.document.createElement) {
      const fresh = root.document.createElement('canvas');
      fresh.id = canvas.id; fresh.className = canvas.className;
      canvas.parentNode.replaceChild(fresh, canvas);
      target = fresh;
    }
    const ctx = target && target.getContext ? target.getContext('2d') : null;
    let w = 360, h = 640, camX = 10.5, camY = 12.5, camInit = false;
    function resize(cw, ch) {
      w = Math.max(240, Math.round((cw || 360) * 0.75));
      h = Math.max(240, Math.round((ch || 640) * 0.75));
      if (target) { target.width = w; target.height = h; }
    }
    function render(state) {
      if (!ctx || !state || !state.stage) return;
      const st = state.stage, p = st.player;
      if (!camInit) { camX = p.x; camY = p.y; camInit = true; }
      camX = lerp(camX, p.x, 0.16); camY = lerp(camY, p.y, 0.16);
      ctx.fillStyle = '#071117'; ctx.fillRect(0, 0, w, h);
      const ts = 34, ox = w * 0.5 - camX * ts, oy = h * 0.5 - camY * ts;
      for (let y = 0; y < st.h; y++) {
        for (let x = 0; x < st.w; x++) {
          const px = ox + x * ts, py = oy + y * ts, t = st.tiles[y][x];
          if (px < -ts || px > w + ts || py < -ts || py > h + ts) continue;
          ctx.fillStyle = t === 1 ? '#31444e' : (t === 2 ? '#1a3f28' : (t === 4 ? '#4d5444' : (t === 5 ? '#0d222e' : (t === 7 ? '#7a2520' : '#18242b'))));
          ctx.fillRect(px, py, ts - 1, ts - 1);
        }
      }
      for (const b of st.bullets) { ctx.fillStyle = '#ffe066'; ctx.fillRect(ox + b.x * ts - 2, oy + b.y * ts - 2, 5, 5); }
      for (const g of st.guards) {
        if (g.mode === 'dead' && g.bodyHidden) continue;
        ctx.fillStyle = g.mode === 'dead' ? '#58646e' : (g.mode === 'alert' ? '#ff4c3b' : '#7b8c94');
        ctx.beginPath(); ctx.arc(ox + g.x * ts, oy + g.y * ts, 8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#d8e4f0';
      ctx.beginPath(); ctx.arc(ox + p.x * ts, oy + p.y * ts, 8, 0, Math.PI * 2); ctx.fill();
    }
    return { resize, render, mode: '2D' };
  }

  function createRenderer(canvas) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    const opts = { antialias: false, alpha: false, depth: true };
    let gl = null, glMode = 'GL1';
    const tries = [['webgl', opts, 'GL1'], ['webgl2', opts, 'GL2'], ['webgl', null, 'GL1'], ['experimental-webgl', opts, 'GL1']];
    for (let i = 0; i < tries.length; i++) {
      try { gl = tries[i][1] ? canvas.getContext(tries[i][0], tries[i][1]) : canvas.getContext(tries[i][0]); } catch (e) { gl = null; }
      if (gl) { glMode = tries[i][2]; break; }
    }
    if (!gl) return create2dFallback(canvas);

    function compile(type, src) {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src); gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    }
    const vs = compile(gl.VERTEX_SHADER, VS_SRC), fs = compile(gl.FRAGMENT_SHADER, FS_SRC);
    if (!vs || !fs) return create2dFallback(canvas);
    const prog = gl.createProgram();
    if (!prog) return create2dFallback(canvas);
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return create2dFallback(canvas);
    gl.useProgram(prog);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    const aUv = gl.getAttribLocation(prog, 'aUv');
    const aColor = gl.getAttribLocation(prog, 'aColor');
    const uMvp = gl.getUniformLocation(prog, 'uMvp');
    const uSnap = gl.getUniformLocation(prog, 'uSnap');
    const uTex = gl.getUniformLocation(prog, 'uTex');
    const uTint = gl.getUniformLocation(prog, 'uTint');
    const uAlpha = gl.getUniformLocation(prog, 'uAlpha');
    const uFogColor = gl.getUniformLocation(prog, 'uFogColor');
    const uFogNear = gl.getUniformLocation(prog, 'uFogNear');
    const uFogFar = gl.getUniformLocation(prog, 'uFogFar');

    const boxData = buildBoxGeometry(), boxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, boxBuf);
    gl.bufferData(gl.ARRAY_BUFFER, boxData, gl.STATIC_DRAW);
    const boxCount = boxData.length / 8;

    const coneData = buildConeGeometry(), coneBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, coneBuf);
    gl.bufferData(gl.ARRAY_BUFFER, coneData, gl.STATIC_DRAW);
    const coneCount = coneData.length / 8;

    const tex = {
      floor: createPs1Texture(gl, 'floor'), wall: createPs1Texture(gl, 'wall'),
      crate: createPs1Texture(gl, 'crate'), hedge: createPs1Texture(gl, 'hedge'),
      rail: createPs1Texture(gl, 'rail'), water: createPs1Texture(gl, 'water'),
      terminal: createPs1Texture(gl, 'terminal'), actor: createPs1Texture(gl, 'actor'),
      cone: createPs1Texture(gl, 'cone')
    };

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let viewW = 360, viewH = 640, camX = 10.5, camZ = 12.5, lastStage = -1, lastRunId = -1, lastCamBack = 4.3, lastCamHigh = 5.4;
    let wallScale = null;

    function resetCutaway(st) {
      wallScale = Array.from({ length: st.h }, () => new Float32Array(st.w).fill(1.0));
    }

    function resize(cssW, cssH) {
      const scale = 0.68;
      viewW = Math.max(240, Math.round((cssW || 360) * scale));
      viewH = Math.max(240, Math.round((cssH || 640) * scale));
      canvas.width = viewW; canvas.height = viewH;
      gl.viewport(0, 0, viewW, viewH);
    }

    function bind(buf) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const stride = 32;
      if (aPos >= 0) { gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, stride, 0); }
      if (aUv >= 0) { gl.enableVertexAttribArray(aUv); gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, stride, 12); }
      if (aColor >= 0) { gl.enableVertexAttribArray(aColor); gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, stride, 20); }
    }

    function drawBox(vp, texKey, x, y, z, sx, sy, sz, yaw, tint, snap, alpha) {
      let m = mat4Translate(mat4Identity(), x, y, z);
      if (yaw) m = mat4RotY(m, yaw);
      m = mat4Scale(m, sx, sy, sz);
      gl.uniformMatrix4fv(uMvp, false, mat4Multiply(vp, m));
      gl.uniform1f(uSnap, snap ? 175.0 : 0.0);
      gl.uniform3f(uTint, tint[0], tint[1], tint[2]);
      gl.uniform1f(uAlpha, alpha === undefined ? 1.0 : alpha);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex[texKey] || tex.actor);
      gl.uniform1i(uTex, 0);
      gl.drawArrays(gl.TRIANGLES, 0, boxCount);
    }

    function drawHedgeCluster(vp, cx, cz) {
      drawBox(vp, 'hedge', cx - 0.16, 0.0, cz + 0.12, 0.56, 0.64, 0.54, 0.25, [0.82, 0.96, 0.84], true, 1.0);
      drawBox(vp, 'hedge', cx + 0.18, 0.0, cz - 0.10, 0.52, 0.74, 0.52, -0.35, [0.74, 0.88, 0.76], true, 1.0);
      drawBox(vp, 'hedge', cx, 0.12, cz, 0.48, 0.54, 0.48, 0.75, [0.9, 1.04, 0.92], true, 1.0);
    }

    function drawSoldier(vp, x, z, face, crouch, walkPhase, isPlayer, mode, hasWeapon, mark, inHedge, bodyHidden, timeNow, leanX, leanZ) {
      const lx = leanX || 0, lz = leanZ || 0;
      const rotY = Math.PI * 0.5 - face;
      const fx = Math.cos(face), fz = Math.sin(face);
      const rx = -fz, rz = fx;
      if (isPlayer) {
        const ringCol = inHedge ? [0.32, 1.0, 0.62] : [0.75, 0.86, 0.94];
        drawBox(vp, 'actor', x, 0.02, z, 0.68, 0.02, 0.68, 0, ringCol, false, 0.42);
      } else if (mode !== 'dead' || !bodyHidden) {
        drawBox(vp, 'actor', x, 0.01, z, 0.56, 0.02, 0.56, 0, [0.02, 0.04, 0.06], false, 0.55);
      }

      if (mode === 'dead') {
        if (bodyHidden) return;
        const warn = 0.65 + 0.35 * Math.sin((timeNow || 0) * 6.0);
        drawBox(vp, 'actor', x, 0.04, z, 0.86, 0.14, 0.34, rotY, [0.28, 0.32, 0.36], true, 1.0);
        drawBox(vp, 'actor', x + fx * 0.32, 0.05, z + fz * 0.32, 0.22, 0.14, 0.22, rotY, [0.46, 0.42, 0.40], true, 1.0);
        drawBox(vp, 'actor', x, 0.02, z, 0.98, 0.02, 0.52, rotY, [0.95 * warn, 0.32 * warn, 0.22], false, 0.45);
        return;
      }

      if (mode === 'stunned') {
        drawBox(vp, 'actor', x, 0.04, z, 0.82, 0.18, 0.34, rotY, [0.34, 0.39, 0.42], true, 1.0);
        return;
      }

      const hs = crouch ? 0.66 : 1.0;
      const legH = 0.44 * hs, torsoH = 0.48 * hs, headH = 0.24 * hs;
      const stride = Math.sin(walkPhase || 0) * (crouch ? 0.06 : 0.14);

      const suit = isPlayer ? [0.22, 0.28, 0.34] : (mode === 'alert' ? [0.46, 0.42, 0.38] : [0.38, 0.43, 0.45]);
      const vest = isPlayer ? [0.14, 0.18, 0.22] : [0.24, 0.28, 0.30];
      const boot = [0.12, 0.14, 0.16];

      drawBox(vp, 'actor', x + rx * 0.11 + fx * stride, 0, z + rz * 0.11 + fz * stride, 0.15, legH, 0.17, rotY, boot, true, 1.0);
      drawBox(vp, 'actor', x - rx * 0.11 - fx * stride, 0, z - rz * 0.11 - fz * stride, 0.15, legH, 0.17, rotY, boot, true, 1.0);
      drawBox(vp, 'actor', x + lx * 0.6, legH, z + lz * 0.6, 0.42, torsoH, 0.24, rotY, suit, true, 1.0);
      drawBox(vp, 'actor', x + lx * 0.6, legH + torsoH * 0.15, z + lz * 0.6, 0.46, torsoH * 0.65, 0.28, rotY, vest, true, 1.0);
      const armY = legH + torsoH * 0.35;
      drawBox(vp, 'actor', x + rx * 0.27 - fx * stride * 0.5, armY, z + rz * 0.27 - fz * stride * 0.5, 0.12, torsoH * 0.62, 0.13, rotY, suit, true, 1.0);
      drawBox(vp, 'actor', x - rx * 0.27 + fx * 0.12, armY + 0.04, z - rz * 0.27 + fz * 0.12, 0.12, torsoH * 0.56, 0.15, rotY, suit, true, 1.0);
      if (!isPlayer || hasWeapon) {
        const gunLen = isPlayer ? 0.28 : 0.48;
        drawBox(vp, 'actor', x - rx * 0.18 + fx * 0.28, legH + torsoH * 0.52, z - rz * 0.18 + fz * 0.28, 0.08, 0.08, gunLen, rotY, [0.16, 0.18, 0.20], true, 1.0);
      }
      const hy = legH + torsoH;
      if (isPlayer) {
        drawBox(vp, 'actor', x + lx, hy, z + lz, 0.23, headH, 0.23, rotY, [0.86, 0.70, 0.58], true, 1.0);
        drawBox(vp, 'actor', x + lx, hy + headH * 0.68, z + lz, 0.25, headH * 0.42, 0.25, rotY, [0.20, 0.16, 0.13], true, 1.0);
        drawBox(vp, 'actor', x + lx, hy + headH * 0.52, z + lz, 0.26, 0.06, 0.26, rotY, [0.76, 0.82, 0.88], true, 1.0);
      } else {
        drawBox(vp, 'actor', x, hy, z, 0.24, headH, 0.24, rotY, [0.26, 0.30, 0.32], true, 1.0);
        const visCol = mode === 'alert' ? [1.0, 0.22, 0.16] : (mode === 'investigate' || mode === 'reading' ? [1.0, 0.78, 0.24] : [0.76, 0.24, 0.2]);
        drawBox(vp, 'actor', x + fx * 0.11, hy + headH * 0.45, z + fz * 0.11, 0.21, 0.07, 0.08, rotY, visCol, true, 1.0);
      }
      if (mark === '!' || mark === '?') {
        const mc = mark === '!' ? [1.0, 0.22, 0.18] : [1.0, 0.82, 0.24];
        const my = hy + headH + 0.26;
        drawBox(vp, 'actor', x, my + 0.12, z, 0.11, 0.32, 0.11, 0, mc, false, 1.0);
        drawBox(vp, 'actor', x, my - 0.04, z, 0.11, 0.10, 0.11, 0, mc, false, 1.0);
      }
    }

    function drawCone(vp, x, z, yaw, range, halfFov, rgb, alpha) {
      bind(coneBuf);
      let m = mat4Translate(mat4Identity(), x, 0.03, z);
      m = mat4RotY(m, Math.PI * 0.5 - yaw);
      m = mat4Scale(m, range * Math.tan(halfFov) * 2.0, 1.0, range);
      gl.uniformMatrix4fv(uMvp, false, mat4Multiply(vp, m));
      gl.uniform1f(uSnap, 0.0);
      gl.uniform3f(uTint, rgb[0], rgb[1], rgb[2]);
      gl.uniform1f(uAlpha, alpha);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex.cone);
      gl.uniform1i(uTex, 0);
      gl.drawArrays(gl.TRIANGLES, 0, coneCount);
      bind(boxBuf);
    }

    function render(state) {
      const st = state.stage, p = st.player;
      if (lastStage !== st.index || lastRunId !== state.runId || !wallScale) { camX = p.x; camZ = p.y; lastStage = st.index; lastRunId = state.runId; resetCutaway(st); }
      const pk = p.peekAmt || 0;
      const pdx = typeof p.peekDirX === 'number' ? p.peekDirX : Math.cos(p.face);
      const pdy = typeof p.peekDirY === 'number' ? p.peekDirY : Math.sin(p.face);
      const leadX = p.x + Math.cos(p.face) * 0.55 + pdx * (pk * 2.5);
      const leadZ = p.y + Math.sin(p.face) * 0.45 + pdy * (pk * 2.5);
      camX = lerp(camX, leadX, pk > 0.05 ? 0.18 : 0.15);
      camZ = lerp(camZ, leadZ, pk > 0.05 ? 0.18 : 0.15);

      const fogR = st.outdoor ? 0.038 : 0.025;
      const fogG = st.outdoor ? 0.068 : 0.045;
      const fogB = st.outdoor ? 0.095 : 0.062;
      gl.clearColor(fogR, fogG, fogB, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(uFogColor, fogR, fogG, fogB);
      gl.uniform1f(uFogNear, 7.5 + pk * 2.2);
      gl.uniform1f(uFogFar, 18.5 + pk * 4.5);

      const aspect = viewW / Math.max(1, viewH);
      const camBack = (aspect < 0.85 ? 4.3 : 3.8) + pk * 1.15;
      const camHigh = (aspect < 0.85 ? 5.4 : 4.6) + pk * 1.35;
      lastCamBack = camBack; lastCamHigh = camHigh;
      const eye = [camX, camHigh, camZ + camBack];
      const target = [camX, 0.42, camZ - 0.65];
      const vp = mat4Multiply(mat4Perspective(0.82, aspect, 0.2, 32.0), mat4LookAt(eye, target, [0, 1, 0]));

      bind(boxBuf);
      const minX = Math.max(0, Math.floor(camX - 11)), maxX = Math.min(st.w - 1, Math.ceil(camX + 11));
      const minY = Math.max(0, Math.floor(camZ - 12)), maxY = Math.min(st.h - 1, Math.ceil(camZ + 9));

      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const cx = x + 0.5, cz = y + 0.5, t = st.tiles[y][x];
          if (t === 5) {
            const waveY = -0.35 + Math.sin(state.time * 2.2 + x * 0.7) * 0.03;
            drawBox(vp, 'water', cx, waveY, cz, 1.0, 0.2, 1.0, 0, [0.85, 0.96, 1.05], false, 1.0);
            continue;
          }
          drawBox(vp, 'floor', cx, -0.2, cz, 1.0, 0.2, 1.0, 0, [0.90, 0.96, 1.0], false, 1.0);

          if (t === 1 || t === 4) {
            const blocksPlayer = cz > p.y + 0.08 && cz < eye[2] + 0.7 && Math.abs(cx - p.x) < 3.4;
            const blocksCam = cz > camZ + 0.08 && cz < eye[2] + 0.7 && Math.abs(cx - camX) < 3.1;
            const targetScale = (blocksPlayer || blocksCam) ? 0.18 : 1.0;
            wallScale[y][x] = lerp(wallScale[y][x], targetScale, 0.26);
            const sc = wallScale[y][x];
            if (t === 1) {
              const tint = sc < 0.7 ? [0.58, 0.72, 0.82] : [0.86, 0.92, 0.98];
              drawBox(vp, 'wall', cx, 0, cz, 1.0, 2.15 * sc, 1.0, 0, tint, true, 1.0);
            } else {
              const crateSc = Math.max(0.32, sc);
              const tint = sc < 0.7 ? [0.68, 0.76, 0.68] : [0.92, 0.96, 0.88];
              drawBox(vp, 'crate', cx, 0, cz, 0.92, 1.18 * crateSc, 0.92, 0, tint, true, 1.0);
            }
          } else if (t === 2) {
            drawHedgeCluster(vp, cx, cz);
          } else if (t === 3) {
            drawBox(vp, 'rail', cx, 0, cz, 0.96, 0.62, 0.14, 0, [0.85, 0.94, 0.98], true, 1.0);
          } else if (t === 6) {
            const open = S.sim && S.sim.isExitUnlocked ? S.sim.isExitUnlocked(st) : true;
            const c = open ? [0.28, 1.0, 0.72] : [0.95, 0.35, 0.25];
            drawBox(vp, 'terminal', cx, 0, cz, 0.92, 1.6, 0.3, 0, c, true, 1.0);
          } else if (t === 7) {
            drawBox(vp, 'rail', cx, 0, cz, 1.0, 1.95, 0.36, 0, [1.0, 0.28, 0.22], true, 1.0);
          }
        }
      }

      const bob = 0.16 + 0.07 * Math.sin(state.time * 5.0);
      if (st.wrench && !st.wrench.taken) drawBox(vp, 'actor', st.wrench.x + 0.5, bob, st.wrench.y + 0.5, 0.44, 0.12, 0.16, state.time * 2.5, [0.38, 1.0, 0.88], true, 1.0);
      if (st.weaponCache && !st.weaponCache.taken) drawBox(vp, 'crate', st.weaponCache.x + 0.5, 0.08, st.weaponCache.y + 0.5, 0.52, 0.24, 0.32, state.time * 1.4, [1.0, 0.72, 0.25], true, 1.0);
      if (st.sleeper && !st.sleeper.awake) drawSoldier(vp, st.sleeper.x + 0.5, st.sleeper.y + 0.5, 0.4, true, 0, false, 'stunned', false, '', false, false, state.time);
      if (st.breaker && !st.breaker.broken) {
        const bp = 0.7 + 0.3 * Math.sin(state.time * 8.0);
        drawBox(vp, 'terminal', st.breaker.x + 0.5, 0, st.breaker.y + 0.5, 0.55, 1.05, 0.55, 0, [1.0 * bp, 0.24, 0.18], true, 1.0);
      }
      for (const pk of st.pickups) if (pk.active) drawBox(vp, 'actor', pk.x, bob, pk.y, 0.28, 0.08, 0.36, state.time * 2.0, [1.0, 0.86, 0.35], true, 1.0);
      for (const rat of st.rations) if (rat.active) drawBox(vp, 'crate', rat.x, bob, rat.y, 0.34, 0.22, 0.28, state.time * 1.8, [0.35, 1.0, 0.55], true, 1.0);
      for (const am of st.ammoPacks) if (am.active) drawBox(vp, 'crate', am.x, bob, am.y, 0.36, 0.20, 0.26, state.time * 1.8, [1.0, 0.75, 0.28], true, 1.0);
      for (const dm of st.droppedMags) drawBox(vp, 'actor', dm.x, 0.04, dm.y, 0.30, 0.06, 0.38, 0.5, [1.0, 0.82, 0.32], true, 1.0);
      for (const td of (st.thrownDecoys || [])) drawBox(vp, 'actor', td.x, td.z, td.y, 0.30, 0.08, 0.38, state.time * 14.0, [1.0, 0.90, 0.42], true, 1.0);
      for (const doc of st.dossiers) if (!doc.read) drawBox(vp, 'terminal', doc.x + 0.5, bob, doc.y + 0.5, 0.36, 0.46, 0.14, state.time * 1.9, [0.35, 1.0, 0.65], true, 1.0);
      if (st.neuralHub) drawBox(vp, 'terminal', st.neuralHub.x + 0.5, 0, st.neuralHub.y + 0.5, 0.78, 1.5, 0.78, 0, st.neuralHub.linked ? [0.32, 1.0, 0.72] : [0.28, 0.76, 1.0], true, 1.0);
      if (st.terminal) {
        const unlocked = !st.neuralHub || st.neuralHub.linked;
        const pulse = 0.78 + 0.22 * Math.sin(state.time * 6.0);
        drawBox(vp, 'terminal', st.terminal.x + 0.5, 0, st.terminal.y + 0.5, 0.86, 1.65, 0.86, 0, unlocked ? [1.0 * pulse, 0.68 * pulse, 0.2] : [0.75, 0.24, 0.24], true, 1.0);
      }

      gl.depthMask(false);
      for (const g of st.guards) {
        if (g.mode === 'reading' || g.mode === 'stunned' || g.mode === 'dead') continue;
        const col = g.mode === 'alert' ? [1.0, 0.2, 0.16] : (g.mode === 'investigate' ? [1.0, 0.62, 0.2] : [0.88, 0.26, 0.22]);
        drawCone(vp, g.x, g.y, g.face, p.crouch ? 3.8 : 5.6, 0.52, col, 0.38);
      }
      for (const l of st.lights) drawCone(vp, l.x, l.y, l.yaw, p.crouch ? l.range * 0.8 : l.range, l.halfFov, [0.95, 0.92, 0.68], 0.36);
      if (st.pulse) {
        const r = Math.max(0.4, (st.pulse.age / st.pulse.maxAge) * st.pulse.radius * 0.7);
        drawBox(vp, 'cone', st.pulse.x, 0.06, st.pulse.y, r, 0.04, r, 0, [0.45, 1.0, 0.92], false, 0.32 * (1 - st.pulse.age / st.pulse.maxAge));
      }
      for (const fl of st.flashes) drawBox(vp, 'actor', fl.x, 0.72, fl.y, 0.36, 0.36, 0.36, state.time * 20, [1.0, 0.88, 0.35], false, 0.85);
      for (const b of st.bullets) {
        const ang = Math.PI * 0.5 - Math.atan2(b.vy, b.vx);
        const col = b.owner === 'guard' ? [1.0, 0.52, 0.22] : [0.5, 1.0, 0.92];
        drawBox(vp, 'actor', b.x, 0.72, b.y, 0.08, 0.08, 0.55, ang, col, false, 0.95);
      }
      if (st.outdoor) {
        for (let i = 0; i < 18; i++) {
          const sx = camX + (((i * 3.7 + state.time * 0.9) % 10) - 5);
          const sy = 3.8 - ((state.time * 2.4 + i * 0.65) % 3.8);
          const sz = camZ + (((i * 2.9) % 8) - 4);
          drawBox(vp, 'actor', sx, sy, sz, 0.04, 0.14, 0.04, 0, [0.78, 0.88, 0.95], false, 0.45);
        }
      }
      gl.depthMask(true);

      for (const g of st.guards) {
        drawSoldier(vp, g.x, g.y, g.face, g.mode === 'reading', g.walkPhase, false, g.mode, true, g.mark, false, g.bodyHidden, state.time);
      }
      drawSoldier(vp, p.x, p.y, p.face, p.crouch || p.inHedge, p.walkPhase, true, 'player', p.hasWeapon, '', p.inHedge, false, state.time, (p.peekX || p.x) - p.x, (p.peekY || p.y) - p.y);
    }

    return { resize, render, mode: glMode, getCam: () => ({ x: camX, z: camZ, back: lastCamBack, high: lastCamHigh }), getCutaway: (x, y) => (wallScale && wallScale[y] ? wallScale[y][x] : 1.0) };
  }

  const api = { createRenderer };
  S.webgl = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
