# Install Singapore MCP

New to MCP? An MCP server is a small helper program that your AI app runs on your own computer so
it can look things up for you. You install it once, and after that you just ask questions in plain
English. This one runs locally and reads official Singapore public data; it has no Olano account,
telemetry, or analytics. See [Privacy](../PRIVACY.md).

**Find your app in the table and follow only that section.** The default install gives you the
**complete Olano Singapore suite**. You do not need to pick a category, and you do not need an API
key.

| Your app                                      | Follow this                               | How                         |
| --------------------------------------------- | ----------------------------------------- | --------------------------- |
| **Claude Desktop app**, the **Chat** tab      | [Claude Desktop app](#claude-desktop-app) | Download one file, click it |
| **Claude Code**, terminal or the **Code** tab | [Claude Code](#claude-code)               | Two `/plugin` commands      |
| **Codex app**                                 | [Codex app](#codex-app)                   | Add a server in Settings    |
| **Codex CLI**                                 | [Codex CLI](#codex-cli)                   | One `codex mcp add` command |

**Just want to see it work first?** You do not have to install anything at all. Message
[@OlanoSGBot](https://t.me/OlanoSGBot) on Telegram instead. See
[Try it on Telegram](../README.md#ask-on-telegram).

Not sure which one you have? If you type questions into a chat window, you are using the Claude
Desktop app. If you run `claude` in a terminal, or you use the **Code** tab inside the desktop app,
you are using Claude Code. Claude Code gets the better install, because it can load the Agent Skills
as well as the tools.

## Before you start

**Installing the Claude Desktop extension? Nothing to install first.** Claude Desktop ships its own
Node.js runtime and the extension carries everything else. Skip straight to
[Claude Desktop app](#claude-desktop-app).

**Every other route** runs the server with `npx`, which comes with Node.js. You need **Node.js 20 or
newer**.

1. Download the **LTS** installer from [nodejs.org](https://nodejs.org/) and run it.

2. Open a terminal (Terminal on macOS, PowerShell on Windows) and check the version:

   ```bash
   node --version
   ```

You should see `v20.` or higher, for example `v22.14.0`. If you get "command not found" or "not
recognized", close the terminal, open a new one, and try again. If it still fails, Node.js did not
install correctly.

You do **not** need to download this repository, clone anything, or run `npm install`. `npx` fetches
the published package for you the first time it runs.

## Claude Desktop app

> This section is for the **Chat** tab of the Claude Desktop app. If you use the **Code** tab,
> follow [Claude Code](#claude-code) instead. You get the eight Agent Skills there too.

### Route A: install the extension (recommended)

One file, one click, no terminal and no Node.js.

1. **Download the extension.**

   [**⬇ Download olano-singapore.mcpb**](https://github.com/olano-ai/mcp-singapore/releases/latest/download/olano-singapore.mcpb)

   It is about 2 MB and contains the whole server. Every published version is also listed on the
   [releases page](https://github.com/olano-ai/mcp-singapore/releases).

2. **Install it.** Double-click the downloaded file. Claude Desktop opens a review dialog showing
   what the extension adds. Select **Install**.

   If double-clicking does nothing, open Claude Desktop and drag the file onto the **Settings**
   window, or go to **Settings → Extensions → Advanced settings → Install Extension…** and pick it.

   Claude Desktop will note that the extension is not signed. That is expected for this project.

3. **Leave every setting blank and finish.** The four optional boxes are for free government API
   keys you probably do not have yet. Everything works without them, and you can add them later from
   **Settings → Extensions**.

4. **Ask a question.** No restart needed.

   > Show me the latest two-hour weather forecast for Singapore, with timestamps.

That is it, can already. To update later, download the file again and install it over the top.

### Route B: let an AI agent set it up for you

Already have Claude Code, Codex, Cursor, or another coding agent that can edit files on your
computer? Paste this and it will do the whole job:

```text
Please add the Olano Singapore MCP server to my Claude Desktop configuration.

1. Open my Claude Desktop config file, creating it if it does not exist:
   - macOS:   ~/Library/Application Support/Claude/claude_desktop_config.json
   - Windows: %APPDATA%\Claude\claude_desktop_config.json
   - Linux:   ~/.config/Claude/claude_desktop_config.json
2. Inside the "mcpServers" object, add an entry named "singapore" that runs the
   command "npx" with the arguments ["-y", "@olano/mcp-singapore"]. On Windows use
   the command "cmd" with ["/c", "npx", "-y", "@olano/mcp-singapore"] instead.
3. Keep every server that is already in the file and keep the JSON valid.
4. Do not add any API keys. Show me the final file and tell me to fully quit and
   reopen Claude Desktop.
```

This route needs Node.js on your computer. Route A does not.

### Route C: edit the configuration file yourself

1. **Open the settings file.** In Claude Desktop, open **Settings → Developer → Edit Config**. That
   button opens `claude_desktop_config.json` in your text editor and creates it if it is missing.

   <details>
   <summary>Can't find that menu? Open the file directly.</summary>

   | System  | File                                                              |
   | ------- | ----------------------------------------------------------------- |
   | macOS   | `~/Library/Application Support/Claude/claude_desktop_config.json` |
   | Windows | `%APPDATA%\Claude\claude_desktop_config.json`                     |
   | Linux   | `~/.config/Claude/claude_desktop_config.json`                     |

   On macOS the Settings window opens from **Claude** in the menu bar, not from the chat window. On
   Windows, check the Claude icon in the system tray. If the file does not exist, create it.

   </details>

2. **Paste the configuration.**

   If the file is **empty or brand new**, paste this entire block. The outer `{` and `}` matter:

   ```json
   {
     "mcpServers": {
       "singapore": {
         "command": "npx",
         "args": ["-y", "@olano/mcp-singapore"]
       }
     }
   }
   ```

   If the file **already has other servers**, keep them and add only the `singapore` entry, with a
   comma between entries:

   ```json
   {
     "mcpServers": {
       "some-server-you-already-had": {
         "command": "npx",
         "args": ["-y", "some-other-package"]
       },
       "singapore": {
         "command": "npx",
         "args": ["-y", "@olano/mcp-singapore"]
       }
     }
   }
   ```

   The same file is available at [`examples/claude-desktop.json`](../examples/claude-desktop.json).

   <details>
   <summary><strong>On Windows?</strong> Use this version instead.</summary>

   Windows installs `npx` as a `.cmd` script, which some builds of Claude Desktop cannot start
   directly. If the plain version above shows an error, wrap it in `cmd /c`:

   ```json
   {
     "mcpServers": {
       "singapore": {
         "command": "cmd",
         "args": ["/c", "npx", "-y", "@olano/mcp-singapore"]
       }
     }
   }
   ```

   </details>

3. **Save the file and fully restart Claude Desktop.** Closing the window is not enough. Quit the
   app completely (**Claude → Quit** on macOS, or right-click the tray icon and choose **Quit** on
   Windows), then open it again.

4. **Confirm it worked.** Click the **+** button next to the message box and look under
   **Connectors**. You should see `singapore` listed with its tools. Then ask a question:

   > Show me the latest two-hour weather forecast for Singapore, with timestamps.

   The first question may take 20–30 seconds while `npx` downloads the package. After that it is
   fast.

If `singapore` does not appear, see [If something is not working](#if-something-is-not-working).
Reference details are in [Claude Desktop](claude-desktop.md).

## Claude Code

> This covers both the `claude` terminal command and the **Code** tab in the Claude Desktop app.

Use the **plugin**. It installs the complete MCP server _and_ all eight Olano Agent Skills, which
teach Claude when to reach for which Singapore tool, so answers come back better sourced. It also
gives you a safe place to add the optional API keys later.

1. **Add the Olano marketplace.** Type this at the Claude Code prompt, exactly as shown, including
   the leading `/`:

   ```text
   /plugin marketplace add olano-ai/mcp-singapore
   ```

   This only registers the catalogue. Nothing is installed yet.

2. **Install the complete plugin:**

   ```text
   /plugin install olano-singapore@olano
   ```

   Choose **User scope** when it asks, so the plugin works in every project. If the summary says
   `Run /reload-plugins to activate.`, run that command too; otherwise the plugin is already live.

3. **Confirm and ask a question.** Run:

   ```text
   /mcp
   ```

   You should see `singapore` connected. Then try:

   > List every station on the Thomson-East Coast Line in order and identify the interchanges.

   The first call may take 20–30 seconds while the package downloads. After that it is fast.

### Prefer to have Claude do it?

Paste this into Claude Code and it will run the setup and check it for you:

```text
Install the complete Olano Singapore plugin for me. Run
`npx -y @olano/sg-cli setup claude`, verify it with
`npx -y @olano/sg-cli doctor claude`, and tell me when to start a new session.
Do not ask me for optional API keys yet.
```

### Prefer a terminal one-liner?

This does the same two steps without an interactive session, at user scope. It is safe to re-run
whenever you want to refresh the Olano marketplace:

```bash
npx -y @olano/sg-cli setup claude
npx -y @olano/sg-cli doctor claude
```

Start a new Claude Code session afterwards, or run `/reload-plugins` in an open one.

<details>
<summary><strong>Just the tools, without the Agent Skills</strong></summary>

```bash
claude mcp add --transport stdio --scope user singapore -- npx -y @olano/mcp-singapore
```

Start a new session and run `/mcp`. This installs every MCP tool but none of the packaged Agent
Skills, so Claude gets the same data with less guidance on how to use it. The plugin above is the
better default.

</details>

## Codex app

The Codex app and Codex CLI share the same MCP configuration, so you only need to install the server
once.

1. Open **Settings → MCP servers → Add server**.

2. Enter `singapore` as the name, choose **STDIO**, use `npx` as the command, and enter these
   arguments:

   ```text
   -y @olano/mcp-singapore
   ```

3. Save, select **Restart**, and type `/mcp` in a new conversation to confirm that `singapore` is
   connected.

Already installed it with the Codex CLI? Then there is nothing else to add. Restart the app and it
will use the same configuration.

## Codex CLI

1. Add the complete MCP server:

   ```bash
   codex mcp add singapore -- npx -y @olano/mcp-singapore
   ```

2. Confirm that it is enabled:

   ```bash
   codex mcp list
   ```

3. Start a new Codex session and run `/mcp`, then ask a question.

Prefer to ask Codex to do the installation? Paste this prompt:

```text
Install the complete Olano Singapore MCP for me. Run
`codex mcp add singapore -- npx -y @olano/mcp-singapore`, verify it with
`codex mcp list`, and tell me when to start a new session.
Do not request optional API keys yet.
```

The command intentionally has no `--profile` argument. With no profile selected,
`@olano/mcp-singapore` loads the complete suite.

## If something is not working

Find the row that matches what you see. The Node.js rows apply only to the `npx` routes: the Claude
Desktop extension has no such dependency.

| What you see                                       | What to do                                                                                                                                                                                          |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Double-clicking the `.mcpb` file does nothing      | Open Claude Desktop first, then drag the file onto its **Settings** window, or use **Settings → Extensions → Advanced settings → Install Extension…**.                                              |
| Claude Desktop warns the extension is not signed   | Expected. This project does not sign its bundles yet. Download only from the [releases page](https://github.com/olano-ai/mcp-singapore/releases).                                                   |
| The extension installed but Claude ignores it      | Open **Settings → Extensions** and confirm it is enabled. Extensions apply to new messages, not to a conversation already in progress.                                                              |
| `singapore` is not listed at all                   | On the configuration-file route, you did not fully quit and reopen the app. Closing the window is not enough: quit it completely, then reopen.                                                      |
| The server shows as failed or disconnected         | Run `node --version` in a terminal. If it is missing or below `v20`, install [Node.js](https://nodejs.org/) LTS and restart the app, or switch to the extension, which needs neither.               |
| It fails on Windows                                | Switch the config to `"command": "cmd"` with `"args": ["/c", "npx", "-y", "@olano/mcp-singapore"]`, then restart the app.                                                                           |
| Claude Desktop says the config file is invalid     | A missing or extra comma, or a missing outer `{`. Paste your file into a JSON validator, or copy [`examples/claude-desktop.json`](../examples/claude-desktop.json) over it and start again.         |
| The first question is very slow                    | Expected on the `npx` routes; the package downloads on first run. The extension has no first-run download.                                                                                          |
| Claude Code says `/plugin` is not a known command  | Update Claude Code: `npm install -g @anthropic-ai/claude-code@latest`, or `brew upgrade claude-code`. Then restart your terminal.                                                                   |
| The plugin installed but the tools are missing     | Run `/reload-plugins` in the session, or start a new session. Then run `/mcp` again.                                                                                                                |
| A tool reports a missing environment variable      | That tool needs a free key from OneMap or LTA DataMall. Add it in **Settings → Extensions**, or see [Credentials and caching](reference.md#credentials-and-caching). Everything else works without. |
| Claude answers from memory instead of using a tool | Ask for the source explicitly, for example "using the Singapore MCP tools, show the latest PSI readings with timestamps".                                                                           |

Check the exact state of a Claude Code install at any time:

```bash
npx -y @olano/sg-cli doctor claude
```

Still stuck? [Open an issue](https://github.com/olano-ai/mcp-singapore/issues) with your app name,
your operating system, how you installed, and the output of `node --version`.

## Optional: choose a smaller profile

The quick-start commands above install everything. Later, experienced users can choose a focused
profile to send fewer tool definitions to the model.

| Profile    | Good for                                                        |
| ---------- | --------------------------------------------------------------- |
| `property` | HDB, private property, neighbourhoods, amenities, and mortgages |
| `mobility` | MRT/LRT, buses, roads, parking, taxis, routing, and COE         |
| `business` | Companies, UENs, formations, sectors, retail, and tourism       |
| `economy`  | GDP, prices, jobs, income, population, and trade                |
| `civic`    | Weather, health, education, childcare, safety, and services     |
| `finance`  | Official rates, mortgage scenarios, FX, income, and inflation   |
| `all`      | The complete Singapore suite                                    |

Each profile has its own Claude Code plugin. Install one the same way as the complete plugin:

```text
/plugin install olano-singapore-property@olano
```

Or select a profile from a terminal, where `--profile` narrows the MCP server directly:

```bash
npx -y @olano/sg-cli setup claude property
codex mcp add singapore-property -- npx -y @olano/mcp-singapore --profile property
```

For Claude Desktop, add `"--profile", "property"` to the `args` array in the config file. The
one-click extension always loads the complete suite; use the configuration-file route if you want a
profile there.

## Questions to try

- “List every station on the Thomson-East Coast Line in order and identify the interchanges.”
- “Find the nearest MRT or LRT stations to latitude 1.29027, longitude 103.851959.”
- “Find the official public ACRA records matching `Olano` and show the UEN and entity status.”
- “Show the latest two-hour weather forecast and PSI, with timestamps.”
- “Compare Singapore CPI and retail sales over exactly matched monthly periods.”
- “Stress-test a S$600,000 mortgage at 2.5%, 3.5%, and 4.5%, showing every assumption.”

More examples are available in [Example questions](example-questions.md) or from:

```bash
npx -y @olano/sg-cli examples
```

Packages, transports, credentials and data sources are in the [reference](reference.md).
