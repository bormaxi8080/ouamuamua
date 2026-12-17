export type Lang = 'ru' | 'en'
export type Text = {title:string,html:string}
export type Chapter = Record<Lang,Text> & {id:string,group:string}
export type Paper = Record<string,string>
export type Author = {family?:string,given?:string,literal?:string,ORCID?:string}
export type Meta = {authors:Author[],cites:string[],doi:string}
declare global {
  const collection:{comparison:Record<string,Record<string,string>[]>,physics:Record<string,Record<string,string>[]>,observations:Record<string,Record<string,string>[]>,stations:{code:string,name:string,count:number,a:string,error:string}[],positions:number[][][],articles:Record<string,Chapter>,meta:Record<string,Meta>}
  const archive:{version:string,sources:Paper[],series:number[][],times:string[]}
}
