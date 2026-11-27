import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const ALLOWED_PLUGIN_KEYS = new Set([
  'name',
  'displayName',
  'version',
  'description',
  'logo',
  'suggestedPrompts',
  'author',
  'homepage',
  'repository',
  'disabled'
]);

test('plugin.json uses valid schema fields and matches package.json version', () => {
  const plugin = JSON.parse(readFileSync(join(ROOT, 'plugin.json'), 'utf8'));
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

  assert.equal(plugin.name, 'auto-swarm');
  assert.equal(plugin.version, pkg.version);
  assert.ok(plugin.description && plugin.description.length > 10);

  for (const key of Object.keys(plugin)) {
    assert.ok(ALLOWED_PLUGIN_KEYS.has(key), `Unexpected top-level key in plugin.json: ${key}`);
  }

  if (plugin.logo) {
    assert.ok(existsSync(join(ROOT, plugin.logo)), `Missing logo file: ${plugin.logo}`);
  }
  if (plugin.suggestedPrompts) {
    assert.ok(Array.isArray(plugin.suggestedPrompts));
    assert.ok(plugin.suggestedPrompts.length <= 3, 'suggestedPrompts should have at most 3 entries');
  }
});

test('rules/AGENTS.md is plain Markdown without frontmatter and enforces routing policy', () => {
  const rulesPath = join(ROOT, 'rules', 'AGENTS.md');
  assert.ok(existsSync(rulesPath));
  const content = readFileSync(rulesPath, 'utf8');

  assert.ok(!content.startsWith('---'), 'Plugin rules/AGENTS.md must not contain YAML frontmatter');
  assert.match(content, /auto-swarm/);
  assert.match(content, /Gemini 4 Hydrogen/);
  assert.match(content, /Gemini 4 Neon/);
  assert.match(content, /@verifier/);
  assert.match(content, /workspace:\s*"share"/);
});

test('skills/auto-swarm/SKILL.md has valid frontmatter and complete Swarm SOP', () => {
  const skillPath = join(ROOT, 'skills', 'auto-swarm', 'SKILL.md');
  assert.ok(existsSync(skillPath));
  const content = readFileSync(skillPath, 'utf8');

  assert.ok(content.startsWith('---\n'), 'SKILL.md must start with YAML frontmatter');
  const endIdx = content.indexOf('\n---\n', 4);
  assert.ok(endIdx > 4, 'SKILL.md frontmatter must be properly closed');

  const frontmatter = content.slice(4, endIdx);
  assert.match(frontmatter, /^name:\s*auto-swarm$/m);
  assert.match(frontmatter, /^description:/m);

  assert.match(content, /swarm\(action="models"\)/);
  assert.match(content, /Gemini 4 Hydrogen/);
  assert.match(content, /Gemini 4 Neon/);
  assert.match(content, /"share"/);
  assert.match(content, /@verifier/);
  assert.match(content, /git diff/);
});

test('install scripts exist and target the auto-swarm plugin directory', () => {
  const mac = readFileSync(join(ROOT, 'install-mac.sh'), 'utf8');
  const win = readFileSync(join(ROOT, 'install-windows.ps1'), 'utf8');

  assert.match(mac, /PLUGIN_NAME="auto-swarm"/);
  assert.match(mac, /\.gemini\/config\/plugins/);
  assert.match(win, /\$pluginName = 'auto-swarm'/);
  assert.match(win, /\.gemini\\config\\plugins/);
});
