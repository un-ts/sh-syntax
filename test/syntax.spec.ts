import { readFileSync } from 'node:fs'

import {
  LangVariant,
  ParNamesOperator,
  ParseError,
  InputError,
  ErrorCode,
  ShSyntaxError,
  RedirOperator,
  isIncomplete,
  parse,
  print,
  processor,
  splitBraces,
  createInteractiveParser,
  getProcessor,
  walk,
} from 'sh-syntax'
import {
  parse as parseSync,
  print as printSync,
  splitBraces as splitBracesSync,
  createInteractiveParser as createInteractiveParserSync,
} from 'sh-syntax/sync'

test('sync parser returns the full typed tree', () => {
  const ast = parseSync('echo hi # note\n', {
    keepComments: true,
    filepath: 'test.sh',
  })

  expect(ast.type).toBe('File')
  expect(ast.start).toBe(0)
  expect(ast.stmts).toHaveLength(1)
  expect(ast.stmts[0].position.offset).toBe(0)
  expect(ast.stmts[0].comments[0].text).toBe(' note')

  const call = ast.stmts[0].cmd
  expect(call?.type).toBe('CallExpr')
  if (call?.type !== 'CallExpr') {
    throw new Error('expected a call expression')
  }
  const literal = call.args[0].parts[0]
  expect(literal.type).toBe('Lit')
  if (literal.type !== 'Lit') {
    throw new Error('expected a literal')
  }
  expect(literal.value).toBe('echo')
  expect(call.args[0].start).toBe(0)

  const types: string[] = []
  walk(ast, node => {
    types.push(node.type)
    return true
  })
  expect(types).toContain('CallExpr')
  expect(types).toContain('Comment')
  expect(types).toContain('Lit')
})

test('rejects non-text input', () => {
  expect(() => parseSync(null as never)).toThrow(InputError)
  const inputError = (() => {
    try {
      parseSync(null as never)
    } catch (error) {
      return error as InputError
    }
    throw new Error('expected parseSync to throw')
  })()
  expect(inputError).toMatchObject({ name: 'InputError', code: ErrorCode.Input })
})

test('print(ast, { originalText }) ignores the AST', async () => {
  const ast = parseSync('echo old\n')
  const call = ast.stmts[0].cmd
  if (call?.type !== 'CallExpr') {
    throw new Error('expected a call expression')
  }
  const literal = call.args[0].parts[0]
  if (literal.type !== 'Lit') {
    throw new Error('expected a literal')
  }
  literal.value = 'new'

  expect(printSync(ast, { originalText: 'echo  old\n' })).toBe('echo old\n')
  await expect(print(ast, { originalText: 'echo  old\n' })).resolves.toBe('echo old\n')
  expect(printSync(ast)).toBe('new old\n')
})

test('print(ast) prints a replaced child node', () => {
  const ast = parseSync('echo old\n')
  const replacement = parseSync('echo new\n')
  const call = ast.stmts[0].cmd
  const replacementCall = replacement.stmts[0].cmd
  if (call?.type !== 'CallExpr' || replacementCall?.type !== 'CallExpr') {
    throw new Error('expected call expressions')
  }
  call.args[1] = replacementCall.args[1]
  expect(printSync(ast)).toBe('echo new\n')
})

test('processor(ast) prints the current AST', async () => {
  const ast = parseSync('echo old\n')
  await expect(processor(ast, { originalText: 'echo  old\n' })).resolves.toBe('echo old\n')
  const call = ast.stmts[0].cmd
  if (call?.type !== 'CallExpr') {
    throw new Error('expected a call expression')
  }
  const literal = call.args[0].parts[0]
  if (literal.type !== 'Lit') {
    throw new Error('expected a literal')
  }
  literal.value = 'new'
  await expect(processor(ast)).resolves.toBe('new old\n')
})

