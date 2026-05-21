# Australia’s Freight Backbone — stable refinement build

This build uses the original working dashboard as the base, not the broken Vega-heavy refresh.

## What changed

- Kept the original page structure and the stronger **The system / The hidden network behind everyday goods** section positioning.
- Renamed `Charts/` to `charts/` so paths work reliably on GitHub Pages.
- Renamed `data/feight_projection.csv` to `data/freight_projection.csv`.
- Replaced the Vega flow chart with a custom HTML/CSS freight-chain idiom for better stability and stronger visual integration.
- Kept direct `vegaEmbed()` chart loading.
- Removed the `freight_chain.json` embed from `main.js`, since the flow idiom is now native HTML/CSS.
- Added safer chart loading error messages.
- Added active chart-card state on scroll.
- Added light hover dimming to the original chart specs without adding risky duplicate highlight layers.
- Kept the complex `world-110m` Australia outline maps for route and port maps.

## How to run

Open the project folder in VS Code and run **Live Server** from `index.html`.

Do not open `index.html` directly by double-clicking it, because Vega and local file loading behave more reliably through Live Server.

## Notes

Current data values are still starter/illustrative unless replaced with official BITRE, National Freight Data Hub, National Key Freight Routes, Waterline, or Infrastructure Australia data.


## Critique draft note

This version reduces the decorative background and heavy visual styling so that critique can focus on the visualisation idioms, chart design, layout, interaction and data/story choices. The original premium design version has been kept separately for later final-polish work.
