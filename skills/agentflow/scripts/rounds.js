'use strict'
// Retain original byte content and JS string offsets. Only fence detection
// interprets the "+ " prefix on blank-line groups in a captured message.
function* visibleLines(text, report = false) {
  const items = []
  let number = 0, fence = null, offset = 0, startOfGroup = true, captured = false
  for (const raw of text.split('\n')) {
    const line = raw.replace(/\r$/, ''), start = offset
    number++
    offset += raw.length + 1
    if (!fence && startOfGroup) captured = line.startsWith('+ ')
    const content = report ? line.replace(/^[ \t]+/, pad => pad.replace(/\t/g, '    '))
      : captured && startOfGroup && line.startsWith('+ ') ? line.slice(2) : line
    startOfGroup = line === ''
    // A list item's fence ends at its closing delimiter or at the end of the item.
    if (fence?.indent && line.trim() && !content.startsWith(fence.indent)) fence = null
    if (fence) {
      const close = content.slice(fence.indent.length).match(/^ {0,3}(`+|~+)\s*$/)
      if (close && close[1][0] === fence.char && close[1].length >= fence.length) fence = null
      continue
    }
    yield {line, number, start, end: start + raw.length}
    // Continuation lines inherit the deepest enclosing list item's indentation.
    if (report && content.trim()) {
      while (items.length && !content.startsWith(items.at(-1))) items.pop()
      let marker
      while ((marker = content.slice(items.at(-1)?.length ?? 0).match(/^ {0,3}(?:[-+*]|\d{1,9}[.)])(?: {1,4}(?! )| |\t)/))) {
        items.push((items.at(-1) || '') + ' '.repeat(marker[0].length))
      }
    }
    const indent = items.at(-1) || ''
    const code = content.slice(indent.length).match(/^ {0,3}(`{3,}|~{3,})(.*)$/)
    if (code && (code[1][0] !== '`' || !code[2].includes('`'))) {
      fence = { indent, char: code[1][0], length: code[1].length }
    }
  }
  if (fence) throw Error('Notebook unsettled: unclosed code fence. Preserve the source and reconcile before claiming.')
}
function roundHeadings(text) {
  const result = []
  for (const {line, start, end} of visibleLines(text)) {
    const m = line.match(/^# → ([^/\n]+) \/ (A-\d+)(?: \([^\n]*\))?$/)
    if (m) result.push({ label: m[1].trim(), ask: m[2], id: m[2], index: start, end })
  }
  return result
}
// Pure readback for the host. Return no notebook bytes, even on failure.
function verifyRound(source, id, capture, reports) {
  if (!/^A-\d{3,}$/.test(id) || typeof source !== 'string') throw Error('Invalid round identity')
  const headings = roundHeadings(source)
  const [ask, reply, next] = headings.slice(-3)
  const expected = 'A-' + String(BigInt(id.slice(2)) + 1n).padStart(3, '0')
  if (ask?.ask !== id || reply?.ask !== id || next?.ask !== expected ||
      headings.filter(h => h.ask === id).length !== 2 ||
      headings.filter(h => h.ask === expected).length !== 1 ||
      source.slice(next.end).trim()) throw Error('Missing, occupied or duplicate round boundary')
  const known = /^(?:Ask|提問)$/
  const replyLabel = /^(?:Reply|回覆)$/
  if (known.test(reply.label) || replyLabel.test(ask.label) ||
      (known.test(ask.label) && (!replyLabel.test(reply.label) || !known.test(next.label))) ||
      next.label === reply.label || ask.label === reply.label)
    throw Error('Unexpected Ask/Reply labels')
  const input = source.slice(ask.end, reply.index).replaceAll('\r\n', '\n')
  if (capture !== undefined) {
    const expectedCapture = capture.replaceAll('\r\n', '\n') + '\n'
    const lines = input + '\n'
    let found = false
    for (const {line, start} of visibleLines(input)) {
      if (line.startsWith('+ ') && lines.startsWith(expectedCapture, start)) {
        found = true
        break
      }
    }
    if (!capture.startsWith('+ ') || !found) throw Error('Missing original captured input')
  }
  const body = Array.from(visibleLines(source.slice(reply.end, next.index)), row => row.line).join('\n')
  const stamp = body.match(/^\n\n\* _\d{4}-\d\d-\d\d \d\d:\d\d:\d\d [+-]\d{4}_\n\n/)
  const questions = replyLabel.test(reply.label)
    ? /\n## (?:Questions|問題)(?:[ （][^\n]*)?\n\n\S[\s\S]*\n\n---\n\n$/
    : /\n## [^\n]+\n\n\S[\s\S]*\n\n---\n\n$/
  const end = body.search(questions)
  if (!stamp || end < 0 || !body.slice(stamp[0].length,end).trim() || /^## \[(?:RUN|WIP)-/m.test(body))
    throw Error('Invalid timestamp, Questions, progress or separator')
  if (reports !== undefined) {
    const actual = reportPaths(source.slice(0, headings[0].index), id)
    if (reportLine(id, [...actual]) !== reportLine(id, reports)) throw Error('Report index mismatch')
  }
  return true
}
module.exports = { roundHeadings, verifyRound }

const isNote = line => /^\+[^\s:：]+[:：]/u.test(line.trimStart())

function reportLine(ask, reports) {
  if (!/^A-\d{3,}$/.test(ask) || !Array.isArray(reports) ||
      reports.some(path => typeof path !== 'string' || !/\.md$/i.test(path)))
    throw Error('Invalid report index')
  const paths = [...new Set(reports)]
  return paths.length ? 'AGF-Reports: ' + JSON.stringify({ask, paths}) : ''
}
module.exports.reportLine = reportLine

function reportPaths(status, ask) {
  const rows = Array.from(visibleLines(status), row => row.line)
    .filter(line => /^\s*AGF-Reports\b/i.test(line))
  if (!rows.length) return []
  const invalid = () => Error('Reconcile report index before intake')
  if (!ask || rows.length !== 1 || !rows[0].startsWith('AGF-Reports: ')) throw invalid()
  let index
  try { index = require('./platform').parse_json(rows[0].slice('AGF-Reports: '.length)) }
  catch { throw invalid() }
  if (index?.ask !== ask || !reportLine(ask, index.paths)) throw invalid()
  return new Set(index.paths)
}

// A clear scan is necessary, never sufficient, for an idle host.
function inspectIntake(read, linked = [], readReport) {
  const text = read(), headings = roundHeadings(text), tail = headings.at(-1)
  if (!tail || !/^A-\d{3,}$/.test(tail.ask) || /^(Reply|回覆)$/.test(tail.label))
    throw Error('Recover notebook before intake')
  const notes = [], occupied = !!text.slice(tail.end).trim()
  const paths = reportPaths(text.slice(0, headings[0].index), headings.at(-2)?.ask)
  if (headings.length === 1) {
    if (tail.ask !== 'A-001' || linked.length) throw Error('Missing intake history')
  } else {
    const [ask, reply] = headings.slice(-3)
    // Validate the delivered portion even if the new Ask already has input.
    if (!ask || !reply) throw Error('Incomplete intake history')
    verifyRound(text.slice(0, tail.end), reply.ask)
    const input = text.slice(ask.end, reply.index)
    const sources = new Set([reply.ask, ...linked])
    const captures = new Map()
    for (const {line} of visibleLines(input)) {
      const m = line.match(/^\+ \[.*?\]\(#-[^)]+?--(a-\d+)(?:-[^)]*)?\)\s+(\+[^\s:：]+[:：].*)$/i)
      if (!m) continue
      const id = m[1].toUpperCase(), key = id + '/' + m[2]
      sources.add(id)
      captures.set(key, (captures.get(key) || 0) + 1)
    }
    for (const id of sources) {
      const index = headings.findLastIndex(h => h.ask === id)
      const start = headings[index], end = headings[index + 1]
      if (index < 1 || !end || headings[index - 1].ask !== id)
        throw Error('Check linked source manually')
      const base = text.slice(0, start.end).split('\n').length
      const body = text.slice(start.end, end.index)
      const rows = Array.from(visibleLines(body))
      // Allocate captures to marked occurrences first, regardless of order.
      for (const row of rows) {
        const marked = row.line.match(/^\s*✅\s*(\+.*)$/u)
        if (!marked) continue
        const key = id + '/' + marked[1]
        if (captures.get(key)) captures.set(key, captures.get(key) - 1)
      }
      for (const row of rows) {
        const candidate = row.line.trimStart()
        if (!isNote(candidate)) continue
        const key = id + '/' + candidate
        if (id !== reply.ask && captures.get(key)) {
          captures.set(key, captures.get(key) - 1)
          continue
        }
        notes.push({ask:id, line:base + row.number - 1, text:row.line})
      }
    }
    const snapshots = new Map()
    for (const path of paths) {
      if (!readReport) throw Error('Report reader required')
      const report = readReport(path)
      snapshots.set(path, report)
      for (const {number,line} of visibleLines(report, true)) {
        if (isNote(line)) notes.push({ask:reply.ask, path, line:number, text:line})
      }
    }
    for (const [path, report] of snapshots) {
      if (readReport(path) !== report) throw Error('Report changed during intake')
    }
  }
  if (read() !== text) throw Error('Notebook changed during intake')
  return {clear: !occupied && !notes.length, notes}
}
module.exports.inspectIntake = inspectIntake

// Also used by the owning host to recheck the exact sources before acting.
function reportReader(root, settings) {
  const fs = require('node:fs'), path = require('node:path')
  const {safe_path, checked_file} = require('./platform')
  root = path.resolve(root)
  const reserved = [settings.notebookPath, settings.notebookPath.replace(/\.md$/i, '.archive.md')]
  return relative => {
    if (!/\.md$/i.test(relative) || /[:\x00-\x1f]/.test(relative) ||
        /(^|\/)(\.git|JXNOTE\.md)(\/|$)/i.test(relative) ||
        reserved.some(name => name.toLowerCase() === relative.toLowerCase()))
      throw Error('Invalid report path')
    const file = safe_path(root, relative)
    for (let dir = path.dirname(file); dir !== root; dir = path.dirname(dir)) {
      if (fs.lstatSync(path.join(dir,'.git'), {throwIfNoEntry:false}))
        throw Error('Report crosses repository boundary')
    }
    const stat = checked_file(file)
    const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK)
    try {
      const opened = fs.fstatSync(fd)
      if (!opened.isFile() || opened.nlink !== 1 || opened.dev !== stat.dev || opened.ino !== stat.ino)
        throw Error('Unsafe or changed report')
      return new TextDecoder('utf-8', {fatal:true}).decode(fs.readFileSync(fd))
    } finally { fs.closeSync(fd) }
  }
}
module.exports.reportReader = reportReader

// For the unclaimed idle decision only. Never print notebook content.
module.exports.startupIntake = function startupIntake(root, linked = [], project = false, brief = false) {
  const fs = require('node:fs')
  const {safe_path, checked_file} = require('./platform')
  const {hostSettings} = require('./config')
  const settings = hostSettings(root)
  if (settings['assist-mode']==='off') throw Error('Agentflow disabled')
  let snapshot
  const scan = inspectIntake(() => {
    const current = hostSettings(root)
    if (current.notebookPath !== settings.notebookPath || current.markerPath !== settings.markerPath)
      throw Error('Routing changed during intake')
    if (fs.lstatSync(safe_path(root, current.markerPath), {throwIfNoEntry:false}))
      throw Error('Check notebook ownership before intake')
    const file = safe_path(root, current.notebookPath)
    checked_file(file)
    snapshot = new TextDecoder('utf-8', {fatal:true}).decode(fs.readFileSync(file))
    return snapshot
  }, linked, reportReader(root, settings))
  if (!project) return scan

  // Project the checked snapshot only. Never echo user-controlled lines.
  const headings = roundHeadings(snapshot), last = headings.at(-1)
  if (!/^(Ask|提問)$/.test(last.label)) throw Error('Unknown Ask')
  const status = snapshot.slice(0, headings[0].index)
  const reply = snapshot.slice(headings.at(-2)?.end ?? last.index, last.index)
  const none = /\n## (?:Questions|問題)[^\n]*\r?\n\r?\n- (?:None\.|無。)\r?\n\r?\n---\s*$/.test(reply)
  const waiting = [/^(?:Current|目前工作): (.+)$/gm, /^(?:Next|下一步): (.+)$/gm].every(pattern => {
    const rows = [...status.matchAll(pattern)]
    return rows.length === 1 && /^(?:A-\d+ )?(?:awaiting (?:the next )?request|wait|done|complete|等待(?:下一個)?請求|已完成)[.。]?$/i.test(rows[0][1])
  })
  const flags = {ask:last.ask, clear:scan.clear, questions:!none, waiting}
  if (!brief) return flags
  if (JSON.stringify(hostSettings(root)) !== JSON.stringify(settings)) throw Error('Settings changed')
  // A hint only. Do not infer consent, or report an ID from arbitrary prose.
  const previous = headings.at(-2)?.ask
  const question = reply.match(/\n## (?:Questions \(batched — each with a suggested default\)|問題（批次列出；每題附建議預設值）)\r?\n\r?\n- (Q-\d{3,}-1) [^\r\n]+\r?\n\r?\n  (?:Suggested default: |建議預設值：)[^\r\n]+\r?\n\r?\n  - ans:[ \t]*\r?\n\r?\n---\s*$/)
  if (scan.clear && !none && question && previous && question[1] === 'Q-' + previous.slice(2) + '-1' &&
      (reply.match(/^- Q-/gm) || []).length === 1 && !/^AGF-Reports:/m.test(status)) {
    flags.unanswered = question[1]
  }
  // Only the validated host projection. Do not expose raw configuration or notes.
  const ticket = require('node:crypto').createHash('sha256').update(JSON.stringify([settings,snapshot])).digest('hex')
  return {...flags, settings, ticket}
}
