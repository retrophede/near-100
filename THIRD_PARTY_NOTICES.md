# Rights, sources and acknowledgements

Reviewed 7 December 2026. This inventory records the terms identified for the materials in this repository; it is not legal clearance or a warranty of third-party rights.

## Original project

The original NEAR/100 code, documentation and original artwork contributed by retrophede are available under the MIT license in `LICENSE`, to the extent retrophede holds the rights. Commercial and non-commercial reuse of those original materials is permitted under that license. Preserve its copyright and permission notice.

The MIT license does not relicense third-party software, fonts, astronomical measurements, source snapshots or their derived data. No endorsement by retrophede, OpenAI, ESA, NASA, Caltech, CDS or the catalogue authors is implied by reuse. Codex is acknowledged as a coding aid, not a scientific data source.

## Software and fonts

- `three.module.js`, `three.core.js`, `OrbitControls.js`: Three.js 0.180.0, MIT; retain `THREE-LICENSE.txt`.
- `ibm-plex-mono.woff2`: IBM Plex Mono, SIL OFL 1.1; retain `FONT-LICENSE.txt`. Copyright IBM Corp.; Plex is a reserved font name. Official notice: https://github.com/google/fonts/blob/main/ofl/ibmplexmono/OFL.txt . Google Fonts is the distributor, not the copyright holder.
- `doto.ttf`: Doto, SIL OFL 1.1; retain `DOTO-LICENSE.txt` and its project attribution.

Font licenses remain applicable when distributing copies or derivatives of the font software. They do not impose the OFL on the application code.

## Gaia measurements and derived data

Files: `dr4-source/`, `dr4.json`, and Gaia-derived measurements or temperature information in other data products, including `systems.json`.

ESA states that Gaia data is distributed under CC BY-NC 3.0 IGO. Preserve attribution, identify transformations and provide the license link when sharing these data or adaptations. Do not describe the bundled dataset as MIT, unrestricted commercial data or public domain.

- Gaia data license: https://www.cosmos.esa.int/web/gaia-users/license
- License text: https://creativecommons.org/licenses/by-nc/3.0/igo/
- ESA archive conditions: https://www.cosmos.esa.int/web/esdc/terms-and-conditions
- Release-specific credit instructions: https://www.cosmos.esa.int/web/gaia-users/credits

ESA's archive terms require prior authorisation for commercial use, including applications generating financial gain directly or indirectly. Free access alone does not determine whether an application is non-commercial. A code-only MIT reuse does not grant commercial rights to the bundled ESA data.

Source URLs, acquisition date and hashes are in `dr4-source/manifest.json`. NEAR/100 converts published tables to JSON, retains identifiers as strings, encodes missing values as null, selects component crossmatches and derives Cartesian coordinates and constant-velocity trajectories. It does not redistribute these transformations as official ESA products. See `dr4.html` for model details and limitations.

This work has made use of data from the European Space Agency (ESA) mission Gaia, processed by the Gaia Data Processing and Analysis Consortium (DPAC). Funding for DPAC has been provided by national institutions, in particular the institutions participating in the Gaia Multilateral Agreement.

## Nearby-star sample: Reylé and CDS/VizieR

Files: `tablea1.dat.gz`, `CDS-ReadMe.txt`, `stars.json`.

Reylé et al. (2021), *The 10 parsec sample in the Gaia era*, A&A 650, A201, https://doi.org/10.1051/0004-6361/202140985 ; 2023 update: https://doi.org/10.5281/zenodo.7576096 . Source: CDS/VizieR, catalogue J/A+A/650/A201, snapshot dated 25 August 2023.

- Catalogue: https://cdsarc.cds.unistra.fr/viz-bin/cat/J/A+A/650/A201
- CDS terms: https://cds.unistra.fr/legals/

CDS requires the dataset's applicable license and source citation. The publication's CC BY license has not been treated as proof of the license for every component of the archived 2023 dataset. The exact snapshot's redistribution grant remains unconfirmed in this review. Preserve the catalogue documentation, references and source rights; no additional permission is granted here. Some measurements originate in Gaia or other literature.

NEAR/100 selects stellar components, excludes planets and brown dwarfs from the ranked sample, adds the Sun, computes inverse-parallax distances and rotates coordinates. Source data and derived positions are distinguished in the public methodology.

## NASA Exoplanet Archive

Files: `planet-archive.json` and the planet records in `systems.json`.

PSCompPars snapshot retrieved 6 December 2026. Query, source URL and retrieval date are stored with the snapshot. NEAR/100 matches individual host components, excludes disputed/circumbinary entries from the rendered view and uses illustrative orbital spacing and surfaces. Source references for measurements are retained in the data and explorer.

This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with the National Aeronautics and Space Administration under the Exoplanet Exploration Program.

- Acknowledgement and citation instructions: https://exoplanetarchive.ipac.caltech.edu/docs/acknowledge.html
- Archive reference: Christiansen et al. (2025), linked from those instructions.
- Data table: https://exoplanetarchive.ipac.caltech.edu/docs/API_PSCompPars_columns.html

The archive supports public data access and requests acknowledgement and citation of the underlying literature. This review did not identify an explicit blanket license settling all redistribution rights for the PSCompPars snapshot. It is not labelled MIT, CC0 or universally public domain. The acknowledgement does not itself constitute a license grant. Archive materials do not imply NASA or Caltech endorsement.

## Stellar temperature calibration

File: `temperature-source.txt`; spectral-temperature estimates in `systems.json`.

Eric Mamajek, *A Modern Mean Dwarf Stellar Color and Effective Temperature Sequence*, version 2022.04.16, https://www.pas.rochester.edu/~emamajek/EEM_dwarf_UBVIJHK_colors_Teff.txt . Cite Pecaut & Mamajek (2013), ApJS 208, 9, https://doi.org/10.1088/0067-0049/208/1/9 . The table also identifies contributions from Pecaut, Mamajek & Bubar (2012).

The source asks for scientific citation. No explicit license for redistribution of the complete text file was identified in this review; that permission remains unconfirmed. Keep the author's header and references. The project's MIT license does not cover this table. Display colours are derived approximations, not measured stellar spectra.

## Sharing this project

Share links to the atlas and repository with accurate source attribution and without implying institutional endorsement. When redistributing copies, retain this notice, component licenses, source metadata and change descriptions. Check the source terms for the intended use; unresolved entries above are not confirmed permissions. Public availability and reproducibility are not substitutes for a redistribution license.

No third parties were contacted for permissions as part of this review.
