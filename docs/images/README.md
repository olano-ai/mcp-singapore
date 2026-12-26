# Singapore MCP media

The [README](../../README.md) uses the Olano AI wordmark and mascots from
[mcp-moltbook](https://github.com/olano-ai/mcp-moltbook/tree/main/docs/images). The images use Inter
for headings and Geist Mono for code. The cream, ink and orange colours are `#f9f8f2`, `#161614` and
`#ff5a26`.

| Asset                                                                                | Format         | Use                             |
| ------------------------------------------------------------------------------------ | -------------- | ------------------------------- |
| [Project banner](banner.png)                                                         | 2000 × 700 PNG | README header                   |
| [Contributor banner](contribute.png)                                                 | 2000 × 400 PNG | Contributing section            |
| [Social preview](social-preview.png)                                                 | 1280 × 640 PNG | GitHub repository preview       |
| [Find a station](nearest-station.mp4) · [GIF](nearest-station.gif)                   | 14 seconds     | Nearest MRT stations to a point |
| [Stress-test a mortgage](mortgage-stress-test.mp4) · [GIF](mortgage-stress-test.gif) | 14 seconds     | Monthly payments at three rates |

The silent MP4s have on-screen captions. The GIFs show the same steps.
Both show real results from tools that run locally without an API key. Repeat the calls before
updating the media.

## Find a station

| Time   | What happens                                                                                                                                         |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0:00   | `npx -y @olano/mcp-singapore` starts the server. The client sees 295 read-only tools.                                                                |
| 0:04.7 | The client calls `rail_nearest_stations` with latitude 1.29027, longitude 103.851959 and a limit of 3.                                               |
| 0:09.3 | The result lists City Hall (331 m), Esplanade (526 m) and Clarke Quay (627 m). Distances are straight lines, from the January 2025 LTA station data. |

## Stress-test a mortgage

| Time   | What happens                                                                                               |
| ------ | ---------------------------------------------------------------------------------------------------------- |
| 0:00   | The client calls `finance_mortgage_stress_test` for a S$600,000 loan over 25 years at 2.5%, 3.5% and 4.5%. |
| 0:04.7 | Monthly payments are S$2,692, S$3,004 and S$3,335. Total interest is S$207,510, S$301,122 and S$400,498.   |
| 0:09.3 | The result includes its assumptions. It is an educational calculation, not a lender offer.                 |
