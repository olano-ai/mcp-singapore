# Claude Code plugins

The repository is an installable Claude Code marketplace named `olano`. Each plugin bundles a
server-side tool profile and the Agent Skills that teach Claude when and how to use it. Claude Code
starts the bundled MCP server automatically when the plugin is enabled.

Each plugin carries the server it runs in `server/`, as readable JavaScript: the compiled Olano
packages and their runtime dependencies at the versions in `package-lock.json`, no file over 256 KB
and about 150 files in all. Its `.mcp.json` starts it with
`node ${CLAUDE_PLUGIN_ROOT}/server/node_modules/@olano/mcp-singapore/dist/cli.js`, so nothing is
downloaded at install or start-up; Node.js 20 or newer must be on the `PATH`.
`scripts/build-plugin-server.mjs` writes that folder (see its header for how the two SDK files over
the limit are split unchanged into parts), and the release workflow rewrites it at each version.

## Install

This page is the reference. For a step-by-step first install, see
[Claude Code](install.md#claude-code) in the install guide.

Inside Claude Code, add the GitHub marketplace once. This registers the catalogue and installs
nothing:

```text
/plugin marketplace add olano-ai/mcp-singapore
```

Then install one plugin. `olano-singapore` is the complete suite and the right default. A focused
plugin sends fewer tool definitions to the model, which is worth choosing once you know which
category you need:

```text
/plugin install olano-singapore@olano
```

```text
/plugin install olano-singapore-property@olano
```

Choose **user** scope to make the plugin available in every project. If the install summary reports
`Run /reload-plugins to activate.`, run that command; otherwise the plugin is active immediately.
Confirm the MCP server with `/mcp` and the packaged skills with `/plugin`.

Or use the Olano CLI outside an interactive Claude session. It adds or refreshes the marketplace and
installs the matching plugin at user scope, and is safe to re-run:

```bash
npx -y @olano/sg-cli setup claude
npx -y @olano/sg-cli doctor claude
```

```bash
npx -y @olano/sg-cli setup claude property
npx -y @olano/sg-cli doctor claude property
```

`setup claude` shells out to `claude plugin marketplace add` and `claude plugin install`, so Claude
Code must be installed and on your `PATH`. Start a new session afterwards, or run `/reload-plugins`
in an open one. Use `--dry-run` with `setup claude` to print the exact non-interactive operations
without changing Claude Code configuration.

## Available plugins

| Plugin                     | MCP profile | Packaged skills                                              |
| -------------------------- | ----------- | ------------------------------------------------------------ |
| `olano-singapore`          | `all`       | All eight Singapore research, analysis, and developer skills |
| `olano-singapore-property` | `property`  | Property and finance                                         |
| `olano-singapore-mobility` | `mobility`  | MRT/LRT, buses, roads, parking, taxis, and COE               |
| `olano-singapore-business` | `business`  | Companies, UENs, sectors, and business context               |
| `olano-singapore-economy`  | `economy`   | Economic indicators and matched-period analysis              |
| `olano-singapore-civic`    | `civic`     | Weather, health, education, population, and public services  |
| `olano-singapore-finance`  | `finance`   | Official rates, mortgages, FX, income, and inflation         |

The focused plugins still include shared catalog, prompt-discovery, cache, and analytics tools. The
server's `singapore_tool_profiles` tool returns the exact active contract.

## Optional credentials

When a plugin is enabled, Claude Code can prompt for the optional credentials used by that profile:

- data.gov.sg API key;
- OneMap token; and
- LTA DataMall account key.

They are declared as sensitive plugin configuration and are substituted into the MCP process at
runtime. Do not place real values in `.mcp.json`, a project file, or a prompt. The server starts
without credentials and returns explicit errors only for operations that need them.

## Update and validate

Refresh the marketplace after an Olano release:

```text
/plugin marketplace update olano
```

Repository maintainers validate the complete marketplace with:

```bash
claude plugin validate .
npm run check:plugins
```

The repository check also verifies that plugin and npm versions match, every MCP command selects the
intended profile, every packaged skill is byte-for-byte equal to its canonical source, and every
plugin's `server/` matches a fresh `npm run build && npm run build:plugin-server`.

See the official Claude Code documentation for [plugin marketplaces](https://code.claude.com/docs/en/plugin-marketplaces),
[plugin components and user configuration](https://code.claude.com/docs/en/plugins-reference), and
[installing plugins](https://code.claude.com/docs/en/discover-plugins).
