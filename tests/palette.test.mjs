import test from 'node:test'
import { strict as assert } from 'node:assert'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'

// Exercise the bundled Material algorithm offline; do not write into the source tree.
const bundle = await build({
  entryPoints: [fileURLToPath(new URL('../src/monet.ts', import.meta.url))],
  bundle: true, write: false, format: 'esm'
})
const encoded = Buffer.from(bundle.outputFiles[0].contents).toString('base64')
const { palette } = await import(`data:text/javascript;base64,${encoded}`)
const pixel = hex => [0,2,4].map(i => parseInt(hex.slice(i,i+2),16)).concat(255)
test('one opaque color, ignoring transparency', () => {
  assert.deepEqual(palette(Uint8ClampedArray.from([...pixel('e23068'),0,0,0,0])), ['#e23068'])
})
test('fully transparent or gray samples do not apply a default color', () => {
  assert.throws(() => palette(new Uint8ClampedArray(4)), /不透明/)
  assert.throws(() => palette(new Uint8ClampedArray(pixel('808080'))), /彩色主色/)
})
test('five separated hues remain five choices', () => {
  const samples = ['e61920','32bd42','3658ee','ffba08','a718e9']
  const result = palette(Uint8ClampedArray.from(samples.flatMap(pixel)))
  assert.deepEqual(result.slice().sort(),samples.map(c=>'#'+c).sort())
})