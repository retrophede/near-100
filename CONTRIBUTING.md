# Contributing to NEAR/100

Keep changes focused and explain the user-visible result. For a bug report, include reproduction steps, browser/device, expected behaviour and a screenshot when useful. For a data correction, include the component identifier, source, epoch, units and uncertainty rather than relying on a star name alone.

## Code map

| Area | Files |
| --- | --- |
| Main scene, selection and camera | `app.js` |
| Responsive navigation | `ui.js`, `ui.css` |
| Page structure and base styling | `index.html`, `style.css` |
| Motion and reference frames | `timeline.js`, `galactic-view.js`, `galactic-data.js` |
| Measurement cards and trajectories | `dr4-view.js` |
| Procedural planetary explorer | `stellar-view.js` |
| Baseline catalogue | `stars.json`, `build_catalog.py`, `tablea1.dat.gz`, `CDS-ReadMe.txt` |
| Measurement overlay and source snapshots | `dr4.json`, `build_dr4.py`, `dr4-source/` |
| Planet and colour supplements | `systems.json`, `build_visual_data.py`, `planet-archive.json`, `temperature-source.txt` |
| Public explanations | `about.html`, `dr4.html` |

## Validate

Use Python 3.11+ and Node.js 22+ for the repository checks. They use standard libraries and do not require npm dependencies.

```sh
python3 scripts/check.py
```

This runs JavaScript syntax checks, motion/frame tests, catalogue checks, crossmatch validation and dataset reproducibility checks. The visual-data validator rebuilds `systems.json` and checks that its bytes are unchanged; inspect any unexpected difference before committing.

For interface changes, also test desktop and a narrow mobile viewport: orbit and zoom, catalogue search, selection and dismissal, each bottom panel, timeline dragging/playback/reset, frame transitions and the system explorer. Check keyboard focus, touch targets, reduced motion and browser errors. Keep descriptions in Info and preserve the black, grey and gold design system.

## Data changes

- Preserve catalogue IDs as strings, including Gaia identifiers.
- Keep the 2023 sample, ranks and inclusion rules stable unless a sample update is explicitly intended.
- Compare positions at compatible epochs and distinguish reference measurements from projected positions.
- Keep individual binary/triple components separate; never transfer planets or measurements to a companion merely because it shares a system name.
- Record source URLs, retrieval dates, units, uncertainties, model choices and exclusions. Do not infer a confirmed planet from a candidate designation.
- Update source snapshots, generated outputs and public methodology together. Review before/after differences before publishing.
- `fetch_planets.py` fetches live data and replaces the local snapshot; it is not part of routine validation.
- `build_galactic_frame.py` is an optional offline generator requiring NumPy and Astropy. Preserve its documented frame defaults and record tool versions when regenerating it; neither library is loaded in the browser.

## Performance and releases

Prefer batched geometry and procedural rendering. Avoid heavy frameworks, per-frame DOM rebuilds, new remote runtime dependencies and unnecessary assets. Keep vendored dependency files and their licenses together; review upgrades explicitly.

Pull requests run the same checks as main. The Pages workflow packages an explicit list of public assets and deploys only after verification. If adding a runtime asset, update that list. When changing browser entry points or imported modules, update the existing cache-version references consistently. Verify the deployed page after a release.

AI-assisted contributions are welcome. Explain the change and its validation; do not treat generated output as evidence for astronomical claims. Maintainers remain responsible for review and release decisions.
