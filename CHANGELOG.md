# Changelog

Stable releases have a `vMAJOR.MINOR.PATCH` tag. Previews add an alpha or beta suffix. Major versions mark breaking changes to data formats, entry points or commands, minor versions add research or features, patches correct content or implementation. Dates use UTC.

## 2.23.1 — 2026-12-21

- Use the local OSINTech Yellow badge across the atlas, explorer, standalone labs and both READMEs. Validate the links and SVG in CI.

## 2.23.0 — 2026-12-17

- Published four interactive 2I comparisons, figures and data exports in the bilingual atlas, including offline access. Updated both PDF and EPUB editions and extended the validation sweep to 1,204 combinations per language.

- Compared eight Sobol runs with the new angular rule. Added 10,530 spectra across two materials and 81 radii, 96 continuous area-fraction checks, an offline replay and independent filter integration tests. The two band intervals remain disjoint or empty for the tested mixtures.

- Implemented a deterministic orientation integral for tetrahedral 2I dust with Lebedev directions and a periodic spin grid. Checked the symmetry reduction, detector channels and a finer rule at twelve material and size combinations.

## 2.22.0 — 2026-12-17

- Published paired detector maps, standard-star measurements, aperture curves and a sky-window comparison in Russian and English. Updated the offline atlas, both PDF and EPUB editions, and the validation sweep to 1,084 parameter combinations per language.

- Measured paired FORS2 centroids, stellar throughput ratios and comet aperture polarimetry. Tested 54 sky positions, five background estimates, four beam treatments and signed nulls. Documented the residual disagreement with the published measurements and added offline replay and synthetic tests.

- Retrieved the FORS2 night log, matched both detectors for 36 polarimetric exposures and selected two groups of 20 bias frames. Added a reproducible ESO archive query, download checksums and cross-checks against the previous exposure list.

## 2.21.0 — 2026-12-17

- Published four bilingual interactive comparisons with data export and offline access, four figures, the updated books and portal checks across 990 validation settings per language.

- Recomputed polarisation in V and R on 21 radii with eight scrambled Sobol runs and checked chains independently on 41 radii. Published the intensities, numerical comparisons with 2.19, continuous area-fraction intervals and offline tests.

- Added symmetry blocks for coupled scattering by four spheres and a product quadrature for the chain axis. Compared both solvers with the original orientation-by-orientation calculation in 24 numerical controls.

## 2.20.0 — 2026-12-17

- Released the portal and both book formats in Russian and English after a clean installation. The full and production-only npm audits reported zero known vulnerabilities on the release date.

- Added a public inventory of the browser bundle and lockfile with SHA-256 digests, five dependency tests, offline verification and a separate npm audit job in GitHub Actions. Documented all six previously flagged packages.

- Replaced the single Astro wrapper with a static HTML template and a shared, type-checked support link. Updated esbuild to 0.28.2, separated browser and build dependencies and tested installation with lifecycle scripts disabled.

## 2.19.0 — 2026-12-17

- Published four bilingual FORS2 and dust comparisons, four print figures and fourteen CSV tables. Rebuilt the offline site and both PDF and EPUB editions.

- Integrated separate polarisation channels at 129 wavelengths for 36 dust mixtures, with four independent Sobol scrambles. Added exposure-level airmass checks and exact area-fraction intervals for the two measured bands.

- Matched both FORS2 chip serial numbers to the ESO detector list. Verified all 16 CHIP1 headers, the retarder angles and standard collimator. Set Thor as the reference detector and retained Belenos as a sensitivity test.

- Added a wavelength-resolved coupled-sphere solver and eight direct T-matrix controls across two materials and four orientation sequences.

- Reconstructed 16 FORS2 exposures of 2I from ESO metadata. Added eight photon-weight scenarios per filter with extinction, mirror and detector terms on 2,185 native samples.

## 2.18.0 — 2026-12-17

