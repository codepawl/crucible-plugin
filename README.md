# Crucible skills for Claude Code

This plugin teaches Claude to build 3D scenes with [Crucible](https://github.com/codepawl/crucible) and render them to PNG stills and MP4 video. It adds two skills.

- `build-crucible-scene` tells Claude how to model, light, animate and review a scene with the `scene_*` tools.
- `render-crucible-media` tells Claude how to export stills, render passes and video with render jobs.

## The Crucible MCP server

The skills use the `scene_*` tools of the Crucible MCP server. This plugin does not include the server. The [Crucible guides](https://crucible.codepawl.com/docs/) say how to set it up.

The server runs on your computer. It reads and writes files only on your computer and sends no scene data to CodePawl or to another service. The MCP tools accept no arbitrary code and no remote asset URLs.

One time a day, the server asks the npm registry for the newest version of `@codepawlhq/crucible` and tells you when an update is available. To turn off this check, set `CRUCIBLE_NO_UPDATE_CHECK=1`.

## What the plugin runs

The plugin contains only Markdown files, JSON files and one PNG icon. It runs no code and makes no network requests.

## Install the plugin

```text
/plugin install crucible --marketplace codepawl/crucible-plugin
```

## Where the files come from

The skills are copies of the `skills/` folder in [codepawl/crucible](https://github.com/codepawl/crucible) at its latest release. A daily workflow copies them and moves the plugin version up to that release. A fix to the plugin alone raises the patch number. The sync changes two passages for the Claude directory: the skills point to the setup guide instead of a start command, and a review page goes on a public page only when the person asks. Send changes to the skills as pull requests to `codepawl/crucible`, not to this repository.

Guides for each feature are at [crucible.codepawl.com](https://crucible.codepawl.com). The plugin is MIT licensed.
