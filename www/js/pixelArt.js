// GT2D v2 — Gerador Procedural de Sprites Pixel Art Realistas com Sombreamento e Detalhes
window.GT2D_PIXELART = (function () {
  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  function makeTex(scene, key, w, h, drawFn) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const tex = scene.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, w, h);
    tex.refresh();
    return key;
  }

  // Gera sprite detalhado de personagem com contorno sutil e sombreamento
  function buildCharacterTextures(scene, prefix, style) {
    const poses = ['idle', 'walk1', 'walk2', 'crouch', 'jump', 'swim'];
    poses.forEach((pose) => {
      makeTex(scene, `${prefix}_${pose}`, 26, 40, (ctx) => {
        const yOff = pose === 'crouch' ? 8 : (pose === 'swim' ? 11 : 0);

        // Pernas e tênis com sombreamento
        if (pose !== 'swim') {
          const legL = pose === 'walk1' ? -3 : (pose === 'walk2' ? 3 : 0);
          const legR = -legL;
          const legH = pose === 'crouch' ? 7 : 11;
          const legY = 24 + (pose === 'crouch' ? 4 : 0);

          // Perna traseira (mais escura)
          px(ctx, 8 + legL, legY, 4, legH, style.pants);
          px(ctx, 8 + legL, legY, 4, legH, 'rgba(0,0,0,0.22)');
          px(ctx, 7 + legL, legY + legH - 2, 6, 3, '#0f172a');
          px(ctx, 8 + legL, legY + legH, 5, 1, '#e2e8f0'); // sola

          // Perna frontal
          px(ctx, 14 + legR, legY, 4, legH, style.pants);
          px(ctx, 16 + legR, legY, 2, legH, 'rgba(255,255,255,0.12)');
          px(ctx, 14 + legR, legY + legH - 2, 6, 3, '#1e293b');
          px(ctx, 15 + legR, legY + legH, 5, 1, '#f8fafc');
        } else {
          // Espuma e ondas de natação
          px(ctx, 2, 27, 22, 4, 'rgba(56,189,248,0.85)');
          px(ctx, 5, 29, 16, 2, '#e0f2fe');
        }

        // Tronco / Camisa com volume e dobras
        px(ctx, 7, 13 + yOff, 12, 12, style.shirt);
        px(ctx, 7, 13 + yOff, 3, 12, 'rgba(0,0,0,0.24)');
        px(ctx, 16, 13 + yOff, 3, 12, 'rgba(255,255,255,0.18)');
        px(ctx, 10, 13 + yOff, 6, 2, '#f8fafc'); // gola
        px(ctx, 7, 23 + yOff, 12, 2, '#0f172a'); // cinto
        px(ctx, 12, 23 + yOff, 2, 2, '#facc15'); // fivela

        // Braços articulados
        const armSwing = pose === 'walk1' ? 2 : (pose === 'walk2' ? -2 : 0);
        px(ctx, 4, 14 + yOff + armSwing, 3, 9, style.shirt);
        px(ctx, 4, 14 + yOff + armSwing, 3, 9, 'rgba(0,0,0,0.18)');
        px(ctx, 4, 22 + yOff + armSwing, 3, 3, style.skin);

        px(ctx, 19, 14 + yOff - armSwing, 3, 9, style.shirt);
        px(ctx, 20, 14 + yOff - armSwing, 2, 9, 'rgba(255,255,255,0.15)');
        px(ctx, 19, 22 + yOff - armSwing, 3, 3, style.skin);

        // Pescoço e Cabeça com sombra facial
        px(ctx, 11, 11 + yOff, 4, 3, style.skin);
        px(ctx, 11, 12 + yOff, 4, 1, 'rgba(0,0,0,0.2)');
        px(ctx, 8, 3 + yOff, 10, 10, style.skin);
        px(ctx, 8, 3 + yOff, 2, 10, 'rgba(0,0,0,0.16)');
        px(ctx, 16, 3 + yOff, 2, 10, 'rgba(255,255,255,0.14)');

        // Olho com brilho e sobrancelha
        px(ctx, 14, 6 + yOff, 3, 1, style.hair);
        px(ctx, 14, 7 + yOff, 2, 2, '#0f172a');
        px(ctx, 15, 7 + yOff, 1, 1, '#ffffff');
        // Boca sutil
        px(ctx, 14, 11 + yOff, 2, 1, 'rgba(120,40,40,0.55)');

        // Cabelo com volume e brilho
        px(ctx, 7, 1 + yOff, 12, 4, style.hair);
        px(ctx, 7, 3 + yOff, 3, 6, style.hair);
        px(ctx, 16, 2 + yOff, 3, 3, style.hair);
        px(ctx, 10, 2 + yOff, 5, 1, 'rgba(255,255,255,0.25)');
      });
    });
  }

  // Gera sprite Pixel Art realista para cada um dos 21 veículos
  function buildAllVehicles(scene) {
    Object.values(window.GT2D_CONFIG.VEHICLES).forEach((v) => {
      makeTex(scene, `veh_${v.id}`, v.w, v.h, (ctx, w, h) => {
        if (v.cat === 'boat') {
          // Casco com sombreamento 3D e linha d'água
          px(ctx, 4, h - 14, w - 12, 11, v.color);
          px(ctx, 4, h - 14, w - 12, 3, 'rgba(255,255,255,0.28)');
          px(ctx, w - 12, h - 14, 10, 7, v.color);
          px(ctx, 6, h - 5, w - 18, 4, '#1e3a8a');
          px(ctx, 10, h - 17, w - 26, 3, '#ef4444');
          if (v.type === 'boat_fast') {
            px(ctx, 24, h - 23, 28, 9, '#0f172a');
            px(ctx, 30, h - 21, 20, 6, '#38bdf8');
            px(ctx, 34, h - 21, 5, 6, 'rgba(255,255,255,0.45)');
            px(ctx, 5, h - 18, 12, 7, '#334155');
          } else {
            px(ctx, 18, h - 29, 30, 15, '#f8fafc');
            px(ctx, 18, h - 29, 30, 3, '#cbd5e1');
            px(ctx, 26, h - 25, 16, 8, '#38bdf8');
            px(ctx, 30, h - 25, 4, 8, 'rgba(255,255,255,0.4)');
            px(ctx, 56, h - 28, 2, 16, '#78350f');
          }
          return;
        }

        if (v.cat === 'moto' || v.cat === 'bike') {
          drawWheel(ctx, 10, h - 8, 7);
          drawWheel(ctx, w - 10, h - 8, 7);
          if (v.cat === 'bike') {
            px(ctx, 12, h - 14, w - 24, 3, v.color);
            px(ctx, 18, h - 20, 3, 10, v.color);
            px(ctx, w - 16, h - 22, 3, 14, '#cbd5e1');
            px(ctx, 15, h - 21, 8, 3, '#0f172a');
          } else {
            px(ctx, 10, h - 18, w - 20, 8, v.color);
            px(ctx, 12, h - 18, w - 24, 2, 'rgba(255,255,255,0.3)');
            px(ctx, 16, h - 22, 14, 5, '#0f172a');
            px(ctx, w - 18, h - 24, 8, 8, v.color);
            px(ctx, w - 10, h - 20, 4, 4, '#fef08a');
            px(ctx, 8, h - 11, 12, 3, '#94a3b8'); // escapamento
            if (v.type === 'delivery') {
              px(ctx, 2, h - 28, 14, 12, '#ef4444');
              px(ctx, 5, h - 24, 8, 4, '#facc15');
            }
          }
          return;
        }

        const wheelR = v.cat === 'heavy' ? 8 : 6;
        const bodyTop = v.cat === 'heavy' ? 4 : (v.type === 'super' || v.type === 'sport' ? 10 : 8);

        if (v.type === 'truck') {
          px(ctx, 2, 4, w - 42, h - 16, '#e2e8f0');
          px(ctx, 2, 4, w - 42, 4, '#ffffff');
          px(ctx, 2, h - 16, w - 42, 4, 'rgba(0,0,0,0.18)');
          px(ctx, 4, 10, w - 46, 5, '#2563eb');
          px(ctx, w - 38, 12, 34, h - 24, v.color);
          px(ctx, w - 38, 12, 34, 3, 'rgba(255,255,255,0.22)');
          px(ctx, w - 22, 16, 14, 12, '#38bdf8');
          px(ctx, w - 18, 16, 4, 12, 'rgba(255,255,255,0.45)');
        } else if (v.type === 'bus') {
          px(ctx, 3, 4, w - 6, h - 14, v.color);
          px(ctx, 3, 4, w - 6, 3, 'rgba(255,255,255,0.25)');
          px(ctx, 3, h - 18, w - 6, 4, '#facc15');
          for (let wx = 10; wx < w - 26; wx += 18) {
            px(ctx, wx, 10, 14, 14, '#0f172a');
            px(ctx, wx + 1, 11, 12, 12, '#38bdf8');
            px(ctx, wx + 2, 11, 3, 12, 'rgba(255,255,255,0.35)');
          }
          px(ctx, w - 18, 10, 12, 16, '#7dd3fc');
        } else if (v.type === 'pickup') {
          px(ctx, 3, 14, w - 6, h - 22, v.color);
          px(ctx, 3, 14, w - 6, 3, 'rgba(255,255,255,0.22)');
          px(ctx, 32, 4, 28, 12, v.color);
          px(ctx, 38, 6, 18, 9, '#38bdf8');
          px(ctx, 42, 6, 4, 9, 'rgba(255,255,255,0.42)');
          px(ctx, 5, 11, 26, 4, '#334155');
        } else if (v.type === 'van' || v.type === 'ambulance') {
          px(ctx, 3, 5, w - 8, h - 14, v.color);
          px(ctx, 3, 5, w - 8, 3, 'rgba(255,255,255,0.35)');
          px(ctx, w - 28, 8, 18, 13, '#38bdf8');
          px(ctx, w - 24, 8, 4, 13, 'rgba(255,255,255,0.4)');
          if (v.type === 'ambulance') {
            px(ctx, 3, h - 18, w - 8, 4, '#ef4444');
            px(ctx, 24, 11, 14, 4, '#ef4444');
            px(ctx, 29, 6, 4, 14, '#ef4444');
            px(ctx, w - 34, 1, 10, 4, '#ef4444');
          }
        } else {
          // Carros gerais com brilho metálico e profundidade
          px(ctx, 3, bodyTop + 6, w - 6, h - bodyTop - 13, v.color);
          px(ctx, 5, bodyTop + 6, w - 10, 3, 'rgba(255,255,255,0.28)'); // reflexo superior
          px(ctx, 3, h - 12, w - 6, 4, 'rgba(0,0,0,0.25)'); // sombra inferior da lataria

          const cabX = v.type === 'luxury' ? 18 : 16;
          const cabW = w - 38;
          px(ctx, cabX, bodyTop, cabW, 10, v.color);
          px(ctx, cabX + 2, bodyTop, cabW - 4, 2, 'rgba(255,255,255,0.28)');
          px(ctx, cabX + 4, bodyTop + 2, cabW - 8, 7, '#0c4a6e');
          px(ctx, cabX + 5, bodyTop + 3, cabW - 10, 6, '#38bdf8');
          px(ctx, cabX + 8, bodyTop + 3, 5, 6, 'rgba(255,255,255,0.45)'); // reflexo no vidro
          px(ctx, cabX + Math.floor(cabW / 2), bodyTop + 2, 2, 7, v.color);

          // Maçaneta
          px(ctx, cabX + Math.floor(cabW / 2) + 4, bodyTop + 12, 4, 2, '#0f172a');

          if (v.type === 'police') {
            px(ctx, 20, bodyTop + 6, w - 42, h - bodyTop - 13, '#f8fafc');
            px(ctx, cabX + 12, bodyTop - 3, 8, 3, '#ef4444');
            px(ctx, cabX + 20, bodyTop - 3, 8, 3, '#3b82f6');
          } else if (v.type === 'taxi') {
            px(ctx, cabX + 14, bodyTop - 4, 12, 4, '#0f172a');
            px(ctx, cabX + 16, bodyTop - 3, 8, 2, '#fef08a');
            px(ctx, 8, bodyTop + 12, w - 16, 3, '#0f172a');
          } else if (v.type === 'super' || v.type === 'sport') {
            px(ctx, 2, bodyTop + 3, 10, 3, '#0f172a');
            px(ctx, 10, bodyTop + 10, w - 20, 2, '#f8fafc');
          }
        }

        // Faróis, lanternas, para-choque e escapamento
        px(ctx, w - 6, h - 16, 4, 4, '#fef08a');
        px(ctx, 2, h - 16, 4, 4, '#ef4444');
        px(ctx, 2, h - 10, w - 4, 3, '#1e293b');
        px(ctx, 0, h - 9, 3, 2, '#64748b');

        // Caixa de roda escura + rodas detalhadas
        drawWheel(ctx, 16, h - wheelR - 1, wheelR);
        drawWheel(ctx, w - 18, h - wheelR - 1, wheelR);
        if (v.type === 'truck') drawWheel(ctx, 34, h - wheelR - 1, wheelR);
      });
    });
  }

  function drawWheel(ctx, cx, cy, r) {
    px(ctx, cx - r - 1, cy - r - 1, (r + 1) * 2, r + 2, 'rgba(0,0,0,0.45)');
    px(ctx, cx - r, cy - r, r * 2, r * 2, '#090d16');
    px(ctx, cx - r + 2, cy - r + 2, (r - 2) * 2, (r - 2) * 2, '#94a3b8');
    px(ctx, cx - 2, cy - 2, 4, 4, '#334155');
    px(ctx, cx - 1, cy - 1, 2, 2, '#f8fafc');
  }

  function buildWorldProps(scene) {
    // Árvore urbana detalhada com sombra na copa
    makeTex(scene, 'prop_tree_urban', 48, 76, (ctx) => {
      px(ctx, 20, 42, 8, 34, '#78350f');
      px(ctx, 20, 42, 3, 34, '#451a03');
      px(ctx, 24, 42, 2, 34, '#92400e');
      px(ctx, 6, 18, 36, 28, '#14532d');
      px(ctx, 8, 14, 32, 24, '#15803d');
      px(ctx, 12, 8, 24, 16, '#22c55e');
      px(ctx, 16, 10, 12, 8, '#4ade80');
    });

    // Palmeira tropical
    makeTex(scene, 'prop_tree_palm', 56, 88, (ctx) => {
      for (let i = 0; i < 9; i++) {
        px(ctx, 25 - Math.floor(i * 0.6), 80 - i * 7, 7, 7, i % 2 === 0 ? '#92400e' : '#78350f');
        px(ctx, 25 - Math.floor(i * 0.6), 80 - i * 7, 2, 7, '#451a03');
      }
      px(ctx, 2, 16, 22, 8, '#15803d');
      px(ctx, 24, 14, 26, 8, '#16a34a');
      px(ctx, 8, 8, 34, 8, '#22c55e');
      px(ctx, 16, 6, 18, 5, '#4ade80');
      px(ctx, 18, 22, 5, 5, '#713f12');
      px(ctx, 24, 23, 5, 5, '#713f12');
    });

    // Pinheiro rural
    makeTex(scene, 'prop_tree_pine', 44, 80, (ctx) => {
      px(ctx, 18, 58, 8, 22, '#713f12');
      px(ctx, 18, 58, 3, 22, '#451a03');
      px(ctx, 4, 42, 36, 18, '#14532d');
      px(ctx, 9, 26, 26, 18, '#166534');
      px(ctx, 14, 12, 16, 16, '#15803d');
      px(ctx, 19, 2, 6, 12, '#22c55e');
    });

    // Poste de luz
    makeTex(scene, 'prop_lamp', 24, 90, (ctx) => {
      px(ctx, 9, 12, 4, 78, '#475569');
      px(ctx, 9, 12, 2, 78, '#334155');
      px(ctx, 6, 84, 10, 6, '#1e293b');
      px(ctx, 9, 10, 14, 3, '#64748b');
      px(ctx, 16, 13, 7, 4, '#fef08a');
    });

    // Semáforos nos 3 estados reais (vermelho, amarelo, verde)
    ['red', 'yellow', 'green'].forEach((state) => {
      makeTex(scene, `prop_traffic_${state}`, 22, 84, (ctx) => {
        px(ctx, 9, 24, 4, 60, '#334155');
        px(ctx, 5, 4, 12, 26, '#0f172a');
        px(ctx, 8, 7, 6, 5, state === 'red' ? '#ef4444' : '#450a0a');
        px(ctx, 8, 14, 6, 5, state === 'yellow' ? '#facc15' : '#422006');
        px(ctx, 8, 21, 6, 5, state === 'green' ? '#22c55e' : '#052e16');
      });
    });

    // Banco de praça
    makeTex(scene, 'prop_bench', 38, 22, (ctx) => {
      px(ctx, 2, 4, 34, 5, '#b45309');
      px(ctx, 2, 4, 34, 2, '#d97706');
      px(ctx, 2, 11, 34, 4, '#92400e');
      px(ctx, 5, 15, 4, 7, '#1e293b');
      px(ctx, 29, 15, 4, 7, '#1e293b');
    });

    // Caixa Eletrônico (ATM)
    makeTex(scene, 'prop_atm', 26, 42, (ctx) => {
      px(ctx, 2, 2, 22, 40, '#1e3a8a');
      px(ctx, 2, 2, 4, 40, '#172554');
      px(ctx, 5, 5, 16, 10, '#38bdf8');
      px(ctx, 6, 18, 14, 6, '#94a3b8');
      px(ctx, 8, 27, 10, 3, '#0f172a');
    });

    // Estrela Colecionável
    makeTex(scene, 'prop_star', 20, 20, (ctx) => {
      px(ctx, 8, 1, 4, 18, '#facc15');
      px(ctx, 1, 8, 18, 4, '#facc15');
      px(ctx, 4, 4, 12, 12, '#fde047');
      px(ctx, 7, 7, 6, 6, '#ffffff');
    });

    // Partículas (chuva, faísca, fumaça, respingo)
    makeTex(scene, 'fx_rain', 2, 11, (ctx) => px(ctx, 0, 0, 2, 11, 'rgba(186,230,253,0.65)'));
    makeTex(scene, 'fx_spark', 4, 4, (ctx) => { px(ctx, 0, 0, 4, 4, '#f97316'); px(ctx, 1, 1, 2, 2, '#fef08a'); });
    makeTex(scene, 'fx_smoke', 8, 8, (ctx) => { px(ctx, 1, 1, 6, 6, 'rgba(148,163,184,0.75)'); px(ctx, 2, 2, 4, 4, 'rgba(226,232,240,0.6)'); });
    makeTex(scene, 'fx_splash', 5, 5, (ctx) => { px(ctx, 0, 0, 5, 5, '#38bdf8'); px(ctx, 1, 1, 2, 2, '#ffffff'); });

    // Nuvem Pixel Art
    makeTex(scene, 'prop_cloud', 96, 36, (ctx) => {
      px(ctx, 16, 16, 64, 16, 'rgba(255,255,255,0.85)');
      px(ctx, 28, 6, 36, 16, 'rgba(255,255,255,0.92)');
      px(ctx, 8, 22, 80, 10, 'rgba(203,213,225,0.8)');
    });
  }

  // Fachada Pixel Art com profundidade, textura de tijolos, telhado e reflexo
  function buildBuildingTexture(scene, b) {
    const key = `bld_${b.id}`;
    makeTex(scene, key, b.w, b.h, (ctx, w, h) => {
      // Base do edifício
      px(ctx, 0, 10, w, h - 10, b.color);

      // Textura sutil de andares / fachada
      for (let y = 20; y < h - 52; y += 14) {
        px(ctx, 8, y, w - 16, 1, 'rgba(0,0,0,0.08)');
      }

      // Profundidade 3D lateral (sombra esquerda + brilho direita)
      px(ctx, 0, 10, 10, h - 10, 'rgba(0,0,0,0.24)');
      px(ctx, w - 7, 10, 7, h - 10, 'rgba(255,255,255,0.14)');

      // Platibanda, telhado e detalhes (antena / caixa d'água)
      px(ctx, 0, 4, w, 10, b.roof || '#1e293b');
      px(ctx, 4, 0, w - 8, 5, b.accent || '#ffb703');
      px(ctx, 0, 14, w, 3, 'rgba(0,0,0,0.25)'); // sombra do beiral

      // Janelas detalhadas com moldura e reflexo
      const rows = Math.max(1, Math.floor((h - 68) / 30));
      const cols = Math.max(2, Math.floor((w - 28) / 28));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wx = 16 + c * 28;
          const wy = 24 + r * 28;
          if (wx + 18 < w - 10 && wy + 16 < h - 46) {
            px(ctx, wx, wy, 18, 17, '#0f172a');
            px(ctx, wx + 2, wy + 2, 14, 13, (r + c) % 3 === 0 ? '#fde047' : '#38bdf8');
            px(ctx, wx + 2, wy + 2, 4, 13, 'rgba(255,255,255,0.28)');
            px(ctx, wx - 1, wy + 16, 20, 2, 'rgba(0,0,0,0.28)'); // peitoril
          }
        }
      }

      // Letreiro / Toldo com sombra projetada na parede
      px(ctx, 6, h - 50, w - 12, 14, b.accent || '#ffb703');
      px(ctx, 8, h - 48, w - 16, 10, '#0f172a');
      px(ctx, 6, h - 36, w - 12, 4, 'rgba(0,0,0,0.3)');

      // Porta + vitrines com brilho diagonal
      const doorX = Math.floor(w / 2) - 14;
      px(ctx, doorX, h - 34, 28, 34, '#0f172a');
      px(ctx, doorX + 3, h - 31, 22, 31, '#38bdf8');
      px(ctx, doorX + 6, h - 31, 4, 31, 'rgba(255,255,255,0.32)');
      px(ctx, doorX + 13, h - 31, 2, 31, '#1e293b');
      if (w > 120) {
        px(ctx, 14, h - 30, doorX - 24, 22, '#0c4a6e');
        px(ctx, 16, h - 28, doorX - 28, 18, '#7dd3fc');
        px(ctx, doorX + 36, h - 30, w - (doorX + 50), 22, '#0c4a6e');
        px(ctx, doorX + 38, h - 28, w - (doorX + 54), 18, '#7dd3fc');
      }
    });
    return key;
  }


  function buildV3ExtraSprites(scene) {
    makeTex(scene, 'obs_crate', 32, 28, (ctx) => {
      px(ctx, 1, 1, 30, 26, '#92400e'); px(ctx, 3, 3, 26, 22, '#b45309');
      px(ctx, 1, 12, 30, 3, '#78350f'); px(ctx, 14, 1, 4, 26, '#78350f');
      px(ctx, 3, 3, 26, 2, 'rgba(255,255,255,0.2)');
    });
    makeTex(scene, 'obs_barrier', 36, 24, (ctx) => {
      px(ctx, 2, 4, 32, 10, '#f97316'); px(ctx, 8, 4, 6, 10, '#f8fafc');
      px(ctx, 20, 4, 6, 10, '#f8fafc'); px(ctx, 5, 14, 4, 10, '#334155'); px(ctx, 27, 14, 4, 10, '#334155');
    });
    makeTex(scene, 'obs_wall', 48, 30, (ctx) => {
      px(ctx, 0, 2, 48, 28, '#64748b'); px(ctx, 0, 0, 48, 4, '#cbd5e1');
      for (let y = 8; y < 28; y += 8) px(ctx, 0, y, 48, 1, '#334155');
      for (let x = 12; x < 48; x += 16) px(ctx, x, 4, 1, 24, '#334155');
    });
    makeTex(scene, 'obs_container', 96, 46, (ctx) => {
      px(ctx, 0, 2, 96, 44, '#dc2626'); px(ctx, 0, 2, 96, 4, 'rgba(255,255,255,0.22)');
      for (let x = 6; x < 92; x += 10) px(ctx, x, 6, 3, 36, 'rgba(0,0,0,0.22)');
      px(ctx, 0, 42, 96, 4, '#1e293b');
    });
    makeTex(scene, 'prop_umbrella', 56, 54, (ctx) => {
      px(ctx, 26, 20, 4, 34, '#cbd5e1'); px(ctx, 4, 10, 48, 12, '#ef4444');
      px(ctx, 14, 10, 12, 12, '#f8fafc'); px(ctx, 34, 10, 12, 12, '#f8fafc'); px(ctx, 12, 4, 32, 6, '#dc2626');
    });
    makeTex(scene, 'prop_bush', 38, 20, (ctx) => {
      px(ctx, 4, 8, 30, 12, '#15803d'); px(ctx, 8, 3, 22, 10, '#22c55e');
      px(ctx, 12, 6, 4, 4, '#f472b6'); px(ctx, 22, 8, 4, 4, '#facc15');
    });
    makeTex(scene, 'prop_sign', 24, 52, (ctx) => {
      px(ctx, 10, 16, 4, 36, '#64748b'); px(ctx, 3, 2, 18, 16, '#eab308');
      px(ctx, 5, 4, 14, 12, '#0f172a'); px(ctx, 7, 8, 10, 4, '#fef08a');
    });
    makeTex(scene, 'prop_crane', 110, 170, (ctx) => {
      px(ctx, 16, 20, 14, 150, '#eab308'); px(ctx, 16, 20, 4, 150, '#ca8a04');
      px(ctx, 8, 14, 96, 12, '#eab308'); px(ctx, 82, 26, 2, 70, '#cbd5e1'); px(ctx, 74, 94, 18, 10, '#334155');
    });
    makeTex(scene, 'int_door', 44, 72, (ctx) => {
      px(ctx, 2, 2, 40, 70, '#1e293b'); px(ctx, 6, 6, 32, 66, '#0ea5e9');
      px(ctx, 8, 8, 10, 62, 'rgba(255,255,255,0.28)'); px(ctx, 32, 36, 4, 8, '#facc15');
    });
    makeTex(scene, 'int_counter', 96, 36, (ctx) => {
      px(ctx, 0, 4, 96, 32, '#78350f'); px(ctx, 0, 0, 96, 6, '#e2e8f0'); px(ctx, 4, 10, 88, 22, '#92400e');
    });
    makeTex(scene, 'int_shelf', 64, 68, (ctx) => {
      px(ctx, 2, 2, 60, 66, '#475569');
      for (let y = 14; y < 60; y += 16) {
        px(ctx, 6, y, 52, 4, '#cbd5e1'); px(ctx, 8, y - 9, 10, 9, '#ef4444');
        px(ctx, 22, y - 10, 10, 10, '#22c55e'); px(ctx, 36, y - 8, 10, 8, '#38bdf8'); px(ctx, 48, y - 9, 8, 9, '#facc15');
      }
    });
    makeTex(scene, 'int_table', 58, 30, (ctx) => {
      px(ctx, 2, 6, 54, 6, '#b45309'); px(ctx, 8, 12, 6, 18, '#78350f'); px(ctx, 44, 12, 6, 18, '#78350f');
    });
    makeTex(scene, 'int_bed', 72, 32, (ctx) => {
      px(ctx, 0, 8, 72, 24, '#78350f'); px(ctx, 4, 10, 64, 14, '#e2e8f0');
      px(ctx, 4, 6, 18, 8, '#f8fafc'); px(ctx, 24, 10, 44, 14, '#3b82f6');
    });
    makeTex(scene, 'int_sofa', 68, 32, (ctx) => {
      px(ctx, 2, 6, 64, 24, '#7c3aed'); px(ctx, 6, 14, 56, 12, '#8b5cf6'); px(ctx, 2, 28, 64, 4, '#1e293b');
    });
    makeTex(scene, 'int_tv', 54, 46, (ctx) => {
      px(ctx, 4, 2, 46, 30, '#0f172a'); px(ctx, 7, 5, 40, 24, '#38bdf8');
      px(ctx, 20, 32, 14, 4, '#475569'); px(ctx, 10, 36, 34, 10, '#334155');
    });
    makeTex(scene, 'int_vault', 66, 74, (ctx) => {
      px(ctx, 2, 2, 62, 72, '#334155'); px(ctx, 6, 6, 54, 64, '#64748b');
      px(ctx, 22, 26, 22, 22, '#0f172a'); px(ctx, 26, 30, 14, 14, '#facc15');
    });
    makeTex(scene, 'int_pc', 56, 44, (ctx) => {
      px(ctx, 4, 22, 48, 22, '#1e293b'); px(ctx, 12, 4, 32, 18, '#0f172a'); px(ctx, 14, 6, 28, 14, '#a855f7');
    });
    makeTex(scene, 'int_pool', 78, 34, (ctx) => {
      px(ctx, 2, 8, 74, 14, '#78350f'); px(ctx, 6, 10, 66, 8, '#16a34a');
      px(ctx, 8, 22, 6, 12, '#451a03'); px(ctx, 64, 22, 6, 12, '#451a03');
    });
  }

  return {
    buildCharacterTextures,
    buildAllVehicles,
    buildWorldProps,
    buildBuildingTexture,
    buildV3ExtraSprites
  };
})();
