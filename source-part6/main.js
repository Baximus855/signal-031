(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  function initApp(doc, win) {
    const d = doc || root.document;
    const w = win || root;
    if (!d) return null;

    const $ = id => d.getElementById(id);
    const els = {
      hudObj: $('hudObj'),
      hudRelays: $('hudRelays'),
      hudBw: $('hudBw'),
      muteBtn: $('muteBtn'),
      commsTag: $('commsTag'),
      commsText: $('commsText'),
      mapHint: $('mapHint'),
      tacCanvas: $('tacCanvas'),
      selAll: $('selAll'),
      selVan: $('selVan'),
      selSig: $('selSig'),
      selBrc: $('selBrc'),
      cntAll: $('cntAll'),
      cntVan: $('cntVan'),
      cntSig: $('cntSig'),
      cntBrc: $('cntBrc'),
      btnPulse: $('btnPulse'),
      btnReinforce: $('btnReinforce'),
      briefOverlay: $('briefOverlay'),
      briefContText: $('briefContText'),
      modeTactical: $('modeTactical'),
      modeNarrative: $('modeNarrative'),
      startBtn: $('startBtn'),
      interceptOverlay: $('interceptOverlay'),
      intKicker: $('intKicker'),
      intTitle: $('intTitle'),
      intMeta: $('intMeta'),
      intBody: $('intBody'),
      intImpact: $('intImpact'),
      intCloseBtn: $('intCloseBtn'),
      spireOverlay: $('spireOverlay'),
      spireDialog: $('spireDialog'),
      spireActions: $('spireActions'),
      spireNextBtn: $('spireNextBtn'),
      protocolWrap: $('protocolWrap'),
      btnEndingA: $('btnEndingA'),
      btnEndingB: $('btnEndingB'),
      fillA: $('fillA'),
      fillB: $('fillB'),
      tagA: $('tagA'),
      tagB: $('tagB'),
      endingOverlay: $('endingOverlay'),
      endingCard: $('endingCard'),
      endKicker: $('endKicker'),
      endTitle: $('endTitle'),
      endNarrative: $('endNarrative'),
      endMotto: $('endMotto'),
      stingerTriggerBtn: $('stingerTriggerBtn'),
      replayChoiceBtn: $('replayChoiceBtn'),
      replayPartBtn: $('replayPartBtn'),
      hubBtn: $('hubBtn'),
      stingerOverlay: $('stingerOverlay'),
      stingerCanvas: $('stingerCanvas'),
      stingerSub: $('stingerSub'),
      stingerQuote: $('stingerQuote'),
      stingerActions: $('stingerActions'),
      stingerReplayChoice: $('stingerReplayChoice'),
      stingerReplayPart: $('stingerReplayPart'),
      stingerHub: $('stingerHub')
    };

    const audio = S.createAudio();
    let selectedMode = 'tactical';
    let sim = S.createSim(selectedMode);
    let started = false;
    let spireIdx = 0;
    let lastTs = 0;
    let rafId = null;
    let stingerRaf = null;
    let stingerStart = 0;
    let stingerCreaked = false;
    let stingerPinged = false;
    let holdTimer = null;
    let holdChoice = null;
    let holdProgress = 0;

    // Read Part V handoff parameter (?v5=sever or ?v5=seize)
    const searchStr = (w.location && w.location.search) ? w.location.search : '';
    let v5Flag = 'direct';
    if (searchStr.includes('v5=sever')) v5Flag = 'sever';
    else if (searchStr.includes('v5=seize')) v5Flag = 'seize';
    if (els.briefContText) {
      els.briefContText.textContent = S.CONTINUITY[v5Flag] || S.CONTINUITY.direct;
    }

    function setComms(tag, text, tone) {
      if (els.commsTag) {
        els.commsTag.textContent = tag;
        els.commsTag.className = 'commsTag' + (tone === 'warn' ? ' warn' : tone === 'alert' ? ' alert' : '');
      }
      if (els.commsText) els.commsText.textContent = text;
    }

    function updateHud() {
      const st = sim.state;
      const counts = sim.getCounts();
      if (els.hudRelays) els.hudRelays.textContent = st.capturedCount + '/3 RELAYS';
      if (els.hudBw) els.hudBw.textContent = 'BW ' + Math.floor(st.bandwidth);
      if (els.hudObj) {
        els.hudObj.textContent = st.capturedCount < 3
          ? 'LOCK RELAYS ALPHA, BETA, GAMMA'
          : 'WEAPONS COLD · ADVANCE TO ANCHOR SPIRE';
      }
      if (els.cntAll) els.cntAll.textContent = String(counts.all);
      if (els.cntVan) els.cntVan.textContent = String(counts.vanguard);
      if (els.cntSig) els.cntSig.textContent = String(counts.signal);
      if (els.cntBrc) els.cntBrc.textContent = String(counts.breach);

      const chipMap = {
        all: els.selAll, vanguard: els.selVan, signal: els.selSig, breach: els.selBrc
      };
      Object.keys(chipMap).forEach(k => {
        if (chipMap[k]) chipMap[k].classList.toggle('active', st.selected === k);
      });

      if (els.btnPulse) els.btnPulse.disabled = st.bandwidth < 40 || st.spireReached;
      if (els.btnReinforce) els.btnReinforce.disabled = st.bandwidth < 50 || counts.all >= 6 || st.spireReached;

      if (st.lastComms) {
        setComms(st.weaponsCold ? 'SPIRE' : (st.truthLevel >= 1 ? 'INTERCEPT' : 'UPLINK'), st.lastComms, st.lastCommsTone);
      }
    }

    function resizeCanvas(canvas) {
      if (!canvas || !canvas.parentElement) return { w: 360, h: 480 };
      const rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { width: 360, height: 480 };
      const cw = Math.max(280, Math.floor(rect.width || 360));
      const ch = Math.max(280, Math.floor(rect.height || 480));
      const dpr = Math.min(2, (w.devicePixelRatio || 1));
      if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }
      return { w: canvas.width, h: canvas.height, dpr };
    }

    function openIntercept(key) {
      const data = S.INTERCEPTS[key];
      if (!data) return;
      sim.state.paused = true;
      audio.sfx('capture');
      if (els.intKicker) els.intKicker.textContent = data.kicker;
      if (els.intTitle) els.intTitle.textContent = data.title;
      if (els.intMeta) els.intMeta.textContent = data.meta;
      if (els.intBody) els.intBody.textContent = data.body;
      if (els.intImpact) els.intImpact.textContent = data.impact;
      sim.state.lastComms = data.comms;
      sim.state.lastCommsTone = 'warn';
      if (els.interceptOverlay) els.interceptOverlay.classList.remove('hidden');
      updateHud();
    }

    function closeIntercept() {
      if (els.interceptOverlay) els.interceptOverlay.classList.add('hidden');
      sim.state.paused = false;
      audio.sfx('cmd');
    }

    function renderSpireStep() {
      if (!els.spireDialog) return;
      els.spireDialog.innerHTML = '';
      for (let i = 0; i <= spireIdx && i < S.SPIRE_STEPS.length; i++) {
        const item = S.SPIRE_STEPS[i];
        const box = d.createElement('div');
        box.className = 'logLine';
        const sp = d.createElement('div');
        sp.className = 'logSpeaker' + (item.cls ? ' ' + item.cls : '');
        sp.textContent = item.speaker;
        const body = d.createElement('div');
        body.textContent = item.text;
        box.appendChild(sp);
        box.appendChild(body);
        els.spireDialog.appendChild(box);
      }
      const atEnd = spireIdx >= S.SPIRE_STEPS.length - 1;
      if (els.spireActions) els.spireActions.classList.toggle('hidden', atEnd);
      if (els.protocolWrap) els.protocolWrap.classList.toggle('hidden', !atEnd);
      if (atEnd) {
        audio.playNeedle();
      }
    }

    function openSpire(jumpToChoice) {
      sim.state.paused = true;
      sim.state.spireReached = true;
      sim.state.weaponsCold = true;
      spireIdx = jumpToChoice ? S.SPIRE_STEPS.length - 1 : 0;
      if (els.endingOverlay) els.endingOverlay.classList.add('hidden');
      if (els.stingerOverlay) els.stingerOverlay.classList.add('hidden');
      stopStingerLoop();
      audio.setMode('spire');
      renderSpireStep();
      if (els.spireOverlay) els.spireOverlay.classList.remove('hidden');
      resetHoldVisuals();
    }

    function advanceSpire() {
      if (spireIdx < S.SPIRE_STEPS.length - 1) {
        spireIdx++;
        audio.sfx('cmd');
        renderSpireStep();
      }
    }

    function resetHoldVisuals() {
      if (holdTimer) { clearInterval(holdTimer); holdTimer = null; }
      holdChoice = null;
      holdProgress = 0;
      if (els.fillA) els.fillA.style.width = '0%';
      if (els.fillB) els.fillB.style.width = '0%';
      if (els.tagA) els.tagA.textContent = 'HOLD TO CONFIRM SEVERANCE';
      if (els.tagB) els.tagB.textContent = 'HOLD TO CONFIRM OVERRIDE';
    }

    function executeEnding(choice) {
      resetHoldVisuals();
      const spec = S.ENDINGS[choice];
      if (!spec) return;
      if (els.spireOverlay) els.spireOverlay.classList.add('hidden');

      sim.state.endingPhase = choice === 'A' ? 'sever' : 'remain';
      if (choice === 'A') {
        audio.stopAll();
        audio.sfx('sever');
        audio.setMode('endingA');
      } else {
        audio.sfx('banish');
        audio.playSideB();
      }

      if (els.endingCard) els.endingCard.className = 'card ' + spec.cardClass;
      if (els.endKicker) {
        els.endKicker.textContent = spec.kicker;
        els.endKicker.className = 'kicker' + (choice === 'B' ? ' red' : '');
      }
      if (els.endTitle) els.endTitle.textContent = spec.title;
      if (els.endNarrative) {
        els.endNarrative.innerHTML = '';
        spec.paragraphs.forEach(pText => {
          const p = d.createElement('p');
          p.className = 'lead';
          p.textContent = pText;
          els.endNarrative.appendChild(p);
        });
      }
      if (els.endMotto) els.endMotto.textContent = '"' + spec.motto + '"';
      if (els.stingerTriggerBtn) els.stingerTriggerBtn.classList.toggle('hidden', choice !== 'B');
      if (els.endingOverlay) els.endingOverlay.classList.remove('hidden');
    }

    function startHold(choice) {
      if (holdTimer) clearInterval(holdTimer);
      holdChoice = choice;
      holdProgress = 0;
      const fillEl = choice === 'A' ? els.fillA : els.fillB;
      const tagEl = choice === 'A' ? els.tagA : els.tagB;
      if (tagEl) tagEl.textContent = 'CONFIRMING PROTOCOL...';
      holdTimer = setInterval(() => {
        holdProgress += 0.05;
        if (fillEl) fillEl.style.width = Math.min(100, Math.round(holdProgress * 100)) + '%';
        if (holdProgress >= 1) {
          executeEnding(choice);
        }
      }, 40);
    }

    function cancelHold() {
      if (holdChoice) resetHoldVisuals();
    }

    function stopStingerLoop() {
      if (stingerRaf && typeof w.cancelAnimationFrame === 'function') {
        w.cancelAnimationFrame(stingerRaf);
      }
      stingerRaf = null;
    }

    function renderStingerFrame(elapsed) {
      if (els.stingerCanvas && els.stingerCanvas.getContext) {
        const dim = resizeCanvas(els.stingerCanvas);
        const sctx = els.stingerCanvas.getContext('2d');
        if (sctx) S.renderStinger(sctx, dim.w, dim.h, elapsed);
      }
      if (elapsed >= 1.9 && !stingerCreaked) {
        stingerCreaked = true;
        audio.playChairCreak();
        if (els.stingerSub) els.stingerSub.textContent = 'ORIGINAL UNIVERSE // BUNKER TERMINAL 01';
      }
      if (elapsed >= 4.6 && !stingerPinged) {
        stingerPinged = true;
        audio.playPing();
        if (els.stingerSub) els.stingerSub.textContent = 'COUNTERPART ONLINE // CARRIER WAVE DETECTED';
      }
      if (elapsed >= 5.6) {
        if (els.stingerQuote) els.stingerQuote.textContent = '"' + S.MOTTO_TRUTH + '"';
        if (els.stingerActions) els.stingerActions.classList.remove('hidden');
      }
    }

    function openStinger() {
      if (els.endingOverlay) els.endingOverlay.classList.add('hidden');
      if (els.stingerOverlay) els.stingerOverlay.classList.remove('hidden');
      if (els.stingerSub) els.stingerSub.textContent = '';
      if (els.stingerQuote) els.stingerQuote.textContent = '';
      if (els.stingerActions) els.stingerActions.classList.add('hidden');
      stingerCreaked = false;
      stingerPinged = false;
      audio.startBunkerHum();
      stingerStart = (w.performance && w.performance.now) ? w.performance.now() : Date.now();
      const loop = (ts) => {
        const now = ts || Date.now();
        const elapsed = (now - stingerStart) / 1000;
        renderStingerFrame(elapsed);
        if (els.stingerOverlay && !els.stingerOverlay.classList.contains('hidden')) {
          stingerRaf = w.requestAnimationFrame(loop);
        }
      };
      if (typeof w.requestAnimationFrame === 'function') {
        stingerRaf = w.requestAnimationFrame(loop);
      } else {
        renderStingerFrame(6.0);
      }
    }

    function startMission() {
      audio.unlock();
      audio.setMode('tactical');
      audio.sfx('cmd');
      sim = S.createSim(selectedMode);
      started = true;
      if (els.briefOverlay) els.briefOverlay.classList.add('hidden');
      if (els.endingOverlay) els.endingOverlay.classList.add('hidden');
      if (els.spireOverlay) els.spireOverlay.classList.add('hidden');
      if (els.stingerOverlay) els.stingerOverlay.classList.add('hidden');
      stopStingerLoop();
      updateHud();
    }

    function frame(ts) {
      const now = ts || Date.now();
      const dt = lastTs ? Math.min(0.1, (now - lastTs) / 1000) : 0.016;
      lastTs = now;

      if (started) {
        const events = sim.step(dt);
        for (const ev of events) {
          if (ev.type === 'capture') openIntercept(ev.intercept);
          else if (ev.type === 'spire_unlocked') {
            if (els.mapHint) els.mapHint.textContent = 'WEAPONS COLD · TAP THE ANCHOR SPIRE AT TOP';
          } else if (ev.type === 'spire_reached') {
            openSpire(false);
          }
        }
        updateHud();
      }

      if (els.tacCanvas && els.tacCanvas.getContext) {
        const dim = resizeCanvas(els.tacCanvas);
        const ctx = els.tacCanvas.getContext('2d');
        if (ctx) S.renderTactical(ctx, dim.w, dim.h, sim.state, now / 1000);
      }

      if (typeof w.requestAnimationFrame === 'function') {
        rafId = w.requestAnimationFrame(frame);
      }
    }

    // Bind UI controls
    if (els.modeTactical) els.modeTactical.addEventListener('click', () => {
      selectedMode = 'tactical';
      els.modeTactical.classList.add('active');
      if (els.modeNarrative) els.modeNarrative.classList.remove('active');
    });
    if (els.modeNarrative) els.modeNarrative.addEventListener('click', () => {
      selectedMode = 'narrative';
      els.modeNarrative.classList.add('active');
      if (els.modeTactical) els.modeTactical.classList.remove('active');
    });
    if (els.startBtn) els.startBtn.addEventListener('click', startMission);

    if (els.muteBtn) els.muteBtn.addEventListener('click', () => {
      audio.unlock();
      const m = audio.toggleMute();
      els.muteBtn.textContent = m ? 'SND OFF' : 'SND ON';
      els.muteBtn.classList.toggle('muted', m);
    });

    const bindChip = (el, grp) => {
      if (!el) return;
      el.addEventListener('click', () => {
        audio.unlock();
        audio.sfx('cmd');
        sim.selectGroup(grp);
        updateHud();
      });
    };
    bindChip(els.selAll, 'all');
    bindChip(els.selVan, 'vanguard');
    bindChip(els.selSig, 'signal');
    bindChip(els.selBrc, 'breach');

    if (els.btnPulse) els.btnPulse.addEventListener('click', () => {
      audio.unlock();
      if (sim.triggerPulse()) {
        audio.sfx('pulse');
        updateHud();
      }
    });
    if (els.btnReinforce) els.btnReinforce.addEventListener('click', () => {
      audio.unlock();
      if (sim.triggerReinforce()) {
        audio.sfx('reinforce');
        updateHud();
      }
    });

    if (els.tacCanvas) {
      els.tacCanvas.addEventListener('pointerdown', (e) => {
        if (!started || sim.state.paused) return;
        audio.unlock();
        const rect = els.tacCanvas.getBoundingClientRect();
        const dpr = els.tacCanvas.width / Math.max(1, rect.width);
        const sx = (e.clientX - rect.left) * dpr;
        const sy = (e.clientY - rect.top) * dpr;
        const pt = S.screenToMap(sx, sy, els.tacCanvas.width, els.tacCanvas.height, sim.state.width, sim.state.height);
        if (sim.commandMove(pt.x, pt.y)) {
          audio.sfx('cmd');
        }
      });
    }

    if (els.intCloseBtn) els.intCloseBtn.addEventListener('click', closeIntercept);
    if (els.spireNextBtn) els.spireNextBtn.addEventListener('click', advanceSpire);

    const wireHold = (el, choice) => {
      if (!el) return;
      if (el.style) el.style.touchAction = 'none';
      el.addEventListener('contextmenu', e => e.preventDefault());
      el.addEventListener('pointerdown', (e) => {
        if (e.preventDefault) e.preventDefault();
        audio.unlock();
        startHold(choice);
      });
      el.addEventListener('pointerup', cancelHold);
      el.addEventListener('pointerleave', cancelHold);
      el.addEventListener('pointercancel', cancelHold);
    };
    wireHold(els.btnEndingA, 'A');
    wireHold(els.btnEndingB, 'B');

    if (els.stingerTriggerBtn) els.stingerTriggerBtn.addEventListener('click', openStinger);
    if (els.replayChoiceBtn) els.replayChoiceBtn.addEventListener('click', () => openSpire(true));
    if (els.stingerReplayChoice) els.stingerReplayChoice.addEventListener('click', () => openSpire(true));
    if (els.replayPartBtn) els.replayPartBtn.addEventListener('click', startMission);
    if (els.stingerReplayPart) els.stingerReplayPart.addEventListener('click', startMission);

    const goHub = () => {
      audio.stopAll();
      if (w.location) w.location.href = './index.html';
    };
    if (els.hubBtn) els.hubBtn.addEventListener('click', goHub);
    if (els.stingerHub) els.stingerHub.addEventListener('click', goHub);

    updateHud();
    if (typeof w.requestAnimationFrame === 'function') {
      rafId = w.requestAnimationFrame(frame);
    }

    return {
      getSim: () => sim,
      audio,
      startMission,
      openSpire,
      advanceSpire,
      executeEnding,
      openStinger,
      renderStingerFrame
    };
  }

  S.initApp = initApp;

  if (typeof root.document !== 'undefined' && root.document.getElementById) {
    if (root.document.readyState === 'loading') {
      root.document.addEventListener('DOMContentLoaded', () => initApp(root.document, root));
    } else {
      initApp(root.document, root);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
