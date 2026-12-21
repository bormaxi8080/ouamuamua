// @ts-check
import support from './support.json' with {type:'json'}

/** @param {import('./types').Lang} lang */
export function supportLink(lang, compact=false){
  const {title,tab}=support[lang]
  return `<a class="coffee os-coffee" href="${support.url}" target="_blank" rel="noopener noreferrer"
    aria-label="${compact?title+' · Buy Me a Coffee':'Buy Me a Coffee · '+title} (${tab})">
    <img src="img/buy-me-a-coffee.svg" width="200" height="48" alt="Buy Me a Coffee"></a>`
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
