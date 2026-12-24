import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { McpServer } from '@modelcontextprotocol/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  datasetSpecs,
  freshness,
  numericProfile,
  registerCatalogTools,
  rowsFrom,
  selectRows,
} from './index.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

async function connectCatalog() {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const server = new McpServer({ name: 'catalog-test', version: '1.0.0' });
  registerCatalogTools(server);
  const client = new Client({ name: 'catalog-test-client', version: '1.0.0' });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return {
    client,
    close: async () => {
      await client.close();
      await server.close();
    },
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function errorText(response: { content?: unknown }): string {
  return JSON.stringify(response.content);
}

describe('catalog helpers', () => {
  it('extracts datastore rows and rejects malformed rows', () => {
    expect(
      rowsFrom({ result: { records: [{ town: 'BEDOK' }, null, 'bad', { town: 'TAMPINES' }] } }),
    ).toEqual([{ town: 'BEDOK' }, { town: 'TAMPINES' }]);
    expect(rowsFrom({ result: { records: null } })).toEqual([]);
    expect(
      rowsFrom({
        type: 'FeatureCollection',
        features: [
          {
            properties: { locality: 'BEDOK', cases: 4 },
            geometry: { type: 'Point', coordinates: [103.9, 1.3] },
          },
        ],
      }),
    ).toEqual([
      {
        locality: 'BEDOK',
        cases: 4,
        geometry: { type: 'Point', coordinates: [103.9, 1.3] },
      },
    ]);
    expect(() => rowsFrom({ code: 7, errorMsg: 'not ready' })).toThrow('not ready');
  });

  it('profiles numeric fields without treating text as zero', () => {
    expect(
      numericProfile([
        { town: 'BEDOK', price: '500,000' },
        { town: 'TAMPINES', price: 700_000 },
      ]),
    ).toMatchObject({
      sample_size: 2,
      numeric: { price: { count: 2, min: 500_000, max: 700_000, mean: 600_000 } },
    });
  });

  it('classifies dated source coverage and returns unknown when dates are absent', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-08-20T00:00:00Z'));
    expect(freshness({ updatedAt: '2026-08-01' }, [])).toMatchObject({ level: 'fresh' });
    expect(freshness({ updatedAt: '2025-08-01' }, [])).toMatchObject({ level: 'frozen' });
    expect(freshness({}, [{ value: '2026' }, { lease_commence_date: '2026' }])).toEqual({
      latest_date: null,
      age_days: null,
      level: 'unknown',
    });
    expect(freshness({}, [{ period: '2026Jul' }])).toMatchObject({
      latest_date: '2026-07-01',
    });
    expect(freshness({}, [])).toEqual({ latest_date: null, age_days: null, level: 'unknown' });
    vi.useRealTimers();
  });

  it('keeps curated dataset identifiers unique', () => {
    expect(datasetSpecs).toHaveLength(89);
    expect(new Set(datasetSpecs.map(({ datasetId }) => datasetId)).size).toBe(datasetSpecs.length);
    expect(new Set(datasetSpecs.map(({ prefix }) => prefix)).size).toBe(datasetSpecs.length);
    for (const spec of datasetSpecs) {
      expect(spec.prefix, spec.prefix).toMatch(/^[a-z][a-z0-9_]*$/);
      expect(spec.datasetId, spec.prefix).toMatch(/^d_[0-9a-f]{32}$/);
    }
  });

  it('adds four tools per dedicated dataset and none per shared dataset', async () => {
    const dedicated = datasetSpecs.filter((spec) => spec.tools !== 'shared');
    const shared = datasetSpecs.filter((spec) => spec.tools === 'shared');
    // Dedicated tool names are a public contract; growing this number grows every client's
    // tool list by four definitions, so it should only change deliberately.
    expect(dedicated).toHaveLength(24);
    expect(shared).toHaveLength(65);

    const { client, close } = await connectCatalog();
    const { tools } = await client.listTools();
    const names = new Set(tools.map((tool) => tool.name));
    for (const spec of dedicated) {
      for (const suffix of ['search', 'metadata', 'profile', 'freshness']) {
        expect(names.has(`${spec.prefix}_${suffix}`), `${spec.prefix}_${suffix}`).toBe(true);
      }
    }
    for (const spec of shared) {
      for (const suffix of ['search', 'metadata', 'profile', 'freshness']) {
        expect(names.has(`${spec.prefix}_${suffix}`), `${spec.prefix}_${suffix}`).toBe(false);
      }
    }
    const sharedTools = [
      'singapore_catalog_search',
      'singapore_catalog_metadata',
      'singapore_catalog_profile',
      'singapore_catalog_freshness',
    ];
    for (const name of sharedTools) expect(names.has(name), name).toBe(true);

    const search = tools.find((tool) => tool.name === 'singapore_catalog_search');
    const datasetKeys = (
      search?.inputSchema.properties as Record<string, { enum?: string[] }> | undefined
    )?.dataset?.enum;
    expect(datasetKeys?.slice().sort()).toEqual(datasetSpecs.map(({ prefix }) => prefix).sort());

    await close();
  });

  it('filters and sorts rows held in memory the way the datastore does', () => {
    const rows = [
      { NAME: 'Bedok Reservoir Park', AREA: '42', geometry: { type: 'Point' } },
      { NAME: 'Bishan-Ang Mo Kio Park', AREA: '62', geometry: { type: 'Point' } },
      { NAME: 'East Coast Park', AREA: '185', geometry: { type: 'Point' } },
      { NAME: 'Bedok Town Park', AREA: null, geometry: { type: 'Point' } },
    ];
    expect(selectRows(rows, { contains: { NAME: 'bedok' } }).map((row) => row.NAME)).toEqual([
      'Bedok Reservoir Park',
      'Bedok Town Park',
    ]);
    expect(selectRows(rows, { filters: { NAME: 'east coast park' } })).toEqual([]);
    expect(selectRows(rows, { filters: { NAME: 'East Coast Park' } })).toHaveLength(1);
    expect(selectRows(rows, { query: 'ANG MO KIO' })).toHaveLength(1);
    // Numeric text sorts by value, not lexically, and the input order is left untouched.
    expect(
      selectRows(rows, {
        contains: { NAME: 'park' },
        filters: {},
        sort: [{ field: 'AREA', order: 'desc' }],
      }).map((row) => row.AREA),
    ).toEqual(['185', '62', '42', null]);
    expect(rows[0]?.NAME).toBe('Bedok Reservoir Park');
  });

  it('lists shared datasets with the keys the shared tools accept', async () => {
    const { client, close } = await connectCatalog();
    const response = await client.callTool({
      name: 'singapore_catalog_list',
      arguments: { search: 'rent' },
    });
    const listed = response.structuredContent as {
      datasets: { prefix: string; tools?: string }[];
      categories: string[];
      usage: string;
    };
    expect(listed.datasets.map(({ prefix }) => prefix)).toEqual(
      expect.arrayContaining(['hdb_rental', 'hdb_median_rent', 'ura_private_rental']),
    );
    expect(listed.datasets.find(({ prefix }) => prefix === 'hdb_rental')?.tools).toBe('shared');
    expect(listed.datasets.map(({ prefix }) => prefix)).not.toContain('hdb_resale');
    expect(listed.categories).toEqual(expect.arrayContaining(['property', 'transport', 'trade']));
    expect(listed.usage).toContain('singapore_catalog_search');

    const byCategory = await client.callTool({
      name: 'singapore_catalog_list',
      arguments: { category: 'trade' },
    });
    expect(
      (byCategory.structuredContent as { datasets: { prefix: string }[] }).datasets.map(
        ({ prefix }) => prefix,
      ),
    ).toEqual([
      'mpa_container_throughput',
      'mpa_cargo_throughput',
      'mpa_vessel_calls',
      'mpa_bunker_sales',
    ]);
    await close();
  });

  it('reads a shared tabular dataset with exact filters, partial matches and sorting', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse({
        success: true,
        result: {
          total: 1,
          records: [
            {
              rent_approval_date: '2026-11',
              town: 'BEDOK',
              street_name: 'BEDOK NTH AVE 1',
              flat_type: '4-ROOM',
              monthly_rent: '3500',
            },
          ],
        },
      }),
    );
    vi.stubGlobal('fetch', fetchImpl);
    const { client, close } = await connectCatalog();

    const response = await client.callTool({
      name: 'singapore_catalog_search',
      arguments: {
        dataset: 'hdb_rental',
        contains: { street_name: 'BEDOK NTH' },
        filters: { town: 'BEDOK', flat_type: '4-ROOM' },
        sortBy: 'rent_approval_date',
        limit: 5,
      },
    });

    expect(response.isError).not.toBe(true);
    expect(response.structuredContent).toMatchObject({
      dataset: { prefix: 'hdb_rental', agency: 'HDB', tools: 'shared' },
      source: 'data.gov.sg dataset d_c9f57187485a850908655db0e8cfe651 (HDB)',
      result: { total: 1, records: [expect.objectContaining({ monthly_rent: '3500' })] },
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const requestUrl = new URL(String(fetchImpl.mock.calls[0]![0]));
    expect(requestUrl.origin + requestUrl.pathname).toBe(
      'https://data.gov.sg/api/action/datastore_search',
    );
    expect(requestUrl.searchParams.get('resource_id')).toBe('d_c9f57187485a850908655db0e8cfe651');
    expect(JSON.parse(requestUrl.searchParams.get('q')!)).toEqual({ street_name: 'BEDOK NTH' });
    expect(JSON.parse(requestUrl.searchParams.get('filters')!)).toEqual({
      town: 'BEDOK',
      flat_type: '4-ROOM',
    });
    expect(requestUrl.searchParams.get('sort')).toBe('rent_approval_date desc');
    expect(requestUrl.searchParams.get('limit')).toBe('5');
    expect(requestUrl.searchParams.get('offset')).toBe('0');

    await close();
  });

  it('serves dedicated datasets through the shared tools as well', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ success: true, result: { total: 0, records: [] } }));
    vi.stubGlobal('fetch', fetchImpl);
    const { client, close } = await connectCatalog();

    const response = await client.callTool({
      name: 'singapore_catalog_search',
      arguments: { dataset: 'coe_bidding', query: 'Category A' },
    });

    expect(response.isError).not.toBe(true);
    const requestUrl = new URL(String(fetchImpl.mock.calls[0]![0]));
    expect(requestUrl.searchParams.get('resource_id')).toBe('d_69b3380ad7e51aff3a7dcc84eba52b8a');
    expect(requestUrl.searchParams.get('q')).toBe('Category A');
    expect(requestUrl.searchParams.has('filters')).toBe(false);
    expect(requestUrl.searchParams.has('sort')).toBe(false);
    await close();
  });

  it('rejects an unknown dataset key and a query combined with contains before any request', async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchImpl);
    const { client, close } = await connectCatalog();

    const unknown = await client.callTool({
      name: 'singapore_catalog_search',
      arguments: { dataset: 'not_a_dataset' },
    });
    expect(unknown.isError).toBe(true);

    const badField = await client.callTool({
      name: 'singapore_catalog_search',
      arguments: { dataset: 'hdb_rental', filters: { 'town; drop': 'BEDOK' } },
    });
    expect(badField.isError).toBe(true);

    const both = await client.callTool({
      name: 'singapore_catalog_search',
      arguments: { dataset: 'hdb_rental', query: 'BEDOK', contains: { town: 'BEDOK' } },
    });
    expect(both.isError).toBe(true);
    expect(errorText(both)).toContain('not both');

    expect(fetchImpl).not.toHaveBeenCalled();
    await close();
  });

  it('explains how to search a dataset that has no full-text index', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(
        {
          success: false,
          error: {
            __type: 'Validation Error',
            query: [
              'Full text search is not available for this dataset. Please try searching within a specific column using the filters parameter instead.',
            ],
          },
        },
        400,
      ),
    );
    vi.stubGlobal('fetch', fetchImpl);
    const { client, close } = await connectCatalog();

    const response = await client.callTool({
      name: 'singapore_catalog_search',
      arguments: { dataset: 'bca_green_mark', query: 'Biopolis' },
    });

    expect(response.isError).toBe(true);
    expect(errorText(response)).toContain('no full-text index');
    expect(errorText(response)).toContain('contains');
    expect(errorText(response)).toContain('singapore_catalog_profile');
    // A request the upstream rejects as invalid is not retried.
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    await close();
  });

  it('names the rejected field when the datastore refuses a filter or sort', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(
        {
          success: false,
          error: { __type: 'Validation Error', filters: ['invalid value "township"'] },
        },
        409,
      ),
    );
    vi.stubGlobal('fetch', fetchImpl);
    const { client, close } = await connectCatalog();

    const response = await client.callTool({
      name: 'singapore_catalog_search',
      arguments: { dataset: 'hdb_rental', filters: { township: 'BEDOK' } },
    });

    expect(response.isError).toBe(true);
    expect(errorText(response)).toContain('township');
    expect(errorText(response)).toContain('singapore_catalog_profile');
    await close();
  });

  it('reads a shared GeoJSON dataset and profiles it through the shared tools', async () => {
    const featureCollection = {
      type: 'FeatureCollection',
      features: [
        {
          properties: { NAME: 'East Coast Park', OBJECTID: 3 },
          geometry: { type: 'Point', coordinates: [103.91, 1.3] },
        },
        {
          properties: { NAME: 'Bedok Reservoir Park', OBJECTID: 12 },
          geometry: { type: 'Point', coordinates: [103.92, 1.34] },
        },
        {
          properties: { NAME: 'Bedok Town Park', OBJECTID: 7 },
          geometry: { type: 'Point', coordinates: [103.93, 1.33] },
        },
      ],
    };
    const fetchImpl = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      const url = String(input instanceof Request ? input.url : input);
      return url.includes('/poll-download')
        ? jsonResponse({
            code: 0,
            data: { url: 'https://s3.ap-southeast-1.amazonaws.com/example/parks.geojson' },
          })
        : jsonResponse(featureCollection);
    });
    vi.stubGlobal('fetch', fetchImpl);
    const { client, close } = await connectCatalog();

    const response = await client.callTool({
      name: 'singapore_catalog_search',
      arguments: {
        dataset: 'parks',
        contains: { NAME: 'bedok' },
        sortBy: 'OBJECTID',
        sortOrder: 'asc',
      },
    });
    expect(response.isError).not.toBe(true);
    expect(response.structuredContent).toMatchObject({
      dataset: { prefix: 'parks', format: 'geojson' },
      source_format: 'geojson',
      result: {
        total: 2,
        records: [
          expect.objectContaining({ NAME: 'Bedok Town Park' }),
          expect.objectContaining({ NAME: 'Bedok Reservoir Park' }),
        ],
      },
    });
    expect(String(fetchImpl.mock.calls[0]![0])).toContain(
      'datasets/d_0542d48f0991541706b58059381a6eca/poll-download',
    );

    const profile = await client.callTool({
      name: 'singapore_catalog_profile',
      arguments: { dataset: 'parks' },
    });
    expect(profile.structuredContent).toMatchObject({
      dataset: { prefix: 'parks' },
      sample_size: 3,
      fields: expect.arrayContaining(['NAME', 'OBJECTID', 'geometry']),
      numeric: { OBJECTID: { count: 3, min: 3, max: 12 } },
    });
    await close();
  });

  it('returns metadata and freshness for a shared dataset by key', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-24T00:00:00Z'));
    const fetchImpl = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      const url = String(input instanceof Request ? input.url : input);
      return url.includes('/metadata')
        ? jsonResponse({
            code: 0,
            data: { name: 'Singapore Public Holidays (consolidated)', coverageEnd: '2027-12-31' },
          })
        : jsonResponse({
            success: true,
            result: { total: 1, records: [{ date: '2026-12-25', holiday: 'Christmas Day' }] },
          });
    });
    vi.stubGlobal('fetch', fetchImpl);
    const { client, close } = await connectCatalog();

    const metadata = await client.callTool({
      name: 'singapore_catalog_metadata',
      arguments: { dataset: 'public_holidays' },
    });
    expect(metadata.structuredContent).toMatchObject({
      dataset: { prefix: 'public_holidays', agency: 'MOM' },
      data: { name: 'Singapore Public Holidays (consolidated)' },
    });
    expect(String(fetchImpl.mock.calls[0]![0])).toBe(
      'https://api-production.data.gov.sg/v2/public/api/datasets/d_8ef23381f9417e4d4254ee8b4dcdb176/metadata',
    );

    const fresh = await client.callTool({
      name: 'singapore_catalog_freshness',
      arguments: { dataset: 'public_holidays' },
    });
    expect(fresh.structuredContent).toMatchObject({
      dataset: { prefix: 'public_holidays' },
      freshness: { level: 'fresh' },
    });
    vi.useRealTimers();
    await close();
  });

  it('supports structured filters and sorting for raw HDB resale searches', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          result: {
            total: 1,
            records: [
              {
                month: '2026-08',
                town: 'BEDOK',
                flat_type: '4 ROOM',
                street_name: 'BEDOK ROAD',
                resale_price: '700000',
              },
            ],
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchImpl);

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const server = new McpServer({ name: 'catalog-test', version: '1.0.0' });
    registerCatalogTools(server);
    const client = new Client({ name: 'catalog-test-client', version: '1.0.0' });
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

    const response = await client.callTool({
      name: 'hdb_resale_search',
      arguments: {
        query: 'BEDOK',
        town: 'Bedok',
        flatType: '4 ROOM',
        month: '2026-08',
        street: 'Bedok Road',
        block: '12A',
        flatModel: 'Model A',
        limit: 100,
      },
    });

    expect(response.isError).not.toBe(true);
    expect(response.structuredContent).toMatchObject({ result: { total: 1 } });
    const requestUrl = new URL(String(fetchImpl.mock.calls[0]![0]));
    expect(JSON.parse(requestUrl.searchParams.get('filters')!)).toEqual({
      town: 'BEDOK',
      flat_type: '4 ROOM',
      month: '2026-08',
      street_name: 'BEDOK ROAD',
      block: '12A',
      flat_model: 'Model A',
    });
    expect(requestUrl.searchParams.get('q')).toBe('BEDOK');
    expect(requestUrl.searchParams.get('sort')).toBe('month desc,_id desc');
    expect(requestUrl.searchParams.get('limit')).toBe('100');

    await client.close();
    await server.close();
  });

  it('searches the registered dengue GeoJSON dataset through poll-download', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            code: 0,
            data: { url: 'https://storage.googleapis.com/example/dengue.geojson' },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            type: 'FeatureCollection',
            features: [
              {
                properties: { locality: 'BEDOK NORTH', cases: 8 },
                geometry: { type: 'Point', coordinates: [103.93, 1.33] },
              },
              {
                properties: { locality: 'JURONG WEST', cases: 3 },
                geometry: { type: 'Point', coordinates: [103.7, 1.34] },
              },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/geo+json' } },
        ),
      );
    vi.stubGlobal('fetch', fetchImpl);

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const server = new McpServer({ name: 'catalog-test', version: '1.0.0' });
    registerCatalogTools(server);
    const client = new Client({ name: 'catalog-test-client', version: '1.0.0' });
    await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

    const response = await client.callTool({
      name: 'dengue_clusters_search',
      arguments: { query: 'bedok', limit: 10, offset: 0 },
    });

    expect(response.isError).not.toBe(true);
    expect(response.structuredContent).toMatchObject({
      source_format: 'geojson',
      retrieval: 'data.gov.sg poll-download',
      result: {
        total: 1,
        records: [expect.objectContaining({ locality: 'BEDOK NORTH', cases: 8 })],
      },
    });
    expect(fetchImpl).toHaveBeenCalledTimes(2);

    await client.close();
    await server.close();
  });
});
