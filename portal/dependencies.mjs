import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

const sha256=bytes=>createHash('sha256').update(bytes).digest('hex')

// Use emitted inputs, not the npm production tree. Type declarations, for
// example, may be installed with a browser library but never reach the JS.
export function inventory(metafile, bytes, manifest, lockText, version){
 const {packages}=JSON.parse(lockText)
 const outputs=Object.entries(metafile.outputs)
 assert.equal(outputs.length,1,'Review new portal outputs')
 const [[file,output]]=outputs
 assert.equal(file,'../web/portal.js')
 assert.deepEqual(output.imports,[],'Review external browser imports')
 assert.equal(output.bytes,bytes.length)
 const browser={}
 for(const [path,input] of Object.entries(output.inputs)){
  if(!input.bytesInOutput)continue
  const parts=path.replaceAll('\\','/').split('/')
  const i=parts.lastIndexOf('node_modules')
  if(i<0)continue
  const end=i+(parts[i+1].startsWith('@')?3:2)
  const name=parts.slice(i+1,end).join('/')
  const key=parts.slice(0,end).join('/')
  assert.equal(key,'node_modules/'+name,'Review nested browser dependency '+path)
  assert.ok(Object.hasOwn(manifest.dependencies,name),'Undeclared browser dependency '+name)
  browser[name]=packages[key].version
 }
 assert.deepEqual(browser,manifest.dependencies,'Check the versions and browser dependency list')
 for(const [name,pin] of Object.entries(manifest.devDependencies)){
  assert.equal(packages['node_modules/'+name].version,pin,'Expected a pinned development tool '+name)
  assert.ok(!Object.hasOwn(browser,name),'Development package in browser bundle '+name)
 }
 return {
  version,
  bundle:{file:'web/portal.js',bytes:bytes.length,sha256:sha256(bytes),dependencies:browser},
  devDependencies:manifest.devDependencies,
  lock:{file:'portal/package-lock.json',entries:Object.keys(packages).length-1,sha256:sha256(lockText)}
 }
}
