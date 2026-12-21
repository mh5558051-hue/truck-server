const http = require('http');
const { Server } = require('socket.io');

const web = http.createServer((req, res) => res.end('Truck server OK'));
const io = new Server(web, { cors: { origin: '*' }, maxHttpBufferSize: 8e6 });
const rooms = new Map();

const text = (v, n) => String(v || '').slice(0, n);
const list = () => [...rooms.values()].map(r => ({ code: r.code, name: r.name, map: r.map,
  count: r.players.size, max: r.max, locked: r.locked, private: !!r.password, started: r.started, flag: r.flag, host: r.players.get(r.host) }));
const info = r => ({ code: r.code, name: r.name, map: r.map, max: r.max, host: r.host,
  locked: r.locked, started: r.started, players: [...r.players].map(([id, name]) => ({ id, name, slot: io.sockets.sockets.get(id)?.data.slot, flag: io.sockets.sockets.get(id)?.data.flag })) });
const update = r => { io.to(r.code).emit('room', info(r)); io.emit('rooms', list()); };

io.on('connection', socket => {
  const mine = () => rooms.get(socket.data.code);
  const on = (ev, fn) => socket.on(ev, (d, cb) => (d && d.flag && (socket.data.flag = text(d.flag, 4)), fn)(d || {}, typeof cb === 'function' ? cb : () => {}));

  function enter(r, name) {
    socket.data.code = r.code;
    const used = [...r.players.keys()].map(id => io.sockets.sockets.get(id)?.data.slot);
    socket.data.slot = [0, 1, 2, 3, 4, 5, 6, 7].find(n => !used.includes(n));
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
    socket.to(r.code).emit('left', socket.id);
    if (!r.players.size) { rooms.delete(r.code); io.emit('rooms', list()); return; }
    if (r.host === socket.id) r.host = r.players.keys().next().value;
    update(r);
  }

  on('list', (d, cb) => cb(list()));
  on('stats', (d, cb) => cb(io.engine.clientsCount));

  on('create', (d, cb) => {
    leave();
    let code;
    do code = String(Math.floor(100000 + Math.random() * 900000)); while (rooms.has(code));
    const r = { code, name: text(d.roomName, 30) || 'Room ' + code, map: text(d.map, 30),
      max: [2, 4, 6, 8].includes(d.max) ? d.max : 8, password: text(d.password, 4), flag: text(d.flag, 4),
      host: socket.id, locked: false, started: false, players: new Map() };
    rooms.set(code, r);
    enter(r, d.playerName);
    cb({ ok: true, room: info(r) });
  });

  on('join', (d, cb) => {
    const r = rooms.get(String(d.code));
    if (!r) return cb({ ok: false, error: 'Wrong Code' });
    if (r === mine()) return cb({ ok: true, room: info(r) });
    if (r.locked) return cb({ ok: false, error: 'Room Locked' });
    if (r.players.size >= r.max) return cb({ ok: false, error: 'Room Full' });
    if (r.password && r.password !== String(d.password)) return cb({ ok: false, error: 'Wrong Password' });
    leave();
    enter(r, d.playerName);
    cb({ ok: true, room: info(r) });
  });

  // position, rotation, lights, horn, dump: forwarded to the others in the room
  on('state', d => { if (mine()) socket.to(socket.data.code).volatile.emit('state', { id: socket.id, data: d }); });

  on('chat', d => {
    const r = mine();
    if (r) io.to(r.code).emit('chat', { name: r.players.get(socket.id), message: text(d.message, 200) });
  });

  const hostOnly = fn => d => { const r = mine(); if (r && r.host === socket.id) fn(r, d); };
  on('start', hostOnly(r => { r.started = true; io.to(r.code).emit('start'); update(r); }));
  on('lock', hostOnly((r, d) => { r.locked = !!d.locked; update(r); }));
  on('kick', hostOnly((r, d) => {
    const s = io.sockets.sockets.get(d.id);
    if (!s || s.id === socket.id || !r.players.has(s.id)) return;
    r.players.delete(s.id); s.leave(r.code); s.data.code = null;
    s.emit('kicked'); io.to(r.code).emit('left', s.id); update(r);
  }));

  on('soil', d => { if (mine() && Array.isArray(d.c)) socket.to(socket.data.code).emit('soil', d.c); });

  on('sync', d => { if (mine()) socket.to(socket.data.code).emit('sync', { id: socket.id, data: d }); });

  // helper seat: one helper per truck
  const peer = id => mine() && mine().players.has(id) && io.sockets.sockets.get(id);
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

  on('leave', leave);
  socket.on('disconnect', leave);
});

web.listen(process.env.PORT || 3000, () => console.log('Server running'));
