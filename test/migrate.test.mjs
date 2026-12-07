// 便携数据目录测试：旧位置 $DSH_HOME\keykeeper\vault.json 在首次加载时自动拷进数据目录。
// 运行：node test/migrate.test.mjs
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const checks = []
function check(name, ok, detail) {
  checks.push({ name, ok })
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${ok ? '' : '  => ' + JSON.stringify(detail)}`)
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kk-migrate-'))
const dshHome = path.join(tmp, '.dsh')
const legacyDir = path.join(dshHome, 'keykeeper')
const dataDir = path.join(tmp, 'data')
fs.mkdirSync(legacyDir, { recursive: true })

const legacyVault = JSON.stringify({ v: 1, kdf: { salt: 'c2FsdA==', N: 65536, r: 8, p: 1 }, iv: 'aXY=', tag: 'dGFn', data: 'ZGF0YQ==' })
const legacyCache = JSON.stringify({ updatedAt: '2026-01-01T00:00:00.000Z', items: { deepseek: { balance: 1 } } })
fs.writeFileSync(path.join(legacyDir, 'vault.json'), legacyVault)
fs.writeFileSync(path.join(legacyDir, 'balance-cache.json'), legacyCache)

process.env.DSH_HOME = dshHome
process.env.DSH_KEYKEEPER_DATA = dataDir
delete process.env.DSH_KEYKEEPER_VAULT

await import(new URL('../index.js', import.meta.url).href)

const copiedVault = path.join(dataDir, 'vault.json')
const copiedCache = path.join(dataDir, 'balance-cache.json')
check('legacy vault copied into data dir', fs.existsSync(copiedVault) && fs.readFileSync(copiedVault, 'utf8') === legacyVault, copiedVault)
check('legacy balance cache copied too', fs.existsSync(copiedCache) && fs.readFileSync(copiedCache, 'utf8') === legacyCache, copiedCache)
check('legacy vault kept as rollback point', fs.readFileSync(path.join(legacyDir, 'vault.json'), 'utf8') === legacyVault)

const bad = checks.filter((c) => !c.ok)
console.log('\n' + (bad.length ? `${bad.length} FAILED` : 'ALL PASS') + ` (${checks.length} checks)`)
fs.rmSync(tmp, { recursive: true, force: true })
if (bad.length) process.exitCode = 1
