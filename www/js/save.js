// GT2D V3 — Sistema de Salvamento Completo
window.GT2D_SAVE = (function () {
  const KEY = 'gt2d_grand_town_save_v3';
  const SETTINGS_KEY = 'gt2d_settings_v3';
  let lastSavedAt = null;

  function hasSave() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }

  function syncFleetFromWorld(scene) {
    const p = scene.player;
    if (!p || !Array.isArray(p.fleet)) return;
    p.fleet.forEach((fv) => {
      const worldV = scene.vehicles.find((v) => v.uid === fv.uid);
      if (worldV) {
        fv.location = 'world'; fv.garagePropId = null;
        fv.x = Math.round(worldV.x); fv.y = Math.round(worldV.y); fv.facing = worldV.facing;
        fv.fuel = Math.round(worldV.fuel * 10) / 10; fv.hp = Math.round(worldV.hp);
      }
    });
  }

  function save(scene, silent = true) {
    if (!scene || !scene.player) return { ok: false, error: 'Cena indisponível' };
    syncFleetFromWorld(scene);
    const p = scene.player;
    const payload = {
      version: 3, savedAt: Date.now(),
      x: Math.round(p.x), y: Math.round(p.y), facing: p.facing, inWater: !!p.inWater, interiorBuildingId: p.interiorBuildingId || null,
      hp: p.hp, maxHp: p.maxHp, energy: p.energy, cash: p.cash, bank: p.bank, transactions: p.transactions.slice(0, 25),
      wanted: p.wanted, wantedTimer: p.wantedTimer,
      charId: p.charId, unlockedChars: p.unlockedChars, outfitId: p.outfitId, unlockedOutfits: p.unlockedOutfits, hairId: p.hairId, unlockedHairs: p.unlockedHairs,
      inventory: p.inventory, fleet: p.fleet, ownedProperties: p.ownedProperties, rentedProperties: p.rentedProperties, propertyDecor: p.propertyDecor,
      completedMissions: p.completedMissions, activeMissionId: p.activeMissionId, missionProgress: p.missionProgress,
      completedRaces: p.completedRaces, bestRaceTimes: p.bestRaceTimes, activeJob: p.activeJob,
      collectibles: p.collectibles, fishCaught: p.fishCaught, lastRentDay: p.lastRentDay || 0,
      gameMinutes: scene.gameMinutes, weather: scene.weather
    };
    try {
      localStorage.setItem(KEY, JSON.stringify(payload));
      lastSavedAt = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      if (!silent && window.GT2D_UI) window.GT2D_UI.toast(`Progresso salvo (${lastSavedAt})! 💾`, 'good');
      return { ok: true, time: lastSavedAt };
    } catch (e) {
      if (window.GT2D_UI) window.GT2D_UI.toast('⚠ Falha ao salvar progresso! Verifique o espaço do navegador.', 'bad');
      return { ok: false, error: String(e) };
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!Array.isArray(data.fleet)) data.fleet = [];
      if (!Array.isArray(data.rentedProperties)) data.rentedProperties = [];
      if (!data.missionProgress) data.missionProgress = {};
      if (!Array.isArray(data.completedRaces)) data.completedRaces = [];
      if (!data.bestRaceTimes) data.bestRaceTimes = {};
      return data;
    } catch (e) { return null; }
  }

  function saveSettings(settings) { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); return true; } catch (e) { return false; } }
  function loadSettings() {
    const def = { volume: 0.7, controlScale: 1.0, controlOffsetY: 12 };
    try { const raw = localStorage.getItem(SETTINGS_KEY); return raw ? Object.assign(def, JSON.parse(raw)) : def; } catch (e) { return def; }
  }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function getLastSavedAt() { return lastSavedAt; }

  return { hasSave, save, load, clear, saveSettings, loadSettings, getLastSavedAt, syncFleetFromWorld };
})();
