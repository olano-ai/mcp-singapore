# Reference

Packages, tool profiles, transports, credentials, data sources and the CLI. To install the server,
start with [Install Singapore MCP](install.md).

## Packages

The monorepo separates provider access, reusable analysis, and user-facing workflows. Install the
aggregate server for the complete experience or a focused executable when you only need one
provider.

| Package                  | Role                                                                                                                      | Credentials                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `@olano/mcp-singapore`   | Aggregate server: every provider, catalog, insight, rail, finance, analytics, prompt, resource, and cross-agency workflow | Depends on the selected tool          |
| `@olano/mcp-datagov`     | data.gov.sg catalog, metadata, rows, and real-time feeds                                                                  | Optional data.gov.sg key              |
| `@olano/mcp-onemap`      | OneMap address search, reverse geocoding, and routing                                                                     | OneMap token                          |
| `@olano/mcp-lta`         | LTA DataMall bus arrivals, traffic, parking, and taxi feeds                                                               | LTA DataMall Account Key              |
| `@olano/mcp-weather`     | Forecasts, temperature, rainfall, and PSI                                                                                 | Optional data.gov.sg key              |
| `@olano/mcp-catalog`     | Curated Singapore datasets, 27 ACRA entity shards, and SingStat tables                                                    | Optional data.gov.sg key              |
| `@olano/mcp-insights-sg` | Prompt discovery, semantic routing, period-aware comparisons, and derived public-data insights                            | Depends on the routed source          |
| `@olano/mcp-rail-sg`     | MRT/LRT stations, codes, lines, exits, interchanges, and nearest-location tools                                           | None; OneMap token for address lookup |
| `@olano/mcp-finance-sg`  | Official mortgage reference-rate history and transparent local mortgage calculations                                      | Optional data.gov.sg key              |
| `@olano/mcp-analytics`   | Deterministic local statistics, comparisons, correlations, and text sparklines                                            | None                                  |
| `@olano/mcp-core`        | Shared transport, safe HTTP client, caching, retries, and MCP result helpers                                              | None                                  |
| `@olano/sg-cli`          | Search, inspect, route, and invoke the complete suite from a terminal                                                     | Depends on the selected tool          |

Focused stdio/HTTP executables are available for the aggregate, data.gov.sg, OneMap, LTA, weather,
and rail packages. The other packages are reusable registration libraries composed by the aggregate
server.

## More ways to run it

### Run without saving MCP configuration

```bash
npx -y @olano/mcp-singapore
```

Add it to a client that accepts the common `mcpServers` format:

```json
{
  "mcpServers": {
    "singapore": {
      "command": "npx",
      "args": ["-y", "@olano/mcp-singapore"],
      "env": {
        "DATA_GOV_SG_API_KEY": "optional-data-gov-key",
        "ONEMAP_TOKEN": "your-onemap-token",
        "LTA_DATAMALL_API_KEY": "your-lta-account-key",
        "OLANO_SG_CACHE_DIR": "/absolute/path/to/olano-sg-cache"
      }
    }
  }
}
```

Remove credentials you do not use and never commit real values. The server starts without any
credential; only tools that require one will return a missing-credential error.

### Smaller server-side tool profiles

The aggregate defaults to `all`. To reduce the tool definitions sent to a model, select a focused
production profile without losing MCP prompts or resources:

```bash
npx -y @olano/mcp-singapore --profile mobility
OLANO_SG_PROFILE=property npx -y @olano/mcp-singapore
```

The stable profiles are `mobility`, `property`, `business`, `economy`, `civic`, and `finance`.
`singapore_tool_profiles` is always available and returns each profile's prefix contract, exact live
tool count, and optional tool-name inventory. The same definitions power `olano-sg profiles` and
`olano-sg profile <name>`. An unknown profile fails at startup instead of silently falling back to
`all`.

### MCP over Streamable HTTP

```bash
npx -y @olano/mcp-singapore --transport http --host 127.0.0.1 --port 3000
```

The MCP endpoint is `http://127.0.0.1:3000/mcp`. Localhost is the default bind address. Add TLS,
authentication, request limits, and operational monitoring before exposing it to a network.

Focused servers use the same flags:

```bash
npx -y @olano/mcp-rail-sg --transport http --port 3001
npx -y @olano/mcp-weather --transport http --port 3002
```

### CLI

The npm package is `@olano/sg-cli`; its executable is `olano-sg`.

```bash
npx -y @olano/sg-cli list
npx -y @olano/sg-cli search rail
npx -y @olano/sg-cli examples
npx -y @olano/sg-cli examples property
npx -y @olano/sg-cli ask "Compare recent HDB resale prices in Bedok"
npx -y @olano/sg-cli datasets economy
npx -y @olano/sg-cli prompts
npx -y @olano/sg-cli tool weather_two_hour_forecast '{}'
npx -y @olano/sg-cli setup claude property
npx -y @olano/sg-cli doctor claude property
```

`ask` and its `query` alias use a deterministic local router. They recommend tools, extract obvious
arguments, and report missing inputs; they do not send the question to an external model or silently
execute the recommendation. Use `tool` for an explicit invocation.

For client-specific reference, updates, and validation, see
[Claude Desktop](claude-desktop.md), [Claude Code plugins](claude-code.md), and
[Codex and OpenAI plugins](openai-plugins.md).

## Prompts and resources

The aggregate server packages reusable MCP prompts:

- `research-singapore`
- `research-neighbourhood`
- `research-company`
- `analyze-property`
- `analyze-mobility`

