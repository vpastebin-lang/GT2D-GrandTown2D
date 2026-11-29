// GT2D — Construtor do Mundo Aberto (7 Ilhas, Pontes, 14+ Tipos de Lojas, Props e Colecionáveis)
window.GT2D_WORLD = (function () {
  function generateBuildings() {
    const list = [
      // === 1. ILHA CENTRAL (0 - 3400) ===
      { id: 'mercado_c',    name: 'Mercado Central',       type: 'mercado',       island: 'central', x: 340,   w: 150, h: 130, color: '#e2e8f0', accent: '#22c55e', robbable: true,  loot: 900 },
      { id: 'cafe_c',       name: 'Cafeteria Grand',       type: 'cafeteria',     island: 'central', x: 640,   w: 130, h: 120, color: '#d97706', accent: '#fef08a', robbable: false, loot: 0 },
      { id: 'roupas_c',     name: 'Moda Urbana',           type: 'roupas',        island: 'central', x: 880,   w: 145, h: 145, color: '#ec4899', accent: '#f472b6', robbable: true,  loot: 1100 },
      { id: 'banco_c',      name: 'Banco Central GT',      type: 'banco',         island: 'central', x: 1120,  w: 190, h: 210, color: '#334155', accent: '#eab308', robbable: true,  loot: 4500 },
      { id: 'eletr_c',      name: 'TechZone Eletrônicos',  type: 'eletronicos',   island: 'central', x: 1420,  w: 155, h: 165, color: '#1e293b', accent: '#38bdf8', robbable: true,  loot: 2200 },
      { id: 'rest_c',       name: 'Restaurante Avenida',   type: 'restaurante',   island: 'central', x: 1700,  w: 150, h: 140, color: '#b91c1c', accent: '#fbbf24', robbable: false, loot: 0 },
      { id: 'delegacia_c',  name: 'Delegacia Central',     type: 'delegacia',     island: 'central', x: 1970,  w: 170, h: 175, color: '#1e3a8a', accent: '#60a5fa', robbable: false, loot: 0 },
      { id: 'conc_c',       name: 'Concessionária GT',     type: 'concessionaria',island: 'central', x: 2250,  w: 195, h: 145, color: '#0f172a', accent: '#f97316', robbable: false, loot: 0 },
      { id: 'posto_c',      name: 'Posto Express 24h',     type: 'posto',         island: 'central', x: 2560,  w: 140, h: 105, color: '#dc2626', accent: '#facc15', robbable: false, loot: 0 },
      { id: 'prop_apt_c',   name: 'Apartamento Central',   type: 'propriedade',   island: 'central', x: 2850,  w: 155, h: 220, color: '#64748b', accent: '#38bdf8', propId: 'apt_central' },
      { id: 'conv_c',       name: 'Conveniência Ponte',    type: 'conveniencia',  island: 'central', x: 3140,  w: 125, h: 110, color: '#0284c7', accent: '#4ade80', robbable: true,  loot: 650 },

      // === 2. ILHA RESIDENCIAL (3800 - 7000) ===
      { id: 'super_r',      name: 'Supermercado Bairro',   type: 'supermercado',  island: 'residencial', x: 4200, w: 185, h: 135, color: '#f8fafc', accent: '#16a34a', robbable: true, loot: 1500 },
      { id: 'farm_r',       name: 'Farmácia Vida+',        type: 'farmacia',      island: 'residencial', x: 4540, w: 135, h: 125, color: '#f1f5f9', accent: '#ef4444', robbable: false, loot: 0 },
      { id: 'lanch_r',      name: 'Lanchonete do Parque',  type: 'lanchonete',    island: 'residencial', x: 4840, w: 130, h: 110, color: '#f59e0b', accent: '#dc2626', robbable: false, loot: 0 },
      { id: 'prop_casa_r',  name: 'Casa Residencial',      type: 'propriedade',   island: 'residencial', x: 5200, w: 150, h: 125, color: '#fed7aa', accent: '#ea580c', propId: 'casa_res' },
      { id: 'cond_r1',      name: 'Condomínio Horizonte',  type: 'decor',         island: 'residencial', x: 5620, w: 170, h: 195, color: '#cbd5e1', accent: '#0ea5e9' },
      { id: 'roupas_r',     name: 'Boutique Residencial',  type: 'roupas',        island: 'residencial', x: 6040, w: 140, h: 130, color: '#a855f7', accent: '#f472b6', robbable: true, loot: 1000 },
      { id: 'penhor_r',     name: 'Casa de Penhores Ouro', type: 'penhores',      island: 'residencial', x: 6480, w: 140, h: 125, color: '#78350f', accent: '#facc15', robbable: true, loot: 1900 },

      // === 3. ILHA INDUSTRIAL (7400 - 10600) ===
      { id: 'fab_i1',       name: 'Fábrica MetalGT',       type: 'decor',         island: 'industrial', x: 7820, w: 220, h: 185, color: '#52525b', accent: '#f97316' },
      { id: 'oficina_i',    name: 'Oficina TurboFix',      type: 'oficina',       island: 'industrial', x: 8400, w: 175, h: 135, color: '#3f3f46', accent: '#eab308', robbable: false, loot: 0 },
      { id: 'posto_i',      name: 'Posto Diesel Pesado',   type: 'posto',         island: 'industrial', x: 8740, w: 145, h: 105, color: '#991b1b', accent: '#fbbf24' },
      { id: 'prop_loft_i',  name: 'Loft Industrial',       type: 'propriedade',   island: 'industrial', x: 9100, w: 165, h: 160, color: '#475569', accent: '#38bdf8', propId: 'loft_ind' },
      { id: 'conc_i',       name: 'Pátio Pesados & Vans',  type: 'concessionaria',island: 'industrial', x: 9540, w: 195, h: 140, color: '#27272a', accent: '#22c55e' },
      { id: 'dep_i',        name: 'Depósito Logístico',    type: 'mercado',       island: 'industrial', x: 10120,w: 190, h: 150, color: '#64748b', accent: '#f59e0b', robbable: true, loot: 1400 },

      // === 4. ILHA TROPICAL (11000 - 14200) ===
      { id: 'quiosque_t',   name: 'Quiosque Coqueiro',     type: 'lanchonete',    island: 'tropical', x: 11480, w: 120, h: 95,  color: '#fde047', accent: '#06b6d4' },
      { id: 'hotel_t',      name: 'Hotel Paradiso',        type: 'restaurante',   island: 'tropical', x: 12200, w: 200, h: 215, color: '#fef9c3', accent: '#0ea5e9' },
      { id: 'prop_chale_t', name: 'Chalé Beira-Mar',       type: 'propriedade',   island: 'tropical', x: 12800, w: 145, h: 120, color: '#fed7aa', accent: '#10b981', propId: 'chale_trop' },
      { id: 'roupas_t',     name: 'Moda Praia & Surf',     type: 'roupas',        island: 'tropical', x: 13260, w: 135, h: 115, color: '#06b6d4', accent: '#facc15' },
      { id: 'cafe_t',       name: 'Café Brisa do Mar',     type: 'cafeteria',     island: 'tropical', x: 13680, w: 125, h: 105, color: '#fb923c', accent: '#fef08a' },

      // === 5. ILHA RURAL (14600 - 17800) ===
      { id: 'merc_ru',      name: 'Armazém do Campo',      type: 'mercado',       island: 'rural', x: 15080, w: 145, h: 120, color: '#a16207', accent: '#84cc16', robbable: true, loot: 800 },
      { id: 'posto_ru',     name: 'Posto da Estrada',      type: 'posto',         island: 'rural', x: 15620, w: 135, h: 100, color: '#b45309', accent: '#facc15' },
      { id: 'prop_sit_ru',  name: 'Fazenda Esperança',     type: 'propriedade',   island: 'rural', x: 16200, w: 175, h: 135, color: '#dc2626', accent: '#f8fafc', propId: 'sitio_rural' },
      { id: 'oficina_ru',   name: 'Oficina Agrícola',      type: 'oficina',       island: 'rural', x: 16820, w: 155, h: 125, color: '#78350f', accent: '#f59e0b' },
      { id: 'rest_ru',      name: 'Restaurante Caipira',   type: 'restaurante',   island: 'rural', x: 17320, w: 145, h: 115, color: '#9a3412', accent: '#fde047' },

      // === 6. ILHA PORTUÁRIA (18200 - 21400) ===
      { id: 'armazem_p1',   name: 'Terminal Contêineres',  type: 'decor',         island: 'portuaria', x: 18680, w: 220, h: 175, color: '#1e40af', accent: '#f97316' },
      { id: 'conc_p',       name: 'Náutica & Barcos GT',   type: 'concessionaria',island: 'portuaria', x: 19200, w: 185, h: 140, color: '#0369a1', accent: '#38bdf8' },
      { id: 'prop_doca_p',  name: 'Doca Privativa',        type: 'propriedade',   island: 'portuaria', x: 19800, w: 155, h: 135, color: '#334155', accent: '#06b6d4', propId: 'casa_porto' },
      { id: 'conv_p',       name: 'Conveniência do Porto', type: 'conveniencia',  island: 'portuaria', x: 20360, w: 135, h: 115, color: '#475569', accent: '#facc15', robbable: true, loot: 950 },
      { id: 'penhor_p',     name: 'Penhores Marítimos',    type: 'penhores',      island: 'portuaria', x: 20880, w: 145, h: 130, color: '#1e293b', accent: '#fbbf24', robbable: true, loot: 2100 },

      // === 7. ILHA DE LUXO (21800 - 25200) ===
      { id: 'joia_l',       name: 'Joalheria Diamante',    type: 'joalheria',     island: 'luxo', x: 22280, w: 165, h: 165, color: '#0f172a', accent: '#38bdf8', robbable: true, loot: 6000 },
      { id: 'banco_l',      name: 'Private Bank Lux',      type: 'banco',         island: 'luxo', x: 22680, w: 185, h: 215, color: '#1e293b', accent: '#facc15', robbable: true, loot: 7500 },
      { id: 'conc_l',       name: 'Supercars Exclusive',   type: 'concessionaria',island: 'luxo', x: 23100, w: 200, h: 155, color: '#111827', accent: '#eab308' },
      { id: 'rest_l',       name: 'Bistrô Imperial',       type: 'restaurante',   island: 'luxo', x: 23500, w: 160, h: 150, color: '#312e81', accent: '#facc15' },
      { id: 'prop_mans_l',  name: 'Mansão Grand Town',     type: 'propriedade',   island: 'luxo', x: 23900, w: 220, h: 190, color: '#f8fafc', accent: '#eab308', propId: 'mansao_luxo' },
      { id: 'roupas_l',     name: 'Grife Royal VIP',       type: 'roupas',        island: 'luxo', x: 24480, w: 155, h: 155, color: '#1e1b4b', accent: '#c084fc' }
    ];
    return list;
  }

  // Retorna em qual ilha (ou ponte/água) a coordenada X está
  function getIslandAt(x) {
    const islands = window.GT2D_CONFIG.ISLANDS;
    for (let i = 0; i < islands.length; i++) {
      if (x >= islands[i].x1 && x <= islands[i].x2) return islands[i];
    }
    return null;
  }

  function isOverWater(x) {
    return getIslandAt(x) === null;
  }

  // Gera lista de 14 colecionáveis espalhados pelas 7 ilhas
  function generateCollectibles() {
    const coords = [
      480, 1820, 4420, 6180, 8120, 9880, 11850, 13450,
      15380, 17050, 18980, 20650, 22480, 24250
    ];
    return coords.map((x, idx) => ({ id: `star_${idx}`, x, y: window.GT2D_CONFIG.GROUND_Y - 58 }));
  }

  // Caixas eletrônicos (ATMs)
  function generateATMs() {
    return [1020, 2980, 4460, 8620, 12050, 15200, 19450, 22540];
  }


  function generateObstacles() {
    const gy = window.GT2D_CONFIG.GROUND_Y;
    const placements = [
      { x: 510, tex: 'obs_barrier', w: 34, h: 22 }, { x: 1580, tex: 'obs_wall', w: 46, h: 28 }, { x: 2700, tex: 'obs_barrier', w: 34, h: 22 },
      { x: 4700, tex: 'obs_wall', w: 46, h: 28 }, { x: 5420, tex: 'obs_wall', w: 46, h: 28 }, { x: 6260, tex: 'obs_crate', w: 30, h: 26 },
      { x: 8140, tex: 'obs_crate', w: 30, h: 26 }, { x: 8930, tex: 'obs_barrier', w: 34, h: 22 }, { x: 9820, tex: 'obs_container', w: 92, h: 44 },
      { x: 11880, tex: 'obs_crate', w: 30, h: 26 }, { x: 13040, tex: 'obs_wall', w: 46, h: 28 },
      { x: 15360, tex: 'obs_crate', w: 30, h: 26 }, { x: 16560, tex: 'obs_wall', w: 46, h: 28 },
      { x: 18940, tex: 'obs_container', w: 92, h: 44 }, { x: 20120, tex: 'obs_crate', w: 30, h: 26 }, { x: 20640, tex: 'obs_container', w: 92, h: 44 },
      { x: 22900, tex: 'obs_wall', w: 46, h: 28 }, { x: 24220, tex: 'obs_wall', w: 46, h: 28 }
    ];
    return placements.map((p, i) => ({ id: `obs_${i}`, x: p.x, y: gy - p.h / 2, w: p.w, h: p.h, tex: p.tex }));
  }

  function findSafeVehicleSpawnX(scene, preferredX, width, isBoat) {
    const CFG = window.GT2D_CONFIG;
    if (isBoat) {
      let bestDock = CFG.BOAT_DOCKS[0], bestD = Infinity;
      CFG.BOAT_DOCKS.forEach((d) => { const dist = Math.abs(d.x - preferredX); if (dist < bestD) { bestD = dist; bestDock = d; } });
      for (let step = 0; step < 6; step++) {
        const cand = bestDock.x + (step % 2 === 0 ? 1 : -1) * Math.ceil(step / 2) * 55;
        const clash = scene.vehicles.some((v) => v.spec.cat === 'boat' && Math.abs(v.x - cand) < (v.spec.w + width) * 0.55);
        if (!clash) return cand;
      }
      return bestDock.x;
    }
    let baseX = preferredX;
    if (isOverWater(baseX)) {
      const nearestIsl = CFG.ISLANDS.reduce((a, b) => Math.abs((a.x1 + a.x2) / 2 - baseX) < Math.abs((b.x1 + b.x2) / 2 - baseX) ? a : b);
      baseX = Math.max(nearestIsl.x1 + 140, Math.min(nearestIsl.x2 - 140, baseX));
    }
    const offsets = [90, -90, 175, -175, 260, -260, 340, -340];
    for (let i = 0; i < offsets.length; i++) {
      const cand = Math.max(90, Math.min(CFG.WORLD_WIDTH - 90, baseX + offsets[i]));
      if (isOverWater(cand)) continue;
      const clashVeh = scene.vehicles.some((v) => v.spec.cat !== 'boat' && Math.abs(v.x - cand) < (v.spec.w + width) * 0.62);
      const clashPlayer = Math.abs(scene.player.x - cand) < (width * 0.5 + 24);
      if (!clashVeh && !clashPlayer) return cand;
    }
    return Math.max(120, Math.min(CFG.WORLD_WIDTH - 120, baseX + 120));
  }

  return {
    generateBuildings,
    generateCollectibles,
    generateATMs,
    generateObstacles,
    findSafeVehicleSpawnX,
    getIslandAt,
    isOverWater
  };
})();
