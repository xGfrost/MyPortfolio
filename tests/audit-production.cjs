// npm is offline by default in this workspace; require an actual registry audit.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const result = spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npm.cmd audit --omit=dev --offline=false --json'], { encoding: 'utf8' });
if (!result.stdout.trim().startsWith('{')) throw new Error(result.stderr || 'No audit JSON');
const audit = JSON.parse(result.stdout);
fs.writeFileSync('docs/production-dependency-audit.json', JSON.stringify(audit, null, 2));
const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'));
console.log(JSON.stringify({ metadata: audit.metadata, packages: Object.entries(audit.vulnerabilities || {}).map(([name, value]) => ({name, severity: value.severity, installed: value.nodes.map(path => lock.packages[path]?.version), range: value.range, fixAvailable: value.fixAvailable})) }, null, 2));
process.exitCode = result.status;