test('print(node) prints subtrees and rejects invalid input', () => {
  const ast = parseSync('echo hi\n')
  expect(printSync(ast.stmts[0])).toContain('echo hi')
  const command = ast.stmts[0]?.cmd
  if (command?.type !== 'CallExpr') {
    throw new Error('expected a call expression')
  }
  expect(printSync(command.args[1]!)).toBe('hi')
  expect(() => printSync([] as never)).toThrow(TypeError)
})

test('sync splitBraces expands a word part', () => {
  const ast = parseSync('echo {a,b}\n')
  const command = ast.stmts[0]?.cmd
  if (command?.type !== 'CallExpr') {
    throw new Error('expected a call expression')
  }
  const { word: split, changed } = splitBracesSync(command.args[1]!)
  expect(changed).toBe(true)
  expect(split.parts.some(part => part.type === 'BraceExp')).toBe(true)
  const splitError = (() => {
    try {
      splitBracesSync(ast as never)
    } catch (error) {
      return error as ShSyntaxError
    }
    throw new Error('expected splitBracesSync to throw')
  })()
  expect(splitError).toMatchObject({ name: 'ShSyntaxError', code: ErrorCode.SplitBraces })
  expect(() => splitBracesSync(null as never)).toThrow(InputError)

  const printError = (() => {
    try {
      printSync(split)
    } catch (error) {
      return error as ShSyntaxError
    }
    throw new Error('expected printSync to throw')
  })()
  expect(printError).toMatchObject({ name: 'ShSyntaxError', code: ErrorCode.Print })
})

test('async splitBraces expands a word part', async () => {
  const ast = await parse('echo {a,b}\n')
  const command = ast.stmts[0]?.cmd
  if (command?.type !== 'CallExpr') {
    throw new Error('expected a call expression')
  }
  const { word: split, changed } = await splitBraces(command.args[1]!)
  expect(changed).toBe(true)
  expect(split.parts.some(part => part.type === 'BraceExp')).toBe(true)
  await expect(splitBraces(ast as never)).rejects.toThrow(/requires a Word node/)
  await expect(splitBraces(null as never)).rejects.toBeInstanceOf(InputError)
})

test('splitBraces handles empty alternatives', () => {
  const ast = parseSync('echo {,a}\n')
  const command = ast.stmts[0]?.cmd
  if (command?.type !== 'CallExpr') {
    throw new Error('expected a call expression')
  }
  const { word: split } = splitBracesSync(command.args[1]!)
  expect(split.parts[0]).toMatchObject({
    type: 'BraceExp',
    start: command.args[1]!.start,
    end: command.args[1]!.end,
  })
  expect(split.start).toBe(command.args[1]!.start)
  expect(split.end).toBe(command.args[1]!.end)

  const plain = parseSync('echo plain\n').stmts[0]?.cmd
  if (plain?.type !== 'CallExpr') {
    throw new Error('expected a call expression')
  }
  const plainWord = plain.args[1]!
  const plainResult = splitBracesSync(plainWord)
  expect(plainResult.changed).toBe(false)
  expect(plainResult.word.start).toBe(plainWord.start)
  expect(plainResult.word.end).toBe(plainWord.end)

  const fallback = parseSync('echo {x}\n').stmts[0]?.cmd
  if (fallback?.type !== 'CallExpr') {
    throw new Error('expected a call expression')
  }
  const fallbackResult = splitBracesSync(fallback.args[1]!)
  expect(fallbackResult.changed).toBe(false)
  expect(fallbackResult.word.parts.some(part => part.type === 'BraceExp')).toBe(false)
})

