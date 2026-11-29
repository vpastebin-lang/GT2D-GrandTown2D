// GT2D V3 — Motor Principal Phaser 3
(function () {
  const CFG = window.GT2D_CONFIG;

  class MainScene extends Phaser.Scene {
    constructor() {
      super({ key: 'MainScene' });
      this.gameMinutes = 9 * 60; this.totalDaysElapsed = 0; this.weather = 'sun'; this.weatherTimer = 95; this.thunderTimer = 14;
      this.wavePhase = 0; this.trafficLightState = 'green'; this.trafficLightTimer = 8;
      this.touch = { left: false, right: false, run: false, jump: false, crouch: false, gas: false, brake: false };
      this.autosaveTimer = 0; this.particles = []; this.sirenBlink = 0;
      this.interior = { active: false, building: null, objects: [], spots: [], solids: [] };
      this.lastIslandId = null;
    }

    create() {
      window.GT2D_PIXELART.buildWorldProps(this);
      window.GT2D_PIXELART.buildV3ExtraSprites(this);
      window.GT2D_PIXELART.buildAllVehicles(this);

      this.player = window.GT2D_ENTITIES.createPlayerState();
      let restoredInteriorId = null;
      if (window.GT2D_LOAD_SAVED) {
        const saved = window.GT2D_SAVE.load();
        if (saved) {
          Object.assign(this.player, saved);
          this.player.inVehicle = null;
          if (typeof saved.gameMinutes === 'number') this.gameMinutes = saved.gameMinutes;
          if (saved.weather) this.weather = saved.weather;
          restoredInteriorId = saved.interiorBuildingId || null;
          if (this.player.wanted > 0) window.GT2D_AUDIO.setPoliceSiren(true);
        }
      }
      this.rebuildPlayerSprites();

      this.skyRect = this.add.rectangle(0, 0, 2600, 1500, 0x38bdf8).setOrigin(0).setScrollFactor(0).setDepth(0);
      this.sunMoon = this.add.circle(160, 90, 24, 0xfef08a).setScrollFactor(0).setDepth(1);
      this.sunHalo = this.add.circle(160, 90, 46, 0xfef08a, 0.2).setScrollFactor(0).setDepth(1);
      this.parallaxBack = this.add.graphics().setScrollFactor(0.08).setDepth(2);
      this.parallaxCity = this.add.graphics().setScrollFactor(0.22).setDepth(3);
      this.drawParallaxBackdrop();

      this.clouds = [];
      for (let i = 0; i < 14; i++) this.clouds.push(this.add.image(i * 210, 42 + (i % 3) * 34, 'prop_cloud').setScrollFactor(0.14 + (i % 2) * 0.08).setDepth(2).setAlpha(0.8));

      this.worldGraphics = this.add.graphics().setDepth(4);
      this.drawStaticWorld();
      this.shadowGraphics = this.add.graphics().setDepth(10);
      this.waterGraphics = this.add.graphics().setDepth(18);

      this.buildings = window.GT2D_WORLD.generateBuildings();
      this.buildings.forEach((b) => {
        const key = window.GT2D_PIXELART.buildBuildingTexture(this, b);
        this.add.image(b.x, CFG.GROUND_Y - b.h / 2, key).setDepth(6);
        this.add.text(b.x, CFG.GROUND_Y - b.h - 14, b.name, { fontSize: '10px', fontFamily: 'monospace', color: '#fef08a', backgroundColor: 'rgba(15,23,42,0.82)', padding: { x: 4, y: 2 } }).setOrigin(0.5).setDepth(7);
      });

      this.treePositions = []; this.lampPositions = []; this.trafficLights = [];
      this.spawnSceneryProps();
      this.obstacles = window.GT2D_WORLD.generateObstacles().map((o) => ({ ...o, spr: this.add.image(o.x, o.y, o.tex).setDepth(11) }));
      this.atms = window.GT2D_WORLD.generateATMs();
      this.atms.forEach((ax) => this.add.image(ax, CFG.GROUND_Y - 21, 'prop_atm').setDepth(8));
      this.collectibles = window.GT2D_WORLD.generateCollectibles().map((c) => {
        const collected = this.player.collectibles.includes(c.id);
        return { ...c, spr: this.add.image(c.x, c.y, 'prop_star').setDepth(11).setVisible(!collected), collected };
      });
      this.beacon = this.add.rectangle(0, CFG.GROUND_Y - 95, 14, 190, 0xfacc15, 0.38).setDepth(9).setVisible(false);

      this.playerSprite = this.add.image(this.player.x, this.player.y, 'player_idle').setDepth(15);
      const fleetInWorld = (this.player.fleet || []).filter((f) => f.location === 'world');
      this.vehicles = window.GT2D_ENTITIES.spawnInitialVehicles(this, fleetInWorld);
      this.npcs = window.GT2D_ENTITIES.spawnNPCs(this);

      this.nightOverlay = this.add.rectangle(0, 0, 2600, 1500, 0x090d16, 0).setOrigin(0).setScrollFactor(0).setDepth(21);
      this.fogOverlay = this.add.rectangle(0, 0, 2600, 1500, 0xcbd5e1, 0).setOrigin(0).setScrollFactor(0).setDepth(21);
      this.flashOverlay = this.add.rectangle(0, 0, 2600, 1500, 0xffffff, 0).setOrigin(0).setScrollFactor(0).setDepth(25);
      this.lightGraphics = this.add.graphics().setDepth(22);
      this.rainDrops = [];
      for (let i = 0; i < 75; i++) this.rainDrops.push(this.add.image(Math.random() * 1400, Math.random() * 700, 'fx_rain').setScrollFactor(0).setDepth(24).setVisible(false));

      this.cameras.main.setBounds(0, 0, CFG.WORLD_WIDTH, 620);
      this.cameras.main.startFollow(this.playerSprite, true, 0.14, 0.14);
      this.cameras.main.setFollowOffset(0, 48);

      this.keys = this.input.keyboard.addKeys({ left: 'A', right: 'D', up: 'W', down: 'S', aleft: 'LEFT', aright: 'RIGHT', aup: 'UP', adown: 'DOWN', space: 'SPACE', shift: 'SHIFT', interact: 'E', vehicle: 'F', horn: 'H', map: 'M' });
      this.bindMobileButtons();
      window.GT2D_UI.bindScene(this);

      this.input.keyboard.on('keydown-E', () => this.handleInteract());
      this.input.keyboard.on('keydown-F', () => this.handleVehicleToggle());
      this.input.keyboard.on('keydown-H', () => this.handleHorn());
      this.input.keyboard.on('keydown-M', () => window.GT2D_UI.openMenu('map'));

      if (restoredInteriorId) {
        const b = this.buildings.find((x) => x.id === restoredInteriorId);
        if (b) window.GT2D_INTERIORS.enter(this, b);
      }
      window.GT2D_UI.toast('GT2D V3 carregado! Entre nos prédios com [E] para explorar os interiores!', 'good');
    }

    drawParallaxBackdrop() {
      const mb = this.parallaxBack; mb.clear(); mb.fillStyle(0x1e3a5f, 0.45);
      for (let x = -200; x < 3400; x += 260) { const h = 120 + ((x * 37) % 90); mb.fillTriangle(x, CFG.GROUND_Y, x + 130, CFG.GROUND_Y - h, x + 260, CFG.GROUND_Y); }
      const sc = this.parallaxCity; sc.clear(); sc.fillStyle(0x0f172a, 0.42);
      for (let x = -100; x < 6400; x += 72) { sc.fillRect(x, CFG.GROUND_Y - (65 + ((x * 29) % 130)), 44 + ((x * 13) % 34), 65 + ((x * 29) % 130)); }
    }

    rebuildPlayerSprites() {
      const p = this.player, ch = CFG.CHARACTERS.find((x) => x.id === p.charId) || CFG.CHARACTERS[0], out = CFG.OUTFITS.find((x) => x.id === p.outfitId) || CFG.OUTFITS[0], hr = CFG.HAIRS.find((x) => x.id === p.hairId) || CFG.HAIRS[0];
      window.GT2D_PIXELART.buildCharacterTextures(this, 'player', { skin: ch.skin, hair: hr.color, shirt: out.shirt, pants: out.pants });
      const av = document.getElementById('hud-avatar');
      if (av) av.style.background = `linear-gradient(180deg, ${hr.color} 25%, ${ch.skin} 25% 55%, ${out.shirt} 55%)`;
    }

    drawStaticWorld() {
      const g = this.worldGraphics; g.clear(); const gy = CFG.GROUND_Y;
      CFG.ISLANDS.forEach((isl, idx) => {
        const w = isl.x2 - isl.x1;
        g.fillStyle(Phaser.Display.Color.HexStringToColor(isl.grass).color, 1); g.fillRect(isl.x1, gy - 16, w, 16);
        if (isl.theme === 'tropical') { g.fillStyle(0xfef08a, 0.9); g.fillRect(isl.x1, gy - 10, w, 10); }
        g.fillStyle(0xcbd5e1, 1); g.fillRect(isl.x1, gy - 7, w, 7);
        g.fillStyle(0x64748b, 1); g.fillRect(isl.x1, gy, w, 3);
        g.fillStyle(0x991b1b, 0.8); g.fillRect(isl.x1, gy + 3, w, 4);
        g.fillStyle(Phaser.Display.Color.HexStringToColor(isl.ground).color, 1); g.fillRect(isl.x1, gy + 7, w, 40);
        g.fillStyle(0x000000, 0.12); g.fillRect(isl.x1, gy + 7, w, 4); g.fillRect(isl.x1, gy + 41, w, 6);
        g.fillStyle(0xfef08a, 0.9); for (let rx = isl.x1 + 20; rx < isl.x2 - 40; rx += 70) g.fillRect(rx, gy + 25, 34, 4);
        g.fillStyle(0xf8fafc, 0.72); for (let cx = isl.x1 + 360; cx < isl.x2 - 360; cx += 780) for (let s = 0; s < 5; s++) g.fillRect(cx, gy + 10 + s * 7, 26, 4);
        g.fillStyle(0x1e293b, 1); g.fillRect(isl.x1, gy + 47, w, 150);
        g.fillStyle(0x334155, 1); g.fillRect(isl.x1, gy + 47, 16, 150); g.fillRect(isl.x2 - 16, gy + 47, 16, 150);

        if (idx < CFG.ISLANDS.length - 1) {
          const next = CFG.ISLANDS[idx + 1], bx1 = isl.x2, bw = next.x1 - isl.x2;
          g.fillStyle(0x334155, 1); g.fillRect(bx1 + 60, gy + 10, 20, 160); g.fillRect(bx1 + bw - 80, gy + 10, 20, 160);
          g.fillStyle(0x78350f, 1); g.fillRect(bx1, gy + 24, 42, 8); g.fillRect(bx1 + bw - 42, gy + 24, 42, 8);
          g.lineStyle(5, 0xeab308, 1); g.strokeRect(bx1, gy - 34, bw, 34);
          g.fillStyle(0x475569, 1); g.fillRect(bx1, gy, bw, 16);
          g.fillStyle(0xfef08a, 1); for (let px = bx1 + 16; px < bx1 + bw - 20; px += 48) g.fillRect(px, gy + 6, 22, 3);
        }
      });
    }

    spawnSceneryProps() {
      CFG.ISLANDS.forEach((isl) => {
        const treeKey = isl.theme === 'tropical' ? 'prop_tree_palm' : (isl.theme === 'rural' ? 'prop_tree_pine' : 'prop_tree_urban');
        for (let x = isl.x1 + 140; x < isl.x2 - 140; x += 260) {
          this.add.image(x, CFG.GROUND_Y - 38, treeKey).setDepth(5); this.treePositions.push(x);
          if (isl.theme === 'tropical' && x % 520 === 0) this.add.image(x + 95, CFG.GROUND_Y - 27, 'prop_umbrella').setDepth(5);
          if (isl.theme === 'port' && x % 780 === 0) this.add.image(x + 60, CFG.GROUND_Y - 85, 'prop_crane').setDepth(5);
          if ((isl.theme === 'suburb' || isl.theme === 'luxury' || isl.theme === 'rural') && x % 520 === 0) this.add.image(x - 40, CFG.GROUND_Y - 10, 'prop_bush').setDepth(5);
          if (x % 520 === 0) { this.add.image(x + 70, CFG.GROUND_Y - 45, 'prop_lamp').setDepth(5); this.lampPositions.push(x + 70); }
          if (x % 780 === 0) {
            this.add.image(x + 120, CFG.GROUND_Y - 11, 'prop_bench').setDepth(5);
            this.add.image(x + 165, CFG.GROUND_Y - 26, 'prop_sign').setDepth(5);
            this.trafficLights.push({ x: x - 60, sprite: this.add.image(x - 60, CFG.GROUND_Y - 42, 'prop_traffic_green').setDepth(5) });
          }
        }
      });
    }

    spawnParticle(x, y, tex, vx, vy, life = 0.45, scale = 1) {
      if (this.particles.length > 65) return;
      this.particles.push({ spr: this.add.image(x, y, tex).setDepth(19).setScale(scale), x, y, vx, vy, life, maxLife: life });
    }
    spawnSparks(x, y, count = 7) { for (let i = 0; i < count; i++) this.spawnParticle(x, y, 'fx_spark', (Math.random() - 0.5) * 210, -60 - Math.random() * 140, 0.35, 1.1); }
    spawnSplash(x, y, count = 6) { for (let i = 0; i < count; i++) this.spawnParticle(x, y, 'fx_splash', (Math.random() - 0.5) * 110, -50 - Math.random() * 90, 0.38, 1.0); }

    bindMobileButtons() {
      const bindHold = (id, prop) => {
        const btn = document.getElementById(id); if (!btn) return;
        const on = (e) => { e.preventDefault(); window.GT2D_AUDIO.init(); this.touch[prop] = true; btn.classList.add('pressed'); };
        const off = (e) => { e.preventDefault(); this.touch[prop] = false; btn.classList.remove('pressed'); };
        btn.addEventListener('touchstart', on, { passive: false }); btn.addEventListener('touchend', off, { passive: false });
        btn.addEventListener('touchcancel', off, { passive: false }); btn.addEventListener('mousedown', on);
        btn.addEventListener('mouseup', off); btn.addEventListener('mouseleave', off);
      };
      bindHold('btn-left', 'left'); bindHold('btn-right', 'right'); bindHold('btn-run', 'run');
      bindHold('btn-jump', 'jump'); bindHold('btn-crouch', 'crouch'); bindHold('btn-gas', 'gas'); bindHold('btn-brake', 'brake');
      const tap = (id, fn) => { const b = document.getElementById(id); if (b) b.addEventListener('click', (e) => { e.preventDefault(); window.GT2D_AUDIO.init(); fn(); }); };
      tap('btn-interact', () => this.handleInteract()); tap('btn-vehicle', () => this.handleVehicleToggle());
      tap('btn-exit-veh', () => this.handleVehicleToggle()); tap('btn-horn', () => this.handleHorn());
    }

    getFormattedTime() {
      const total = Math.floor(this.gameMinutes) % 1440;
      return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
    }
    cycleWeather() { const l = ['sun','cloudy','rain','storm','fog']; this.weather = l[(l.indexOf(this.weather) + 1) % l.length]; }
    findNearestVehicle(maxD = 115) { let b = null, d = maxD; this.vehicles.forEach((v) => { const x = Math.hypot(v.x - this.player.x, v.y - this.player.y); if (x < d) { d = x; b = v; } }); return b; }
    findNearestBuilding(maxD = 85) { let b = null, d = maxD; this.buildings.forEach((x) => { if (x.type === 'decor') return; const k = Math.abs(x.x - this.player.x); if (k < d) { d = k; b = x; } }); return b; }
    findNearestNPC(maxD = 65) { let b = null, d = maxD; this.npcs.forEach((n) => { const k = Math.abs(n.x - this.player.x); if (k < d) { d = k; b = n; } }); return b; }

    handleInteract() {
      if (window.GT2D_UI.isModalOpen()) return;
      if (this.interior.active) { const spot = window.GT2D_INTERIORS.getNearestSpot(this, 78); if (spot) { window.GT2D_AUDIO.playClick(); spot.action(); } return; }
      if (window.GT2D_SYSTEMS.tryJobInteract(this)) return;
      if (this.player.inVehicle) return;
      const b = this.findNearestBuilding(85); if (b) { window.GT2D_INTERIORS.enter(this, b); return; }
      if (this.atms.find((ax) => Math.abs(ax - this.player.x) < 55) !== undefined) { window.GT2D_AUDIO.playClick(); window.GT2D_UI.openATM(this); return; }
      const isl = window.GT2D_WORLD.getIslandAt(this.player.x);
      if ((!isl || isl.id === 'tropical' || isl.id === 'portuaria') && (Math.abs(this.player.x - 13550) < 420 || !isl)) { window.GT2D_SYSTEMS.doFishing(this); return; }
      const npc = this.findNearestNPC(65); if (npc) { window.GT2D_AUDIO.playClick(); window.GT2D_UI.toast(`💬 ${npc.name}: "${npc.dialogue}"`, 'info'); }
    }

    handleVehicleToggle() {
      if (window.GT2D_UI.isModalOpen() || this.interior.active) return;
      if (this.player.inVehicle) this.exitVehicle();
      else {
        const v = this.findNearestVehicle(125);
        if (v) {
          v.isAI = false; v.driver = 'player'; this.player.inVehicle = v; this.player.inWater = false; this.playerSprite.setVisible(false);
          window.GT2D_AUDIO.playClick(); window.GT2D_UI.toast(`Dirigindo: ${v.spec.name}`, 'good');
          window.GT2D_SYSTEMS.recordMissionEvent(this, 'enter_vehicle', v.typeId);
          if (v.spec.cat === 'boat') window.GT2D_SYSTEMS.recordMissionEvent(this, 'drive_boat', v.typeId);
        } else window.GT2D_UI.toast('Nenhum veículo por perto. Use o menu 🚗!', 'info');
      }
    }

    exitVehicle() {
      const v = this.player.inVehicle; if (!v) return;
      v.driver = null; this.player.inVehicle = null; this.player.x = v.x;
      if (v.spec.cat === 'boat') { this.player.inWater = true; this.player.y = CFG.WATER_Y - 6; this.spawnSplash(this.player.x, CFG.WATER_Y, 6); }
      else { this.player.inWater = false; this.player.y = CFG.GROUND_Y - 20; }
      this.player.vx = 0; this.player.vy = 0; this.playerSprite.setVisible(true);
      window.GT2D_AUDIO.updateEngine(false, 0, 'car'); window.GT2D_AUDIO.playClick();
    }

    handleHorn() { if (this.player.inVehicle) window.GT2D_AUDIO.playHorn(); }

    getWaterChannelBounds(x) {
      for (let i = 0; i < CFG.ISLANDS.length - 1; i++) {
        const x1 = CFG.ISLANDS[i].x2, x2 = CFG.ISLANDS[i + 1].x1;
        if (x >= x1 - 45 && x <= x2 + 45) return { minX: x1 + 44, maxX: x2 - 44 };
      }
      return null;
    }

    update(time, delta) {
      const dt = Math.min(0.05, delta / 1000);
      if (window.GT2D_UI.isModalOpen()) { window.GT2D_AUDIO.updateEngine(false, 0, 'car'); return; }
      if (this.interior.active) { this.updateInteriorPlayer(dt); window.GT2D_UI.updateHUD(this); return; }

      this.updateEnvironment(dt); this.updateTrafficLights(dt); this.updatePlayer(dt); this.updateVehicles(dt);
      this.resolveVehicleCollisions(dt); this.updateNPCs(dt); this.updateParticles(dt);
      this.renderDynamicShadowsAndLights(); this.updateCollectiblesAndBeacon();
      window.GT2D_SYSTEMS.updateRace(this, dt); window.GT2D_SYSTEMS.checkDailyRent(this); window.GT2D_UI.updateHUD(this);

      const curIsl = window.GT2D_WORLD.getIslandAt(this.player.x);
      if (curIsl && curIsl.id !== this.lastIslandId) { this.lastIslandId = curIsl.id; window.GT2D_SYSTEMS.recordMissionEvent(this, 'visit_island', curIsl.id); }

      this.autosaveTimer += dt;
      if (this.autosaveTimer >= 15) { this.autosaveTimer = 0; window.GT2D_SAVE.save(this, true); }
    }

    updateInteriorPlayer(dt) {
      const p = this.player, st = this.interior;
      const left = this.keys.left.isDown || this.keys.aleft.isDown || this.touch.left;
      const right = this.keys.right.isDown || this.keys.aright.isDown || this.touch.right;
      const jump = this.keys.up.isDown || this.keys.aup.isDown || this.keys.space.isDown || this.touch.jump;
      const crouch = this.keys.down.isDown || this.keys.adown.isDown || this.touch.crouch;
      const run = this.keys.shift.isDown || this.touch.run;
      const speed = crouch ? 80 : (run ? 210 : 145);
      if (left) { p.vx = -speed; p.facing = -1; } else if (right) { p.vx = speed; p.facing = 1; } else p.vx = 0;
      if (jump && p.onGround) { p.vy = -340; p.onGround = false; window.GT2D_AUDIO.playJump(); }
      const prevBottom = p.y + 20;
      p.vy += CFG.GRAVITY * dt; p.x = Phaser.Math.Clamp(p.x + p.vx * dt, st.minX, st.maxX); p.y += p.vy * dt; p.onGround = false;
      st.solids.forEach((ob) => {
        const halfW = ob.w / 2 + 10, top = ob.y - ob.h / 2;
        if (Math.abs(p.x - ob.x) < halfW && p.vy >= 0 && prevBottom <= top + 12 && (p.y + 20) >= top) { p.y = top - 20; p.vy = 0; p.onGround = true; }
      });
      const floorY = window.GT2D_INTERIORS.FLOOR_Y - 20;
      if (p.y >= floorY) { p.y = floorY; p.vy = 0; p.onGround = true; }
      if (Math.abs(p.vx) > 5 && p.onGround) window.GT2D_AUDIO.playStep(run);
      let pose = !p.onGround ? 'jump' : (crouch ? 'crouch' : (Math.abs(p.vx) > 5 ? (p.animTimer += dt * (run ? 11 : 7), Math.floor(p.animTimer) % 2 === 0 ? 'walk1' : 'walk2') : 'idle'));
      this.playerSprite.setTexture(`player_${pose}`).setPosition(p.x, p.y).setFlipX(p.facing < 0);
      const spot = window.GT2D_INTERIORS.getNearestSpot(this, 78);
      window.GT2D_UI.setContextPrompt(spot ? spot.label : null);
    }

    updateTrafficLights(dt) {
      this.trafficLightTimer -= dt;
      if (this.trafficLightTimer <= 0) {
        if (this.trafficLightState === 'green') { this.trafficLightState = 'yellow'; this.trafficLightTimer = 2.2; }
        else if (this.trafficLightState === 'yellow') { this.trafficLightState = 'red'; this.trafficLightTimer = 5.5; }
        else { this.trafficLightState = 'green'; this.trafficLightTimer = 8.5; }
        this.trafficLights.forEach((tl) => tl.sprite.setTexture(`prop_traffic_${this.trafficLightState}`));
      }
    }

    updateEnvironment(dt) {
      const prevMin = this.gameMinutes; this.gameMinutes = (this.gameMinutes + dt * 2.5) % 1440;
      if (this.gameMinutes < prevMin) this.totalDaysElapsed += 1;
      const hour = this.gameMinutes / 60;
      let nightAlpha = 0, skyColor = 0x38bdf8;
      if (hour < 5.5 || hour >= 20.5) { nightAlpha = 0.60; skyColor = 0x090f1d; }
      else if (hour < 8) { nightAlpha = ((8 - hour) / 2.5) * 0.52; skyColor = 0xfb923c; }
      else if (hour >= 17.5 && hour < 20.5) { nightAlpha = ((hour - 17.5) / 3) * 0.60; skyColor = 0xea580c; }
      if (this.weather === 'rain' || this.weather === 'storm') { skyColor = 0x334155; nightAlpha = Math.max(nightAlpha, 0.30); }
      this.currentNightAlpha = nightAlpha; this.skyRect.setFillStyle(skyColor); this.nightOverlay.setAlpha(nightAlpha);
      this.fogOverlay.setAlpha(this.weather === 'fog' ? 0.32 : 0);
      if (this.flashOverlay.alpha > 0) this.flashOverlay.setAlpha(Math.max(0, this.flashOverlay.alpha - dt * 3));
      if (this.weather === 'storm') { this.thunderTimer -= dt; if (this.thunderTimer <= 0) { this.thunderTimer = 9 + Math.random() * 12; this.flashOverlay.setAlpha(0.55); window.GT2D_AUDIO.playThunder(); } }

      const isDay = hour >= 6 && hour < 19;
      this.sunMoon.setFillStyle(isDay ? 0xfef08a : 0xe2e8f0).setPosition(110 + ((hour / 24) * 760), 120 - Math.sin((hour / 24) * Math.PI) * 55);
      this.sunHalo.setFillStyle(isDay ? 0xfef08a : 0x94a3b8, isDay ? 0.22 : 0.14).setPosition(this.sunMoon.x, this.sunMoon.y);
      this.clouds.forEach((c) => { c.x -= dt * 10; if (c.x < -120) c.x = 2800; });

      this.weatherTimer -= dt; if (this.weatherTimer <= 0) { this.weatherTimer = 75 + Math.random() * 60; this.cycleWeather(); }
      const raining = this.weather === 'rain' || this.weather === 'storm';
      this.rainDrops.forEach((d) => { d.setVisible(raining); if (raining) { d.y += dt * (this.weather === 'storm' ? 700 : 490); d.x -= dt * 115; if (d.y > 680) { d.y = -10; d.x = Math.random() * 1400; } } });

      this.wavePhase += dt * 3; this.sirenBlink += dt * 10;
      const wg = this.waterGraphics; wg.clear(); const camX = this.cameras.main.scrollX;
      for (let i = 0; i < CFG.ISLANDS.length - 1; i++) {
        const x1 = CFG.ISLANDS[i].x2, w = CFG.ISLANDS[i + 1].x1 - x1;
        if (Math.abs((x1 + w / 2) - (camX + 450)) > 1200) continue;
        wg.fillStyle(0x0369a1, 0.88); wg.fillRect(x1, CFG.WATER_Y, w, 170);
        wg.fillStyle(0x0c4a6e, 0.55); wg.fillRect(x1, CFG.WATER_Y + 26, w, 144);
        wg.fillStyle(isDay ? 0xfef08a : 0xe2e8f0, 0.22); wg.fillRect(x1 + w * 0.35, CFG.WATER_Y + 4, w * 0.3, 18);
        wg.fillStyle(0x7dd3fc, 0.78); for (let wx = x1; wx < x1 + w; wx += 22) wg.fillRect(wx, CFG.WATER_Y + Math.sin(this.wavePhase + wx * 0.05) * 3, 14, 3);
      }
    }

    renderDynamicShadowsAndLights() {
      const sg = this.shadowGraphics, lg = this.lightGraphics; sg.clear(); lg.clear();
      const camX = this.cameras.main.scrollX, viewMin = camX - 240, viewMax = camX + this.cameras.main.width + 240;
      const hour = this.gameMinutes / 60, isDay = hour >= 6 && hour <= 19;
      const sunShift = isDay ? ((hour - 12.5) / 6.5) : 0, shadowAlpha = isDay ? (0.34 - Math.min(0.14, Math.abs(sunShift) * 0.08)) : 0.22, gy = CFG.GROUND_Y;

      this.buildings.forEach((b) => {
        if (b.x + b.w < viewMin || b.x - b.w > viewMax) return;
        const left = b.x - b.w / 2, right = b.x + b.w / 2, skew = sunShift * Math.min(58, b.h * 0.28), depth = 16 + Math.abs(sunShift) * 14;
        sg.fillStyle(0x020617, shadowAlpha * 0.78); sg.beginPath(); sg.moveTo(left, gy); sg.lineTo(right, gy); sg.lineTo(right + skew, gy + depth); sg.lineTo(left + skew, gy + depth); sg.closePath(); sg.fillPath();
      });
      sg.fillStyle(0x020617, shadowAlpha * 0.85);
      this.treePositions.forEach((tx) => { if (tx >= viewMin && tx <= viewMax) sg.fillEllipse(tx + sunShift * 18, gy + 4, 42, 11); });
      this.lampPositions.forEach((lx) => { if (lx >= viewMin && lx <= viewMax) sg.fillEllipse(lx + sunShift * 16, gy + 3, 24, 7); });
      this.vehicles.forEach((v) => { if (v.x >= viewMin && v.x <= viewMax && v.spec.cat !== 'boat') { sg.fillStyle(0x020617, 0.45); sg.fillEllipse(v.x, gy + 3, v.spec.w * 0.92, 10); } });
      this.npcs.forEach((n) => { if (n.x >= viewMin && n.x <= viewMax && n.sprite.visible) { sg.fillStyle(0x020617, 0.38); sg.fillEllipse(n.x + sunShift * 6, gy + 2, 18, 6); } });
      const p = this.player;
      if (!p.inVehicle && !p.inWater) { const sc = Math.max(0.35, 1 - Math.max(0, (gy - 20) - p.y) / 160); sg.fillStyle(0x020617, 0.44 * sc); sg.fillEllipse(p.x + sunShift * 7, gy + 2, 20 * sc, 6 * sc); }

      const lightsOn = this.currentNightAlpha > 0.20 || ['rain','storm','fog'].includes(this.weather);
      if (lightsOn) {
        this.lampPositions.forEach((lx) => { if (lx >= viewMin && lx <= viewMax) { lg.fillStyle(0xfef08a, 0.14); lg.fillTriangle(lx + 8, gy - 76, lx - 36, gy + 24, lx + 52, gy + 24); lg.fillStyle(0xfef08a, 0.24); lg.fillCircle(lx + 8, gy - 76, 8); } });
        this.vehicles.forEach((v) => {
          if (v.x < viewMin || v.x > viewMax || v.spec.cat === 'bike') return;
          const fx = v.x + v.facing * (v.spec.w / 2 - 2), bl = v.spec.cat === 'heavy' ? 145 : 115;
          lg.fillStyle(0xfef9c3, 0.20); lg.fillTriangle(fx, v.y + 2, fx + v.facing * bl, v.y - 18, fx + v.facing * bl, v.y + 22);
          lg.fillStyle(0xef4444, 0.35); lg.fillCircle(v.x - v.facing * (v.spec.w / 2 - 2), v.y + 2, 5);
        });
      }
      const redPhase = Math.floor(this.sirenBlink) % 2 === 0;
      this.vehicles.forEach((v) => {
        if (v.x >= viewMin && v.x <= viewMax && ((v.isPolice && (p.wanted > 0 || lightsOn)) || v.typeId === 'ambulancia')) {
          lg.fillStyle(redPhase ? 0xef4444 : 0x3b82f6, 0.34); lg.fillCircle(v.x, v.y - v.spec.h / 2 - 2, 24);
        }
      });
    }

    updatePlayer(dt) {
      const p = this.player;
      if (p.invulnTimer > 0) p.invulnTimer -= dt;
      if (p.knockbackTimer > 0) p.knockbackTimer -= dt;
      const left = this.keys.left.isDown || this.keys.aleft.isDown || this.touch.left;
      const right = this.keys.right.isDown || this.keys.aright.isDown || this.touch.right;
      const jump = this.keys.up.isDown || this.keys.aup.isDown || this.keys.space.isDown || this.touch.jump;
      const crouch = this.keys.down.isDown || this.keys.adown.isDown || this.touch.crouch;
      const run = this.keys.shift.isDown || this.touch.run;

      if (p.wanted > 0) { p.wantedTimer -= dt; if (p.wantedTimer <= 0) { p.wanted = 0; window.GT2D_AUDIO.setPoliceSiren(false); window.GT2D_UI.toast('Você despistou a polícia! Ficha limpa.', 'good'); } }

      if (p.inVehicle) {
        const v = p.inVehicle, brake = this.touch.brake || crouch, isBoat = v.spec.cat === 'boat';
        if (v.fuel > 0 || v.spec.cat === 'bike') {
          let dir = right ? 1 : (left ? -1 : (this.touch.gas ? v.facing : 0));
          if (dir !== 0) { v.facing = dir; v.vx += dir * v.spec.accel * dt; if (v.spec.cat !== 'bike') v.fuel = Math.max(0, v.fuel - dt * 0.55); }
          else v.vx *= Math.pow(0.28, dt);
        } else v.vx *= Math.pow(0.2, dt);
        if (brake) v.vx *= Math.pow(0.03, dt);
        v.vx = Phaser.Math.Clamp(v.vx, -v.spec.maxSpeed, v.spec.maxSpeed);
        let nextX = Phaser.Math.Clamp(v.x + v.vx * dt, 48, CFG.WORLD_WIDTH - 48);
        if (isBoat) {
          const ch = this.getWaterChannelBounds(v.x);
          if (ch) { if (nextX < ch.minX) { nextX = ch.minX; v.vx = Math.max(0, -v.vx * 0.25); } if (nextX > ch.maxX) { nextX = ch.maxX; v.vx = Math.min(0, -v.vx * 0.25); } }
          v.x = nextX; v.y = CFG.WATER_Y - v.spec.h / 2 + Math.sin(this.wavePhase * 1.3) * 3;
          if (Math.abs(v.vx) > 60 && Math.random() < 0.25) this.spawnSplash(v.x - v.facing * (v.spec.w / 2), CFG.WATER_Y, 1);
        } else { v.x = nextX; v.y = CFG.GROUND_Y - v.spec.h / 2; }
        p.x = v.x; p.y = v.y; this.playerSprite.setPosition(v.x, v.y); v.sprite.setPosition(v.x, v.y).setFlipX(v.facing < 0);
        window.GT2D_AUDIO.updateEngine(true, v.vx / v.spec.maxSpeed, v.spec.sound || 'car');
        const jt = window.GT2D_SYSTEMS.getCurrentJobTask(p);
        window.GT2D_UI.setContextPrompt(jt && jt.kind === 'veh_interact' && Math.abs(p.x - jt.x) < 105 ? `💼 [E] ${jt.label}` : null);
        return;
      }

      const prevX = p.x, prevBottom = p.y + 20, speedMult = p.charId === 'maya' ? 1.1 : 1.0;
      const isRunning = run && p.energy > 4 && (left || right) && !crouch && !p.inWater;
      const baseSpeed = p.inWater ? 118 : (crouch ? 85 : (isRunning ? 260 : 160));
      p.crouching = crouch && p.onGround && !p.inWater; p.running = isRunning;
      if (p.knockbackTimer <= 0) { if (left) { p.vx = -baseSpeed * speedMult; p.facing = -1; } else if (right) { p.vx = baseSpeed * speedMult; p.facing = 1; } else p.vx = 0; }
      else p.vx *= Math.pow(0.25, dt);
      p.energy = isRunning ? Math.max(0, p.energy - dt * 13) : Math.min(100, p.energy + dt * 9);

      const overWater = window.GT2D_WORLD.isOverWater(p.x);
      if (overWater && crouch && !p.inWater && p.onGround) { p.inWater = true; p.onGround = false; p.y = CFG.WATER_Y - 4; this.spawnSplash(p.x, CFG.WATER_Y, 8); window.GT2D_AUDIO.playSplash(); }

      if (p.inWater) {
        p.x = Phaser.Math.Clamp(p.x + p.vx * dt, 30, CFG.WORLD_WIDTH - 30); p.y = CFG.WATER_Y - 6 + Math.sin(this.wavePhase * 1.6) * 2.5; p.vy = 0;
        if (!window.GT2D_WORLD.isOverWater(p.x) || jump) { p.inWater = false; p.y = CFG.GROUND_Y - 22; p.vy = jump ? -340 : 0; p.onGround = !jump; this.spawnSplash(p.x, CFG.WATER_Y, 6); if (jump) window.GT2D_AUDIO.playJump(); }
      } else {
        if (jump && p.onGround) { p.vy = -385; p.onGround = false; window.GT2D_AUDIO.playJump(); }
        p.vy += CFG.GRAVITY * dt; p.x = Phaser.Math.Clamp(p.x + p.vx * dt, 30, CFG.WORLD_WIDTH - 30); p.y += p.vy * dt; p.onGround = false;

        for (let i = 0; i < this.obstacles.length; i++) {
          const ob = this.obstacles[i]; if (Math.abs(p.x - ob.x) > 120) continue;
          const halfW = ob.w * 0.5 + 10, obTop = ob.y - ob.h * 0.5;
          if (Math.abs(p.x - ob.x) < halfW) {
            if (p.vy >= 0 && prevBottom <= obTop + 12 && (p.y + 20) >= obTop) { p.y = obTop - 20; p.vy = 0; p.onGround = true; }
            else if ((p.y + 18) > obTop + 8) { p.x = prevX < ob.x ? ob.x - halfW : ob.x + halfW; p.vx = 0; }
          }
        }
        if (p.vy >= 0) {
          for (let i = 0; i < this.vehicles.length; i++) {
            const v = this.vehicles[i]; if (v.spec.cat === 'boat') continue;
            const halfW = v.spec.w * 0.45, vehTop = v.y - v.spec.h / 2;
            if (Math.abs(p.x - v.x) < halfW && prevBottom <= vehTop + 12 && (p.y + 20) >= vehTop) { p.y = vehTop - 20; p.vy = 0; p.onGround = true; p.x = Phaser.Math.Clamp(p.x + v.vx * dt, 30, CFG.WORLD_WIDTH - 30); break; }
          }
        }
        if (p.y >= CFG.GROUND_Y - 20) { p.y = CFG.GROUND_Y - 20; p.vy = 0; p.onGround = true; }
      }

      if (Math.abs(p.vx) > 5 && p.onGround && !p.inWater) window.GT2D_AUDIO.playStep(isRunning);
      let pose = p.inWater ? 'swim' : (!p.onGround ? 'jump' : (p.crouching ? 'crouch' : (Math.abs(p.vx) > 5 ? (p.animTimer += dt * (isRunning ? 12 : 7), Math.floor(p.animTimer) % 2 === 0 ? 'walk1' : 'walk2') : 'idle')));
      this.playerSprite.setTexture(`player_${pose}`).setPosition(p.x, p.y).setFlipX(p.facing < 0).setAlpha(p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0 ? 0.45 : 1);

      const jt = window.GT2D_SYSTEMS.getCurrentJobTask(p), nb = this.findNearestBuilding(85), nv = this.findNearestVehicle(120), na = this.atms.find((ax) => Math.abs(ax - p.x) < 55), nn = this.findNearestNPC(60);
      if (jt && jt.kind !== 'fish' && Math.abs(p.x - jt.x) < 105) window.GT2D_UI.setContextPrompt(`💼 [E] ${jt.label}`);
      else if (nb) window.GT2D_UI.setContextPrompt(`🚪 [E] Entrar em ${nb.name}`);
      else if (na !== undefined) window.GT2D_UI.setContextPrompt('🏧 [E] Usar Caixa Eletrônico (ATM)');
      else if (nv) window.GT2D_UI.setContextPrompt(`🚗 [F] Entrar em ${nv.spec.name}`);
      else if (nn) window.GT2D_UI.setContextPrompt(`💬 [E] Falar com ${nn.name}`);
      else if (overWater && !p.inWater) window.GT2D_UI.setContextPrompt('🏊 [S/⬇] Descer para a água / Barcos');
      else window.GT2D_UI.setContextPrompt(null);
    }

    updateVehicles(dt) {
      const p = this.player, camCenter = this.cameras.main.scrollX + this.cameras.main.width / 2;
      this.vehicles.forEach((v) => {
        if (v.collisionCooldown > 0) v.collisionCooldown -= dt;
        if (v.hp < v.maxHp * 0.45 && Math.abs(v.x - camCenter) < 1100) {
          v.smokeTimer -= dt;
          if (v.smokeTimer <= 0) { v.smokeTimer = 0.22; this.spawnParticle(v.x + v.facing * (v.spec.w * 0.35), v.y - v.spec.h * 0.35, 'fx_smoke', (Math.random() - 0.5) * 20, -35, 0.75, 1.2); }
        }
        if (v === p.inVehicle) { v.sprite.setTint(v.hp < v.maxHp * 0.45 ? 0xffaaaa : 0xffffff); return; }
        if (Math.abs(v.x - camCenter) > 1900 && !(v.isPolice && p.wanted > 0)) return;
        if (v.isPolice && p.wanted > 0) {
          const dir = p.x > v.x ? 1 : -1; v.facing = dir;
          const speed = Math.abs(p.x - v.x) > 600 ? (250 + p.wanted * 42) : (210 + p.wanted * 38);
          v.vx += (dir * speed - v.vx) * Math.min(1, dt * 3.8);
          v.x = Phaser.Math.Clamp(v.x + v.vx * dt, 48, CFG.WORLD_WIDTH - 48);
          v.sprite.setPosition(v.x, v.y).setFlipX(v.facing < 0);
          if (Math.abs(v.x - p.x) < 54 && Math.abs(v.y - p.y) < 42 && (!p.inVehicle || Math.abs(p.inVehicle.vx) < 95)) window.GT2D_SYSTEMS.arrestPlayer(this);
          return;
        }
        if (v.isAI && v.spec.cat !== 'boat') {
          let mustStop = false; const dir = v.facing;
          if (this.trafficLightState === 'red') for (let i = 0; i < this.trafficLights.length; i++) { const d = (this.trafficLights[i].x - v.x) * dir; if (d > 35 && d < 110) { mustStop = true; break; } }
          if (!mustStop) for (let i = 0; i < this.vehicles.length; i++) { const o = this.vehicles[i]; if (o === v || o.spec.cat === 'boat') continue; const d = (o.x - v.x) * dir; if (d > 0 && d < (v.spec.w + o.spec.w) * 0.5 + 52) { mustStop = true; break; } }
          v.vx += ((mustStop ? 0 : dir * (v.targetAISpeed || 95)) - v.vx) * Math.min(1, dt * (mustStop ? 6 : 2.5));
          v.x += v.vx * dt;
          if (v.x < 140) { v.x = 140; v.facing = 1; v.vx = Math.abs(v.vx); }
          if (v.x > CFG.WORLD_WIDTH - 140) { v.x = CFG.WORLD_WIDTH - 140; v.facing = -1; v.vx = -Math.abs(v.vx); }
          v.sprite.setPosition(v.x, v.y).setFlipX(v.facing < 0);
        } else if (v.spec.cat !== 'boat') {
          v.vx *= Math.pow(0.08, dt); v.x = Phaser.Math.Clamp(v.x + v.vx * dt, 48, CFG.WORLD_WIDTH - 48); v.sprite.setPosition(v.x, v.y);
        } else { v.y = CFG.WATER_Y - v.spec.h / 2 + Math.sin(this.wavePhase * 1.2 + v.x * 0.02) * 2.5; v.sprite.setPosition(v.x, v.y); }
        v.sprite.setTint(v.hp < v.maxHp * 0.45 ? 0xff9999 : 0xffffff);
      });
    }

    resolveVehicleCollisions(dt) {
      const p = this.player, camCenter = this.cameras.main.scrollX + this.cameras.main.width / 2;
      for (let i = 0; i < this.vehicles.length; i++) {
        const a = this.vehicles[i]; if (Math.abs(a.x - camCenter) > 1500) continue;
        for (let j = i + 1; j < this.vehicles.length; j++) {
          const b = this.vehicles[j]; if ((a.spec.cat === 'boat') !== (b.spec.cat === 'boat')) continue;
          const minDist = (a.spec.w + b.spec.w) * 0.48, dx = b.x - a.x, absDx = Math.abs(dx);
          if (absDx < minDist) {
            const sign = dx >= 0 ? 1 : -1, overlap = minDist - absDx + 1.0, tm = a.mass + b.mass;
            a.x -= sign * overlap * (b.mass / tm); b.x += sign * overlap * (a.mass / tm);
            const relV = (a.vx - b.vx) * sign;
            if (relV > 12) {
              const imp = 1.35 * relV / (1 / a.mass + 1 / b.mass);
              a.vx -= (imp / a.mass) * sign; b.vx += (imp / b.mass) * sign;
              if (relV > 95 && a.collisionCooldown <= 0 && b.collisionCooldown <= 0) {
                const dmg = Math.min(28, Math.round((relV - 80) * 0.09));
                a.hp = Math.max(8, a.hp - dmg); b.hp = Math.max(8, b.hp - dmg); a.collisionCooldown = 0.45; b.collisionCooldown = 0.45;
                this.spawnSparks((a.x + b.x) / 2, Math.min(a.y, b.y), 8);
                if (a === p.inVehicle || b === p.inVehicle) { window.GT2D_AUDIO.playError(); this.cameras.main.shake(110, 0.004); }
              }
            }
            a.sprite.setPosition(a.x, a.y); b.sprite.setPosition(b.x, b.y);
          }
        }
      }
      if (!p.inVehicle && !p.inWater && p.invulnTimer <= 0) {
        for (let i = 0; i < this.vehicles.length; i++) {
          const v = this.vehicles[i]; if (v.spec.cat === 'boat' || Math.abs(v.vx) < 105) continue;
          if (Math.abs(p.x - v.x) < v.spec.w * 0.44 && (p.y + 18) > (v.y - v.spec.h / 2) + 8) {
            p.vx = (v.vx >= 0 ? 1 : -1) * 240; p.vy = -240; p.onGround = false; p.knockbackTimer = 0.4; p.invulnTimer = 1.2;
            const dmg = Math.min(25, Math.round(Math.abs(v.vx) * 0.07)); p.hp = Math.max(5, p.hp - dmg);
            this.spawnSparks(p.x, p.y, 5); window.GT2D_AUDIO.playError(); window.GT2D_UI.toast(`Atingido por ${v.spec.name}! (-${dmg} HP)`, 'bad'); break;
          }
        }
      }
    }

    updateNPCs(dt) {
      const p = this.player, camCenter = this.cameras.main.scrollX + this.cameras.main.width / 2, isNight = (this.gameMinutes / 60) < 6 || (this.gameMinutes / 60) >= 21;
      this.npcs.forEach((n) => {
        if (Math.abs(n.x - camCenter) > 1200) return;
        const out = !isNight || n.nightOwl; n.sprite.setVisible(out); if (!out) return;
        if (n.hitCooldown > 0) n.hitCooldown -= dt;
        if (p.inVehicle && n.hitCooldown <= 0 && Math.abs(p.inVehicle.vx) > 145) {
          const v = p.inVehicle;
          if (Math.abs(n.x - v.x) < v.spec.w * 0.45 && Math.abs(n.y - v.y) < 34) {
            n.hitCooldown = 2.0; n.vx = (v.vx >= 0 ? 1 : -1) * 190; n.vy = -190; n.state = 'flee'; n.stateTimer = 3.5;
            this.spawnSparks(n.x, n.y, 4); window.GT2D_AUDIO.playError();
            if (p.wanted === 0) { window.GT2D_SYSTEMS.addWanted(this, 1); window.GT2D_UI.toast('🚨 Testemunhas chamaram a polícia!', 'bad'); }
          }
        }
        if (n.y < CFG.GROUND_Y - 20 || n.vy < 0) { n.vy += CFG.GRAVITY * dt; n.y += n.vy * dt; if (n.y >= CFG.GROUND_Y - 20) { n.y = CFG.GROUND_Y - 20; n.vy = 0; } }
        n.stateTimer -= dt;
        if (n.stateTimer <= 0) { n.state = n.state === 'walk' ? 'idle' : 'walk'; n.stateTimer = 2 + Math.random() * 4; if (n.state === 'walk') n.vx = (Math.random() > 0.5 ? 1 : -1) * (30 + Math.random() * 25); }
        if (n.state === 'walk' || n.state === 'flee') {
          n.x += n.vx * dt; if (n.state === 'flee') n.vx *= Math.pow(0.45, dt);
          if (n.x < n.island.x1 + 80 || n.x > n.island.x2 - 80) n.vx = -n.vx;
          n.facing = n.vx >= 0 ? 1 : -1; n.animTimer += dt * (n.state === 'flee' ? 11 : 6);
          n.sprite.setTexture(`npc_${n.variant}_${Math.floor(n.animTimer) % 2 === 0 ? 'walk1' : 'walk2'}`).setPosition(n.x, n.y).setFlipX(n.facing < 0);
        } else n.sprite.setTexture(`npc_${n.variant}_idle`).setPosition(n.x, n.y);
      });
    }

    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i]; pt.life -= dt;
        if (pt.life <= 0) { pt.spr.destroy(); this.particles.splice(i, 1); continue; }
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 320 * dt; pt.spr.setPosition(pt.x, pt.y).setAlpha(pt.life / pt.maxLife);
      }
    }

    updateCollectiblesAndBeacon() {
      const p = this.player;
      this.collectibles.forEach((c) => {
        if (!c.collected && Math.abs(c.x - p.x) < 42) {
          c.collected = true; c.spr.setVisible(false); p.collectibles.push(c.id);
          window.GT2D_SYSTEMS.addCash(p, 500, `Estrela Colecionável (${p.collectibles.length}/14)`);
          window.GT2D_AUDIO.playCollect(); window.GT2D_SYSTEMS.recordMissionEvent(this, 'collect_stars', p.collectibles.length); window.GT2D_SAVE.save(this, true);
        }
      });
      const jt = window.GT2D_SYSTEMS.getCurrentJobTask(p), mi = window.GT2D_SYSTEMS.getActiveMissionStep(p);
      const tx = p.activeRace ? p.activeRace.checkpoints[p.activeRace.cpIdx] : (jt ? jt.x : (mi && mi.step ? mi.step.targetX : null));
      if (tx != null) this.beacon.setVisible(true).setPosition(tx, CFG.GROUND_Y - 95).setFillStyle(p.activeRace ? 0x38bdf8 : 0xfacc15, 0.4);
      else this.beacon.setVisible(false);
    }
  }

  function startPhaserGame(loadSaved) {
    window.GT2D_LOAD_SAVED = loadSaved; window.GT2D_AUDIO.init();
    document.getElementById('title-screen').classList.add('hidden'); document.getElementById('hud').classList.remove('hidden');
    new Phaser.Game({ type: Phaser.AUTO, parent: 'game-container', width: window.innerWidth, height: window.innerHeight, pixelArt: true, antialias: false, scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH }, scene: [MainScene] });
  }

  window.GT2D_BOOT_READY = function () {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
    document.getElementById('loading-screen').classList.add('hidden'); document.getElementById('title-screen').classList.remove('hidden');
    const btnCont = document.getElementById('btn-continue');
    if (window.GT2D_SAVE.hasSave()) btnCont.classList.remove('hidden');
    btnCont.onclick = () => startPhaserGame(true);
    document.getElementById('btn-new-game').onclick = () => { window.GT2D_SAVE.clear(); startPhaserGame(false); };
    document.getElementById('btn-title-credits').onclick = () => { window.GT2D_UI.openMenu('credits'); document.getElementById('modal-close').onclick = window.GT2D_UI.closeModal; };
  };
})();
