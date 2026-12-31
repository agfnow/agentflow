'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { spawn, execFileSync } = require('node:child_process')
const { randomUUID } = require('node:crypto')
const { createInterface } = require('node:readline')
const { process_identity, process_alive, powershell, powershell_options, write_json } = require('./platform')

// cmd-shim's standard Node template only. npm.cmd's prefix discovery and all
// custom wrapper logic remain unsupported: never silently discard their semantics.
const npm_shim = entry => `@ECHO off
GOTO start
:find_dp0
SET dp0=%~dp0
EXIT /b
:start
SETLOCAL
CALL :find_dp0

IF EXIST "%dp0%\\node.exe" (
  SET "_prog=%dp0%\\node.exe"
) ELSE (
  SET "_prog=node"
  SET PATHEXT=%PATHEXT:;.JS;=;%
)

endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%_prog%" "%dp0%\\${entry}" %*
`
function shim_entry(source) {
  const normalized = source.replace(/\r\n/g, '\n')
  const match = normalized.match(/"%_prog%"  ?"%dp0%\\([^"\r\n%]+\.(?:js|cjs|mjs))" %\*\n?$/)
  if (!match) return null
  const old = npm_shim(match[1])
  // npm cmd-shim v6 and current main, with empty shebang args. No flags,
  // variable assignments or custom batch commands are interpreted.
  const templates = [old, old.replace('"%_prog%" "', '"%_prog%"  "')]
  templates.push(templates[1].replace('  SET PATHEXT=%PATHEXT:;.JS;=;%\n', '')
    .replace('& "%_prog%"', '& set PATHEXT=%PATHEXT:;.JS;=;% & "%_prog%"'))
  if (!templates.some(template => template.replace(/\n$/, '') === normalized.replace(/\n$/, ''))) return null
  if (path.win32.isAbsolute(match[1]) || /[:<>|?*\x00-\x1f]/.test(match[1]) ||
      match[1].split(/[\\/]/).some(part => !part)) return null
  return match[1]
}
function resolve_command(command, { platform = process.platform, env = process.env,
  exists = file => { try { return fs.statSync(file).isFile() } catch { return false } },
  read = file => fs.readFileSync(file, 'utf8'), node = process.execPath, cwd = process.cwd() } = {}) {
  const [configured, ...args] = command
  const P = platform === 'win32' ? path.win32 : path
  const explicit = P.isAbsolute(configured) || /[\\/]/.test(configured)
  if (platform === 'win32' && /^[a-z]:[^\\/]/i.test(configured)) throw Error('Drive-relative Windows command refused')
  if (/\.(?:js|cjs|mjs)$/i.test(configured) && explicit)
    return [node, P.resolve(cwd, configured), ...args]
  if (platform !== 'win32') return [...command]
  const value = key => Object.entries(env).find(([name]) => name.toLowerCase() === key.toLowerCase())?.[1] || ''
  const extensions = value('PATHEXT').split(';').filter(ext => /^\.(?:exe|com|cmd|bat)$/i.test(ext))
  if (!extensions.length) extensions.push('.COM', '.EXE', '.BAT', '.CMD')
  const find = name => {
    const direct = P.isAbsolute(name) || /[\\/]/.test(name)
    if (/^[a-z]:[^\\/]/i.test(name)) throw Error('Drive-relative Windows command refused')
    const bases = direct ? [P.resolve(cwd, name)] : value('PATH').split(';').filter(P.isAbsolute).map(dir => P.join(dir, name))
    for (const base of bases) {
      const candidates = P.extname(base) || (direct && exists(base)) ? [base] : extensions.map(ext => base + ext)
      for (const file of candidates) if (exists(file)) return file
    }
    throw Error(`Windows executable not found on absolute PATH entries: ${name}`)
  }
  const file = find(configured)
  if (/\.(?:exe|com)$/i.test(file)) return [file, ...args]
  const unsupported = () => Error(`Unsupported Windows wrapper ${file}; configure a native .exe or an absolute Node entrypoint (.js executable, or ["node", "<script.js>", ...] check). npm prefix/custom wrapper logic is unsupported.`)
  if (!/\.cmd$/i.test(file)) throw unsupported()
  const entry = shim_entry(read(file))
  if (!entry) throw unsupported()
  const script = P.join(P.dirname(file), entry)
  if (!exists(script)) throw unsupported()
  const adjacent = P.join(P.dirname(file), 'node.exe')
  const interpreter = exists(adjacent) ? adjacent : node
  return [interpreter, script, ...args]
}

