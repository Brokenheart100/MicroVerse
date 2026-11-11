export type TokenType =
  | 'plain'
  | 'comment'
  | 'keyword'
  | 'string'
  | 'number'
  | 'type'
  | 'attr'
  | 'func'
  | 'punct'
  | 'preproc'

export interface CodeToken {
  text: string
  type: TokenType
}

const KEYWORDS = new Set(
  `abstract as base bool break byte case catch char checked class const continue decimal default delegate do
   double else enum event explicit extern false finally fixed float for foreach goto if implicit in int interface
   internal is lock long namespace new null object operator out override params private protected public readonly
   ref return sbyte sealed short sizeof stackalloc static string struct switch this throw true try typeof uint
   ulong unchecked unsafe ushort using virtual void volatile while
   async await record init required file scoped partial where get set add remove global var dynamic nameof
   when and or not with yield`
    .split(/\s+/)
    .filter(Boolean),
)

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("""[\s\S]*?"""|\$?@?"(?:[^"\\\n]|""|\\.)*"|'(?:[^'\\\n]|\\.)')|(^[ \t]*#[^\n]*)|(\b(?:0[xX][0-9a-fA-F_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?[fFdDmMuUlL]*)\b)|([A-Za-z_][A-Za-z0-9_]*)/gm

const ATTR_PREFIX_RE = /\[\s*$/
const CALL_SUFFIX_RE = /^\s*[<(]/

export function highlightCsharp(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  let cursor = 0
  let prevMeaningful = ''

  const push = (text: string, type: TokenType) => {
    if (!text) return
    const last = tokens[tokens.length - 1]
    if (last && last.type === type) last.text += text
    else tokens.push({ text, type })
  }

  for (const match of code.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0
    if (index > cursor) {
      push(code.slice(cursor, index), 'punct')
    }

    const [raw, comment, str, preproc, num, ident] = match
    cursor = index + raw.length

    if (comment) {
      push(comment, 'comment')
      prevMeaningful = '/'
    } else if (str) {
      push(str, 'string')
      prevMeaningful = '"'
    } else if (preproc) {
      push(preproc, 'preproc')
      prevMeaningful = '#'
    } else if (num) {
      push(num, 'number')
      prevMeaningful = '0'
    } else if (ident) {
      if (KEYWORDS.has(ident)) {
        push(ident, 'keyword')
        prevMeaningful = ident
        continue
      }
      const before = code.slice(0, index)
      const after = code.slice(index + ident.length)
      if (ATTR_PREFIX_RE.test(before) || prevMeaningful === '[') {
        push(ident, 'attr')
      } else if (/^[A-Z]/.test(ident)) {
        push(ident, 'type')
      } else if (CALL_SUFFIX_RE.test(after)) {
        push(ident, 'func')
      } else {
        push(ident, 'plain')
      }
      prevMeaningful = ident
    }
  }

  if (cursor < code.length) push(code.slice(cursor), 'punct')

  return tokens
}