It also exposes read-only resources at `singapore://about`, `singapore://sources`, and
`singapore://examples`. Tool-based discovery is available through `singapore_prompt_categories`,
`singapore_prompt_examples`, `singapore_prompt_for_tool`, and `singapore_ask`.

## Packaged Agent Skills

The repository includes eight reusable workflows for clients that support Agent Skills:

- `research-singapore`: general locations, mobility, economy, population, environment, and public
  services research;
- `analyze-singapore-property`: HDB/private-property evidence, neighbourhood, transport, amenities,
  and educational mortgage scenarios;
- `research-singapore-business`: ACRA/UEN lookup, business formations, sectors, labour, inflation,
  exchange rates, retail, tourism, and trade context;
- `analyze-singapore-mobility`: MRT/LRT, bus, road, parking, taxi, routing, and COE analysis;
- `analyze-singapore-economy`: period- and unit-aware economic indicator analysis;
- `research-singapore-civic`: weather, health, education, population, safety, and public services;
- `analyze-singapore-finance`: official rates and transparent mortgage and affordability scenarios;
  and
- `develop-with-singapore-mcp`: profile selection, exact tool calls, credentials, transports, and
  troubleshooting.

See [skills/README.md](../skills/README.md) for installation and usage guidance.

## Credentials and caching

Start without government credentials. Add a key only when you need the corresponding provider
capabilities, using your client's supported secure credential storage or protected local environment
configuration. Do not commit real keys to configuration examples.

The registry manifest omits these keys from package installation inputs so directories do not
generate unnecessary credential placeholders. Their descriptions are retained under publisher
metadata as `optionalCredentials`, with `isSecret: true`. This custom documentation field is not
a client secret-storage mechanism. OneMap and LTA tools still require their respective credentials
when called; other tools and focused profiles can start without them.

| Variable               | Purpose                                                                    |
| ---------------------- | -------------------------------------------------------------------------- |
| `DATA_GOV_SG_API_KEY`  | Optional data.gov.sg key for production use and provider limits            |
| `ONEMAP_TOKEN`         | OneMap bearer token for authenticated OneMap tools and rail address lookup |
| `LTA_DATAMALL_API_KEY` | LTA DataMall subscriber Account Key for dynamic transport APIs             |
| `OLANO_SG_CACHE_DIR`   | Optional absolute directory for the persistent public-response cache       |
| `OLANO_SG_PROFILE`     | Optional aggregate tool profile; defaults to `all`                         |

Every provider uses an in-memory TTL cache. Setting `OLANO_SG_CACHE_DIR` additionally persists
eligible public responses between processes. Cache entries use provider-specific TTLs and hashed
keys, are partitioned by a hash of the request-header identity, and omit the entire query string from
stored source metadata. Response payloads can still contain addresses, company searches, or other
request results. Do not share one cache directory across untrusted tenants; protect it as application
data and clear it when retention requirements demand it. `singapore_cache_info` reports whether it is
enabled.

## Official upstream sources and attribution

The suite keeps source agency, dataset/table identifier, source URL, retrieval time, observation
period, units, and freshness caveats wherever the upstream format allows it.

- [data.gov.sg developer guide](https://guide.data.gov.sg/developer-guide/api-overview): Singapore
  public datasets published by their named agencies, including ACRA, HDB, URA, MOE, ECDA, IRAS,
  STB, EMA, SPF, MOH, NEA, MOM, CPF Board, CEA, BCA, SLA, PTC, LTA, MPA, MOF, IPOS, HSA, NParks,
  PA, MSF, and MAS datasets used by the curated catalog.
- [OneMap API documentation](https://www.onemap.gov.sg/apidocs/): Singapore Land Authority address,
  geocoding, and routing services.
- [LTA DataMall](https://datamall.lta.gov.sg/content/datamall/en.html): Land Transport Authority
  dynamic transport APIs and downloadable rail datasets.
- [SingStat Table Builder](https://tablebuilder.singstat.gov.sg/): Singapore Department of
  Statistics economic, business, labour, trade, and population tables.
- [Meteorological Service Singapore](https://www.weather.gov.sg/): official weather context; the
  implemented real-time feeds are retrieved through data.gov.sg.
- [Official bank interest rates dataset](https://data.gov.sg/datasets/d_5fe5a4bb4a1ecc4d8a56a095832e2b24/view):
  SingStat-published series sourced from the Monetary Authority of Singapore, including SORA and
  published bank interest-rate statistics.
- [Singapore Open Data Licence](https://data.gov.sg/open-data-licence): licence applying to covered
  data.gov.sg materials.

Rail tools additionally disclose the exact LTA snapshot date and source URL through
`rail_source_metadata`. API availability, data accuracy, rate limits, licences, and upstream terms
remain controlled by the respective providers. Applications must comply with those terms and retain
required attribution.

## Financial-data boundary

Olano integrates only the free official mortgage reference-rate dataset described above. It does
not expose live SGX quotes, lender product offers, or insurance premiums because no stable free
official API with suitable production and redistribution terms has been verified. It does not scrape
comparison sites or label third-party quote data as official Singapore data. Use
`finance_singapore_data_availability` for the current boundary and official reference links.

## Safety and engineering

Every tool advertises `readOnlyHint: true` and `destructiveHint: false` in MCP `tools/list`.
`openWorldHint` is true for tools that can query external APIs and false for local operations
such as charts, calculations and bundled rail lookups. These hints describe behavior, not permissions.

Zod validates inputs; upstream origins and paths are fixed in code;
requests use timeouts, bounded response sizes, retries, rate spacing, and caching; and tools return
explicit errors for missing credentials. Derived tools disclose assumptions and do not turn area,
company, crime, property, or finance data into unsupported personal conclusions.
