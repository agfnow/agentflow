'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { TextDecoder } = require('node:util');

// Fixed Unicode 17 classes from the Python baseline keep paragraph boundaries
// identical on Node releases with different Unicode tables.
const unicode = require('./format_report.unicode.json');
const whitespace = unicode.whitespace.join('');
const alphanumeric = unicode.alphanumeric.join('');
const decimal = unicode.decimal.join('');
const SPACE = `[${whitespace}]`;
const NONSPACE = `[^${whitespace}]`;
const WORD = `[${alphanumeric}_]`;
const ALNUM = new RegExp(`^[${alphanumeric}]`, 'u');
const DIGIT = `[${decimal}]`;
const DECIMAL = new RegExp(DIGIT, 'u');
const ITEM = String.raw`(?:[-+*]|${DIGIT}{1,9}[.)])`;
const CONTAINER = String.raw`[ \t]*(?:>[ \t]*|${ITEM}[ \t]+)*`;
const pattern = (source, flags = 'u') => new RegExp(source, flags);
const full = (source) => pattern(`^(?:${source})(?![\\s\\S])`);
const start = (source, flags) => pattern(`^(?:${source})`, flags);
const DOT = '[^\\n]';
const END = '(?![\\s\\S])';
const BACKTICK = '`';
const FENCE = full(`(${CONTAINER})(${BACKTICK}{3,}|~{3,})(${DOT}*)`);
const MATH_BLOCK = full(String.raw`(${CONTAINER})(\$\$)[ \t]*`);
const LIST_PREFIX = pattern(String.raw`${ITEM}(?=[ \t])`, 'gu');
const RAW_HTML_START = start(CONTAINER + '<');
const SPECIAL_BLOCK = start(String.raw` {4}|\t|#{1,6}(?:${SPACE}|${END})|>|<|\||\[${DOT}*?\]:|:{3,}|\$\$|(?:[-*_]${SPACE}*){3,}${END}|[=-]+${SPACE}*${END}`);
const THEMATIC_BREAK = full(String.raw`([*_-])(?:[ \t]*\1){2,}[ \t]*`);
const LIST_ITEM = full(String.raw`([ \t]*)(${ITEM} {1,4})(${NONSPACE}${DOT}*)`);
const LIST_START = start(String.raw`${ITEM}(?:${SPACE}|${END})`);
const ORDERED_MARKER = full(String.raw`(${DIGIT}{1,9})([.)]) +`);
const EMPTY_ITEM = full(String.raw`${ITEM}[ \t]*`);
const SETEXT = full('[=-]+[ \\t]*');
const CHINESE_END = '[。；]+[」』）】〉》”’]*(?![。；」』）】〉》”’])';
const ENGLISH_END = String.raw`(?<!\.|${SPACE})\.["'”’)]*(?=${SPACE}|${END})`;
const SENTENCE_END = pattern(`(?:${CHINESE_END}|${ENGLISH_END})${END}`);
const TITLES = 'mr|mrs|ms|dr|prof|sr|jr|st|vs|etc|no|fig|vol|pp|dept|approx|inc|ltd';
const pythonIgnoreCase = (source) => source.replace(/[a-zſKıİ]/giu, (matched) => {
  const letter = matched === 'İ' ? 'i' : matched.toLowerCase();
  if ('iı'.includes(letter)) return '[iIıİ]';
  if ('sſ'.includes(letter)) return '[sSſ]';
  if ('kK'.includes(letter)) return '[kKK]';
  return `[${letter}${letter.toUpperCase()}]`;
});
const HTML_START = start(CONTAINER + String.raw`<(?:!--|(${pythonIgnoreCase('script|pre|style|textarea')})(?!${WORD}))`);
const ABBREVIATION = String.raw`(?<!${WORD}|\.)(?:[A-Z]\.|(?:[A-Za-z]\.){2,}|(?:${pythonIgnoreCase(TITLES)})\.)(?=${SPACE}|${END})`;
const TERMINAL_ABBREVIATION = pattern(ABBREVIATION + END);
const QUOTE = String.raw`“[^”]*”|「[^」]*」|『[^』]*』|(?<!${WORD})"(?:\\${DOT}|[^"\\])*"|‘(?:[^’]|’(?=${WORD}))*’(?!${WORD})|(?<!${WORD})'(?:\\${DOT}|[^'\\]|'(?=${WORD}))*'(?!${WORD})`;
const WRAPPED_MARKUP = /[\\`*_~\[\]<>|$"'“”‘’「」『』]/u;
const LINK = String.raw`!?\[(?:\\${DOT}|[^\[\]\\]|\[[^\[\]]*\])*\](?:\((?:\\${DOT}|[^()\\]|\([^()]*\))*\)|\[[^\[\]]*\])`;
const LINK_SEPARATOR = full(String.raw`[ \t]+(?:·[ \t]+)?`);
const LINK_MATCH = pattern(LINK, 'gu');
const INLINE = pattern(
  String.raw`(?<link>${LINK})|(?<code>(?<!${BACKTICK})(?<ticks>${BACKTICK}+)(?!${BACKTICK})${DOT}+?(?<!${BACKTICK})\k<ticks>(?!${BACKTICK}))` +
  String.raw`|(?<emphasis>(?<marker>\*{1,3}|_{1,3}|~~)(?!${SPACE}|[*_~])${DOT}+?\k<marker>(?![*_~]))` +
  String.raw`|(?<literal>\\${DOT}|(?:${pythonIgnoreCase('https?')}://|${pythonIgnoreCase('mailto')}:|${pythonIgnoreCase('www')}\.)${NONSPACE}+|&(?:#${DIGIT}+|#x[${decimal}a-fA-F]+|[a-zA-Z]+);)` +
  String.raw`|(?<abbreviation>${ABBREVIATION})|(?<quote>${QUOTE})|(?<uncertain>[${BACKTICK}*_~\[\]<>|$])|(?<end>${CHINESE_END}|${ENGLISH_END})`,
  'gu',
);
const WHITESPACE_EDGES = pattern(`^${SPACE}+|${SPACE}+${END}`, 'gu');
const SPACE_AT_START = start(SPACE);
const strip = (line) => line.replace(WHITESPACE_EDGES, '');
const leftStrip = (line) => line.replace(/^[ \t]+/, '');
const length = (value) => Array.from(value).length;

function indentation(line) {
  let width = 0;
  for (const character of line.match(/^[ \t]*/)[0]) {
    width += character === '\t' ? 4 - width % 4 : 1;
  }
  return width;
}

function blockEnd(prefix, marker, parentIndent) {
  const normalized = prefix.replace(LIST_PREFIX, (token) => ' '.repeat(length(token)));
  const quoteEnd = normalized.lastIndexOf('>') + 1;
  const quotePrefix = normalized.slice(0, quoteEnd).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const margin = prefix.slice(prefix.lastIndexOf('>') + 1);
  const nested = margin.search(LIST_PREFIX) >= 0;
  const baseIndent = nested ? indentation(normalized.slice(quoteEnd)) : quoteEnd ? 0 : parentIndent;
  const allowance = !nested && quoteEnd ? 4 : 3;
  const delimiter = marker === '$$' ? '\\$\\$' : `${marker[0]}{${marker.length},}`;
  return full(quotePrefix + ' '.repeat(baseIndent) + ` {0,${allowance}}${delimiter}[ \\t]*`);
}

function interruptsParagraph(item, first, parentIndent) {
  const width = indentation(item[1]);
  if (width >= parentIndent + 4) return false;
  const ordered = ORDERED_MARKER.exec(item[2]);
  // Unicode decimal digits are laid out in consecutive groups of ten.
  if (!ordered || isOne(ordered[1])) return true;
  const previous = LIST_ITEM.exec(first);
  return Boolean(previous && width < indentation(previous[1]) + length(previous[2])) ||
    width < parentIndent;
}

function isOne(digits) {
  const digit = (codePoint) => {
    let first = codePoint;
    while (DECIMAL.test(String.fromCodePoint(first - 1))) first--;
    return (codePoint - first) % 10;
  };
  const values = Array.from(digits, (value) => digit(value.codePointAt(0)));
  return values.pop() === 1 && values.every((value) => value === 0);
}

// Consume gaps separately so large link groups do not exhaust the regex stack.
function standaloneLinks(part) {
  const links = [];
  let offset = 0;
  let onlyWhitespace = true;
  let textGroup = true;
  for (const { 0: link, index } of part.matchAll(LINK_MATCH)) {
    const gap = part.slice(offset, index);
    onlyWhitespace &&= !strip(gap);
    textGroup &&= (links.length ? LINK_SEPARATOR.test(gap) : !gap) &&
      !link.startsWith('!') && !link.startsWith('[![');
    if (!onlyWhitespace && !textGroup) return null;
    links.push(link);
    offset = index + link.length;
  }
  const tail = part.slice(offset);
  if (!links.length || !(onlyWhitespace && !strip(tail) || textGroup && links.length > 1 && !tail)) {
    return null;
  }
  return links;
}

function formatParagraph(lines, parentIndent) {
  const [first, ...followingLines] = lines;
  const stripped = leftStrip(first);
  if (THEMATIC_BREAK.test(stripped) || EMPTY_ITEM.test(stripped)) return lines;

  const item = LIST_ITEM.exec(first);
  const body = item ? item[3] : stripped;
  const prefix = item ? item[1] + item[2] : first.slice(0, first.length - body.length);
  const indent = item ? ' '.repeat(indentation(item[1]) + length(item[2])) : prefix;
  if (indentation(first) >= parentIndent + 4 || SPECIAL_BLOCK.test(body) ||
      lines.some((line) => line.endsWith('  ') || line.endsWith('\\'))) return lines;

  const continuation = [];
  for (const line of followingLines) {
    const rest = leftStrip(line);
    const width = indentation(line);
    if ((item && width < indent.length) ||
        width >= (item ? indent.length : parentIndent) + 4 ||
        SPECIAL_BLOCK.test(rest) || LIST_ITEM.test(rest)) return lines;
    continuation.push(strip(rest));
  }

  const prose = [body, ...continuation].join(' ');
  if (continuation.length && WRAPPED_MARKUP.test(prose)) return lines;
  const parts = [];
  let offset = 0;
  for (const token of prose.matchAll(INLINE)) {
    const { uncertain, end, emphasis, quote, marker } = token.groups;
    if (uncertain) return lines;
    const endOffset = token.index + token[0].length;
    let endsSentence = Boolean(end);
    if (emphasis || quote) {
      const inner = token[0].slice(0, -(marker?.length ?? 1));
      const ending = SENTENCE_END.exec(inner);
      const following = prose.slice(endOffset);
      if (ending?.[0].startsWith('.')) {
        endsSentence = (!following || SPACE_AT_START.test(following)) && !TERMINAL_ABBREVIATION.test(inner);
      } else if (ending) {
        endsSentence = !ALNUM.test(following);
      }
    }
    if (endsSentence) {
      parts.push(strip(prose.slice(offset, endOffset)));
      offset = endOffset;
    }
  }
  parts.push(strip(prose.slice(offset)));

  const paragraphs = [];
  for (const part of parts.filter(Boolean)) {
    const links = standaloneLinks(part);
    if (links) {
      for (const link of links) paragraphs.push(link);
    } else {
      paragraphs.push(part);
    }
  }
  const [lead, ...additional] = paragraphs;
  // A split must not turn prose into block markup.
  if (!additional.length || additional.some((part) =>
    SPECIAL_BLOCK.test(part) || LIST_START.test(part) || FENCE.test(part))) return lines;
  return [prefix + lead, ...additional.flatMap((part) => ['', indent + part])];
}

function formatReport(source) {
  const bom = source.match(/^\uFEFF*/u)[0];
  const body = source.slice(bom.length);
  const withoutCrLf = body.replaceAll('\r\n', '');
  if (withoutCrLf.includes('\r') || (body.includes('\r\n') && withoutCrLf.includes('\n'))) return source;
  const newline = body.includes('\r\n') ? '\r\n' : '\n';
  const lines = body.split(newline);
  const result = [];
  const paragraph = [];
  const listIndents = [];
  let protectedEnd;
  let htmlEnd;
  let rawHtml = false;
  const frontMatterEnd = (line) => line === '---' || line === '...';
  let frontMatter = lines[0] === '---' && lines.slice(1).some(frontMatterEnd);
  let paragraphParent = 0;

  function flushParagraph() {
    if (!paragraph.length) return;
    for (const line of formatParagraph(paragraph, paragraphParent)) result.push(line);
    paragraph.length = 0;
  }
  function leaveLists(width) {
    while (listIndents.length && width < listIndents.at(-1)) listIndents.pop();
  }

  for (const [index, line] of lines.entries()) {
    if (frontMatter) {
      result.push(line);
      if (index && frontMatterEnd(line)) frontMatter = false;
      continue;
    }
    if (protectedEnd || htmlEnd) {
      result.push(line);
      if (protectedEnd?.test(line)) protectedEnd = undefined;
      if (htmlEnd?.test(line)) htmlEnd = undefined;
      continue;
    }
    const opener = FENCE.exec(line) || MATH_BLOCK.exec(line);
    const html = HTML_START.exec(line);
    const stripped = leftStrip(line);
    if (rawHtml && stripped) {
      result.push(line);
      continue;
    }
    const width = indentation(line);
    const boundary = THEMATIC_BREAK.test(stripped) || EMPTY_ITEM.test(stripped);
    const item = boundary ? null : LIST_ITEM.exec(line);
    rawHtml = RAW_HTML_START.test(line) && !html;
    const leavesList = width < listIndents.at(-1) && SPECIAL_BLOCK.test(stripped);
    if (leavesList || rawHtml ||
        (boundary && !SETEXT.test(stripped) && width < paragraphParent + 4) ||
        (paragraph.length && item && interruptsParagraph(item, paragraph[0], paragraphParent))) {
      flushParagraph();
    }
    if (opener || html || rawHtml || !stripped) {
      flushParagraph();
      if (strip(line)) leaveLists(width);
      if (opener) {
        protectedEnd = blockEnd(opener[1], opener[2], listIndents.at(-1) ?? 0);
      } else if (html) {
        const closing = pattern(html[1] ? String.raw`</${pythonIgnoreCase(html[1])}${SPACE}*>` : '-->');
        if (!closing.test(line.slice(html[0].length))) htmlEnd = closing;
      }
      result.push(line);
      continue;
    }
    if (!paragraph.length) {
      leaveLists(width);
      paragraphParent = listIndents.at(-1) ?? 0;
      if (item && width < paragraphParent + 4) listIndents.push(width + length(item[2]));
    }
    paragraph.push(line);
  }
  flushParagraph();
  return bom + result.join(newline);
}

function formatFile(filename) {
  const metadata = fs.lstatSync(filename, { throwIfNoEntry: false });
  if (path.extname(filename).toLowerCase() !== '.md' || !metadata?.isFile()) {
    throw new Error('expected a regular .md file');
  }
  const original = fs.readFileSync(filename);
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  const formatted = Buffer.from(formatReport(decoder.decode(original)), 'utf8');
  if (formatted.equals(original)) return;

  const directory = fs.mkdtempSync(path.join(path.dirname(filename), '.format-report-'));
  const staged = path.join(directory, path.basename(filename));
  try {
    fs.writeFileSync(staged, formatted, { flag: 'wx' });
    const readCurrentFile = () => {
      const current = fs.lstatSync(filename, { throwIfNoEntry: false });
      if (!current?.isFile() || current.dev !== metadata.dev || current.ino !== metadata.ino) {
        throw new Error('file changed during formatting');
      }
      return current;
    };
    const mode = readCurrentFile().mode;
    fs.chmodSync(staged, mode & 0o777);
    if (readCurrentFile().mode !== mode || !fs.readFileSync(filename).equals(original)) {
      throw new Error('file changed during formatting');
    }
    fs.renameSync(staged, filename);
  } finally {
    if (fs.existsSync(staged)) fs.unlinkSync(staged);
    fs.rmdirSync(directory);
  }
}

function main(args) {
  const usage = 'usage: node format_report.js [-h] REPORT.md [REPORT.md ...]';
  const files = [];
  let options = true;
  for (const arg of args) {
    if (options && arg === '--') options = false;
    else if (options && (arg === '-h' || arg === '--help')) {
      console.log(usage + '\n\nReformat Chinese and English Markdown prose in place.');
      return 0;
    } else if (options && arg.startsWith('-') && arg !== '-') {
      console.error(usage + '\nunrecognized argument: ' + arg);
      return 2;
    } else files.push(arg);
  }
  if (!files.length) {
    console.error(usage + '\nexpected at least one REPORT.md');
    return 2;
  }
  for (const filename of files) {
    try {
      formatFile(filename);
    } catch (error) {
      console.error(`${filename}: ${error.message}`);
      return 1;
    }
  }
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { formatReport };
