---
name: analyze-singapore-property
description: Analyze Singapore HDB resale, private property, neighbourhood, transport, amenities, and mortgage scenarios with the Olano Singapore MCP suite. Use for property-area research, comparable transactions, affordability estimates, or mortgage scenario comparisons.
---

# Analyze Singapore Property

1. Identify the property type, place, period, comparable constraints, price, and financing assumptions.
2. Resolve ambiguous locations with `onemap_search`.
3. Check freshness. For filtered HDB transactions, latest-period results, medians, quartiles, or price-per-square-metre statistics, use `hdb_resale_stats`; it performs the bounded calculation inside the MCP and returns the selected rows. Use `hdb_resale_search` only for raw sorted pagination. Use `ura_private_property_*` for private property. For rents and indices, call `singapore_catalog_search` with `dataset` set to `hdb_rental`, `hdb_median_rent`, `hdb_resale_price_index`, `ura_private_rental`, `ura_residential_price_index`, or `ura_residential_rental_index`; use `filters` for exact town or flat type and `sortBy` on the period field for the newest rows.
4. Explain why transactions are comparable and separate tenure, area, storey, lease, project, and period differences.
5. Add `lta_*`, `hdb_carparks_*`, `schools_*`, or `childcare_*` context only when relevant.
6. Use `finance_mortgage_rates_latest` or `finance_mortgage_rates_history` for official reference-rate context, then `finance_mortgage_payment`, `finance_mortgage_stress_test`, and `finance_mortgage_affordability` for transparent scenarios.

Separate observed transactions from calculations and interpretation. This is not a valuation, offer price, lender approval, regulatory determination, or personal financial advice. Cite current MoneySense or government rules and their check date.
