// 迁移守卫：显式指定 DSH_KEYKEEPER_VAULT 时，绝不去动旧位置、也不往数据目录写东西。
// 运行：node test/migrate-guard.test.mjs
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const checks = []
function check(name, ok, detail) {
  checks.push({ name, ok })
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${ok ? '' : '  => ' + JSON.stringify(detail)}`)
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kk-guard-'))
const dshHome = path.join(tmp, '.dsh')
const legacyDir = path.join(dshHome, 'keykeeper')
const dataDir = path.join(tmp, 'data')
const explicitVault = path.join(tmp, 'custom-vault.json')
fs.mkdirSync(legacyDir, { recursive: true })

const legacy = JSON.stringify({ v: 1, data: 'bGVnYWN5' })
const explicit = JSON.stringify({ v: 1, data: 'ZXhwbGljaXQ=' })
fs.writeFileSync(path.join(legacyDir, 'vault.json'), legacy)
fs.writeFileSync(explicitVault, explicit)

process.env.DSH_HOME = dshHome
process.env.DSH_KEYKEEPER_DATA = dataDir
process.env.DSH_KEYKEEPER_VAULT = explicitVault

// 默认导出加载时的副作用只有「可能迁移」，这里应当完全不发生。
await import(new URL('../index.js', import.meta.url).href)

check('explicit vault untouched', fs.readFileSync(explicitVault, 'utf8') === explicit, explicitVault)
check('no copy into data dir', !fs.existsSync(path.join(dataDir, 'vault.json')))

const bad = checks.filter((c) => !c.ok)
console.log('\n' + (bad.length ? `${bad.length} FAILED` : 'ALL PASS') + ` (${checks.length} checks)`)
fs.rmSync(tmp, { recursive: true, force: true })
if (bad.length) process.exitCode = 1
