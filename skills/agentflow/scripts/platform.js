'use strict'

const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { execFileSync } = require('node:child_process')

const require_value = (ok, message) => {
  if (!ok) throw new Error(message)
}
const text = (value) =>
  typeof value === 'string' && value.trim().length > 0 && !value.includes('\0')
const id_ok = (value) =>
  typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(value)
const object = (value) =>
  value && typeof value === 'object' && !Array.isArray(value)

// Check every existing component, including the root's ancestors. A lexical
// containment check alone would permit an ancestor symlink to redirect writes.
const windows_component = part => !/[<>:"|?*\x00-\x1f]/.test(part) && !/[. ]$/.test(part) &&
  !/^(?:CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³]|CONIN\$|CONOUT\$)(?:\.|$)/i.test(part)
const inspect_path = (absolute) => {
  const parsed = path.parse(absolute)
  let current = parsed.root
  for (const part of absolute
    .slice(parsed.root.length)
    .split(path.sep)
    .filter(Boolean)) {
    require_value(process.platform !== 'win32' || windows_component(part), 'Unsafe Windows path component')
    current = path.join(current, part)
    try {
      require_value(
        !fs.lstatSync(current).isSymbolicLink(),
        `Symlink path refused: ${current}`
      )
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
  }
  return absolute
}

const safe_path = (root, relative, { must_exist = false } = {}) => {
  require_value(
    typeof root === 'string' && path.isAbsolute(root),
    'Root must be absolute'
  )
  require_value(
    text(relative) && !path.isAbsolute(relative) && !relative.includes('\\'),
    'Expected relative path'
  )
  require_value(
    !relative
      .split('/')
      .some((part) => part === '..' || part === '.' || part === ''),
    'Unsafe path component'
  )
  const resolved = inspect_path(path.resolve(root, relative))
  require_value(
    resolved.startsWith(path.resolve(root) + path.sep),
    'Path escaped root'
  )
  if (must_exist) fs.lstatSync(resolved)
  return resolved
}

const checked_file = (file) => {
  inspect_path(path.resolve(file))
  const stat = fs.lstatSync(file)
  require_value(stat.isFile(), `Expected regular file: ${file}`)
  return stat
}

// Parse syntax first. JSON.parse alone silently keeps the last occurrence of a
// key. Scan complete strings so braces, colons and escapes inside values cannot
// change the current object or hide an equivalent spelling of a policy key.
function parse_json(source) {
  const value = JSON.parse(source)
  const scopes = []
  for (const [token] of source.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}]/g)) {
    if (token === '{') scopes.push(new Set())
    else if (token === '}') scopes.pop()
    else if (token.endsWith(':')) {
      const key = JSON.parse(token.slice(0, -1))
      const keys = scopes.at(-1)
      require_value(!keys.has(key), 'Duplicate JSON key')
      keys.add(key)
    }
  }
  return value
}

const read_json = (file) => {
  checked_file(file)
  const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW)
  try {
    require_value(fs.fstatSync(fd).isFile(), `Expected regular file: ${file}`)
    return parse_json(fs.readFileSync(fd, 'utf8'))
  } finally {
    fs.closeSync(fd)
  }
}

const flush_directory = (directory) => {
  if (process.platform === 'win32') return
  const fd = fs.openSync(directory, 'r')
  try {
    try {
      fs.fsyncSync(fd)
    } catch (error) {
      // Some platforms cannot fsync directories; all other I/O failures stop writes.
      if (!['EINVAL', 'ENOTSUP', 'EISDIR'].includes(error.code)) throw error
    }
  } finally {
    fs.closeSync(fd)
  }
}

const write_json = (file, value) => {
  file = path.resolve(file)
  inspect_path(file)
  if (fs.existsSync(file)) checked_file(file)
  const temporary = `${file}.tmp-${crypto.randomUUID()}`
  const fd = fs.openSync(temporary, 'wx', 0o600)
  try {
    fs.writeFileSync(fd, JSON.stringify(value, null, 2) + '\n')
    fs.fsyncSync(fd)
  } finally {
    fs.closeSync(fd)
  }
  inspect_path(file)
  if (fs.existsSync(file)) checked_file(file)
  fs.renameSync(temporary, file)
  flush_directory(path.dirname(file))
}

