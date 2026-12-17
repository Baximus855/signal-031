(function (root) {
  'use strict';
  const S = root.S031P6 = root.S031P6 || {};

  function initApp(doc, win) {
    const d = doc || root.document;
    const w = win || root;
    if (!d) return null;

    const $ = id => d.getElementById(id);
    const els = {
      tacCanvas: $('tacCanvas'),
      miniCanvas: $('miniCanvas'),
      hudCredits: $('hudCredits'),
      hudRelays: $('hudRelays'),
      hudPower: $('hudPower'),
      zoomBtn: $('zoomBtn'),
      muteBtn: $('muteBtn'),
      commsStrip: $('commsStrip'),
      commsTag: $('commsTag'),
      commsText: $('commsText'),
      buildInfo: $('buildInfo'),
      biName: $('biName'),
      biDesc: $('biDesc'),
      biStats: $('biStats'),
      selBar: $('selBar'),
      selName: $('selName'),
      selDetail: $('selDetail'),
      placeBar: $('placeBar'),
      placeOk: $('placeOk'),
      placeNo: $('placeNo'),
      sideActions: $('sideActions'),
      grp1: $('grp1'),
      grp2: $('grp2'),
      grp3: $('grp3'),
      briefOverlay: $('briefOverlay'),
      briefContText: $('briefContText'),
      modeCommander: $('modeCommander'),
      modeSkirmish: $('modeSkirmish'),
      startBtn: $('startBtn'),
      interceptOverlay: $('interceptOverlay'),
      intKicker: $('intKicker'),
      intTitle: $('intTitle'),
      intMeta: $('intMeta'),
      intBody: $('intBody'),
      intImpact: $('intImpact'),
      intCloseBtn: $('intCloseBtn'),
      defeatOverlay: $('defeatOverlay'),
      retryDefeatBtn: $('retryDefeatBtn'),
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
      stingerLine: $('stingerLine'),
      stingerQuote: $('stingerQuote'),
      stingerActions: $('stingerActions'),
      stingerReplayChoice: $('stingerReplayChoice'),
      stingerReplayPart: $('stingerReplayPart'),
      stingerHub: $('stingerHub')
    };

    const audio = S.createAudio();
    let selectedMode = 'commander';
    let sim = S.createSim(selectedMode);
    let started = false;
    let spireIdx = 0;
    let lastTs = 0;
    const zoomLevels = [0.60, 0.48, 0.82];
    let zoomIdx = 0;
    let zoom = zoomLevels[0];
    let viewW = 600;
    let viewH = 1000;
    const cam = { x: 720, y: 1200 };
    const placement = { type: null, x: 900, y: 1500, ok: false, reason: '' };
    let lastSideKey = '';
    let lastTapId = null;
    let lastTapTime = 0;
    let holdTimer = null;
    let holdChoice = null;
    let holdProgress = 0;
    let stingerRaf = null;
    let stingerStart = 0;
    let stingerFlags = {};

    const searchStr = (w.location && w.location.search) ? w.location.search : '';
    let v5Flag = 'direct';
    if (searchStr.includes('v5=sever')) v5Flag = 'sever';
    else if (searchStr.includes('v5=seize')) v5Flag = 'seize';
    if (els.briefContText) {
      els.briefContText.textContent = S.CONTINUITY[v5Flag] || S.CONTINUITY.direct;
    }

    function clampCam() {
      const maxX = Math.max(0, sim.state.width - viewW);
      const maxY = Math.max(0, sim.state.height - viewH);
      cam.x = Math.max(0, Math.min(maxX, cam.x));
      cam.y = Math.max(0, Math.min(maxY, cam.y));
    }

    function centerCamOn(wx, wy) {
      cam.x = wx - viewW * 0.5;
      cam.y = wy - viewH * 0.5;
      clampCam();
    }

    function resizePlayCanvas() {
      if (!els.tacCanvas) return { w: 600, h: 1000, dpr: 1 };
      const rect = els.tacCanvas.getBoundingClientRect ? els.tacCanvas.getBoundingClientRect() : { width: 360, height: 600 };
      const cw = Math.max(240, Math.floor(rect.width || 360));
      const ch = Math.max(240, Math.floor(rect.height || 600));
      const dpr = Math.min(2, w.devicePixelRatio || 1);
      viewW = cw / zoom;
      viewH = ch / zoom;
      if (els.tacCanvas.width !== Math.floor(cw * dpr) || els.tacCanvas.height !== Math.floor(ch * dpr)) {
        els.tacCanvas.width = Math.floor(cw * dpr);
        els.tacCanvas.height = Math.floor(ch * dpr);
      }
      clampCam();
      return { w: viewW, h: viewH, dpr };
    }

    function resizeStingerCanvas() {
      if (!els.stingerCanvas) return { w: 360, h: 420, dpr: 1 };
      const rect = els.stingerCanvas.getBoundingClientRect ? els.stingerCanvas.getBoundingClientRect() : { width: 360, height: 420 };
      const cw = Math.max(260, Math.floor(rect.width || 360));
      const ch = Math.max(260, Math.floor(rect.height || 420));
      const dpr = Math.min(2, w.devicePixelRatio || 1);
      if (els.stingerCanvas.width !== Math.floor(cw * dpr) || els.stingerCanvas.height !== Math.floor(ch * dpr)) {
        els.stingerCanvas.width = Math.floor(cw * dpr);
        els.stingerCanvas.height = Math.floor(ch * dpr);
      }
      return { w: cw, h: ch, dpr };
    }

    function validatePlacement(wx, wy) {
      if (!placement.type) return;
      const check = sim.canPlaceBuilding(placement.type, wx, wy);
      placement.x = check.x !== undefined ? check.x : wx;
      placement.y = check.y !== undefined ? check.y : wy;
      placement.ok = !!check.ok;
      placement.reason = check.reason || '';
      const spec = S.STRUCT_SPECS[placement.type];
      if (els.biName && spec) els.biName.textContent = spec.name + ' ($' + spec.cost + ')';
      if (els.biDesc && spec) els.biDesc.textContent = spec.desc;
      if (els.biStats && spec) {
        const extra = spec.income ? (' | Income: +$' + spec.income + '/s') : (spec.range ? (' | Range: ' + spec.range) : (spec.power > 0 ? (' | Power: +' + spec.power) : ''));
        els.biStats.textContent = placement.ok
          ? ('HP: ' + spec.hp + extra + ' · TAP CHECK TO BUILD')
          : ('BLOCKED: ' + placement.reason);
      }
      if (els.placeOk) els.placeOk.disabled = !placement.ok;
    }

    function enterPlacement(type) {
      const spec = S.STRUCT_SPECS[type];
      if (!spec) return;
      placement.type = type;
      let startX = cam.x + viewW * 0.5;
      let startY = cam.y + viewH * 0.5;
      if (spec.needsPool) {
        const openPools = sim.state.pools.filter(p =>
          !sim.state.buildings.some(b => b.hp > 0 && Math.hypot(b.x - p.x, b.y - p.y) < 40)
        ).sort((a, b) => Math.hypot(a.x - 900, a.y - 1585) - Math.hypot(b.x - 900, b.y - 1585));
        if (openPools.length) {
          startX = openPools[0].x;
          startY = openPools[0].y;
          centerCamOn(startX, startY);
        }
      }
      validatePlacement(startX, startY);
      if (els.buildInfo) els.buildInfo.classList.remove('hidden');
      if (els.placeBar) els.placeBar.classList.remove('hidden');
      if (els.selBar) els.selBar.classList.add('hidden');
      lastSideKey = '';
      renderSidebar();
    }

    function exitPlacement() {
      placement.type = null;
      if (els.buildInfo) els.buildInfo.classList.add('hidden');
      if (els.placeBar) els.placeBar.classList.add('hidden');
      if (els.selBar) els.selBar.classList.remove('hidden');
      lastSideKey = '';
      renderSidebar();
    }

    function confirmPlacement() {
      if (!placement.type) return;
      const res = sim.placeBuilding(placement.type, placement.x, placement.y);
      if (res.ok) {
        audio.sfx('build');
        exitPlacement();
        updateHud();
      } else {
        audio.sfx('warn');
        validatePlacement(placement.x, placement.y);
      }
    }

    function getSelectionSummary() {
      const st = sim.state;
      const units = st.units.filter(u => u.team === 'player' && u.hp > 0 && st.selectedIds.includes(u.id));
      const bldgs = st.buildings.filter(b => b.team === 'player' && b.hp > 0 && st.selectedIds.includes(b.id));
      if (units.length > 0) {
        const hasBuilder = units.some(u => u.isBuilder);
        const hasCombat = units.some(u => !u.isBuilder);
        if (hasBuilder && !hasCombat) return { mode: 'builder', units, bldgs };
        return { mode: 'army', units, bldgs };
      }
      if (bldgs.length > 0) {
        return { mode: 'building', building: bldgs[0], units, bldgs };
      }
      return { mode: 'none', units, bldgs };
    }

    function addSideHead(text) {
      if (!els.sideActions) return;
      const div = d.createElement('div');
      div.className = 'sideHead';
      div.textContent = text;
      els.sideActions.appendChild(div);
    }

    function addSideButton(label, sub, opts) {
      if (!els.sideActions) return;
      const o = opts || {};
      const btn = d.createElement('button');
      btn.type = 'button';
      btn.className = 'sideBtn' + (o.cmd ? ' cmd' : '') + (o.active ? ' active' : '');
      btn.disabled = !!o.disabled;
      const mainLine = d.createElement('div');
      mainLine.textContent = label;
      btn.appendChild(mainLine);
      if (sub) {
        const subLine = d.createElement('div');
        subLine.className = 'sub';
        subLine.textContent = sub;
        btn.appendChild(subLine);
      }
      btn.addEventListener('click', () => {
        audio.unlock();
        if (o.onClick) o.onClick();
      });
      els.sideActions.appendChild(btn);
    }

    function renderSidebar() {
      if (!els.sideActions) return;
      const st = sim.state;
      const sel = getSelectionSummary();
      const hasHq = st.buildings.some(b => b.team === 'player' && b.type === 'hq' && b.built && b.hp > 0);
      const hasBks = st.buildings.some(b => b.team === 'player' && b.type === 'barracks' && b.built && b.hp > 0);
      const hasFac = st.buildings.some(b => b.team === 'player' && b.type === 'factory' && b.built && b.hp > 0);
      const needWorkCount = st.buildings.filter(b => b.team === 'player' && b.hp > 0 && (!b.built || b.hp < b.maxHp)).length;
      const bId = sel.building ? sel.building.id : 0;
      const bType = sel.building ? sel.building.type : '';
      const bBuilt = sel.building ? (sel.building.built ? 1 : 0) : 0;
      const bDamaged = sel.building ? (sel.building.hp < sel.building.maxHp ? 1 : 0) : 0;
      const bQueue = sel.building ? sel.building.queue.length : 0;
      const credBucket = Math.floor(st.credits / 50);
      const key = [sel.mode, bId, bType, bBuilt, bDamaged, bQueue, placement.type || '', credBucket, hasHq ? 1 : 0, hasBks ? 1 : 0, hasFac ? 1 : 0, needWorkCount, st.spireUnlocked ? 1 : 0].join('|');
      if (key === lastSideKey) return;
      lastSideKey = key;

      els.sideActions.innerHTML = '';

      if (sel.mode === 'building') {
        const b = sel.building;
        addSideHead(S.STRUCT_SPECS[b.type].name.toUpperCase());
        if (!b.built || b.hp < b.maxHp) {
          addSideButton(b.built ? 'REPAIR' : 'RESUME BUILD', 'SEND BUILDER', {
            active: true,
            onClick: () => {
              const r = sim.dispatchBuilder(b.id);
              audio.sfx(r.ok ? 'cmd' : 'warn');
              lastSideKey = '';
              updateHud();
            }
          });
        }
        if (b.built && S.STRUCT_SPECS[b.type].produces) {
          S.STRUCT_SPECS[b.type].produces.forEach(ut => {
            const uSpec = S.UNIT_SPECS[ut];
            const inQ = b.queue.filter(x => x === ut).length;
            addSideButton(uSpec.name + (inQ ? ' [' + inQ + ']' : ''), '$' + uSpec.cost, {
              disabled: st.credits < uSpec.cost || b.queue.length >= 5,
              onClick: () => {
                const r = sim.queueUnit(b.id, ut);
                audio.sfx(r.ok ? 'cmd' : 'warn');
                lastSideKey = '';
                updateHud();
              }
            });
          });
        }
      }

      if (sel.mode === 'army') {
        addSideHead('ARMY ORDERS');
        addSideButton(st.spireUnlocked ? 'TO SPIRE' : 'ATTACK RELAY', st.spireUnlocked ? 'SECTOR 04' : 'PUSH NORTH', {
          cmd: true,
          onClick: () => {
            const target = st.spireUnlocked
              ? st.buildings.find(b => b.type === 'spire')
              : st.buildings.find(b => b.team === 'enemy' && b.type === 'relay' && b.hp > 0);
            if (target) { sim.issueOrder(target.x, target.y); audio.sfx('cmd'); }
          }
        });
        addSideButton('DEFEND HQ', 'SOUTH RAMP', {
          cmd: true,
          onClick: () => { sim.issueOrder(900, 1360); audio.sfx('cmd'); }
        });
      }

      if (sel.mode === 'builder') {
        addSideHead('BUILDER');
        addSideButton('REPAIR / FINISH', needWorkCount > 0 ? (needWorkCount + ' SITES') : 'ALL FULL', {
          cmd: true,
          disabled: needWorkCount === 0,
          onClick: () => {
            const r = sim.sendBuildersToRepair();
            audio.sfx(r.ok ? 'cmd' : 'warn');
            if (r.ok && r.target) centerCamOn(r.target.x, r.target.y);
            lastSideKey = '';
            updateHud();
          }
        });
        addSideHead('BUILD');
        ['extractor', 'power', 'barracks', 'factory', 'turret', 'rocket'].forEach(bt => {
          const sp = S.STRUCT_SPECS[bt];
          addSideButton(sp.name, '$' + sp.cost, {
            active: placement.type === bt,
            disabled: st.credits < sp.cost,
            onClick: () => {
              audio.sfx('cmd');
              if (placement.type === bt) exitPlacement();
              else enterPlacement(bt);
            }
          });
        });
      }

      addSideHead('BASE');
      if (sel.mode !== 'builder') {
        addSideButton('BUILDERS', 'BUILD MENU', {
          cmd: true,
          onClick: () => {
            exitPlacement();
            const ids = sim.selectGroup(1);
            if (ids.length) {
              const ent = sim.findEntity(ids[0]);
              if (ent) centerCamOn(ent.x, ent.y);
            }
            audio.sfx('cmd');
            lastSideKey = '';
            updateHud();
          }
        });
      }
      if (hasHq) {
        addSideButton('CMD HQ', 'BUILDERS', {
          cmd: true,
          active: bType === 'hq',
          onClick: () => {
            exitPlacement();
            const b = sim.selectByType('hq');
            if (b) { centerCamOn(b.x, b.y); audio.sfx('cmd'); lastSideKey = ''; updateHud(); }
          }
        });
      }
      if (hasBks) {
        addSideButton('BARRACKS', 'INFANTRY', {
          cmd: true,
          active: bType === 'barracks',
          onClick: () => {
            exitPlacement();
            const b = sim.selectByType('barracks');
            if (b) { centerCamOn(b.x, b.y); audio.sfx('cmd'); lastSideKey = ''; updateHud(); }
          }
        });
      }
      if (hasFac) {
        addSideButton('WAR FACTORY', 'VEHICLES', {
          cmd: true,
          active: bType === 'factory',
          onClick: () => {
            exitPlacement();
            const b = sim.selectByType('factory');
            if (b) { centerCamOn(b.x, b.y); audio.sfx('cmd'); lastSideKey = ''; updateHud(); }
          }
        });
      }
    }

    function updateHud() {
      const st = sim.state;
      if (els.hudCredits) els.hudCredits.textContent = '$' + Math.floor(st.credits) + ' (+' + st.incomePerSec + ')';
      if (els.hudRelays) els.hudRelays.textContent = st.relaysDestroyed + '/3 BASES';
      if (els.hudPower) {
        const netPwr = st.powerGen - st.powerUse;
        els.hudPower.textContent = 'PWR ' + (netPwr >= 0 ? '+' + netPwr : String(netPwr));
        els.hudPower.classList.toggle('powLow', st.lowPower);
      }

      if (els.commsStrip) {
        els.commsStrip.className = 'commsStrip' + (st.lastCommsTone === 'warn' ? ' warn' : st.lastCommsTone === 'alert' ? ' alert' : '');
      }
      if (els.commsTag) {
        els.commsTag.textContent = st.weaponsCold ? 'SPIRE' : (st.lastCommsTone === 'alert' ? 'ALERT' : (st.truthLevel >= 1 ? 'INTEL' : 'UPLINK'));
      }
      if (els.commsText && st.lastComms) {
        els.commsText.textContent = st.lastComms;
      }

      const sel = getSelectionSummary();
      if (els.grp1) els.grp1.classList.toggle('active', sel.mode === 'builder');
      if (els.grp2) els.grp2.classList.toggle('active', sel.mode === 'army' && sel.units.some(u => u.group === 2));
      if (els.grp3) els.grp3.classList.toggle('active', sel.mode === 'army' && sel.units.every(u => u.group === 3));

      if (els.selName && els.selDetail) {
        if (sel.mode === 'army') {
          els.selName.textContent = sel.units.length + ' COMBAT UNITS';
          els.selDetail.textContent = 'Tap anywhere to move/attack · Drag to pan';
        } else if (sel.mode === 'builder') {
          els.selName.textContent = sel.units.length + ' BUILDER';
          els.selDetail.textContent = 'Pick a building on right · Tap damaged site to repair';
        } else if (sel.mode === 'building') {
          const sp = S.STRUCT_SPECS[sel.building.type];
          els.selName.textContent = sp.name.toUpperCase();
          els.selDetail.textContent = sel.building.built
            ? ('HP ' + Math.ceil(sel.building.hp) + '/' + sel.building.maxHp + (sp.produces ? ' · Tap map for RALLY · Tap 2·ARMY to move tanks' : ''))
            : ('UNFINISHED ' + Math.round(sel.building.progress * 100) + '% · Tap RESUME BUILD');
        } else {
          els.selName.textContent = 'NO SELECTION';
          els.selDetail.textContent = 'Tap 1·BLD (Builders), 2·ARMY (All), or 3·HVY (Armor)';
        }
      }

      renderSidebar();
    }

    function openIntercept(key) {
      const data = S.INTERCEPTS[key];
      if (!data) return;
      sim.state.paused = true;
      exitPlacement();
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
      exitPlacement();
      spireIdx = jumpToChoice ? S.SPIRE_STEPS.length - 1 : 0;
      if (els.endingOverlay) els.endingOverlay.classList.add('hidden');
      if (els.stingerOverlay) els.stingerOverlay.classList.add('hidden');
      if (els.defeatOverlay) els.defeatOverlay.classList.add('hidden');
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
        if (holdProgress >= 1) executeEnding(choice);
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
        const dim = resizeStingerCanvas();
        const sctx = els.stingerCanvas.getContext('2d');
        if (sctx) {
          if (sctx.setTransform) sctx.setTransform(dim.dpr, 0, 0, dim.dpr, 0, 0);
          S.renderStinger(sctx, dim.w, dim.h, elapsed);
        }
      }

      if (elapsed >= 0.1 && !stingerFlags.s0) {
        stingerFlags.s0 = true;
        if (els.stingerSub) els.stingerSub.textContent = 'HOME · NIGHT';
        if (els.stingerLine) els.stingerLine.textContent = '';
      }
      if (elapsed >= 1.85 && !stingerFlags.door) {
        stingerFlags.door = true;
        audio.playDoorOpen();
      }
      const steps = [4.6, 5.6, 6.6, 7.6, 8.6, 10.0, 11.0];
      steps.forEach((stTime, idx) => {
        const fk = 'step' + idx;
        if (elapsed >= stTime && !stingerFlags[fk]) {
          stingerFlags[fk] = true;
          audio.playFootstep();
        }
      });
      if (elapsed >= 5.0 && !stingerFlags.sarah1) {
        stingerFlags.sarah1 = true;
        if (els.stingerSub) els.stingerSub.textContent = 'YOU // FRONT HALLWAY';
        if (els.stingerLine) els.stingerLine.textContent = '"Sarah?"';
      }
      if (elapsed >= 9.4 && !stingerFlags.enterRoom) {
        stingerFlags.enterRoom = true;
        if (els.stingerSub) els.stingerSub.textContent = 'DARK LIVING ROOM';
        if (els.stingerLine) els.stingerLine.textContent = '';
      }
      if (elapsed >= 10.2 && !stingerFlags.sarah2) {
        stingerFlags.sarah2 = true;
        if (els.stingerSub) els.stingerSub.textContent = 'YOU // DARK LIVING ROOM';
        if (els.stingerLine) els.stingerLine.textContent = '"Sarah...?"';
      }
      if (elapsed >= 13.5 && !stingerFlags.chair) {
        stingerFlags.chair = true;
        audio.playChairCreak();
        if (els.stingerSub) els.stingerSub.textContent = 'IN THE SHADOWS';
        if (els.stingerLine) els.stingerLine.textContent = '';
      }
      if (elapsed >= 16.9 && !stingerFlags.line1) {
        stingerFlags.line1 = true;
        audio.playRevealSting();
        if (els.stingerSub) els.stingerSub.textContent = 'COUNTERPART';
        if (els.stingerLine) els.stingerLine.textContent = '"You thought you were the only one..."';
      }
      if (elapsed >= 18.8 && !stingerFlags.line2) {
        stingerFlags.line2 = true;
        if (els.stingerLine) els.stingerLine.textContent = "\"You thought you were the only one... We've been waiting for you.\"";
      }
      if (elapsed >= 20.8 && !stingerFlags.endBlack) {
        stingerFlags.endBlack = true;
        audio.stopAll();
        if (els.stingerSub) els.stingerSub.textContent = 'SIGNAL 031 // TRANSMISSION CLOSED';
        if (els.stingerLine) els.stingerLine.textContent = '';
        if (els.stingerQuote) els.stingerQuote.textContent = '"' + S.MOTTO_TRUTH + '"';
        if (els.stingerActions) els.stingerActions.classList.remove('hidden');
      }
    }

    function openStinger() {
      if (els.endingOverlay) els.endingOverlay.classList.add('hidden');
      if (els.stingerOverlay) els.stingerOverlay.classList.remove('hidden');
      if (els.stingerSub) els.stingerSub.textContent = '';
      if (els.stingerLine) els.stingerLine.textContent = '';
      if (els.stingerQuote) els.stingerQuote.textContent = '';
      if (els.stingerActions) els.stingerActions.classList.add('hidden');
      stingerFlags = {};
      audio.startNightAmbience();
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
        renderStingerFrame(21.5);
      }
    }

    function startMission() {
      audio.unlock();
      audio.setMode('tactical');
      audio.sfx('cmd');
      sim = S.createSim(selectedMode);
      started = true;
      exitPlacement();
      if (els.briefOverlay) els.briefOverlay.classList.add('hidden');
      if (els.endingOverlay) els.endingOverlay.classList.add('hidden');
      if (els.spireOverlay) els.spireOverlay.classList.add('hidden');
      if (els.stingerOverlay) els.stingerOverlay.classList.add('hidden');
      if (els.defeatOverlay) els.defeatOverlay.classList.add('hidden');
      stopStingerLoop();
      resizePlayCanvas();
      centerCamOn(900, 1520);
      lastSideKey = '';
      updateHud();
    }

    function frame(ts) {
      const now = ts || Date.now();
      const dt = lastTs ? Math.min(0.1, (now - lastTs) / 1000) : 0.016;
      lastTs = now;

      if (started) {
        const events = sim.step(dt);
        let sfxBudget = 0;
        for (const ev of events) {
          if (ev.type === 'sfx') {
            if (sfxBudget < 2) { audio.sfx(ev.kind); sfxBudget++; }
          } else if (ev.type === 'relay_destroyed') {
            openIntercept(ev.intercept);
          } else if (ev.type === 'spire_unlocked') {
            audio.sfx('capture');
          } else if (ev.type === 'spire_reached') {
            openSpire(false);
          } else if (ev.type === 'defeat') {
            audio.sfx('boom');
            if (els.defeatOverlay) els.defeatOverlay.classList.remove('hidden');
          }
        }
        updateHud();
      }

      if (els.tacCanvas && els.tacCanvas.getContext) {
        const dim = resizePlayCanvas();
        const ctx = els.tacCanvas.getContext('2d');
        if (ctx) {
          if (ctx.setTransform) ctx.setTransform(dim.dpr * zoom, 0, 0, dim.dpr * zoom, 0, 0);
          S.renderBattlefield(ctx, dim.w, dim.h, sim.state, cam, placement.type ? placement : null, now / 1000);
        }
      }
      if (els.miniCanvas && els.miniCanvas.getContext) {
        const mctx = els.miniCanvas.getContext('2d');
        if (mctx) S.renderMinimap(mctx, els.miniCanvas.width, els.miniCanvas.height, sim.state, cam, viewW, viewH);
      }

      if (typeof w.requestAnimationFrame === 'function') {
        w.requestAnimationFrame(frame);
      }
    }

    const activePtrs = new Map();
    let pinchStartDist = 0;
    let pinchStartZoom = zoom;
    let ptrActive = false;
    let ptrDragged = false;
    let ptrStartX = 0;
    let ptrStartY = 0;
    let camStartX = 0;
    let camStartY = 0;

    if (els.tacCanvas) {
      els.tacCanvas.addEventListener('pointerdown', (e) => {
        if (!started || sim.state.paused) return;
        audio.unlock();
        activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activePtrs.size === 2) {
          const pts = Array.from(activePtrs.values());
          pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          pinchStartZoom = zoom;
          ptrActive = false;
          ptrDragged = true;
          return;
        }
        ptrActive = true;
        ptrDragged = false;
        ptrStartX = e.clientX;
        ptrStartY = e.clientY;
        camStartX = cam.x;
        camStartY = cam.y;
      });
      els.tacCanvas.addEventListener('pointermove', (e) => {
        if (activePtrs.has(e.pointerId)) {
          activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }
        if (activePtrs.size === 2 && pinchStartDist > 10) {
          const pts = Array.from(activePtrs.values());
          const curDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          const cx = cam.x + viewW * 0.5;
          const cy = cam.y + viewH * 0.5;
          zoom = Math.max(0.42, Math.min(1.0, pinchStartZoom * (curDist / pinchStartDist)));
          if (els.zoomBtn) els.zoomBtn.textContent = zoom.toFixed(1) + 'x';
          resizePlayCanvas();
          centerCamOn(cx, cy);
          return;
        }
        if (!ptrActive) return;
        const dx = e.clientX - ptrStartX;
        const dy = e.clientY - ptrStartY;
        if (Math.hypot(dx, dy) > 16) ptrDragged = true;
        if (ptrDragged) {
          cam.x = camStartX - dx / zoom;
          cam.y = camStartY - dy / zoom;
          clampCam();
        }
      });
      const finishPointer = (e) => {
        activePtrs.delete(e.pointerId);
        if (activePtrs.size > 0) { ptrActive = false; return; }
        if (!ptrActive) return;
        ptrActive = false;
        if (ptrDragged) return;
        const rect = els.tacCanvas.getBoundingClientRect();
        const wx = cam.x + (e.clientX - rect.left) / zoom;
        const wy = cam.y + (e.clientY - rect.top) / zoom;

        if (placement.type) {
          validatePlacement(wx, wy);
          audio.sfx('cmd');
          return;
        }

        const sel = getSelectionSummary();
        const tappedEnemy = !sim.state.weaponsCold && (
          sim.state.units.some(u => u.team === 'enemy' && u.hp > 0 && Math.hypot(wx - u.x, wy - u.y) <= u.r + 26) ||
          sim.state.buildings.some(b => b.team === 'enemy' && b.hp > 0 && b.type !== 'spire' && Math.hypot(wx - b.x, wy - b.y) <= b.r + 26)
        );
        if (sel.mode === 'army' && tappedEnemy) {
          sim.issueOrder(wx, wy);
          audio.sfx('cmd');
          return;
        }

        const tappedWork = sim.state.buildings.some(b => b.team === 'player' && b.hp > 0 && (!b.built || b.hp < b.maxHp) && Math.hypot(wx - b.x, wy - b.y) <= b.r + 24);
        if (sel.mode === 'builder' && tappedWork) {
          sim.issueOrder(wx, wy);
          audio.sfx('cmd');
          return;
        }

        if (sel.mode === 'army' && sel.units.length > 1) {
          const directBuilding = sim.state.buildings.find(b => b.team === 'player' && b.hp > 0 && Math.hypot(wx - b.x, wy - b.y) <= b.r + 4);
          if (directBuilding) {
            sim.state.selectedIds = [directBuilding.id];
            audio.sfx('cmd');
            lastSideKey = '';
            updateHud();
            return;
          }
          const directBuilder = sim.state.units.find(u => u.team === 'player' && u.isBuilder && u.hp > 0 && Math.hypot(wx - u.x, wy - u.y) <= u.r + 8);
          if (directBuilder) {
            sim.state.selectedIds = [directBuilder.id];
            audio.sfx('cmd');
            lastSideKey = '';
            updateHud();
            return;
          }
          const ordArmy = sim.issueOrder(wx, wy);
          if (ordArmy.ok) audio.sfx('cmd');
          return;
        }

        const picked = sim.selectAt(wx, wy, false);
        if (picked) {
          const nowMs = Date.now();
          if (picked.kind === 'unit' && lastTapId === picked.entity.id && (nowMs - lastTapTime) < 380) {
            sim.state.selectedIds = sim.state.units
              .filter(u => u.team === 'player' && u.hp > 0 && u.type === picked.entity.type)
              .map(u => u.id);
          }
          lastTapId = picked.entity.id;
          lastTapTime = nowMs;
          audio.sfx('cmd');
          lastSideKey = '';
          updateHud();
          return;
        }

        const ord = sim.issueOrder(wx, wy);
        if (ord.ok) audio.sfx('cmd');
      };
      els.tacCanvas.addEventListener('pointerup', finishPointer);
      els.tacCanvas.addEventListener('pointercancel', (e) => { activePtrs.delete(e.pointerId); ptrActive = false; });
    }

    let miniDown = false;
    const jumpMinimap = (e) => {
      if (!els.miniCanvas) return;
      const rect = els.miniCanvas.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
      centerCamOn(nx * sim.state.width, ny * sim.state.height);
    };
    if (els.miniCanvas) {
      els.miniCanvas.addEventListener('pointerdown', (e) => { miniDown = true; jumpMinimap(e); });
      els.miniCanvas.addEventListener('pointermove', (e) => { if (miniDown) jumpMinimap(e); });
      els.miniCanvas.addEventListener('pointerup', () => { miniDown = false; });
      els.miniCanvas.addEventListener('pointerleave', () => { miniDown = false; });
    }

    if (els.placeOk) els.placeOk.addEventListener('click', confirmPlacement);
    if (els.placeNo) els.placeNo.addEventListener('click', () => { audio.sfx('cmd'); exitPlacement(); });

    const wireGroup = (el, num) => {
      if (!el) return;
      el.addEventListener('click', () => {
        audio.unlock();
        audio.sfx('cmd');
        exitPlacement();
        const ids = sim.selectGroup(num);
        if (ids.length) {
          const ent = sim.findEntity(ids[0]);
          if (ent) centerCamOn(ent.x, ent.y);
        }
        lastSideKey = '';
        updateHud();
      });
    };
    wireGroup(els.grp1, 1);
    wireGroup(els.grp2, 2);
    wireGroup(els.grp3, 3);

    if (els.modeCommander) els.modeCommander.addEventListener('click', () => {
      selectedMode = 'commander';
      els.modeCommander.classList.add('active');
      if (els.modeSkirmish) els.modeSkirmish.classList.remove('active');
    });
    if (els.modeSkirmish) els.modeSkirmish.addEventListener('click', () => {
      selectedMode = 'skirmish';
      els.modeSkirmish.classList.add('active');
      if (els.modeCommander) els.modeCommander.classList.remove('active');
    });
    if (els.startBtn) els.startBtn.addEventListener('click', startMission);
    if (els.retryDefeatBtn) els.retryDefeatBtn.addEventListener('click', startMission);

    if (els.zoomBtn) els.zoomBtn.addEventListener('click', () => {
      audio.unlock();
      audio.sfx('cmd');
      const cx = cam.x + viewW * 0.5;
      const cy = cam.y + viewH * 0.5;
      zoomIdx = (zoomIdx + 1) % zoomLevels.length;
      zoom = zoomLevels[zoomIdx];
      els.zoomBtn.textContent = zoom.toFixed(1) + 'x';
      resizePlayCanvas();
      centerCamOn(cx, cy);
    });

    if (els.muteBtn) els.muteBtn.addEventListener('click', () => {
      audio.unlock();
      const m = audio.toggleMute();
      els.muteBtn.textContent = m ? 'SND OFF' : 'SND ON';
      els.muteBtn.classList.toggle('muted', m);
    });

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
    if (els.replayChoiceBtn) els.replayChoiceBtn.addEventListener('click', () => { audio.unlock(); openSpire(true); });
    if (els.stingerReplayChoice) els.stingerReplayChoice.addEventListener('click', () => { audio.unlock(); openSpire(true); });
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
      w.requestAnimationFrame(frame);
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

  // LIVE_PERSIST_AND_VIEWPORT_V2
  const LIVE_SAVE_KEY = 's031_part6_live_v1';

  function isLiveMatchScreen() {
    if (!started || !sim || typeof sim.exportSnapshot !== 'function') return false;
    if (els.briefOverlay && !els.briefOverlay.classList.contains('hidden')) return false;
    if (els.endingOverlay && !els.endingOverlay.classList.contains('hidden')) return false;
    if (els.defeatOverlay && !els.defeatOverlay.classList.contains('hidden')) return false;
    if (els.stingerOverlay && !els.stingerOverlay.classList.contains('hidden')) return false;
    return true;
  }

  function saveLiveSnapshot() {
    try {
      if (isLiveMatchScreen()) {
        const payload = {
          ts: Date.now(),
          selectedMode: selectedMode,
          zoomIdx: zoomIdx,
          zoom: zoom,
          cam: { x: cam.x, y: cam.y },
          snap: sim.exportSnapshot()
        };
        localStorage.setItem(LIVE_SAVE_KEY, JSON.stringify(payload));
      } else if (
        (els.endingOverlay && !els.endingOverlay.classList.contains('hidden')) ||
        (els.defeatOverlay && !els.defeatOverlay.classList.contains('hidden')) ||
        (els.stingerOverlay && !els.stingerOverlay.classList.contains('hidden'))
      ) {
        localStorage.removeItem(LIVE_SAVE_KEY);
      }
    } catch (_) {}
  }

  function syncViewportOnly() {
    try { resizePlayCanvas(); } catch (_) {}
    try { resizeStingerCanvas(); } catch (_) {}
    try { updateHud(); } catch (_) {}
  }

  function restoreLiveSnapshot() {
    try {
      const raw = localStorage.getItem(LIVE_SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || !data.snap || !data.snap.state) return;
      if (Date.now() - (data.ts || 0) > 12 * 3600 * 1000) {
        localStorage.removeItem(LIVE_SAVE_KEY);
        return;
      }
      selectedMode = data.selectedMode || selectedMode;
      sim = S.createSim(selectedMode);
      if (!sim.importSnapshot(data.snap)) return;
      started = true;
      if (typeof data.zoomIdx === 'number') zoomIdx = data.zoomIdx;
      if (typeof data.zoom === 'number') zoom = data.zoom;
      if (els.zoomBtn) els.zoomBtn.textContent = zoom.toFixed(1) + 'x';
      if (els.briefOverlay) els.briefOverlay.classList.add('hidden');
      if (els.endingOverlay) els.endingOverlay.classList.add('hidden');
      if (els.spireOverlay) els.spireOverlay.classList.add('hidden');
      if (els.stingerOverlay) els.stingerOverlay.classList.add('hidden');
      if (els.defeatOverlay) els.defeatOverlay.classList.add('hidden');
      stopStingerLoop();
      resizePlayCanvas();
      if (data.cam && typeof data.cam.x === 'number' && typeof data.cam.y === 'number') {
        cam.x = data.cam.x;
        cam.y = data.cam.y;
      }
      lastSideKey = '';
      updateHud();
      document.addEventListener('pointerdown', function () {
        try { audio.unlock(); audio.setMode('tactical'); } catch (_) {}
      }, { once: true, passive: true });
    } catch (_) {}
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window.addEventListener('resize', syncViewportOnly, { passive: true });
    window.addEventListener('orientationchange', function () {
      setTimeout(syncViewportOnly, 80);
      setTimeout(syncViewportOnly, 260);
    }, { passive: true });
    window.addEventListener('pagehide', saveLiveSnapshot);
    window.addEventListener('beforeunload', saveLiveSnapshot);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) saveLiveSnapshot();
    });
    setInterval(saveLiveSnapshot, 1500);
    restoreLiveSnapshot();
  }
  // END_LIVE_PERSIST_AND_VIEWPORT_V2

})(typeof window !== 'undefined' ? window : globalThis);
