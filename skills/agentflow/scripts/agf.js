#!/usr/bin/env node
'use strict'
const path = require('node:path')
async function main(args, io = {}) {
  const stdout = io.stdout || process.stdout, stderr = io.stderr || process.stderr
  const write = (stream, value) => { try { stream.write(value) } catch {} }
  if (args[0] === 'migrate') {
    if (args.length>2 || (args.length===2 && !['--check','--apply'].includes(args[1]))) {
      write(stderr,'Usage: agf migrate [--check|--apply]\n');return 1
    }
    try {
      const root=require('node:fs').realpathSync(io.cwd || process.cwd())
      write(stdout,JSON.stringify(require('./migrate').migrate(root,args[1]==='--apply'))+'\n')
      return 0
    } catch(e) {
      write(stderr,JSON.stringify({blocked:true,reason:e.migrationReason||'Check source, schema, permissions and old in-repo skill templates per references/migration.md. Do not re-init.'})+'\n')
      return 1
    }
  }
  if (args[0] === 'record') {
    try {
      if (args.length !== 2 || !['begin','seal'].includes(args[1])) throw Error()
      const fs = require('node:fs')
      const root = fs.realpathSync(io.cwd || process.cwd())
      const input = new TextDecoder('utf-8', {fatal:true}).decode(fs.readFileSync(0))
      const result = require('./notebook').record(root,args[1],JSON.parse(input))
      write(stdout, JSON.stringify(result) + '\n')
      return 0
    } catch {
      write(stdout, '{"blocked":true}\n')
      return 1
    }
  }
  if (args[0] === 'intake') {
    try {
      const brief = args.length === 2 && args[1] === '--brief'
      if (!brief && args.length !== 1) throw Error()
      const root = require('node:fs').realpathSync(io.cwd || process.cwd())
      const flags = require('./rounds').startupIntake(root, [], true, brief)
      write(stdout, JSON.stringify(flags) + '\n')
      return 0
    } catch {
      write(stdout, '{"blocked":true}\n')
      return 1
    }
  }
  if (args[0] === 'verify') {
    // Deliberately return a fixed result even on I/O, configuration or Git errors.
    try {
      const [,id,revision,...flags]=args
      if (!/^A-\d{3,}$/.test(id) || !/^[0-9a-f]{64}$/.test(revision) ||
          new Set(flags).size!==flags.length || flags.some(f=>!['--head','--released'].includes(f))) throw Error()
      const root=require('node:fs').realpathSync(io.cwd || process.cwd())
      require('./notebook').verifySaved(root,id,revision,flags.includes('--head'),flags.includes('--released'))
      write(stdout,'{"verified":true}\n')
      return 0
    } catch {
      write(stdout,'{"verified":false}\n')
      return 1
    }
  }
  if (args[0] === 'route' && args.length === 1) {
    try { write(stdout,JSON.stringify(require('./config').route(require('node:fs').realpathSync(io.cwd || process.cwd())))+'\n'); return 0 }
    catch(e){write(stderr,e.message+'\n'); return 1}
  }
  if (args[0] === 'init') {
    try {
      if (!(args.length === 1 || args.length === 3 && args[1] === '--lang' && args[2] && !args[2].startsWith('-'))) throw Error('Usage: agf init [--lang <locale>]')
      const result = require('./init').initialize({ cwd: io.cwd || process.cwd(), lang: args[2], invocation: ['agf', ...args] })
      write(stdout, `${result.message}\n`); return 0
    } catch (error) { write(stderr, `${error.message}\n`); return 1 }
  }
  const featureVerbs = { 'new-feature': 'create', newft: 'create', 'merge-feature': 'merge', mergeft: 'merge', 'drop-feature': 'drop', dropft: 'drop' }
  if (args[0] === 'shell') {
    try {
      if (args.length !== 2) throw Error('Usage: agf shell <zsh|bash|powershell>')
      write(stdout, require('./feature-shell').binding(args[1])); return 0
    } catch (error) { write(stderr, `${error.message}\n`); return 1 }
  }
  if (Object.hasOwn(featureVerbs, args[0])) {
    const action = featureVerbs[args[0]], options = { cwd: io.cwd || process.cwd(), stdout, stderr, checks: [], include: [], invocation: ['agf', ...args] }
    let name
    try {
      if (Number(process.versions.node.split('.')[0]) < 20) throw Error('Feature commands require Node.js 20 or later')
      const seen = new Set()
      for (let n = 1; n < args.length; n++) {
        const arg = args[n]
        if (arg === '--include' && action === 'merge') {
          const file = args[++n]
          if (!file || file.startsWith('-') || file.includes('\0') || path.isAbsolute(file) || file.split(/[\\/]/).some(part => part === '..' || part === '.' || !part))
            throw Error('--include requires a safe checkout-relative path')
          if (options.include.includes(file)) throw Error(`Duplicate included path: ${file}`)
          options.include.push(file); continue
        }
        if (arg === '--check' && action === 'merge') {
          const command = JSON.parse(args[++n])
          if (!Array.isArray(command) || !command.length || command.some(value => typeof value !== 'string' || value.includes('\0')) || !command[0])
            throw Error('--check requires a nonempty JSON argv array')
          options.checks.push(command); continue
        }
        if ((arg === '--open' && action === 'create') || (['--cleanup','--publish-records'].includes(arg) && action === 'merge') || (arg === '--abandon' && action === 'drop')) {
          if (seen.has(arg)) throw Error(`Duplicate option: ${arg}`)
          seen.add(arg); options[arg.slice(2)] = true; continue
        }
        if (!arg || arg.startsWith('-') || name !== undefined) throw Error(`Unexpected feature argument: ${arg}`)
        name = arg
      }
      if ((action === 'create' && !name) || (name !== undefined && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)))
        throw Error('Feature name must match [a-z0-9]+(-[a-z0-9]+)*')
      const shell = require('./feature-shell'), cdFile = io.cdFile === undefined ? process.env.AGF_CD_FILE : io.cdFile
      shell.channel(cdFile)
      const fn = io.feature?.[action] || (action === 'merge' ? require('./feature-merge').merge : require('./feature')[action])
      const controller = new AbortController(), cancel = () => controller.abort()
      options.signal = controller.signal
      process.on('SIGINT', cancel); process.on('SIGTERM', cancel)
      io.signal?.addEventListener('abort', cancel, { once: true })
      if (io.signal?.aborted) cancel()
      let result
      try {
        if (controller.signal.aborted) throw Error('Feature operation interrupted before execution')
        result = await fn(name, options)
        if (controller.signal.aborted) throw Error('Feature operation interrupted; inspect its reported state before continuing')
      } finally {
        process.removeListener('SIGINT', cancel); process.removeListener('SIGTERM', cancel)
        io.signal?.removeEventListener('abort', cancel)
      }
      const shellHint = cdFile && (io.cdHint ?? process.env.AGF_CD_HINT) === '1'
      if (result?.message) write(stdout, result.message.replace(/\n?$/, '\n'))
      if (result?.destination && cdFile) shell.destination(cdFile, result.destination, shellHint ? result.hint : undefined)
      if (result?.destination && !(shellHint && result.hint)) {
        if (result.continuation) write(stdout, `\n${result.continuation}\n\n${result.directHint}\n`)
        else if (!cdFile) write(stdout, process.platform === 'win32'
          ? `\nSet-Location -LiteralPath ${shell.psQuote(result.destination)}\n`
          : `\ncd -- ${shell.quote(result.destination)}\n`)
      }
      return 0
    } catch (error) { write(stderr, `${error.message}\n`); return 1 }
  }
  write(stderr, 'Usage: agf init [--lang <locale>] | migrate [--check|--apply] | shell <zsh|bash|powershell> | new-feature <name> [--open] | merge-feature [name] [--cleanup] [--publish-records] [--include <path>] [--check <JSON argv>] | drop-feature [name] [--abandon]\n')
  return 1
}

if (require.main === module) {
  // A closed output pipe must not crash a running operation.
  for (const stream of [process.stdout, process.stderr]) stream.on('error', () => {})
  main(process.argv.slice(2)).then(code => { process.exitCode = code })
    .catch(error => { console.error(error.message); process.exitCode = 1 })
}
module.exports = { main }
