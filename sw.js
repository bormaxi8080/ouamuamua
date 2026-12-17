const version="2.15.0";
const assets=["scripts/claims.py","data/astrometry/residuals.csv","research/claims.json","research/relations.json","research/candidate-review.csv","research/fulltext.csv","index.html","explorer.html","manifest.webmanifest","output/pdf/SHA256SUMS","data/fit/sensitivity.csv","data/photometry/bannister.csv","data/photometry/niri-apertures.csv","data/photometry/manifest.csv","data/photometry/acam-timing.csv","data/fit/forecast.csv","data/fit/forecast-rows.csv","data/fit/catalogue.csv","data/fit/pair-counts.csv","data/fit/pair-checks.csv","research/doi-status.csv","research/crossref-status.csv","data/flyby/events.csv","data/galaxy/encounters.csv","research/sources.csv","research/citations.dot","research/library.csl.json","research/library.ris","research/library.bib","data/mission/transfers.csv","data/mission/assists.csv","data/orbital/distances.csv","data/miri/blanks.csv","data/miri/branches.csv","data/miri/centres.csv","data/miri/excitation.csv","data/miri/features.csv","data/miri/forecast.csv","data/miri/matched.csv","data/miri/nebula.csv","data/miri/overlap.csv","data/miri/pixels.csv","data/miri/stability.csv","data/miri/tiles.csv","data/miri/widths.csv","data/validation/blends.csv","data/validation/channels.csv","data/validation/colours.csv","data/validation/control.csv","data/validation/covariance.csv","data/validation/differences.csv","data/validation/effective.csv","data/validation/exposures.csv","data/validation/filters.csv","data/validation/gls.csv","data/validation/isotope.csv","data/validation/miri_files.csv","data/validation/miri_pixels.csv","data/validation/nodes.csv","data/validation/offsets.csv","data/validation/polarisation.csv","data/validation/prediction.csv","data/validation/pumping.csv","data/validation/responses.csv","data/validation/scattering.csv","data/validation/star_files.csv","data/validation/starlight.csv","data/validation/stars.csv","data/validation/training.csv","data/systematics/bands.csv","data/systematics/ensemble.csv","data/systematics/intensity.csv","data/systematics/kernels.csv","data/systematics/lags.csv","data/systematics/molecules.csv","data/systematics/neighbors.csv","data/systematics/photometry.csv","data/systematics/profiles.csv","data/systematics/response.csv","data/systematics/seasons.csv","data/systematics/shifts.csv","data/systematics/sky_files.csv","data/systematics/spectra.csv","data/systematics/standards.csv","data/systematics/templates.csv","data/systematics/transfer.csv","data/systematics/uncertainty.csv","data/repeat/alignment.csv","data/repeat/cells.csv","data/repeat/draws.csv","data/repeat/fluorescence.csv","data/repeat/footprint.csv","data/repeat/inputs.csv","data/repeat/lyra.csv","data/repeat/methane.csv","data/repeat/offsets.csv","data/repeat/polar.csv","data/repeat/rates.csv","data/repeat/scatter.csv","data/repeat/scattering.csv","data/repeat/schedule.csv","data/repeat/spectrum.csv","data/repeat/standards.csv","data/repeat/water.csv","data/repeat/windows.csv","data/calibration/background.csv","data/calibration/blends.csv","data/calibration/blocks.csv","data/calibration/dark1.csv","data/calibration/depth.csv","data/calibration/gains.csv","data/calibration/goes19.csv","data/calibration/influence.csv","data/calibration/lags.csv","data/calibration/paired.csv","data/calibration/passages.csv","data/calibration/precision.csv","data/calibration/ramps.csv","data/calibration/rays.csv","data/calibration/references.csv","data/calibration/scan.csv","data/calibration/terms.csv","data/calibration/visits.csv","data/retrieval/aggregate.csv","data/retrieval/band_models.csv","data/retrieval/blur.csv","data/retrieval/continuum.csv","data/retrieval/covariance.csv","data/retrieval/g235.csv","data/retrieval/hydrogen.csv","data/retrieval/indices.csv","data/retrieval/joint.csv","data/retrieval/models.csv","data/retrieval/orientations.csv","data/retrieval/phase.csv","data/retrieval/psf.csv","data/retrieval/quotient.csv","data/retrieval/sensors.csv","data/retrieval/solar.csv","data/retrieval/spaxels.csv","data/retrieval/zones.csv","data/reduction/channels.csv","data/reduction/clocks.csv","data/reduction/cube_centers.csv","data/reduction/dark.csv","data/reduction/detector.csv","data/reduction/fields.csv","data/reduction/maps.csv","data/reduction/mixtures.csv","data/reduction/pixels.csv","data/reduction/recovery.csv","data/reduction/ring.csv","data/reduction/signal.csv","data/reduction/soho.csv","data/reduction/transfer.csv","data/reduction/weights.csv","data/audit/alma.csv","data/audit/annulus.csv","data/audit/carbon.csv","data/audit/co.csv","data/audit/emission.csv","data/audit/log.csv","data/audit/methane.csv","data/audit/miri.csv","data/audit/products.csv","data/audit/reflection.csv","data/audit/water.csv","data/audit/zenodo.csv","data/comparison/atlas.csv","data/comparison/dust.csv","data/comparison/miri.csv","data/comparison/observations.csv","data/comparison/orbits.csv","data/comparison/phase.csv","data/comparison/polarimetry.csv","data/physics/aperture.csv","data/physics/belton.csv","data/physics/heating.csv","data/physics/inventory.csv","data/physics/predictions.csv","data/physics/recoil.csv","data/physics/resolution.csv","data/physics/skill.csv","data/physics/surface.csv","data/observations/acam-inputs.csv","data/observations/acam-stacks.csv","data/observations/acam-stars.csv","data/observations/acam.csv","data/observations/gem-stars.csv","data/observations/gem-track.csv","data/observations/gmos-inputs.csv","data/observations/gmos.csv","data/observations/hst-archive.csv","data/observations/hst-inputs.csv","data/observations/hst-sky.csv","data/observations/hst.csv","data/observations/niri-combinations.csv","data/observations/niri-frames.csv","data/observations/niri-inputs.csv","data/observations/niri-stacks.csv","data/observations/niri-zp.csv","data/observations/niri.csv","data/observations/sky-inputs.csv","data/observations/tails.csv","data/observations/wht-stars.csv","data/observations/wht-track.csv","web/app.js","web/collection.js","web/cup.svg","web/data.js","web/icon-192.png","web/icon-512.png","web/orbit.svg","web/portal.css","web/portal.js","web/style.css","img/1i-flyby.gif","img/buy-me-a-coffee.svg","img/eso1737a.jpg","img/eso1737b.jpg","img/heic1918a.jpg","img/heic2509a.jpg","img/support-qr.svg","lab/assists.js","lab/flyby-en.html","lab/flyby-en.js","lab/flyby.html","lab/flyby.js","lab/galaxy-en.html","lab/galaxy-en.js","lab/galaxy.html","lab/galaxy.js","lab/lab.css","lab/matrix-en.html","lab/matrix-en.js","lab/matrix.html","lab/matrix.js","lab/mission-en.html","lab/mission-en.js","lab/mission.html","lab/mission.js","lab/paths.js","lab/photometry.js","lab/revision.js","lab/spin-en.html","lab/spin-en.js","lab/spin.html","lab/spin.js","lab/stellar.js","lab/transfers.js","figures/distance.svg","figures/orbit.svg","figures/photometry.svg","figures/residuals.svg","docs/plots/acam.svg","docs/plots/blend-offsets.svg","docs/plots/borisov-dust.svg","docs/plots/carbon.svg","docs/plots/channel-shifts.svg","docs/plots/co-audit.svg","docs/plots/cube-errors.svg","docs/plots/dither-water.svg","docs/plots/dust-clusters.svg","docs/plots/dust-orders.svg","docs/plots/dust-weights.svg","docs/plots/encounters.svg","docs/plots/expanding-water.svg","docs/plots/fit.svg","docs/plots/fluor-rings.svg","docs/plots/flybys.svg","docs/plots/forecast.svg","docs/plots/gmos.svg","docs/plots/heating.svg","docs/plots/joint-dh.svg","docs/plots/line-registration.svg","docs/plots/mask-edge.svg","docs/plots/methane-window.svg","docs/plots/miri-positions.svg","docs/plots/miri-predict.svg","docs/plots/miri-quench.svg","docs/plots/miri-rings.svg","docs/plots/miri-shared.svg","docs/plots/miri-transfer.svg","docs/plots/miri.svg","docs/plots/mixtures.svg","docs/plots/nearby-lines.svg","docs/plots/niri.svg","docs/plots/noise-transfer.svg","docs/plots/nrs2-coverage.svg","docs/plots/paired-blocks.svg","docs/plots/polar-grid.svg","docs/plots/scan-clock.svg","docs/plots/spin-water.svg","docs/plots/star-blur.svg","docs/plots/stellar-clock.svg","docs/plots/swan-colour.svg","docs/plots/swan-decade.svg","docs/plots/swan-fields.svg","docs/plots/swan-recovery.svg","docs/plots/swan-scale.svg","docs/plots/tails.svg","docs/plots/vlt-bands.svg","docs/plots/water-depth.svg","docs/plots/water-gls.svg","output/pdf/oumuamua-en.epub","output/pdf/oumuamua-en.pdf","output/pdf/oumuamua-ru.epub","output/pdf/oumuamua-ru.pdf"];
// Limit this service worker to this repository, including when the origin hosts other projects.
const base = new URL('./',self.location)
const family = 'ouamuamua-atlas:'+base.pathname+':'
const bucket = family+version
const urls = new Set(assets.map(path=>new URL(path,base).href))

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(bucket)
    const paths=[...urls]
    for(let i=0;i<paths.length;i+=6){
      const batch=paths.slice(i,i+6).map(url=>new Request(url,{cache:'reload'}))
      await cache.addAll(batch)
    }
    // Keep the open document intact. The next navigation can use the complete new cache.
    await self.skipWaiting()
  })())
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const old=(await caches.keys()).filter(k=>k.startsWith(family)&&k!==bucket)
    await Promise.all(old.map(k=>caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const url=new URL(event.request.url)
  if(url.origin!==base.origin || !url.pathname.startsWith(base.pathname))return
  url.hash='';url.search=''
  if(url.pathname===base.pathname)url.pathname+='index.html'
  if(!urls.has(url.href))return
  event.respondWith((async()=>{
    const cache=await caches.open(bucket)
    const response=await cache.match(url.href)
    if(!response)return fetch(event.request)
    const range=event.request.headers.get('Range')
    if(!range)return response
    // A single byte range allows the built-in viewer to seek through a cached PDF.
    const parts=/^bytes=(\d*)-(\d*)$/.exec(range)
    if(!parts||(!parts[1]&&!parts[2]))return response
    const body=await response.blob()
    const size=body.size
    const start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]))
    const end=parts[1]&&parts[2]?Math.min(Number(parts[2]),size-1):size-1
    if(start>end||start>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
    return new Response(body.slice(start,end+1),{status:206,headers:{
      'Content-Type':body.type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),
      'Content-Range':`bytes ${start}-${end}/${size}`
    }})
  })())
})
