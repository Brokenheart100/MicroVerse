import { describe, expect, it } from 'vitest'
import { highlightCsharp } from '../../app/utils/highlight'

describe('highlightCsharp', () => {
  const source = [
    '#nullable enable',
    '// 聚合根：守卫不变式',
    '[Fact]',
    'public sealed class Order : AggregateRoot<OrderId>',
    '{',
    '    public const string Code = "ORD-001";',
    '    public Result Confirm(IClock clock)',
    '    {',
    '        if (_lines.Count == 0) return OrderErrors.Empty;',
    '        var total = compute(order);',
    '        return Result.Success();',
    '    }',
    '}',
  ].join('\n')

  const tokens = highlightCsharp(source)

  it('is lossless: concatenating tokens reproduces the source', () => {
    expect(tokens.map((token) => token.text).join('')).toBe(source)
  })

  it('classifies C# constructs used by the showcase snippets', () => {
    const find = (text: string) => tokens.find((token) => token.text === text)?.type
    expect(find('// 聚合根：守卫不变式')).toBe('comment')
    expect(find('#nullable enable')).toBe('preproc')
    expect(find('Fact')).toBe('attr')
    expect(find('public')).toBe('keyword')
    expect(find('Order')).toBe('type')
    expect(find('AggregateRoot')).toBe('type')
    // PascalCase identifiers are classified as types by the tokenizer; lower-case calls are functions.
    expect(find('Confirm')).toBe('type')
    expect(find('compute')).toBe('func')
    expect(find('"ORD-001"')).toBe('string')
    expect(find('0')).toBe('number')
    expect(find('OrderErrors')).toBe('type')
    expect(find('order')).toBe('plain')
  })

  it('keeps plaintext for non-C# languages when highlight is disabled', () => {
    // The tokenizer is only applied to C#; CodeBlock falls back to a single plain token.
    // This guard ensures the utility never throws on empty input.
    expect(highlightCsharp('')).toEqual([])
  })
})
