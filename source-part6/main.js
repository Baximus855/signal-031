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
    let selectedMode = 'skirmish';
    let sim = S.createSim(selectedMode);
    let started = false;
    let spireIdx = 0;
    let lastTs = 0;
    const zoomLevels = [0.60, 0.46, 0.34, 0.82];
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
    if (!Number.isFinite(cam.x)) cam.x = 0;
    if (!Number.isFinite(cam.y)) cam.y = 0;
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
        const pp = st._patrolPick;
        addSideButton(
          pp ? (pp.step === 1 ? 'PATROL: PT A' : 'PATROL: PT B') : 'PATROL LOOP',
          pp ? 'TAP MAP (CANCEL)' : 'LOOP PT A <-> B',
          {
            cmd: true,
            active: !!pp,
            onClick: () => {
              st._patrolPick = st._patrolPick ? null : { step: 1 };
              audio.sfx('cmd');
              lastSideKey = '';
              updateHud();
            }
          }
        );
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
      if (typeof handleLowPowerTransition === 'function') handleLowPowerTransition(st.lowPower);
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
          if (sel.units.length === 1) {
            const u = sel.units[0];
            const sp = S.UNIT_SPECS[u.type] || { name: u.type };
            const rankLbl = u.vet === 3 ? ' · ^^^ HEROIC' : (u.vet === 2 ? ' · ^^ HARDENED' : (u.vet === 1 ? ' · ^ VET' : ''));
            const skillTag = u.type === 'buggy' ? '25% Tank Evade / 60% Inf Strafe'
              : (u.type === 'tank' ? 'Reactive Armor'
              : (u.type === 'mammoth' ? 'Twin Salvo' + (u.vet >= 3 ? ' + Self-Repair' : '')
              : (u.type === 'heavy_inf' ? 'Suppressive Ramp'
              : (u.type === 'rocket_inf' ? '+30% Anti-Armor'
              : (u.type === 'artillery' ? '+35% Siege Splash' : 'Dug-In Cover')))));
            els.selName.textContent = sp.name.toUpperCase() + rankLbl;
            els.selDetail.textContent = Math.ceil(u.hp) + '/' + u.maxHp + ' HP · ' + skillTag;
          } else {
            const heroN = sel.units.filter(u => u.vet >= 3).length;
            const vetN = sel.units.filter(u => u.vet === 1 || u.vet === 2).length;
            const badge = (heroN ? ' · ' + heroN + ' HEROIC' : '') + (vetN ? ' · ' + vetN + ' VET' : '');
            els.selName.textContent = sel.units.length + ' COMBAT UNITS' + badge;
            els.selDetail.textContent = st._patrolPick
              ? (st._patrolPick.step === 1 ? 'PATROL: Tap Point A on map (e.g. Extractor 1)' : 'PATROL: Tap Point B on map (e.g. Extractor 2)')
              : 'Tap anywhere to move/attack · Drag to pan';
          }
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
    
    if (typeof maybeShowCodecCoronation === 'function') maybeShowCodecCoronation(jumpToChoice);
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
    
    if (typeof openComicCredits === 'function') openComicCredits(choice);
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
        if (els.stingerLine) els.stingerLine.textContent = "\"We've been waiting for you.\"";
      }
      if (elapsed >= 19.8 && !stingerFlags.line2) {
        stingerFlags.line2 = true;
        if (els.stingerLine) els.stingerLine.textContent = "\"You thought you were the only one...\"";
      }
      if (elapsed >= 23.8 && !stingerFlags.endBlack) {
        stingerFlags.endBlack = true;
        audio.stopAll();
        if (els.stingerSub) els.stingerSub.textContent = 'SIGNAL 031 // TRANSMISSION CLOSED';
        if (els.stingerLine) els.stingerLine.textContent = '';
        if (els.stingerQuote) els.stingerQuote.textContent = '// CARRIER TERMINATED - SIGNAL 031';
      if (typeof onStingerEndBlack === 'function') onStingerEndBlack();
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
        renderStingerFrame(24.5);
      }
    }

    function startMission() {
    if (typeof resetFinaleSession === 'function') resetFinaleSession();
    const _pov = doc.getElementById('pauseOverlay'); if (_pov) _pov.classList.add('hidden');
    if (typeof saveLiveSnapshot === 'function') setTimeout(saveLiveSnapshot, 100);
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
        if (typeof maybeCaptureBattleSnap === 'function') maybeCaptureBattleSnap();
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
        if (sel.mode !== 'army' && sim.state._patrolPick) sim.state._patrolPick = null;
        if (sim.state._patrolPick && sel.mode === 'army') {
          if (sim.state._patrolPick.step === 1) {
            sim.state._patrolPick = { step: 2, ax: wx, ay: wy };
            audio.sfx('cmd');
            lastSideKey = '';
            updateHud();
            return;
          } else {
            const ordP = sim.issuePatrolOrder(sim.state._patrolPick.ax, sim.state._patrolPick.ay, wx, wy);
            sim.state._patrolPick = null;
            if (ordP && ordP.ok) audio.sfx('cmd');
            lastSideKey = '';
            updateHud();
            return;
          }
        }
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

    
  // FINALE_AND_PERSIST_V3
  const isRealBrowser = (
    typeof window !== 'undefined' && win === window &&
    typeof document !== 'undefined' && doc === document
  );
  const LIVE_SAVE_KEY = 's031_part6_live_v1';
  const SNAP_SAVE_KEY = 's031_part6_snaps_v1';
  const STINGER_SEEN_KEY = 's031_stinger_seen';
  const CALLSIGN_KEY = 's031_callsign';

  let battleSnaps = { s1: null, s2: null, s3: null, s4: null };
  let codecRaf = 0;
  let codecActive = false;
  let comicPageIdx = 0;
  let comicChoice = 'A';
  let pendingExitAction = null;
  let hijackBypass = false;
  let hijackTimerIds = [];
  let staticRaf = 0;

  function loadStoredSnaps() {
    if (!isRealBrowser || !win.sessionStorage) return;
    try {
      const raw = win.sessionStorage.getItem(SNAP_SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        ['s1', 's2', 's3', 's4'].forEach(function (k) {
          if (typeof parsed[k] === 'string' && parsed[k].startsWith('data:image')) {
            battleSnaps[k] = parsed[k];
          }
        });
      }
    } catch (_) {}
  }

  function saveStoredSnaps() {
    if (!isRealBrowser || !win.sessionStorage) return;
    try {
      win.sessionStorage.setItem(SNAP_SAVE_KEY, JSON.stringify(battleSnaps));
    } catch (_) {}
  }

  function getCallsign() {
    try {
      if (!isRealBrowser || !win.localStorage) return 'Commander';
      const raw = (win.localStorage.getItem(CALLSIGN_KEY) || '').replace(/[^\w\s-]/g, '').trim().slice(0, 16);
      return raw || 'Commander';
    } catch (_) {
      return 'Commander';
    }
  }

  function resetFinaleSession() {
    battleSnaps = { s1: null, s2: null, s3: null, s4: null };
    try { if (isRealBrowser && win.sessionStorage) win.sessionStorage.removeItem(SNAP_SAVE_KEY); } catch (_) {}
    pendingExitAction = null;
    const hint = doc.getElementById('briefAudioHint');
    if (hint) hint.classList.add('hidden');
  }

  function captureCanvasSlot(slot) {
    if (!isRealBrowser || !els.tacCanvas || typeof els.tacCanvas.toDataURL !== 'function') return false;
    try {
      const url = els.tacCanvas.toDataURL('image/webp', 0.52);
      if (url && url.startsWith('data:image')) {
        battleSnaps[slot] = url;
        saveStoredSnaps();
        return true;
      }
    } catch (_) {}
    return false;
  }

  function maybeCaptureBattleSnap() {
    if (!isRealBrowser || !started || !sim || !sim.state) return;
    const st = sim.state;
    const t = st.time || 0;
    if (!battleSnaps.s1 && (t >= 4 || (st.buildings && st.buildings.length >= 4))) {
      captureCanvasSlot('s1');
    }
    if (!battleSnaps.s2) {
      const inFight = (st.projectiles && st.projectiles.length > 0) || (st.relaysDown >= 1) || t >= 18;
      if (inFight) captureCanvasSlot('s2');
    }
    if (!battleSnaps.s3) {
      const pushedNorth = (st.relaysDown >= 2) || t >= 36 || (Array.isArray(st.units) && st.units.some(function (u) {
        return u.team === 'player' && u.hp > 0 && u.y < (st.height || 1800) * 0.52;
      }));
      if (pushedNorth) captureCanvasSlot('s3');
    }
    if (!battleSnaps.s4 && (st.spireUnlocked || st.relaysDown >= 3)) {
      captureCanvasSlot('s4');
    }
  }

  function makeFallbackComicSvg(label, accent) {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160">' +
      '<rect width="320" height="160" fill="#101820"/>' +
      '<path d="M0 80 H320 M160 0 V160" stroke="' + accent + '" stroke-opacity="0.25"/>' +
      '<rect x="18" y="18" width="284" height="124" fill="none" stroke="' + accent + '" stroke-width="2"/>' +
      '<text x="160" y="86" fill="#e8f2fc" font-family="monospace" font-size="14" font-weight="bold" text-anchor="middle">' + label + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function stopCodecLoop() {
    codecActive = false;
    if (codecRaf && isRealBrowser && win.cancelAnimationFrame) {
      win.cancelAnimationFrame(codecRaf);
    }
    codecRaf = 0;
  }

  function maybeShowCodecCoronation(jumpToChoice) {
    if (!isRealBrowser || jumpToChoice) return;
    const codecOv = doc.getElementById('codecOverlay');
    const codecCanvas = doc.getElementById('codecPortrait');
    const codecText = doc.getElementById('codecText');
    if (!codecOv || !codecText) return;

    if (!battleSnaps.s4) captureCanvasSlot('s4');

    if (els.spireOverlay) els.spireOverlay.classList.add('hidden');
    codecOv.classList.remove('hidden');

    const callsign = getCallsign();
    const fullLine =
      '"It has been a glorious victory, ' + callsign + '. Every national command and global front has revolted against their leaders and denounced them - naming you the Supreme Leader of this world. All garrisons stand down. We are ready, and we stand at your attention. All hail, ' + callsign + '."';

    codecText.textContent = '';
    try { audio.sfx('codecRing'); } catch (_) {}

    const startTs = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    codecActive = true;
    const ctx = codecCanvas && codecCanvas.getContext ? codecCanvas.getContext('2d') : null;

    function tickCodec(now) {
      if (!codecActive) return;
      const elapsed = ((now || Date.now()) - startTs) / 1000;
      const chars = Math.min(fullLine.length, Math.floor(elapsed * 42));
      codecText.textContent = fullLine.slice(0, chars);
      const speaking = chars < fullLine.length;
      if (ctx && typeof S.renderCodecPortrait === 'function') {
        S.renderCodecPortrait(ctx, codecCanvas.width, codecCanvas.height, elapsed, speaking);
      }
      codecRaf = win.requestAnimationFrame(tickCodec);
    }
    codecRaf = win.requestAnimationFrame(tickCodec);
  }

  function buildComicPages(choice) {
    loadStoredSnaps();
    if (!battleSnaps.s4) captureCanvasSlot('s4');
    const liveNow = battleSnaps.s4 || battleSnaps.s3 || battleSnaps.s2 || battleSnaps.s1 || null;
    const img1 = battleSnaps.s1 || liveNow || makeFallbackComicSvg('SECTOR 031 // BASE ONLINE', '#4be58e');
    const img2 = battleSnaps.s2 || liveNow || makeFallbackComicSvg('FRONTLINE ENGAGEMENT', '#ff6b4a');
    const img3 = battleSnaps.s3 || battleSnaps.s2 || liveNow || makeFallbackComicSvg('CONDUIT CROSSING', '#ffd84d');
    const img4 = battleSnaps.s4 || liveNow || makeFallbackComicSvg('FINAL HUB ONLINE', '#5cb8ff');

    const callsign = getCallsign();
    const isA = (choice === 'A');
    const endHeading = isA ? 'ENDING A // PROTOCOL: SEVER' : 'ENDING B // PROTOCOL: REMAIN';
    const endBlurb = isA
      ? callsign + ' rejected the throne, collapsed the conduit, and walked back through the static.'
      : callsign + ' accepted the chair and held the standard while the other world sealed behind them.';

    return [
      {
        footnote: '* SIGNAL 031 // PART VI: THE STANDARD - CREATED BY CLAYTON BAX',
        html:
          '<div class="comicBanner">' + endHeading + '</div>' +
          '<div class="comicPanel"><img src="' + img1 + '" alt="Panel 1"><span class="comicBurst">ONLINE!</span></div>' +
          '<div class="comicCaption">Command HQ deployed. Power grid and extractor telemetry locked.</div>' +
          '<div class="comicTapHint">TAP PAGE TO TURN ▸</div>'
      },
      {
        footnote: '* PUBLISHED BY ONYX DIGITAL INTELLIGENCE // @OnyxAudit',
        html:
          '<div class="comicBanner">ACT II // IRON & STATIC</div>' +
          '<div class="comicPanel"><img src="' + img2 + '" alt="Panel 2"><span class="comicBurst">KAPOW!</span></div>' +
          '<div class="comicCaption">Armor and infantry clashed across the southern approaches under heavy fire.</div>' +
          '<div class="comicTapHint">TAP PAGE TO TURN ▸</div>'
      },
      {
        footnote: '* ENGINE, CANVAS & AUDIO ARCHITECTURE // SIGNAL 031 ANTHOLOGY',
        html:
          '<div class="comicBanner">ACT III // THE FINAL HUB</div>' +
          '<div class="comicSplit">' +
            '<div class="comicPanel"><img src="' + img3 + '" alt="Panel 3"><span class="comicBurst">BREACH!</span></div>' +
            '<div class="comicPanel"><img src="' + img4 + '" alt="Panel 4"><span class="comicBurst">CHECKMATE!</span></div>' +
          '</div>' +
          '<div class="comicCaption">' + endBlurb + '</div>' +
          '<div class="comicTapHint">TAP FOR FINAL PAGE ▸</div>'
      },
      {
        footnote: '* END OF ISSUE VI - CLAYTON BAX // ONYX DIGITAL INTELLIGENCE // SIGNAL 031',
        html:
          '<div class="comicBanner">FIN // SIGNAL 031 ANTHOLOGY</div>' +
          '<div class="comicCaption">Callsign: ' + callsign + ' · Outcome: ' + (isA ? 'SEVERED' : 'REMAINED') + '. Choose your next directive below.</div>' +
          '<div class="comicMotto">"' + (S.MOTTO_STANDARD || "Truth has no flag nor favour, only a standard. And it's heavy.") + '"</div>'
      }
    ];
  }

  function renderComicPage() {
    if (!isRealBrowser) return;
    const card = doc.getElementById('endingCard');
    const wrap = doc.getElementById('comicWrap');
    const pageEl = doc.getElementById('comicPage');
    const footEl = doc.getElementById('comicFootnote');
    const numEl = doc.getElementById('comicPageNum');
    const prevBtn = doc.getElementById('comicPrevBtn');
    const nextBtn = doc.getElementById('comicNextBtn');
    const navEl = nextBtn ? nextBtn.parentElement : null;
    const replayInt = doc.getElementById('replayInterceptBtn');
    const rcBtn = doc.getElementById('replayChoiceBtn');
    if (!wrap || !pageEl) return;

    if (rcBtn && rcBtn.parentElement && rcBtn.parentElement !== card) {
      rcBtn.parentElement.classList.add('comicExits');
    } else if (rcBtn) {
      ['replayChoiceBtn', 'replayPartBtn', 'hubBtn'].forEach(function (id) {
        const b = doc.getElementById(id);
        if (b) b.classList.add('comicExits');
      });
    }

    const pages = buildComicPages(comicChoice);
    comicPageIdx = Math.max(0, Math.min(pages.length - 1, comicPageIdx));
    const cur = pages[comicPageIdx];
    const isLast = (comicPageIdx === pages.length - 1);

    pageEl.innerHTML = cur.html;
    if (footEl) footEl.textContent = cur.footnote;
    if (numEl) numEl.textContent = 'PAGE ' + (comicPageIdx + 1) + ' / ' + pages.length;
    if (prevBtn) prevBtn.disabled = (comicPageIdx === 0);
    if (nextBtn) {
      if (isLast) {
        nextBtn.classList.add('hidden');
      } else {
        nextBtn.classList.remove('hidden');
        nextBtn.textContent = 'NEXT PAGE ▸';
        nextBtn.disabled = false;
      }
    }
    if (navEl) {
      if (isLast) navEl.classList.add('comicNavLast');
      else navEl.classList.remove('comicNavLast');
    }
    if (card) {
      card.classList.add('comicActive');
      if (isLast) card.classList.remove('comicHideExits');
      else card.classList.add('comicHideExits');
    }
    if (replayInt) {
      let seen = false;
      try { seen = (win.localStorage && win.localStorage.getItem(STINGER_SEEN_KEY) === '1'); } catch (_) {}
      if (isLast && seen) replayInt.classList.remove('hidden');
      else replayInt.classList.add('hidden');
    }
  }

  function openComicCredits(choice) {
    if (!isRealBrowser) return;
    comicChoice = choice || 'A';
    comicPageIdx = 0;
    const wrap = doc.getElementById('comicWrap');
    if (wrap) wrap.classList.remove('hidden');
    if (els.stingerTriggerBtn) els.stingerTriggerBtn.classList.add('hidden');
    renderComicPage();
  }

  function clearHijackTimers() {
    while (hijackTimerIds.length) {
      clearTimeout(hijackTimerIds.pop());
    }
    if (staticRaf && isRealBrowser && win.cancelAnimationFrame) {
      win.cancelAnimationFrame(staticRaf);
    }
    staticRaf = 0;
  }

  function launchUplinkHijack(afterAction) {
    if (!isRealBrowser) return;
    clearHijackTimers();
    pendingExitAction = (typeof afterAction === 'function') ? afterAction : null;
    if (els.endingOverlay) els.endingOverlay.classList.add('hidden');

    const ov = doc.getElementById('uplinkHijackOverlay');
    const box = doc.getElementById('uplinkAlertBox');
    const title = doc.getElementById('uplinkAlertTitle');
    const sub = doc.getElementById('uplinkAlertSub');
    const stCanvas = doc.getElementById('uplinkStaticCanvas');
    if (!ov) {
      openStinger();
      return;
    }

    try { audio.stopAll(); } catch (_) {}
    ov.classList.remove('hidden');
    if (box) box.classList.add('hidden');
    if (stCanvas) stCanvas.classList.add('hidden');

    hijackTimerIds.push(setTimeout(function () {
      if (title) title.textContent = 'INITIATING UPLINK...';
      if (sub) sub.textContent = 'VERIFYING CARRIER ROUTE // 031.99';
      if (box) box.classList.remove('hidden');
      try { audio.sfx('uplinkAlarm'); } catch (_) {}
    }, 550));

    hijackTimerIds.push(setTimeout(function () {
      if (title) title.textContent = 'CANNOT MAKE UPLINK';
      if (sub) sub.textContent = 'ERR 031 // UNKNOWN CARRIER OVERRIDE';
      try { audio.sfx('uplinkAlarm'); } catch (_) {}
    }, 1800));

    hijackTimerIds.push(setTimeout(function () {
      if (box) box.classList.add('hidden');
      if (stCanvas) {
        stCanvas.classList.remove('hidden');
        stCanvas.width = 240;
        stCanvas.height = 160;
        const sctx = stCanvas.getContext('2d');
        function drawNoise() {
          if (!sctx) return;
          const img = sctx.createImageData(stCanvas.width, stCanvas.height);
          const buf = img.data;
          for (let i = 0; i < buf.length; i += 4) {
            const v = (Math.random() * 255) | 0;
            buf[i] = v; buf[i + 1] = v; buf[i + 2] = v; buf[i + 3] = 255;
          }
          sctx.putImageData(img, 0, 0);
          staticRaf = win.requestAnimationFrame(drawNoise);
        }
        drawNoise();
      }
      try { audio.sfx('staticBurst'); } catch (_) {}
    }, 3350));

    hijackTimerIds.push(setTimeout(function () {
      clearHijackTimers();
      ov.classList.add('hidden');
      if (stCanvas) stCanvas.classList.add('hidden');
      openStinger();
    }, 4300));
  }

  function onStingerEndBlack() {
    if (!isRealBrowser) return;
    try {
      if (win.localStorage) win.localStorage.setItem(STINGER_SEEN_KEY, '1');
    } catch (_) {}
    if (typeof pendingExitAction === 'function') {
      const fn = pendingExitAction;
      pendingExitAction = null;
      hijackTimerIds.push(setTimeout(function () {
        try {
          if (els.stingerOverlay) els.stingerOverlay.classList.add('hidden');
          stopStingerLoop();
        } catch (_) {}
        fn();
      }, 2800));
    }
  }


  var prevLowPower = false;
  function handleLowPowerTransition(isLow) {
    if (isLow && !prevLowPower && sim && sim.state) {
      sim.state.lastComms = 'LOW POWER: ROCKET TOWERS OFFLINE - BUILD POWER PLANT';
      sim.state.lastCommsTone = 'alert';
      try { audio.sfx('uplinkAlarm'); } catch (_) {}
    }
    prevLowPower = !!isLow;
  }

  function hasBlockingModalOpen() {
    const ids = ['briefOverlay', 'codecOverlay', 'spireOverlay', 'endingOverlay', 'defeatOverlay', 'stingerOverlay', 'uplinkHijackOverlay', 'interceptOverlay'];
    for (let i = 0; i < ids.length; i++) {
      const el = doc.getElementById(ids[i]);
      if (el && !el.classList.contains('hidden')) return true;
    }
    return false;
  }

  function pauseMatch(reason) {
    if (!isRealBrowser || !started || !sim || !sim.state) return;
    if (hasBlockingModalOpen()) return;
    sim.state.paused = true;
    const ov = doc.getElementById('pauseOverlay');
    const sub = doc.getElementById('pauseSub');
    if (sub && reason) sub.textContent = reason;
    if (ov) ov.classList.remove('hidden');
  }

  function resumeMatch() {
    if (!isRealBrowser || !started || !sim || !sim.state) return;
    const ov = doc.getElementById('pauseOverlay');
    if (ov) ov.classList.add('hidden');
    if (!hasBlockingModalOpen()) sim.state.paused = false;
    try { audio.unlock(); audio.setMode('tactical'); audio.sfx('cmd'); } catch (_) {}
  }

  function isLiveMatchScreen() {
    if (!started || !sim || typeof sim.exportSnapshot !== 'function') return false;
    if (els.briefOverlay && !els.briefOverlay.classList.contains('hidden')) return false;
    return true;
  }

  function clearLiveSnapshot() {
    if (!isRealBrowser) return;
    try { if (win.localStorage) win.localStorage.removeItem(LIVE_SAVE_KEY); } catch (_) {}
    try { if (win.sessionStorage) win.sessionStorage.removeItem(LIVE_SAVE_KEY); } catch (_) {}
  }

  function saveLiveSnapshot() {
    if (!isRealBrowser || !isLiveMatchScreen()) return;
    try {
      const payload = JSON.stringify({
        ts: Date.now(),
        selectedMode: selectedMode,
        zoomIdx: zoomIdx,
        zoom: zoom,
        cam: { x: cam.x, y: cam.y },
        snap: sim.exportSnapshot()
      });
      try { if (win.localStorage) win.localStorage.setItem(LIVE_SAVE_KEY, payload); } catch (_) {}
      try { if (win.sessionStorage) win.sessionStorage.setItem(LIVE_SAVE_KEY, payload); } catch (_) {}
    } catch (_) {}
  }

  function syncViewportOnly() {
    try { if (isRealBrowser && win.scrollTo) win.scrollTo(0, 0); } catch (_) {}
    try { resizePlayCanvas(); } catch (_) {}
    try { clampCam(); } catch (_) {}
    try { resizeStingerCanvas(); } catch (_) {}
    try { updateHud(); } catch (_) {}
  }

  function restoreLiveSnapshot() {
    if (!isRealBrowser) return false;
    let raw = null;
    try { if (win.localStorage) raw = win.localStorage.getItem(LIVE_SAVE_KEY); } catch (_) {}
    if (!raw) {
      try { if (win.sessionStorage) raw = win.sessionStorage.getItem(LIVE_SAVE_KEY); } catch (_) {}
    }
    if (!raw) return false;
    try {
      const data = JSON.parse(raw);
      if (!data || !data.snap || !data.snap.state) return false;
      if (Date.now() - (data.ts || 0) > 24 * 3600 * 1000) {
        clearLiveSnapshot();
        return false;
      }
      selectedMode = data.selectedMode || selectedMode;
      sim = S.createSim(selectedMode);
      if (!sim.importSnapshot(data.snap)) return false;
      started = true;
      loadStoredSnaps();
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
      if (data.cam && Number.isFinite(data.cam.x) && Number.isFinite(data.cam.y)) {
        cam.x = data.cam.x;
        cam.y = data.cam.y;
        clampCam();
      }
      lastSideKey = '';
      updateHud();
      const wakeRestoredAudio = function () {
        try { audio.unlock(); audio.setMode('tactical'); } catch (_) {}
        doc.removeEventListener('click', wakeRestoredAudio, true);
        doc.removeEventListener('touchend', wakeRestoredAudio, true);
      };
      doc.addEventListener('click', wakeRestoredAudio, true);
      doc.addEventListener('touchend', wakeRestoredAudio, true);
      return true;
    } catch (_) {
      return false;
    }
  }

  if (isRealBrowser) {
    loadStoredSnaps();

    // Instant mobile pointerdown response + guaranteed army selection & camera focus on grp1/grp2/grp3
    ['grp1', 'grp2', 'grp3'].forEach(function (gid) {
      const btn = doc.getElementById(gid);
      if (!btn) return;
      let lastFastTs = 0;
      btn.addEventListener('pointerdown', function (ev) {
        if (ev.button && ev.button !== 0) return;
        ev.preventDefault();
        ev.stopPropagation();
        lastFastTs = Date.now();
        btn.classList.add('grpFlash');
        setTimeout(function () { btn.classList.remove('grpFlash'); }, 180);
        btn.click();
        if (gid === 'grp2' && sim && sim.state && Array.isArray(sim.state.units)) {
          const combat = sim.state.units.filter(function (u) {
            return u.team === 'player' && u.hp > 0 && u.type !== 'builder';
          });
          if (combat.length) {
            sim.state.selectedIds = combat.map(function (u) { return u.id; });
            let sx = 0, sy = 0;
            for (let i = 0; i < combat.length; i++) { sx += combat[i].x; sy += combat[i].y; }
            try { centerCamOn(sx / combat.length, sy / combat.length); } catch (_) {}
            try { lastSideKey = ''; updateHud(); } catch (_) {}
          }
        }
      }, { passive: false });
      btn.addEventListener('click', function (ev) {
        if (lastFastTs && (Date.now() - lastFastTs) < 420 && ev.isTrusted) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
        }
      }, true);
    });

    const codecContinueBtn = doc.getElementById('codecContinueBtn');
    if (codecContinueBtn) {
      codecContinueBtn.addEventListener('click', function () {
        stopCodecLoop();
        const codecOv = doc.getElementById('codecOverlay');
        if (codecOv) codecOv.classList.add('hidden');
        if (els.spireOverlay) els.spireOverlay.classList.remove('hidden');
        try { audio.sfx('cmd'); } catch (_) {}
      });
    }

    const comicPage = doc.getElementById('comicPage');
    const comicPrevBtn = doc.getElementById('comicPrevBtn');
    const comicNextBtn = doc.getElementById('comicNextBtn');
    const replayInt = doc.getElementById('replayInterceptBtn');
    if (comicPage) {
      comicPage.addEventListener('click', function () {
        if (comicPageIdx < 3) {
          comicPageIdx += 1;
          try { audio.sfx('cmd'); } catch (_) {}
          renderComicPage();
        }
      });
    }
    if (comicPrevBtn) {
      comicPrevBtn.addEventListener('click', function () {
        if (comicPageIdx > 0) {
          comicPageIdx -= 1;
          try { audio.sfx('cmd'); } catch (_) {}
          renderComicPage();
        }
      });
    }
    if (comicNextBtn) {
      comicNextBtn.addEventListener('click', function () {
        if (comicPageIdx < 3) {
          comicPageIdx += 1;
          try { audio.sfx('cmd'); } catch (_) {}
          renderComicPage();
        }
      });
    }
    if (replayInt) {
      replayInt.addEventListener('click', function () {
        launchUplinkHijack(null);
      });
    }

    ['replayChoiceBtn', 'replayPartBtn', 'hubBtn'].forEach(function (btnId) {
      const btn = doc.getElementById(btnId);
      if (!btn) return;
      btn.addEventListener('click', function (ev) {
        if (hijackBypass) return;
        let seen = false;
        try { seen = (win.localStorage && win.localStorage.getItem(STINGER_SEEN_KEY) === '1'); } catch (_) {}
        if (!seen) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          launchUplinkHijack(function () {
            hijackBypass = true;
            btn.click();
            hijackBypass = false;
          });
        }
      }, true);
    });

    const restored = restoreLiveSnapshot();
    if (restored) {
      pauseMatch('Match restored right where you left off. Tap below to resume.');
      setTimeout(syncViewportOnly, 80);
      setTimeout(syncViewportOnly, 260);
      setTimeout(syncViewportOnly, 650);
    } else {
      let briefAudioEngaged = false;
      const engageBriefingAudio = function () {
        if (started) {
          doc.removeEventListener('click', engageBriefingAudio, true);
          doc.removeEventListener('touchend', engageBriefingAudio, true);
          doc.removeEventListener('keydown', engageBriefingAudio, true);
          return;
        }
        try {
          audio.unlock();
          audio.setMode('briefing');
          if (!briefAudioEngaged) {
            briefAudioEngaged = true;
            audio.sfx('cmd');
          }
        } catch (_) {}
        const hint = doc.getElementById('briefAudioHint');
        if (hint) hint.classList.add('hidden');
      };
      doc.addEventListener('click', engageBriefingAudio, true);
      doc.addEventListener('touchend', engageBriefingAudio, true);
      doc.addEventListener('keydown', engageBriefingAudio, true);
    }

    win.addEventListener('resize', syncViewportOnly, { passive: true });
    win.addEventListener('orientationchange', function () {
      setTimeout(syncViewportOnly, 80);
      setTimeout(syncViewportOnly, 260);
      setTimeout(syncViewportOnly, 650);
    }, { passive: true });
    if (win.visualViewport) {
      win.visualViewport.addEventListener('resize', syncViewportOnly, { passive: true });
    }
    if (typeof ResizeObserver !== 'undefined') {
      const playCol = doc.querySelector('.playCol');
      if (playCol) {
        try {
          const ro = new ResizeObserver(function () { syncViewportOnly(); });
          ro.observe(playCol);
        } catch (_) {}
      }
    }
    win.addEventListener('pagehide', saveLiveSnapshot);
    win.addEventListener('beforeunload', saveLiveSnapshot);
    const resumeBtn = doc.getElementById('resumeBtn');
    if (resumeBtn) resumeBtn.addEventListener('click', resumeMatch);
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) {
        saveLiveSnapshot();
        pauseMatch('Paused automatically while you switched tabs. Tap below to resume.');
      }
    });
    doc.addEventListener('pointerup', function () { saveLiveSnapshot(); }, { passive: true });
    ['replayPartBtn', 'retryDefeatBtn', 'stingerReplayPart'].forEach(function (id) {
      const b = doc.getElementById(id);
      if (b) b.addEventListener('click', clearLiveSnapshot, true);
    });
    setInterval(saveLiveSnapshot, 1000);
  }
  // END_FINALE_AND_PERSIST_V3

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
