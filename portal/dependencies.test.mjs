import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {inventory} from './dependencies.mjs'

const pkg={dependencies:{'@example/view':'1.0.0'},devDependencies:{compiler:'2.0.0'}}
const lock=JSON.stringify({packages:{
 '':pkg,'node_modules/@example/view':{version:'1.0.0'},'node_modules/compiler':{version:'2.0.0'}
}})
function sample(extra={},imports=[],manifest=pkg){
 const inputs={
  'src/main.ts':{bytesInOutput:2},
  'node_modules/@example/view/index.js':{bytesInOutput:1},
  ...extra
 }
 const file={bytes:3,inputs,imports}
 return inventory({outputs:{'../web/portal.js':file}},Buffer.from('abc'),manifest,lock,'1.2.3')
}

test('Only code with emitted bytes contributes to the browser inventory',()=>{
 const report=sample({'node_modules/compiler/types.d.ts':{bytesInOutput:0}})
 assert.deepEqual(report.bundle.dependencies,pkg.dependencies)
 assert.equal(report.lock.entries,2)
})
test('A development import with emitted bytes fails the build',()=>{
 assert.throws(()=>sample({'node_modules/compiler/core.js':{bytesInOutput:1}}),/Undeclared browser/)
})
test('Nested copies and external imports need explicit review',()=>{
 assert.throws(()=>sample({'node_modules/a/node_modules/@example/view/x.js':{bytesInOutput:1}}),/nested browser/)
 assert.throws(()=>sample({},[{external:true,path:'external'}]),/external browser/)
})
test('A mismatched or unpinned library fails the check',()=>{
 assert.throws(()=>sample({},[],{...pkg,dependencies:{'@example/view':'^1.0.0'}}),/versions/)
})
test('Public inventory matches the release, lockfile and compiled bytes',()=>{
 const json=path=>JSON.parse(readFileSync(path,'utf8'))
 const report=json('../web/dependencies.json')
 const manifest=json('package.json')
 assert.equal(report.version,readFileSync('../VERSION','utf8').trim())
 assert.deepEqual(report.bundle.dependencies,manifest.dependencies)
 assert.deepEqual(report.devDependencies,manifest.devDependencies)
 assert.equal(report.lock.entries,Object.keys(json('package-lock.json').packages).length-1)
 assert.equal(report.bundle.file,'web/portal.js')
 assert.equal(report.lock.file,'portal/package-lock.json')
 for(const item of [report.bundle,report.lock]){
  const bytes=readFileSync('../'+item.file)
  assert.equal(item.sha256,createHash('sha256').update(bytes).digest('hex'))
  if(item===report.bundle)assert.equal(item.bytes,bytes.length)
 }
})