function safe_directory(directory) {
  if (!path.isAbsolute(directory) || directory.split(path.sep).includes('..'))
    throw Error('Absolute non-traversing artifact directory required')
  let current = path.parse(directory).root
  for (const component of directory
    .slice(current.length)
    .split(path.sep)
    .filter(Boolean)) {
    current = path.join(current, component)
    try {
      const stat = fs.lstatSync(current)
      if (stat.isSymbolicLink() || !stat.isDirectory())
        throw Error('Unsafe artifact directory component')
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
      fs.mkdirSync(current, { mode: 0o700 })
    }
  }
}

// Detached process groups retain descendants after their immediate parent exits.
// Settlement checks the group, never a reused PID or an unrelated process.
function group_alive(pid, started_at) {
  const actual = process_identity(pid)
  if (actual && started_at && actual !== started_at) return false
  if (process.platform === 'win32') return process_alive({ pid, started_at }) !== false
  try {
    process.kill(-pid, 0)
    return true
  } catch (error) {
    return error.code !== 'ESRCH'
  }
}

// Observe ancestry while parents exist, including children that detach into new groups.
// This is process tracking, not an OS containment boundary: a child that forks and
// reparents entirely between observations cannot be proved absent.
function parse_windows_snapshot(output) {
  if (typeof output !== 'string' || !output.trim()) throw Error('Empty Windows process snapshot')
  const seen = new Set()
  return output.trim().split(/\r?\n/).map(line => {
    const match = line.trim().match(/^(\d+)\s+(\d+)\s+0\s+(\d+|\?)$/)
    if (!match) throw Error('Malformed Windows process row')
    const pid = Number(match[1]), ppid = Number(match[2])
    if (!Number.isSafeInteger(pid) || !Number.isSafeInteger(ppid) || seen.has(pid)) throw Error('Invalid Windows process row')
    seen.add(pid)
    return { pid, ppid, pgid: 0, started_at: match[3] === '?' ? null : `win32:${match[3]}` }
  })
}

function observe_descendants(root_pid, tracked, root_started_at, { platform = process.platform, snapshot, identify = process_identity, alive = process_alive, root_stopped = false } = {}) {
  let rows
  try {
    if (platform === 'win32') {
      const output = snapshot === undefined ? execFileSync(powershell(), ['-NoProfile', '-NonInteractive', '-Command',
        '$ErrorActionPreference = "Stop"; Get-CimInstance Win32_Process | ForEach-Object { $ticks = if ($_.CreationDate) { $_.CreationDate.ToUniversalTime().Ticks } else { "?" }; "$($_.ProcessId) $($_.ParentProcessId) 0 $ticks" }'],
      powershell_options) : snapshot
      rows = parse_windows_snapshot(output)
    } else {
      const output = execFileSync('ps', ['-axo', 'pid=,ppid=,pgid=,lstart='], {
        encoding: 'utf8', env: { ...process.env, LC_ALL: 'C' }, stdio: ['ignore', 'pipe', 'ignore'] })
      rows = output.trim().split('\n').map(line => {
        const parts = line.trim().split(/\s+/)
        const [pid, ppid, pgid] = parts.splice(0, 3).map(Number)
        if (![pid, ppid, pgid].every(Number.isSafeInteger) || !parts.length) throw Error('Malformed process row')
        return { pid, ppid, pgid, started_at: process.platform === 'linux'
          ? null : `${process.platform}:${parts.join(' ')}` }
      })
    }
  } catch (cause) { const error = Error('Process enumeration uncertain', { cause }); error.unsettled = true; throw error }
  const live = new Map(rows.map(row => [row.pid, row]))
  const verified = new Map()
  const uncertain = () => { const error = Error('Known process identity uncertain'); error.unsettled = true; throw error }
  const identity = pid => {
    const row = live.get(pid)
    if (!row) return verified.get(pid) || null
    if (platform === 'linux' && !row.started_at) row.started_at = identify(pid)
    if (platform === 'linux' && !row.started_at) {
      try { process.kill(pid,0) } catch (e) { if (e.code === 'ESRCH') return null }
    }
    if (!row.started_at) { const error = Error('Process identity uncertain'); error.unsettled = true; throw error }
    return row.started_at
  }
  const parents = new Set()
  for (const [pid, item] of tracked) {
    if (!live.has(pid) || (!live.get(pid).started_at && platform !== 'linux')) {
      const state = alive(item)
      if (state === false) { tracked.delete(pid); continue }
      if (state !== true) uncertain()
      verified.set(pid, item.started_at)
      if (live.has(pid)) live.get(pid).started_at = item.started_at
      parents.add(pid)
    } else if (identity(pid) === item.started_at) parents.add(pid)
    else tracked.delete(pid)
  }
  if (!root_stopped && !root_started_at) uncertain()
  if (!root_stopped || (root_started_at && live.get(root_pid)?.started_at === root_started_at)) {
    if (!live.has(root_pid) || (!live.get(root_pid).started_at && platform !== 'linux')) {
      const state = alive({ pid: root_pid, started_at: root_started_at })
      if (state === 'unknown') uncertain()
      if (state === true) {
        verified.set(root_pid, root_started_at)
        if (live.has(root_pid)) live.get(root_pid).started_at = root_started_at
        parents.add(root_pid)
      }
    } else if (identity(root_pid) === root_started_at && root_started_at) parents.add(root_pid)
  }
  const discovered = []
  let changed = true
  while (changed) {
    changed = false
    for (const row of rows) {
      if (!parents.has(row.ppid) || parents.has(row.pid) || !identity(row.pid)) continue
      if (platform === 'win32' && BigInt(row.started_at.slice(6)) < BigInt(identity(row.ppid).slice(6))) continue
      const child = { pid: row.pid, started_at: row.started_at, root_pid,
        parent_pid: row.ppid, kind: 'descendant', ...(row.pgid === row.pid ? { process_group: row.pid } : {}) }
      tracked.set(row.pid, child)
      discovered.push(child)
      parents.add(row.pid)
      changed = true
    }
  }
  return discovered
}

