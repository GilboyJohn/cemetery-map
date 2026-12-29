<p align="center"><img src="public/icon-192.png" width="84" height="84" alt=""></p>
<h1 align="center">Himbing</h1>
<p align="center"><strong>Search a burial register by name and trace a walking route from the cemetery gate.</strong></p>

<p align="center">
  <a href="https://github.com/GilboyJohn/cemetery-map/actions/workflows/verify.yml"><img src="https://github.com/GilboyJohn/cemetery-map/actions/workflows/verify.yml/badge.svg" alt="Verification status"></a>
  <a href="#quickstart"><img src="https://img.shields.io/badge/Node.js-24%2B-265c48?style=flat-square" alt="Node.js 24 or newer"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-235941?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/GilboyJohn/cemetery-map/stargazers"><img src="https://img.shields.io/github/stars/GilboyJohn/cemetery-map?style=flat-square&amp;logo=github" alt="GitHub stars"></a>
</p>

<p align="center">
  <a href="https://cemetery.tedxlanang.com"><strong>Open the demo</strong></a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#try-the-workflow">Try the workflow</a> ·
  <a href="https://github.com/GilboyJohn/cemetery-map/releases/latest">Latest release</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">
  <a href="docs/preview.png"><img src="docs/preview.png" width="1000" alt="Two fictional results for Lilia Santos with different years and plot locations beside the Municipal Gardens map."></a><br>
  <sub>Two records share a name. Their dates and garden names distinguish them before you select a plot.</sub>
</p>

## What Himbing does

Visitors can compare public records, choose a gate and bookmark a plot on their device. Office staff can update the register and control which plots appear in search.

Himbing is a **Maskariño Foundation Incorporated** project maintained by [Gilbert John Maskarino](https://github.com/GilboyJohn). This early release is for evaluation with fictional records only.

## Quickstart

Use Node.js 24 or newer. There are no runtime packages to install.

```sh
git clone https://github.com/GilboyJohn/cemetery-map.git
cd cemetery-map
npm run check
npm start
```

Open [the local app](http://127.0.0.1:4181). You can also extract the release ZIP and run the last two commands in its folder. Node may show an experimental SQLite warning.

## Try the workflow

### Distinguish two saved places

Search for **Lilia Santos**. Choose **Locate** and **Save place** for each match. Open **Saved places** to compare dates and plots.

<p align="center">
  <a href="docs/navigation-feedback.png"><img src="docs/navigation-feedback.png" width="310" alt="Himbing highlights Saved places above two fictional Lilia Santos records in Acacia and Dama."></a><br>
  <sub>Use the dates and garden to identify the right record before choosing Locate.</sub>
</p>

Switch sections with a tap or use **Tab** and **Enter**. The selected icon lifts slightly while its label stays in place. With reduced motion enabled, the icon stays still. The underline marks the current section and the focus ring follows the keyboard.

### Find the right Lilia Santos

Search for **Lilia Santos**. Compare the dates, choose **Locate** beside **1943–2017** and set **Start at** to **North**.

<p align="center">
  <a href="docs/north-gate-route.png"><img src="docs/north-gate-route.png" width="800" alt="A blue line leads from North gate into Acacia, ending at row 3, box 5. Text directions appear beside the illustrated map."></a><br>
  <sub>The sample route starts at the north gate and turns west into Acacia. These fictional grounds are for practice only.</sub>
</p>

1. Switch between **South** and **North**. The path changes, but both routes lead to **Acacia · Row 3 · Box 5**.
2. Choose **Save place**, then open **Saved places** to find the bookmarked record.
3. In **Office**, use **Edit** to inspect a plot or **Hide** on the Acacia record. After hiding it, repeat the search. Only the Dama match remains.

The screenshots show the local demo with fictional records. The [hosted demo](https://cemetery.tedxlanang.com) may run a newer build.
**Demo → Reset demo data** clears sample records and preferences in this browser. Use your browser’s install menu to add the app to your home screen. The demo shell works offline after caching.

## Shared evaluation

The optional server provides a central SQLite workspace, server-side permissions, scoped data and revision checks. API responses stay out of the service worker cache. See the [operator guide](docs/OPERATIONS.md) for configuration, storage and data boundaries.

The two gate coordinates are illustrative. GPS only suggests the nearest sample entrance within 600 metres with reported accuracy of 100 metres or better. The route starts at the gate. Field navigation requires surveyed coordinates, verified paths, accessibility information, a publication policy and an authorized municipal register.

### Check an accessible path before a survey

In the source checkout run `node examples/check-route.js examples/illustrative-layout.json north p0`. The local checker selects **walk → ramp**, a 36 m route around closed paths and steps. The [layout file guide](docs/layout.md) explains how to test a closure and why the route stays unverified. The visitor map still uses the illustrative layout.

## Documentation

- [Operator guide](docs/OPERATIONS.md) · [Workflow research](replica/recon.md) · [Feature matrix](replica/features.csv)
- [Release notes](CHANGELOG.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md)

## Contributing

Compare the written steps and the map after changing gates for the same sample plot. If you spot a problem, [search existing reports](https://github.com/GilboyJohn/cemetery-map/issues) before [opening an issue](https://github.com/GilboyJohn/cemetery-map/issues/new/choose). Use fictional data only.

The [contributing guide](CONTRIBUTING.md) covers local checks, screenshots and review. Ask general questions in [Discussions](https://github.com/GilboyJohn/cemetery-map/discussions). Report security concerns [privately](SECURITY.md).

## License

Original code and artwork are available under the [MIT license](LICENSE). Bundled fonts use the SIL Open Font License. Lucide icons retain their upstream licenses. See [third-party notices](NOTICE.md). No agency, partner or chapter endorsement is implied.
