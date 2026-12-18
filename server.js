// Mega Players Auction WebSocket server (no Firebase)
// Run: npm install && npm start
// Deploy this as a separate Node.js WebSocket service. Use wss:// in production.
const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const PORT = process.env.PORT || 8080;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'auction-rooms.json');
const rooms = new Map();

try {
  if (fs.existsSync(DATA_FILE)) {
    const saved = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    for (const [room, data] of Object.entries(saved)) rooms.set(room, { state: data.state || null, viewers: new Map() });
  }
} catch (err) {
  console.error('Could not load saved auction rooms:', err.message);
}
let persistTimer;
function persistRooms() {
  clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    const data = {};
    for (const [room, value] of rooms) data[room] = { state: value.state };
    try { fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2)); }
    catch (err) { console.error('Room persistence failed:', err.message); }
  }, 250);
}
function getRoom(code) {
  if (!rooms.has(code)) rooms.set(code, { state: null, viewers: new Map() });
  return rooms.get(code);
}
function send(ws, payload) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(payload));
}
function broadcast(room, payload, except) {
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN && client.roomCode === room && client !== except) send(client, payload);
  }
}
function viewerList(room) {
  const r = getRoom(room);
  const now = Date.now();
  for (const [id, viewer] of r.viewers) if (now - viewer.lastSeen > 35000) r.viewers.delete(id);
  return [...r.viewers.values()];
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
  res.end(JSON.stringify({ service: 'Mega Players Auction WebSocket', status: 'ok' }));
});
const wss = new WebSocket.Server({ server, maxPayload: 1024 * 1024 });

wss.on('connection', (ws) => {
  ws.roomCode = null;
  ws.sessionId = null;
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch (_) { return send(ws, { type: 'error', message: 'Invalid JSON message' }); }
    const roomCode = String(msg.room || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 48);
    if (!roomCode) return send(ws, { type: 'error', message: 'A valid room code is required' });

    if (msg.type === 'room:join') {
      if (ws.roomCode && ws.sessionId) {
        const oldRoom = getRoom(ws.roomCode);
        oldRoom.viewers.delete(ws.sessionId);
        broadcast(ws.roomCode, { type: 'presence:list', viewers: viewerList(ws.roomCode) });
      }
      ws.roomCode = roomCode;
      ws.sessionId = String(msg.sessionId || '').slice(0, 80);
      const room = getRoom(roomCode);
      send(ws, { type: 'room:state', state: room.state });
      const viewer = {
        sessionId: ws.sessionId, name: String(msg.name || 'Guest').slice(0, 60),
        role: String(msg.role || 'Watching').slice(0, 40), lastSeen: Date.now()
      };
      room.viewers.set(ws.sessionId, viewer);
      broadcast(roomCode, { type: 'presence:list', viewers: viewerList(roomCode) });
      return;
    }

    if (ws.roomCode !== roomCode) return send(ws, { type: 'error', message: 'Join this room before sending updates' });
    const room = getRoom(roomCode);

    if (msg.type === 'state:update') {
      if (!msg.state || typeof msg.state !== 'object') return;
      room.state = msg.state;
      persistRooms();
      broadcast(roomCode, { type: 'state:update', sessionId: ws.sessionId, state: room.state }, ws);
    } else if (msg.type === 'presence:heartbeat') {
      const viewer = {
        sessionId: ws.sessionId,
        name: String(msg.name || 'Guest').slice(0, 60),
        role: String(msg.role || 'Watching').slice(0, 40),
        lastSeen: Date.now()
      };
      room.viewers.set(ws.sessionId, viewer);
      broadcast(roomCode, { type: 'presence:list', viewers: viewerList(roomCode) });
    }
  });

  ws.on('close', () => {
    if (!ws.roomCode || !ws.sessionId) return;
    const room = getRoom(ws.roomCode);
    room.viewers.delete(ws.sessionId);
    broadcast(ws.roomCode, { type: 'presence:list', viewers: viewerList(ws.roomCode) });
  });
  ws.on('error', (err) => console.error('WebSocket client error:', err.message));
});

server.listen(PORT, () => console.log(`Auction WebSocket server listening on ${PORT}`));