function signal_descendants(tracked, signal, { identify = process_identity, send = process.kill } = {}) {
  for (const identity of tracked.values()) {
    if (!identity.started_at || identify(identity.pid) !== identity.started_at) continue
    try {
      send(identity.pid, signal)
    } catch {}
  }
}

async function execute({
  command,
  cwd,
  log,
  signal,
  timeout_ms,
  on_launch,
  on_descendant,
  kind = 'agent',
  stdin = '',
  interact,
  env = process.env,
  observe = observe_descendants
}) {
  if (signal?.aborted) throw Error('Aborted before launch')
  const configured_command = [...command]
  command = resolve_command(command, { env, cwd })
  const fd = interact ? null : fs.openSync(log, 'wx', 0o600)
  let child
  let timer
  let aborted = false
  let timed_out = false
  let launch_error
  let identity
  let tracking
  const descendants = new Map()
  let tracking_error
  let report_uncertainty
  const uncertainty = new Promise(resolve => { report_uncertainty = resolve })
  let root_closed = false
  // The close event belongs to our actual child handle, so a fast Windows
  // child can be proved stopped even if its CIM identity query lost the race.
  // It says nothing about descendants; final enumeration/identity checks remain.
  const root_alive = () => process.platform === 'win32' && root_closed ? false : group_alive(child.pid, identity?.started_at)
  const signal_group = signal_name => {
    if (process.platform === 'win32') {
      if (identity?.started_at && process_identity(child.pid) === identity.started_at) child.kill(signal_name)
    } else if (group_alive(child.pid, identity?.started_at)) process.kill(-child.pid, signal_name)
  }
  let pending_descendants = Promise.resolve()
  const scan = () => {
    let discovered
    try { discovered = observe(
      child.pid,
      descendants,
      identity?.started_at,
      { root_stopped: root_closed }
    ) } catch (error) { tracking_error = error; tracking_error.unsettled = true; kill(false); report_uncertainty(error); return }
    if (discovered.length) {
      let delivery
      try { delivery = Promise.resolve(on_descendant?.(discovered)) }
      catch (error) { delivery = Promise.reject(error) }
      const settled = delivery.catch(error => { launch_error = error; kill(false) })
      pending_descendants = Promise.all([pending_descendants, settled])
    }
  }
  const kill = (rescan = true) => {
    aborted = true
    if (child.pid && rescan !== false) scan()
    signal_descendants(descendants, 'SIGTERM')
    try {
      signal_group('SIGTERM')
    } catch {}
  }
  try {
    child = spawn(command[0], command.slice(1), {
      cwd,
      shell: false,
      windowsHide: true,
      detached: process.platform !== 'win32',
      stdio: interact ? ['pipe', 'pipe', 'ignore'] : ['pipe', fd, fd],
      env
    })
    child.stdin.on('error', () => {})
    const completion = new Promise((resolve) => {
      child.once('error', (error) =>
        resolve({ exit_code: null, error: error.message })
      )
      child.once('close', (code, termination_signal) => {
        root_closed = true
        resolve({ exit_code: code, termination_signal })
      })
    })
    if (child.pid) {
      identity = {
        pid: child.pid,
        started_at: process_identity(child.pid),
        process_group: child.pid,
        configured_command,
        resolved_command: command,
        kind
      }
      try {
        await on_launch?.(identity)
      } catch (error) {
        launch_error = error
        kill()
      }
    }
    if (child.pid) tracking = setInterval(scan, process.platform === 'win32' ? 1000 : 50)
    signal?.addEventListener('abort', kill, { once: true })
    if (signal?.aborted) kill()
    if (timeout_ms)
      timer = setTimeout(() => {
        timed_out = true
        kill()
      }, timeout_ms)
    const interaction = interact?.(child).catch(error => {
      launch_error ??= error
      kill()
    })
    if (!interact) child.stdin.end(stdin)
    // Escalation is independent of close: descendants can keep inherited pipes open.
    const escalation = setInterval(() => {
      if (aborted && child.pid) {
        signal_descendants(descendants, 'SIGKILL')
        try {
          signal_group('SIGKILL')
        } catch {}
      }
    }, process.platform === 'win32' ? 1000 : 250)
    let observation
    try {
      observation = await Promise.race([completion, uncertainty.then(error => { throw error })])
    } finally {
      clearInterval(escalation)
    }
    if (child.pid) scan()
    clearInterval(tracking)
    await pending_descendants
    await interaction
    signal_descendants(descendants, 'SIGKILL')
    if (
      child.pid &&
      (root_alive() ||
        [...descendants.values()].some(
          (item) => process_alive(item) !== false
        ))
    ) {
      try {
        signal_group('SIGKILL')
      } catch {}
      // A surviving or unreaped descendant is uncertainty, never a successful result.
      await new Promise((resolve) => setTimeout(resolve, 100))
      if (
        root_alive() ||
        [...descendants.values()].some(
          (item) => process_alive(item) !== false
        )
      ) {
        const error = Error('Child process group settlement uncertain')
        error.unsettled = true
        throw error
      }
    }
    if (tracking_error) { tracking_error.unsettled = true; throw tracking_error }
    if (launch_error) throw launch_error
    return { ...observation, command, root_closed, spawned: Boolean(child.pid), aborted, timed_out }
  } catch (error) {
    await pending_descendants
    error.descendants = [...descendants.values()]
    error.identity = identity
    if (error.unsettled && child?.pid && !root_closed) {
      // Unknown writers remain evidenced and claimed; do not hang the coordinator
      // waiting for an unidentifiable process or signal an unverified generation.
      child.unref()
      child.stdin.destroy()
      child.stdout?.destroy()
    }
    throw error
  } finally {
    clearInterval(tracking)
    clearTimeout(timer)
    signal?.removeEventListener('abort', kill)
    if (fd !== null) fs.closeSync(fd)
  }
}


