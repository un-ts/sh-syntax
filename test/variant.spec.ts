import {
  createInteractiveParser,
  InputError,
  LangVariant,
  type LangVariantName,
  LangVariantNames,
  parse,
  print,
  type ShOptions,
} from 'sh-syntax'
import {
  createInteractiveParser as createInteractiveParserSync,
  parse as parseSync,
} from 'sh-syntax/sync'

/** Every name `variant` accepts, with the `LangVariant` it must stand for. */
const NAMES = [
  ['bash', LangVariant.LangBash],
  ['bats', LangVariant.LangBats],
  ['dash', LangVariant.LangPOSIX],
  ['mksh', LangVariant.LangMirBSDKorn],
  ['posix', LangVariant.LangPOSIX],
  ['sh', LangVariant.LangPOSIX],
  ['zsh', LangVariant.LangZsh],
] as const satisfies readonly (readonly [LangVariantName, LangVariant])[]

/** Syntax the parser accepts in some shells only, with the names that accept it. */
const DIALECT_SNIPPETS = [
  ['a bats test block', '@test "adds" {\n  true\n}', ['bats']],
  ['a mksh parameter length', 'echo ${foo@#}', ['mksh']],
  ['a zsh parameter flag', 'echo ${(U)foo}', ['zsh']],
  ['a coprocess', 'coproc foo { bar; }', ['bash', 'bats']],
  ['a function named "function"', 'function() { true; }', ['dash', 'posix', 'sh', 'zsh']],
  ['a here-string', 'foo <<<x', ['bash', 'bats', 'mksh', 'zsh']],
] as const satisfies readonly (readonly [string, string, readonly LangVariantName[]])[]

/** Strings that are no shell name, prototype keys and upstream's unsupported "auto" included. */
const UNKNOWN_NAMES = ['', 'auto', 'constructor', 'toString', 'Zsh', 'zhs', '__proto__', '16']

/**
 * Says whether the parser accepts the source under a variant.
 *
 * @param text - The shell source to parse.
 * @param variant - The variant to parse it under.
 * @returns `true` when it parses, and `false` when the parser rejects it.
 */
const isAccepted = (text: string, variant: ShOptions['variant']): boolean => {
  try {
    parseSync(text, { variant })

    return true
  } catch {
    return false
  }
}

describe('LangVariantNames', () => {
  it('holds each name once, with its variant', () => {
    // When - reading the map
    const names = Object.keys(LangVariantNames)

    // Then - it holds every name once, with its variant
    expect(names).toStrictEqual(NAMES.map(([name]) => name))
    expect(LangVariantNames).toStrictEqual(Object.fromEntries(NAMES))
  })
})

describe('variant by name', () => {
  it.each(DIALECT_SNIPPETS)(
    'parses %s only under the shells that have it',
    (_label, text, shells) => {
      // Given - the names expected to accept the snippet
      const expected: readonly string[] = shells

      // When - parsing it under every name
      const accepting = NAMES.map(([name]) => name).filter(name => isAccepted(text, name))

      // Then - only those shells accept it
      expect(accepting).toStrictEqual(expected)
    },
  )

  it.each(NAMES)('parses under "%s" as under its LangVariant value', (name, value) => {
    for (const [_label, text] of DIALECT_SNIPPETS) {
      // When/Then - the name and the value agree on every snippet
      expect(isAccepted(text, name)).toBe(isAccepted(text, value))
    }
  })

  it('takes a name in the async entry, for parsing and printing', async () => {
    // Given - source that only zsh parses
    const text = 'echo ${(U)foo}'

    // When - parsing and printing it by name
    const ast = await parse(text, { variant: 'zsh' })
    const printed = await print(text, { variant: 'zsh' })
    const printedFromAst = await print(ast, { variant: 'zsh' })

    // Then - each succeeds
    expect(ast.stmts).toHaveLength(1)
    expect(printed).toBe(`${text}\n`)
    expect(printedFromAst).toBe(`${text}\n`)

    // And - bash, by name, rejects it
    await expect(parse(text, { variant: 'bash' })).rejects.toThrow(SyntaxError)
  })

  it('takes a name in an interactive parser, sync and async', async () => {
    // Given - one parser of each kind, by name
    const syncParser = createInteractiveParserSync({ variant: 'zsh' })
    const asyncParser = createInteractiveParser({ variant: 'zsh' })

    // When - writing source that only zsh parses
    const fromSync = syncParser.write('echo ${(U)foo}\n')
    const fromAsync = await asyncParser.write('echo ${(U)foo}\n')

    // Then - each returns the statement
    expect(fromSync.ast.stmts).toHaveLength(1)
    expect(fromAsync.ast.stmts).toHaveLength(1)
  })

  it.each(UNKNOWN_NAMES)('rejects the unknown name "%s"', async name => {
    // Given - a string that is no shell name
    const variant = name as never

    // When/Then - each entry throws an input error that quotes it
    expect(() => parseSync('echo hi', { variant })).toThrow(InputError)
    expect(() => parseSync('echo hi', { variant })).toThrow(`Unsupported shell variant: ${name}`)
    await expect(parse('echo hi', { variant })).rejects.toBeInstanceOf(InputError)
  })

  it('types a name and a LangVariant value, and nothing else', () => {
    // Given - options a caller could write
    const byName: ShOptions = { variant: 'zsh' }
    const byValue: ShOptions = { variant: LangVariant.LangZsh }
    // @ts-expect-error -- a misspelled name must not compile
    const misspelled: ShOptions = { variant: 'zhs' }
    // @ts-expect-error -- upstream's "auto" has no name here
    const auto: ShOptions = { variant: 'auto' }
    // @ts-expect-error -- a number that is no LangVariant must not compile
    const combined: ShOptions = { variant: 3 }

    // When/Then - only the valid ones parse
    expect(isAccepted('echo hi', byName.variant)).toBe(true)
    expect(isAccepted('echo hi', byValue.variant)).toBe(true)
    expect(isAccepted('echo hi', misspelled.variant)).toBe(false)
    expect(isAccepted('echo hi', auto.variant)).toBe(false)
    expect(isAccepted('echo hi', combined.variant)).toBe(false)
  })
})
