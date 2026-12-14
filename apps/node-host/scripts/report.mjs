import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { execSync } from 'node:child_process'

const repo = resolve(process.argv[2] || '.')
const tapPath = process.argv[3]
const outPath = process.argv[4]

const tap = readFileSync(tapPath, 'utf8')
const lines = tap.split('\n')
const cases = []
for (let i = 0; i < lines.length; i += 1) {
  const match = lines[i].match(/^(ok|not ok) \d+ - (.+)$/)
  if (!match) continue
  let duration = 0
  for (let j = i + 1; j < Math.min(i + 6, lines.length); j += 1) {
    const d = lines[j].match(/duration_ms:\s*([\d.]+)/)
    if (d) { duration = Number(d[1]); break }
  }
  const name = match[2].trim()
  const id = (name.match(/^(L\d-[A-Z]+-\d+)/) || [, 'CASE'])[1]
  cases.push({ ok: match[1] === 'ok', id, name, duration })
}

const pkg = JSON.parse(readFileSync(join(repo, 'package.json'), 'utf8'))
const readme = readFileSync(join(repo, 'README.md'), 'utf8')
const sha = execSync('git -C ' + repo + ' rev-parse --short HEAD').toString().trim()
const short = execSync('git -C ' + repo + ' branch --show-current').toString().trim()

const checks = [
  { name: 'productName = Lingda Dock', pass: pkg.build?.productName === 'Lingda Dock', value: pkg.build?.productName },
  { name: 'appId = ai.lingda.lingwu.desktop', pass: pkg.build?.appId === 'ai.lingda.lingwu.desktop', value: pkg.build?.appId },
  { name: 'userDataDirectory = lingwu', pass: pkg.build?.extraMetadata?.dshDesktopIdentity?.userDataDirectory === 'lingwu', value: pkg.build?.extraMetadata?.dshDesktopIdentity?.userDataDirectory },
  { name: 'bugs.url 指向 lingda-ai', pass: pkg.bugs?.url === 'https://github.com/lingda-ai/dsh-desktop/issues', value: pkg.bugs?.url },
  { name: 'README 标题为灵坞', pass: /^# 灵坞 Lingda Dock/m.test(readme), value: (readme.split('\n').find((l) => l.startsWith('# ')) || '') },
  { name: '声明：与深度求索无隶属关系', pass: readme.includes('不存在隶属、合作、授权或背书关系'), value: '已写入' },
  { name: 'README 不再宣称已签名的安装包', pass: !readme.includes('已签名并通过公证的安装包'), value: '已移除' },
  { name: '版本号 = 1.0.0', pass: pkg.version === '1.0.0', value: pkg.version }
]

const total = cases.length
const pass = cases.filter((c) => c.ok).length
const fail = total - pass
const slowest = Math.max(...cases.map((c) => c.duration)).toFixed(1)
const groups = [...new Set(cases.map((c) => c.id.split('-')[0] + '-' + c.id.split('-')[1]))]
const now = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false })
const env = process.version

const esc = (s) => String(s).replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]))

