// GT2D V3 — Sistema de Interiores Exploráveis em Pixel Art no Canvas Phaser
window.GT2D_INTERIORS = (function () {
  const ROOM_X = 27200;
  const ROOM_W = 740;
  const ROOM_H = 290;
  const FLOOR_Y = 460;

  const THEMES = {
    banco:          { wall: 0x1e293b, floor: 0xcbd5e1, trim: 0xeab308, npcName: 'Gerente do Banco',  actionLabel: 'Usar Serviços Bancários' },
    mercado:        { wall: 0x334155, floor: 0xe2e8f0, trim: 0x22c55e, npcName: 'Caixa do Mercado',  actionLabel: 'Abrir Catálogo do Mercado' },
    supermercado:   { wall: 0x1e3a5f, floor: 0xf1f5f9, trim: 0x16a34a, npcName: 'Atendente',         actionLabel: 'Comprar Mantimentos' },
    conveniencia:   { wall: 0x1e293b, floor: 0xdbeafe, trim: 0x38bdf8, npcName: 'Balconista 24h',    actionLabel: 'Comprar Conveniências' },
    roupas:         { wall: 0x3b0764, floor: 0xf5d0fe, trim: 0xec4899, npcName: 'Estilista',         actionLabel: 'Trocar Roupas e Cabelo' },
    eletronicos:    { wall: 0x0f172a, floor: 0x334155, trim: 0x38bdf8, npcName: 'Especialista Tech', actionLabel: 'Ver Eletrônicos' },
    joalheria:      { wall: 0x18181b, floor: 0xfef3c7, trim: 0xfacc15, npcName: 'Joalheiro',         actionLabel: 'Ver Joias Exclusivas' },
    farmacia:       { wall: 0xecfeff, floor: 0xe2e8f0, trim: 0xef4444, npcName: 'Farmacêutico',      actionLabel: 'Itens de Recuperação' },
    restaurante:    { wall: 0x450a0a, floor: 0x92400e, trim: 0xfbbf24, npcName: 'Chef / Garçom',     actionLabel: 'Pedir Refeição' },
    lanchonete:     { wall: 0x7c2d12, floor: 0xfde68a, trim: 0xf97316, npcName: 'Chapeiro',          actionLabel: 'Pedir Lanche' },
    cafeteria:      { wall: 0x451a03, floor: 0xd6d3d1, trim: 0xf59e0b, npcName: 'Barista',           actionLabel: 'Pedir Café' },
    oficina:        { wall: 0x27272a, floor: 0x52525b, trim: 0xeab308, npcName: 'Mecânico Chefe',    actionLabel: 'Reparar / Abastecer' },
    posto:          { wall: 0x450a0a, floor: 0x64748b, trim: 0xfacc15, npcName: 'Frentista',         actionLabel: 'Combustível e Loja' },
    concessionaria: { wall: 0x0f172a, floor: 0x94a3b8, trim: 0xf97316, npcName: 'Vendedor de Autos', actionLabel: 'Catálogo de Veículos' },
    penhores:       { wall: 0x292524, floor: 0x78350f, trim: 0xfacc15, npcName: 'Avaliador',         actionLabel: 'Vender / Comprar Itens' },
    delegacia:      { wall: 0x172554, floor: 0x94a3b8, trim: 0x60a5fa, npcName: 'Delegado',          actionLabel: 'Quitar Multas / Ficha' },
    propriedade:    { wall: 0x1e293b, floor: 0x78350f, trim: 0x38bdf8, npcName: 'Painel da Casa',    actionLabel: 'Gerenciar Imóvel e Garagem' }
  };

  function enter(scene, building) {
    if (!building) return;
    const p = scene.player;
    const isProp = building.type === 'propriedade';
    const hasAccess = !isProp || p.ownedProperties.includes(building.propId) || p.rentedProperties.includes(building.propId);
    if (isProp && !hasAccess) { window.GT2D_UI.openBuildingInterior(scene, building); return; }
    if (p.inVehicle) scene.exitVehicle();

    scene.interior = {
      active: true, building, returnX: building.x, returnY: FLOOR_Y - 20,
      minX: ROOM_X + 26, maxX: ROOM_X + ROOM_W - 26, objects: [], spots: [], solids: []
    };
    buildRoomVisuals(scene, building);
    p.x = ROOM_X + 78; p.y = FLOOR_Y - 20; p.vx = 0; p.vy = 0; p.inWater = false; p.facing = 1;
    p.interiorBuildingId = building.id;
    scene.playerSprite.setPosition(p.x, p.y).setVisible(true);

    scene.cameras.main.setBounds(ROOM_X - 40, FLOOR_Y - ROOM_H - 60, ROOM_W + 80, ROOM_H + 140);
    scene.cameras.main.centerOn(ROOM_X + ROOM_W / 2, FLOOR_Y - 100);
    window.GT2D_AUDIO.playDoor();
    window.GT2D_SYSTEMS.recordMissionEvent(scene, 'enter_building', building.id);
    window.GT2D_UI.toast(`Entrou em ${building.name}. Caminhe e use [E] para interagir!`, 'info');
  }

  function clearVisuals(scene) {
    if (!scene.interior) return;
    scene.interior.objects.forEach((o) => { if (o && o.destroy) o.destroy(); });
    scene.interior.objects = []; scene.interior.spots = []; scene.interior.solids = [];
  }

  function refreshCurrentRoom(scene) {
    if (scene.interior && scene.interior.active) buildRoomVisuals(scene, scene.interior.building);
  }

  function buildRoomVisuals(scene, building) {
    clearVisuals(scene);
    const st = scene.interior;
    const t = THEMES[building.type] || THEMES.mercado;
    const g = scene.add.graphics().setDepth(5);
    st.objects.push(g);

    g.fillStyle(0x020617, 1); g.fillRect(ROOM_X - 180, FLOOR_Y - ROOM_H - 140, ROOM_W + 360, ROOM_H + 340);
    g.fillStyle(t.wall, 1); g.fillRect(ROOM_X, FLOOR_Y - ROOM_H, ROOM_W, ROOM_H);
    g.fillStyle(t.trim, 0.85); g.fillRect(ROOM_X, FLOOR_Y - ROOM_H, ROOM_W, 12);
    g.fillStyle(0x0f172a, 0.45); g.fillRect(ROOM_X, FLOOR_Y - 18, ROOM_W, 18);

    for (let wx = ROOM_X + 140; wx < ROOM_X + ROOM_W - 140; wx += 180) {
      g.fillStyle(0x0f172a, 1); g.fillRect(wx, FLOOR_Y - 210, 74, 58);
      g.fillStyle(0x38bdf8, 0.45); g.fillRect(wx + 4, FLOOR_Y - 206, 66, 50);
    }

    g.fillStyle(t.floor, 1); g.fillRect(ROOM_X, FLOOR_Y, ROOM_W, 42);
    g.fillStyle(0x000000, 0.14);
    for (let fx = ROOM_X; fx < ROOM_X + ROOM_W; fx += 46) g.fillRect(fx, FLOOR_Y, 2, 42);

    for (let lx = ROOM_X + 160; lx < ROOM_X + ROOM_W - 80; lx += 210) {
      g.fillStyle(0xfef08a, 0.9); g.fillRect(lx - 14, FLOOR_Y - ROOM_H + 12, 28, 6);
      g.fillStyle(0xfef9c3, 0.08); g.fillTriangle(lx, FLOOR_Y - ROOM_H + 18, lx - 95, FLOOR_Y + 12, lx + 95, FLOOR_Y + 12);
    }
    g.lineStyle(6, 0x334155, 1); g.strokeRect(ROOM_X, FLOOR_Y - ROOM_H, ROOM_W, ROOM_H + 42);

    st.objects.push(scene.add.text(ROOM_X + ROOM_W / 2, FLOOR_Y - ROOM_H + 28, `🏢 ${building.name.toUpperCase()}`, {
      fontSize: '13px', fontFamily: 'monospace', color: '#fef08a', backgroundColor: 'rgba(15,23,42,0.8)', padding: { x: 8, y: 4 }
    }).setOrigin(0.5).setDepth(9));

    const doorX = ROOM_X + 66;
    st.objects.push(scene.add.image(doorX, FLOOR_Y - 36, 'int_door').setDepth(7));
    st.objects.push(scene.add.text(doorX, FLOOR_Y - 82, 'SAÍDA', { fontSize: '9px', fontFamily: 'monospace', color: '#38bdf8' }).setOrigin(0.5).setDepth(9));
    st.spots.push({ x: doorX, label: '🚪 [E] Sair para a rua', action: () => exit(scene) });

    if (building.type === 'propriedade') {
      const propId = building.propId;
      const decors = scene.player.propertyDecor[propId] || [];
      const bedX = ROOM_X + 205;
      st.objects.push(scene.add.image(bedX, FLOOR_Y - 16, 'int_bed').setDepth(8));
      st.spots.push({ x: bedX, label: '🛏 [E] Descansar (100% HP/Energia e Salvar)', action: () => window.GT2D_UI.restAtHome() });

      const decorSlots = {
        sofa: { x: ROOM_X + 340, y: FLOOR_Y - 16, tex: 'int_sofa' },
        tv: { x: ROOM_X + 430, y: FLOOR_Y - 23, tex: 'int_tv' },
        pc: { x: ROOM_X + 520, y: FLOOR_Y - 22, tex: 'int_pc' },
        sinuca: { x: ROOM_X + 615, y: FLOOR_Y - 17, tex: 'int_pool' },
        planta: { x: ROOM_X + 128, y: FLOOR_Y - 10, tex: 'prop_bush' },
        cofre: { x: ROOM_X + 680, y: FLOOR_Y - 37, tex: 'int_vault' }
      };
      decors.forEach((did) => { const s = decorSlots[did]; if (s) st.objects.push(scene.add.image(s.x, s.y, s.tex).setDepth(8)); });

      const panelX = ROOM_X + 650;
      st.objects.push(scene.add.image(panelX, FLOOR_Y - 21, 'prop_atm').setDepth(8));
      st.spots.push({ x: panelX, label: '🏠 [E] Garagem Privativa & Decoração', action: () => window.GT2D_UI.openBuildingInterior(scene, building) });
      return;
    }

    if (['mercado', 'supermercado', 'conveniencia', 'farmacia', 'eletronicos'].includes(building.type)) {
      st.objects.push(scene.add.image(ROOM_X + 210, FLOOR_Y - 34, 'int_shelf').setDepth(7));
      st.objects.push(scene.add.image(ROOM_X + 310, FLOOR_Y - 34, 'int_shelf').setDepth(7));
    } else if (['restaurante', 'lanchonete', 'cafeteria'].includes(building.type)) {
      st.objects.push(scene.add.image(ROOM_X + 215, FLOOR_Y - 15, 'int_table').setDepth(8));
      st.objects.push(scene.add.image(ROOM_X + 320, FLOOR_Y - 15, 'int_table').setDepth(8));
      st.objects.push(scene.add.image(ROOM_X + 245, FLOOR_Y - 20, 'npc_2_idle').setDepth(7).setFlipX(true));
    } else if (building.type === 'concessionaria') {
      st.objects.push(scene.add.image(ROOM_X + 260, FLOOR_Y - 16, 'veh_esportivo').setDepth(8));
      st.solids.push({ x: ROOM_X + 260, y: FLOOR_Y - 16, w: 78, h: 28 });
    } else if (building.type === 'oficina') {
      st.objects.push(scene.add.image(ROOM_X + 250, FLOOR_Y - 18, 'veh_seda').setDepth(8));
      st.objects.push(scene.add.image(ROOM_X + 350, FLOOR_Y - 14, 'obs_crate').setDepth(8));
    } else if (building.type === 'banco') {
      st.objects.push(scene.add.image(ROOM_X + 210, FLOOR_Y - 21, 'prop_atm').setDepth(8));
      st.spots.push({ x: ROOM_X + 210, label: '🏧 [E] Caixa Eletrônico Interno', action: () => window.GT2D_UI.openATM(scene) });
    }

    const counterX = ROOM_X + 495;
    st.objects.push(scene.add.image(counterX, FLOOR_Y - 32, 'npc_0_idle').setDepth(7).setFlipX(true));
    st.objects.push(scene.add.image(counterX, FLOOR_Y - 18, 'int_counter').setDepth(8));
    st.objects.push(scene.add.text(counterX, FLOOR_Y - 62, t.npcName, { fontSize: '9px', fontFamily: 'monospace', color: '#e2e8f0', backgroundColor: 'rgba(15,23,42,0.75)', padding: { x: 4, y: 2 } }).setOrigin(0.5).setDepth(9));
    st.spots.push({ x: counterX - 45, label: `✋ [E] ${t.actionLabel}`, action: () => window.GT2D_UI.openBuildingInterior(scene, building) });

    if (building.robbable) {
      const vaultX = ROOM_X + 655;
      st.objects.push(scene.add.image(vaultX, FLOOR_Y - 37, 'int_vault').setDepth(7));
      st.spots.push({
        x: vaultX,
        label: `🚨 [E] Iniciar Assalto Fictício (R$ ${building.loot})`,
        action: () => { exit(scene); window.GT2D_SYSTEMS.triggerHeist(scene, building); }
      });
    }
  }

  function exit(scene) {
    if (!scene.interior || !scene.interior.active) return;
    const rx = scene.interior.returnX, ry = scene.interior.returnY;
    clearVisuals(scene);
    scene.interior.active = false; scene.interior.building = null;
    const p = scene.player;
    p.x = rx; p.y = ry; p.vx = 0; p.vy = 0; p.interiorBuildingId = null;
    scene.playerSprite.setPosition(p.x, p.y);
    scene.cameras.main.setBounds(0, 0, window.GT2D_CONFIG.WORLD_WIDTH, 620);
    scene.cameras.main.startFollow(scene.playerSprite, true, 0.14, 0.14);
    scene.cameras.main.setFollowOffset(0, 48);
    window.GT2D_AUDIO.playDoor();
  }

  function getNearestSpot(scene, maxDist = 72) {
    if (!scene.interior || !scene.interior.active) return null;
    let best = null, bestD = maxDist;
    scene.interior.spots.forEach((s) => { const d = Math.abs(s.x - scene.player.x); if (d < bestD) { bestD = d; best = s; } });
    return best;
  }

  return { enter, exit, refreshCurrentRoom, getNearestSpot, FLOOR_Y };
})();
