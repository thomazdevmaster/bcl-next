import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverSh = path.join(root, 'scripts/browsermcp-server.sh');

const transport = new StdioClientTransport({
  command: 'bash',
  args: [serverSh],
  env: { ...process.env },
});

const client = new Client({ name: 'mcp-test', version: '1.0.0' }, { capabilities: {} });
await client.connect(transport);
const { tools } = await client.listTools();
console.log('toolCount', tools.length);
console.log(tools.map((t) => t.name).join(', '));
await client.close();
