// Przekazuje localhost:<port> na <host>:<port>. Użycie: node tcp-forward.mjs <port> <host>
// - w kontenerze: 8080 → host, żeby proxy.conf.json trafiał w backend uruchomiony na hoście
//   (tak samo 8088 → serwer obrazków);
// - na hoście: 4200 → kontener, żeby aplikacja była pod http://localhost:4200.
import { connect, createServer } from 'node:net';

const [port, host] = process.argv.slice(2);
createServer((client) => {
  const upstream = connect(Number(port), host);
  client.pipe(upstream).pipe(client);
  client.on('error', () => upstream.destroy());
  upstream.on('error', () => client.destroy());
})
  .on('error', (error) => {
    // Port zajęty = przekierowanie już działa.
    process.exit(error.code === 'EADDRINUSE' ? 0 : 1);
  })
  .listen(Number(port), '127.0.0.1');