let linux_boot_id
const powershell = () => {
  // Never resolve a privileged process query through a task-controlled cwd/PATH.
  const root = process.env.SystemRoot || process.env.WINDIR
  require_value(root && path.win32.isAbsolute(root), 'Windows system root unavailable')
  return path.win32.join(root, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
}
const powershell_options = { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 15000, maxBuffer: 4 * 1024 * 1024, windowsHide: true }
const process_identity = (pid) => {
  if (!Number.isInteger(pid) || pid <= 0) return null
  try {
    if (process.platform === 'linux') {
      const stat = fs.readFileSync(`/proc/${pid}/stat`, 'utf8')
      linux_boot_id ??= fs.readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim()
      return `linux:${linux_boot_id}:${stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19]}`
    }
    if (process.platform === 'win32') {
      const start = execFileSync(powershell(), ['-NoProfile', '-NonInteractive', '-Command', `(Get-CimInstance Win32_Process -Filter 'ProcessId = ${pid}').CreationDate.ToUniversalTime().Ticks`], { ...powershell_options, maxBuffer: 4096 }).trim()
      return /^\d+$/.test(start) ? `win32:${start}` : null
    }
    const start = execFileSync('ps', ['-p', String(pid), '-o', 'lstart='], {
      encoding: 'utf8',
      env: { ...process.env, LC_ALL: 'C' },
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim()
    return start ? `${process.platform}:${start.replace(/\s+/g, ' ')}` : null
  } catch {
    return null
  }
}
const process_alive = (identity) => {
  if (
    !object(identity) ||
    !Number.isInteger(identity.pid) ||
    identity.pid <= 0 ||
    !text(identity.started_at)
  )
    return 'unknown'
  try {
    process.kill(identity.pid, 0)
  } catch (error) {
    return error.code === 'ESRCH' ? false : 'unknown'
  }
  const actual = process_identity(identity.pid)
  return actual ? actual === identity.started_at : 'unknown'
}

const writer_stopped = (identity) => {
  if (process_alive(identity) !== false) return false
  // A reused leader PID proves its old process group also retired; never signal it.
  if (identity.process_group && process.platform !== 'win32' && !process_identity(identity.pid)) {
    try { process.kill(-identity.process_group, 0); return false }
    catch (error) { if (error.code !== 'ESRCH') return false }
  }
  return true
}

const acquire_claim = (file, identity = {}) => {
  inspect_path(path.resolve(file))
  const started_at = process_identity(process.pid)
  require_value(started_at, 'Cannot prove coordinator process identity')
  const claim = {
    ...identity,
    token: crypto.randomUUID(),
    pid: process.pid,
    started_at
  }
  const fd = fs.openSync(file, 'wx', 0o600)
  try {
    fs.writeFileSync(fd, JSON.stringify(claim, null, 2) + '\n')
    fs.fsyncSync(fd)
  } finally {
    fs.closeSync(fd)
  }
  flush_directory(path.dirname(path.resolve(file)))
  return claim
}
const verify_claim = (file, claim) => {
  require_value(
    object(claim) && text(claim.token) && read_json(file).token === claim.token,
    'Foreign or changed claim'
  )
  return true
}
const archive_claim = (file, claim, label) => {
  verify_claim(file, claim)
  const archived = `${file}.${label}-${crypto.randomUUID()}`
  fs.renameSync(file, archived)
  flush_directory(path.dirname(path.resolve(file)))
  return archived
}
const release_claim = (file, claim) => archive_claim(file, claim, 'released')
const takeover_claim = (file, expected_token, children = []) => {
  const old = read_json(file)
  require_value(
    old.token === expected_token,
    'Foreign or changed takeover token'
  )
  require_value(
    Array.isArray(children) &&
      (old.children === undefined || Array.isArray(old.children)),
    'Child identities required as array'
  )
  const processes = [old, ...(old.children || []), ...children]
  require_value(
    processes.every(writer_stopped),
    'Takeover refused: process alive or uncertain'
  )
  archive_claim(file, old, 'taken-over')
  const {
    token,
    pid,
    started_at,
    children: previous_children,
    ...identity
  } = old
  return acquire_claim(file, identity)
}

function target_policy(configs, tip, fold) {
  const canonical = []
  for (const { file, mode, text } of configs) {
    const invalid = () => Error(`Risk gate cannot verify target policy at ${tip}: ${JSON.stringify(file)}; continue with host`)
    if (!['100644', '100755'].includes(mode)) throw invalid()
    let config
    try { config = parse_json(text) } catch { throw invalid() }
    if (!config || typeof config !== 'object' || Array.isArray(config) ||
        ('switches' in config && (!config.switches || typeof config.switches !== 'object' || Array.isArray(config.switches)))) throw invalid()
    const parent = fold(file.slice(0, Math.max(0, file.lastIndexOf('/'))))
    const { 'ag-dir': directory = '.agentflow' } = config.switches || {}
    if (typeof directory !== 'string' || !directory ||
        directory.split('/').some(part => !part || part === '.' || part === '..') || /[\\\x00-\x1f\x7f]/.test(directory)) throw invalid()
    if (parent === fold(directory)) canonical.push({ config, invalid })
    else if (parent === '' || parent === '.agentflow') throw invalid()
  }
  if (canonical.length > 1) throw Error(`Risk gate found multiple target policies at ${tip}; continue with host`)
  if (!canonical.length) return null
  const { config, invalid } = canonical[0]
  const { 'gate-risk': gate = 'off' } = config.switches || {}
  const { 'protected-refs': refs = [] } = config
  if (!['off', 'high'].includes(gate) || !Array.isArray(refs) ||
      (gate === 'high' && !refs.length) || new Set(refs).size !== refs.length ||
      refs.some(name => typeof name !== 'string' || !name.startsWith('refs/heads/'))) throw invalid()
  return { gate, refs, invalid }
}

// Use the destination's old commit, independent of the checkout, index or candidate.
function require_host_for_protected_ref(git, repo, tip, ref) {
  if (!/^[a-f0-9]{40,64}$/.test(tip)) throw Error('Risk gate requires an exact target policy revision')
  const read = args => git(repo, ['--no-replace-objects', ...args])
  const fold = ['darwin', 'win32'].includes(process.platform) ? name => name.toLowerCase() : name => name
  const configs = []
  for (const row of read(['ls-tree', '-rtz', tip]).split('\0').filter(Boolean)) {
    const tab = row.indexOf('\t')
    const file = row.slice(tab + 1)
    const [mode, , blob] = row.slice(0, tab).split(' ')
    if (fold(file) === '.agentflow' && mode !== '040000')
      throw Error(`Risk gate cannot verify the target configuration directory at ${tip}; continue with host`)
    const parts = fold(file).split('/')
    if (parts.at(-1) !== 'ag.json' || parts.some(part => ['node_modules', '.aglite-records'].includes(part))) continue
    configs.push({ file, mode, text: ['100644', '100755'].includes(mode) ? read(['cat-file', 'blob', blob]) : null })
  }
  const policy = target_policy(configs, tip, fold)
  if (!policy) return
  for (const name of policy.refs) {
    try { read(['check-ref-format', name]) } catch { throw policy.invalid() }
  }
  if (policy.gate === 'high' && policy.refs.includes(ref))
    throw Error(`Risk gate requires host continuation for ${ref} at ${tip}`)
}

module.exports = { windows_component, powershell, powershell_options, write_json, read_json, parse_json, safe_path, checked_file, inspect_path, require_host_for_protected_ref,
  acquire_claim, verify_claim, release_claim, process_identity, process_alive, writer_stopped, takeover_claim }
