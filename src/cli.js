#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './server.js';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const staticRoot = path.resolve(__dirname, '..', 'static');
const args = process.argv.slice(2);
const cmd = args[0];
function getFlag(name, def){const i=args.indexOf(name);return i===-1?def:args[i+1];}
if (cmd === 'serve') {
  const port = parseInt(getFlag('--port','8070'),10);
  startServer(port, staticRoot);
} else {
  console.log('LogScope - offline log triage');
  console.log('Commands: serve [--port 8070]');
}
