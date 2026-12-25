const express = require('express');
const http = require('http');
const os = require('os');
const fs = require('fs');
const path = require('path');
const { Server } = require('socket.io');
const QRCode = require('qrcode');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  pingInterval: 10000,
  pingTimeout: 20000
});

const PORT = process.env.PORT || 3000;
const INITIAL_POWERUPS = 2;
const PLAYER_PHOTOS_DIR = path.join(__dirname, 'public', 'img', 'players');

app.use(express.json());
app.use(
  express.static(path.join(__dirname, 'public'), {
    setHeaders: (res, filePath) => {
      if (/\.(html|js|css)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    }
  })
);

// Routes
app.get('/', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.sendFile(path.join(__dirname, 'public', 'tv.html'));
});

app.get('/tv', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.sendFile(path.join(__dirname, 'public', 'tv.html'));
});

app.get('/play', (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.sendFile(path.join(__dirname, 'public', 'play.html'));
});

// Load game packs
function loadQuestionPack(filename, defaultMode = 'trivia') {
  const filePath = path.join(__dirname, 'data', filename);
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return {
    mode: raw.mode || defaultMode,
    ...raw
  };
}

function loadPlayersConfig() {
  const filePath = path.join(__dirname, 'data', 'players.json');
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const sortedUsers = (raw.users || []).slice().sort((a, b) =>
    a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
  );
  return {
    families: raw.families || [],
    users: sortedUsers
  };
}

const FeudEngine = require('./feud-engine');
const { GUEST_AVATARS, GUEST_AVATAR_MAP } = require('./guest-avatars');

const GAME_PACKS = {
  'choque-generaciones': loadQuestionPack('questions-generaciones.json', 'trivia'),
  'consenso-familiar': loadQuestionPack('questions-consenso.json', 'consensus'),
  '100-mexicanos': loadQuestionPack('questions-100-mexicanos.json', 'feud')
};

const GAME_ORDER = ['choque-generaciones', 'consenso-familiar', '100-mexicanos'];
const PLAYERS_CONFIG = loadPlayersConfig();
const FAMILY_MAP = new Map(PLAYERS_CONFIG.families.map((f) => [f.id, f]));
const PRESET_USER_MAP = new Map(PLAYERS_CONFIG.users.map((u) => [u.id, u]));

const FALLBACK_COLORS = ['#B8292F', '#1E5EA6', '#1D7A55', '#C67D12', '#7A3E65', '#2E6B62'];