- Published four bilingual SWAN experiments, four figures and sixteen CSV tables. Rebuilt the offline portal and the PDF and EPUB editions in both languages.

- Reconstructed three epochs of broadband response, resampled the two standards and propagated 13 scale choices into 624 water-production estimates. Added a tested paired-count estimator for future PHEBUS inputs.

- Replayed 178 aperture measurements across four SWAN fields on 45 sky pairs. Compared isolated sources with two TD-1 field templates on disjoint detector packets at five trial widths.

- Audited the public PHEBUS inventory and DataCite records. Mapped 408 TD-1 sources in four SWAN fields with signed two-band fluxes and uncertainties.

## 2.17.0 — 2026-12-17

- Published three bilingual methane studies, three figures and nine data tables. Updated the offline site, both books and browser regression tests.

- Compared 216 fixed-template fits varying the CH₃D inputs, masks, background and relative wavelength scale. Separated endpoint selection from template shifts.

- Measured differential dispersion on two SMP LMC 58 spectra with four profile variants. Tested local and broad trends on a withheld hydrogen line.

- Reconciled 208 C86 inputs with archived spectra. Tested the ethane term on held-out channels and checked where PSG applies the wavelength shift.

## 2.16.0 — 2026-12-17

- Published three new bilingual comparisons, three figures and eleven data tables. Updated offline access, PDF and EPUB editions, and browser tests.
- Transferred covariance to offset sky and four comet visits. Scored 540 pair comparisons, checked channel influence and refitted the G235H water band 24 times.
- Extracted seven NIRSpec observations, froze two reference masks and reproduced the earlier G235H covariance from its normalised bands.
- Checked all three printed routes to CO₂/H₂O in C03 and separated rounding bounds from observational uncertainty.

## 2.15.0 — 2026-12-17

- Published three MIRI comparisons, a sky coverage map, 13 CSV files and three illustrations in the Russian and English editions. Extended offline, mobile and accessibility checks.
- Tested a nebular width on the held-out 6.391 µm feature and modelled weak-pump quenching with line transfer through matched apertures.
- Registered MIRI exposures in two comet-centred frames and compared like-for-like solid angles. Corrected the UTC date of the blank exposures in the earlier methods.
- Measured five independent MRS 1B features in three SMP LMC 058 spectra with four fitting choices.

## 2.14.0 — 2026-12-17

- Published six bilingual interactive comparisons, six figures, 24 CSV tables and updated PDF and EPUB editions. Added 179 settings per language to the local publication tests.

- Integrated silicate scattering over photon-weighted FORS2 passbands and tested 216 mixtures across size grids and expansion orders.
- Extracted six MIRI windows at four positions with two blank fields. Withheld 6.391 µm from the fluorescence and response fit.
- Tested SWAN across three epochs on five held-out CALSPEC stars and distinguished the PHEBUS epoch from the launch reference.
- Measured nuisance-line shifts outside the methane band, archived eight PSG runs and tested isotope sensitivity on a common mask.
- Tested three error models on held-out G235H wavelengths and six exposure differences. Propagated the full covariance through water GLS fits.

## 2.13.0 — 2026-12-17

- Published six studies with direct URLs, three interactive plots, JSON exports, 18 CSV files and six new figures in both languages. Rebuilt the PDF and EPUB editions.
- Added row headers and regression checks for all 359 filter combinations per language, offline downloads and PDF structure compared with EPUB.
- Reprocessed eight G235H ramps, built 12 individual NRS2 cubes and propagated spatial and spectral covariance in 6,144 water fits. Published the spectra and banded correlation matrices.
- Compared two grain compositions and two size-weighting rules for 2I with four independent sets of 1,024 orientations. None of the 288 paired trials matches both VLT bands within one reported uncertainty.
- Resolved line-of-sight velocities for ten MIRI features, checked numerical convergence and screened 610 neighbouring transitions across ten isotopologues.
- Tested SWAN against 30 additional L1/L2 pairs in 2015 and 2025. Published 50 detector profiles per year and a two-star CALSPEC transfer with three throughput assumptions.
- Refit the methane isotope ratio for 120 template shifts, interpolation choices and error assumptions on a common 91-channel support.

