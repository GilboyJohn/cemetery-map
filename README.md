<p align="center"><img src="public/icon-192.png" width="68" height="68" alt=""></p>
<h1 align="center">Himbing</h1>
<p align="center"><strong>Find a burial plot by name and follow the last few steps from a cemetery gate.</strong></p>
<p align="center"><a href="https://cemetery.tedxlanang.com">Open the demo</a> · <a href="#quickstart">Quickstart</a> · <a href="https://github.com/GilboyJohn/cemetery-map/releases/latest">Latest release</a> · <a href="CONTRIBUTING.md">Contribute</a></p>
<p align="center"><img src="https://github.com/GilboyJohn/cemetery-map/actions/workflows/verify.yml/badge.svg" alt="Verification status"> <img src="https://img.shields.io/badge/Node.js-24%2B-265c48" alt="Node 24 or newer"> <img src="https://img.shields.io/badge/license-MIT-205781" alt="MIT license"></p>
<p align="center"><img src="docs/preview.png" width="960" alt="Himbing showing find a grave with fictional records"></p>

A **Maskariño Foundation Incorporated** project. This early release is for evaluation with fictional records only.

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

Search for **Lilia Santos**. Compare both year ranges and select **Locate**. Choose South or North, follow the highlighted path and save the place. Open **Office** to edit a plot or hide it, then repeat the search.

The public demo is isolated to this browser. **Demo → Reset demo data** clears the example records and preferences. Use your browser’s install menu to add the PWA to your home screen. Once cached, the demo shell works offline.

## Shared evaluation

The optional server provides a central SQLite workspace, server-side permissions, scoped data and revision checks. API responses stay out of the service worker cache. See the [operator guide](docs/OPERATIONS.md) for configuration, storage and data boundaries.

The two gate coordinates are illustrative. GPS only suggests the nearest sample entrance within 600 metres with reported accuracy of 100 metres or better. The route starts at the gate. Field navigation requires surveyed coordinates, verified paths, accessibility information, a publication policy and an authorized municipal register.

## Contributing

Read the [workflow research](replica/recon.md), [feature matrix](replica/features.csv), [contributing guide](CONTRIBUTING.md) and [security policy](SECURITY.md). See [release notes](CHANGELOG.md) for changes.

## License

Original code and artwork are available under the [MIT license](LICENSE). Bundled fonts use the SIL Open Font License. Lucide icons retain their upstream licenses. See [third-party notices](NOTICE.md). No agency, partner or chapter endorsement is implied.
