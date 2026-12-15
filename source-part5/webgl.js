(function (root) {
  'use strict';
  const S = root.S031 = root.S031 || {};
  const math = S.math || (typeof require === 'function' ? require('./math.js') : null);
  const {
    clamp, lerp, dist2D,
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
    const size = 32, data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4;
        const h = ((x * 73856093) ^ (y * 19349663)) & 255;
        let r = 200, g = 205, b = 210, a = 255;
        if (kind === 'floor') {
          const seam = (x === 0 || y === 0 || x === 16 || y === 16) ? -34 : 0;
          const grit = (h % 20) - 10;
          r = clamp(104 + seam + grit, 30, 255);
          g = clamp(128 + seam + grit, 36, 255);
          b = clamp(138 + seam + grit, 42, 255);
        } else if (kind === 'wall') {
          const rib = (y % 8 === 0) ? -48 : (x % 16 === 0 ? -24 : 0);
          const snow = y < 4 ? 32 : 0;
          const grit = (h % 18) - 9;
          r = clamp(118 + rib + snow + grit, 35, 255);
          g = clamp(142 + rib + snow + grit, 42, 255);
          b = clamp(158 + rib + snow + grit, 50, 255);
        } else if (kind === 'bush') {
          const leaf = (h % 36) - 18;
          r = clamp(68 + leaf, 24, 255);
          g = clamp(146 + leaf, 45, 255);
          b = clamp(94 + leaf, 30, 255);
        } else if (kind === 'rail') {
          const stripe = ((x + y) % 8 < 2) ? 48 : -18;
          r = clamp(150 + stripe, 50, 255);
          g = clamp(186 + stripe, 60, 255);
          b = clamp(194 + stripe, 65, 255);
        } else if (kind === 'actor') {
          const g2 = (h % 14) - 7;
          r = clamp(220 + g2, 80, 255); g = clamp(224 + g2, 80, 255); b = clamp(228 + g2, 80, 255);
        } else if (kind === 'cone') {
          r = 255; g = 240; b = 200;
          const edge = Math.min(x, y, size - 1 - x, size - 1 - y);
          a = edge < 2 ? 90 : 175;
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
    function quad(p0, p1, p2, p3, sh) {
      const c = [sh * 0.94, sh * 0.99, sh * 1.03];
      const uvs = [[0,0],[1,0],[1,1],[0,1]], pts = [p0,p1,p2,p3], idx = [0,1,2,0,2,3];
      for (let k = 0; k < 6; k++) {
        const pt = pts[idx[k]], uv = uvs[idx[k]];
        v.push(pt[0], pt[1], pt[2], uv[0], uv[1], c[0], c[1], c[2]);
      }
    }
    quad([-0.5,1,0.5],[0.5,1,0.5],[0.5,1,-0.5],[-0.5,1,-0.5], 1.12);
    quad([-0.5,0,0.5],[0.5,0,0.5],[0.5,1,0.5],[-0.5,1,0.5], 0.96);
    quad([0.5,0,-0.5],[-0.5,0,-0.5],[-0.5,1,-0.5],[0.5,1,-0.5], 0.68);
    quad([0.5,0,0.5],[0.5,0,-0.5],[0.5,1,-0.5],[0.5,1,0.5], 0.84);
    quad([-0.5,0,-0.5],[-0.5,0,0.5],[-0.5,1,0.5],[-0.5,1,-0.5], 0.74);
    return new Float32Array(v);
  }

  function buildConeGeometry() {
    const a = 0.5;
    return new Float32Array([
      0, 0.05, 0, 0.5, 0, 1, 1, 1,
      Math.sin(-a), 0.05, Math.cos(-a), 0, 1, 0.75, 0.75, 0.7,
      Math.sin(a),  0.05, Math.cos(a),  1, 1, 0.75, 0.75, 0.7
    ]);
  }

  function create2dFallback(canvas, reason) {
    let target = canvas;
    if (canvas && canvas.parentNode && typeof root.document !== 'undefined' && root.document.createElement) {
      const fresh = root.document.createElement('canvas');
      fresh.id = canvas.id;
      fresh.className = canvas.className;
      canvas.parentNode.replaceChild(fresh, canvas);
      target = fresh;
    }
    const ctx = target && target.getContext ? target.getContext('2d') : null;
    let w = 360, h = 640, camX = 2.5, camY = 8.5, camInit = false;

    function resize(cw, ch) {
      w = Math.max(240, Math.round((cw || 360) * 0.75));
      h = Math.max(240, Math.round((ch || 640) * 0.75));
      if (target) { target.width = w; target.height = h; }
    }

    function drawSoldier(cx, cy, face, crouch, body, visor, stunned) {
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath(); ctx.arc(cx, cy + 4, 11, 0, Math.PI * 2); ctx.fill();
      if (stunned) {
        ctx.fillStyle = '#5a6b73';
        ctx.fillRect(cx - 12, cy - 4, 24, 8);
        return;
      }
      const lift = crouch ? 4 : 11;
      ctx.fillStyle = body;
      ctx.fillRect(cx - 8, cy - lift, 16, lift + 5);
      ctx.fillStyle = '#e8c4a6';
      ctx.beginPath(); ctx.arc(cx, cy - lift - 4, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = visor;
      ctx.fillRect(cx + Math.cos(face) * 4 - 3, cy - lift - 5 + Math.sin(face) * 2, 6, 3);
    }

    function render(state) {
      if (!ctx || !state || !state.stage) return;
      const st = state.stage, p = st.player;
      if (!camInit) { camX = p.x; camY = p.y; camInit = true; }
      camX = lerp(camX, p.x + Math.cos(p.face) * 0.5, 0.14);
      camY = lerp(camY, p.y + Math.sin(p.face) * 0.4, 0.14);

      ctx.fillStyle = '#09181f';
      ctx.fillRect(0, 0, w, h);

      const ts = 38, wh = 20;
      const ox = w * 0.5 - camX * ts;
      const oy = h * 0.5 - camY * ts;

      // Floor pass
      for (let y = 0; y < st.h; y++) {
        for (let x = 0; x < st.w; x++) {
          const px = ox + x * ts, py = oy + y * ts;
          if (px < -ts || px > w + ts || py < -ts * 2 || py > h + ts) continue;
          ctx.fillStyle = ((x + y) & 1) ? '#152d37' : '#18333e';
          ctx.fillRect(px, py, ts - 1, ts - 1);
        }
      }

      // Cones pass
      for (const g of st.guards) {
        if (g.mode === 'reading' || g.mode === 'stunned') continue;
        const r = (p.crouch ? 3.2 : 4.8) * ts;
        ctx.fillStyle = g.mode === 'investigate' ? 'rgba(255,165,60,0.28)' : 'rgba(240,76,60,0.28)';
        ctx.beginPath();
        ctx.moveTo(ox + g.x * ts, oy + g.y * ts);
        ctx.arc(ox + g.x * ts, oy + g.y * ts, r, g.face - 0.48, g.face + 0.48);
        ctx.closePath(); ctx.fill();
      }
      for (const l of st.lights) {
        const r = (p.crouch ? l.range * 0.78 : l.range) * ts;
        ctx.fillStyle = 'rgba(255,228,118,0.26)';
        ctx.beginPath();
        ctx.moveTo(ox + l.x * ts, oy + l.y * ts);
        ctx.arc(ox + l.x * ts, oy + l.y * ts, r, l.yaw - l.halfFov, l.yaw + l.halfFov);
        ctx.closePath(); ctx.fill();
      }
      if (st.pulse) {
        const r = (st.pulse.age / st.pulse.maxAge) * st.pulse.radius * ts;
        ctx.strokeStyle = 'rgba(110,255,235,0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ox + st.pulse.x * ts, oy + st.pulse.y * ts, r, 0, Math.PI * 2); ctx.stroke();
      }

      // 2.5D depth-sorted rows (extruded bunker walls, bushes, rails)
      for (let y = 0; y < st.h; y++) {
        for (let x = 0; x < st.w; x++) {
          const px = ox + x * ts, py = oy + y * ts, t = st.tiles[y][x];
          if (px < -ts || px > w + ts || py < -ts * 2 || py > h + ts) continue;
          if (t === 1) {
            ctx.fillStyle = '#294552'; ctx.fillRect(px, py - wh, ts, ts + wh);
            ctx.fillStyle = '#476e7f'; ctx.fillRect(px, py - wh, ts, ts);
            ctx.fillStyle = '#608c9e'; ctx.fillRect(px, py - wh, ts, 4);
          } else if (t === 2) {
            ctx.fillStyle = '#1f5438'; ctx.fillRect(px + 3, py - 6, ts - 6, ts + 2);
            ctx.fillStyle = '#368a5c'; ctx.fillRect(px + 4, py - 9, ts - 8, ts - 6);
          } else if (t === 3) {
            ctx.fillStyle = '#53828a'; ctx.fillRect(px + 2, py + ts * 0.35 - 8, ts - 4, 14);
            ctx.fillStyle = '#9cd7dc'; ctx.fillRect(px + 2, py + ts * 0.35 - 10, ts - 4, 5);
          }
        }
      }

      // Pickups & objectives
      if (st.wrench && !st.wrench.taken) {
        ctx.fillStyle = '#5ef2dc'; ctx.fillRect(ox + (st.wrench.x + 0.25) * ts, oy + (st.wrench.y + 0.35) * ts, 18, 8);
      }
      if (st.weaponCache && !st.weaponCache.taken) {
        ctx.fillStyle = '#f4a83d'; ctx.fillRect(ox + (st.weaponCache.x + 0.22) * ts, oy + (st.weaponCache.y + 0.25) * ts, 20, 14);
      }
      for (const pk of st.pickups) {
        if (pk.active) { ctx.fillStyle = '#ffe066'; ctx.fillRect(ox + pk.x * ts - 6, oy + pk.y * ts - 6, 12, 12); }
      }
      for (const dm of st.droppedMags) {
        ctx.fillStyle = '#ffcf4d'; ctx.fillRect(ox + dm.x * ts - 6, oy + dm.y * ts - 6, 12, 10);
      }
      for (const doc of st.dossiers) {
        if (!doc.read) { ctx.fillStyle = '#5af58b'; ctx.fillRect(ox + (doc.x + 0.28) * ts, oy + (doc.y + 0.2) * ts, 16, 20); }
      }
      if (st.neuralHub) {
        ctx.fillStyle = st.neuralHub.linked ? '#4df5b8' : '#3eb8ff';
        ctx.fillRect(ox + st.neuralHub.x * ts + 4, oy + st.neuralHub.y * ts - 12, ts - 8, ts + 6);
      }
      if (st.terminal) {
        ctx.fillStyle = '#ffae33';
        ctx.fillRect(ox + st.terminal.x * ts + 4, oy + st.terminal.y * ts - 14, ts - 8, ts + 8);
      }

      // Actors
      if (st.sleeper) {
        drawSoldier(ox + (st.sleeper.x + 0.5) * ts, oy + (st.sleeper.y + 0.5) * ts, 0.3, true, '#5e7380', '#e8cf4f', !st.sleeper.awake);
      }
      for (const g of st.guards) {
        const col = g.mode === 'reading' ? '#e8b34d' : (g.mode === 'investigate' ? '#e87846' : '#6c8ea1');
        drawSoldier(ox + g.x * ts, oy + g.y * ts, g.face, g.mode === 'reading', col, '#ff453a', g.mode === 'stunned');
      }
      drawSoldier(ox + p.x * ts, oy + p.y * ts, p.face, p.crouch, '#3e7b8f', '#ffc64a', false);
    }

    return { resize, render, mode: '2D:' + (reason || 'FALLBACK') };
  }

  function createRenderer(canvas) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    const opts = { antialias: false, alpha: false, depth: true };
    let gl = null;
    let glMode = 'GL1';
    const tries = [
      ['webgl', opts, 'GL1'],
      ['webgl2', opts, 'GL2'],
      ['webgl', null, 'GL1'],
      ['webgl2', null, 'GL2'],
      ['experimental-webgl', opts, 'GL1']
    ];
    for (let i = 0; i < tries.length; i++) {
      try { gl = tries[i][1] ? canvas.getContext(tries[i][0], tries[i][1]) : canvas.getContext(tries[i][0]); } catch (e) { gl = null; }
      if (gl) { glMode = tries[i][2]; break; }
    }
    if (!gl) return create2dFallback(canvas, 'NO_GL');

    let glErr = '';
    function compile(type, src) {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        glErr = (gl.getShaderInfoLog && gl.getShaderInfoLog(sh)) || 'err';
        return null;
      }
      return sh;
    }
    const vs = compile(gl.VERTEX_SHADER, VS_SRC);
    if (!vs) return create2dFallback(canvas, 'VS:' + glErr.slice(0, 24));
    const fs = compile(gl.FRAGMENT_SHADER, FS_SRC);
    if (!fs) return create2dFallback(canvas, 'FS:' + glErr.slice(0, 24));
    const prog = gl.createProgram();
    if (!prog) return create2dFallback(canvas, 'PROG');
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      glErr = (gl.getProgramInfoLog && gl.getProgramInfoLog(prog)) || 'err';
      return create2dFallback(canvas, 'LINK:' + glErr.slice(0, 24));
    }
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
      bush: createPs1Texture(gl, 'bush'), rail: createPs1Texture(gl, 'rail'),
      actor: createPs1Texture(gl, 'actor'), cone: createPs1Texture(gl, 'cone')
    };

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0.055, 0.115, 0.145, 1.0);

    let viewW = 360, viewH = 640, camX = 2.5, camZ = 8.5, camInit = false;

    function resize(cssW, cssH) {
      const scale = 0.65;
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
      gl.uniform1f(uSnap, snap ? 150.0 : 0.0);
      gl.uniform3f(uTint, tint[0], tint[1], tint[2]);
      gl.uniform1f(uAlpha, alpha === undefined ? 1.0 : alpha);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex[texKey] || tex.actor);
      gl.uniform1i(uTex, 0);
      gl.drawArrays(gl.TRIANGLES, 0, boxCount);
    }

    function drawActor(vp, x, z, face, crouch, walkPhase, bodyTint, accentTint, stunned) {
      const rotY = Math.PI * 0.5 - face;
      drawBox(vp, 'actor', x, 0.01, z, 0.54, 0.02, 0.54, 0, [0.05, 0.08, 0.1], false, 0.45);
      if (stunned) {
        drawBox(vp, 'actor', x, 0.05, z, 0.72, 0.2, 0.36, rotY, [0.42, 0.48, 0.52], true, 1.0);
        return;
      }
      const hs = crouch ? 0.68 : 1.0;
      const legH = 0.42 * hs, torsoH = 0.52 * hs, headH = 0.28 * hs;
      const swing = Math.sin(walkPhase || 0) * (crouch ? 0.06 : 0.12);
      const rx = -Math.sin(face) * 0.1, rz = Math.cos(face) * 0.1;
      const fx = Math.cos(face) * swing, fz = Math.sin(face) * swing;
      const legTint = [bodyTint[0] * 0.72, bodyTint[1] * 0.72, bodyTint[2] * 0.76];
      drawBox(vp, 'actor', x + rx + fx, 0, z + rz + fz, 0.16, legH, 0.18, rotY, legTint, true, 1.0);
      drawBox(vp, 'actor', x - rx - fx, 0, z - rz - fz, 0.16, legH, 0.18, rotY, legTint, true, 1.0);
      drawBox(vp, 'actor', x, legH, z, 0.46, torsoH, 0.28, rotY, bodyTint, true, 1.0);
      const hy = legH + torsoH;
      drawBox(vp, 'actor', x, hy, z, 0.28, headH, 0.28, rotY, [0.95, 0.80, 0.68], true, 1.0);
      drawBox(vp, 'actor', x + Math.cos(face) * 0.12, hy + headH * 0.55, z + Math.sin(face) * 0.12, 0.28, 0.09, 0.14, rotY, accentTint, true, 1.0);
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
      if (!camInit) { camX = p.x; camZ = p.y; camInit = true; }
      const leadX = p.x + Math.cos(p.face) * 0.65;
      const leadZ = p.y + Math.sin(p.face) * 0.55;
      camX = lerp(camX, leadX, 0.12);
      camZ = lerp(camZ, leadZ, 0.12);

      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(uFogColor, 0.055, 0.115, 0.145);
      gl.uniform1f(uFogNear, 11.5);
      gl.uniform1f(uFogFar, 27.0);

      const aspect = viewW / Math.max(1, viewH);
      const camBack = aspect < 0.85 ? 6.4 : 5.2;
      const camHigh = aspect < 0.85 ? 7.2 : 5.8;
      const eye = [camX, camHigh, camZ + camBack];
      const target = [camX, 0.4, camZ - 0.85];
      const vp = mat4Multiply(mat4Perspective(0.92, aspect, 0.2, 42.0), mat4LookAt(eye, target, [0, 1, 0]));

      bind(boxBuf);
      for (let y = 0; y < st.h; y++) {
        for (let x = 0; x < st.w; x++) {
          const cx = x + 0.5, cz = y + 0.5;
          if (dist2D(camX, camZ, cx, cz) > 16.5) continue;
          const t = st.tiles[y][x];
          drawBox(vp, 'floor', cx, -0.2, cz, 1.0, 0.2, 1.0, 0, [0.95, 1.0, 1.04], false, 1.0);
          if (t === 1) drawBox(vp, 'wall', cx, 0, cz, 1.0, 1.95, 1.0, 0, [0.92, 0.98, 1.05], true, 1.0);
          else if (t === 2) drawBox(vp, 'bush', cx, 0, cz, 0.88, 0.7, 0.88, 0, [0.85, 1.05, 0.9], true, 1.0);
          else if (t === 3) drawBox(vp, 'rail', cx, 0, cz, 0.94, 0.62, 0.26, 0, [0.88, 1.06, 1.08], true, 1.0);
        }
      }

      const bob = 0.12 + 0.08 * Math.sin(state.time * 4.5);
      if (st.wrench && !st.wrench.taken) drawBox(vp, 'rail', st.wrench.x + 0.5, bob, st.wrench.y + 0.5, 0.46, 0.14, 0.18, state.time * 2.2, [0.45, 1.0, 0.9], true, 1.0);
      if (st.weaponCache && !st.weaponCache.taken) drawBox(vp, 'rail', st.weaponCache.x + 0.5, 0.05, st.weaponCache.y + 0.5, 0.52, 0.26, 0.34, 0.25, [1.0, 0.72, 0.28], true, 1.0);
      if (st.sleeper) drawActor(vp, st.sleeper.x + 0.5, st.sleeper.y + 0.5, 0.3, true, 0, [0.48, 0.58, 0.65], [0.9, 0.8, 0.3], !st.sleeper.awake);
      for (const pk of st.pickups) if (pk.active) drawBox(vp, 'actor', pk.x, bob, pk.y, 0.32, 0.08, 0.4, state.time * 1.8, [1.0, 0.88, 0.42], true, 1.0);
      for (const dm of st.droppedMags) drawBox(vp, 'actor', dm.x, 0.04, dm.y, 0.32, 0.06, 0.4, 0.5, [1.0, 0.84, 0.35], true, 1.0);
      for (const doc of st.dossiers) if (!doc.read) drawBox(vp, 'rail', doc.x + 0.5, bob + 0.1, doc.y + 0.5, 0.38, 0.5, 0.14, state.time * 1.6, [0.38, 1.0, 0.62], true, 1.0);
      if (st.neuralHub) drawBox(vp, 'rail', st.neuralHub.x + 0.5, 0, st.neuralHub.y + 0.5, 0.76, 1.35, 0.76, 0, st.neuralHub.linked ? [0.35, 1.0, 0.75] : [0.3, 0.78, 1.0], true, 1.0);
      if (st.terminal) {
        const pulse = 0.78 + 0.22 * Math.sin(state.time * 6.0);
        drawBox(vp, 'rail', st.terminal.x + 0.5, 0, st.terminal.y + 0.5, 0.82, 1.45, 0.82, 0, [1.0 * pulse, 0.68 * pulse, 0.22], true, 1.0);
      }

      gl.depthMask(false);
      for (const g of st.guards) {
        if (g.mode === 'reading' || g.mode === 'stunned') continue;
        drawCone(vp, g.x, g.y, g.face, p.crouch ? 3.2 : 4.8, 0.48, g.mode === 'investigate' ? [1.0, 0.62, 0.22] : [0.98, 0.32, 0.26], 0.46);
      }
      for (const l of st.lights) drawCone(vp, l.x, l.y, l.yaw, p.crouch ? l.range * 0.78 : l.range, l.halfFov, [1.0, 0.9, 0.48], 0.42);
      if (st.pulse) {
        const r = Math.max(0.4, (st.pulse.age / st.pulse.maxAge) * st.pulse.radius * 0.7);
        drawBox(vp, 'cone', st.pulse.x, 0.06, st.pulse.y, r, 0.04, r, 0, [0.45, 1.0, 0.92], false, 0.35 * (1 - st.pulse.age / st.pulse.maxAge));
      }
      gl.depthMask(true);

      for (const g of st.guards) {
        const reading = g.mode === 'reading', inv = g.mode === 'investigate';
        drawActor(vp, g.x, g.y, g.face, reading, g.walkPhase, reading ? [0.95, 0.72, 0.35] : (inv ? [0.98, 0.52, 0.34] : [0.56, 0.72, 0.82]), reading ? [1.0, 0.9, 0.35] : [1.0, 0.28, 0.22], g.mode === 'stunned');
      }
      drawActor(vp, p.x, p.y, p.face, p.crouch, p.walkPhase, [0.34, 0.54, 0.64], [0.98, 0.76, 0.32], false);
    }

    return { resize, render, mode: glMode };
  }

  const api = { createRenderer };
  S.webgl = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
