import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serverPath = path.join(__dirname, 'server/dist/server.js');
const child = spawn('node', [serverPath], { stdio: 'inherit' });

child.on('exit', (code) => {
  process.exit(code || 0);
});