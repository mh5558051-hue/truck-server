const http = require('http');
const { Server } = require('socket.io');

const MAX_PLAYERS = 10;
const KEEP_EMPTY = 30000; // an empty room waits this long so a dropped player can come back
const web = http.createServer((req, res) => res.end('Truck server OK'));
const io = new Server(web, { cors: { origin: '*' }, maxHttpBufferSize: 8e6, pingInterval: 20000, pingTimeout: 30000 });
process.on('uncaughtException', e => console.error('uncaught', e));
process.on('unhandledRejection', e => console.error('unhandled', e));
// most messages each client may send per second; extra ones are dropped
const LIMIT = { state: 20, voice: 20, sync: 10, load: 60, soil: 20, chat: 4 };
const rooms = new Map();

const text = (v, n) => String(v || '').slice(0, n);
const pick = (v, ok, def) => (ok.includes(v) ? v : def);
const MAPS = ['Quarry'];
const MODES = ['Take Job', 'Cargo', 'Free Roam', 'Convoy', 'Open World'];
const WEATHER = ['Sunny', 'Rainy', 'Foggy'];
const sk = id => io.sockets.sockets.get(id);

const list = () => [...rooms.values()].filter(r => r.players.size).map(r => ({ code: r.code, name: r.name, map: r.map, mapName: r.mapName,
  gameplay: r.gameplay, time: r.time, weather: r.weather,
  count: r.players.size, max: r.max, locked: r.locked, private: !!r.password, started: r.started, flag: r.flag,
  host: r.players.get(r.host) }));
const info = r => ({ code: r.code, name: r.name, map: r.map, mapName: r.mapName, gameplay: r.gameplay, time: r.time,
  weather: r.weather, trailer: r.trailer, cargo: r.cargo, max: r.max, host: r.host,
  locked: r.locked, started: r.started,
  players: [...r.players].map(([id, name]) => ({ id, name, slot: sk(id)?.data.slot, flag: sk(id)?.data.flag, pic: sk(id)?.data.pic,
    vehicle: sk(id)?.data.vehicle || 'truck', ready: id === r.host ? true : !!sk(id)?.data.ready })) });
const update = r => { io.to(r.code).emit('room', info(r)); io.emit('rooms', list()); };

