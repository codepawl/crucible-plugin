// Copies the plugin's skills from a Crucible checkout and sets the plugin version and the pinned npm version.
// Usage: node scripts/sync-from-release.mjs <path to crucible/skills> <version>
import { cp, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const [upstreamSkillsArgument, version] = process.argv.slice(2);
if (!upstreamSkillsArgument || !/^\d+\.\d+\.\d+$/.test(version ?? '')) {
  throw new Error('Pass the path to crucible/skills and a release version such as 0.27.0.');
}

const root = resolve(import.meta.dirname, '..');
const upstreamSkills = resolve(upstreamSkillsArgument);
const packageName = '@codepawlhq/crucible';
const pluginManifestPath = resolve(root, 'plugin/.claude-plugin/plugin.json');
const marketplacePath = resolve(root, '.claude-plugin/marketplace.json');

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

async function writeJson(path, value) {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
}

const pluginManifest = await readJson(pluginManifestPath);
for (const skillPath of pluginManifest.skills) {
  const target = resolve(root, 'plugin', skillPath);
  await rm(target, { recursive: true, force: true });
  await cp(resolve(upstreamSkills, skillPath), target, { recursive: true });
}

pluginManifest.version = version;
const serverArgs = pluginManifest.mcpServers.crucible.args;
const packageArgIndex = serverArgs.findIndex(argument => argument.startsWith(`${packageName}@`));
serverArgs[packageArgIndex] = `${packageName}@${version}`;
await writeJson(pluginManifestPath, pluginManifest);

const marketplace = await readJson(marketplacePath);
for (const plugin of marketplace.plugins) plugin.version = version;
await writeJson(marketplacePath, marketplace);

console.log(`Plugin synced to Crucible ${version}.`);
