import type {Lang} from './types'
import support from './support.json'

export function supportLink(lang:Lang, compact=false){
  const {title,tab}=support[lang]
  const label=compact?title:'Buy Me a Coffee'
  return `<a class="coffee" href="${support.url}" target="_blank" rel="noopener noreferrer"
    aria-label="${compact?title+' · Buy Me a Coffee':'Buy Me a Coffee · '+title} (${tab})">
    <img src="web/cup.svg" width="21" height="21" alt="">${label}<span aria-hidden="true">↗</span></a>`
}

export function supportPanel(lang:Lang, page:'about'|'downloads'){
  const copy=support[lang]
  return `<section class="support" aria-labelledby="support-title">
    <div><h2 id="support-title">${copy.title}</h2><p>${copy[page]}</p></div>
    ${supportLink(lang)}
  </section>`
}