function getInitials(name) {
  const parts = String(name || '?')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function findRealPhotoFile(slug) {
  const safeSlug = String(slug || '').replace(/[^a-z0-9-_]/gi, '');
  if (!safeSlug) return null;
  const exts = ['.jpg', '.jpeg', '.png', '.webp'];
  for (const ext of exts) {
    const candidate = path.join(PLAYER_PHOTOS_DIR, safeSlug + ext);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function getPhotoUrl(id, name, color, avatar) {
  const realFile = findRealPhotoFile(id);
  if (realFile) {
    return `/img/players/${encodeURIComponent(path.basename(realFile))}`;
  }
  const preset = PRESET_USER_MAP.get(id);
  const effectiveName = preset ? preset.name : name || 'Invitado';
  const effectiveColor = preset ? preset.color : color || FALLBACK_COLORS[0];
  const effectiveAvatar = preset ? preset.avatar : avatar || '🎄';
  const qs = new URLSearchParams({
    name: effectiveName,
    color: effectiveColor,
    emoji: effectiveAvatar
  });
  return `/api/photo/${encodeURIComponent(id)}?${qs.toString()}`;
}

// Serve festive SVG avatar for custom guest users
app.get('/api/guest-avatar/:id', (req, res) => {
  const id = String(req.params.id || '').toLowerCase();
  const item = GUEST_AVATAR_MAP.get(id);
  if (!item) return res.status(404).end();
  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.send(item.svg);
});

// Serve real photo if present in public/img/players/<id>.(jpg|png|webp), else generate crisp portrait SVG
app.get('/api/photo/:id', (req, res) => {
  const id = String(req.params.id || '').toLowerCase();
  const realFile = findRealPhotoFile(id);
  if (realFile) {
    return res.sendFile(realFile);
  }

  const preset = PRESET_USER_MAP.get(id);
  const name = preset ? preset.name : String(req.query.name || 'Invitado');
  const bg = /^#[0-9a-f]{3,6}$/i.test(String(req.query.color || ''))
    ? String(req.query.color)
    : preset
      ? preset.color
      : '#1D7A55';
  const initials = escapeXml(getInitials(name));
  const firstName = escapeXml(String(name).trim().split(/\s+/)[0].slice(0, 12));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <defs>
    <radialGradient id="g" cx="35%" cy="25%" r="80%">
      <stop offset="0%" stop-color="${bg}" stop-opacity="1"/>
      <stop offset="100%" stop-color="#0E241E" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="240" height="240" rx="120" fill="url(#g)"/>
  <circle cx="120" cy="120" r="111" fill="none" stroke="#F2BC52" stroke-opacity="0.45" stroke-width="4"/>
  <circle cx="120" cy="96" r="40" fill="#FAF5EB" fill-opacity="0.16"/>
  <path d="M52 206 C60 158 90 144 120 144 C150 144 180 158 188 206" fill="#FAF5EB" fill-opacity="0.14"/>
  <text x="120" y="114" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="72" font-weight="800" fill="#FAF5EB" letter-spacing="2">${initials}</text>
  <text x="120" y="176" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="#F2BC52">${firstName}</text>
</svg>`;

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.send(svg);
});

// Detect local Wi-Fi IPv4 address for home LAN play
function getLanIp() {
  const interfaces = os.networkInterfaces();
  const candidates = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        candidates.push({ name, address: iface.address });
      }
    }
  }
  const preferred = candidates.find(
    (c) => /^(en|eth|wl|wi-fi|wlan)/i.test(c.name) && /^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[0-1])\./.test(c.address)
  );
  return (preferred || candidates[0] || { address: 'localhost' }).address;
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function generateId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

const USED_QUESTIONS_FILE = path.join(__dirname, 'data', 'used-questions.json');
const usedQuestionIdsByGame = {
  'choque-generaciones': new Set(),
  'consenso-familiar': new Set()
};

function loadUsedQuestions() {
  try {
    if (!fs.existsSync(USED_QUESTIONS_FILE)) return;
    const raw = JSON.parse(fs.readFileSync(USED_QUESTIONS_FILE, 'utf8'));
    for (const gameId of GAME_ORDER) {
      if (Array.isArray(raw[gameId])) {
        usedQuestionIdsByGame[gameId] = new Set(raw[gameId]);
      }
    }
  } catch (e) {}
}

function saveUsedQuestions() {
  try {
    const out = {};
    for (const gameId of GAME_ORDER) {
      out[gameId] = Array.from(usedQuestionIdsByGame[gameId] || []);
    }
    fs.writeFileSync(USED_QUESTIONS_FILE, JSON.stringify(out, null, 2), 'utf8');
  } catch (e) {}
}

loadUsedQuestions();

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function interleaveByEra(questions) {
  const buckets = new Map();
  for (const q of shuffleArray(questions)) {
    const key = q.era || 'general';
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(q);
  }
  const keys = shuffleArray(Array.from(buckets.keys()));
  const result = [];
  let added = true;
  while (added) {
    added = false;
    for (const k of keys) {
      const list = buckets.get(k);
      if (list && list.length > 0) {
        result.push(list.pop());
        added = true;
      }
    }
  }
  return result;
}

function drawBalancedNonRepeatingQuestions(gameId, count) {
  const pack = GAME_PACKS[gameId] || GAME_PACKS['choque-generaciones'];
  const all = pack.questions || [];
  const usedSet = usedQuestionIdsByGame[gameId] || new Set();
  const desired = Math.max(1, Math.min(count, all.length));

  const unused = all.filter((q) => !usedSet.has(q.id));
  let picked = [];

  if (unused.length >= desired) {
    picked = interleaveByEra(unused).slice(0, desired);
  } else {
    // Take all remaining unplayed questions first, then start a fresh cycle for the remainder
    const firstBatch = interleaveByEra(unused);
    const firstIds = new Set(firstBatch.map((q) => q.id));
    usedSet.clear();
    saveUsedQuestions();
    const restPool = all.filter((q) => !firstIds.has(q.id));
    const needed = desired - firstBatch.length;
    picked = firstBatch.concat(interleaveByEra(restPool).slice(0, needed));
  }

  // Mark the final 2 questions of every match as Double Points for an exciting finish
  return picked.map((q, idx) => ({
    ...q,
    doublePoints: picked.length >= 4 && idx >= picked.length - 2
  }));
}

function getAvailableGamesList() {
  return GAME_ORDER.map((id) => {
    const pack = GAME_PACKS[id];
    const usedSet = usedQuestionIdsByGame[id] || new Set();
    const validIds = new Set(pack.questions.map((q) => q.id));
    const playedCount = Array.from(usedSet).filter((qid) => validIds.has(qid)).length;
    const remainingCount = Math.max(0, pack.questions.length - playedCount);
    return {
      gameId: pack.gameId,
      mode: pack.mode,
      title: pack.title,
      subtitle: pack.subtitle,
      description: pack.description,
      questionCount: pack.questions.length,
      playedCount,
      remainingCount,
      defaultTimerSeconds: pack.defaultTimerSeconds
    };
  });
}

// API: QR code generator
app.get('/api/qr', async (req, res) => {
  try {
    const text = String(req.query.text || '');
    if (!text || text.length > 500) {
      return res.status(400).json({ error: 'Invalid text parameter' });
    }
    const dataUrl = await QRCode.toDataURL(text, {
      width: 360,
      margin: 2,
      color: {
        dark: '#14261F',
        light: '#FBF7F0'
      },
      errorCorrectionLevel: 'M'
    });
    res.json({ dataUrl });
  } catch (err) {
    res.status(500).json({ error: 'Could not generate QR code' });
  }
});

// API: Network info
app.get('/api/network-info', (req, res) => {
  res.json({
    lanIp: getLanIp(),
    port: PORT
  });
});

// API: Available games
app.get('/api/games', (req, res) => {
  res.json({ games: getAvailableGamesList() });
});

// API: Keep-alive health check (prevents free-tier cloud sleep during dinner)
app.get('/api/health', (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

// In-memory rooms
const rooms = new Map();

function resetPlayerStatsForGame(player) {
  player.score = 0;
  player.lastDelta = 0;
  player.streak = 0;
  player.maxStreak = 0;
  player.correctCount = 0;
  player.majorityCount = 0;
  player.rebelCount = 0;
  player.bestPowerupGain = 0;
  player.powerupsLeft = INITIAL_POWERUPS;
  player.eraStats = { ayer: 0, hoy: 0, puente: 0, deportes: 0 };
}

function createRoom(hostSocketId, gameId = 'choque-generaciones') {
  const pack = GAME_PACKS[gameId] || GAME_PACKS['choque-generaciones'];
  const code = generateRoomCode();
  const room = {
    code,
    gameId: pack.gameId,
    mode: pack.mode,
    teamMode: 'individual', // 'individual' | 'families'
    hostSocketId,
    phase: 'setup', // setup (Panel Principal) | lobby (Selección de usuarios) | question | reveal | leaderboard | podium
    settings: {
      timerSeconds: pack.defaultTimerSeconds || 30,
      questionLimit: 15
    },
    questions: pack.questions.slice(),
    matchQuestions: [],
    currentIndex: -1,
    currentDurationMs: (pack.defaultTimerSeconds || 30) * 1000,
    questionStartedAt: null,
    questionEndsAt: null,
    paused: false,
    remainingMsWhenPaused: 0,
    timerHandle: null,
    autoRevealHandle: null,
    players: new Map(), // playerId -> player
    answers: new Map(), // playerId -> answer record
    lastReveal: null,
    lastRoundWinner: null,
    lastRoundFamilyWinner: null
  };
  rooms.set(code, room);
  return room;
}

function applyGameToRoom(room, gameId, targetPhase = 'lobby') {
  const pack = GAME_PACKS[gameId];
  if (!pack) return false;
  clearRoomTimers(room);
  room.gameId = pack.gameId;
  room.mode = pack.mode;
  room.questions = pack.questions.slice();
  room.matchQuestions = [];
  if (room.settings.questionLimit > pack.questions.length || room.settings.questionLimit < 5) {
    room.settings.questionLimit = Math.min(15, pack.questions.length);
  }
  room.phase = targetPhase;
  room.currentIndex = -1;
  room.answers.clear();
  room.lastReveal = null;
  room.lastRoundWinner = null;
  room.lastRoundFamilyWinner = null;
  room.paused = false;
  for (const player of room.players.values()) {
    resetPlayerStatsForGame(player);
  }
  return true;
}

function getActiveQuestions(room) {
  if (room.matchQuestions && room.matchQuestions.length > 0) {
    return room.matchQuestions;
  }
  const limit = Math.max(1, Math.min(room.settings.questionLimit, room.questions.length));
  return room.questions.slice(0, limit);
}

function getSortedPlayers(room) {
  return Array.from(room.players.values())
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      return a.joinedAt - b.joinedAt;
    })
    .map((p, idx) => {
      const ans = room.answers.get(p.id);
      const fam = FAMILY_MAP.get(p.familyId) || { id: p.familyId, name: p.familyName || 'Invitados', color: '#7A3E65', icon: '🎁' };
      return {
        id: p.id,
        presetId: p.presetId || null,
        name: p.name,
        avatar: p.avatar,
        photoUrl: p.photoUrl,
        familyId: fam.id,
        familyName: fam.name,
        familyColor: fam.color,
        familyIcon: fam.icon,
        score: p.score,
        lastDelta: p.lastDelta,
        streak: p.streak,
        maxStreak: p.maxStreak,
        correctCount: p.correctCount,
        majorityCount: p.majorityCount,
        rebelCount: p.rebelCount,
        powerupsLeft: p.powerupsLeft,
        eraStats: p.eraStats,
        connected: p.connected,
        rank: idx + 1,
        rankDelta: room.prevPlayerRanks && room.prevPlayerRanks.has(p.id)
          ? room.prevPlayerRanks.get(p.id) - (idx + 1)
          : 0,
        hasAnswered: Boolean(ans),
        usedDoubleThisRound: room.phase === 'reveal' && ans ? Boolean(ans.usedDouble) : false
      };
    });
}

function getFamilyStandings(room) {
  const players = getSortedPlayers(room);
  const buckets = new Map();

  for (const p of players) {
    if (!buckets.has(p.familyId)) {
      buckets.set(p.familyId, {
        familyId: p.familyId,
        name: p.familyName,
        color: p.familyColor,
        icon: p.familyIcon,
        totalScore: 0,
        totalRoundDelta: 0,
        members: []
      });
    }
    const bucket = buckets.get(p.familyId);
    bucket.totalScore += p.score;
    bucket.totalRoundDelta += p.lastDelta || 0;
    bucket.members.push({
      id: p.id,
      name: p.name,
      photoUrl: p.photoUrl,
      score: p.score,
      lastDelta: p.lastDelta,
      connected: p.connected,
      hasAnswered: p.hasAnswered
    });
  }

  return Array.from(buckets.values())
    .map((b) => ({
      ...b,
      memberCount: b.members.length,
      avgScore: b.members.length > 0 ? Math.round(b.totalScore / b.members.length) : 0,
      avgRoundDelta: b.members.length > 0 ? Math.round(b.totalRoundDelta / b.members.length) : 0
    }))
    .sort((a, b) => {
      if (b.avgScore !== a.avgScore) return b.avgScore - a.avgScore;
      return b.totalScore - a.totalScore;
    })
    .map((f, idx) => ({
      ...f,
      rank: idx + 1,
      rankDelta: room.prevFamilyRanks && room.prevFamilyRanks.has(f.familyId)
        ? room.prevFamilyRanks.get(f.familyId) - (idx + 1)
        : 0
    }));
}

function getRoomRosterPayload(room) {
  const takenPresetIds = new Set();
  const takenAvatarIds = new Set();
  for (const p of room.players.values()) {
    if (p.presetId && p.connected) {
      takenPresetIds.add(p.presetId);
    }
    if (p.guestAvatarId && p.connected) {
      takenAvatarIds.add(p.guestAvatarId);
    }
  }

  const pack = GAME_PACKS[room.gameId];
  return {
    roomCode: room.code,
    phase: room.phase,
    gameId: room.gameId,
    mode: room.mode,
    teamMode: room.teamMode,
    gameTitle: pack.title,
    gameSubtitle: pack.subtitle,
    families: PLAYERS_CONFIG.families,
    guestAvatars: GUEST_AVATARS.map((a) => ({
      id: a.id,
      label: a.label,
      photoUrl: `/api/guest-avatar/${encodeURIComponent(a.id)}`,
      taken: takenAvatarIds.has(a.id)
    })),
    users: PLAYERS_CONFIG.users.map((u) => {
      const fam = FAMILY_MAP.get(u.familyId) || { name: 'Invitados', color: '#7A3E65', icon: '🎁' };
      return {
        id: u.id,
        name: u.name,
        familyId: u.familyId,
        familyName: fam.name,
        familyColor: fam.color,
        familyIcon: fam.icon,
        avatar: u.avatar,
        photoUrl: getPhotoUrl(u.id, u.name, u.color, u.avatar),
        taken: takenPresetIds.has(u.id)
      };
    })
  };
}

function computeSuperlatives(room) {
  const players = Array.from(room.players.values());
  if (players.length === 0) return [];

  const awards = [];
  const pickBest = (selector, minVal = 1) => {
    let best = null;
    let bestVal = minVal - 1;
    for (const p of players) {
      const val = selector(p);
      if (val > bestVal) {
        bestVal = val;
        best = p;
      }
    }
    return best ? { player: best, value: bestVal } : null;
  };

  if (room.mode === 'consensus') {
    const majority = pickBest((p) => p.majorityCount || 0, 1);
    if (majority) {
      awards.push({
        id: 'majority',
        icon: '🧠',
        title: 'Mente Maestra Familiar',
        detail: `${majority.value} vez${majority.value === 1 ? '' : 'es'} en la mayoría`,
        playerName: majority.player.name,
        photoUrl: majority.player.photoUrl,
        avatar: majority.player.avatar
      });
    }

    const rebel = pickBest((p) => p.rebelCount || 0, 1);
    if (rebel) {
      awards.push({
        id: 'rebel',
        icon: '🦄',
        title: 'Alma Rebelde',
        detail: `${rebel.value} voto${rebel.value === 1 ? '' : 's'} único${rebel.value === 1 ? '' : 's'}`,
        playerName: rebel.player.name,
        photoUrl: rebel.player.photoUrl,
        avatar: rebel.player.avatar
      });
    }

    const streak = pickBest((p) => p.maxStreak || 0, 2);
    if (streak) {
      awards.push({
        id: 'streak',
        icon: '🕊️',
        title: 'Sintonía Navideña',
        detail: `${streak.value} mayorías seguidas`,
        playerName: streak.player.name,
        photoUrl: streak.player.photoUrl,
        avatar: streak.player.avatar
      });
    }

    const powerup = pickBest((p) => p.bestPowerupGain || 0, 1);
    if (powerup) {
      awards.push({
        id: 'powerup',
        icon: '⭐',
        title: 'Mejor Comodín x2',
        detail: `+${powerup.value.toLocaleString('es-MX')} pts en una ronda`,
        playerName: powerup.player.name,
        photoUrl: powerup.player.photoUrl,
        avatar: powerup.player.avatar
      });
    }
  } else {
    const ayer = pickBest((p) => p.eraStats.ayer || 0, 1);
    if (ayer) {
      awards.push({
        id: 'ayer',
        icon: '📻',
        title: 'Sabio del Ayer',
        detail: `${ayer.value} acierto${ayer.value === 1 ? '' : 's'} en Clásicos`,
        playerName: ayer.player.name,
        photoUrl: ayer.player.photoUrl,
        avatar: ayer.player.avatar
      });
    }

    const hoy = pickBest((p) => p.eraStats.hoy || 0, 1);
    if (hoy) {
      awards.push({
        id: 'hoy',
        icon: '🎮',
        title: 'Alma Joven',
        detail: `${hoy.value} acierto${hoy.value === 1 ? '' : 's'} en Hoy · Actual`,
        playerName: hoy.player.name,
        photoUrl: hoy.player.photoUrl,
        avatar: hoy.player.avatar
      });
    }

    const puente = pickBest((p) => p.eraStats.puente || 0, 1);
    if (puente) {
      awards.push({
        id: 'puente',
        icon: '🎄',
        title: 'Espíritu Navideño',
        detail: `${puente.value} acierto${puente.value === 1 ? '' : 's'} en Nochebuena`,
        playerName: puente.player.name,
        photoUrl: puente.player.photoUrl,
        avatar: puente.player.avatar
      });
    }

    const deportes = pickBest((p) => p.eraStats.deportes || 0, 1);
    if (deportes) {
      awards.push({
        id: 'deportes',
        icon: '⚽',
        title: 'Campeón Deportivo',
        detail: `${deportes.value} acierto${deportes.value === 1 ? '' : 's'} en Deportes`,
        playerName: deportes.player.name,
        photoUrl: deportes.player.photoUrl,
        avatar: deportes.player.avatar
      });
    }

    const streak = pickBest((p) => p.maxStreak || 0, 2);
    if (streak) {
      awards.push({
        id: 'streak',
        icon: '🔥',
        title: 'Racha Imparable',
        detail: `${streak.value} respuestas seguidas`,
        playerName: streak.player.name,
        photoUrl: streak.player.photoUrl,
        avatar: streak.player.avatar
      });
    }
  }

  return awards;
}

const DIFFICULTY_TIERS = {
  facil: { key: 'facil', label: 'Fácil', stars: '★', maxPoints: 500, consensusScale: 0.75 },
  media: { key: 'media', label: 'Media', stars: '★★', maxPoints: 1000, consensusScale: 1.0 },
  dificil: { key: 'dificil', label: 'Difícil', stars: '★★★', maxPoints: 1500, consensusScale: 1.35 }
};

function getDifficultyMeta(q) {
  const key = q && q.difficulty && DIFFICULTY_TIERS[q.difficulty] ? q.difficulty : 'media';
  return DIFFICULTY_TIERS[key];
}

function getFamilyVoteCandidates(room) {
  const byId = new Map();
  for (const u of PLAYERS_CONFIG.users) {
    byId.set(u.id, {
      id: u.id,
      name: u.name,
      photoUrl: getPhotoUrl(u.id, u.name, u.color, u.avatar)
    });
  }
  if (room && room.players) {
    for (const p of room.players.values()) {
      if (!byId.has(p.id)) {
        byId.set(p.id, {
          id: p.id,
          name: p.name,
          photoUrl: p.photoUrl
        });
      }
    }
  }
  return Array.from(byId.values()).sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

function getPublicQuestion(q, index, total, room = null) {
  const diff = getDifficultyMeta(q);
  const voteType = q.voteType || 'options';
  return {
    id: q.id,
    index,
    number: index + 1,
    total,
    voteType,
    era: q.era,
    eraLabel: q.eraLabel,
    category: q.category,
    difficulty: diff.key,
    difficultyLabel: diff.label,
    difficultyStars: diff.stars,
    maxPoints: diff.maxPoints,
    question: q.question,
    options: q.options || [],
    voteCandidates: voteType === 'family_list' ? getFamilyVoteCandidates(room) : null,
    doublePoints: Boolean(q.doublePoints)
  };
}

function getFeudTeamBalance(room) {
  const buckets = new Map();
  for (const p of room.players.values()) {
    if (!p.connected) continue;
    const fid = FAMILY_MAP.has(p.familyId) ? p.familyId : 'invitados';
    if (!buckets.has(fid)) {
      const fam = FAMILY_MAP.get(fid);
      buckets.set(fid, {
        familyId: fid,
        familyName: fam ? fam.name : 'Invitados',
        count: 0,
        members: []
      });
    }
    const b = buckets.get(fid);
    b.count += 1;
    b.members.push({ id: p.id, name: p.name, photoUrl: p.photoUrl });
  }

  const activeFamilies = Array.from(buckets.values()).sort(
    (a, b) => b.count - a.count || a.familyName.localeCompare(b.familyName, 'es')
  );

  let valid = false;
  let reason = '';
  let summary = '';

  if (activeFamilies.length === 0) {
    reason = 'Esperando a que se unan exactamente 2 familias con el mismo número de integrantes.';
  } else if (activeFamilies.length === 1) {
    const f0 = activeFamilies[0];
    summary = `${f0.familyName} (${f0.count}) vs Falta 2.ª familia (0)`;
    reason = `Solo hay 1 familia (${f0.familyName}: ${f0.count}). En 100 Mexicanos Dijeron deben jugar exactamente 2 familias con la misma cantidad (ej. ${f0.count} vs ${f0.count}).`;
  } else if (activeFamilies.length > 2) {
    const names = activeFamilies.map((f) => `${f.familyName} (${f.count})`).join(', ');
    summary = `${activeFamilies.length} familias activas · Solo pueden jugar 2`;
    reason = `Hay ${activeFamilies.length} familias (${names}). En 100 Mexicanos Dijeron solo juegan 2 familias entre sí; alguien puede cambiarse de familia desde su celular o desde la TV para quedar 2 equipos iguales.`;
  } else {
    const [f0, f1] = activeFamilies;
    summary = `${f0.familyName} (${f0.count}) vs ${f1.familyName} (${f1.count})`;
    if (f0.count === f1.count && f0.count >= 1) {
      valid = true;
      reason = `¡Equipos nivelados (${f0.count} vs ${f1.count})! Listos para iniciar 100 Mexicanos Dijeron.`;
    } else {
      const diff = Math.abs(f0.count - f1.count);
      reason = `Equipos disparejos (${f0.familyName}: ${f0.count} vs ${f1.familyName}: ${f1.count}). Falta nivelar por ${diff} integrante${diff === 1 ? '' : 's'} para quedar iguales (ej. ${f0.count} vs ${f0.count} o ${f1.count} vs ${f1.count}).`;
    }
  }

  return {
    valid,
    reason,
    summary,
    activeFamilyCount: activeFamilies.length,
    families: activeFamilies
  };
}

function getTvState(room) {
  const pack = GAME_PACKS[room.gameId];
  const activeQuestions = getActiveQuestions(room);
  const currentQ = room.currentIndex >= 0 ? activeQuestions[room.currentIndex] : null;
  const players = getSortedPlayers(room);
  const familyStandings = getFamilyStandings(room);
  const connectedCount = players.filter((p) => p.connected).length;

  return {
    code: room.code,
    gameId: room.gameId,
    mode: room.mode,
    teamMode: room.teamMode,
    gameTitle: pack.title,
    gameSubtitle: pack.subtitle,
    gameDescription: pack.description,
    availableGames: getAvailableGamesList(),
    families: PLAYERS_CONFIG.families,
    presetRosterCount: PLAYERS_CONFIG.users.length,
    phase: room.phase,
    settings: room.settings,
    totalAvailableQuestions: room.questions.length,
    totalQuestions: activeQuestions.length,
    currentIndex: room.currentIndex,
    paused: room.paused,
    currentDurationMs: room.currentDurationMs,
    questionStartedAt: room.questionStartedAt,
    questionEndsAt: room.questionEndsAt,
    phaseEndsAt: room.phaseEndsAt || null,
    remainingMsWhenPaused: room.remainingMsWhenPaused,
    serverNow: Date.now(),
    players,
    familyStandings,
    feudBalance: room.mode === 'feud' ? getFeudTeamBalance(room) : null,
    answeredCount: room.answers.size,
    connectedCount,
    question: currentQ ? getPublicQuestion(currentQ, room.currentIndex, activeQuestions.length, room) : null,
    feud: room.phase === 'feud' ? FeudEngine.getPublicFeudState(room, FAMILY_MAP) : null,
    reveal: room.phase === 'reveal' ? room.lastReveal : null,
    roundWinner: room.lastRoundWinner,
    roundFamilyWinner: room.lastRoundFamilyWinner,
    superlatives: room.phase === 'podium' ? computeSuperlatives(room) : []
  };
}

function getPlayerState(room, playerId) {
  const player = room.players.get(playerId);
  if (!player) return null;
  const pack = GAME_PACKS[room.gameId];
  const activeQuestions = getActiveQuestions(room);
  const currentQ = room.currentIndex >= 0 ? activeQuestions[room.currentIndex] : null;
  const sorted = getSortedPlayers(room);
  const me = sorted.find((p) => p.id === playerId);
  const familyStandings = getFamilyStandings(room);
  const myFamily = familyStandings.find((f) => f.familyId === player.familyId) || null;
  const myAnswer = room.answers.get(playerId) || null;

  return {
    roomCode: room.code,
    gameId: room.gameId,
    mode: room.mode,
    teamMode: room.teamMode,
    families: PLAYERS_CONFIG.families,
    feudBalance: room.mode === 'feud' ? getFeudTeamBalance(room) : null,
    gameTitle: pack.title,
    gameSubtitle: pack.subtitle,
    phase: room.phase,
    paused: room.paused,
    questionEndsAt: room.questionEndsAt,
    phaseEndsAt: room.phaseEndsAt || null,
    remainingMsWhenPaused: room.remainingMsWhenPaused,
    serverNow: Date.now(),
    totalPlayers: sorted.length,
    player: {
      id: player.id,
      presetId: player.presetId || null,
      name: player.name,
      avatar: player.avatar,
      photoUrl: player.photoUrl,
      familyId: player.familyId,
      familyName: me ? me.familyName : 'Invitados',
      familyRank: myFamily ? myFamily.rank : null,
      familyAvgScore: myFamily ? myFamily.avgScore : 0,
      totalFamilies: familyStandings.length,
      score: player.score,
      lastDelta: player.lastDelta,
      streak: player.streak,
      powerupsLeft: player.powerupsLeft,
      rank: me ? me.rank : sorted.length
    },
    question: currentQ ? getPublicQuestion(currentQ, room.currentIndex, activeQuestions.length, room) : null,
    feud: room.phase === 'feud' ? FeudEngine.getPublicFeudState(room, FAMILY_MAP) : null,
    myAnswer: myAnswer
      ? {
          optionIndex: myAnswer.optionIndex,
          candidateId: myAnswer.candidateId || null,
          candidateName: myAnswer.candidateName || null,
          candidatePhotoUrl: myAnswer.candidatePhotoUrl || null,
          usedDouble: Boolean(myAnswer.usedDouble),
          isCorrect: room.phase === 'reveal' ? myAnswer.isCorrect : null,
          correctRank: room.phase === 'reveal' ? (myAnswer.correctRank || null) : null,
          totalCorrect: room.phase === 'reveal' ? (myAnswer.totalCorrect || 0) : 0,
          inMajority: room.phase === 'reveal' ? Boolean(myAnswer.inMajority) : null,
          isRebel: room.phase === 'reveal' ? Boolean(myAnswer.isRebel) : null,
          votesForOption: room.phase === 'reveal' ? myAnswer.votesForOption : null,
          votePct: room.phase === 'reveal' ? myAnswer.votePct : null,
          pointsEarned: room.phase === 'reveal' ? myAnswer.pointsEarned : null
        }
      : null,
    reveal:
      room.phase === 'reveal' && room.lastReveal
        ? {
            mode: room.mode,
            voteType: room.lastReveal.voteType || 'options',
            correctIndex: room.lastReveal.correctIndex,
            correctText: room.lastReveal.correctText,
            majorityIndices: room.lastReveal.majorityIndices || [],
            majorityTexts: room.lastReveal.majorityTexts || [],
            isUnanimous: Boolean(room.lastReveal.isUnanimous),
            funFact: room.lastReveal.funFact
          }
        : null,
    podiumTop: room.phase === 'podium' ? sorted.slice(0, 3) : []
  };
}

const AUTO_GET_READY_MS = 3000;
const AUTO_REVEAL_MS = 5000;
const AUTO_LEADERBOARD_MS = 6000;

function clearRoomTimers(room) {
  if (room.timerHandle) {
    clearTimeout(room.timerHandle);
    room.timerHandle = null;
  }
  if (room.autoRevealHandle) {
    clearTimeout(room.autoRevealHandle);
    room.autoRevealHandle = null;
  }
  if (room.autoAdvanceHandle) {
    clearTimeout(room.autoAdvanceHandle);
    room.autoAdvanceHandle = null;
  }
}

function scheduleAutoAdvance(room, delayMs, nextFn) {
  clearRoomTimers(room);
  room.paused = false;
  room.phaseEndsAt = Date.now() + delayMs;
  room.remainingMsWhenPaused = delayMs;
  room.autoAdvanceHandle = setTimeout(() => {
    room.autoAdvanceHandle = null;
    nextFn();
  }, delayMs);
}

function showLeaderboardPhase(room) {
  clearRoomTimers(room);
  const activeQuestions = getActiveQuestions(room);
  if (room.currentIndex >= activeQuestions.length - 1) {
    room.phase = 'podium';
    room.phaseEndsAt = null;
    broadcastState(room);
    return;
  }
  room.phase = 'leaderboard';
  scheduleAutoAdvance(room, AUTO_LEADERBOARD_MS, () => {
    startQuestion(room, room.currentIndex + 1);
  });
  broadcastState(room);
}

function broadcastState(room) {
  if (room.hostSocketId) {
    io.to(room.hostSocketId).emit('tv:state', getTvState(room));
  }
  for (const player of room.players.values()) {
    if (player.socketId && player.connected) {
      io.to(player.socketId).emit('player:state', getPlayerState(room, player.id));
    }
  }
  // Notify any phone currently browsing the alphabetical user picker
  io.to(`picker:${room.code}`).emit('room:roster-updated', getRoomRosterPayload(room));
}

function startQuestion(room, index) {
  clearRoomTimers(room);
  const activeQuestions = getActiveQuestions(room);
  if (index >= activeQuestions.length) {
    room.phase = 'podium';
    room.currentIndex = activeQuestions.length - 1;
    broadcastState(room);
    return;
  }

  if (index === 0) {
    room.prevPlayerRanks = new Map();
    room.prevFamilyRanks = new Map();
  }

  room.phase = 'get_ready';
  room.currentIndex = index;
  room.answers.clear();
  room.lastReveal = null;
  room.lastRoundWinner = null;
  room.lastRoundFamilyWinner = null;
  room.paused = false;

  for (const player of room.players.values()) {
    player.lastDelta = 0;
  }

  scheduleAutoAdvance(room, AUTO_GET_READY_MS, () => {
    beginActiveQuestion(room, index);
  });

  broadcastState(room);
}

function beginActiveQuestion(room, index) {
  clearRoomTimers(room);
  const activeQuestions = getActiveQuestions(room);
  if (index >= activeQuestions.length) {
    room.phase = 'podium';
    room.currentIndex = activeQuestions.length - 1;
    broadcastState(room);
    return;
  }

  room.phase = 'question';
  room.currentIndex = index;
  room.paused = false;

  // Mark this question as played so it won't repeat in subsequent matches
  const activeQ = activeQuestions[index];
  if (activeQ && activeQ.id) {
    if (!usedQuestionIdsByGame[room.gameId]) {
      usedQuestionIdsByGame[room.gameId] = new Set();
    }
    usedQuestionIdsByGame[room.gameId].add(activeQ.id);
    saveUsedQuestions();
  }

  const durationMs = room.settings.timerSeconds * 1000;
  room.currentDurationMs = durationMs;
  room.questionStartedAt = Date.now();
  room.questionEndsAt = room.questionStartedAt + durationMs;
  room.phaseEndsAt = null;
  room.remainingMsWhenPaused = durationMs;

  room.timerHandle = setTimeout(() => {
    revealCurrentQuestion(room);
  }, durationMs);

  broadcastState(room);
}

function computeRoundWinners(room) {
  const sorted = getSortedPlayers(room);
  let bestRoundPlayer = null;
  let bestDelta = 0;
  let bestTime = Infinity;

  for (const p of sorted) {
    const ans = room.answers.get(p.id);
    if (p.lastDelta > 0) {
      const answeredAt = ans ? ans.answeredAt : Infinity;
      if (p.lastDelta > bestDelta || (p.lastDelta === bestDelta && answeredAt < bestTime)) {
        bestDelta = p.lastDelta;
        bestTime = answeredAt;
        bestRoundPlayer = p;
      }
    }
  }

  if (bestRoundPlayer) {
    const winAns = room.answers.get(bestRoundPlayer.id);
    room.lastRoundWinner = {
      id: bestRoundPlayer.id,
      name: bestRoundPlayer.name,
      photoUrl: bestRoundPlayer.photoUrl,
      avatar: bestRoundPlayer.avatar,
      familyName: bestRoundPlayer.familyName,
      score: bestRoundPlayer.score,
      lastDelta: bestRoundPlayer.lastDelta,
      streak: bestRoundPlayer.streak,
      usedDouble: bestRoundPlayer.usedDoubleThisRound,
      correctRank: winAns ? (winAns.correctRank || null) : null,
      isOverallFallback: false
    };
  } else if (sorted[0]) {
    room.lastRoundWinner = {
      id: sorted[0].id,
      name: sorted[0].name,
      photoUrl: sorted[0].photoUrl,
      avatar: sorted[0].avatar,
      familyName: sorted[0].familyName,
      score: sorted[0].score,
      lastDelta: 0,
      streak: sorted[0].streak,
      usedDouble: false,
      correctRank: null,
      isOverallFallback: true
    };
  } else {
    room.lastRoundWinner = null;
  }

  const families = getFamilyStandings(room);
  const topRoundFamily = families
    .slice()
    .sort((a, b) => b.avgRoundDelta - a.avgRoundDelta || b.avgScore - a.avgScore)[0];

  if (topRoundFamily) {
    room.lastRoundFamilyWinner = {
      ...topRoundFamily,
      isOverallFallback: topRoundFamily.avgRoundDelta <= 0
    };
  } else {
    room.lastRoundFamilyWinner = null;
  }
}

function revealConsensusQuestion(room, q) {
  if (q && q.voteType === 'family_list') {
    const candidates = getFamilyVoteCandidates(room);
    const candMap = new Map(candidates.map((c) => [c.id, c]));
    const countMap = new Map();
    const votersMap = new Map();

    for (const player of room.players.values()) {
      const ans = room.answers.get(player.id);
      if (!ans || !ans.candidateId) continue;
      countMap.set(ans.candidateId, (countMap.get(ans.candidateId) || 0) + 1);
      if (!votersMap.has(ans.candidateId)) votersMap.set(ans.candidateId, []);
      votersMap.get(ans.candidateId).push({
        id: player.id,
        name: player.name,
        avatar: player.avatar,
        photoUrl: player.photoUrl,
        usedDouble: Boolean(ans.usedDouble)
      });
    }

    const totalAnswers = Array.from(room.answers.values()).filter((a) => a && a.candidateId).length;
    let maxVotes = 0;
    for (const c of countMap.values()) {
      if (c > maxVotes) maxVotes = c;
    }
    const majorityCandidateIds = [];
    if (maxVotes > 0) {
      for (const [cid, c] of countMap.entries()) {
        if (c === maxVotes) majorityCandidateIds.push(cid);
      }
    }
    const isUnanimous = totalAnswers >= 2 && majorityCandidateIds.length === 1 && maxVotes === totalAnswers;
    const diff = getDifficultyMeta(q);

    for (const player of room.players.values()) {
      const ans = room.answers.get(player.id);
      if (!ans || !ans.candidateId) {
        player.streak = 0;
        player.lastDelta = 0;
        continue;
      }

      const votesForCand = countMap.get(ans.candidateId) || 0;
      const inMajority = majorityCandidateIds.includes(ans.candidateId);
      const isRebel = votesForCand === 1 && totalAnswers >= 3 && maxVotes > 1;
      const votePct = totalAnswers > 0 ? Math.round((votesForCand / totalAnswers) * 100) : 0;

      const proportionalPts = totalAnswers > 0 ? Math.round(((votesForCand / totalAnswers) * 700 * diff.consensusScale) / 10) * 10 : 0;
      const majorityBonus = inMajority ? Math.round((300 * diff.consensusScale) / 10) * 10 : 0;
      const unanimousBonus = isUnanimous ? 200 : 0;

      if (inMajority) {
        player.majorityCount += 1;
        player.correctCount += 1;
        player.streak += 1;
        if (player.streak > player.maxStreak) player.maxStreak = player.streak;
      } else {
        player.streak = 0;
      }
      if (isRebel) player.rebelCount += 1;

      const streakBonus = inMajority && player.streak >= 2 ? Math.min(300, (player.streak - 1) * 100) : 0;
      const multiplier = (q.doublePoints ? 2 : 1) * (ans.usedDouble ? 2 : 1);
      const totalPoints = (proportionalPts + majorityBonus + unanimousBonus + streakBonus) * multiplier;

      ans.isCorrect = inMajority;
      ans.inMajority = inMajority;
      ans.isRebel = isRebel;
      ans.votesForOption = votesForCand;
      ans.votePct = votePct;
      ans.pointsEarned = totalPoints;

      player.score += totalPoints;
      player.lastDelta = totalPoints;
      if (ans.usedDouble && totalPoints > player.bestPowerupGain) {
        player.bestPowerupGain = totalPoints;
      }
    }

    const rankedCandidates = Array.from(countMap.entries())
      .map(([cid, count]) => {
        const info = candMap.get(cid) || { id: cid, name: cid, photoUrl: '' };
        return {
          id: cid,
          name: info.name,
          photoUrl: info.photoUrl,
          count,
          pct: totalAnswers > 0 ? Math.round((count / totalAnswers) * 100) : 0,
          isMajority: majorityCandidateIds.includes(cid),
          voters: votersMap.get(cid) || []
        };
      })
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'))
      .slice(0, 6);

    const majorityTexts = majorityCandidateIds.map((cid) => (candMap.get(cid) ? candMap.get(cid).name : cid));

    room.phase = 'reveal';
    room.lastReveal = {
      mode: 'consensus',
      voteType: 'family_list',
      correctIndex: -1,
      correctText: majorityTexts.join(' / '),
      majorityIndices: [],
      majorityTexts,
      rankedCandidates,
      isUnanimous,
      funFact: q.funFact,
      counts: [0, 0, 0, 0],
      votersByOption: [[], [], [], []],
      totalAnswers,
      doublePoints: Boolean(q.doublePoints)
    };

    computeRoundWinners(room);
    return;
  }

  const counts = [0, 0, 0, 0];
  const votersByOption = [[], [], [], []];

  for (const player of room.players.values()) {
    const ans = room.answers.get(player.id);
    if (!ans) continue;
    if (ans.optionIndex >= 0 && ans.optionIndex < 4) {
      counts[ans.optionIndex] += 1;
      votersByOption[ans.optionIndex].push({
        id: player.id,
        name: player.name,
        avatar: player.avatar,
        photoUrl: player.photoUrl,
        usedDouble: Boolean(ans.usedDouble)
      });
    }
  }

  const totalAnswers = room.answers.size;
  const maxVotes = Math.max(...counts);
  const majorityIndices =
    maxVotes > 0
      ? counts.map((c, idx) => (c === maxVotes ? idx : -1)).filter((idx) => idx >= 0)
      : [];
  const isUnanimous = totalAnswers >= 2 && majorityIndices.length === 1 && maxVotes === totalAnswers;

  for (const player of room.players.values()) {
    const ans = room.answers.get(player.id);
    if (!ans) {
      player.streak = 0;
      player.lastDelta = 0;
      continue;
    }

    const votesForOption = counts[ans.optionIndex] || 0;
    const inMajority = majorityIndices.includes(ans.optionIndex);
    const isRebel = votesForOption === 1 && totalAnswers >= 3 && maxVotes > 1;
    const votePct = totalAnswers > 0 ? Math.round((votesForOption / totalAnswers) * 100) : 0;

    const diff = getDifficultyMeta(q);
    const proportionalPts = totalAnswers > 0 ? Math.round(((votesForOption / totalAnswers) * 700 * diff.consensusScale) / 10) * 10 : 0;
    const majorityBonus = inMajority ? Math.round((300 * diff.consensusScale) / 10) * 10 : 0;
    const unanimousBonus = isUnanimous ? 200 : 0;

    if (inMajority) {
      player.majorityCount += 1;
      player.correctCount += 1;
      player.streak += 1;
      if (player.streak > player.maxStreak) {
        player.maxStreak = player.streak;
      }
    } else {
      player.streak = 0;
    }

    if (isRebel) {
      player.rebelCount += 1;
    }

    const streakBonus = inMajority && player.streak >= 2 ? Math.min(300, (player.streak - 1) * 100) : 0;
    const multiplier = (q.doublePoints ? 2 : 1) * (ans.usedDouble ? 2 : 1);
    const totalPoints = (proportionalPts + majorityBonus + unanimousBonus + streakBonus) * multiplier;

    ans.isCorrect = inMajority;
    ans.inMajority = inMajority;
    ans.isRebel = isRebel;
    ans.votesForOption = votesForOption;
    ans.votePct = votePct;
    ans.pointsEarned = totalPoints;

    player.score += totalPoints;
    player.lastDelta = totalPoints;
    if (ans.usedDouble && totalPoints > player.bestPowerupGain) {
      player.bestPowerupGain = totalPoints;
    }
  }

  room.phase = 'reveal';
  room.lastReveal = {
    mode: 'consensus',
    correctIndex: majorityIndices.length === 1 ? majorityIndices[0] : -1,
    correctText: majorityIndices.map((idx) => q.options[idx]).join(' / '),
    majorityIndices,
    majorityTexts: majorityIndices.map((idx) => q.options[idx]),
    isUnanimous,
    funFact: q.funFact,
    counts,
    votersByOption,
    totalAnswers,
    doublePoints: Boolean(q.doublePoints)
  };

  computeRoundWinners(room);
}

function revealTriviaQuestion(room, q) {
  const counts = [0, 0, 0, 0];
  const diff = getDifficultyMeta(q);
  const totalMs = Math.max(1000, room.currentDurationMs);

  const correctEntries = [];
  for (const player of room.players.values()) {
    const ans = room.answers.get(player.id);
    if (!ans) {
      player.streak = 0;
      player.lastDelta = 0;
      continue;
    }

    if (ans.optionIndex >= 0 && ans.optionIndex < 4) {
      counts[ans.optionIndex] += 1;
    }

    const isCorrect = ans.optionIndex === q.correctIndex;
    ans.isCorrect = isCorrect;

    if (isCorrect) {
      correctEntries.push({ player, ans });
    } else {
      player.streak = 0;
      ans.pointsEarned = 0;
      ans.correctRank = null;
      ans.totalCorrect = 0;
      player.lastDelta = 0;
    }
  }

  correctEntries.sort((a, b) => (a.ans.answeredAt || 0) - (b.ans.answeredAt || 0));
  const totalCorrect = correctEntries.length;

  correctEntries.forEach(({ player, ans }, idx) => {
    const rank = idx + 1;
    player.correctCount += 1;
    player.streak += 1;
    if (player.streak > player.maxStreak) {
      player.maxStreak = player.streak;
    }
    player.eraStats[q.era] = (player.eraStats[q.era] || 0) + 1;

    const elapsedMs = Math.max(0, (ans.answeredAt || room.questionStartedAt) - room.questionStartedAt);
    const remainingRatio = Math.max(0, Math.min(1, 1 - elapsedMs / totalMs));

    let baseEarned;
    if (rank === 1) {
      baseEarned = diff.maxPoints;
    } else {
      const orderFactor = Math.max(0.55, 1 - (rank - 1) * 0.12 - (1 - remainingRatio) * 0.12);
      baseEarned = Math.min(diff.maxPoints - 50, Math.round((diff.maxPoints * orderFactor) / 10) * 10);
    }

    const streakBonus = player.streak >= 2 ? Math.min(250, (player.streak - 1) * 50) : 0;
    const multiplier = (q.doublePoints ? 2 : 1) * (ans.usedDouble ? 2 : 1);
    const totalPoints = (baseEarned + streakBonus) * multiplier;

    ans.correctRank = rank;
    ans.totalCorrect = totalCorrect;
    ans.pointsEarned = totalPoints;
    ans.streakBonus = streakBonus;
    player.score += totalPoints;
    player.lastDelta = totalPoints;
    if (ans.usedDouble && totalPoints > player.bestPowerupGain) {
      player.bestPowerupGain = totalPoints;
    }
  });

  room.phase = 'reveal';
  room.lastReveal = {
    mode: 'trivia',
    correctIndex: q.correctIndex,
    correctText: q.options[q.correctIndex],
    majorityIndices: [q.correctIndex],
    funFact: q.funFact,
    counts,
    votersByOption: null,
    totalAnswers: room.answers.size,
    correctPlayers: totalCorrect,
    doublePoints: Boolean(q.doublePoints)
  };

  computeRoundWinners(room);
}

function revealCurrentQuestion(room) {
  if (room.phase !== 'question') return;
  clearRoomTimers(room);

  // Snapshot ranks from before this round so leaderboard can show ▲ +2 / ▼ -1
  if (room.currentIndex > 0) {
    room.prevPlayerRanks = new Map(getSortedPlayers(room).map((p) => [p.id, p.rank]));
    room.prevFamilyRanks = new Map(getFamilyStandings(room).map((f) => [f.familyId, f.rank]));
  } else {
    room.prevPlayerRanks = new Map();
    room.prevFamilyRanks = new Map();
  }

  const activeQuestions = getActiveQuestions(room);
  const q = activeQuestions[room.currentIndex];

  if (room.mode === 'consensus') {
    revealConsensusQuestion(room, q);
  } else {
    revealTriviaQuestion(room, q);
  }

  scheduleAutoAdvance(room, AUTO_REVEAL_MS, () => {
    showLeaderboardPhase(room);
  });

  broadcastState(room);
}

function checkAutoReveal(room) {
  if (room.phase !== 'question' || room.paused) return;
  const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
  if (connectedPlayers.length === 0) return;

  const allAnswered = connectedPlayers.every((p) => room.answers.has(p.id));
  if (allAnswered && !room.autoRevealHandle) {
    room.autoRevealHandle = setTimeout(() => {
      revealCurrentQuestion(room);
    }, 1050);
  }
}

io.on('connection', (socket) => {
  // HOST creates or resumes a TV room (starts on Panel Principal 'setup')
  socket.on('host:create-room', ({ gameId, existingCode } = {}, callback) => {
    let room = existingCode ? rooms.get(String(existingCode).toUpperCase()) : null;
    if (!room) {
      room = createRoom(socket.id, gameId || 'choque-generaciones');
    } else {
      room.hostSocketId = socket.id;
    }
    socket.join(`room:${room.code}`);
    socket.data.role = 'host';
    socket.data.roomCode = room.code;

    if (typeof callback === 'function') {
      callback({ ok: true, state: getTvState(room) });
    }
    broadcastState(room);
  });

  // HOST configures game, teamMode, and settings on Panel Principal or Lobby
  socket.on('host:configure-setup', ({ gameId, teamMode, timerSeconds, questionLimit } = {}) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    if (room.phase !== 'setup' && room.phase !== 'lobby') return;

    if (gameId && GAME_PACKS[gameId] && gameId !== room.gameId) {
      const pack = GAME_PACKS[gameId];
      room.gameId = pack.gameId;
      room.mode = pack.mode;
      room.questions = pack.questions.slice();
      if (pack.mode === 'feud') {
        room.teamMode = 'families';
        room.settings.questionLimit = Math.min(6, pack.questions.length);
      } else if (room.settings.questionLimit > pack.questions.length) {
        room.settings.questionLimit = pack.questions.length;
      }
    }

    if (teamMode === 'individual' || teamMode === 'families') {
      room.teamMode = room.mode === 'feud' ? 'families' : teamMode;
    }

    if ([10, 12, 15].includes(Number(timerSeconds))) {
      room.settings.timerSeconds = Number(timerSeconds);
    }

    if (questionLimit !== undefined) {
      const n = Number(questionLimit);
      if (n >= 4 && n <= room.questions.length) {
        room.settings.questionLimit = n;
      }
    }

    broadcastState(room);
  });

  // HOST confirms Panel Principal and opens user selection lobby
  socket.on('host:open-lobby', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    room.phase = 'lobby';
    broadcastState(room);
  });

  // HOST returns to Panel Principal (keeping players connected!)
  socket.on('host:back-to-setup', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    clearRoomTimers(room);
    room.phase = 'setup';
    room.currentIndex = -1;
    room.answers.clear();
    room.lastReveal = null;
    room.lastRoundWinner = null;
    room.lastRoundFamilyWinner = null;
    room.paused = false;
    for (const player of room.players.values()) {
      resetPlayerStatsForGame(player);
    }
    broadcastState(room);
  });

  // HOST switches directly to another game (from lobby or podium)
  socket.on('host:select-game', ({ gameId } = {}) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    if (room.phase !== 'setup' && room.phase !== 'lobby' && room.phase !== 'podium') return;
    const nextPhase = room.phase === 'setup' ? 'setup' : 'lobby';
    if (applyGameToRoom(room, gameId, nextPhase)) {
      broadcastState(room);
    }
  });

  // HOST removes a player
  socket.on('host:kick-player', ({ playerId } = {}) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    const player = room.players.get(playerId);
    if (!player) return;

    if (player.socketId) {
      io.to(player.socketId).emit('player:kicked');
    }
    room.players.delete(playerId);
    room.answers.delete(playerId);
    broadcastState(room);
  });

  // HOST resets played questions deck for current game
  socket.on('host:reset-deck', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    if (usedQuestionIdsByGame[room.gameId]) {
      usedQuestionIdsByGame[room.gameId].clear();
      saveUsedQuestions();
    }
    broadcastState(room);
  });

  // HOST starts the game (draws balanced non-repeating questions)
  function launchFeudRound(room, roundIdx) {
    const activeQuestions = getActiveQuestions(room);
    if (roundIdx >= activeQuestions.length) {
      clearRoomTimers(room);
      room.phase = 'podium';
      room.feud = null;
      broadcastState(room);
      return;
    }
    const board = activeQuestions[roundIdx];
    if (board && board.id) {
      if (!usedQuestionIdsByGame[room.gameId]) usedQuestionIdsByGame[room.gameId] = new Set();
      usedQuestionIdsByGame[room.gameId].add(board.id);
      saveUsedQuestions();
    }
    FeudEngine.startFeudRound(
      room,
      roundIdx,
      activeQuestions.length,
      FAMILY_MAP,
      clearRoomTimers,
      broadcastState,
      (r, delayMs) => {
        scheduleAutoAdvance(r, delayMs, () => {
          launchFeudRound(r, roundIdx + 1);
        });
      }
    );
  }

  socket.on('host:move-player-family', ({ playerId, familyId } = {}) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    if (!['setup', 'lobby'].includes(room.phase)) return;
    if (!FAMILY_MAP.has(familyId)) return;
    const player = room.players.get(playerId);
    if (!player) return;
    player.familyId = familyId;
    broadcastState(room);
  });

  socket.on('host:start-game', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    if (room.players.size === 0) return;

    if (room.mode === 'feud') {
      const balance = getFeudTeamBalance(room);
      if (!balance.valid) {
        broadcastState(room);
        return;
      }
    }

    for (const player of room.players.values()) {
      resetPlayerStatsForGame(player);
    }

    room.feudTurnCursor = {};
    room.feud = null;
    room.matchQuestions = drawBalancedNonRepeatingQuestions(room.gameId, room.settings.questionLimit);
    if (room.mode === 'consensus' || room.mode === 'feud') {
      if (room.mode === 'feud') room.teamMode = 'families';
      room.phase = 'intro';
      room.currentIndex = -1;
      room.paused = false;
      scheduleAutoAdvance(room, 14000, () => {
        if (room.mode === 'feud') launchFeudRound(room, 0);
        else startQuestion(room, 0);
      });
      broadcastState(room);
    } else {
      startQuestion(room, 0);
    }
  });

  // HOST skips explainer video
  socket.on('host:skip-intro', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id || room.phase !== 'intro') return;
    if (room.mode === 'feud') launchFeudRound(room, 0);
    else startQuestion(room, 0);
  });

  // 100 MEXICANOS: Player presses face-off buzzer
  socket.on('player:feud-buzz', (_, callback) => {
    const room = rooms.get(socket.data.roomCode);
    const playerId = socket.data.playerId;
    if (!room || !playerId || room.phase !== 'feud') {
      if (typeof callback === 'function') callback({ ok: false });
      return;
    }
    const ok = FeudEngine.handleFeudBuzz(
      room,
      playerId,
      FAMILY_MAP,
      clearRoomTimers,
      broadcastState,
      (r, delayMs) => scheduleAutoAdvance(r, delayMs, () => launchFeudRound(r, (r.feud ? r.feud.roundNumber : 1)))
    );
    if (typeof callback === 'function') callback({ ok });
  });

  // 100 MEXICANOS: Active player submits text answer
  socket.on('player:feud-answer', ({ text } = {}, callback) => {
    const room = rooms.get(socket.data.roomCode);
    const playerId = socket.data.playerId;
    if (!room || !playerId || room.phase !== 'feud') {
      if (typeof callback === 'function') callback({ ok: false });
      return;
    }
    const res = FeudEngine.handleFeudAnswer(
      room,
      playerId,
      text,
      FAMILY_MAP,
      clearRoomTimers,
      broadcastState,
      (r, delayMs) => scheduleAutoAdvance(r, delayMs, () => launchFeudRound(r, (r.feud ? r.feud.roundNumber : 1)))
    );
    if (typeof callback === 'function') callback(res);
  });

  // 100 MEXICANOS: Host manually reveals/validates a slot on TV
  socket.on('host:feud-reveal-slot', ({ index, awardToActive = true } = {}) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id || room.phase !== 'feud') return;
    FeudEngine.handleHostRevealSlot(
      room,
      Number(index),
      Boolean(awardToActive),
      FAMILY_MAP,
      clearRoomTimers,
      broadcastState,
      (r, delayMs) => scheduleAutoAdvance(r, delayMs, () => launchFeudRound(r, (r.feud ? r.feud.roundNumber : 1)))
    );
  });

  // 100 MEXICANOS: Host advances to next round immediately
  socket.on('host:feud-next-round', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id || room.phase !== 'feud' || !room.feud) return;
    launchFeudRound(room, room.feud.roundNumber);
  });

  // HOST pauses or resumes the active timer (intro, get_ready, question, reveal, or leaderboard)
  socket.on('host:toggle-pause', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    if (!['intro', 'get_ready', 'question', 'reveal', 'leaderboard'].includes(room.phase)) return;

    if (!room.paused) {
      const targetEnd = room.phase === 'question' ? room.questionEndsAt : room.phaseEndsAt;
      room.paused = true;
      room.remainingMsWhenPaused = Math.max(1000, (targetEnd || Date.now()) - Date.now());
      clearRoomTimers(room);
    } else {
      room.paused = false;
      if (room.phase === 'intro') {
        scheduleAutoAdvance(room, room.remainingMsWhenPaused, () => {
          if (room.mode === 'feud') launchFeudRound(room, 0);
          else startQuestion(room, 0);
        });
      } else if (room.phase === 'get_ready') {
        scheduleAutoAdvance(room, room.remainingMsWhenPaused, () => {
          beginActiveQuestion(room, room.currentIndex);
        });
      } else if (room.phase === 'question') {
        room.questionEndsAt = Date.now() + room.remainingMsWhenPaused;
        room.timerHandle = setTimeout(() => {
          revealCurrentQuestion(room);
        }, room.remainingMsWhenPaused);
        checkAutoReveal(room);
      } else if (room.phase === 'reveal') {
        scheduleAutoAdvance(room, room.remainingMsWhenPaused, () => {
          showLeaderboardPhase(room);
        });
      } else if (room.phase === 'leaderboard') {
        scheduleAutoAdvance(room, room.remainingMsWhenPaused, () => {
          startQuestion(room, room.currentIndex + 1);
        });
      }
    }
    broadcastState(room);
  });

  // HOST adds +10s
  socket.on('host:add-time', ({ seconds = 10 } = {}) => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id || room.phase !== 'question') return;

    const addMs = Math.max(5, Math.min(30, Number(seconds) || 10)) * 1000;
    room.currentDurationMs += addMs;

    if (room.paused) {
      room.remainingMsWhenPaused += addMs;
    } else {
      const remaining = Math.max(0, room.questionEndsAt - Date.now()) + addMs;
      room.questionEndsAt = Date.now() + remaining;
      if (room.timerHandle) clearTimeout(room.timerHandle);
      room.timerHandle = setTimeout(() => {
        revealCurrentQuestion(room);
      }, remaining);
    }

    broadcastState(room);
  });

  // HOST reveals early
  socket.on('host:reveal-now', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id || room.phase !== 'question') return;
    revealCurrentQuestion(room);
  });

  // HOST moves reveal -> leaderboard (winner photo + photo scoreboard) or podium
  socket.on('host:show-leaderboard', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    showLeaderboardPhase(room);
  });

  // HOST moves to next question
  socket.on('host:next-question', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    startQuestion(room, room.currentIndex + 1);
  });

  // HOST restarts back to lobby
  socket.on('host:restart-lobby', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room || room.hostSocketId !== socket.id) return;
    clearRoomTimers(room);
    room.phase = 'lobby';
    room.currentIndex = -1;
    room.answers.clear();
    room.lastReveal = null;
    room.lastRoundWinner = null;
    room.lastRoundFamilyWinner = null;
    room.paused = false;
    for (const player of room.players.values()) {
      resetPlayerStatsForGame(player);
    }
    broadcastState(room);
  });

  // PHONE subscribes to alphabetical roster of a room before picking user
  socket.on('room:get-roster', ({ roomCode } = {}, callback) => {
    const code = String(roomCode || '').trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      if (typeof callback === 'function') {
        callback({ ok: false, error: 'No encontramos esa sala. Revisa el código de 4 letras en la TV.' });
      }
      return;
    }

    // Leave previous picker room if any
    if (socket.data.pickerRoom && socket.data.pickerRoom !== code) {
      socket.leave(`picker:${socket.data.pickerRoom}`);
    }
    socket.join(`picker:${code}`);
    socket.data.pickerRoom = code;

    if (typeof callback === 'function') {
      callback({ ok: true, roster: getRoomRosterPayload(room) });
    }
  });

  // PLAYER leaves intentionally (frees up their preset user immediately!)
  socket.on('player:leave', () => {
    const room = rooms.get(socket.data.roomCode);
    const playerId = socket.data.playerId;
    if (!room || !playerId) return;
    if (room.phase === 'setup' || room.phase === 'lobby') {
      room.players.delete(playerId);
      room.answers.delete(playerId);
    } else {
      const p = room.players.get(playerId);
      if (p) p.connected = false;
    }
    socket.data.playerId = null;
    socket.data.role = null;
    broadcastState(room);
  });

  // PLAYER joins via preset alphabetical user OR custom name
  socket.on('player:join', ({ roomCode, presetId, customName, name, familyId, guestAvatarId, playerId } = {}, callback) => {
    const code = String(roomCode || '').trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      if (typeof callback === 'function') {
        callback({ ok: false, error: 'No encontramos esa sala. Revisa el código en la TV.' });
      }
      return;
    }

    // Reconnect existing playerId
    if (playerId && room.players.has(playerId)) {
      const existing = room.players.get(playerId);
      existing.socketId = socket.id;
      existing.connected = true;

      socket.join(`room:${room.code}`);
      socket.data.role = 'player';
      socket.data.roomCode = room.code;
      socket.data.playerId = existing.id;

      if (typeof callback === 'function') {
        callback({ ok: true, playerId: existing.id, state: getPlayerState(room, existing.id) });
      }
      broadcastState(room);
      return;
    }

    // Joining as a predetermined family member
    if (presetId) {
      const preset = PRESET_USER_MAP.get(presetId);
      if (!preset) {
        if (typeof callback === 'function') {
          callback({ ok: false, error: 'Ese usuario no está en la lista.' });
        }
        return;
      }

      const existingPresetPlayer = Array.from(room.players.values()).find((p) => p.presetId === preset.id);
      if (existingPresetPlayer) {
        if (existingPresetPlayer.connected) {
          if (typeof callback === 'function') {
            callback({ ok: false, error: `${preset.name} ya fue elegido en otro celular.` });
          }
          return;
        }
        // Reclaim disconnected preset player cleanly
        existingPresetPlayer.socketId = socket.id;
        existingPresetPlayer.connected = true;
        if (FAMILY_MAP.has(familyId)) {
          existingPresetPlayer.familyId = familyId;
        }
        socket.join(`room:${room.code}`);
        socket.data.role = 'player';
        socket.data.roomCode = room.code;
        socket.data.playerId = existingPresetPlayer.id;

        if (typeof callback === 'function') {
          callback({ ok: true, playerId: existingPresetPlayer.id, state: getPlayerState(room, existingPresetPlayer.id) });
        }
        broadcastState(room);
        return;
      }

      const newId = preset.id;
      const chosenFamilyId = FAMILY_MAP.has(familyId) ? familyId : preset.familyId;
      const player = {
        id: newId,
        presetId: preset.id,
        name: preset.name,
        avatar: preset.avatar,
        photoUrl: getPhotoUrl(preset.id, preset.name, preset.color, preset.avatar),
        familyId: chosenFamilyId,
        socketId: socket.id,
        connected: true,
        joinedAt: Date.now(),
        score: 0,
        lastDelta: 0,
        streak: 0,
        maxStreak: 0,
        correctCount: 0,
        majorityCount: 0,
        rebelCount: 0,
        bestPowerupGain: 0,
        powerupsLeft: INITIAL_POWERUPS,
        eraStats: { ayer: 0, hoy: 0, puente: 0 }
      };

      room.players.set(newId, player);
      socket.join(`room:${room.code}`);
      socket.data.role = 'player';
      socket.data.roomCode = room.code;
      socket.data.playerId = newId;

      if (typeof callback === 'function') {
        callback({ ok: true, playerId: newId, state: getPlayerState(room, newId) });
      }
      broadcastState(room);
      return;
    }

    // Joining via "Escribir otro usuario"
    const cleanName = String(customName || name || '').trim().slice(0, 24);
    if (!cleanName) {
      if (typeof callback === 'function') {
        callback({ ok: false, error: 'Elige tu nombre de la lista o escribe otro usuario.' });
      }
      return;
    }

    const duplicate = Array.from(room.players.values()).find(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      if (duplicate.connected) {
        if (typeof callback === 'function') {
          callback({ ok: false, error: `"${cleanName}" ya está en uso en esta sala.` });
        }
        return;
      }
      duplicate.socketId = socket.id;
      duplicate.connected = true;
      socket.join(`room:${room.code}`);
      socket.data.role = 'player';
      socket.data.roomCode = room.code;
      socket.data.playerId = duplicate.id;
      if (typeof callback === 'function') {
        callback({ ok: true, playerId: duplicate.id, state: getPlayerState(room, duplicate.id) });
      }
      broadcastState(room);
      return;
    }

    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'invitado';
    const newId = `guest-${slug}-${generateId().slice(0, 4)}`;
    const color = FALLBACK_COLORS[room.players.size % FALLBACK_COLORS.length];
    const chosenFamilyId = FAMILY_MAP.has(familyId) ? familyId : 'invitados';

    const takenAvatarIds = new Set();
    for (const p of room.players.values()) {
      if (p.guestAvatarId && p.connected) {
        takenAvatarIds.add(p.guestAvatarId);
      }
    }

    let resolvedAvatarId = null;
    if (guestAvatarId) {
      const cleanAvId = String(guestAvatarId).trim().toLowerCase();
      if (!GUEST_AVATAR_MAP.has(cleanAvId)) {
        if (typeof callback === 'function') {
          callback({ ok: false, error: 'Avatar no válido. Elige uno de la lista.' });
        }
        return;
      }
      if (takenAvatarIds.has(cleanAvId)) {
        if (typeof callback === 'function') {
          callback({ ok: false, error: 'Ese avatar ya fue elegido por otro invitado. Escoge otro disponible.' });
        }
        return;
      }
      resolvedAvatarId = cleanAvId;
    } else {
      const firstFree = GUEST_AVATARS.find((a) => !takenAvatarIds.has(a.id));
      if (firstFree) resolvedAvatarId = firstFree.id;
    }

    const player = {
      id: newId,
      presetId: null,
      guestAvatarId: resolvedAvatarId,
      name: cleanName,
      avatar: '🎁',
      photoUrl: resolvedAvatarId
        ? `/api/guest-avatar/${encodeURIComponent(resolvedAvatarId)}`
        : getPhotoUrl(newId, cleanName, color, '🎁'),
      familyId: chosenFamilyId,
      socketId: socket.id,
      connected: true,
      joinedAt: Date.now(),
      score: 0,
      lastDelta: 0,
      streak: 0,
      maxStreak: 0,
      correctCount: 0,
      majorityCount: 0,
      rebelCount: 0,
      bestPowerupGain: 0,
      powerupsLeft: INITIAL_POWERUPS,
      eraStats: { ayer: 0, hoy: 0, puente: 0 }
    };

    room.players.set(newId, player);
    socket.join(`room:${room.code}`);
    socket.data.role = 'player';
    socket.data.roomCode = room.code;
    socket.data.playerId = newId;

    if (typeof callback === 'function') {
      callback({ ok: true, playerId: newId, state: getPlayerState(room, newId) });
    }
    broadcastState(room);
  });

  // PLAYER answers (0..3 or family_list candidateId) with optional Comodín x2
  socket.on('player:answer', ({ optionIndex, candidateId, useDouble } = {}, callback) => {
    const room = rooms.get(socket.data.roomCode);
    const playerId = socket.data.playerId;
    if (!room || !playerId || room.phase !== 'question' || room.paused) {
      if (typeof callback === 'function') callback({ ok: false });
      return;
    }
    const player = room.players.get(playerId);
    if (!player || room.answers.has(playerId)) {
      if (typeof callback === 'function') callback({ ok: false });
      return;
    }

    const activeQuestions = getActiveQuestions(room);
    const activeQ = activeQuestions[room.currentIndex];
    const isFamilyList = activeQ && activeQ.voteType === 'family_list';

    if (isFamilyList) {
      const cleanCandId = String(candidateId || '').trim();
      const candidates = getFamilyVoteCandidates(room);
      const chosen = candidates.find((c) => c.id === cleanCandId);
      if (!chosen) {
        if (typeof callback === 'function') callback({ ok: false });
        return;
      }

      let appliedDouble = false;
      if (useDouble && player.powerupsLeft > 0) {
        appliedDouble = true;
        player.powerupsLeft -= 1;
      }

      room.answers.set(playerId, {
        optionIndex: -1,
        candidateId: chosen.id,
        candidateName: chosen.name,
        candidatePhotoUrl: chosen.photoUrl,
        usedDouble: appliedDouble,
        answeredAt: Date.now(),
        isCorrect: false,
        inMajority: false,
        isRebel: false,
        pointsEarned: 0
      });

      if (typeof callback === 'function') {
        callback({ ok: true, candidateId: chosen.id, usedDouble: appliedDouble });
      }

      broadcastState(room);
      checkAutoReveal(room);
      return;
    }

    const idx = Number(optionIndex);
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) {
      if (typeof callback === 'function') callback({ ok: false });
      return;
    }

    let appliedDouble = false;
    if (useDouble && player.powerupsLeft > 0) {
      appliedDouble = true;
      player.powerupsLeft -= 1;
    }

    room.answers.set(playerId, {
      optionIndex: idx,
      usedDouble: appliedDouble,
      answeredAt: Date.now(),
      isCorrect: false,
      inMajority: false,
      isRebel: false,
      pointsEarned: 0
    });

    if (typeof callback === 'function') {
      callback({ ok: true, optionIndex: idx, usedDouble: appliedDouble });
    }

    broadcastState(room);
    checkAutoReveal(room);
  });

  // PLAYER sends live reaction (trophy, crown, fire, star) during reveal/leaderboard/podium
  socket.on('player:react', ({ icon } = {}) => {
    const room = rooms.get(socket.data.roomCode);
    const playerId = socket.data.playerId;
    if (!room || !playerId || !room.hostSocketId) return;
    if (!['reveal', 'leaderboard', 'podium', 'lobby', 'feud'].includes(room.phase)) return;
    const allowed = ['trophy', 'crown', 'fire', 'star'];
    if (!allowed.includes(icon)) return;
    const player = room.players.get(playerId);
    if (!player) return;

    const now = Date.now();
    if (player.lastReactionAt && now - player.lastReactionAt < 450) return;
    player.lastReactionAt = now;

    io.to(room.hostSocketId).emit('tv:reaction', {
      id: `${playerId}-${now}`,
      icon,
      playerName: player.name,
      photoUrl: player.photoUrl
    });
  });

  // PLAYER switches their family team while in setup or lobby
  socket.on('player:change-family', ({ familyId } = {}, callback) => {
    const room = rooms.get(socket.data.roomCode);
    const playerId = socket.data.playerId;
    if (!room || !playerId || !['setup', 'lobby'].includes(room.phase)) {
      if (typeof callback === 'function') callback({ ok: false });
      return;
    }
    if (!FAMILY_MAP.has(familyId)) {
      if (typeof callback === 'function') callback({ ok: false, error: 'Familia no válida.' });
      return;
    }
    const player = room.players.get(playerId);
    if (!player) {
      if (typeof callback === 'function') callback({ ok: false });
      return;
    }
    player.familyId = familyId;
    broadcastState(room);
    if (typeof callback === 'function') callback({ ok: true, familyId });
  });

  socket.on('disconnect', () => {
    const room = rooms.get(socket.data.roomCode);
    if (!room) return;
    if (socket.data.role === 'player' && socket.data.playerId) {
      const player = room.players.get(socket.data.playerId);
      if (player && player.socketId === socket.id) {
        if (room.phase === 'setup' || room.phase === 'lobby') {
          // Free up preset slot if someone disconnects in lobby
          room.players.delete(player.id);
        } else {
          player.connected = false;
        }
        broadcastState(room);
        checkAutoReveal(room);
      }
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const lanIp = getLanIp();
  console.log('\n====================================================');
  console.log('  🎄 Nochebuena Trivia — Panel Principal + 2 Modos');
  console.log('====================================================');
  console.log(`  Pantalla TV (esta compu):    http://localhost:${PORT}/tv`);
  console.log(`  Celulares (misma red Wi-Fi): http://${lanIp}:${PORT}/play`);
  console.log('====================================================\n');
});
