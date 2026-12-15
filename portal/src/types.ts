export type Lang = 'ru' | 'en'
export type Text = {title:string,html:string}
export type Chapter = Record<Lang,Text> & {id:string,group:string}
export type Paper = Record<string,string>
export type Author = {family?:string,given?:string,literal?:string,ORCID?:string}
export type Meta = {authors:Author[],cites:string[],doi:string}
declare global {
  const collection:{articles:Record<string,Chapter>,meta:Record<string,Meta>}
  const archive:{version:string,sources:Paper[],series:number[][],times:string[]}
}