test('interactive parser emits complete statements', () => {
  const parser = createInteractiveParserSync()
  const first = parser.write('echo one\n')
  expect(first.incomplete).toBe(false)
  expect(first.ast.stmts).toHaveLength(1)
  expect(first.remaining).toBe('\n')

  const second = parser.write('if true; then\n')
  expect(second.incomplete).toBe(true)
  expect(second.ast.stmts).toHaveLength(0)

  const third = parser.write('  echo two\nfi\n')
  expect(third.incomplete).toBe(false)
  expect(third.ast.stmts).toHaveLength(1)
  expect(parser.incomplete).toBe(false)

  const comment = parser.write('echo three\n# trailing\n')
  expect(comment.ast.stmts).toHaveLength(1)
  expect(comment.remaining).toContain('# trailing')

  const heredoc = parser.write('cat <<EOF;\nbody\nEOF\n')
  expect(heredoc.incomplete).toBe(false)
  expect(heredoc.ast.stmts).toHaveLength(1)
  expect(heredoc.remaining).toBe('\n')

  const noNewline = parser.write('echo four;')
  expect(noNewline.incomplete).toBe(true)
  expect(noNewline.ast.stmts).toHaveLength(0)
  const afterNewline = parser.write('\n')
  expect(afterNewline.incomplete).toBe(false)
  expect(afterNewline.ast.stmts).toHaveLength(1)

  parser.write('if true; then\n')
  expect(parser.incomplete).toBe(true)
  parser.reset()
  expect(parser.incomplete).toBe(false)
  expect(() => parser.write(1 as never)).toThrow(InputError)
  expect(() => createInteractiveParserSync({ variant: LangVariant.LangAuto })).not.toThrow()
  const invalid = createInteractiveParserSync({ variant: LangVariant.LangAuto })
  expect(() => invalid.write('echo hi\n')).toThrow(InputError)
  expect(() => createInteractiveParserSync({ stopAt: 'longer' }).write('echo hi\n')).toThrow(
    InputError,
  )
})

test('async interactive parser emits complete statements', async () => {
  const parser = createInteractiveParser()
  const first = await parser.write('echo one\n')
  expect(first.incomplete).toBe(false)
  expect(first.ast.stmts).toHaveLength(1)

  const second = await parser.write('if true; then\n')
  expect(second.incomplete).toBe(true)
  expect(second.ast.stmts).toHaveLength(0)

  const third = await parser.write('  echo two\nfi\n')
  expect(third.incomplete).toBe(false)
  expect(third.ast.stmts).toHaveLength(1)

  await parser.write('if true; then\n')
  expect(parser.incomplete).toBe(true)
  parser.reset()
  expect(parser.incomplete).toBe(false)
  await expect(parser.write(1 as never)).rejects.toBeInstanceOf(InputError)
  await expect(
    createInteractiveParser({ variant: LangVariant.LangAuto }).write('echo hi\n'),
  ).rejects.toBeInstanceOf(InputError)
  await expect(
    createInteractiveParser({ stopAt: 'longer' }).write('echo hi\n'),
  ).rejects.toBeInstanceOf(InputError)
})

test('concurrent interactive writes preserve order', async () => {
  const parser = createInteractiveParser()
  const [first, second] = await Promise.all([
    parser.write('if true; then\n'),
    parser.write('  echo hi\nfi\n'),
  ])
  expect(first.incomplete).toBe(true)
  expect(first.ast.stmts).toHaveLength(0)
  expect(second.incomplete).toBe(false)
  expect(second.ast.stmts).toHaveLength(1)
})

test('interactive writes preserve order across initialization', async () => {
  const wasm = readFileSync(new URL('../main.wasm', import.meta.url))
  const { promise: ready, resolve: release } = Promise.withResolvers<void>()
  const delayedProcessor = getProcessor(async () => {
    await ready
    return wasm
  })
  const parser = delayedProcessor.createInteractiveParser()
  const first = parser.write('if true; then\n')
  const second = parser.write('  echo hi\nfi\n')
  release()
  const [incompleteResult, completeResult] = await Promise.all([first, second])
  expect(incompleteResult.incomplete).toBe(true)
  expect(completeResult.incomplete).toBe(false)
  expect(completeResult.ast.stmts).toHaveLength(1)
})

