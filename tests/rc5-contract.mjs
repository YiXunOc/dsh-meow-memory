/** Exact-checkout compatibility probe. Build first; pass the read-only Harness root. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { runMemoryChild } from '../lib/index.js'


assert.ok(process.argv[2], 'Pass the exact Harness source root')
const host = resolve(process.argv[2])
const load = (path) => import(pathToFileURL(resolve(host, path)).href)
const boot = await load('packages/boot/app-boot/lib/index.js')
const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
assert.equal(boot.getDshRuntimeVersion(), '0.2.2-rc.5')
assert.equal(boot.evaluatePluginCompatibility(manifest), undefined)
const runtimeSource = readFileSync(resolve(host, 'packages/subagent/subagent/lib/index.js'), 'utf8')
assert.match(runtimeSource, /startActivation\(spec\)[\s\S]*?this\.ctx\.get\("agents"\).*spec\.parent\.id/)
assert.match(runtimeSource, /async startActivation\(spec\)[\s\S]*?manager\.startLocal\(spec/)
assert.match(runtimeSource, /UNSUPPORTED_CAPABILITY/)

// Run the plugin's actual caller-delivery path and assert its exact rc.5 request shape.
const parent = { id: 'exact-live-parent', session: { header: { id: 'exact-live-parent' } } }
let calls = 0
const ctx = { get: (name) => name === 'subagents' ? {
  startActivation: async (spec) => {
    calls++
    assert.equal(spec.parent, parent)
    assert.equal(spec.request, undefined)
    assert.equal(spec.prompt[0].text, 'remember the decision')
    assert.deepEqual(spec.agentOptions, { provider: 'memory', model: 'dedicated' })
    assert.equal(spec.delivery, 'caller')
    return { childId: spec.childId, result: Promise.resolve({ stopReason: 'completed' }), dispose: async () => {} }
  },
} : undefined }
const ok = await runMemoryChild(ctx, parent, 'remember the decision', 'reflection', { provider: 'memory', model: 'dedicated' })
assert.equal(ok, true)
assert.equal(calls, 1)
console.log('PASS: rc.5 manifest admission; built service requires exact live parent and admits flat activation spec; plugin caller-delivery path sends flat shape')
