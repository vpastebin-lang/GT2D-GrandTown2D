// GT2D V3 — Sistemas Integrados: Frota/Garagens, 9 Empregos Multi-Etapa, Missões Reais, Corridas, Polícia e Economia
window.GT2D_SYSTEMS = (function () {
  const CFG = window.GT2D_CONFIG;

  function addCash(player, amount, reason) {
    player.cash = Math.max(0, Math.round(player.cash + amount));
    if (reason) {
      const sign = amount >= 0 ? '+' : '-';
      window.GT2D_UI.toast(`${reason}: ${sign}R$ ${Math.abs(amount).toLocaleString('pt-BR')}`, amount >= 0 ? 'good' : 'bad');
    }
    if (amount > 0) window.GT2D_AUDIO.playCash();
  }

  function spendCash(player, amount, reason) {
    if (player.cash < amount) {
      window.GT2D_AUDIO.playError();
      window.GT2D_UI.toast('Dinheiro em mãos insuficiente! Use um Banco/ATM.', 'bad');
      return false;
    }
    player.cash -= amount;
    if (reason) window.GT2D_UI.toast(`${reason} (-R$ ${amount.toLocaleString('pt-BR')})`, 'good');
    window.GT2D_AUDIO.playCash();
    return true;
  }

  function bankDeposit(scene, amount) {
    const player = scene.player;
    const timeStr = scene.getFormattedTime();
    if (amount <= 0 || player.cash < amount) {
      window.GT2D_AUDIO.playError();
      window.GT2D_UI.toast('Saldo em mãos insuficiente para depositar.', 'bad');
      return false;
    }
    player.cash -= amount;
    player.bank += amount;
    player.transactions.unshift({ text: 'Depósito em conta', val: `+R$ ${amount.toLocaleString('pt-BR')}`, time: timeStr });
    if (player.transactions.length > 25) player.transactions.pop();
    window.GT2D_AUDIO.playCash();
    window.GT2D_UI.toast(`Depositado R$ ${amount.toLocaleString('pt-BR')} no banco!`, 'good');
    recordMissionEvent(scene, 'bank_deposit', amount);
    return true;
  }

  function bankWithdraw(scene, amount) {
    const player = scene.player;
    const timeStr = scene.getFormattedTime();
    if (amount <= 0 || player.bank < amount) {
      window.GT2D_AUDIO.playError();
      window.GT2D_UI.toast('Saldo bancário insuficiente.', 'bad');
      return false;
    }
    player.bank -= amount;
    player.cash += amount;
    player.transactions.unshift({ text: 'Saque em caixa', val: `-R$ ${amount.toLocaleString('pt-BR')}`, time: timeStr });
    if (player.transactions.length > 25) player.transactions.pop();
    window.GT2D_AUDIO.playCash();
    window.GT2D_UI.toast(`Sacado R$ ${amount.toLocaleString('pt-BR')}!`, 'good');
    return true;
  }

  function useItem(scene, itemId) {
    const player = scene.player;
    const item = CFG.ITEMS[itemId];
    if (!item || !player.inventory[itemId] || player.inventory[itemId] <= 0) return;

    if (itemId === 'kit_reparo') {
      const v = player.inVehicle || scene.findNearestVehicle(150);
      if (!v) { window.GT2D_UI.toast('Aproxime-se ou entre em um veículo para usar o Kit Mecânico.', 'bad'); return; }
      v.hp = v.maxHp; player.inventory[itemId]--;
      window.GT2D_AUDIO.playCash(); window.GT2D_UI.toast(`${v.spec.name} reparado 100%!`, 'good');
      recordMissionEvent(scene, 'vehicle_service', 'repair'); window.GT2D_SAVE.save(scene); return;
    }
    if (itemId === 'galao') {
      const v = player.inVehicle || scene.findNearestVehicle(150);
      if (!v) { window.GT2D_UI.toast('Aproxime-se ou entre em um veículo para abastecer.', 'bad'); return; }
      v.fuel = 100; player.inventory[itemId]--;
      window.GT2D_AUDIO.playCash(); window.GT2D_UI.toast(`${v.spec.name} abastecido 100%!`, 'good');
      recordMissionEvent(scene, 'vehicle_service', 'fuel'); window.GT2D_SAVE.save(scene); return;
    }
    if (item.hp > 0 || item.en > 0) {
      player.hp = Math.min(player.maxHp, player.hp + item.hp);
      player.energy = Math.min(100, player.energy + item.en);
      player.inventory[itemId]--;
      window.GT2D_AUDIO.playCollect(); window.GT2D_UI.toast(`Usou ${item.name}!`, 'good');
      window.GT2D_SAVE.save(scene);
    } else {
      window.GT2D_UI.toast(`${item.name} é um item de equipamento/valor.`, 'info');
    }
  }

  function buyVehicle(scene, typeId) {
    const p = scene.player;
    const spec = CFG.VEHICLES[typeId];
    if (!spec) return false;
    if (p.fleet.some((f) => f.typeId === typeId)) { window.GT2D_UI.toast(`Você já possui ${spec.name} na sua frota!`, 'bad'); return false; }
    if (!spendCash(p, spec.price, `Comprou ${spec.name}`)) return false;

    const uid = `fleet_${typeId}_${Date.now()}`;
    const isBoat = spec.cat === 'boat';
    const refX = scene.interior && scene.interior.active ? scene.interior.returnX : p.x;
    const spawnX = window.GT2D_WORLD.findSafeVehicleSpawnX(scene, refX, spec.w, isBoat);

    p.fleet.push({
      uid, typeId, fuel: 100, hp: spec.hp, maxHp: spec.hp, location: 'world', garagePropId: null,
      x: spawnX, y: isBoat ? CFG.WATER_Y - spec.h / 2 + 4 : CFG.GROUND_Y - spec.h / 2, facing: 1
    });
    scene.vehicles.push(window.GT2D_ENTITIES.createVehicleInstance(scene, typeId, spawnX, false, spec.id === 'viatura', uid, true));
    window.GT2D_UI.toast(isBoat ? `${spec.name} entregue na doca navegável mais próxima!` : `${spec.name} entregue em local seguro na rua!`, 'good');
    window.GT2D_SAVE.save(scene);
    return true;
  }

  function getGarageCount(player, propId) {
    return player.fleet.filter((f) => f.location === 'garage' && f.garagePropId === propId).length;
  }

  function storeVehicleInGarage(scene, propId, uid) {
    const p = scene.player;
    const prop = CFG.PROPERTIES.find((x) => x.id === propId);
    const fv = p.fleet.find((f) => f.uid === uid);
    if (!prop || !fv) return false;
    if (fv.location === 'garage' && fv.garagePropId === propId) { window.GT2D_UI.toast('Este veículo já está nesta garagem.', 'info'); return false; }
    if (getGarageCount(p, propId) >= prop.garage) {
      window.GT2D_AUDIO.playError();
      window.GT2D_UI.toast(`Garagem lotada! Capacidade máxima: ${prop.garage} veículo(s).`, 'bad');
      return false;
    }

    const idx = scene.vehicles.findIndex((v) => v.uid === uid);
    if (idx !== -1) {
      const worldV = scene.vehicles[idx];
      if (p.inVehicle === worldV) scene.exitVehicle();
      fv.fuel = Math.round(worldV.fuel * 10) / 10; fv.hp = Math.round(worldV.hp);
      worldV.sprite.destroy(); scene.vehicles.splice(idx, 1);
    }
    fv.location = 'garage'; fv.garagePropId = propId;
    window.GT2D_AUDIO.playDoor(); window.GT2D_UI.toast(`${CFG.VEHICLES[fv.typeId].name} guardado em ${prop.name}!`, 'good');
    window.GT2D_SAVE.save(scene);
    return true;
  }

  function retrieveVehicle(scene, uid, preferredX = null) {
    const p = scene.player;
    const fv = p.fleet.find((f) => f.uid === uid);
    if (!fv) return false;
    const spec = CFG.VEHICLES[fv.typeId];
    if (!spec) return false;

    const isBoat = spec.cat === 'boat';
    const baseRef = preferredX != null ? preferredX : (scene.interior && scene.interior.active ? scene.interior.returnX : p.x);
    const spawnX = window.GT2D_WORLD.findSafeVehicleSpawnX(scene, baseRef, spec.w, isBoat);

    let inst = scene.vehicles.find((v) => v.uid === uid);
    if (inst) {
      if (p.inVehicle === inst) scene.exitVehicle();
      inst.x = spawnX; inst.y = isBoat ? CFG.WATER_Y - spec.h / 2 + 4 : CFG.GROUND_Y - spec.h / 2; inst.vx = 0;
      inst.sprite.setPosition(inst.x, inst.y);
    } else {
      inst = window.GT2D_ENTITIES.createVehicleInstance(scene, fv.typeId, spawnX, false, spec.id === 'viatura', uid, true);
      inst.fuel = fv.fuel; inst.hp = fv.hp;
      scene.vehicles.push(inst);
    }
    fv.location = 'world'; fv.garagePropId = null; fv.x = spawnX; fv.y = inst.y;
    window.GT2D_AUDIO.playClick();
    window.GT2D_UI.toast(isBoat ? `${spec.name} pronto na doca navegável!` : `${spec.name} retirado em local seguro!`, 'good');
    window.GT2D_SAVE.save(scene);
    return true;
  }

  function startJob(scene, jobId) {
    const job = CFG.JOBS.find((j) => j.id === jobId);
    if (!job) return;
    const p = scene.player;
    const curX = scene.interior && scene.interior.active ? scene.interior.returnX : p.x;
    const curIsl = window.GT2D_WORLD.getIslandAt(curX) || CFG.ISLANDS[0];

    let tasks = [];
    if (jobId === 'entregador') {
      const pickupX = Math.min(curIsl.x2 - 250, Math.max(curIsl.x1 + 250, curX + 420));
      const other = CFG.ISLANDS.find((i) => i.id !== curIsl.id) || CFG.ISLANDS[1];
      tasks = [
        { kind: 'interact', x: pickupX, label: `Pegue a encomenda (${curIsl.name}) com [E]` },
        { kind: 'interact', x: Math.floor((other.x1 + other.x2) / 2), label: `Entregue a encomenda em ${other.name} com [E]` }
      ];
    } else if (jobId === 'taxista' || jobId === 'app_driver') {
      const paxX = Math.min(curIsl.x2 - 220, Math.max(curIsl.x1 + 220, curX + 360));
      const destIsl = CFG.ISLANDS[(CFG.ISLANDS.indexOf(curIsl) + 1) % CFG.ISLANDS.length];
      tasks = [
        { kind: 'veh_interact', x: paxX, label: `De carro, embarque o passageiro (${curIsl.name}) com [E]` },
        { kind: 'veh_interact', x: Math.floor((destIsl.x1 + destIsl.x2) / 2), label: `Leve o passageiro até ${destIsl.name} e pare [E]` }
      ];
    } else if (jobId === 'onibus') {
      tasks = [
        { kind: 'veh_interact', x: 1700, label: 'Parada 1/3: Ilha Central [E]' },
        { kind: 'veh_interact', x: 4840, label: 'Parada 2/3: Ilha Residencial [E]' },
        { kind: 'veh_interact', x: 8400, label: 'Parada 3/3: Ilha Industrial [E]' }
      ];
    } else if (jobId === 'caminhoneiro') {
      tasks = [
        { kind: 'interact', x: 7820, label: 'Carregue a carga na Fábrica MetalGT (Industrial) [E]' },
        { kind: 'interact', x: 18680, label: 'Descarregue no Terminal Contêineres (Portuária) [E]' }
      ];
    } else if (jobId === 'mercado') {
      const base = curIsl.x1 + 400;
      tasks = [
        { kind: 'interact', x: base, label: 'Estoque 1/3: Receber caixas [E]' },
        { kind: 'interact', x: base + 420, label: 'Estoque 2/3: Repor prateleiras [E]' },
        { kind: 'interact', x: base + 840, label: 'Estoque 3/3: Entregar pedido local [E]' }
      ];
    } else if (jobId === 'mecanico') {
      const targetX = Math.min(curIsl.x2 - 260, Math.max(curIsl.x1 + 260, curX + 550));
      tasks = [{ kind: 'interact', x: targetX, label: `Vá até o chamado mecânico em ${curIsl.name} e repare [E]` }];
    } else if (jobId === 'pescador') {
      tasks = [{ kind: 'fish', x: 13550, needed: 3, progress: 0, label: 'Pesque 3 peixes na Praia Tropical ou Canal [E] (0/3)' }];
    } else if (jobId === 'portuario') {
      tasks = [
        { kind: 'interact', x: 18940, label: 'Contêiner 1/2: Conferir guindaste portuário [E]' },
        { kind: 'interact', x: 20360, label: 'Contêiner 2/2: Liberar despacho no porto [E]' }
      ];
    }

    p.activeJob = { id: job.id, name: job.name, pay: job.pay, tasks, stepIdx: 0 };
    window.GT2D_AUDIO.playClick();
    window.GT2D_UI.toast(`Emprego iniciado: ${job.name}! Cumpra as etapas para receber.`, 'good');
    window.GT2D_SAVE.save(scene);
  }

  function cancelJob(scene) {
    if (!scene.player.activeJob) return;
    const name = scene.player.activeJob.name;
    scene.player.activeJob = null;
    window.GT2D_UI.toast(`Emprego cancelado: ${name}.`, 'info');
    window.GT2D_SAVE.save(scene);
  }

  function getCurrentJobTask(player) {
    if (!player.activeJob) return null;
    return player.activeJob.tasks[player.activeJob.stepIdx] || null;
  }

  function completeJob(scene) {
    const p = scene.player;
    const job = p.activeJob;
    if (!job) return;
    const pay = Math.round(job.pay * (p.charId === 'sofia' ? 1.15 : 1.0));
    addCash(p, pay, `Trabalho concluído (${job.name})`);
    p.activeJob = null;
    recordMissionEvent(scene, 'complete_job', job.id);
    window.GT2D_SAVE.save(scene);
  }

  function tryJobInteract(scene) {
    const p = scene.player;
    const task = getCurrentJobTask(p);
    if (!task || task.kind === 'fish' || Math.abs(p.x - task.x) > 105) return false;
    if (task.kind === 'veh_interact' && !p.inVehicle) {
      window.GT2D_UI.toast('Você precisa estar dentro de um veículo para esta etapa!', 'bad');
      return true;
    }
    p.activeJob.stepIdx++;
    window.GT2D_AUDIO.playCollect();
    if (p.activeJob.stepIdx >= p.activeJob.tasks.length) completeJob(scene);
    else {
      window.GT2D_UI.toast(`Etapa concluída! Próxima: ${getCurrentJobTask(p).label}`, 'good');
      window.GT2D_SAVE.save(scene);
    }
    return true;
  }

  function getActiveMissionStep(player) {
    if (!player.activeMissionId) return null;
    const m = CFG.MISSIONS.find((x) => x.id === player.activeMissionId);
    if (!m || player.completedMissions.includes(m.id)) return null;
    const idx = player.missionProgress[m.id] || 0;
    return { mission: m, step: m.steps[idx] || null, idx };
  }

  function recordMissionEvent(scene, eventName, param = null) {
    const p = scene.player;
    CFG.MISSIONS.forEach((m) => {
      if (p.completedMissions.includes(m.id)) return;
      const idx = p.missionProgress[m.id] || 0;
      const step = m.steps[idx];
      if (!step || step.event !== eventName) return;

      let matched = false;
      if (step.param === null) matched = true;
      else if (typeof step.param === 'number') matched = (typeof param === 'number' && param >= step.param);
      else matched = (param === step.param);

      if (matched) {
        p.missionProgress[m.id] = idx + 1;
        if (p.missionProgress[m.id] >= m.steps.length) {
          p.completedMissions.push(m.id);
          addCash(p, m.reward, `Missão concluída: ${m.title}`);
          window.GT2D_AUDIO.playCollect();
          if (p.activeMissionId === m.id) {
            const next = CFG.MISSIONS.find((x) => !p.completedMissions.includes(x.id));
            p.activeMissionId = next ? next.id : null;
          }
        } else if (p.activeMissionId === m.id) {
          window.GT2D_UI.toast(`Etapa de missão concluída: ${m.steps[idx + 1].label}`, 'good');
        }
        window.GT2D_SAVE.save(scene);
      }
    });
  }

  function startRace(scene, raceId) {
    const race = CFG.RACES.find((r) => r.id === raceId);
    if (!race) return;
    const p = scene.player;
    if (scene.interior && scene.interior.active) window.GT2D_INTERIORS.exit(scene);

    if (!p.inVehicle) {
      const car = p.fleet.find((f) => CFG.VEHICLES[f.typeId].cat !== 'boat');
      if (car) {
        retrieveVehicle(scene, car.uid, race.startX);
        const inst = scene.vehicles.find((v) => v.uid === car.uid);
        if (inst) { inst.x = race.startX; p.x = race.startX; p.inVehicle = inst; inst.driver = 'player'; scene.playerSprite.setVisible(false); }
      } else p.x = race.startX;
    } else { p.inVehicle.x = race.startX; p.inVehicle.vx = 0; p.x = race.startX; }

    p.activeRace = { id: race.id, name: race.name, checkpoints: race.checkpoints, cpIdx: 0, elapsed: 0, timeLimit: race.timeLimit, reward: race.reward };
    window.GT2D_AUDIO.playHorn();
    window.GT2D_UI.toast(`🏁 LARGADA! ${race.name} — Passe pelos checkpoints antes de ${race.timeLimit}s!`, 'good');
  }

  function updateRace(scene, dt) {
    const p = scene.player, r = p.activeRace;
    if (!r) return;
    r.elapsed += dt;
    if (r.elapsed >= r.timeLimit) { window.GT2D_AUDIO.playError(); window.GT2D_UI.toast(`⏱ Tempo esgotado na corrida ${r.name}!`, 'bad'); p.activeRace = null; return; }
    if (Math.abs(p.x - r.checkpoints[r.cpIdx]) < 95) {
      r.cpIdx++; window.GT2D_AUDIO.playCollect();
      if (r.cpIdx >= r.checkpoints.length) {
        const finalTime = Number(r.elapsed.toFixed(1));
        if (!p.completedRaces.includes(r.id)) p.completedRaces.push(r.id);
        if (!p.bestRaceTimes[r.id] || finalTime < p.bestRaceTimes[r.id]) p.bestRaceTimes[r.id] = finalTime;
        addCash(p, r.reward, `🏆 Vitória em ${r.name} (${finalTime}s)`);
        p.activeRace = null; recordMissionEvent(scene, 'finish_race', r.id); window.GT2D_SAVE.save(scene);
      } else window.GT2D_UI.toast(`Checkpoint ${r.cpIdx}/${r.checkpoints.length}!`, 'good');
    }
  }

  function triggerHeist(scene, building) {
    const p = scene.player;
    window.GT2D_AUDIO.playAlarm();
    addCash(p, building.loot || 1000, `Assalto fictício concluído em ${building.name}`);
    addWanted(scene, building.type === 'banco' || building.type === 'joalheria' ? 3 : 2);
    window.GT2D_UI.toast('🚨 ALARME DISPARADO! A Polícia IA está patrulhando atrás de você!', 'bad');
    window.GT2D_UI.closeModal();
  }

  function addWanted(scene, stars) {
    const p = scene.player;
    p.wanted = Math.min(5, p.wanted + stars);
    p.wantedTimer = 30 + p.wanted * 9;
    window.GT2D_AUDIO.setPoliceSiren(true);
    const activeCops = scene.vehicles.filter((v) => v.isPolice && v !== p.inVehicle && Math.abs(v.x - p.x) < 2200);
    if (activeCops.length < Math.min(2, p.wanted)) {
      const desiredX = Math.max(150, Math.min(CFG.WORLD_WIDTH - 150, p.x + (p.facing > 0 ? -580 : 580)));
      const spawnX = window.GT2D_WORLD.findSafeVehicleSpawnX(scene, desiredX, 82, false);
      const cop = window.GT2D_ENTITIES.createVehicleInstance(scene, 'viatura', spawnX, true, true);
      cop.policeState = 'chase'; scene.vehicles.push(cop);
    }
  }

  function arrestPlayer(scene) {
    const p = scene.player;
    const fine = Math.min(p.cash, 350 * p.wanted);
    p.cash -= fine; p.wanted = 0; p.wantedTimer = 0;
    window.GT2D_AUDIO.setPoliceSiren(false);
    if (p.inVehicle) scene.exitVehicle();
    if (scene.interior && scene.interior.active) window.GT2D_INTERIORS.exit(scene);
    p.x = 1970; p.y = CFG.GROUND_Y - 20; p.vx = 0; p.vy = 0;
    window.GT2D_UI.openJailModal(fine); window.GT2D_SAVE.save(scene);
  }

  function doFishing(scene) {
    const p = scene.player;
    if (!p.inventory.vara_pesca || p.inventory.vara_pesca <= 0) { window.GT2D_UI.toast('Compre uma Vara de Pesca no Mercado para pescar!', 'bad'); return; }
    if (p.energy < 10) { window.GT2D_UI.toast('Sem energia para pescar! Coma ou descanse.', 'bad'); return; }
    p.energy = Math.max(0, p.energy - 10);
    window.GT2D_AUDIO.playSplash();
    const fishes = [{ name: 'Sardinha Prateada', val: 85 }, { name: 'Robalo Tropical', val: 165 }, { name: 'Dourado do Mar', val: 290 }, { name: 'Atum Gigante', val: 460 }];
    const caught = fishes[Math.floor(Math.random() * fishes.length)];
    p.fishCaught++; addCash(p, caught.val, `Pescou ${caught.name}`);
    recordMissionEvent(scene, 'catch_fish', p.fishCaught);
    const task = getCurrentJobTask(p);
    if (task && task.kind === 'fish') {
      task.progress = (task.progress || 0) + 1;
      task.label = `Pesque 3 peixes na Praia Tropical ou Canal [E] (${task.progress}/${task.needed})`;
      if (task.progress >= task.needed) completeJob(scene);
    }
    window.GT2D_SAVE.save(scene);
  }

  function checkDailyRent(scene) {
    const p = scene.player;
    if (!p.rentedProperties || p.rentedProperties.length === 0) return;
    const day = Math.floor(scene.totalDaysElapsed || 0);
    if (day > (p.lastRentDay || 0)) {
      p.lastRentDay = day;
      let totalRent = 0;
      p.rentedProperties.forEach((pid) => { const pr = CFG.PROPERTIES.find((x) => x.id === pid); if (pr) totalRent += pr.rent; });
      if (totalRent > 0) {
        if (p.bank >= totalRent) {
          p.bank -= totalRent;
          p.transactions.unshift({ text: 'Débito aluguel diário', val: `-R$ ${totalRent}`, time: scene.getFormattedTime() });
          window.GT2D_UI.toast(`Aluguel diário debitado: R$ ${totalRent}`, 'info');
        } else if (p.cash >= totalRent) {
          p.cash -= totalRent; window.GT2D_UI.toast(`Aluguel diário pago: R$ ${totalRent}`, 'info');
        } else { p.rentedProperties = []; window.GT2D_UI.toast('Aluguel não pago! Contrato encerrado.', 'bad'); }
      }
    }
  }

  return {
    addCash, spendCash, bankDeposit, bankWithdraw, useItem,
    buyVehicle, getGarageCount, storeVehicleInGarage, retrieveVehicle,
    startJob, cancelJob, getCurrentJobTask, tryJobInteract,
    getActiveMissionStep, recordMissionEvent, startRace, updateRace,
    triggerHeist, addWanted, arrestPlayer, doFishing, checkDailyRent
  };
})();
