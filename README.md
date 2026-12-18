# Crucible skills for Claude Code

This plugin teaches Claude to build 3D scenes with [Crucible](https://github.com/codepawl/crucible) and render them to PNG stills and MP4 video. It adds two skills.

- `build-crucible-scene` tells Claude how to model, light, animate and review a scene with the `scene_*` tools.
- `render-crucible-media` tells Claude how to export stills, render passes and video with render jobs.

## Add the Crucible MCP server

The skills use the tools of the Crucible MCP server. The plugin does not include the server, so add it one time with this command:

```text
claude mcp add crucible -- npx -y -p @codepawlhq/crucible crucible-mcp
```

The server runs on your computer and needs Node.js 20.19 or later. The first start downloads the `@codepawlhq/crucible` package from npm. Rendering uses a local headless Chrome, so you must install Chrome first.

The server reads and writes files only on your computer. It sends no scene data to CodePawl or to another service. The MCP tools accept no arbitrary code and no remote asset URLs.

One time a day, the server asks the npm registry for the newest version of `@codepawlhq/crucible` and tells you when an update is available. To turn off this check, set `CRUCIBLE_NO_UPDATE_CHECK=1`.

## What the plugin runs

The plugin contains only Markdown files, JSON files and one PNG icon. It runs no code and makes no network requests.

## Install the plugin

```text
/plugin marketplace add codepawl/crucible-plugin
/plugin install crucible@crucible-plugin
```

## Where the files come from

The skills are copies of the `skills/` folder in [codepawl/crucible](https://github.com/codepawl/crucible) at its latest release. A daily workflow copies them and sets the plugin version to that release. Send changes to the skills as pull requests to `codepawl/crucible`, not to this repository.

Guides for each feature are at [crucible.codepawl.com](https://crucible.codepawl.com). The plugin is MIT licensed.
