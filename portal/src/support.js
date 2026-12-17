// @ts-check
import support from './support.json' with {type:'json'}

/** @param {import('./types').Lang} lang */
export function supportLink(lang, compact=false){
  const {title,tab}=support[lang]
  const label=compact?title:'Buy Me a Coffee'
  return `<a class="coffee" href="${support.url}" target="_blank" rel="noopener noreferrer"
    aria-label="${compact?title+' · Buy Me a Coffee':'Buy Me a Coffee · '+title} (${tab})">
    <img src="web/cup.svg" width="21" height="21" alt="">${label}<span aria-hidden="true">↗</span></a>`
}

/**
 * @param {import('./types').Lang} lang
 * @param {'about'|'downloads'} page
 */
export function supportPanel(lang, page){
  const copy=support[lang]
  return `<section class="support" aria-labelledby="support-title">
    <div><h2 id="support-title">${copy.title}</h2><p>${copy[page]}</p></div>
    ${supportLink(lang)}
  </section>`
}
