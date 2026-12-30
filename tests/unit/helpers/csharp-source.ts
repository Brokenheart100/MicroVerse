// Shared helpers for canonical C# corpus tests.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

export interface DataFile {
  relativePath: string
  source: string
}
export const LEGACY_BUS = /\bISender\b|\bIMediator\b|\bIPipelineBehavior\b|\bsender\.Send\b|\bMediatR\b/i
export const PENDING = /\bPending\b/
const dataRoot = fileURLToPath(new URL('../../../app/data', import.meta.url))
export function readDataSourceFiles(): DataFile[] {
  const files: DataFile[] = []
  const walk = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name)
      if (entry.isDirectory()) walk(path)
      else if (entry.isFile() && entry.name.endsWith('.ts'))
        files.push({ relativePath: relative(dataRoot, path).split('\\').join('/'), source: readFileSync(path, 'utf8') })
    }
  }
  walk(dataRoot)
  return files
}
export function extractMethod(source: string, signature: string): string {
  const start = source.indexOf(signature)
  if (start < 0) throw new Error('missing signature: ' + signature)
  const open = source.indexOf('{', start)
  let depth = 0
  for (let index = open; index < source.length; index++) {
    const char = source[index]
    if (char === '{') depth++
    if (char === '}' && --depth === 0) return source.slice(start, index + 1)
  }
  throw new Error('unclosed signature: ' + signature)
}
export function recordParams(source: string, recordName: string): string[] {
  const body = new RegExp('record ' + recordName + '\\(([\\s\\S]*?)\\);').exec(source)?.[1]
  if (!body) throw new Error('missing record: ' + recordName)
  return body.split(',').map((part) => part.trim().replace(/\s+/g, ' ')).filter(Boolean)
}
export function paramName(param: string): string {
  return param.slice(param.lastIndexOf(' ') + 1)
}
export function propertyNames(source: string, className: string): string[] {
  const start = source.indexOf('class ' + className)
  if (start < 0) throw new Error('missing class: ' + className)
  const open = source.indexOf('{', start)
  const body = extractMethod(source, source.slice(start, open + 1))
  const pattern = /public\s+[\w?<>]+\s+(\w+)\s*\{\s*get;\s*set;\s*\}/g
  const names: string[] = []
  for (let match = pattern.exec(body); match; match = pattern.exec(body)) names.push(match[1]!)
  return names
}
export function codeLineCount(source: string): number {
  return source.split('\n').length
}
export function callArguments(source: string, callee: string): string[][] {
  const calls: string[][] = []
  for (let at = source.indexOf(callee); at >= 0; at = source.indexOf(callee, at + callee.length)) {
    let depth = 1
    let index = at + callee.length
    const start = index
    for (; index < source.length && depth > 0; index++) {
      if (source[index] === '(') depth++
      else if (source[index] === ')') depth--
    }
    if (depth !== 0) throw new Error('unclosed invocation: ' + callee)
    calls.push(
      source.slice(start, index - 1)
        .split(',')
        .map((part) => part.replace(/\s+/g, ' ').trim())
        .filter(Boolean),
    )
  }
  return calls
}