io.on('connection', socket => {
  const mine = () => rooms.get(socket.data.code);
  const seen = {};
  const tooFast = ev => {
    if (!LIMIT[ev]) return false;
    const now = Date.now(), s = seen[ev] || (seen[ev] = { t: now, n: 0 });
    if (now - s.t >= 1000) { s.t = now; s.n = 0; }
    return ++s.n > LIMIT[ev];
  };
  // one bad message must never take the server down
  const on = (ev, fn) => socket.on(ev, (d, cb) => {
    if (tooFast(ev)) return;
    try {
      if (d && d.flag) socket.data.flag = text(d.flag, 4);
      if (d && d.pic !== undefined) socket.data.pic = /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]{1,60000}$/.test(d.pic) ? d.pic : '';
      fn(d || {}, typeof cb === 'function' ? cb : () => {});
    } catch (e) { console.error(ev, e); }
  });

  function enter(r, name, vehicle) {
    socket.data.code = r.code;
    socket.data.vehicle = vehicle === 'excavator' ? 'excavator' : 'truck';
    socket.data.ready = false;
    clearTimeout(r.gone);
    if (!r.players.size) r.host = socket.id;
    // trucks and excavators are numbered separately: each has its own start line
    const used = [...r.players.keys()].filter(id => sk(id)?.data.vehicle === socket.data.vehicle).map(id => sk(id).data.slot);
    let n = 0;
    while (used.includes(n)) n++;
    socket.data.slot = n;
    r.players.set(socket.id, text(name, 20) || 'Driver');
    socket.join(r.code);
    update(r);
  }
  function leave() {
    const r = mine();
    if (!r) return;
    r.players.delete(socket.id);
    socket.leave(r.code);
    socket.data.code = null;
    socket.data.ready = false;
    socket.to(r.code).emit('left', socket.id);
    if (!r.players.size) {
      r.gone = setTimeout(() => { if (!r.players.size) rooms.delete(r.code); }, KEEP_EMPTY);
      io.emit('rooms', list()); return;
    }
    if (r.host === socket.id) r.host = r.players.keys().next().value;
    update(r);
  }

  on('list', (d, cb) => cb(list()));
  on('stats', (d, cb) => cb(io.engine.clientsCount));

  on('create', (d, cb) => {
    leave();
    let code = text(d.code, 6).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length < 4 || rooms.has(code)) {
      do code = Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
      while (rooms.has(code));
    }
    const max = Math.min(MAX_PLAYERS, Math.max(1, parseInt(d.max, 10) || 8));
    const r = { code, name: text(d.roomName, 30) || 'Room ' + code, map: text(d.map, 30) || 'quarry',
      mapName: pick(d.mapName, MAPS, 'Quarry'), gameplay: pick(d.gameplay, MODES, 'Convoy'),
      time: text(d.time, 30) || '4:00 p.m. - Day', weather: pick(d.weather, WEATHER, 'Sunny'),
      trailer: !!d.trailer, cargo: !!d.cargo,
      max, password: text(d.password, 12), flag: text(d.flag, 4),
      host: socket.id, locked: false, started: false, players: new Map() };
    rooms.set(code, r);
    enter(r, d.playerName, d.vehicle);
    cb({ ok: true, room: info(r) });
  });

  on('join', (d, cb) => {
    const r = rooms.get(text(d.code, 6).toUpperCase());
    if (!r) return cb({ ok: false, error: 'Wrong Code' });
    if (r === mine()) return cb({ ok: true, room: info(r) });
    if (r.locked && r.players.size) return cb({ ok: false, error: 'Room Locked' });
    if (r.players.size >= r.max) return cb({ ok: false, error: 'Room Full' });
    if (r.password && r.password !== String(d.password)) return cb({ ok: false, error: 'Wrong Password' });
    leave();
    enter(r, d.playerName, d.vehicle);
    cb({ ok: true, room: info(r) });
  });

  // position, rotation, lights, horn, dump: forwarded to the others in the room
  on('state', d => { if (mine()) socket.to(socket.data.code).volatile.emit('state', { id: socket.id, data: d }); });

  on('chat', d => {
    const r = mine();
    if (!r) return;
    const m = { id: socket.id, name: r.players.get(socket.id), message: text(d.message, 200), at: Date.now() };
    (r.log = r.log || []).push(m); if (r.log.length > 50) r.log.shift();
    io.to(r.code).emit('chat', m);
  });

  on('ready', d => { const r = mine(); if (r) { socket.data.ready = !!d.ready; update(r); } });

  const hostOnly = fn => (d, cb) => { const r = mine(); if (r && r.host === socket.id) fn(r, d, cb); else cb({ ok: false, error: 'Only Host' }); };
  on('start', hostOnly((r, d, cb) => {
    const waiting = [...r.players.keys()].filter(id => id !== r.host && !sk(id)?.data.ready).length;
    if (waiting) return cb({ ok: false, error: 'Waiting for ' + waiting + ' player(s) to get ready' });
    r.started = true; io.to(r.code).emit('start'); update(r); cb({ ok: true });
  }));
  on('rename', hostOnly((r, d) => { r.name = text(d.name, 30) || r.name; update(r); }));
  on('lock', hostOnly((r, d) => { r.locked = !!d.locked; update(r); }));
  on('kick', hostOnly((r, d) => {
    const s = sk(d.id);
    if (!s || s.id === socket.id || !r.players.has(s.id)) return;
    r.players.delete(s.id); s.leave(r.code); s.data.code = null; s.data.ready = false;
    s.emit('kicked'); io.to(r.code).emit('left', s.id); update(r);
  }));

  // excavator -> truck owner: soil that fell into the truck bed
  on('load', d => {
    const r = mine();
    if (!r || !r.players.has(d.to) || !Array.isArray(d.c)) return;
    sk(d.to)?.emit('load', { c: d.c.slice(0, 400) });
  });

  on('soil', d => { if (mine() && Array.isArray(d.c)) socket.to(socket.data.code).emit('soil', d.c); });

  on('sync', d => { if (mine()) socket.to(socket.data.code).emit('sync', { id: socket.id, data: d }); });

  // helper seat: one helper per truck
  const peer = id => mine() && mine().players.has(id) && sk(id);
  on('seat_req', d => {
    const s = peer(d.id);
    if (!s || s === socket) return;
    if (s.data.helper && peer(s.data.helper)?.data.driver === s.id) return socket.emit('seat_res', { ok: false, full: true });
    s.emit('seat_req', { from: socket.id, name: mine().players.get(socket.id) });
  });
  on('seat_res', d => {
    const s = peer(d.to);
    if (!s) return;
    const ok = !!d.ok && !(socket.data.helper && peer(socket.data.helper)?.data.driver === socket.id);
    if (ok) { socket.data.helper = s.id; s.data.driver = socket.id; }
    s.emit('seat_res', { ok, id: socket.id });
  });
  on('seat_leave', () => { socket.data.driver = null; });

  // voice: relay to the room (or chosen players), at most 3 speakers at a time
  on('voice', d => {
    const r = mine();
    if (!r || !Buffer.isBuffer(d.a) || d.a.length > 2048) return;
    const now = Date.now(), talk = r.talk || (r.talk = new Map());
    for (const [id, t] of talk) if (now - t > 600) talk.delete(id);
    if (!talk.has(socket.id) && talk.size >= 3) return socket.emit('voice_busy');
    talk.set(socket.id, now);
    const to = Array.isArray(d.to) ? new Set(d.to) : null;
    for (const id of r.players.keys())
      if (id !== socket.id && (!to || to.has(id))) sk(id)?.volatile.emit('voice', { id: socket.id, a: d.a });
  });

  // profile picture: keep one small JPEG per player and share it with the room
  on('avatar', d => {
    const r = mine();
    if (!r) return;
    const av = r.av || (r.av = new Map());
    if (typeof d.img === 'string' && d.img.length < 30000 && d.img.startsWith('data:image/jpeg;base64,')) {
      av.set(socket.id, d.img);
      for (const id of r.players.keys()) if (id !== socket.id) sk(id)?.emit('avatar', { id: socket.id, img: d.img });
    }
    for (const [id, img] of av) if (id !== socket.id && r.players.has(id)) socket.emit('avatar', { id, img });
  });

  // truck colours: keep them per player and share with the room
  on('paint', d => {
    const r = mine();
    if (!r) return;
    const all = r.paint || (r.paint = new Map()), c = {};
    const hex = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
    for (const [k, p] of Object.entries(d.c || {}).slice(0, 60)) {
      if (!/^[a-z0-9]{1,8}$/i.test(k) || !p) continue;
      c[k] = { c: hex(p.c) ? p.c : undefined, i: hex(p.i) ? p.i : undefined, t: /^[a-z]{1,8}$/.test(p.t) ? p.t : undefined, m: typeof p.m === 'boolean' ? p.m : undefined };
    }
    all.set(socket.id, c);
    for (const id of r.players.keys()) if (id !== socket.id) sk(id)?.emit('paint', { id: socket.id, c });
    for (const [id, col] of all) if (id !== socket.id && r.players.has(id)) socket.emit('paint', { id, c: col });
  });

  // skin and interior of each player
  on('look', d => {
    const r = mine();
    if (!r || !d) return;
    const all = r.look || (r.look = new Map()), i = {}, hide = {};
    // texture ids and colours for every interior part (colour keys end in C)
    for (const [k, v] of Object.entries(d.i || {}).slice(0, 80))
      if (/^[a-zA-Z]{1,8}$/.test(k) && typeof v === 'string' && /^(#[0-9a-fA-F]{6}|[a-z_]{1,12})$/.test(v) && v !== 'constructor') i[k] = v;
    for (const k of ['Blind', 'Mats', 'Mattress']) if (d.i?.hide?.[k]) hide[k] = true;
    i.hide = hide;
    const s = typeof d.s === 'string' && d.s.length < 900000 && d.s.startsWith('data:image/jpeg;base64,') ? d.s : '';
    const l = { i, s };
    all.set(socket.id, l);
    for (const id of r.players.keys()) if (id !== socket.id) sk(id)?.emit('look', { id: socket.id, l });
    for (const [id, x] of all) if (id !== socket.id && r.players.has(id)) socket.emit('look', { id, l: x });
  });

  on('history', (d, cb) => cb(mine()?.log || []));
  on('social', d => { const r = mine(); if (r && d.to !== socket.id && r.players.has(d.to)) sk(d.to)?.emit('social', { from: socket.id, name: r.players.get(socket.id), t: text(d.t, 8), m: text(d.m, 200) }); });
  on('leave', leave);
  socket.on('disconnect', () => { try { leave(); } catch (e) { console.error(e); } });
});

web.listen(process.env.PORT || 3000, () => console.log('Server running'));