test('interactive incomplete heredoc does not panic', () => {
  const parser = createInteractiveParserSync()
  const first = parser.write('cat <<EOF;\n')
  expect(first.incomplete).toBe(true)
  const second = parser.write('body\nEOF\n')
  expect(second.incomplete).toBe(false)
  expect(second.ast.stmts).toHaveLength(1)
})

test('interactive pending heredoc statement is not committed', () => {
  const parser = createInteractiveParserSync()
  const first = parser.write('cat <<EOF; echo x\n')
  expect(first.incomplete).toBe(true)
  expect(first.ast.stmts).toHaveLength(0)
  expect(first.remaining).toBe('cat <<EOF; echo x\n')
  const second = parser.write('body\nEOF\n')
  expect(second.incomplete).toBe(false)
  expect(second.ast.stmts).toHaveLength(2)
})

test('interactive nested pending heredoc is not committed', () => {
  const parser = createInteractiveParserSync()
  const first = parser.write('echo a && cat <<EOF; echo x\n')
  expect(first.incomplete).toBe(true)
  expect(first.ast.stmts).toHaveLength(0)
  expect(first.remaining).toBe('echo a && cat <<EOF; echo x\n')
  const second = parser.write('body\nEOF\n')
  expect(second.incomplete).toBe(false)
  expect(second.ast.stmts).toHaveLength(2)
})

test('interactive empty heredoc keeps the terminator consumed', () => {
  for (const source of ['cat <<EOF\nEOF\n', "cat <<'EOF'\nEOF\n", 'cat <<-EOF\n\tEOF\n']) {
    const parser = createInteractiveParserSync()
    const result = parser.write(source)
    expect(result.incomplete).toBe(false)
    expect(result.remaining).toBe('\n')
    expect(result.ast.stmts).toHaveLength(1)
  }
})

test('interactive terminal errors are not masked by a pending line', () => {
  const parser = createInteractiveParserSync()
  expect(() => parser.write('echo )\nmore')).toThrow(ParseError)
})

test('interactive reset invalidates queued writes', async () => {
  const parser = createInteractiveParser()
  const first = parser.write('if true; then\n')
  parser.reset()
  await expect(parser.write('  echo hi\nfi\n')).rejects.toThrow(/can only be used to end/)
  await first
  expect(parser.incomplete).toBe(false)
})

test('ParNamesOperator has a zero value', () => {
  const ast = parseSync('echo $foo\n')
  const command = ast.stmts[0].cmd
  if (command?.type !== 'CallExpr') {
    throw new Error('expected a call expression')
  }
  const part = command.args[1].parts[0]
  if (part.type !== 'ParamExp') {
    throw new Error('expected a parameter expansion')
  }
  expect(part.names).toBe(ParNamesOperator.None)
})

test('operator constants match the AST', () => {
  const ast = parseSync('echo hi > out\n')
  expect(ast.stmts[0].redirs[0]?.op).toBe(RedirOperator.RdrOut)
})

test('print formats text', () => {
  expect(printSync('echo  old\n')).toBe('echo old\n')
})

test('parse errors expose position and incompleteness', () => {
  const parseError = (() => {
    try {
      parseSync('echo )')
    } catch (error) {
      return error as ParseError
    }
    throw new Error('expected parseSync to throw')
  })()

  expect(parseError).toBeInstanceOf(ParseError)
  expect(parseError.name).toBe('ParseError')
  expect(parseError.code).toBe(ErrorCode.Parse)
  expect(parseError.message.length).toBeGreaterThan(0)
  expect(parseError.pos?.offset).toBe(5)
  expect(parseError.incomplete).toBe(false)
})

test('language errors use the syntax error taxonomy', async () => {
  await expect(parse('foo <<<input', { variant: LangVariant.LangPOSIX })).rejects.toMatchObject({
    name: 'ShSyntaxError',
    code: ErrorCode.Language,
  })
  await expect(print('foo <<<input', { variant: LangVariant.LangPOSIX })).rejects.toMatchObject({
    name: 'ShSyntaxError',
    code: ErrorCode.Language,
  })
  await expect(parse('foo <<<input', { variant: LangVariant.LangPOSIX })).rejects.toBeInstanceOf(
    SyntaxError,
  )
})

