// GT2D V3 — Grand Town 2D | Configurações Globais e Banco de Dados Completo
window.GT2D_CONFIG = {
  WORLD_WIDTH: 25200,
  GROUND_Y: 460,
  WATER_Y: 492,
  GRAVITY: 980,

  ISLANDS: [
    { id: 'central',     name: 'Ilha Central',     x1: 0,     x2: 3400,  theme: 'urban',      skyTint: 0x3b82f6, ground: '#475569', grass: '#334155', desc: 'Centro comercial, bancos, lojas e grandes avenidas.' },
    { id: 'residencial', name: 'Ilha Residencial', x1: 3800,  x2: 7000,  theme: 'suburb',     skyTint: 0x60a5fa, ground: '#64748b', grass: '#22c55e', desc: 'Casas, condomínios, apartamentos e parques.' },
    { id: 'industrial',  name: 'Ilha Industrial',  x1: 7400,  x2: 10600, theme: 'industrial', skyTint: 0x64748b, ground: '#3f3f46', grass: '#52525b', desc: 'Fábricas, galpões, depósitos e oficinas.' },
    { id: 'tropical',    name: 'Ilha Tropical',    x1: 11000, x2: 14200, theme: 'tropical',   skyTint: 0x06b6d4, ground: '#eab308', grass: '#10b981', desc: 'Praias douradas, hotéis, quiosques e mar azul.' },
    { id: 'rural',       name: 'Ilha Rural',       x1: 14600, x2: 17800, theme: 'rural',      skyTint: 0x38bdf8, ground: '#92400e', grass: '#65a30d', desc: 'Fazendas, plantações, estradas de terra e vilas.' },
    { id: 'portuaria',   name: 'Ilha Portuária',   x1: 18200, x2: 21400, theme: 'port',       skyTint: 0x475569, ground: '#4b5563', grass: '#374151', desc: 'Porto marítimo, navios, guindastes e armazéns.' },
    { id: 'luxo',        name: 'Ilha de Luxo',     x1: 21800, x2: 25200, theme: 'luxury',     skyTint: 0x818cf8, ground: '#94a3b8', grass: '#059669', desc: 'Mansões exclusivas, joalherias e superesportivos.' }
  ],

  BOAT_DOCKS: [
    { id: 'dock_1', name: 'Canal Central–Residencial',    x: 3600 },
    { id: 'dock_2', name: 'Canal Residencial–Industrial', x: 7200 },
    { id: 'dock_3', name: 'Canal Industrial–Tropical',    x: 10800 },
    { id: 'dock_4', name: 'Canal Tropical–Rural',         x: 14400 },
    { id: 'dock_5', name: 'Canal Rural–Portuária',        x: 18000 },
    { id: 'dock_6', name: 'Canal Portuária–Luxo',         x: 21600 }
  ],

  VEHICLES: {
    popular:     { id: 'popular',     name: 'Compacto Urbano',    cat: 'car',   price: 3500,  maxSpeed: 315, accel: 270, brake: 430, hp: 100, w: 68, h: 32, color: '#ef4444', type: 'hatch',     sound: 'car' },
    seda:        { id: 'seda',        name: 'Sedã Executivo',     cat: 'car',   price: 6500,  maxSpeed: 365, accel: 310, brake: 470, hp: 120, w: 78, h: 32, color: '#3b82f6', type: 'sedan',     sound: 'car' },
    esportivo:   { id: 'esportivo',   name: 'GT Coupé',           cat: 'car',   price: 18000, maxSpeed: 465, accel: 430, brake: 550, hp: 115, w: 80, h: 28, color: '#f97316', type: 'sport',     sound: 'sport' },
    supercar:    { id: 'supercar',    name: 'Hyperion V12',       cat: 'car',   price: 55000, maxSpeed: 570, accel: 550, brake: 640, hp: 110, w: 84, h: 26, color: '#eab308', type: 'super',     sound: 'sport' },
    suv:         { id: 'suv',         name: 'SUV Explorer',       cat: 'car',   price: 14000, maxSpeed: 355, accel: 290, brake: 460, hp: 165, w: 84, h: 38, color: '#10b981', type: 'suv',       sound: 'car' },
    pickup:      { id: 'pickup',      name: 'Caminhonete 4x4',    cat: 'car',   price: 12500, maxSpeed: 345, accel: 295, brake: 440, hp: 170, w: 86, h: 36, color: '#78350f', type: 'pickup',    sound: 'heavy' },
    antigo:      { id: 'antigo',      name: 'Clássico 1968',      cat: 'car',   price: 9000,  maxSpeed: 305, accel: 235, brake: 370, hp: 130, w: 80, h: 32, color: '#ec4899', type: 'classic',   sound: 'car' },
    luxo:        { id: 'luxo',        name: 'Limousine Imperial', cat: 'car',   price: 42000, maxSpeed: 415, accel: 335, brake: 510, hp: 180, w: 102,h: 34, color: '#1e293b', type: 'luxury',    sound: 'car' },
    taxi:        { id: 'taxi',        name: 'Táxi da Cidade',     cat: 'car',   price: 8000,  maxSpeed: 360, accel: 315, brake: 480, hp: 130, w: 78, h: 34, color: '#facc15', type: 'taxi',      sound: 'car' },
    moto_sport:  { id: 'moto_sport',  name: 'Moto Ninja 1000',    cat: 'moto',  price: 15000, maxSpeed: 505, accel: 530, brake: 560, hp: 75,  w: 52, h: 28, color: '#dc2626', type: 'moto_sport',sound: 'moto' },
    moto_comum:  { id: 'moto_comum',  name: 'Moto Urbana 160',    cat: 'moto',  price: 2800,  maxSpeed: 345, accel: 365, brake: 450, hp: 80,  w: 50, h: 28, color: '#2563eb', type: 'moto',      sound: 'moto' },
    scooter:     { id: 'scooter',     name: 'Scooter Elétrica',   cat: 'moto',  price: 1600,  maxSpeed: 245, accel: 295, brake: 410, hp: 70,  w: 44, h: 26, color: '#14b8a6', type: 'scooter',   sound: 'electric' },
    moto_entreg: { id: 'moto_entreg', name: 'Moto Delivery',      cat: 'moto',  price: 3200,  maxSpeed: 335, accel: 355, brake: 460, hp: 85,  w: 52, h: 30, color: '#f59e0b', type: 'delivery',  sound: 'moto' },
    bicicleta:   { id: 'bicicleta',   name: 'Bicicleta Urbana',   cat: 'bike',  price: 450,   maxSpeed: 190, accel: 220, brake: 350, hp: 60,  w: 42, h: 26, color: '#a855f7', type: 'bike',      sound: 'bike' },
    caminhao:    { id: 'caminhao',    name: 'Caminhão de Carga',  cat: 'heavy', price: 28000, maxSpeed: 270, accel: 175, brake: 350, hp: 260, w: 118,h: 52, color: '#475569', type: 'truck',     sound: 'heavy' },
    onibus:      { id: 'onibus',      name: 'Ônibus Urbano',      cat: 'heavy', price: 32000, maxSpeed: 280, accel: 185, brake: 370, hp: 280, w: 128,h: 50, color: '#0284c7', type: 'bus',       sound: 'heavy' },
    van:         { id: 'van',         name: 'Van Utilitária',     cat: 'heavy', price: 11000, maxSpeed: 315, accel: 245, brake: 420, hp: 175, w: 90, h: 42, color: '#e2e8f0', type: 'van',       sound: 'heavy' },
    ambulancia:  { id: 'ambulancia',  name: 'Ambulância Resgate', cat: 'serv',  price: 26000, maxSpeed: 395, accel: 345, brake: 500, hp: 200, w: 94, h: 44, color: '#f8fafc', type: 'ambulance', sound: 'car' },
    viatura:     { id: 'viatura',     name: 'Viatura Policial',   cat: 'serv',  price: 30000, maxSpeed: 475, accel: 460, brake: 570, hp: 190, w: 82, h: 34, color: '#0f172a', type: 'police',    sound: 'sport' },
    lancha:      { id: 'lancha',      name: 'Lancha Veloz',       cat: 'boat',  price: 22000, maxSpeed: 395, accel: 330, brake: 290, hp: 150, w: 86, h: 30, color: '#ffffff', type: 'boat_fast', sound: 'boat' },
    barco_pesca: { id: 'barco_pesca', name: 'Barco Pesqueiro',    cat: 'boat',  price: 9500,  maxSpeed: 245, accel: 195, brake: 250, hp: 180, w: 92, h: 36, color: '#0ea5e9', type: 'boat_fish', sound: 'boat' }
  },

  CHARACTERS: [
    { id: 'lucas',  name: 'Alex Silva',    price: 0,     skin: '#f1c27d', hair: '#1e293b', shirt: '#ef4444', pants: '#1d4ed8', bonus: 'Equilibrado' },
    { id: 'maya',   name: 'Maya Costa',    price: 1200,  skin: '#e0ac69', hair: '#7c2d12', shirt: '#a855f7', pants: '#0f172a', bonus: '+10% Velocidade a pé' },
    { id: 'bruno',  name: 'Bruno Rocha',   price: 2500,  skin: '#8d5524', hair: '#0f172a', shirt: '#22c55e', pants: '#334155', bonus: '+20 Vida Máxima' },
    { id: 'sofia',  name: 'Sofia Lux',     price: 5000,  skin: '#ffdbac', hair: '#facc15', shirt: '#ec4899', pants: '#f8fafc', bonus: '+15% Ganhos em Empregos' }
  ],

  OUTFITS: [
    { id: 'casual_red',  name: 'Camiseta Vermelha', price: 0,    shirt: '#ef4444', pants: '#1d4ed8' },
    { id: 'street_blk',  name: 'Jaqueta Street',    price: 250,  shirt: '#0f172a', pants: '#334155' },
    { id: 'tropical',    name: 'Camisa Praia',      price: 300,  shirt: '#06b6d4', pants: '#facc15' },
    { id: 'exec_suit',   name: 'Terno Executivo',   price: 900,  shirt: '#1e293b', pants: '#0f172a' },
    { id: 'neon_cyber',  name: 'Moletom Neon',      price: 650,  shirt: '#a855f7', pants: '#111827' },
    { id: 'gold_vip',    name: 'Traje VIP Ouro',    price: 2400, shirt: '#eab308', pants: '#1e293b' }
  ],

  HAIRS: [
    { id: 'dark',   name: 'Preto Clássico',  price: 0,   color: '#111827' },
    { id: 'brown',  name: 'Castanho',        price: 120, color: '#78350f' },
    { id: 'blonde', name: 'Loiro Dourado',   price: 180, color: '#facc15' },
    { id: 'red',    name: 'Ruivo Intenso',   price: 200, color: '#dc2626' },
    { id: 'blue',   name: 'Azul Urbano',     price: 260, color: '#38bdf8' },
    { id: 'white',  name: 'Platinado',       price: 320, color: '#e2e8f0' }
  ],

  ITEMS: {
    agua:       { id: 'agua',       cat: 'food',   name: 'Água Mineral',      price: 15,   hp: 10, en: 25, desc: 'Hidrata e recupera energia.' },
    lanche:     { id: 'lanche',     cat: 'food',   name: 'X-Burguer GT',      price: 35,   hp: 25, en: 30, desc: 'Lanche artesanal completo.' },
    cafe:       { id: 'cafe',       cat: 'food',   name: 'Café Expresso',     price: 20,   hp: 5,  en: 45, desc: 'Recarrega energia rápido.' },
    prato:      { id: 'prato',      cat: 'food',   name: 'Refeição Gourmet',  price: 85,   hp: 60, en: 60, desc: 'Restaura bastante vida e energia.' },
    energetico: { id: 'energetico', cat: 'food',   name: 'Energético Turbo',  price: 55,   hp: 0,  en: 100,desc: 'Restaura 100% da energia.' },
    kitmed:     { id: 'kitmed',     cat: 'med',    name: 'Kit Primeiros Soc.',price: 140,  hp: 100,en: 10, desc: 'Recupera 100% da vida.' },
    vitamina:   { id: 'vitamina',   cat: 'med',    name: 'Tônico Revitaliz.', price: 95,   hp: 50, en: 50, desc: 'Recuperação rápida de farmácia.' },
    celular:    { id: 'celular',    cat: 'gear',   name: 'Smartphone Pro',    price: 1200, hp: 0,  en: 0,  desc: 'Acesso VIP a chamadas e corridas.' },
    vara_pesca: { id: 'vara_pesca', cat: 'gear',   name: 'Vara de Pesca',     price: 280,  hp: 0,  en: 0,  desc: 'Permite pescar nas praias e portos.' },
    kit_reparo: { id: 'kit_reparo', cat: 'gear',   name: 'Kit Mecânico',      price: 220,  hp: 0,  en: 0,  desc: 'Repara seu veículo atual.' },
    galao:      { id: 'galao',      cat: 'gear',   name: 'Galão Combustível', price: 90,   hp: 0,  en: 0,  desc: 'Abastece o veículo em qualquer lugar.' },
    relogio:    { id: 'relogio',    cat: 'luxury', name: 'Relógio de Ouro',   price: 3500, hp: 0,  en: 0,  desc: 'Item de luxo vendável em penhores.' }
  },

  JOBS: [
    { id: 'entregador',   name: 'Entregador Express',   pay: 380, icon: '📦', desc: 'Colete a encomenda na loja [E] e entregue no destino [E].' },
    { id: 'taxista',      name: 'Taxista Urbano',       pay: 520, icon: '🚕', desc: 'De carro/táxi, embarque o passageiro [E] e leve à outra ilha.' },
    { id: 'onibus',       name: 'Motorista de Ônibus',  pay: 640, icon: '🚌', desc: 'Cumpra 3 paradas sequenciais da rota interilhas.' },
    { id: 'caminhoneiro', name: 'Caminhoneiro Carga',   pay: 780, icon: '🚛', desc: 'Carregue carga na Ilha Industrial [E] e descarregue no Porto [E].' },
    { id: 'mercado',      name: 'Funcionário Mercado',  pay: 340, icon: '🛒', desc: 'Conclua 3 tarefas de reposição e entrega de estoque [E].' },
    { id: 'mecanico',     name: 'Mecânico de Oficina',  pay: 480, icon: '🔧', desc: 'Atenda o chamado, localize o carro avariado e repare [E].' },
    { id: 'pescador',     name: 'Pescador Marítimo',    pay: 450, icon: '🎣', desc: 'Capture 3 peixes reais nas praias ou canais usando [E].' },
    { id: 'portuario',    name: 'Trabalhador Portuário',pay: 560, icon: '⚓', desc: 'Movimente 2 lotes de contêineres nas docas da Ilha Portuária.' },
    { id: 'app_driver',   name: 'Motorista de App',     pay: 580, icon: '📱', desc: 'Busque um cliente particular de carro e leve ao destino VIP.' }
  ],

  PROPERTIES: [
    { id: 'apt_central', name: 'Apartamento Central', island: 'central',     x: 2850,  price: 12000, rent: 350,  garage: 1, desc: 'Compacto e perto dos bancos e lojas.' },
    { id: 'casa_res',    name: 'Casa Residencial',    island: 'residencial', x: 5200,  price: 18000, rent: 500,  garage: 2, desc: 'Bairro tranquilo com quintal e garagem.' },
    { id: 'loft_ind',    name: 'Loft Industrial',     island: 'industrial',  x: 9100,  price: 15000, rent: 420,  garage: 2, desc: 'Espaço amplo para guardar veículos pesados.' },
    { id: 'chale_trop',  name: 'Chalé Beira-Mar',     island: 'tropical',    x: 12800, price: 28000, rent: 780,  garage: 2, desc: 'Vista direta para a praia tropical.' },
    { id: 'sitio_rural', name: 'Fazenda Esperança',   island: 'rural',       x: 16200, price: 22000, rent: 620,  garage: 3, desc: 'Terreno espaçoso na zona rural.' },
    { id: 'casa_porto',  name: 'Doca Privativa',      island: 'portuaria',   x: 19800, price: 32000, rent: 880,  garage: 2, desc: 'Acesso rápido ao porto e embarcações.' },
    { id: 'mansao_luxo', name: 'Mansão Grand Town',   island: 'luxo',        x: 23900, price: 85000, rent: 2200, garage: 5, desc: 'O imóvel mais exclusivo de todas as 7 ilhas.' }
  ],

  DECORATIONS: [
    { id: 'sofa',   name: 'Sofá Moderno',     price: 800,  icon: '🛋' },
    { id: 'tv',     name: 'Smart TV 4K',      price: 1500, icon: '📺' },
    { id: 'pc',     name: 'Setup Gamer',      price: 3200, icon: '🖥' },
    { id: 'planta', name: 'Palmeira Interna', price: 350,  icon: '🪴' },
    { id: 'cofre',  name: 'Cofre Residencial',price: 2500, icon: '🔐' },
    { id: 'sinuca', name: 'Mesa de Sinuca',   price: 2100, icon: '🎱' }
  ],

  MISSIONS: [
    {
      id: 'm1', type: 'Campanha', title: 'Bem-vindo a Grand Town',
      desc: 'Entre no Banco Central e faça um depósito na sua conta.',
      reward: 900,
      steps: [
        { event: 'enter_building', param: 'banco_c', label: 'Entre no Banco Central GT (Ilha Central)', targetX: 1120 },
        { event: 'bank_deposit',   param: null,      label: 'Faça um depósito no caixa ou ATM', targetX: 1120 }
      ]
    },
    {
      id: 'm2', type: 'Campanha', title: 'Primeiras Rodas',
      desc: 'Entre em um veículo e visite a Concessionária GT.',
      reward: 1300,
      steps: [
        { event: 'enter_vehicle',  param: null,     label: 'Entre em qualquer veículo na rua', targetX: 680 },
        { event: 'enter_building', param: 'conc_c', label: 'Visite o interior da Concessionária GT', targetX: 2250 }
      ]
    },
    {
      id: 'm3', type: 'Campanha', title: 'Trabalho Honesto',
      desc: 'Atravesse para a Ilha Residencial e conclua 1 emprego completo.',
      reward: 1800,
      steps: [
        { event: 'visit_island', param: 'residencial', label: 'Atravesse a ponte até a Ilha Residencial', targetX: 4200 },
        { event: 'complete_job', param: null,          label: 'Conclua qualquer emprego (menu 💼)', targetX: 4200 }
      ]
    },
    {
      id: 'm4', type: 'Campanha', title: 'Manutenção Pesada',
      desc: 'Vá à Oficina TurboFix na Ilha Industrial e use o serviço de reparo ou abastecimento.',
      reward: 2200,
      steps: [
        { event: 'enter_building',  param: 'oficina_i', label: 'Entre na Oficina TurboFix (Ilha Industrial)', targetX: 8400 },
        { event: 'vehicle_service', param: null,        label: 'Repare ou abasteça um veículo', targetX: 8400 }
      ]
    },
    {
      id: 'm5', type: 'Campanha', title: 'Brisa Tropical',
      desc: 'Visite o Hotel Paradiso na Ilha Tropical e pesque 2 peixes.',
      reward: 2800,
      steps: [
        { event: 'enter_building', param: 'hotel_t', label: 'Entre no Hotel Paradiso (Ilha Tropical)', targetX: 12200 },
        { event: 'catch_fish',     param: 2,         label: 'Pesque 2 peixes na praia/canal [E]', targetX: 13550 }
      ]
    },
    {
      id: 'm6', type: 'Campanha', title: 'Rota do Campo ao Porto',
      desc: 'Passe pela Ilha Rural e navegue em um barco no canal da Ilha Portuária.',
      reward: 3800,
      steps: [
        { event: 'visit_island', param: 'rural', label: 'Chegue à Ilha Rural', targetX: 15600 },
        { event: 'drive_boat',   param: null,    label: 'Embarque e navegue em um barco no canal', targetX: 18000 }
      ]
    },
    {
      id: 'm7', type: 'Campanha', title: 'O Topo de Grand Town',
      desc: 'Chegue à Ilha de Luxo e compre ou alugue uma propriedade.',
      reward: 6500,
      steps: [
        { event: 'visit_island',  param: 'luxo', label: 'Chegue à Ilha de Luxo', targetX: 22680 },
        { event: 'own_property',  param: null,   label: 'Compre ou alugue qualquer imóvel', targetX: 23900 }
      ]
    },
    {
      id: 's1', type: 'Secundária', title: 'Piloto das Avenidas',
      desc: 'Vença qualquer corrida oficial no menu de Missões & Corridas.',
      reward: 2000,
      steps: [
        { event: 'finish_race', param: null, label: 'Complete uma corrida dentro do tempo', targetX: 1200 }
      ]
    },
    {
      id: 's2', type: 'Secundária', title: 'Caçador de Relíquias',
      desc: 'Encontre e colete pelo menos 5 estrelas douradas pelas 7 ilhas.',
      reward: 3200,
      steps: [
        { event: 'collect_stars', param: 5, label: 'Colete 5 estrelas douradas no mapa', targetX: 4420 }
      ]
    }
  ],

  RACES: [
    { id: 'race_central', name: 'Circuito Avenida Central', desc: 'Arrancada da Ilha Central até a Ilha Residencial.', startX: 400, checkpoints: [1400, 2600, 3600, 4800, 6200], timeLimit: 45, reward: 1600 },
    { id: 'race_trop',    name: 'Sprint Costa Tropical',    desc: 'Da Ilha Industrial cruzando toda a Ilha Tropical.', startX: 8200, checkpoints: [9600, 10800, 12200, 13800], timeLimit: 42, reward: 2200 },
    { id: 'race_lux',     name: 'Grand Prix da Ilha de Luxo', desc: 'Alta velocidade do Porto até o extremo da Ilha de Luxo.', startX: 18600, checkpoints: [20200, 21600, 23100, 24800], timeLimit: 40, reward: 3200 }
  ]
};
