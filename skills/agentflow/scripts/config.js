'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { isUtf8 } = require('node:buffer')
const S = require('./platform')
const insist = (ok, message) => { if (!ok) throw Error(message) }
const safePath = (root, relative) => S.safe_path(root, relative)
const exists = file => { try { fs.lstatSync(file); return true } catch (e) { if (e.code !== 'ENOENT') throw e; return false } }
function defaultNotebookName(root) {
  const stem = path.basename(root).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32).replace(/-$/, '')
  return stem ? `${stem}.devlog.md` : 'devlog.md'
}
function legacySetting(config) {
  const settings = config.switches || {}
  const legacy = ['auto-format', 'skip-asker', 'skip-run', 'skip-wip', 'skip-plan', 'target-doc', 'workspace-dir', 'lang', 'ask-names', 'log-verbosity', 'allowed-worker', 'review-policy', 'cli-provider', 'allow-ag', 'away-gates', 'streams', 'auto-reply', 'notebook-ownership', 'large-work-minutes', 'git-timeout-ms', 'completion-cleanup', 'completion-cleanup-interval-days', 'metrics']
  const key = legacy.find(name => Object.hasOwn(settings, name))
  if (key) return `switches.${key}`
  if (['external-first', 'native-first', 'host-only'].includes(settings['review-order'])) return 'switches.review-order'
  if (Object.hasOwn(config['pipeline-roles'] || {}, 'cross-check')) return 'pipeline-roles.cross-check'
  if (Object.values(config['external-workers'] || {}).some(value =>
    value && typeof value === 'object' && (Object.hasOwn(value, 'tiers') || Object.hasOwn(value, 'family')))) return 'external-workers'
}
// Only the installed skill's own scaffolding, never a whole skills subtree.
function templatePath(root, relative) {
  const match = /^(\.agents|\.claude)\/skills\/agentflow\/assets\/\.agentflow(?:\/(ag\.json|devlog\.md|backlog\.md|sys-invariants\.md))?$/.exec(relative)
  if (!match) return false
  const base = match[1] + '/skills/agentflow'
  for (const file of ['SKILL.md', 'scripts/agf.js']) {
    const copy = safePath(root, base + '/' + file)
    if (!exists(copy) || !fs.lstatSync(copy).isFile() || !fs.readFileSync(copy).equals(fs.readFileSync(path.join(__dirname,'..',file)))) return false
  }
  const target = safePath(root, relative)
  if (!exists(target)) return false
  if (!match[2]) return fs.lstatSync(target).isDirectory()
  return fs.lstatSync(target).isFile() && fs.readFileSync(target).equals(fs.readFileSync(path.join(__dirname,'../assets/.agentflow',match[2])))
}
function discover(root, { allowAbsent = false, diagnosticLocale = 'en', looper = false, forMigration = false } = {}) {
  const targetSchema = require('../assets/.agentflow/ag.json')['schema-version']
  const candidates = [], unresolved = [], examples = [], unmatched = [], unknownLinks = []
  const reserved = ['ag.json', '.agentflow/ag.json']
  for (const relative of reserved) safePath(root, relative)

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['.git', 'node_modules', '.aglite-records'].includes(entry.name)) continue
      const file = path.join(dir, entry.name)
      const relative = path.relative(root, file).split(path.sep).join('/')
      if (entry.name !== 'ag.json') {
        if (entry.isDirectory() && !exists(path.join(file, '.git'))) walk(file)
        if (entry.isSymbolicLink()) unknownLinks.push(file)
        continue
      }
      insist(entry.isFile() || entry.isSymbolicLink(), `Nonregular configuration: ${file}`)
      const inspected = S.checked_file(file)
      const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK)
      let source
      try {
        const opened = fs.fstatSync(fd)
        insist(opened.isFile() && opened.dev === inspected.dev && opened.ino === inspected.ino, `Configuration changed while opening: ${file}`)
        source = fs.readFileSync(fd)
      } finally { fs.closeSync(fd) }
      let value
      if (isUtf8(source)) {
        try { value = S.parse_json(source.toString('utf8')) } catch { /* Categorize malformed input below. */ }
      }
      const settings = value?.switches === undefined ? {} : value.switches
      if (!value || typeof value !== 'object' || Array.isArray(value) ||
          !settings || typeof settings !== 'object' || Array.isArray(settings)) {
        // A malformed shipped example does not obscure the default project file.
        const ambiguous = relative.startsWith('examples/') ? examples : unresolved
        ambiguous.push(file)
        continue
      }
      const { 'ag-dir': agDir = '.agentflow' } = settings
      insist(typeof agDir === 'string' && !/[\x00-\x1f\x7f]/.test(agDir), `Invalid switches.ag-dir: ${file}; expected a safe relative path`)
      let declared
      try { declared = safePath(root, agDir) }
      catch (error) { throw Error(`Invalid switches.ag-dir: ${file}; ${error.message}`) }
      const canonical = path.dirname(file) === declared
      const schema = value['schema-version']
      const predecessor = schema === undefined || schema === 'aglite-5' ||
        (Number.isInteger(schema) && schema >= 9 && schema < targetSchema)
      if (!canonical && relative === '.agentflow/ag.json' && !predecessor) {
        throw Error(`Misplaced configuration ${file}: owner reconciliation required`)
      }
      if (canonical || reserved.includes(relative)) candidates.push({ file, value, settings, agDir, canonical, source })
      else if (!templatePath(root, relative)) unmatched.push(file)
    }
  }
  walk(root)
  if (!candidates.length) unresolved.push(...unmatched, ...unknownLinks)
  if (candidates.length !== 1 || path.relative(root, candidates[0].file).split(path.sep).join('/') !== '.agentflow/ag.json') {
    unresolved.push(...examples)
  }
  if (!candidates.length && !unresolved.length && allowAbsent) {
    const value = JSON.parse(JSON.stringify(require('../assets/.agentflow/ag.json')))
    value.switches['notebook-name'] = defaultNotebookName(root)
    return { file: safePath(root, '.agentflow/ag.json'), value, settings: value.switches, agDir: '.agentflow', canonical: true, absent: true }
  }
  if (candidates.length !== 1 || unresolved.length) {
    const zh = diagnosticLocale.startsWith('zh')
    const paths = [...candidates.map(x => x.file), ...unresolved]
    const display = text => JSON.stringify(text.length > 160 ? text.slice(0, 157) + '...' : text)
    const lines = zh
      ? ['無法安全判定 Agentflow 設定，已停止。', `檢查目錄：${display(root)}`, `找到 ${candidates.length} 個可能的設定檔，以及 ${unresolved.length} 個待釐清項目（例如無法讀取的 ag.json 或符號連結）。`]
      : ['Stopped: Agentflow could not safely determine the project configuration.', `Directory checked: ${display(root)}`, `Found ${candidates.length} possible configuration files and ${unresolved.length} unresolved entries (such as unreadable ag.json files or symbolic links).`]
    if (paths.length) {
      lines.push(zh ? '範例（相對於上述目錄，最多 3 筆）：' : 'Examples (relative to that directory; at most 3):')
      lines.push(...paths.slice(0, 3).map(file => `  - ${display(path.relative(root, file))}`))
      if (paths.length > 3) lines.push(zh ? `  …另有 ${paths.length - 3} 筆未列出。` : `  …${paths.length - 3} more entries omitted.`)
    }
    lines.push(...(zh
      ? ['請確認這是要操作的專案目錄；若在包含多個專案的上層目錄，請先 cd 到目標專案再重跑原命令。', '若目錄正確，請讓 AI 主代理檢查現有設定與上述項目，再重試；請勿為了通過檢查而刪除檔案或連結。']
      : ['Check that this is the intended project directory. If it is a parent folder containing several projects, cd into the target project and rerun your command.', 'If this directory is correct, ask your AI host to inspect the existing configuration and these entries before retrying. Do not delete files or links just to bypass this check.']))
    if (looper && !candidates.length) {
      const examples = paths.slice(0, 3).map(file => display(path.relative(root, file))).join(', ')
      lines.unshift(`No canonical <ag-dir>/ag.json; resolve configuration routing${examples ? ': ' + examples : ''}`)
    }
    if (candidates.length > 1) lines.push('Configuration collision; owner reconciliation required.')
    throw Error(lines.join('\n'))
  }
  const c = candidates[0]
  if (forMigration) {
    const mapped = require('./mapping').mapSettings(c.value)
    c.original = c.value
    c.value = mapped
    c.settings = mapped.switches
  }
  const schema = c.value['schema-version']
  insist(c.canonical, `Legacy configuration ${c.file}: relocate to <ag-dir>/ag.json via the owner-facing host for migration`)
  insist(schema === undefined || schema === targetSchema, `${c.file} schema-version: migrate to integer ${targetSchema} via the host`)
  const legacy = legacySetting(c.value)
  insist(!legacy, `Configuration migration requires host continuation: ${c.file} (${legacy})`)
  for (const key of ['saving-mode', 'save-evidence']) {
    insist(c.settings[key] !== undefined, `Configuration migration requires host continuation: ${c.file} (switches.${key} missing; migrate via the owner-facing host)`)
    insist(['on', 'off'].includes(c.settings[key]), `switches.${key} must be on or off: ${c.file}`)
  }
  const prettyPrint = c.settings['pretty-print']
  insist(prettyPrint === undefined || ['on', 'off'].includes(prettyPrint), `Invalid pretty-print: ${c.file}; expected on|off`)
  for (const [key, options] of [['assist-mode', ['off','low','mid']], ['writing-guide', ['on','off']]]) {
    insist(c.settings[key] === undefined || options.includes(c.settings[key]), 'Unsupported switches.' + key + ' (expected ' + options.join('|') + ')')
  }
  if (looper) return c
  const notebook = c.settings['notebook-name']
  if (typeof notebook === 'string') {
    insist(!/^(ag\.json|rules\.md|backlog\.md|sys-invariants\.md|features|artifacts|\.tmp)$|\.owner$|\.archive\.md$/i.test(notebook),
      'Reserved notebook-name: ' + c.file)
  }
  insist(c.settings['gate-risk'] === undefined || ['off', 'high'].includes(c.settings['gate-risk']),
    'Invalid gate-risk: ' + c.file)
  const refs = c.value['protected-refs']
  if (refs !== undefined || c.settings['gate-risk'] === 'high') {
    insist(Array.isArray(refs) && (refs.length || c.settings['gate-risk'] !== 'high') &&
      new Set(refs).size === refs.length && refs.every(ref => typeof ref === 'string' &&
      /^refs\/heads\/[^ *?\[\x00-\x1f]+$/.test(ref)), 'Invalid protected-refs: ' + c.file)
  }
  for (const key of ['inline-reply', 'omit-asker', 'omit-run', 'omit-wip', 'gate-design', 'gate-tracker', 'auto-commit', 'auto-push', 'save-evidence', 'saving-mode']) {
    insist(c.settings[key] === undefined || ['on', 'off'].includes(c.settings[key]), `Invalid ${key}: ${c.file}; expected on|off`)
  }
  for (const [key, values] of [['plan-mode', ['must', 'optional', 'off']], ['plan-order', ['3ways', 'external', 'native', 'host']], ['review-order', ['external', 'native', 'host']]]) {
    insist(c.settings[key] === undefined || values.includes(c.settings[key]), `Invalid or migration-required ${key}: ${c.file}; expected ${values.join('|')}`)
  }
  insist(c.settings['use-lang'] === undefined || typeof c.settings['use-lang'] === 'string' && /^[a-z]+(?:[-_][a-z0-9]+)*$/i.test(c.settings['use-lang']), `Invalid use-lang: ${c.file}`)
  if (c.settings['notebook-name'] !== undefined) insist(typeof c.settings['notebook-name'] === 'string' && c.settings['notebook-name'].length && !/[\\/\x00-\x1f\x7f]/.test(c.settings['notebook-name']) && !['.', '..'].includes(c.settings['notebook-name']) && !c.settings['notebook-name'].endsWith('.owner'), `Unsafe notebook-name: ${c.file}`)
  insist(c.value['default-editor'] === undefined || typeof c.value['default-editor'] === 'string' && c.value['default-editor'].trim().length > 0 && !/[\x00-\x1f\x7f]/.test(c.value['default-editor']), `Invalid default-editor: ${c.file}; expected a nonempty executable name or path`)
  return c
}
module.exports = { templatePath, discover, defaultNotebookName, legacySetting }

