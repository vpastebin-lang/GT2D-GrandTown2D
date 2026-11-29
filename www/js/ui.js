// GT2D V3 — Interface Mobile Completa
window.GT2D_UI = (function () {
  const CFG = window.GT2D_CONFIG;
  let currentScene = null, modalOpen = false, invCat = 'all', missionTab = 'missions';
  let uiSettings = { volume: 0.7, controlScale: 1.0, controlOffsetY: 12 };
  const el = (id) => document.getElementById(id);

  function applyControlSettings() {
    const mc = el('mobile-controls');
    if (!mc) return;
    mc.style.bottom = `${uiSettings.controlOffsetY}px`;
    mc.style.transform = `scale(${uiSettings.controlScale})`;
  }

  function bindScene(scene) {
    currentScene = scene;
    uiSettings = window.GT2D_SAVE.loadSettings();
    window.GT2D_AUDIO.setVolume(uiSettings.volume);
    applyControlSettings();
    document.querySelectorAll('.hud-icon-btn').forEach((btn) => { btn.onclick = () => { window.GT2D_AUDIO.playClick(); openMenu(btn.dataset.menu); }; });
    const mm = el('minimap-canvas');
    if (mm) mm.onclick = () => { window.GT2D_AUDIO.playClick(); openMenu('map'); };
    el('modal-close').onclick = closeModal;
    el('modal-overlay').onclick = (e) => { if (e.target === el('modal-overlay')) closeModal(); };
    el('context-prompt').onclick = () => { if (currentScene) currentScene.handleInteract(); };
  }

  function toast(msg, type = 'info') {
    const c = el('toast-container'); if (!c) return;
    const div = document.createElement('div'); div.className = `toast ${type}`; div.textContent = msg;
    c.appendChild(div); setTimeout(() => div.remove(), 3500);
  }

  function openModal(title, html) { modalOpen = true; el('modal-title').textContent = title; el('modal-body').innerHTML = html; el('modal-overlay').classList.remove('hidden'); }
  function closeModal() { modalOpen = false; el('modal-overlay').classList.add('hidden'); }
  function isModalOpen() { return modalOpen; }

  function updateHUD(scene) {
    const p = scene.player;
    el('bar-hp').style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    el('txt-hp').textContent = Math.round(p.hp);
    el('bar-en').style.width = `${Math.max(0, p.energy)}%`;
    el('txt-en').textContent = Math.round(p.energy);
    el('txt-cash').textContent = `R$ ${p.cash.toLocaleString('pt-BR')}`;
    el('txt-bank').textContent = `🏦 R$ ${p.bank.toLocaleString('pt-BR')}`;

    const refX = scene.interior && scene.interior.active ? scene.interior.returnX : p.x;
    if (scene.interior && scene.interior.active) el('txt-island').textContent = `🏢 ${scene.interior.building.name}`;
    else { const isl = window.GT2D_WORLD.getIslandAt(p.x); el('txt-island').textContent = isl ? isl.name : '🌉 Ponte / Canal Marítimo'; }
    el('txt-time').textContent = scene.getFormattedTime();
    const wIcons = { sun: '☀ Sol', cloudy: '⛅ Nublado', rain: '🌧 Chuva', storm: '⛈ Tempestade', fog: '🌫 Neblina' };
    el('txt-weather').textContent = wIcons[scene.weather] || '☀ Sol';
    el('wanted-row').textContent = p.wanted > 0 ? '★'.repeat(p.wanted) + ' PROCURADO' : '';

    const banner = el('mission-banner');
    const jobTask = window.GT2D_SYSTEMS.getCurrentJobTask(p);
    const misInfo = window.GT2D_SYSTEMS.getActiveMissionStep(p);
    if (jobTask) {
      banner.classList.remove('hidden');
      const dist = Math.round(Math.abs(jobTask.x - refX) / 10);
      el('txt-mission-obj').textContent = `💼 ${p.activeJob.name}: ${jobTask.label} (${jobTask.x > refX ? '➡' : '⬅'} ${dist}m)`;
    } else if (misInfo && misInfo.step) {
      banner.classList.remove('hidden');
      const dist = Math.round(Math.abs(misInfo.step.targetX - refX) / 10);
      el('txt-mission-obj').textContent = `★ ${misInfo.mission.title}: ${misInfo.step.label} (${misInfo.step.targetX > refX ? '➡' : '⬅'} ${dist}m)`;
    } else banner.classList.add('hidden');

    const rBanner = el('race-banner');
    if (p.activeRace) {
      rBanner.classList.remove('hidden');
      const rem = Math.max(0, p.activeRace.timeLimit - p.activeRace.elapsed).toFixed(1);
      el('txt-race-info').textContent = `🏁 ${p.activeRace.name} • CP ${p.activeRace.cpIdx + 1}/${p.activeRace.checkpoints.length} • ⏱ ${rem}s`;
    } else rBanner.classList.add('hidden');

    if (p.inVehicle) {
      el('vehicle-hud').classList.remove('hidden'); el('ctrl-foot').classList.add('hidden'); el('ctrl-drive').classList.remove('hidden');
      el('veh-hud-name').textContent = p.inVehicle.spec.name;
      el('veh-hud-speed').textContent = `${Math.round(Math.abs(p.inVehicle.vx) * 0.36)} km/h`;
      el('veh-hud-fuel').textContent = `${Math.round(p.inVehicle.fuel)}%`;
      el('veh-hud-hp').textContent = `${Math.round((p.inVehicle.hp / p.inVehicle.maxHp) * 100)}%`;
    } else {
      el('vehicle-hud').classList.add('hidden'); el('ctrl-foot').classList.remove('hidden'); el('ctrl-drive').classList.add('hidden');
    }
    drawMapOnCanvas(el('minimap-canvas'), scene, false);
  }

  function drawMapOnCanvas(canvas, scene, detailed = false) {
    if (!canvas || !scene) return;
    const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#0c4a6e'; ctx.fillRect(0, 0, W, H);
    CFG.ISLANDS.forEach((isl, idx) => {
      const x1 = (isl.x1 / CFG.WORLD_WIDTH) * W, x2 = (isl.x2 / CFG.WORLD_WIDTH) * W;
      ctx.fillStyle = isl.grass; ctx.fillRect(x1, detailed ? 48 : 14, Math.max(3, x2 - x1), detailed ? 44 : 18);
      ctx.fillStyle = '#475569'; ctx.fillRect(x1, detailed ? 70 : 24, Math.max(3, x2 - x1), detailed ? 10 : 5);
      if (detailed) { ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 10px monospace'; ctx.fillText(isl.name.replace('Ilha ', ''), x1 + 4, 38); }
      if (idx < CFG.ISLANDS.length - 1) {
        const nx1 = (CFG.ISLANDS[idx + 1].x1 / CFG.WORLD_WIDTH) * W;
        ctx.fillStyle = '#eab308'; ctx.fillRect(x2, detailed ? 72 : 25, nx1 - x2, 4);
      }
    });
    scene.buildings.forEach((b) => {
      if (b.type === 'decor') return;
      const bx = (b.x / CFG.WORLD_WIDTH) * W;
      if (b.type === 'banco') ctx.fillStyle = '#38bdf8';
      else if (b.type === 'propriedade') ctx.fillStyle = '#facc15';
      else if (b.type === 'concessionaria' || b.type === 'oficina') ctx.fillStyle = '#f97316';
      else if (detailed) ctx.fillStyle = '#4ade80';
      else return;
      ctx.fillRect(bx - 1, detailed ? 54 : 18, detailed ? 3 : 2, detailed ? 14 : 6);
    });
    const p = scene.player;
    const jobTask = window.GT2D_SYSTEMS.getCurrentJobTask(p);
    const misInfo = window.GT2D_SYSTEMS.getActiveMissionStep(p);
    const objX = p.activeRace ? p.activeRace.checkpoints[p.activeRace.cpIdx] : (jobTask ? jobTask.x : (misInfo && misInfo.step ? misInfo.step.targetX : null));
    if (objX != null) { ctx.fillStyle = '#facc15'; ctx.fillRect((objX / CFG.WORLD_WIDTH) * W - 2, detailed ? 18 : 5, 4, detailed ? 88 : 34); }
    if (p.wanted > 0) scene.vehicles.filter((v) => v.isPolice).forEach((v) => { ctx.fillStyle = '#ef4444'; ctx.fillRect((v.x / CFG.WORLD_WIDTH) * W - 2, detailed ? 68 : 22, 5, 6); });
    const refX = scene.interior && scene.interior.active ? scene.interior.returnX : p.x;
    ctx.fillStyle = '#ffffff'; ctx.fillRect((refX / CFG.WORLD_WIDTH) * W - 2, detailed ? 60 : 18, 5, detailed ? 22 : 10);
  }

  function setContextPrompt(text) {
    const box = el('context-prompt');
    if (!text) box.classList.add('hidden');
    else { el('context-prompt-text').textContent = text; box.classList.remove('hidden'); }
  }

  function openBuildingInterior(scene, b) {
    const p = scene.player;
    if (b.type === 'propriedade') { openPropertyModal(scene, b.propId); return; }
    let npcGreeting = `Bem-vindo(a) à ${b.name}! Escolha o que precisa:`;
    let contentHtml = '';
    if (b.type === 'banco') { npcGreeting = `Bem-vindo ao ${b.name}. Gerencie seu saldo e histórico.`; contentHtml = buildBankHtml(scene); }
    else if (b.type === 'concessionaria') {
      npcGreeting = `Catálogo oficial de veículos! Cada compra fica salva na sua frota e pode ir para a garagem.`;
      contentHtml = `<div class="grid-cards">${Object.values(CFG.VEHICLES).map((v) => {
        const owned = p.fleet.some((f) => f.typeId === v.id);
        return `<div class="card"><h4>${v.name}</h4><p>${v.cat.toUpperCase()} • ${Math.round(v.maxSpeed * 0.36)} km/h • HP: ${v.hp}</p>
          <div class="price">${owned ? '✔ NA SUA FROTA' : `R$ ${v.price.toLocaleString('pt-BR')}`}</div>
          <button class="${owned ? 'btn-secondary' : 'btn-primary'}" ${owned ? 'disabled' : ''} onclick="window.GT2D_UI.buyVehicle('${v.id}')">${owned ? 'Já Possui (Menu 🚗)' : 'Comprar Veículo'}</button></div>`;
      }).join('')}</div>`;
    } else if (b.type === 'oficina') {
      contentHtml = `<div class="grid-cards">
        <div class="card"><h4>🔧 Reparo Completo</h4><p>Restaura 100% da integridade do veículo próximo.</p><div class="price">R$ 250</div><button class="btn-primary" onclick="window.GT2D_UI.serviceVehicle('repair')">Reparar</button></div>
        <div class="card"><h4>⛽ Tanque Cheio</h4><p>Abastece 100% de combustível.</p><div class="price">R$ 120</div><button class="btn-primary" onclick="window.GT2D_UI.serviceVehicle('fuel')">Abastecer</button></div>
        <div class="card"><h4>🧰 Kit Mecânico</h4><p>Reparo portátil no inventário.</p><div class="price">R$ 220</div><button class="btn-secondary" onclick="window.GT2D_UI.buyItem('kit_reparo')">Comprar</button></div>
      </div>`;
    } else if (b.type === 'posto') {
      contentHtml = `<div class="grid-cards">
        <div class="card"><h4>⛽ Abastecer Veículo</h4><p>Enche o tanque do veículo próximo.</p><div class="price">R$ 100</div><button class="btn-primary" onclick="window.GT2D_UI.serviceVehicle('fuel')">Abastecer</button></div>
        <div class="card"><h4>🛢 Galão Extra</h4><p>Combustível reserva.</p><div class="price">R$ 90</div><button class="btn-secondary" onclick="window.GT2D_UI.buyItem('galao')">Comprar</button></div>
        <div class="card"><h4>☕ Café Expresso</h4><p>+45 Energia.</p><div class="price">R$ 20</div><button class="btn-secondary" onclick="window.GT2D_UI.buyItem('cafe')">Comprar</button></div>
      </div>`;
    } else if (b.type === 'roupas') {
      contentHtml = `<h4>Roupas</h4><div class="grid-cards">${CFG.OUTFITS.map((o) => {
        const own = p.unlockedOutfits.includes(o.id);
        return `<div class="card"><h4>${o.name}</h4><div class="price">${own ? '✔ No Guarda-Roupa' : `R$ ${o.price}`}</div>
          <button class="${p.outfitId === o.id ? 'btn-success' : 'btn-primary'}" onclick="window.GT2D_UI.buyOutfit('${o.id}')">${p.outfitId === o.id ? 'Equipado' : (own ? 'Vestir' : 'Comprar')}</button></div>`;
      }).join('')}</div><h4>Cabelos</h4><div class="grid-cards">${CFG.HAIRS.map((h) => {
        const own = p.unlockedHairs.includes(h.id);
        return `<div class="card"><h4>${h.name}</h4><div class="price">${own ? '✔ Desbloqueado' : `R$ ${h.price}`}</div>
          <button class="${p.hairId === h.id ? 'btn-success' : 'btn-primary'}" onclick="window.GT2D_UI.buyHair('${h.id}')">${p.hairId === h.id ? 'Equipado' : (own ? 'Usar' : 'Comprar')}</button></div>`;
      }).join('')}</div>`;
    } else if (b.type === 'penhores') {
      const hasWatch = (p.inventory.relogio || 0) > 0;
      contentHtml = `<div class="grid-cards">
        <div class="card"><h4>⌚ Vender Relógio de Ouro</h4><p>Você possui: ${p.inventory.relogio || 0}</p><div class="price">+R$ 2.800</div>
          <button class="btn-primary" ${hasWatch ? '' : 'disabled'} onclick="window.GT2D_UI.sellItem('relogio', 2800)">Vender</button></div>
        <div class="card"><h4>🎣 Vara de Pesca</h4><p>Pesque nas praias e canais.</p><div class="price">R$ 280</div>
          <button class="btn-secondary" onclick="window.GT2D_UI.buyItem('vara_pesca')">Comprar</button></div>
      </div>`;
    } else if (b.type === 'delegacia') {
      const fine = p.wanted * 400;
      contentHtml = `<div class="card"><h4>Situação: ${p.wanted > 0 ? '★'.repeat(p.wanted) + ' Procurado' : 'Ficha Limpa ✔'}</h4>
        <button class="btn-primary" onclick="window.GT2D_UI.payFine()">Pagar Multa (R$ ${fine})</button></div>`;
    } else {
      const catalogs = {
        mercado: ['agua','lanche','vara_pesca','galao'], supermercado: ['agua','lanche','cafe','prato','energetico','vara_pesca'],
        conveniencia: ['agua','lanche','cafe','energetico'], cafeteria: ['cafe','lanche','agua'], lanchonete: ['lanche','agua','energetico'],
        restaurante: ['prato','agua','cafe'], farmacia: ['kitmed','vitamina','agua'], eletronicos: ['celular','energetico'], joalheria: ['relogio']
      };
      const items = (catalogs[b.type] || ['agua','lanche']).map((id) => CFG.ITEMS[id]).filter(Boolean);
      contentHtml = `<div class="grid-cards">${items.map((it) => `<div class="card"><h4>${it.name}</h4><p>${it.desc}</p><div class="price">R$ ${it.price.toLocaleString('pt-BR')}</div>
        <button class="btn-primary" onclick="window.GT2D_UI.buyItem('${it.id}')">Comprar</button></div>`).join('')}</div>`;
    }
    openModal(`🏢 ${b.name}`, `<div class="interior-scene"><div style="font-size:30px;">🧑🏽‍💼</div><div class="npc-bubble"><strong>Atendente:</strong> "${npcGreeting}"</div></div>${contentHtml}`);
  }

  function buildBankHtml(scene) {
    const p = scene.player;
    return `<div class="grid-cards">
      <div class="card"><h4>💵 Dinheiro em Mãos</h4><div class="price">R$ ${p.cash.toLocaleString('pt-BR')}</div>
        <button class="btn-success" onclick="window.GT2D_UI.bankOp('dep', 500)">Depositar R$ 500</button>
        <button class="btn-secondary" onclick="window.GT2D_UI.bankOp('dep', ${p.cash})">Depositar Tudo</button></div>
      <div class="card"><h4>🏦 Conta Bancária</h4><div class="price" style="color:#60a5fa;">R$ ${p.bank.toLocaleString('pt-BR')}</div>
        <button class="btn-primary" onclick="window.GT2D_UI.bankOp('wit', 500)">Sacar R$ 500</button>
        <button class="btn-secondary" onclick="window.GT2D_UI.bankOp('wit', ${p.bank})">Sacar Tudo</button></div>
    </div><h4>Extrato Bancário</h4><div>${p.transactions.slice(0, 8).map((t) => `<div class="stat-row"><span>${t.time} — ${t.text}</span><strong>${t.val}</strong></div>`).join('')}</div>`;
  }

  function openATM(scene) { openModal('🏧 Caixa Eletrônico GT Bank', buildBankHtml(scene)); }

  function openPropertyModal(scene, propId) {
    const p = scene.player, prop = CFG.PROPERTIES.find((x) => x.id === propId);
    if (!prop) return;
    const owned = p.ownedProperties.includes(prop.id), rented = p.rentedProperties.includes(prop.id);
    if (!owned && !rented) {
      openModal(`🏠 ${prop.name}`, `<div class="card"><h4>Imóvel Disponível</h4><p>${prop.desc}</p><p>Capacidade da Garagem: <strong>${prop.garage} vaga(s)</strong></p>
        <div class="price">Compra: R$ ${prop.price.toLocaleString('pt-BR')} • Aluguel: R$ ${prop.rent}/dia</div>
        <div class="ctrl-row" style="margin-top:8px;"><button class="btn-primary" onclick="window.GT2D_UI.buyProperty('${prop.id}')">Comprar Imóvel</button>
        <button class="btn-secondary" onclick="window.GT2D_UI.rentProperty('${prop.id}')">Alugar (R$ ${prop.rent}/dia)</button></div></div>`);
      return;
    }
    const decors = p.propertyDecor[prop.id] || [];
    const inGarage = p.fleet.filter((f) => f.location === 'garage' && f.garagePropId === prop.id);
    const outsideFleet = p.fleet.filter((f) => f.location !== 'garage' || f.garagePropId !== prop.id);
    openModal(`🏠 ${prop.name} (${owned ? 'Comprado' : 'Alugado'})`, `
      <div class="interior-scene"><div><strong>Garagem: ${inGarage.length} / ${prop.garage} vagas</strong><br/><small>Os móveis comprados aparecem no interior da casa!</small></div>
        <button class="btn-success" onclick="window.GT2D_UI.restAtHome()">🛏 Descansar e Salvar</button></div>
      <h4>🚗 Veículos nesta Garagem (${inGarage.length}/${prop.garage})</h4>
      <div class="grid-cards">${inGarage.length ? inGarage.map((fv) => {
        const sp = CFG.VEHICLES[fv.typeId];
        return `<div class="card"><h4>${sp.name}</h4><p>⛽ ${Math.round(fv.fuel)}% • 🔧 ${Math.round((fv.hp / fv.maxHp) * 100)}%</p>
          <button class="btn-primary" onclick="window.GT2D_UI.retrieveFromGarage('${fv.uid}', ${prop.x})">Retirar na Porta</button></div>`;
      }).join('') : '<p style="color:#94a3b8;">Nenhum veículo guardado nesta garagem.</p>'}</div>
      <h4>Guardar Veículo da Frota Aqui</h4>
      <div class="grid-cards">${outsideFleet.map((fv) => {
        const sp = CFG.VEHICLES[fv.typeId];
        return `<div class="card"><h4>${sp.name}</h4><p>Status: ${fv.location === 'world' ? 'Na Rua/Água' : 'Outra Garagem'}</p>
          <button class="btn-secondary" onclick="window.GT2D_UI.storeInGarage('${prop.id}', '${fv.uid}')">Guardar Aqui</button></div>`;
      }).join('')}</div>
      <h4>🛋 Decorar Interior</h4>
      <div class="grid-cards">${CFG.DECORATIONS.map((d) => {
        const has = decors.includes(d.id);
        return `<div class="card"><h4>${d.icon} ${d.name}</h4><div class="price">${has ? '✔ Instalado' : `R$ ${d.price}`}</div>
          <button class="${has ? 'btn-secondary' : 'btn-primary'}" ${has ? 'disabled' : ''} onclick="window.GT2D_UI.buyDecor('${prop.id}','${d.id}')">${has ? 'Decorado' : 'Comprar'}</button></div>`;
      }).join('')}</div>
    `);
  }

  function openJailModal(fine) {
    openModal('🚔 Prisão Fictícia — Delegacia Central', `<div class="card" style="text-align:center;"><h4>Você foi capturado pela Polícia IA!</h4>
      <p>Multa aplicada: <strong style="color:#f87171;">R$ ${fine.toLocaleString('pt-BR')}</strong></p><p>Seu nível de procurado foi zerado.</p>
      <button class="btn-primary" onclick="window.GT2D_UI.closeModal()">Sair da Delegacia</button></div>`);
  }

  function openMenu(type) {
    if (!currentScene && type !== 'credits') return;
    const p = currentScene ? currentScene.player : null;
    if (type === 'credits') {
      openModal('ⓘ Créditos — GT2D V3', `<div class="credits-box"><div class="title-badge">GRAND TOWN 2D — VERSÃO 3.0</div>
        <h3>Desenvolvimento</h3><p style="color:#94a3b8; font-size:12px;">Desenvolvedor Solo (Programação, Game Design, Pixel Art, Áudio & Sistemas)</p>
        <div class="dev-name">Lucas Silva Azevedo</div><div class="discord-tag">Discord: f15w0two</div>
        <p style="margin-top:12px; font-size:12px; color:#cbd5e1;">7 Ilhas • Interiores Exploráveis em Pixel Art • Garagens Persistentes • 21 Veículos • 9 Empregos Multi-Etapa • Corridas & Polícia IA.</p></div>`);
      return;
    }
    if (type === 'map') {
      openModal('🗺 Mapa Completo das 7 Ilhas', `<canvas id="fullmap-canvas" class="fullmap-canvas" width="620" height="150"></canvas>
        <div style="display:flex; gap:8px; flex-wrap:wrap; font-size:11px;"><span class="badge">⬜ Você</span><span class="badge blue">🟦 Bancos</span><span class="badge gold">🟨 Propriedades / Objetivo</span><span class="badge green">🟩 Lojas</span><span class="badge red">🟥 Polícia</span></div>
        <div class="grid-cards">${CFG.ISLANDS.map((isl) => `<div class="card"><h4>${isl.name}</h4><p>${isl.desc}</p>
          <button class="btn-primary" onclick="window.GT2D_UI.fastTravel(${Math.floor((isl.x1 + isl.x2) / 2)}, '${isl.name}')">Transporte Rápido (R$ 150)</button></div>`).join('')}</div>`);
      setTimeout(() => drawMapOnCanvas(el('fullmap-canvas'), currentScene, true), 20);
    } else if (type === 'missions') {
      const mHtml = `<div class="grid-cards">${CFG.MISSIONS.map((m) => {
        const done = p.completedMissions.includes(m.id), active = p.activeMissionId === m.id, stepIdx = p.missionProgress[m.id] || 0, curStep = m.steps[stepIdx];
        return `<div class="card"><h4>[${m.type}] ${m.title}</h4><p>${m.desc}</p>
          <p style="color:#fde047;">${done ? '✔ Concluída' : `Etapa ${stepIdx + 1}/${m.steps.length}: ${curStep ? curStep.label : ''}`}</p>
          <div class="price">${done ? '✔ CONCLUÍDA' : `Prêmio: R$ ${m.reward.toLocaleString('pt-BR')}`}</div>
          ${!done ? `<button class="${active ? 'btn-success' : 'btn-primary'}" onclick="window.GT2D_UI.selectMission('${m.id}')">${active ? 'Ativa no HUD' : 'Ativar Missão'}</button>` : ''}</div>`;
      }).join('')}</div>`;
      const rHtml = `<div class="grid-cards">${CFG.RACES.map((r) => {
        const best = p.bestRaceTimes[r.id];
        return `<div class="card"><h4>🏁 ${r.name}</h4><p>${r.desc}</p><p>Checkpoints: ${r.checkpoints.length} • Limite: ${r.timeLimit}s</p>
          <div class="price">Prêmio: R$ ${r.reward} ${best ? `• Recorde: ${best}s` : ''}</div>
          <button class="btn-primary" onclick="window.GT2D_UI.startRace('${r.id}')">Iniciar Corrida</button></div>`;
      }).join('')}</div>`;
      openModal('★ Missões & Corridas Oficiais', `<div class="stat-row"><span>Colecionáveis</span><strong>${p.collectibles.length} / 14</strong></div>
        <div class="stat-row"><span>Missões Concluídas</span><strong>${p.completedMissions.length} / ${CFG.MISSIONS.length}</strong></div>
        <div class="tabs"><button class="tab-btn ${missionTab === 'missions' ? 'active' : ''}" onclick="window.GT2D_UI.setMissionTab('missions')">★ Missões</button>
        <button class="tab-btn ${missionTab === 'races' ? 'active' : ''}" onclick="window.GT2D_UI.setMissionTab('races')">🏁 Corridas</button></div>
        ${missionTab === 'missions' ? mHtml : rHtml}`);
    } else if (type === 'jobs') {
      const activeBox = p.activeJob ? `<div class="card" style="border-color:#ffb703;"><h4>💼 Trabalho Ativo: ${p.activeJob.name}</h4>
        <p>Etapa ${p.activeJob.stepIdx + 1}/${p.activeJob.tasks.length}: <strong>${window.GT2D_SYSTEMS.getCurrentJobTask(p)?.label || ''}</strong></p>
        <button class="btn-danger" onclick="window.GT2D_UI.cancelJob()">Cancelar Emprego</button></div>` : '';
      openModal('💼 Central de Empregos (9 Profissões)', `${activeBox}<div class="grid-cards">${CFG.JOBS.map((j) => `
        <div class="card"><h4>${j.icon} ${j.name}</h4><p>${j.desc}</p><div class="price">Salário: R$ ${j.pay}</div>
          <button class="btn-primary" onclick="window.GT2D_UI.startJob('${j.id}')">Iniciar Trabalho</button></div>`).join('')}</div>`);
    } else if (type === 'inventory') {
      const cats = [{ id: 'all', label: 'Todos' }, { id: 'food', label: '🍔 Alimentos' }, { id: 'med', label: '💊 Medicina' }, { id: 'gear', label: '🧰 Equip.' }, { id: 'luxury', label: '💎 Luxo' }];
      const entries = Object.entries(p.inventory).filter(([id, qty]) => qty > 0 && CFG.ITEMS[id] && (invCat === 'all' || CFG.ITEMS[id].cat === invCat));
      openModal('🎒 Inventário por Categorias', `<div class="tabs">${cats.map((c) => `<button class="tab-btn ${invCat === c.id ? 'active' : ''}" onclick="window.GT2D_UI.setInvCat('${c.id}')">${c.label}</button>`).join('')}</div>
        ${entries.length ? `<div class="grid-cards">${entries.map(([id, qty]) => `<div class="card"><h4>${CFG.ITEMS[id].name} (x${qty})</h4><p>${CFG.ITEMS[id].desc}</p>
          <button class="btn-primary" onclick="window.GT2D_UI.useItem('${id}')">Usar Item</button></div>`).join('')}</div>` : '<p style="color:#94a3b8;">Nenhum item nesta categoria.</p>'}`);
    } else if (type === 'character') {
      openModal('👤 Personagem & Personalização', `<h4>Personagens Desbloqueáveis</h4><div class="grid-cards">${CFG.CHARACTERS.map((c) => {
        const own = p.unlockedChars.includes(c.id);
        return `<div class="card"><h4>${c.name}</h4><p>Bônus: ${c.bonus}</p><div class="price">${own ? '✔ Desbloqueado' : `R$ ${c.price}`}</div>
          <button class="${p.charId === c.id ? 'btn-success' : 'btn-primary'}" onclick="window.GT2D_UI.selectChar('${c.id}')">${p.charId === c.id ? 'Ativo' : (own ? 'Selecionar' : 'Desbloquear')}</button></div>`;
      }).join('')}</div><h4>Roupas Desbloqueadas</h4><div class="tabs">${p.unlockedOutfits.map((oid) => {
        const o = CFG.OUTFITS.find((x) => x.id === oid);
        return `<button class="tab-btn ${p.outfitId === oid ? 'active' : ''}" onclick="window.GT2D_UI.buyOutfit('${oid}')">${o.name}</button>`;
      }).join('')}</div>`);
    } else if (type === 'vehicles') {
      window.GT2D_SAVE.syncFleetFromWorld(currentScene);
      openModal('🚗 Minha Frota & Garagens', `<p>Seus veículos comprados (combustível, integridade e local salvos):</p><div class="grid-cards">${p.fleet.map((fv) => {
        const sp = CFG.VEHICLES[fv.typeId];
        const propName = fv.garagePropId ? (CFG.PROPERTIES.find((x) => x.id === fv.garagePropId)?.name || 'Garagem') : null;
        return `<div class="card"><h4>${sp.name}</h4><p>Status: <span class="badge ${fv.location === 'garage' ? 'blue' : 'green'}">${fv.location === 'garage' ? `Garagem (${propName})` : 'No Mundo'}</span></p>
          <p>⛽ ${Math.round(fv.fuel)}% • 🔧 ${Math.round((fv.hp / fv.maxHp) * 100)}%</p>
          <button class="btn-primary" onclick="window.GT2D_UI.retrieveFromGarage('${fv.uid}', null)">${sp.cat === 'boat' ? 'Entregar na Doca Navegável' : 'Chamar para Local Seguro'}</button></div>`;
      }).join('')}</div>`);
    } else if (type === 'properties') {
      openModal('🏠 Imóveis, Aluguéis & Garagens', `<div class="grid-cards">${CFG.PROPERTIES.map((pr) => {
        const own = p.ownedProperties.includes(pr.id), rent = p.rentedProperties.includes(pr.id), count = window.GT2D_SYSTEMS.getGarageCount(p, pr.id);
        return `<div class="card"><h4>${pr.name}</h4><p>${pr.desc}</p><p>Garagem: ${count}/${pr.garage} vagas</p>
          <div class="price">${own ? '✔ COMPRADO' : (rent ? `✔ ALUGADO (R$ ${pr.rent}/dia)` : `R$ ${pr.price.toLocaleString('pt-BR')} | Aluguel R$ ${pr.rent}/dia`)}</div>
          <button class="${(own || rent) ? 'btn-success' : 'btn-primary'}" onclick="window.GT2D_UI.goToProperty('${pr.id}')">${(own || rent) ? 'Entrar / Garagem' : 'Ver / Comprar / Alugar'}</button></div>`;
      }).join('')}</div>`);
    } else if (type === 'settings') {
      const muted = window.GT2D_AUDIO.isMuted(), music = window.GT2D_AUDIO.isMusicOn(), lastSave = window.GT2D_SAVE.getLastSavedAt() || 'Automático ativo';
      openModal('⚙ Configurações, Controles & Salvamento', `
        <div class="card"><h4>🔊 Áudio & Volume</h4>
          <div class="slider-row"><span>Volume Geral: <strong id="lbl-vol">${Math.round(uiSettings.volume * 100)}%</strong></span>
            <input type="range" min="0" max="100" value="${Math.round(uiSettings.volume * 100)}" oninput="window.GT2D_UI.setVolume(this.value)" /></div>
          <div class="ctrl-row"><button class="btn-secondary" onclick="window.GT2D_UI.toggleAudio()">${muted ? '🔇 Mudo (Ativar)' : '🔊 Silenciar'}</button>
            <button class="btn-secondary" onclick="window.GT2D_UI.toggleMusic()">${music ? '🎵 Música: ON' : '🎵 Música: OFF'}</button></div></div>
        <div class="card"><h4>📱 Ajustar Controles Touch</h4>
          <div class="slider-row"><span>Tamanho: <strong id="lbl-scale">${Math.round(uiSettings.controlScale * 100)}%</strong></span>
            <input type="range" min="75" max="125" value="${Math.round(uiSettings.controlScale * 100)}" oninput="window.GT2D_UI.setControlScale(this.value)" /></div>
          <div class="slider-row"><span>Altura: <strong id="lbl-offy">${uiSettings.controlOffsetY}px</strong></span>
            <input type="range" min="4" max="48" value="${uiSettings.controlOffsetY}" oninput="window.GT2D_UI.setControlOffsetY(this.value)" /></div></div>
        <div class="grid-cards">
          <div class="card"><h4>💾 Salvar Jogo</h4><p>Último: ${lastSave}</p><button class="btn-success" onclick="window.GT2D_UI.manualSave()">Salvar Agora</button></div>
          <div class="card"><h4>🌦 Clima</h4><p>Sol, chuva, tempestade e neblina.</p><button class="btn-secondary" onclick="window.GT2D_UI.cycleWeather()">Trocar Clima</button></div>
          <div class="card"><h4>🗑 Reiniciar Save</h4><p>Apaga o progresso.</p><button class="btn-danger" onclick="window.GT2D_UI.resetSave()">Apagar Save</button></div>
        </div>`);
    }
  }

  return {
    bindScene, toast, openModal, closeModal, isModalOpen, updateHUD, setContextPrompt, openBuildingInterior, openATM, openJailModal, openMenu,
    setInvCat(c) { invCat = c; openMenu('inventory'); },
    setMissionTab(t) { missionTab = t; openMenu('missions'); },
    buyItem(id) { const it = CFG.ITEMS[id]; if (it && window.GT2D_SYSTEMS.spendCash(currentScene.player, it.price, `Comprou ${it.name}`)) { currentScene.player.inventory[id] = (currentScene.player.inventory[id] || 0) + 1; window.GT2D_SAVE.save(currentScene); } },
    sellItem(id, val) { const p = currentScene.player; if ((p.inventory[id] || 0) > 0) { p.inventory[id]--; window.GT2D_SYSTEMS.addCash(p, val, 'Item vendido'); closeModal(); window.GT2D_SAVE.save(currentScene); } },
    useItem(id) { window.GT2D_SYSTEMS.useItem(currentScene, id); openMenu('inventory'); },
    bankOp(op, amt) { if (op === 'dep') window.GT2D_SYSTEMS.bankDeposit(currentScene, amt); else window.GT2D_SYSTEMS.bankWithdraw(currentScene, amt); openATM(currentScene); window.GT2D_SAVE.save(currentScene); },
    buyVehicle(vid) { if (window.GT2D_SYSTEMS.buyVehicle(currentScene, vid)) closeModal(); },
    storeInGarage(propId, uid) { if (window.GT2D_SYSTEMS.storeVehicleInGarage(currentScene, propId, uid)) openPropertyModal(currentScene, propId); },
    retrieveFromGarage(uid, prefX) { window.GT2D_SYSTEMS.retrieveVehicle(currentScene, uid, prefX); closeModal(); },
    serviceVehicle(mode) {
      const p = currentScene.player, refX = currentScene.interior && currentScene.interior.active ? currentScene.interior.returnX : p.x;
      const v = p.inVehicle || currentScene.vehicles.find((x) => x.spec.cat !== 'boat' && Math.abs(x.x - refX) < 320);
      if (!v) { toast('Estacione um veículo perto da oficina/posto!', 'bad'); return; }
      const cost = mode === 'repair' ? 250 : 100;
      if (window.GT2D_SYSTEMS.spendCash(p, cost, mode === 'repair' ? 'Veículo reparado' : 'Tanque abastecido')) {
        if (mode === 'repair') v.hp = v.maxHp; else v.fuel = 100;
        window.GT2D_SYSTEMS.recordMissionEvent(currentScene, 'vehicle_service', mode);
        window.GT2D_SAVE.save(currentScene); closeModal();
      }
    },
    buyOutfit(oid) { const p = currentScene.player, o = CFG.OUTFITS.find((x) => x.id === oid); if (!o) return; if (!p.unlockedOutfits.includes(oid)) { if (!window.GT2D_SYSTEMS.spendCash(p, o.price, `Comprou ${o.name}`)) return; p.unlockedOutfits.push(oid); } p.outfitId = oid; currentScene.rebuildPlayerSprites(); toast(`Visual: ${o.name}!`, 'good'); closeModal(); window.GT2D_SAVE.save(currentScene); },
    buyHair(hid) { const p = currentScene.player, h = CFG.HAIRS.find((x) => x.id === hid); if (!h) return; if (!p.unlockedHairs.includes(hid)) { if (!window.GT2D_SYSTEMS.spendCash(p, h.price, `Cabelo: ${h.name}`)) return; p.unlockedHairs.push(hid); } p.hairId = hid; currentScene.rebuildPlayerSprites(); toast(`Cabelo: ${h.name}!`, 'good'); closeModal(); window.GT2D_SAVE.save(currentScene); },
    selectChar(cid) { const p = currentScene.player, c = CFG.CHARACTERS.find((x) => x.id === cid); if (!c) return; if (!p.unlockedChars.includes(cid)) { if (!window.GT2D_SYSTEMS.spendCash(p, c.price, `Desbloqueou ${c.name}`)) return; p.unlockedChars.push(cid); } p.charId = cid; p.maxHp = cid === 'bruno' ? 120 : 100; p.hp = Math.min(p.maxHp, p.hp + 20); currentScene.rebuildPlayerSprites(); toast(`Personagem: ${c.name}!`, 'good'); openMenu('character'); window.GT2D_SAVE.save(currentScene); },
    buyProperty(propId) { const p = currentScene.player, prop = CFG.PROPERTIES.find((x) => x.id === propId); if (!prop) return; if (window.GT2D_SYSTEMS.spendCash(p, prop.price, `Comprou ${prop.name}`)) { p.ownedProperties.push(prop.id); p.rentedProperties = p.rentedProperties.filter((id) => id !== prop.id); window.GT2D_SYSTEMS.recordMissionEvent(currentScene, 'own_property', prop.id); openPropertyModal(currentScene, prop.id); window.GT2D_SAVE.save(currentScene); } },
    rentProperty(propId) { const p = currentScene.player, prop = CFG.PROPERTIES.find((x) => x.id === propId); if (!prop) return; if (window.GT2D_SYSTEMS.spendCash(p, prop.rent, `Alugou ${prop.name}`)) { if (!p.rentedProperties.includes(prop.id)) p.rentedProperties.push(prop.id); window.GT2D_SYSTEMS.recordMissionEvent(currentScene, 'own_property', prop.id); openPropertyModal(currentScene, prop.id); window.GT2D_SAVE.save(currentScene); } },
    buyDecor(propId, decorId) { const p = currentScene.player, d = CFG.DECORATIONS.find((x) => x.id === decorId); if (!d) return; if (window.GT2D_SYSTEMS.spendCash(p, d.price, `Instalou ${d.name}`)) { if (!p.propertyDecor[propId]) p.propertyDecor[propId] = []; p.propertyDecor[propId].push(decorId); window.GT2D_INTERIORS.refreshCurrentRoom(currentScene); openPropertyModal(currentScene, propId); window.GT2D_SAVE.save(currentScene); } },
    restAtHome() { currentScene.player.hp = currentScene.player.maxHp; currentScene.player.energy = 100; window.GT2D_SAVE.save(currentScene, false); toast('Descansou! Vida e Energia 100%.', 'good'); closeModal(); },
    goToProperty(propId) { const b = currentScene.buildings.find((x) => x.propId === propId); if (!b) return; const has = currentScene.player.ownedProperties.includes(propId) || currentScene.player.rentedProperties.includes(propId); if (has) { closeModal(); window.GT2D_INTERIORS.enter(currentScene, b); } else openPropertyModal(currentScene, propId); },
    fastTravel(x, name) { if (window.GT2D_SYSTEMS.spendCash(currentScene.player, 150, `Transporte até ${name}`)) { if (currentScene.interior && currentScene.interior.active) window.GT2D_INTERIORS.exit(currentScene); if (currentScene.player.inVehicle) currentScene.exitVehicle(); currentScene.player.x = x; currentScene.player.y = CFG.GROUND_Y - 20; closeModal(); } },
    selectMission(mid) { currentScene.player.activeMissionId = mid; toast('Missão ativada!', 'good'); closeModal(); },
    startRace(rid) { window.GT2D_SYSTEMS.startRace(currentScene, rid); closeModal(); },
    startJob(jid) { window.GT2D_SYSTEMS.startJob(currentScene, jid); closeModal(); },
    cancelJob() { window.GT2D_SYSTEMS.cancelJob(currentScene); openMenu('jobs'); },
    payFine() { const p = currentScene.player; if (p.wanted <= 0) { toast('Ficha limpa!', 'good'); return; } if (window.GT2D_SYSTEMS.spendCash(p, p.wanted * 400, 'Multa paga')) { p.wanted = 0; p.wantedTimer = 0; window.GT2D_AUDIO.setPoliceSiren(false); closeModal(); } },
    setVolume(v) { uiSettings.volume = Number(v) / 100; window.GT2D_AUDIO.setVolume(uiSettings.volume); if (el('lbl-vol')) el('lbl-vol').textContent = `${v}%`; window.GT2D_SAVE.saveSettings(uiSettings); },
    setControlScale(v) { uiSettings.controlScale = Number(v) / 100; applyControlSettings(); if (el('lbl-scale')) el('lbl-scale').textContent = `${v}%`; window.GT2D_SAVE.saveSettings(uiSettings); },
    setControlOffsetY(v) { uiSettings.controlOffsetY = Number(v); applyControlSettings(); if (el('lbl-offy')) el('lbl-offy').textContent = `${v}px`; window.GT2D_SAVE.saveSettings(uiSettings); },
    toggleAudio()  { window.GT2D_AUDIO.toggleMute(); openMenu('settings'); },
    toggleMusic()  { window.GT2D_AUDIO.toggleMusic(); openMenu('settings'); },
    manualSave()   { window.GT2D_SAVE.save(currentScene, false); openMenu('settings'); },
    cycleWeather() { currentScene.cycleWeather(); toast('Clima alterado!', 'good'); },
    resetSave()    { window.GT2D_SAVE.clear(); location.reload(); }
  };
})();
