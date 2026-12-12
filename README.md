# Filament Selector

An interactive tool that helps you choose the right 3D printing filament for your part, in under a minute.

Pick what you are making, where the part will live, and what it needs to do. It gives one clear answer plus two alternatives, with reasons, warnings and print settings. A "Your printer" check (enclosure, nozzle reach, hardened nozzle, drying) rules out materials you cannot print, and always shows the best option that works on your printer.

Built by Guven Bircan — https://www.bircans.com/guven

## Use it

Open `index.html` in a browser, or visit the live tool once it is deployed (linked from https://www.bircans.com/guven when the site card is added).

No signup. The tool does not talk to any server. Your answers stay in the page link on your device. Fonts are system fonts, so no third-party font request leaves the browser.

## Materials covered

PLA, PETG, TPU, ASA, ABS, Nylon (PA), PC — plus PLA+, PLA-CF, PETG-CF and PCTG behind an "advanced" toggle.

Heat limits are cautious values from maker datasheets (last checked 2026-12-11 / 2026-12-12). Values marked "typical" have no matching HDT in the sheets we read. Always check the technical data sheet on your spool. The spool wins.

## Features

- 6 job presets up front, or 3 plain-language questions
- Optional part-temperature override (typical defaults shown)
- One clear answer plus 2 alternatives, with a ruled-out list giving plain reasons
- Watch-out and fumes lines on the main result
- Printer check with short hints and an "I don't know" safe answer
- Filterable material cards with full detail profiles, heat limit (HDT), nozzle/bed temperatures
- Side-by-side comparison of up to 3 materials
- Settings cheat sheet, safety and drying notes, sources block
- "Which spools to buy first" guide
- English, Türkçe and Nederlands
- Shareable result: the answer is encoded in the page link, plus a Copy result button

## Deploy

Static site. No build step. Any static host works (Vercel, GitHub Pages, Netlify).

```bash
npx serve .
# or: vercel
```

## License

MIT — free to use and share, with credit to Guven Bircan.