// A displayable projection for the common host path. Worker catalogs stay local.
function hostSettings(root) {
  const { agDir, settings, value } = discover(root)
  if (settings['assist-mode'] === 'off') return {'assist-mode':'off'}
  const name = settings['notebook-name'] ?? defaultNotebookName(root)
  const today = require('./update').schedule(value.next_update_date)
  const defaults = require('../assets/.agentflow/ag.json').switches
  const fields = ['assist-mode','writing-guide','auto-commit', 'auto-push', 'omit-asker', 'omit-run', 'omit-wip',
    'inline-reply', 'save-evidence', 'gate-design', 'gate-tracker', 'gate-risk',
    'plan-mode', 'plan-order', 'review-order']
  const implementationHold = settings['gate-design'] !== 'on' ? undefined
    : settings['plan-mode'] === 'off'
      ? 'STOP before design, product or test edits. plan-mode: off conflicts with gate-design: on. Record the conflict and request an owner decision.'
      : 'STOP before product or test edits until explicit owner approval of the exact saved design.'
  return {
    ...(implementationHold && {implementationHold}),
    agDir, notebookPath: path.posix.join(agDir, name),
    markerPath: path.posix.join(agDir, '.' + name + '.owner'),
    locale: settings['use-lang'] ?? Intl.DateTimeFormat().resolvedOptions().locale,
    update: today,
    ...Object.fromEntries(fields.map(key => [key, settings[key] ?? defaults[key]]))
  }
}
module.exports.hostSettings = hostSettings

// Least-information routing before intake. No hooks, catalogs or notebook contents.
module.exports.route=function route(root){
 const s=hostSettings(root)
 if(s['assist-mode']==='off')return {mode:'off'}
 return {mode:s['assist-mode'],guide:s['writing-guide'],locale:s.locale}
}