const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<title>灵坞 · 鸿蒙适配 M0 自动化测试报告</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font:14px/1.7 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:#0f1115;color:#e8eaed;padding:40px 56px}
.header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1px solid #262b36;padding-bottom:20px}
h1{font-size:26px;font-weight:600;letter-spacing:.5px}
h1 span{color:#5b8def}
.sub{color:#8b93a1;font-size:13px;margin-top:6px}
.meta{text-align:right;color:#7b8494;font-size:12px;line-height:1.9}
.meta b{color:#c8cdd6;font-weight:500}
.cards{display:flex;gap:16px;margin:28px 0}
.card{flex:1;background:#161a22;border:1px solid #232936;border-radius:10px;padding:18px 20px}
.card .k{color:#8b93a1;font-size:12px;letter-spacing:.4px}
.card .v{font-size:32px;font-weight:600;margin-top:4px}
.ok{color:#4ade80}.bad{color:#f87171}.dim{color:#e8eaed}
h2{font-size:16px;font-weight:600;margin:32px 0 12px;color:#c8cdd6}
table{width:100%;border-collapse:collapse;background:#161a22;border:1px solid #232936;border-radius:10px;overflow:hidden}
th{background:#1b2029;color:#8b93a1;font-weight:500;font-size:12px;text-align:left;padding:10px 16px}
td{padding:9px 16px;border-top:1px solid #1e232d;font-size:13px}
td.id{color:#5b8def;font-family:ui-monospace,Menlo,monospace;font-size:12px}
td.r{width:70px} td.d{width:90px;color:#7b8494;font-family:ui-monospace,monospace;font-size:12px}
.pill{display:inline-block;padding:1px 8px;border-radius:20px;font-size:11px}
.pass{background:rgba(74,222,128,.12);color:#4ade80}
.fail{background:rgba(248,113,113,.12);color:#f87171}
.note{margin-top:26px;background:#151a1f;border-left:3px solid #5b8def;padding:14px 18px;color:#9aa3b2;font-size:12.5px;border-radius:0 8px 8px 0}
.note b{color:#c8cdd6}
</style></head><body>
<div class="header">
  <div>
    <h1>灵坞 <span>Lingda Dock</span> · 鸿蒙适配 M0 自动化测试报告</h1>
    <div class="sub">Step 1–7 执行结果 · 分支 ${esc(short)} @ ${esc(sha)}</div>
  </div>
  <div class="meta">
    生成时间　<b>${esc(now)}</b><br>
    运行时　<b>Node ${esc(env)}</b><br>
    用例集　<b>apps/node-host/test</b>
  </div>
</div>
<div class="cards">
  <div class="card"><div class="k">用例总数</div><div class="v dim">${total}</div></div>
  <div class="card"><div class="k">通过</div><div class="v ok">${pass}</div></div>
  <div class="card"><div class="k">失败</div><div class="v ${fail ? 'bad' : 'dim'}">${fail}</div></div>
  <div class="card"><div class="k">最长单例</div><div class="v dim">${slowest}<span style="font-size:14px;color:#8b93a1"> ms</span></div></div>
</div>
<h2>用例明细（${groups.join(' / ')}）</h2>
<table>
<tr><th>用例 ID</th><th>用例名称</th><th>结果</th><th>耗时</th></tr>
${cases.map((c) => `<tr><td class="id">${esc(c.id)}</td><td>${esc(c.name.replace(/^L\d-[A-Z]+-\d+\s*/, ''))}</td><td class="r"><span class="pill ${c.ok ? 'pass' : 'fail'}">${c.ok ? 'PASS' : 'FAIL'}</span></td><td class="d">${c.duration.toFixed(1)} ms</td></tr>`).join('\n')}
</table>
<h2>L3 静态检查：品牌与元信息一致性</h2>
<table>
<tr><th>检查项</th><th>实际值</th><th>结果</th></tr>
${checks.map((c) => `<tr><td>${esc(c.name)}</td><td style="color:#8b93a1;font-family:ui-monospace,monospace;font-size:12px">${esc(c.value)}</td><td class="r"><span class="pill ${c.pass ? 'pass' : 'fail'}">${c.pass ? 'PASS' : 'FAIL'}</span></td></tr>`).join('\n')}
</table>
<div class="note">
<b>未覆盖范围（诚实声明）</b>：本环境为 Linux 云主机，无 HarmonyOS SDK / DevEco Studio / 鸿蒙 PC 真机，因此 Gate 0（G1 libnode 权限、G2 NAPI 交叉编译、G3 ArkWeb 长连接）与 L5 设备测试<b>未执行</b>，标记为 Blocked。上方所有结果均由本机实际运行产生，不含任何示意数据。
</div>
</body></html>`

mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, html)
const staticPass = checks.filter((c) => c.pass).length
console.log(JSON.stringify({ total, pass, fail, staticTotal: checks.length, staticPass, out: outPath }))
