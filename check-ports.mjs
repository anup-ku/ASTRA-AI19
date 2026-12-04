import net from 'node:net';

const checks = [
  { name: 'Backend', host: '127.0.0.1', port: 5000 },
  { name: 'Frontend', host: '127.0.0.1', port: 5173 },
];

function isFree(host, port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    const finish = (free) => {
      try { server.close(); } catch {}
      resolve(free);
    };
    server.once('error', () => finish(false));
    server.once('listening', () => finish(true));
    server.listen(port, host);
  });
}

const results = [];
for (const item of checks) {
  results.push({ ...item, free: await isFree(item.host, item.port) });
}

console.log('JARVIS port check');
for (const r of results) {
  console.log(`- ${r.name}: ${r.host}:${r.port} -> ${r.free ? 'AVAILABLE' : 'IN USE'}`);
}

const busy = results.filter((r) => !r.free);
if (busy.length) {
  console.error('\nPort conflict detected. Stop the process using the listed port(s), then run npm run dev again.');
  process.exit(1);
}

console.log('\nPorts are ready: backend 5000, frontend 5173.');
