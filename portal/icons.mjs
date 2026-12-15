import {chromium} from 'playwright-core'
import fs from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME})
try{
 const p=await b.newPage()
 for(const size of [192,512]){
  const url=await p.evaluate(size=>{
   const c=document.createElement('canvas')
   c.width=c.height=size
   const x=c.getContext('2d')
   x.scale(size/100,size/100)
   x.fillStyle='#080e15';x.fillRect(0,0,100,100)
   x.strokeStyle='#66dfcb';x.lineWidth=3
   x.beginPath();x.arc(50,50,24,0,Math.PI*2);x.stroke()
   x.beginPath();x.ellipse(50,50,38,11,-.66,0,Math.PI*2);x.stroke()
   x.fillStyle='#66dfcb';x.beginPath();x.arc(70,27,6,0,Math.PI*2);x.fill()
   return c.toDataURL()
  },size)
  fs.writeFileSync('../web/icon-'+size+'.png',Buffer.from(url.split(',')[1],'base64'))
 }
}finally{await b.close()}
