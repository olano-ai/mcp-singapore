# @olano/mcp-catalog

Curated, read-only tools for high-value Singapore public datasets and SingStat tables. The package
adds consistent metadata, search, profiling, and freshness tools without copying government data.

## Two ways a dataset is exposed

Every curated data.gov.sg dataset is one entry in `src/specs.ts` and is listed by
`singapore_catalog_list`.

- **Dedicated datasets** (24) also register four tools of their own:
  `<prefix>_search`, `<prefix>_metadata`, `<prefix>_profile`, and `<prefix>_freshness`, for example
  `hdb_resale_search`. Those names are a stable public contract.
- **Shared datasets** (65, marked `tools: 'shared'`) register no tools of their own. They are read
  through four shared tools that take the dataset prefix as their `dataset` argument:

  | Tool                          | Purpose                                                     |
  | ----------------------------- | ----------------------------------------------------------- |
  | `singapore_catalog_search`    | Rows, with full-text, partial-match, exact filters, sorting |
  | `singapore_catalog_metadata`  | Official metadata, coverage dates, and schema               |
  | `singapore_catalog_profile`   | Field names and numeric ranges from a bounded sample        |
  | `singapore_catalog_freshness` | Stale or frozen data check                                  |

The shared tools accept every curated dataset, including the dedicated ones. They exist so the
catalogue can grow without adding four tool definitions per dataset to every connected client.

```bash
npx -y @olano/sg-cli tool singapore_catalog_search \
  '{"dataset":"hdb_rental","filters":{"town":"BEDOK","flat_type":"4-ROOM"},"sortBy":"rent_approval_date","limit":5}'
```

`singapore_catalog_search` arguments:

- `filters`: exact, case-sensitive match on named fields.
- `contains`: partial, case-insensitive match within named fields.
- `query`: full-text search across the dataset. Some data.gov.sg datasets have no full-text index;
  the tool then answers with an instruction to use `contains`. `query` and `contains` cannot be
  combined.
- `sortBy` and `sortOrder`: sort by one field, newest or largest first by default.
- `limit` (at most 100) and `offset`.

Field names differ per dataset and are case-sensitive. `singapore_catalog_profile` lists them.

## Shared datasets

| Area                | Dataset keys                                                                                                                                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HDB                 | `hdb_rental`, `hdb_median_rent`, `hdb_resale_price_index`, `hdb_median_resale_price`, `hdb_property_info`                                                                                                               |
| Private property    | `ura_private_rental`, `ura_residential_price_index`, `ura_residential_rental_index`, `ura_price_index_by_locality`, `ura_commercial_price_index`, `ura_commercial_rental_index`, `ura_units_launched`, `ura_units_sold` |
| Property sector     | `cea_salespersons`, `cea_transactions`, `bca_green_mark`, `bca_mcst`, `sla_tender_results`                                                                                                                              |
| Transport           | `ptc_fares_rail`, `ptc_fares_trunk_bus`, `ptc_fares_feeder_bus`, `ptc_fares_express_bus`, `ptc_concession_passes`, `traffic_peak_hour_speed`, `traffic_city_entry_volume`                                               |
| Port and trade      | `mpa_container_throughput`, `mpa_cargo_throughput`, `mpa_vessel_calls`, `mpa_bunker_sales`                                                                                                                              |
| CPF and tax         | `cpf_balances`, `cpf_members`, `cpf_contribution_rates`, `cpf_full_retirement_sum`, `iras_individual_income_groups`, `iras_gst_by_sector`, `iras_stamp_duty`, `iras_property_tax`                                       |
| Government          | `gebiz_awards`, `public_holidays`                                                                                                                                                                                       |
| Education           | `graduate_employment`, `university_intake`, `ecda_centre_services`, `student_care`                                                                                                                                      |
| Labour              | `recruitment_rate`, `resignation_rate`, `citizen_unemployment`, `retrenchments`, `job_vacancies`                                                                                                                        |
| Health              | `moh_doctors`, `moh_nurses`, `hospital_admissions`, `healthier_sg_drugs`, `hsa_therapeutic_products`, `retail_pharmacies`                                                                                               |
| Environment         | `rainfall_monthly`, `temperature_monthly`                                                                                                                                                                               |
| Business            | `ipos_patents`, `ipos_trade_marks`                                                                                                                                                                                      |
| Places and services | `hawker_closures`, `parks`, `park_facilities`, `community_clubs`, `police_establishments`, `social_service_offices`, `money_changers`                                                                                   |

`parks`, `park_facilities`, `community_clubs`, `police_establishments`, `social_service_offices`,
`student_care`, `retail_pharmacies`, and `money_changers` are GeoJSON layers. Their rows carry a
`geometry` field, and search, filters, and sorting run inside the server after a bounded download.

## Adding a dataset

1. Confirm the dataset is published on data.gov.sg and returns current rows.
2. Add one entry to `datasetSpecs` in `src/specs.ts` with `tools: 'shared'`. Set
   `format: 'geojson'` for a GeoJSON layer.
3. Update the counts in `src/index.test.ts` and the table above.

Remove `tools: 'shared'` only when a dataset needs tool names of its own. That adds four tools to
the complete suite and to every profile whose prefix contract matches the dataset prefix, so check
the per-profile limit in `packages/singapore/src/index.test.ts`.
