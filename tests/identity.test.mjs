import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
const bundle=readFileSync(new URL('../desktop/plugin.js',import.meta.url),'utf8')
test('separate plugin, commands and only 3 allowed import surfaces',()=>{
  assert.match(bundle,/id: ["']accent-picker-monet["']/)
  for(const id of ['reset','copy']) assert.ok(bundle.includes('accent-picker-monet.'+id))
  for(const m of bundle.matchAll(/^import .* from ["']([^"']+)["']/gm)) assert.ok(['react','react/jsx-runtime','@hermes/plugin-sdk'].includes(m[1]),m[1])
  assert.ok(bundle.includes('QuantizerCelebi') && bundle.includes('EyeDropper'))
})
