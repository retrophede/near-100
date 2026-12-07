# NEAR/100

**An interactive 3D atlas of our stellar neighbourhood.** Explore the Sun and 99 nearby stars, inspect sourced measurements, follow their motion through time, and discover their planetary systems.

[Open the atlas](https://retrophede.github.io/near-100/) · [Data & methods](https://retrophede.github.io/near-100/about.html) · [Gaia overlay](https://retrophede.github.io/near-100/dr4.html)

[![Verify and publish](https://github.com/retrophede/near-100/actions/workflows/pages.yml/badge.svg)](https://github.com/retrophede/near-100/actions/workflows/pages.yml)

## Explore

- Navigate a real-distance star map with mouse, trackpad or touch.
- Search individual stars and multiple-system components, with measurement cards and catalogue references.
- Scrub a ±10,000-year timeline in a Sun-relative or Galactic motion frame, with smooth orientation changes.
- Follow a fading direction guide toward the Galactic centre.
- Explore the Solar System and documented exoplanets through procedural Three.js geometry.
- Use compact, responsive controls with keyboard navigation and reduced-motion support.

The app runs entirely in the browser. Three.js and fonts are served locally; no external 3D models, surface textures, account or backend are required.

## Data and interpretation

The selection is a fixed sample: the Sun plus 99 stellar components from the 2023 update of the Reylé nearby-star census. It is not a live nearest-star ranking. The current Gaia overlay contains 88 exact crossmatches; source records, identifiers and model notes remain separate from the baseline catalogue.

Planet records come from a NASA Exoplanet Archive snapshot. Disputed entries are retained separately and are not rendered. Colours approximate temperature using available literature measurements or spectral-type estimates; they are not measured spectra. Missing calibrations use grey.

Map distances are to scale. Marker sizes, planetary surfaces, orbital spacing and animation phases are illustrative. Timeline motion assumes constant velocities without gravity, binary orbits or propagated uncertainties. Components without usable velocity are hidden away from the reference time. Use the linked source catalogues for scientific analysis.

See the [data documentation](https://retrophede.github.io/near-100/dr4.html) for provenance, epochs, crossmatches and limitations.

## Run locally

From the repository root, with Python 3 installed:

```sh
python3 -m http.server 4182 --bind 127.0.0.1
```

Open <http://127.0.0.1:4182/> in a browser with WebGL2 support. No package installation or application build is needed.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the code map, validation commands, data-update rules and release checks. GitHub Actions verifies changes before publishing the web assets to GitHub Pages.

## License and data rights

Original code, documentation and original artwork by retrophede are released under [MIT](LICENSE). Third-party components and astronomical data retain their own terms; **the bundled Gaia data is CC BY-NC 3.0 IGO, not MIT**. NASA, CDS and calibration-source rights are documented separately, including unresolved redistribution terms. See [Third-party notices](THIRD_PARTY_NOTICES.md) before redistributing data or using the bundled atlas commercially.

## Credits

Created and directed by [retrophede](https://github.com/retrophede). Developed with coding assistance from OpenAI Codex.

Three.js is distributed under the [MIT license](THREE-LICENSE.txt). Doto and IBM Plex Mono retain their respective [font](DOTO-LICENSE.txt) [licenses](FONT-LICENSE.txt). Astronomical data retains its source attribution and applicable terms. See [Third-party notices](THIRD_PARTY_NOTICES.md) for scope, source credits and data-use conditions.
