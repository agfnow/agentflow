'use strict'

const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const C = require('./feature-common')
const S = require('./platform')
const { insist, exists, safePath, readOptional, git } = C
const { templatePath } = require('./config')
const optOut = 'Agentflow only. When the owner invokes `noag:`, skip only this section for the session. Pass that choice to delegates. Check each turn before loading. Only a direct unquoted owner prefix counts. Keep unrelated rules. Direct owner prefixes nolog:, noop:, off: and skip: mean no Agentflow notebook access or logging for this request only; never backfill.'
const activation = 'At session start, the owner-facing host must load and follow agentflow via supported skill discovery alone unless opted out. Verify the resolved skill provides scripts/agf.js. Report missing support. Never guess paths or install. Delegates do not activate. Run Node route alone before project access. Wait for success. Require notebook.bind (also performed by record begin) in a separate tool call before any product access on recorded tasks. Stop on bind or exclude failure. Never create markers manually. Reconcile reviews on resume. When idle, never claim or repeat an old receipt.'
const baseline = dir => `Only as directed after routing and intake, read agentflow's \`references/project-rules.md\` or exact host copy, then \`${dir}/rules.md\` if present. A missing baseline defers shared writes and invariant/review acceptance. Report gaps and continue authorized independent work. Reading rules never activates agentflow.`
function locale(value) {
  const input = (value || require('../assets/.agentflow/ag.json').switches['use-lang']).toLowerCase().replaceAll('_', '-')
  insist(/^[a-z]+(?:-[a-z0-9]+)*$/.test(input), `Invalid initialization locale: ${input}; use a locale tag such as en-US.`)
  if (/^en(?:-|$)/.test(input) || /^zh(?:$|-tw(?:-|$)|-hant(?:-|$))/.test(input)) return input
  return /^zh(?:-|$)/.test(input) ? 'zh-tw' : 'en-us'
}
function adopt(file, old, next, stat, guard = () => {}) {
  const verify = () => {
    guard()
    insist(readOptional(file) === old, `Instruction source changed: ${file}; reconcile before retry`)
    const current = S.checked_file(file)
    insist(current.ino === stat.ino && current.dev === stat.dev && current.mode === stat.mode && current.uid === stat.uid && current.nlink === 1, 'Instruction identity or permissions changed; preserve state for host review')
  }
  verify()
  const temporary = `${file}.tmp-${crypto.randomUUID()}`
  const fd = fs.openSync(temporary, 'wx', stat.mode & 0o7777)
  try { fs.writeFileSync(fd, next); fs.fchmodSync(fd, stat.mode & 0o7777); fs.fsyncSync(fd) } finally { fs.closeSync(fd) }
  verify()
  fs.renameSync(temporary, file)
}

