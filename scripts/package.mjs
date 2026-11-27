import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

function readJson(relPath) {
  const full = join(ROOT, relPath);
  return JSON.parse(readFileSync(full, 'utf8'));
}

const pluginManifest = readJson('plugin.json');

if (!pluginManifest.name || !pluginManifest.version) {
  throw new Error('plugin.json must define "name" and "version".');
}

const requiredFiles = [
  'plugin.json',
  'assets/logo.svg',
  'rules/AGENTS.md',
  'skills/auto-swarm/SKILL.md',
  'install-mac.sh',
  'install-windows.ps1'
];
for (const rel of requiredFiles) {
  if (!existsSync(join(ROOT, rel))) {
    throw new Error(`Missing required file before packaging: ${rel}`);
  }
}

const version = String(pluginManifest.version).replace(/^v/i, '');
const pluginDirName = pluginManifest.name;
const zipFileName = `${pluginDirName}-v${version}.zip`;

const distDir = join(ROOT, 'dist');
mkdirSync(distDir, { recursive: true });
const zipOutPath = join(distDir, zipFileName);
const shaOutPath = join(distDir, 'SHA256SUMS.txt');

const stageBase = join(tmpdir(), `${pluginDirName}-stage-${Date.now()}`);
const stagePluginDir = join(stageBase, pluginDirName);

try {
  mkdirSync(stagePluginDir, { recursive: true });

  const filesToCopy = [
    'plugin.json',
    'README.md',
    'README.zh-CN.md',
    'LICENSE',
    'install-mac.sh',
    'install-windows.ps1'
  ];
  for (const rel of filesToCopy) {
    const src = join(ROOT, rel);
    if (existsSync(src)) {
      cpSync(src, join(stagePluginDir, rel));
    }
  }

  for (const dir of ['assets', 'rules', 'skills']) {
    cpSync(join(ROOT, dir), join(stagePluginDir, dir), { recursive: true });
  }

  const macInstaller = join(stagePluginDir, 'install-mac.sh');
  if (existsSync(macInstaller)) {
    chmodSync(macInstaller, 0o755);
  }

  rmSync(zipOutPath, { force: true });
  execFileSync('zip', ['-qr', zipOutPath, pluginDirName, '-x', '*.DS_Store'], {
    cwd: stageBase,
    stdio: 'inherit'
  });

  const zipBytes = readFileSync(zipOutPath);
  const sha256 = createHash('sha256').update(zipBytes).digest('hex');
  writeFileSync(shaOutPath, `${sha256}  ${zipFileName}\n`, 'utf8');

  console.log(`Packaged ${zipFileName} (${zipBytes.length} bytes)`);
  console.log(`SHA256: ${sha256}`);
} finally {
  rmSync(stageBase, { recursive: true, force: true });
}