## 2.12.0 — 2026-12-17

- Add a downloadable 110-frame flyby animation based on daily JPL Horizons vectors. The atlas and both guides link to the animation without autoplay. Include it in the offline cache.
- Remove two unverified legacy images from this edition. Retain the credited original ESO/M. Kornmesser artwork and rebuild the English and Russian books. Previous releases remain unchanged.

## 2.11.0 — 2026-12-17

- Published six bilingual uncertainty checks, five figures, 18 offline CSV tables and updated PDF and EPUB editions. The previous SWAN reconstruction remains accessible with a correction notice. Verified both EPUBs, offline downloads, touch emulation and 126 automated accessibility states.
- Modelled non-LTE water blends across ten MIRI windows with separate spatial profiles. Extended the 2I silicate grid through 0.28 μm, 2,048 orientations and multipole order 12 for the largest monomers.
- Corrected the SWAN orientation against 26 TD-1 stars, recomputed 16 crossing times using finite footprints and compared GOES-18 with 181 daily PROBA2/LYRA files. Absolute radiometry remains open.
- Compared 24 individual JWST cubes, registered four water maps, propagated spectral errors with 512 refits and checked both sides of the methane mask in 20 exposures.

## 2.10.0 — 2026-12-17

- Published [six interactive calibration checks](https://bormaxi8080.github.io/ouamuamua/#compare/calibration) with offline downloads, [reproduction notes](data/calibration/README.md), five new figures and updated Russian and English PDF and EPUB editions.
- Extended offline, browser and accessibility tests. Added an optional touch and EPUB rendering check in WebKit and Chromium. Physical device and screen reader testing remains open.
- Recalibrated all eight G235H ramps with JWST 1.20.2 and compared 1,001 matched cells against 3.0.0. Added spectral and spatial residual correlations, block uncertainty estimates and all 3,125 paired resamples for each of 12 CO₂/H₂O fits.
- Reconstructed SWAN passage times and detector gains, compared two solar records and checked time integration. Tested 72 dust mixtures at three numerical resolutions.
- Reconstructed methane contaminant subtraction, refit 276 channel omissions and checked 180 MIRI background and coverage choices. Published conditional line-centre depths for ten H₂O windows.

## 2.9.0 — 2026-12-17

- Added six [interactive coma studies](https://bormaxi8080.github.io/ouamuamua/#compare/retrieval), a keyboard-operated water map, downloads and [reproduction notes](data/retrieval/README.md). Updated three chapters in each language and added five shared figures to both PDF and EPUB editions.
- Retrieved water columns and spin ratios from 1,004 NIRSpec spaxels. Published a 95-spectrum NASA PSG grid, tests of the Haser conversion, 60 comparisons of the 23 December bands and nine joint methane fits with residual covariance estimates.
- Measured the MIRI response on HD 163466, examined both L1 SWAN detectors and calculated conditional water rates using GOES irradiance and hydrogen trajectories. Tested 150 dust mixtures, including coupled four-sphere clusters, and repeated 120 optical predictions at higher angular resolution.
- Extended automated accessibility coverage to 102 states, including the new filters. Added keyboard, accessibility tree and offline download checks for the map and model tables.

## 2.8.0 — 2026-12-17

- Published [six interactive studies](https://bormaxi8080.github.io/ouamuamua/#compare/reduction), [reproduction instructions](data/reduction/README.md), six figures and updated Russian and English PDF and EPUB editions.
- Calibrated 20 NRS2 exposures with JWST 1.20.2 and jwst_1464.pmap. Compared all five cubes to archive 3.0.0 on matched spaxels and channels. Released coverage maps and 50 tests of baseline and aperture sensitivity. The fits measure spectral amplitudes, leaving the C03 production-rate discrepancy open.
- Matched five printed times to visit starts and measured the delays to science frames. Tested 18 methane fits using explicit masks and weights on native and shared grids.
- Extracted a moving signal from 48 SOHO/SWAN maps. Updated the C89 catalogue review, published 16 fields with adjustable apertures and verified 48 static sums from the displayed cells. Transferred a November normalisation to nine December dates.
- Calculated 80 MIRI transfer and blurring cases and tested 60 dust mixtures against withheld ALMA and VLT data.
- Added offline tables and tests for keyboard scrolling and pinned headers. Fixed EPUB alignment markup and added column scope and accessibility metadata. [Checks](research/accessibility.md) cover 90 interface states, 36 contrast samples and both EPUB editions.

## 2.7.0 — 2026-12-17

- Published [five interactive checks](https://bormaxi8080.github.io/ouamuamua/#compare/audit) with [reproducible data](data/audit/README.md), three new figures and updated Russian and English PDF and EPUB editions.
- Extracted five NIRSpec and two MIRI target cubes with two MIRI backgrounds. Compared the CO spectrum and observing times with the Zenodo deposit. Documented the unresolved CO₂/H₂O discrepancy in Roth et al.
- Compared three methane preprints with the journal supplement and peer review file. Corrected the 16 December methane geometry to observation 6.
- Tested ten water-release scenarios in projected annuli and time, compared a smooth-grain model with ALMA and VLT data, and reproduced carbon isotope ranges from 15 baseline fits.
- Added [four evidence cards](https://bormaxi8080.github.io/ouamuamua/#claims/comparison). The atlas now holds 101 records with carbon intervals and separate statistical and systematic uncertainty fields. Added offline downloads, tested 78 interface states and sampled rendered contrast in 28 cases.

## 2.6.0 — 2026-12-17

- Released the [three-visitor atlas](https://bormaxi8080.github.io/ouamuamua/#compare) and updated the Russian and English PDF and EPUB editions with three reproducible illustrations. Documented why Table 1 gives CO₂/H₂O = 1.03 ± 0.08 on 23 December and why the prose quotient is kept separately. Matched MIRI methane to the short settings in Fig. 2.
- Aligned heliocentric distance and speed for all three visitors on a common perihelion clock. Matched the 2I polarimetry by phase and reproduced two dust distributions.
- Added the [observation atlas](data/comparison/README.md) with 82 rows and 72 digitised MIRI profile points. Kept the divergent numbers in Roth et al. Table 1 and §4.1 separate and checked ten values against the evidence cards.
- Published five comparison views in Russian and English with synchronised plots, date and distance overlap filters, method and dependency warnings, JSON and CSV downloads. Extended offline checks and axe coverage to 68 states.

## 2.5.0 — 2026-12-17

- Published [four bilingual experiments](https://bormaxi8080.github.io/ouamuamua/#physics) with plots, model controls, versioned JSON exports, offline CSV files and links to the methods. Rebuilt the PDF and EPUB editions with the [physical comparisons](data/physics/README.md) and [astrometric predictions](data/fit/README.md).
- Expanded automated accessibility checks to 58 states and added regression tests for the model outputs, training split, keyboard controls, downloads and offline cache.
- Predicted a second date independently for HST V and CFHT w. Published the concave mesh, shadow and occultation counts, absorption torque and errors against a spherical baseline.
- Added speed-dependent aperture residence, a signed torque budget and a spherical heat solver. Separated laboratory release temperatures from conditional hydrogen inventories and checked three grid resolutions.
- Cross-matched the public MPC catalogue records with the spreadsheet, added solar 1PN and light-time corrections, grouped ground observations by local observing night and predicted 30 withheld HST positions. Kept the original fit and row selection.

## 2.4.0 — 2026-12-17

- Published the bilingual [observation timeline](https://bormaxi8080.github.io/ouamuamua/#observations) with four instruments, aperture and result filters, UTC comparisons, [downloadable tables](data/observations/README.md) and a directional tail recovery map.
- Added per-frame NIRI background subtraction, WHT and GMOS figures, and updated both languages of the PDF and EPUB books. Expanded the automated accessibility sample to 50 states.
- Read the release date for the exact VERSION in citation and EPUB metadata, even when the changelog starts with work in progress.
- Recovered NIRI stack membership and compared the two GD 246 zero points. Reprocessed the GMOS target chip from raw frames with the recorded bias and flats. Tested narrow tails at eight orientations.
- Registered all 53 ACAM images against Pan-STARRS, combined seven runs and tested three apertures and four simulated brightness levels on held-out sky positions.
- Matched 30 astrometric positions to 45 Hubble F350LP exposures. Preserved 15 unmatched frames, measured background scatter and recorded byte ranges and hashes of the science and quality arrays.

## 2.3.0 — 2026-12-17

- Added [15 bilingual evidence cards](https://bormaxi8080.github.io/ouamuamua/#claims) with stable links, source locators, assumptions, offline calculations and individual JSON exports. Linked the cards to chapters, search, paper records and the comparison table in both books.
- Separated corrections, version changes and reanalyses from citation counts. Documented the Allen Telescope Array power correction and compared the methane and water D/H estimates by version.
- [Checked 164 DOIs and reviewed 33 candidates](research/review.md). Indexed 2,201 pages in 157 public PDFs. The index records text coverage and checksums. Scientific review of the complete corpus remains open.
- Preserved signals about known articles before deduplication. Tested live arXiv and the public ADS search. The authenticated ADS API remains untested.
- Extended validation, mobile, offline, export and accessibility tests. Rebuilt the Russian and English PDF and EPUB books and their SHA-256 manifest.

## 2.2.1 — 2026-12-16

- Made Buy Me a Coffee visible at the top of the home page on desktop and mobile, including the static HTML fallback. Kept the existing footer and book links.
- Activate a new offline cache once all its files are stored. The next page load uses the update even if another atlas tab is still open.
- Added checks for first-screen visibility, link destination and offline upgrades. Refreshed the version labels and checksums of both book formats.

## 2.2.0 — 2026-12-16

- Added native Buy Me a Coffee funding, local README artwork and bilingual [support and correction guidance](SUPPORT.md).
- Added optional support links to the atlas footer, About and book downloads in English and Russian. Links open the external profile only on request.
- Rebuilt both PDF and EPUB editions with a linked closing page, a printable QR code, feedback options and updated SHA-256 checksums. The 35 research chapters and cards remain free.
- Added tests for keyboard activation, privacy, the funding URL, offline artwork, book navigation and link consistency. The automated accessibility sample now includes About, covering 34 states.

## 2.1.0 — 2026-12-15

- Added a bilingual source review, revised the CO conversion from Spitzer, and compared 180 conditional recoil scenarios. Updated the PDF and EPUB editions to 35 chapters and model cards.
- Tested 15,931 pairs of ground observations and reintegrated 48 diagnostic fits. The published selection remains unknown.
- Matched the seven WHT series to 53 headers and inspected pixel sums on three NIRI products at five aperture radii.
- Compared 3I water and methane isotope results by version. Added three articles, screened 164 DOIs in a 191-record catalogue and rebuilt 1,994 citation links. Added detection of Crossref correction relations.
- Introduced automated accessibility checks on 32 browser states. Fixed in-text link cues, contrast and keyboard access to the station table. Documented limitations and the research roadmap.

## 2.0.0 — 2026-12-15

- Published the bilingual research atlas on GitHub Pages. The new entry point is index.html. The original guide is available at explorer.html, with redirects for its named sections.
- Released 34 chapters and model cards per language, five interactive labs, full-text search, citation browsing, downloads and offline access. Added SHA-256 hashes for PDF and EPUB editions.
- Checked three NIRI stacks and 41 WHT/ACAM headers against the photometry table. Documented a late r-band sequence and unresolved timing offsets.
- Fixed navigation from experiments, scaled the animated orbit to its full extent and added tabular alternatives and offline PDF byte ranges.
- Extended browser tests to keyboard controls, mobile navigation, bilingual chapter layouts and network loss. See TODO.md for open scientific and accessibility checks.

## 2.0.0-beta.2 — 2026-12-15

- Added installable offline access with a scoped cache, Russian and English books in PDF and EPUB and navigation checks.
- Added accessibility checks at phone widths, offline reloads and local links for every chapter.

## 2.0.0-beta.1 — 2026-12-15

- Added a citation neighbourhood, author and observatory directories, dated timeline, labelled gallery and FAQ.
- Added guided reading paths and an animated JPL ecliptic projection with direct controls.

## 2.0.0-alpha.3 — 2026-12-15

- Integrated all five labs in both languages. Added Euler spin and glints, observer light time, first-order aberration and interpolated event epochs.
- Compared 26 matched DR3 encounters and screened 3,936 Earth–Jupiter–1I transfers with a powered flyby. Added an analytic equal-speed test and browser scenarios.

## 2.0.0-alpha.2 — 2026-12-15

- Added bilingual full-text search, author and subject filters, local bookmarks, DOI links and export of filtered JSON and CSV.
- Tested exact DOI search, export contents, author navigation and saved entries.

## 2.0.0-alpha.1 — 2026-12-15

- Introduced a bilingual Astro and TypeScript portal with 34 chapters, accessible themes, object pages and standalone experiments.
- Preserved legacy routes and the file-based explorer. Added reproducible builds, type checks and mobile and desktop browser tests.

## 1.15.0 — 2026-12-15

- Documented the separate terms for original writing, software and third-party assets.
- Added versioned software citation metadata and automated checks. No external DOI is asserted.

## 1.14.0 — 2026-12-15

- Added English editions of all 22 chapters and 12 model cards, linked data and a language coverage test.
- Recorded checksums for 105 retrievable PDFs. Eight records use abstracts only. Shorter English chapters retain original evidence links.

## 1.13.0 — 2026-12-15

- Added object dossiers and an evidence review of CNEOS 2014-01-08.
- Located six geometric minima between daily JPL states with interpolation and a synthetic trajectory test.

## 1.12.0 — 2026-12-15

- Added 113 bilingual reading notes, 108 open-version pointers and ten journal papers from a recorded 32-candidate review.
- Added paginated discovery, optional Crossref refresh and coverage tests. The library now holds 188 records.

## 1.11.0 — 2026-12-15

- Compared ten FITS timestamps and flagged two conflicting durations.
- Injected point and extended models in disjoint calibration and validation patches. Published thresholds, counts and limitations.

## 1.10.0 — 2026-12-15

- Integrated two radial laws, a station-day covariance test and 28 leave-one-station fits.
- Added 256 nonlinear refits, interpretation and consistency checks.

## 1.9.0 — 2026-12-15

- Added a read-only monthly discovery and link review workflow, optional ADS and OpenAlex credentials, a Crossref importer and a 32-candidate audit snapshot.
- Expanded regression coverage to 17 tests and 16 pinned inputs. Improved flyby labelling and documented numerical reproduction.
- Collected outstanding scientific, translation and future v2.0 portal work in TODO.md. No new portal was built.

## 1.8.0 — 2026-12-15

- Added 8,938 Lambert solutions, dated endpoints and an offline flyby calculator with solar crossings flagged.
- Compared powered flybys, thermal propulsion and sails. Verified 24 mathematical solutions using independent forward propagation.

## 1.7.0 — 2026-12-15

- Queried the 29 Gaia DR2 candidate rows and integrated a conditional uncertainty ensemble in two Galactic potentials.
- Added nominal trajectories, an offline viewer and an explicit discussion of the home-3 discrepancy.

## 1.6.0 — 2026-12-15

- Registered calibrated GMOS frames with Gaia DR3 and JPL, computed aperture counts, two median stacks and a comparison with stellar profiles.
- Published FITS links, SHA-256 manifest, reproducible photometry script and statistical limitations.

## 1.5.0 — 2026-12-15

- Extracted measured coordinates, computed observer positions and fitted six gravity and radial variants with DOP853.
- Published time-tagged inputs, residuals, fitted states, 10,000 local Monte Carlo draws and uncertainty comparison.

## 1.4.0 — 2026-12-15

- Added a local rigid-body approximation, mesh-integrated Lambertian flux, passband selection, error bars and normalization limits.

## 1.3.0 — 2026-12-15

- Added 27 JPL series with recorded queries, daily interpolation and a rotatable local viewer with three camera modes and synchronized relative dates.

## 1.2.0 — 2026-12-15

- Added twelve linked cards with mechanisms, challenges and tests plus an offline comparison tool.
- Added internal lab navigation and JavaScript checks.

## 1.1.0 — 2026-12-15

- Added 113 screened journal records, author metadata, directed DOI links, BibTeX, CSL JSON and RIS exports.
- Published a bilingual glossary and an English field guide covering discovery, measurements, competing hypotheses and archives.

## 1.0.0 — 2026-12-15

- Published the first stable research edition with four figures and their underlying data in the bilingual guide.
- Added a sensitivity analysis for 28 observatory codes without refitting either orbit. The 209 versus 207 discrepancy remains open.
- Added five alternate sources, a dated review of all 99 catalogue URLs and a comparison of preprint and journal age estimates.
- Established the baseline for versioned CSV fields and the offline build and test commands.

## 0.6.0 — 2026-12-15

- Published bilingual catalogue notes for all 65 sources, a data dictionary, open research questions and guidance on citation and contributions.
- Added offline builds and regression checks for the data, graphics, website, release metadata and local links. Added an optional external URL review tool.
- Linked the live GitHub Pages guide and included version identifiers on website assets.

## 0.5.0 — 2026-12-15

- Added a bilingual offline explorer with a date slider, a responsive distance chart and a searchable library.
- Added a Jupyter notebook with three executed calculations and a static payload builder.

## 0.4.0 — 2026-12-15

- Published the hypothesis review, origin and population studies, radio search limits and a comparison of 1I, 2I and 3I.
- Added two credited Hubble observations, HST programmes 15405 and 15447, CANFAR directories and two JWST dataset identifiers.
- Expanded the source catalogue to 65 entries, including 38 Crossref-verified publication DOIs.

## 0.3.0 — 2026-12-15

- Added all 14 photometric measurements from Bannister et al. Table 1, filter-aware diagrams and a worked flux conversion.
- Published normalized residuals from both Micheli et al. fits, an XLSX extractor with checksum verification and a documented difference between the workbook and the paper.
- Explained the roles of shape assumptions, surface spectra and Spitzer upper limits.

## 0.2.0 — 2026-12-15

- Archived JPL solution 16 and two Horizons responses with the original queries.
- Added a six-hour distance series, projected orbit and distance diagrams with offline rebuild scripts.
- Connected the discovery timeline to the distinction between model epochs and observed positions.

## 0.1.0 — 2026-12-15

- Introduced English and Russian entry points, the discovery timeline and the history of the designations.
- Added 51 annotated records and a reproducible bibliography with 32 DOI links.
- Separated observational images, illustrations and media coverage. Preserved the sponsorship link and the original image paths.

[Previous state](https://github.com/bormaxi8080/ouamuamua/tree/96d3e4a43b3fd05ef66e382e68c550fa9153c73b)
