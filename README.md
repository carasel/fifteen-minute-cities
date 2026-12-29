# Fifteen-minute cities

An interactive map showing which everyday places are within a short walk of any spot in an area. It covers Cardiff, Bristol and, for a more rural comparison, the Vale of Glamorgan.

For any spot it gives two scores:

- **Places in reach:** how many of eight everyday types of place are within your chosen walking time, 15 minutes by default.
- **Closeness:** how near everything is, from 0 to 100, whatever time you choose.

The eight types are groceries, primary school, GP, pharmacy, park, public transport stop, café/pub/restaurant and library.

## Run it

You need [Node.js](https://nodejs.org) 24 or newer.

```
npm ci
npm run dev
```

Then open http://localhost:5173. Results for all three areas are included, so there is nothing else to download.

## Update the results

```
npm run build-area -- cardiff
npm run build-area -- bristol
npm run build-area -- vale-of-glamorgan
```

Each downloads the latest OpenStreetMap data and works out new results in about a minute. They are saved by date in `data/`, next to earlier ones, and the map uses the newest. If a download or check fails, the current results stay as they are.

Downloads are reused for a day. Add `--refresh` to fetch them again.

## Change what counts

What counts as a grocery shop, GP or any other type is set in `config/`, with no code to change. See [Changing the map](docs/changing-the-map.md).

## Check your changes

```
npm run check
```

This runs the type check, lint and tests. `npm run build` makes the finished site in `dist/`, which any static web host can serve.

## Publish it

Every push to `main` publishes the site to GitHub Pages at https://carasel.github.io/fifteen-minute-cities/, as long as the tests pass. The repository's Pages source must be set to GitHub Actions.

Pages lets browsers reuse files for ten minutes, so the site checks for newer results and a newer version of itself each time it opens, and reloads once if it finds one.

## Find your way around

| Folder | What it holds |
|---|---|
| `config/` | Areas, types of place, sets, walking profiles, corrections and what counts as a home |
| `core/` | The calculations. They also run in a browser, so must not use Node or React |
| `builder/` | The command that downloads data and saves results |
| `web/` | The website |
| `data/` | Finished results, one file per date |
| `docs/` | How to change things, and how accurate the results are |
| `openspec/` | What the project should do, and planned changes |

`builder` and `web` can both use `core`, but not each other. They share only the files in `data/`, and lint enforces this.

## Before making it public

- **Address search** uses OpenStreetMap's Nominatim, which allows one request a second across all visitors together. The site can only limit each visitor. Read the [usage policy](https://operations.osmfoundation.org/policies/nominatim/) and consider another provider, which means replacing one function in `web/src/search/search.ts`.
- **How accurate it is:** read [Validation](docs/validation.md), especially [where scores could mislead](docs/validation.md#where-scores-could-mislead).

## Credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the Open Database Licence. Background map by [OpenFreeMap](https://openfreemap.org). Postcodes from [postcodes.io](https://postcodes.io).
