# Example questions

Ask these in an MCP client, or use `olano-sg examples [category]` to browse the packaged prompt
catalog. Results depend on upstream coverage and, for a few tools, on the optional keys in
[Credentials and caching](reference.md#credentials-and-caching). Not installed yet? Ask a few of these on
Telegram first with [@OlanoSGBot](https://t.me/OlanoSGBot), or go straight to
[Quick start](install.md).

## Companies and ACRA

- “Find the official public ACRA records matching `Olano` and show the UEN and entity status.”
- “Look up this exact UEN across all ACRA shards; make any match uncertainty explicit.”
- “Compare monthly business formations and cessations, then calculate net formations.”
- “How have formations changed for two SSIC sectors over matched periods?”

## HDB and private property

- “Show recent 4-room HDB resale transactions in Bedok and calculate the median and quartiles.”
- “Compare HDB resale price per square metre between Tampines and Jurong East.”
- “Find HDB carparks whose address contains `Bishan` and group them by carpark type.”
- “Show bounded private-property transaction evidence for a project or district.”
- “Build a property-area brief for Queenstown with OneMap location context.”

The first example is a single MCP operation. `hdb_resale_stats` applies the exact town and flat-type
filters, selects the latest available matching month by default, returns the transaction rows, and
calculates the range, median, Q1, Q3, and price per square metre inside the server:

```bash
npx -y @olano/sg-cli tool hdb_resale_stats '{"town":"BEDOK","flatType":"4 ROOM"}'
```

Use `latestMonths`, `startMonth`, or `endMonth` to choose a different period. A direct dataset
download is not required. This operation is available in the aggregate server's `all` and
`property` profiles; it is not part of the focused `@olano/mcp-datagov` row-reader package.

## COE, buses, roads, parking, and taxis

- “What is the latest Category B COE premium, quota, number of bids, and bid-to-quota ratio?”
- “Show the last 12 Category A bidding exercises and changes from the prior premium.”
- “When are the next buses arriving at this bus stop?”
- “List current traffic incidents and nearby traffic-camera images.”
- “Show live LTA carpark availability and taxi availability.”

## MRT and LRT

- “What are the MRT/LRT codes and line connections for Paya Lebar?”
- “List every station on the Thomson-East Coast Line.”
- “Which official station exits belong to City Hall?”
- “Find the five nearest rail stations to latitude 1.29027, longitude 103.851959.”
- “Find rail stations near `1 Fullerton Road` and state whether distance is straight-line or walking.”
- “List MRT/LRT interchanges and show the date of each bundled source snapshot.”

## Weather, PSI, rainfall, and dengue

- “Show the current two-hour forecast for Singapore areas.”
- “What are the latest temperature and rainfall readings by station?”
- “Show the 24-hour forecast, four-day outlook, and latest PSI readings.”
- “Find current dengue-cluster records and include the dataset freshness.”

## Education and childcare

- “Find MOE schools matching `Nanyang` and show the official dataset fields.”
- “Find ECDA childcare centres in an area and summarise any published vacancy fields.”
- “Resolve this address with OneMap before comparing nearby school or childcare records.”

## GDP, prices, labour, income, FX, tax, and trade

- “Show the latest GDP growth observations and compare selected industries.”
- “Calculate year-on-year CPI change using the same month, not adjacent months.”
- “Compare retail-sales year-on-year change with CPI over matched monthly periods.”
- “Show median-income history, employment by sector, and calculated employment growth.”
- “Show unemployment and resident labour-force participation history.”
- “Find official MAS exchange-rate observations and preserve each published unit.”
- “Show IRAS tax-collection history and calculate category shares only where units match.”
- “Show Singapore merchandise-trade history from SingStat.”

## Tourism, population, health, energy, crime, and hawkers

- “Rank visitor-arrival source markets for the latest published period.”
- “Show tourism receipts history and warn me if the curated dataset is stale.”
- “Compare population, live births, deaths, marriages, and divorces over available periods.”
- “Show disease-case history, its last observation, and a clear frozen-data warning if applicable.”
- “Show electricity-generation history and the source agency.”
- “Compare like-for-like recorded-crime series without inferring neighbourhood or individual risk.”
- “Find NEA hawker centres matching `Maxwell` and profile the published fields.”

## Rentals, fares, CPF, procurement, and other shared catalogue datasets

These datasets have no tools of their own. `singapore_catalog_list` returns their keys, and
`singapore_catalog_search`, `singapore_catalog_metadata`, `singapore_catalog_profile`, and
`singapore_catalog_freshness` read any of them by key. They are available in every tool profile.

- “Show the newest HDB rental contracts for 4-room flats in Bedok and the median rent by quarter.”
- “Compare the HDB resale price index with the private residential price and rental indices.”
- “What is the MRT fare for a 12 km adult card trip under the current fare table?”
- “List Singapore public holidays for next year.”
- “Show CPF contribution rates by age group and the current Full Retirement Sum.”
- “Show monthly container throughput and vessel calls at the port for the last two years.”
- “Find GeBIZ tenders awarded by an agency and total the awarded amounts.”
- “Show graduate employment rates and median starting salaries for a degree course.”
- “Find retail pharmacies, community clubs, or parks whose name or address matches a place.”

```bash
npx -y @olano/sg-cli tool singapore_catalog_search \
  '{"dataset":"hdb_rental","filters":{"town":"BEDOK","flat_type":"4-ROOM"},"sortBy":"rent_approval_date","limit":5}'
```

The full key list is in the [`@olano/mcp-catalog` README](../packages/catalog/README.md).

## Mortgage reference rates

- “Show the latest official SORA and published housing-loan reference-rate series.”
- “Show 24 months of official mortgage reference-rate context and identify the latest period.”
- “At a user-supplied illustrative rate, calculate the monthly payment on a S$600,000 mortgage.”
- “Stress-test that mortgage at 2.5%, 3.5%, and 4.5%, with assumptions shown.”

These are official reference-rate statistics and educational calculations, not live lender offers,
credit decisions, or personal financial advice.

## Cross-series analysis and discovery

- “Align these quarterly GDP and monthly CPI series to annual periods and explain the aggregation.”
- “Compare two matched series and return observations, Pearson correlation, and calculation notes.”
- “Create a text sparkline and chart-ready points for these observations.”
- “Which Olano tool should answer: ‘How competitive was the latest COE bidding exercise?’”
- “List prompt categories, then show examples for rail and property.”
- “Show the compatibility record for `sg_cross_dataset`.”

## Advanced: multi-step and cross-agency questions

These are where the eight packaged Agent Skills and the analytics tools earn their keep. Each one
spans several agencies or several periods, so the answer has to align units, match periods, and keep
every source attached. Ask them in a client that has the Agent Skills installed (the
[Claude Code plugin](install.md#claude-code) or the [Claude Desktop extension](install.md#claude-desktop-app)), and
Claude will chain the tools itself.

**Property and affordability**

- “Build a Queenstown property brief: recent 4-room resale medians and quartiles, the nearest MRT
  stations with walking versus straight-line distance stated, nearby schools and childcare, and an
  illustrative mortgage at 3.5% on the median price. Show every assumption and source.”
- “Compare HDB resale price per square metre across Tampines, Bedok, and Jurong East over matched
  months, then test whether the ranking survives switching to a different flat type.”
- “Stress-test a S$600,000 mortgage at 2.5%, 3.5%, and 4.5% against the latest published SORA and
  housing-loan reference rates, and say plainly which parts are official statistics and which are my
  own illustrative assumptions.”

**Economy and cross-series analysis**

- “Align quarterly GDP with monthly CPI to annual periods, explain the aggregation you used, then
  report the Pearson correlation with its calculation notes and any period you had to drop.”
- “Compare retail sales year-on-year against CPI year-on-year over exactly matched months, and flag
  any month where the two series use different bases or units.”
- “Track median income, employment by sector, and resident labour-force participation over the
  longest matched window available, and calculate employment growth per sector.”

**Business and sector research**

- “Profile the ACRA records matching a company name, resolve the UEN across all 27 shards, make any
  match uncertainty explicit, then put it in context with formations and cessations for its SSIC
  sector over matched periods.”
- “Compare net business formations across two SSIC sectors, then check whether the pattern lines up
  with retail sales and visitor arrivals for the same periods.”

**Mobility and location**

- “Plan a comparison of three addresses for a new office: resolve each with OneMap, list rail
  stations within walking distance, show live carpark availability nearby, and summarise the
  trade-offs without inferring anything the data does not support.”
- “Show the last 12 Category A and Category B COE bidding exercises with premium changes, quota,
  bids, and bid-to-quota ratio, and say which exercises were most competitive and why.”

**Data quality and method**

- “Answer using only tools that disclose their source agency and observation period, and list any
  part of my question you could not answer within that constraint.”
- “Show me which Olano tool you would use for this question and why, before you run it.”
- “Repeat that analysis, but this time show the freshness of every dataset you touched and warn me
  about any that is stale or frozen.”
