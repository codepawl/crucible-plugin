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

// The Claude directory refuses a plugin whose text starts an undeclared MCP server or publishes without the user asking.
const directoryRewrites = [
  {
    file: 'build-crucible-scene/SKILL.md',
    find: /Start the server with `npx[^`]*`\s*\([^)]*without a GPU\)\./,
    replace:
      'The server is not part of this plugin. If the `scene_*` tools are missing, tell the person that these skills need the Crucible MCP server and that the guides at https://crucible.codepawl.com/docs/ say how to set it up.',
  },
  {
    file: 'build-crucible-scene/references/effects-and-feedback.md',
    find: /Host\s+the folder or send it\./,
    replace: 'Give the folder to the person. Put it on a public page only when the person asks for that.',
  },
];

for (const rewrite of directoryRewrites) {
  const path = resolve(root, 'plugin', rewrite.file);
  const text = await readFile(path, 'utf8');
  if (!rewrite.find.test(text)) {
    throw new Error(`The directory rewrite for ${rewrite.file} no longer matches. Update directoryRewrites in this script.`);
  }
  await writeFile(path, text.replace(rewrite.find, rewrite.replace));
}

// A plugin-only fix can carry a patch number above the Crucible release. Never move the version back.
function compareVersions(left, right) {
  const leftParts = left.split('.').map(Number);
  const rightParts = right.split('.').map(Number);
  for (let index = 0; index < 3; index += 1) {
    if (leftParts[index] !== rightParts[index]) return leftParts[index] - rightParts[index];
  }
  return 0;
}

const pluginVersion = compareVersions(version, pluginManifest.version) > 0 ? version : pluginManifest.version;
pluginManifest.version = pluginVersion;
await writeJson(pluginManifestPath, pluginManifest);

const marketplace = await readJson(marketplacePath);
for (const plugin of marketplace.plugins) plugin.version = pluginVersion;
await writeJson(marketplacePath, marketplace);

console.log(`Plugin synced to Crucible ${version} as plugin version ${pluginVersion}.`);
