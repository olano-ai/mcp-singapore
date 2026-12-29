<a id="readme-top"></a>

<h1 align="center">
  <img src="docs/images/banner.png" alt="Singapore MCP by Olano AI. Ask your agent about Singapore." width="100%">
</h1>

<div align="center">

**Ask Claude, Codex or any MCP client about homes, trains, companies, weather and the economy in Singapore.**

[![CI](https://github.com/olano-ai/mcp-singapore/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/olano-ai/mcp-singapore/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/%40olano%2Fmcp-singapore?color=2b6cb0&labelColor=161614)](https://www.npmjs.com/package/@olano/mcp-singapore)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-2b6cb0?labelColor=161614)](https://nodejs.org/)
[![License MIT](https://img.shields.io/badge/license-MIT-2b6cb0?labelColor=161614)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/olano-ai/mcp-singapore?style=flat&color=2b6cb0&labelColor=161614)](https://github.com/olano-ai/mcp-singapore/stargazers)
[![Clones](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Folano-ai%2Folano%2Fstats%2Fmcp-singapore%2Fbadges%2Fclones.json&color=2b6cb0&labelColor=161614)](#clones)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-2b6cb0?labelColor=161614)](CONTRIBUTING.md)

[**Quick start**](#quick-start) · [**Demos**](#watch-the-demos) · [**Ask on Telegram**](#ask-on-telegram) · [**Example questions**](docs/example-questions.md) · [**Reference**](docs/reference.md) · [**Contribute**](#contributing)

</div>

Singapore MCP is a [Model Context Protocol](https://modelcontextprotocol.io/) server with
**295 read-only tools** for Singapore public data: data.gov.sg, OneMap, LTA DataMall and SingStat.
Tools return the source agency, period and units wherever the upstream data includes them, so you can
check the answer. It runs on your computer, and most tools need no API key.

> [!NOTE]
> This is an independent community project. It is not affiliated with or endorsed by the Singapore
> Government or any government agency.

## Quick start

Find your app and follow that row. You get the complete suite, with no account and no API key.

| Your app                      | What to do                                                                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Claude Desktop** (Chat tab) | [Download `olano-singapore.mcpb`](https://github.com/olano-ai/mcp-singapore/releases/latest/download/olano-singapore.mcpb), double-click it and select **Install**. Leave the optional settings blank. |
| **Claude Code**               | Run the two `/plugin` commands below. You also get eight Agent Skills.                                                                                                                                 |
| **Codex** (app or CLI)        | Run the `codex mcp add` command below.                                                                                                                                                                 |
| **Another MCP client**        | Add the JSON configuration below.                                                                                                                                                                      |

Everything except the Claude Desktop extension needs [Node.js 20 or newer](https://nodejs.org/).

**Claude Code**

```text
/plugin marketplace add olano-ai/mcp-singapore
/plugin install olano-singapore@olano
```

**Codex**

```bash
codex mcp add singapore -- npx -y @olano/mcp-singapore
```

**Clients that use `mcpServers`**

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

Then ask your first question:

> List every station on the Thomson-East Coast Line in order and identify the interchanges.

The first `npx` run can take 20 to 30 seconds while the package downloads. The
[install guide](docs/install.md) has each step in detail, Windows settings and
[fixes for common problems](docs/install.md#if-something-is-not-working).

## Watch the demos

Both clips show real tool results. Neither tool needs an API key. You can also
[read the transcripts](docs/images/README.md) and run the same calls yourself.

### Find the nearest MRT station

`rail_nearest_stations` answers from the LTA station data bundled with the server.

<p align="center">
  <a href="docs/images/nearest-station.mp4"><img src="docs/images/nearest-station.gif" width="704" alt="The server lists 295 read-only tools. The nearest stations to a point are City Hall at 331 metres, Esplanade at 526 metres and Clarke Quay at 627 metres."></a><br>
  <a href="docs/images/nearest-station.mp4"><b>Watch the station demo</b> (MP4, 14 seconds)</a>
</p>

### Stress-test a mortgage

`finance_mortgage_stress_test` calculates monthly payments on your machine from rates you choose.

<p align="center">
  <a href="docs/images/mortgage-stress-test.mp4"><img src="docs/images/mortgage-stress-test.gif" width="704" alt="A 600,000 dollar mortgage over 25 years costs 2,692 dollars a month at 2.5 percent, 3,004 at 3.5 percent and 3,335 at 4.5 percent."></a><br>
  <a href="docs/images/mortgage-stress-test.mp4"><b>Watch the mortgage demo</b> (MP4, 14 seconds)</a>
</p>

## What can I ask?

| Topic          | Try asking                                                                      |
| -------------- | ------------------------------------------------------------------------------- |
| Homes          | “Show recent 4-room HDB resale prices in Bedok, with the median and quartiles.” |
| Getting around | “When are the next buses arriving at stop 01012?”                               |
| Companies      | “Find the ACRA records matching `Olano` and show the UEN and status.”           |
| Cars           | “What is the latest Category B COE premium?”                                    |
| Weather        | “Show the two-hour forecast and the latest PSI, with timestamps.”               |
| Economy        | “Compare CPI and retail sales over matching months.”                            |

There are [many more example questions](docs/example-questions.md), including ones that combine
several agencies.

## Ask on Telegram

To try it without installing anything, message [**@OlanoSGBot**](https://t.me/OlanoSGBot) and ask in
plain English. It is free and needs no API key.

The bot is hosted by Olano in Singapore. Your message goes to a third-party language-model provider,
which may process it outside Singapore. Send `/forget` to delete the memory and conversation data it
holds for you, and read [Privacy](PRIVACY.md) before sending anything sensitive.

## Add keys or choose fewer tools

Some tools need a free government key. Everything else works without one.

| Variable               | What it unlocks                                                |
| ---------------------- | -------------------------------------------------------------- |
| `LTA_DATAMALL_API_KEY` | Live buses, traffic, taxis and carparks from LTA DataMall      |
| `ONEMAP_TOKEN`         | OneMap address search and routes, and stations near an address |
| `DATA_GOV_SG_API_KEY`  | Optional. Higher data.gov.sg limits for production use         |

To send fewer tool definitions to the model, pick a profile: `property`, `mobility`, `business`,
`economy`, `civic` or `finance`.

```bash
npx -y @olano/mcp-singapore --profile property
```

The [reference](docs/reference.md) covers profiles, focused packages, the `olano-sg` CLI,
Streamable HTTP, caching and data sources.

## Know the limits

- Every tool is read-only.
- Some datasets update monthly or yearly, and some have stopped updating. Ask for the observation
  date when it matters.
- Mortgage results use official reference rates or rates you supply. They are not lender offers or
  financial advice. See the [financial-data boundary](docs/reference.md#financial-data-boundary).
- Government data stays subject to each agency's terms, including the
  [Singapore Open Data Licence](https://data.gov.sg/open-data-licence). Keep the
  [required attribution](docs/reference.md#official-upstream-sources-and-attribution).

## Star history

[![Star history chart](https://api.star-history.com/svg?repos=olano-ai/mcp-singapore&type=Date)](https://star-history.com/#olano-ai/mcp-singapore&Date)

## Clones

<img src="https://raw.githubusercontent.com/olano-ai/olano/stats/mcp-singapore/charts/traffic.svg" alt="Cumulative clones for olano-ai/mcp-singapore since the first recorded day">

## Contributing

<a href="CONTRIBUTING.md"><img src="docs/images/contribute.png" alt="Your first pull request. Run the tests without an API key." width="100%"></a>

A useful first change is a clearer install step, a better example question or a test for an unusual
date range. You need Node.js 20 or newer.

```bash
git clone https://github.com/olano-ai/mcp-singapore.git
cd mcp-singapore
npm ci
npm test
```

[Contributing guide](CONTRIBUTING.md) · [Architecture](docs/architecture.md) · [Report a problem](https://github.com/olano-ai/mcp-singapore/issues) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Report a vulnerability privately](SECURITY.md)

Built in Singapore by [Olano](https://olano.sg) and released under the [MIT License](LICENSE).

<p align="right"><a href="#readme-top">Back to top ↑</a></p>