function descendant_recorder(file, callback) {
  const identities = []
  write_json(file, identities)
  return async identity => {
    const batch = Array.isArray(identity) ? identity : [identity]
    identities.push(...batch)
    write_json(file, identities)
    await callback?.(batch)
  }
}

async function run_checks({
  cwd,
  ids,
  checks,
  evidence_dir,
  signal,
  on_launch,
  on_descendant
}) {
  safe_directory(evidence_dir)
  const results = []
  for (const id of ids) {
    const check = checks[id]
    if (
      !check ||
      !Array.isArray(check.command) ||
      !check.command.length ||
      check.command.some((arg) => typeof arg !== 'string') ||
      (check.timeout_ms !== undefined &&
        (!Number.isSafeInteger(check.timeout_ms) || check.timeout_ms < 1))
    )
      throw Error(`Invalid check: ${id}`)
    const log = path.join(evidence_dir, `check-${randomUUID()}.log`)
    const primary_file = `${log}.process.json`
    const descendants_file = `${log}.descendants.json`
    let primary = null
    const observation = await execute({
      command: check.command,
      cwd,
      log,
      signal,
      timeout_ms: check.timeout_ms,
      kind: 'check',
      on_launch: async (identity) => {
        primary = identity
        write_json(primary_file, identity)
        await on_launch?.(identity)
      },
      on_descendant: descendant_recorder(descendants_file, on_descendant)
    })
    results.push({
      id,
      passed:
        observation.exit_code === 0 &&
        !observation.error &&
        !observation.aborted &&
        !observation.timed_out,
      exit_code: observation.exit_code,
      log,
      command: check.command,
      resolved_command: observation.command,
      process: primary,
      primary_file: primary ? primary_file : null,
      descendants_file
    })
    if (signal?.aborted) break
  }
  return results
}

module.exports = { resolve_command, shim_entry, npm_shim, parse_windows_snapshot, observe_descendants, signal_descendants, execute, run_checks, descendant_recorder, safe_directory }