test('error taxonomy is stable', () => {
  const cases = [
    [new ParseError({ incomplete: false, text: 'x' }), 'ParseError', ErrorCode.Parse],
    [new ShSyntaxError(ErrorCode.Language, 'x'), 'ShSyntaxError', ErrorCode.Language],
    [new InputError('x'), 'InputError', ErrorCode.Input],
    [new ShSyntaxError(ErrorCode.Print, 'x'), 'ShSyntaxError', ErrorCode.Print],
    [new ShSyntaxError(ErrorCode.SplitBraces, 'x'), 'ShSyntaxError', ErrorCode.SplitBraces],
  ] as const
  for (const [error, name, code] of cases) {
    expect(error).toMatchObject({ name, code })
  }
  for (const error of [
    new ParseError({ incomplete: false, text: 'x' }),
    new ShSyntaxError(ErrorCode.Language, 'x'),
    new ShSyntaxError(ErrorCode.Print, 'x'),
    new ShSyntaxError(ErrorCode.SplitBraces, 'x'),
  ]) {
    expect(error).toBeInstanceOf(ShSyntaxError)
    expect(error).toBeInstanceOf(SyntaxError)
  }
  expect(new InputError('x')).toBeInstanceOf(TypeError)
  expect(new InputError('x')).not.toBeInstanceOf(ShSyntaxError)
})

test('input encoding is explicit', async () => {
  const surrogate = '\u{D800}'
  const replacementCharacter = '\u{FFFD}'
  const ast = parseSync(`echo '${surrogate}'`)
  expect(ast.stmts[0]?.cmd?.type).toBe('CallExpr')
  expect(JSON.stringify(ast)).toContain(replacementCharacter)
  const bytes = new Uint8Array([101, 99, 104, 111])
  expect(() => parseSync(bytes as never)).toThrow(InputError)
  await expect(parse(bytes as never)).rejects.toBeInstanceOf(InputError)
})

test('recoverErrors marks recovered positions', () => {
  const ast = parseSync('(foo |\n', { recoverErrors: 2 })
  expect(JSON.stringify(ast)).toContain('"recovered":true')
})

test('unsupported variants are rejected', () => {
  expect(() => parseSync('echo hi', { variant: LangVariant.LangAuto })).toThrow(TypeError)
  expect(() => parseSync('echo hi', { variant: 0 as never })).toThrow(TypeError)
})

test('lang variants are exported', () => {
  expect(LangVariant).toStrictEqual({
    LangBash: 1,
    LangPOSIX: 2,
    LangMirBSDKorn: 4,
    LangBats: 8,
    LangZsh: 16,
    LangAuto: 32,
  })
})

test('walk visits parameter expansion helper nodes', () => {
  const ast = parseSync('echo ${foo:1:2} ${bar/a/b} ${baz:-qux}\n')
  const literals: string[] = []

  walk(ast, node => {
    if (node.type === 'Lit') {
      literals.push(node.value)
    }
    return true
  })

  expect(literals).toEqual(expect.arrayContaining(['foo', '1', '2', 'bar', 'a', 'b', 'baz', 'qux']))
})

test('walk ignores inherited properties', () => {
  const inherited = { inheritedNode: { type: 'Comment' } }
  const value = Object.create(inherited) as Record<string, unknown>
  value.ownNode = { type: 'Comment' }
  let count = 0

  walk(value, () => {
    count++
    return true
  })

  expect(count).toBe(1)
})

