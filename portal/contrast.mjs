// Additional diagnostic for the first unresolved text sample in each axe run.
// Measure the rendered background with foreground text removed but layout preserved.
export async function sampleContrast(page,target){
 const label=page.locator(target).first()
 if(!await label.isVisible())return null
 await label.evaluate(el=>el.scrollIntoView({block:'center',inline:'center'}))
 const options={animations:'disabled',timeout:5000}
 const before=await label.screenshot(options)
 const {style,color}=await label.evaluate(el=>{
  const style=el.getAttribute('style'),svg=el instanceof SVGElement
  const color=getComputedStyle(el)[svg?'fill':'color']
  el.style.setProperty(svg?'fill':'color','transparent','important')
  return {style,color}
 })
 let background
 try{
  background=await label.screenshot(options)
 }finally{
  await label.evaluate((el,style)=>style===null?el.removeAttribute('style'):el.setAttribute('style',style),style)
 }
 return page.evaluate(async({a,b,color})=>{
  async function pixels(encoded){
   const image=new Image()
   image.src='data:image/png;base64,'+encoded
   await image.decode()
   const canvas=document.createElement('canvas')
   canvas.width=image.width
   canvas.height=image.height
   const ctx=canvas.getContext('2d')
   ctx.drawImage(image,0,0)
   return ctx.getImageData(0,0,image.width,image.height).data
  }
  const [orig,bg]=await Promise.all([pixels(a),pixels(b)])
  const foreground=color.match(/[\d.]+/g)?.map(Number)
  if(orig.length!==bg.length||foreground?.length!==3)return null
  const linear=n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4
  const luminance=rgb=>[.2126,.7152,.0722].reduce((v,w,i)=>v+w*linear(rgb[i]/255),0)
  const ink=luminance(foreground)
  let min=Infinity,count=0
  for(let i=0;i<orig.length;i+=4){
   // Only test pixels changed by hiding the label. Ignore tiny rasterisation noise.
   if(Math.max(...[0,1,2].map(k=>Math.abs(orig[i+k]-bg[i+k])))<12)continue
   const base=luminance(bg.subarray(i,i+3))
   min=Math.min(min,(Math.max(ink,base)+.05)/(Math.min(ink,base)+.05))
   count++
  }
  return count?{min:Math.floor(min*100)/100,pixels:count}:null
 },{a:before.toString('base64'),b:background.toString('base64'),color})
}
