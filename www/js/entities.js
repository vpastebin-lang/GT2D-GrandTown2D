// GT2D V3 — Entidades com Frota Persistente, Massa Física e NPCs com Rotinas Dia/Noite
window.GT2D_ENTITIES = (function () {
  const CFG = window.GT2D_CONFIG;

  function createPlayerState() {
    return {
      x: 520, y: CFG.GROUND_Y - 20, vx: 0, vy: 0, facing: 1,
      onGround: true, inWater: false, crouching: false, running: false,
      animTimer: 0, invulnTimer: 0, knockbackTimer: 0, interiorBuildingId: null,
      hp: 100, maxHp: 100, energy: 100, cash: 1500, bank: 2000,
      transactions: [{ text: 'Saldo inicial da conta', val: '+R$ 2.000', time: '09:00' }],
      wanted: 0, wantedTimer: 0,
      charId: 'lucas', unlockedChars: ['lucas'],
      outfitId: 'casual_red', unlockedOutfits: ['casual_red'],
      hairId: 'dark', unlockedHairs: ['dark'],
      inventory: { agua: 2, lanche: 1, vara_pesca: 1 },
      fleet: [{ uid: 'fleet_starter_popular', typeId: 'popular', fuel: 100, hp: 100, maxHp: 100, location: 'world', garagePropId: null, x: 680, y: CFG.GROUND_Y - 16, facing: 1 }],
      ownedProperties: [], rentedProperties: [], propertyDecor: {},
      completedMissions: [], activeMissionId: 'm1', missionProgress: { m1: 0 },
      completedRaces: [], bestRaceTimes: {},
      activeJob: null, activeRace: null, collectibles: [], fishCaught: 0, lastRentDay: 0, inVehicle: null
    };
  }

  function getVehicleMass(spec) {
    if (spec.cat === 'heavy') return 3.6;
    if (spec.cat === 'serv') return 1.8;
    if (spec.cat === 'boat') return 2.0;
    if (spec.cat === 'car') return 1.4;
    if (spec.cat === 'moto') return 0.7;
    return 0.45;
  }

  function spawnInitialVehicles(scene, restoredFleetInWorld = []) {
    const vehicles = [];
    const usedUids = new Set();

    restoredFleetInWorld.forEach((fv) => {
      if (usedUids.has(fv.uid)) return;
      usedUids.add(fv.uid);
      const spec = CFG.VEHICLES[fv.typeId] || CFG.VEHICLES.popular;
      const safeX = typeof fv.x === 'number' ? fv.x : window.GT2D_WORLD.findSafeVehicleSpawnX(scene, 680, spec.w, spec.cat === 'boat');
      const inst = createVehicleInstance(scene, fv.typeId, safeX, false, spec.id === 'viatura', fv.uid, true);
      inst.fuel = typeof fv.fuel === 'number' ? fv.fuel : 100;
      inst.hp = typeof fv.hp === 'number' ? fv.hp : spec.hp;
      inst.facing = fv.facing || 1;
      inst.sprite.setFlipX(inst.facing < 0);
      vehicles.push(inst);
    });

    const presets = [
      { id: 'taxi', x: 1320, ai: true }, { id: 'moto_comum', x: 1850, ai: false }, { id: 'seda', x: 2450, ai: true },
      { id: 'bicicleta', x: 4100, ai: false }, { id: 'suv', x: 4950, ai: true }, { id: 'scooter', x: 5850, ai: false },
      { id: 'caminhao', x: 7950, ai: true }, { id: 'van', x: 8880, ai: false }, { id: 'onibus', x: 9900, ai: true },
      { id: 'moto_entreg', x: 11650, ai: false }, { id: 'antigo', x: 12550, ai: true }, { id: 'pickup', x: 15300, ai: false },
      { id: 'ambulancia', x: 16500, ai: true }, { id: 'esportivo', x: 22100, ai: false }, { id: 'luxo', x: 23350, ai: true },
      { id: 'supercar', x: 24350, ai: false }, { id: 'viatura', x: 2050, ai: false, isPolice: true },
      { id: 'barco_pesca', x: 3600, ai: false }, { id: 'lancha', x: 10800, ai: false },
      { id: 'barco_pesca', x: 18000, ai: false }, { id: 'lancha', x: 21600, ai: false }
    ];
    presets.forEach((p, idx) => {
      const uid = `env_v_${idx}`;
      if (!usedUids.has(uid)) vehicles.push(createVehicleInstance(scene, p.id, p.x, p.ai, !!p.isPolice, uid, false));
    });
    return vehicles;
  }

  function createVehicleInstance(scene, typeId, x, isAI = false, isPolice = false, uid = null, isPlayerOwned = false) {
    const spec = CFG.VEHICLES[typeId] || CFG.VEHICLES.popular;
    const isBoat = spec.cat === 'boat';
    const y = isBoat ? CFG.WATER_Y - spec.h / 2 + 4 : CFG.GROUND_Y - spec.h / 2;
    const sprite = scene.add.image(x, y, `veh_${spec.id}`).setDepth(14);
    const aiSpeed = 85 + Math.random() * 42;
    const dir = Math.random() > 0.5 ? 1 : -1;
    return {
      uid: uid || `veh_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
      typeId: spec.id, spec, mass: getVehicleMass(spec), sprite, x, y,
      vx: isAI ? dir * aiSpeed : 0, targetAISpeed: aiSpeed, facing: dir,
      hp: spec.hp, maxHp: spec.hp, fuel: 100, isAI, isPolice: isPolice || spec.id === 'viatura',
      isPlayerOwned, driver: isAI ? 'ai' : null, policeState: 'patrol', collisionCooldown: 0, smokeTimer: 0
    };
  }

  function spawnNPCs(scene) {
    const names = ['Carlos','Ana','Pedro','Juliana','Marcos','Beatriz','Rafael','Camila','Tiago','Larissa','Diego','Fernanda','Gustavo','Patrícia','Renato','Helena','Lucas','Mariana','Bruno','Tatiana','Eduardo','Aline'];
    const dialogues = [
      'Grand Town ficou incrível! Agora dá até para entrar nas lojas e decorar a casa.',
      'Você já participou de uma corrida oficial no menu de Missões?',
      'Comprei uma garagem na Ilha Residencial para guardar meu GT Coupé.',
      'Os barcos ficam nos canais entre as ilhas — desça pela doca ou pule na água!',
      'Se precisar de dinheiro, o trabalho de Caminhoneiro paga muito bem.',
      'À noite os faróis e os postes acendem pela cidade inteira.',
      'Cuidado ao correr nas faixas de pedestres, a polícia patrulha todas as ilhas.',
      'Existem 14 estrelas douradas escondidas pelas 7 ilhas.'
    ];
    const skins = ['#ffdbac','#f1c27d','#e0ac69','#8d5524'];
    const shirts = ['#3b82f6','#22c55e','#f59e0b','#ec4899','#a855f7','#06b6d4','#e11d48','#14b8a6'];
    const pants = ['#0f172a','#1e293b','#334155','#1d4ed8'];
    const hairs = ['#111827','#78350f','#facc15','#dc2626','#cbd5e1','#38bdf8'];

    for (let v = 0; v < 8; v++) {
      window.GT2D_PIXELART.buildCharacterTextures(scene, `npc_${v}`, {
        skin: skins[v % skins.length], hair: hairs[v % hairs.length], shirt: shirts[v % shirts.length], pants: pants[v % pants.length]
      });
    }

    const npcs = [];
    CFG.ISLANDS.forEach((isl, iIdx) => {
      for (let n = 0; n < 7; n++) {
        const variant = (iIdx * 2 + n) % 8;
        const x = isl.x1 + 180 + n * ((isl.x2 - isl.x1 - 360) / 7);
        const sprite = scene.add.image(x, CFG.GROUND_Y - 20, `npc_${variant}_idle`).setDepth(12);
        npcs.push({
          id: `npc_${iIdx}_${n}`, name: names[(iIdx * 5 + n) % names.length], dialogue: dialogues[(iIdx + n) % dialogues.length],
          island: isl, variant, sprite, x, y: CFG.GROUND_Y - 20,
          vx: (Math.random() > 0.5 ? 1 : -1) * (28 + Math.random() * 26), vy: 0,
          facing: 1, state: 'walk', stateTimer: 2 + Math.random() * 4, animTimer: Math.random(), hitCooldown: 0, nightOwl: n % 3 === 0
        });
      }
    });
    return npcs;
  }

  return { createPlayerState, spawnInitialVehicles, createVehicleInstance, spawnNPCs };
})();