test('walk object visitors enter and exit with parent, prop, and index', () => {
  const ast = parseSync('echo hi\n')
  const events: string[] = []

  walk(ast, {
    enter(node, parent, prop, index) {
      events.push(`+${node.type}:${parent?.type ?? 'null'}:${prop ?? 'null'}:${index ?? 'null'}`)
    },
    exit(node, parent, prop, index) {
      events.push(`-${node.type}:${parent?.type ?? 'null'}:${prop ?? 'null'}:${index ?? 'null'}`)
    },
  })

  expect(events).toEqual([
    '+File:null:null:null',
    '+Stmt:File:stmts:0',
    '+CallExpr:Stmt:cmd:null',
    '+Word:CallExpr:args:0',
    '+Lit:Word:parts:0',
    '-Lit:Word:parts:0',
    '-Word:CallExpr:args:0',
    '+Word:CallExpr:args:1',
    '+Lit:Word:parts:0',
    '-Lit:Word:parts:0',
    '-Word:CallExpr:args:1',
    '-CallExpr:Stmt:cmd:null',
    '-Stmt:File:stmts:0',
    '-File:null:null:null',
  ])
})

test('walk object visitors may omit enter', () => {
  const ast = parseSync('echo hi\n')
  const exits: string[] = []

  walk(ast, {
    exit(node) {
      exits.push(node.type)
    },
  })

  expect(exits).toEqual(['Lit', 'Word', 'Lit', 'Word', 'CallExpr', 'Stmt', 'File'])
})

test('walk enter false skips children and exit false stops', () => {
  const ast = parseSync('echo hi\n')
  const entered: string[] = []
  walk(ast, node => {
    entered.push(node.type)
    return node.type !== 'Stmt'
  })
  expect(entered).toEqual(['File', 'Stmt'])

  const skippedExits: string[] = []
  walk(ast, {
    enter(node) {
      if (node.type === 'Stmt') {
        return false
      }
    },
    exit(node) {
      skippedExits.push(node.type)
    },
  })
  expect(skippedExits).toEqual(['Stmt', 'File'])

  const exited: string[] = []
  walk(ast, {
    enter(node) {
      exited.push(`+${node.type}`)
    },
    exit(node) {
      exited.push(`-${node.type}`)
      return node.type !== 'Stmt'
    },
  })
  expect(exited).toEqual([
    '+File',
    '+Stmt',
    '+CallExpr',
    '+Word',
    '+Lit',
    '-Lit',
    '-Word',
    '+Word',
    '+Lit',
    '-Lit',
    '-Word',
    '-CallExpr',
    '-Stmt',
  ])
})

test('walk traverses arrays and non-node wrappers', () => {
  const types: string[] = []
  walk([{ type: 'Comment' }], node => {
    types.push(node.type)
  })
  walk({ nested: { type: 'Comment' } }, node => {
    types.push(node.type)
  })
  walk(
    { nested: { type: 'Comment' } },
    {
      exit() {
        return false
      },
    },
  )
  expect(types).toEqual(['Comment', 'Comment'])
})

test('walk reports null parent and prop for a top-level array', () => {
  const roots: Array<[string | null, string | null, number | null]> = []
  walk([{ type: 'Comment' }], (_node, parent, prop, index) => {
    roots.push([parent?.type ?? null, prop, index])
  })
  expect(roots).toEqual([[null, null, 0]])
})

test('walk forwards the nearest node parent through non-node wrappers', () => {
  const ast = parseSync('echo ${x:-word}\n')
  const words: Array<[string, string | null, number | null]> = []

  walk(ast, (node, parent, prop, index) => {
    if (node.type === 'Word' && parent?.type === 'ParamExp') {
      words.push([parent.type, prop, index])
    }
  })

  expect(words).toEqual([['ParamExp', 'word', null]])
})

test('tree helpers handle edge cases', () => {
  const ast = parseSync('echo hi\n')
  const types: string[] = []
  walk(ast, node => {
    types.push(node.type)
    return node !== ast
  })
  expect(types).toEqual(['File'])

  expect(isIncomplete(new ParseError({ incomplete: true, text: 'x' }))).toBe(true)
  expect(isIncomplete(null)).toBe(false)
})
