import net from 'net';

export async function findAvailablePort(start: number, maxPort: number = start + 10): Promise<number> {
  for (let port = start; port <= maxPort; port++) {
    const available = await new Promise<boolean>((resolve) => {
      const server = net.createServer();
      server.once('error', () => resolve(false));
      server.once('listening', () => {
        server.close();
        resolve(true);
      });
      server.listen(port, 'localhost');
    });
    if (available) return port;
  }
  throw new Error(`No available port found between ${start} and ${maxPort}`);
}