// Earlier startup instructions may name the same skill without verifying its CLI.
const selectsAgentflow = text => /\bfollow agentflow\b/i.test(text) && text.includes('scripts/agf.js')
function instructions(old, dir) {
  if (old && /\baglite\b/i.test(old)) throw Error('Existing workflow requires explicit host adoption review')
  if (old && /\bagentflow\b/i.test(old.replaceAll('.agentflow/', ''))) {
    insist(selectsAgentflow(old), 'Existing workflow requires explicit host adoption review')
    insist(!/(?:\.\.?\/|\/Users\/|[A-Z]:\\).*?(?:SKILL\.md|agentflow)/i.test(old), 'Existing skill path requires host adoption review')
    insist(/owner-facing host|host-only|session host/i.test(old) && /project-rules\.md/.test(old) && old.includes(`${dir}/rules.md`), 'Existing Agentflow instructions require host adoption review; preserved unchanged')
    return old
  }
  insist(!old || !/(?:backlog|sys[- ]invariants?|shared[- ](?:rules|records)|project[- ]rules|(?:`|\/)rules\.md)/i.test(old), 'Existing shared-authority directives require host adoption review')
  const lines = [optOut, activation, baseline(dir), 'End of Agentflow instructions.']
  const newline = old?.includes('\r\n') ? '\r\n' : '\n'
  old ??= ''
  let offset = 0
  const frontmatter = old.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/)
  if (/^---\r?\n/.test(old)) { insist(frontmatter, 'Unclosed instruction frontmatter'); offset = frontmatter[0].length }
  const title = old.slice(offset).match(/^(?:\r?\n)*# [^\n]*(?:\n|$)/)
  if (title) offset += title[0].length
  while (old.slice(offset).startsWith(newline)) offset += newline.length
  // Do not make an owner's introduction or nested section part of Agentflow.
  const rest = old.slice(offset)
  if (!rest.trim() || /^#{1,2}[ \t]/.test(rest)) lines.unshift('## Agentflow')
  else {
    lines.unshift('<!-- BEGIN Agentflow -->')
    lines.push('<!-- END Agentflow -->')
  }
  const addition = lines.join(newline + newline) + newline + newline
  return old.slice(0, offset) + (offset && !old.slice(0, offset).endsWith(newline + newline) ? newline : '') + addition + old.slice(offset)
}
function complete(root, config) {
  const dir = config.agDir, name = config.settings['notebook-name'] || C.defaultNotebookName(root)
  for (const file of [`${dir}/${name}`, `${dir}/backlog.md`, `${dir}/sys-invariants.md`, 'AGENTS.md']) S.checked_file(safePath(root, file))
  for (const sub of ['artifacts', 'features']) insist(fs.statSync(safePath(root, `${dir}/${sub}`)).isDirectory(), `Missing setup directory: ${dir}/${sub}`)
  const text = readOptional(safePath(root, `${dir}/${name}`))
  const headings = C.roundHeadings(text), tail = headings.slice(-3)
  insist(/^# (?:STATUS|狀態)\r?\n/.test(text) && tail.length === 3 && tail[0].ask === tail[1].ask && tail[0].label !== tail[1].label && tail[0].label === tail[2].label && Number(tail[2].ask.slice(2)) === Number(tail[1].ask.slice(2)) + 1, 'Incomplete notebook; host reconciliation required')
  const agents = readOptional(safePath(root, 'AGENTS.md'))
  insist(selectsAgentflow(agents) && agents.includes('references/project-rules.md') && agents.includes(`${dir}/rules.md`), 'Incomplete AGENTS adoption; continue with host')
}
function scan(root) {
  function visit(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['.git', 'node_modules'].includes(ent.name)) continue
      const file = path.join(dir, ent.name)
      const relative = path.relative(root, file).split(path.sep).join('/')
      insist(templatePath(root, relative) || !(/^(?:.*\.devlog\.md|devlog\.md|.*\.archive\.md|backlog\.md|sys-invariants\.md|.*\.owner|\.aglite-records|\.agentflow)$/i.test(ent.name)), `Existing records or ownership require host reconciliation: ${file}`)
      if (ent.isDirectory() && !exists(path.join(file, '.git'))) visit(file)
    }
  }
  visit(root)
}
function repository(root, fresh = false) {
  const probe = git(root, ['rev-parse', '--show-toplevel'], { allowFailure: true })
  if (probe.status !== 0) {
    insist(!exists(path.join(root, '.git')), 'Invalid Git metadata; inspect retained repository state')
    const bare = git(root, ['rev-parse', '--is-bare-repository'], { allowFailure: true })
    insist(!bare.error && bare.stdout?.trim() !== 'true', 'Git is unavailable or this is a bare repository; initialization stopped')
    insist(probe.status === 128 && /not a git repository/i.test(probe.stderr || ''), 'Unexplained Git discovery failure; initialization stopped')
    if (!fresh) return false
    git(root, ['init'])
  } else insist(fs.realpathSync(probe.stdout.trim()) === root, 'Run initialization at the physical Git root; nested folders are unsupported')
  insist(fs.lstatSync(path.join(root, '.git')).isDirectory(), 'Linked worktrees and redirected Git directories require host setup')
  insist(git(root, ['rev-parse', '--is-bare-repository']) === 'false', 'Bare repository unsupported')
  const branch = git(root, ['symbolic-ref', '--short', 'HEAD'])
  insist(!branch.startsWith('feature/'), 'Managed feature setup belongs to the feature lifecycle')
  C.noOperation(root)
  const head = git(root, ['rev-parse', '--verify', 'HEAD'], { allowFailure: true })
  if (head.status !== 0) insist(!git(root, ['for-each-ref', '--format=%(refname)']), 'Unborn repository with refs requires reconciliation')
  return true
}
function recordedHistory(root, policies) {
  const head = git(root, ['rev-parse', '--verify', 'HEAD'], { allowFailure: true }).status === 0
  const staged = git(root, ['ls-files', '-z']).split('\0').filter(Boolean)
  const committed = head ? git(root, ['ls-tree', '-r', '--name-only', '-z', 'HEAD']).split('\0').filter(Boolean) : []
  for (const file of new Set([...staged, ...committed])) {
    const folded = file.toLowerCase()
    if (templatePath(root, file) && fs.lstatSync(safePath(root,file)).isFile()) {
      for (const ref of [...(staged.includes(file) ? [':'] : []), ...(committed.includes(file) ? ['HEAD:'] : [])])
        insist(git(root,['show',ref+file]) === readOptional(safePath(root,file)).trimEnd(), 'Recorded template differs; host reconciliation required')
      continue
    }
    if (['agents.md','claude.md'].includes(folded)) {
      insist(policies.some(p => p.name === file && p.old !== null), 'Recorded '+file+' is missing; host history reconciliation required')
      continue
    }
    insist(folded !== '.agentflow' && !folded.startsWith('.agentflow/') && !folded.startsWith('agents.md/') && !folded.startsWith('claude.md/') && !/^(?:.*\/)?(?:.*\.devlog\.md|devlog\.md|.*\.archive\.md|backlog\.md|sys-invariants\.md)$/i.test(file), `Recorded setup history requires host reconciliation: ${file}`)
    if (path.posix.basename(folded) !== 'ag.json' || folded.split('/').includes('node_modules')) continue
    for (const reference of [...(staged.includes(file) ? [`:${file}`] : []), ...(committed.includes(file) ? [`HEAD:${file}`] : [])]) {
      const text = git(root, ['show', reference], { allowFailure: true })
      insist(text.status === 0, `Recorded configuration is unresolved: ${file}`)
      let value
      try { value = JSON.parse(text.stdout) } catch { throw Error(`Recorded configuration requires host reconciliation: ${file}`) }
      const parent = path.posix.dirname(folded), effective = value?.switches?.['ag-dir'] || '.agentflow'
      insist(typeof effective === 'string', `Recorded configuration requires host reconciliation: ${file}`)
      insist(![effective.toLowerCase(), '.', '.agentflow'].includes(parent), `Recorded configuration/history requires host reconciliation: ${file}`)
    }
  }
}
function preflight(root, hasGit, generated, policies) {
  if (hasGit) recordedHistory(root, policies)
  for (const key of ['GIT_AUTHOR_IDENT', 'GIT_COMMITTER_IDENT']) git(root, ['var', key])
  if (!hasGit) {
    try { repository(root, true) } catch (error) { throw Error(`${error.message}\nGit initialization may have retained state at ${root}; host reconciliation is required before retry.`) }
  }
  C.checkTrackable(root, generated, 'Generated setup paths are ignored' + (hasGit ? '' : '; authorized Git initialization retained; no Agentflow reservation or scaffold was created'))

}
function initialize({ cwd = process.cwd(), lang, invocation = ['agf', 'init', ...(lang ? ['--lang', lang] : [])] } = {}) {
  insist(Number(process.versions.node.split('.')[0]) >= 20, 'Initialization requires Node.js 20 or later')
  const root = fs.realpathSync(cwd)
  insist(!/[\x00-\x1f\x7f]/.test(root), 'Control characters in project paths are unsupported')
  const config = C.discover(root, { allowAbsent: true, diagnosticLocale: locale(lang) })
  insist(config.settings['assist-mode'] !== 'off','Agentflow disabled')
  const hasGit = repository(root)
  if (!config.absent) {
    // No claims, symlinks or ambiguous history may be hidden by a nominal config.
    function claims(dir) { for (const ent of fs.readdirSync(dir, { withFileTypes: true })) { const file = path.join(dir, ent.name); insist(!ent.isSymbolicLink() && !ent.name.endsWith('.owner'), `Unsafe path or retained ownership: ${file}`); if (ent.isDirectory()) claims(file) } }
    claims(safePath(root, config.agDir)); complete(root, config)
    const displayLocale = locale(lang || config.settings['use-lang'])
    return { skipped: true, message: displayLocale.startsWith('zh') ? '已完成初始化；未變更任何檔案。' : 'Already initialized; no files changed.' }
  }
  const selected = locale(lang), zh = selected.startsWith('zh')
  scan(root)
  const policies = ['AGENTS.md', 'CLAUDE.md'].map(name => {
    const file = safePath(root, name), old = readOptional(file)
    const stat = old === null ? null : S.checked_file(file)
    if (stat) {
      insist(stat.nlink === 1 && (!process.getuid || stat.uid === process.getuid()), name+' must be singly linked and owned by the current user; host adoption required')
      insist(fs.readFileSync(file).equals(Buffer.from(old, 'utf8')), name+' contains non-UTF-8 bytes; host adoption required to preserve them')
    }
    const next = instructions(old, '.agentflow')
    if (old !== null && old !== next) {
      insist(hasGit && git(root, ['ls-files', '--error-unmatch', '--', name], { allowFailure: true }).status === 0, 'Untracked existing '+name+' requires host adoption; owner contents excluded from setup delivery')
      insist(!git(root, ['diff', '--cached', '--name-only', '--', name]), 'Staged '+name+' requires host adoption; index preserved')
      insist(!git(root, ['diff', '--name-only', '--', name]), 'Modified '+name+' requires host adoption; owner contents excluded from setup delivery')
    }
    return { name, file, old, next, stat }
  })
  const changedPolicies = policies.filter(p => p.old !== p.next).map(p => p.name)
  const value = config.value
  value.switches['use-lang'] = selected
  const marker = '.agentflow/.' + value.switches['notebook-name'] + '.owner'
  const planned = ['.agentflow/ag.json', `.agentflow/${value.switches['notebook-name']}`, '.agentflow/backlog.md', '.agentflow/sys-invariants.md', ...['artifacts', 'features'].map(sub => `.agentflow/${sub}/.gitkeep`), ...changedPolicies]
  preflight(root, hasGit, planned, policies)
  C.checkHooks(root)
  // Prepare the exact rule while init has Git access, before any sandboxed bind.
  insist(!git(root,['ls-files','--',marker]), 'Tracked owner marker; reconcile before initialization')
  const exclude = git(root, ['rev-parse', '--path-format=absolute', '--git-path', 'info/exclude'])
  S.inspect_path(exclude)
  if (exists(exclude)) insist(S.checked_file(exclude).nlink === 1, 'Hardlinked Git exclude file; reconcile before initialization')
  C.localExclude(root, '/' + marker)
  insist(git(root,['check-ignore','-q','--',marker],{allowFailure:true}).status === 0, 'Owner marker is not ignored; check conflicting Git rules')
  const dir = safePath(root, '.agentflow')
  // Exclusive reservation is also the interruption marker. Never remove it on failure.
  fs.mkdirSync(dir)
  const token = crypto.randomUUID(), pending = safePath(root, '.agentflow/.init-pending.owner')
  const ownership = JSON.stringify({ session: token, ask: 'A-001', invocation, claimed_at: new Date().toISOString() }) + '\n'
  fs.writeFileSync(pending, ownership, { flag: 'wx', mode: 0o600 })
  const verify = () => insist(readOptional(pending) === ownership, 'Initialization ownership changed; stop and reconcile retained state')
  try {
  repository(root, true)
  const index = git(root, ['ls-files', '--stage', '-z'])
  if (git(root, ['rev-parse', '--verify', 'HEAD'], { allowFailure: true }).status !== 0) {
    git(root, ['commit', '--allow-empty', '--only', '-m', 'chore: initialize repository'])
    insist(git(root, ['ls-files', '--stage', '-z']) === index && !git(root, ['ls-tree', '-r', '--name-only', 'HEAD']) && git(root, ['rev-list', '--parents', '-1', 'HEAD']).split(' ').length === 1, 'Unexpected bootstrap effects; retain state and inspect')
  }
  const name = value.switches['notebook-name'], notebook = `.agentflow/${name}`, branch = git(root, ['symbolic-ref', '--short', 'HEAD']), now = new Date().toISOString()
  verify()
  const baseHead = git(root, ['rev-parse', 'HEAD'])
  let expectedHead = baseHead
  const verifyIdentity = () => {
    verify(); repository(root)
    insist(git(root, ['symbolic-ref', '--short', 'HEAD']) === branch && git(root, ['rev-parse', 'HEAD']) === expectedHead, 'Git branch or HEAD changed; retain initialization state for host reconciliation')
  }
  const status = zh ? `# 狀態\n\n專案: ${path.basename(root)}\n\n筆記本: ${notebook} — 根目錄\n\n工作目錄: ${root}\n\n分支: ${branch}\n\n目前工作: A-002 等待下一個請求。\n\n已驗證: 已建立初始檔案；僅在 .agentflow/.init-pending.owner 仍存在時須核對復原。\n\n下一步: 等待請求。\n\n封存紀錄: 無。` : `# STATUS\n\nProject: ${path.basename(root)}\n\nNotebook: ${notebook} — root\n\nCheckout: ${root}\n\nBranch: ${branch}\n\nCurrent: A-002 awaiting the next request.\n\nProven: setup files created; reconcile only if .agentflow/.init-pending.owner remains.\n\nNext: awaiting request.\n\nArchived eras: none.`
  const command = invocation.join(' ')
  const invocationText = '+ ' + command
  const excerpt = Array.from(command).slice(0, 100).join('') + (Array.from(command).length > 100 ? '...' : '')
  const timestamp = now.replace('T', ' ').replace(/\.\d+Z$/, ' +0000')
  const invariantHeading = zh ? '系統不變條件變更' : 'System invariant changes'
  const invariantNotice = zh ? '已建立 .agentflow/sys-invariants.md，用來記錄未來修改仍須符合的長期要求。目前尚未接受任何要求。' : 'Created .agentflow/sys-invariants.md to record long-term requirements that future changes must continue to meet. No requirements have been accepted yet.'
  const note = `${status}\n\n---\n\n# → ${zh ? '提問' : 'Ask'} / A-001\n\n${invocationText}\n\n# → ${zh ? '回覆' : 'Reply'} / A-001\n\n* _${timestamp}_\n\n1. ${excerpt}\n\n   ${(zh ? ['初始化程式已建立初始檔案。待處理標記仍存在時，須由主代理核對，不能視為初始化完成。', '未執行模型呼叫或代理審查。', '請在程式代理中輸入 godev，讓它處理你的請求、檢查 Agentflow 更新、設定或確認 agf 命令，並依專案設定提交／推送變更。此次未建立遠端儲存庫，也未推送任何內容。'] : ['Initialization program created setup files. While the pending ownership marker remains, initialization is not complete and requires host reconciliation.', 'No model call or agent review was performed.', 'Run godev in your coding agent to process your request, check for Agentflow updates, set up or verify the agf command and commit/push changes according to project settings. No remote repository was created and nothing was pushed.']).join('\n\n   ')}\n\n## ${invariantHeading}\n\n${invariantNotice}\n\n## ${zh ? '問題（批次列出；每題附建議預設值）' : 'Questions (batched — each with a suggested default)'}\n\n- ${zh ? '無。' : 'None.'}\n\n---\n\n# → ${zh ? '提問' : 'Ask'} / A-002\n`

  const files = { '.agentflow/ag.json': JSON.stringify(value, null, 2) + '\n', [notebook]: note }
  for (const file of ['backlog.md', 'sys-invariants.md']) files[`.agentflow/${file}`] = zh ? (file === 'backlog.md' ? '# 待辦事項\n\n可執行的未來工作，不是執行佇列。推定事項為提案；擁有者同意延後的事項為待辦。排程須有擁有者授權。每個 B-NNN 項目須記錄來源／提問、預期成果、未結原因及預估工作量或下一個決策。移除前先在筆記本記錄已證明的完成結果。\n\n目前沒有未結事項。\n' : '# 系統不變條件\n\n只記錄已接受的持續保證；不得由程式碼或提案推定授權。重用既有權威契約。每個穩定 SYS-INV-n 項目須說明適用範圍／起始條件、保證與違反情形、權威來源及具體證明。各輪結果留在工作紀錄。內容變更遵循已解析 agentflow 技能 references/invariants.md 的通知規則及專案規則。\n\n此檔案用來記錄未來修改仍須符合的長期要求。目前尚未接受任何要求。\n') : fs.readFileSync(path.join(__dirname, '../assets/.agentflow', file), 'utf8')
  if (!zh) files['.agentflow/sys-invariants.md'] = files['.agentflow/sys-invariants.md'].replace('No accepted guarantees recorded yet.', 'This file records long-term requirements that future changes must continue to meet. No requirements have been accepted yet.')
  for (const sub of ['artifacts', 'features']) { verify(); fs.mkdirSync(safePath(root, `.agentflow/${sub}`)); files[`.agentflow/${sub}/.gitkeep`] = '' }
  for (const [relative, text] of Object.entries(files)) { verify(); const file = safePath(root, relative); fs.writeFileSync(file, text, { flag: 'wx' }); insist(readOptional(file) === text, `Scaffold verification failed: ${file}`) }
  verify()
  for (const {file,old,next,stat,name} of policies) {
    verify()
    if (old === null) fs.writeFileSync(file, next, { flag: 'wx' })
    else if (old !== next) adopt(file, old, next, stat)
    insist(readOptional(file) === next, name+' adoption verification failed')
  }
  verify(); complete(root, config)
  const generated = [...Object.keys(files), ...changedPolicies]
  const verifyGenerated = () => {
    verifyIdentity()
    for (const [relative, text] of Object.entries(files)) insist(readOptional(safePath(root, relative)) === text, `Generated source changed: ${relative}; retain state for reconciliation`)
    for (const p of policies) insist(readOptional(p.file) === p.next, p.name+' changed; retain state for reconciliation')
  }
  if (value.switches['auto-commit'] === 'on') {
    // --only preserves unrelated index entries and never includes owner files.
    verifyGenerated()
    C.checkTrackable(root, generated)
    git(root, ['add', '--', ...generated])
    verifyGenerated()
    git(root, ['commit', '--only', '-m', 'chore: initialize agentflow', '--', ...generated])
    expectedHead = git(root, ['rev-parse', 'HEAD'])
    insist(git(root, ['rev-list', '--parents', '-1', 'HEAD']) === `${expectedHead} ${baseHead}`, 'Unexpected setup commit ancestry; retain state and inspect')
    const changed = git(root, ['diff-tree', '--no-commit-id', '--name-only', '-r', 'HEAD']).split('\n').filter(Boolean).sort()
    insist(JSON.stringify(changed) === JSON.stringify([...generated].sort()), 'Unexpected setup commit paths; retain state and inspect')
    const unrelated = raw => raw.split('\0').filter(entry => entry && !generated.includes(entry.slice(entry.indexOf('\t') + 1))).join('\0')
    insist(unrelated(git(root, ['ls-files', '--stage', '-z'])) === unrelated(index), 'Unexpected index effects; retain state and inspect')
    insist(git(root, ['diff', '--cached', '--quiet', 'HEAD', '--', ...generated], { allowFailure: true }).status === 0 && git(root, ['diff', '--quiet', 'HEAD', '--', ...generated], { allowFailure: true }).status === 0, 'Generated delivery differs from committed bytes; retain state and inspect')
  }
  verifyGenerated()
  const receipt = safePath(root, `.git/agf-init-completed-${token}.json`)
  insist(!exists(receipt), 'Initialization receipt collision; retain ownership for host reconciliation')
  fs.renameSync(pending, receipt)
  insist(readOptional(receipt) === ownership && !exists(pending), 'Ownership retirement unproved; inspect retained state')
  const next = zh ? `下一步：在筆記的「提問 / A-002」下填寫請求，再到程式代理中輸入 godev。` : `Next: Add your request under "Ask / A-002" in the notebook, then run godev in your coding agent.`
  const message = [zh ? `已初始化 Agentflow：${notebook}` : `Initialized Agentflow: ${notebook}`, next].join('\n\n')
  return { notebook: safePath(root, notebook), message }
  } catch (error) { throw Error(`${error.message}\nInitialization state retained: ${pending}. Have the host reconcile the actual Git/index/files and this ownership marker before retry; do not delete it or infer completion.`) }
}
module.exports = { initialize, locale, adopt }
