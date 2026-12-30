import type { Assign, Command, File, Stmt, Word, WordPart } from './ast-types.js'

export type ValueOf<T> = T[keyof T]

/**
 * The shell language variants of mvdan/sh, each a bit flag with the value its Go `LangVariant`
 * constant has.
 *
 * Pass one as the `variant` option, or pass its name from {@link LangVariantNames} instead.
 *
 * Each value is written as a number literal, not as the `1 << iota` shift mvdan/sh uses, because
 * TypeScript types a shift as `number` even under `as const`. Only a literal gives each member its
 * own type, which is what stops an arbitrary number from being accepted as a `variant`.
 *
 * Each member's doc comment gives the shift its value stands for. A new member takes the next
 * shift's result, written as a literal.
 *
 * @example
 *   await parse('echo ${(U)foo}', { variant: LangVariant.LangZsh })
 */
export const LangVariant = {
  /**
   * LangBash corresponds to the GNU Bash language, as described in its manual at
   * https://www.gnu.org/software/bash/manual/bash.html.
   *
   * We currently follow Bash version 5.2.
   *
   * Its string representation is "bash".
   *
   * Note: as of mvdan/sh v3.13, {@link LangVariant} values are bit flags (`1 << iota`) rather than
   * a sequential enum, so every value changed from the previous release.
   *
   * Its value is `1 << 0`.
   */
  LangBash: 1,
  /**
   * LangPOSIX corresponds to the POSIX Shell language, as described at
   * https://pubs.opengroup.org/onlinepubs/9699919799/utilities/V3_chap02.html.
   *
   * Its string representation is "posix" or "sh".
   *
   * Its value is `1 << 1`.
   */
  LangPOSIX: 2,
  /**
   * LangMirBSDKorn corresponds to the MirBSD Korn Shell, also known as mksh, as described at
   * https://www.mirbsd.org/htman/i386/man1/mksh.htm. Note that it shares some features with Bash,
   * due to the shared ancestry that is ksh.
   *
   * We currently follow mksh version 59.
   *
   * Its string representation is "mksh".
   *
   * Its value is `1 << 2`.
   */
  LangMirBSDKorn: 4,
  /**
   * LangBats corresponds to the Bash Automated Testing System language, as described at
   * https://github.com/bats-core/bats-core. Note that it's just a small extension of the Bash
   * language.
   *
   * Its string representation is "bats".
   *
   * Its value is `1 << 3`.
   */
  LangBats: 8,
  /**
   * LangZsh corresponds to the Z shell, as described at https://www.zsh.org/.
   *
   * Note that its support in mvdan/sh is experimental and incomplete for now; see
   * https://github.com/mvdan/sh/issues/120. We currently follow Zsh version 5.9. Added in mvdan/sh
   * v3.13.0.
   *
   * Its string representation is "zsh".
   *
   * Its value is `1 << 4`.
   */
  LangZsh: 16,
  /**
   * LangAuto corresponds to automatic language detection, commonly used by end-user applications
   * like shfmt, which can guess a file's language variant given its filename or shebang.
   *
   * At this time, [Variant] does not support LangAuto.
   *
   * Its value is `1 << 5`.
   */
  LangAuto: 32,
} as const

/**
 * The value of a shell language variant: `1`, `2`, `4`, `8`, `16` or `32`.
 *
 * @example
 *   const variant: LangVariant = LangVariant.LangZsh // 16
 */
export type LangVariant = ValueOf<typeof LangVariant>

/**
 * The shell names `variant` accepts, each with the {@link LangVariant} it stands for.
 *
 * They are the names `LangVariant.Set` accepts in mvdan/sh's `syntax/parser.go`, without "auto",
 * which the parser doesn't support. Keep the two in step when mvdan/sh adds a variant.
 *
 * @example
 *   Object.keys(LangVariantNames) // ['bash', 'bats', 'dash', 'mksh', 'posix', 'sh', 'zsh']
 *   LangVariantNames.zsh === LangVariant.LangZsh // true
 */
export const LangVariantNames = {
  /**
   * GNU Bash.
   *
   * @see {@link LangVariant.LangBash}
   */
  bash: LangVariant.LangBash,

  /**
   * The Bash Automated Testing System, a small extension of Bash.
   *
   * @see {@link LangVariant.LangBats}
   */
  bats: LangVariant.LangBats,

  /**
   * The Debian Almquist shell, parsed as POSIX Shell.
   *
   * @see {@link LangVariant.LangPOSIX}
   */
  dash: LangVariant.LangPOSIX,

  /**
   * The MirBSD Korn Shell.
   *
   * @see {@link LangVariant.LangMirBSDKorn}
   */
  mksh: LangVariant.LangMirBSDKorn,

  /**
   * POSIX Shell.
   *
   * @see {@link LangVariant.LangPOSIX}
   */
  posix: LangVariant.LangPOSIX,

  /**
   * POSIX Shell, under its usual command name.
   *
   * @see {@link LangVariant.LangPOSIX}
   */
  sh: LangVariant.LangPOSIX,

  /**
   * The Z shell.
   *
   * @see {@link LangVariant.LangZsh}
   */
  zsh: LangVariant.LangZsh,
} as const

/**
 * A shell name that `variant` accepts.
 *
 * @example
 *   const name: LangVariantName = 'zsh'
 */
export type LangVariantName = keyof typeof LangVariantNames

/**
 * The options that decide how shell source is parsed, named after mvdan/sh's parser options.
 *
 * @example
 *   const options: ShParserOptions = { keepComments: true, variant: 'zsh' }
 */
export interface ShParserOptions {
  /**
   * KeepComments makes the parser parse comments and attach them to nodes, as opposed to discarding
   * them.
   */
  keepComments?: boolean
  /**
   * LangVariant describes a shell language variant to use when tokenizing and parsing shell code,
   * as a {@link LangVariant} value or by its {@link LangVariantName}, such as `'zsh'`. Defaults to
   * {@link LangVariant.LangBash} when omitted.
   */
  variant?: LangVariant | LangVariantName
  /**
   * StopAt configures the lexer to stop at an arbitrary word, treating it as if it were the end of
   * the input. It can contain any characters except whitespace, and cannot be over four bytes in
   * size.
   *
   * This can be useful to embed shell code within another language, as one can use a special word
   * to mark the delimiters between the two.
   *
   * As a word, it will only apply when following whitespace or a separating token. For example,
   * StopAt("$$") will act on the inputs "foo $$" and "foo;$$", but not on "foo '$$'".
   *
   * The match is done by prefix, so the example above will also act on "foo $$bar".
   */
  stopAt?: string
  /**
   * RecoverErrors allows the parser to skip up to a maximum number of errors in the given input on
   * a best-effort basis. This can be useful to tab-complete an interactive shell prompt, or when
   * providing diagnostics on slightly incomplete shell source.
   *
   * Currently, this only helps with mandatory tokens from the shell grammar which are not present
   * in the input. They result in position fields or nodes whose position report [Pos.IsRecovered]
   * as true.
   *
   * For example, given the input
   *
   *     (foo |
   *
   * The result will contain two recovered positions; first, the pipe requires a statement to
   * follow, and as [Stmt.Pos] reports, the entire node is recovered. Second, the subshell needs to
   * be closed, so [Subshell.Rparen] is recovered.
   */
  recoverErrors?: number
}

export interface ShPrinterOptions {
  /** Simplify modifies the syntax tree to remove redundant shell syntax. */
  simplify?: boolean
  /** Indent sets the number of spaces used for indentation. If set to 0, tabs will be used instead. */
  indent?: number
  /**
   * BinaryNextLine will make binary operators appear on the next line when a binary command, such
   * as a pipe, spans multiple lines. A backslash will be used.
   */
  binaryNextLine?: boolean
  /**
   * SwitchCaseIndent will make switch cases be indented. As such, switch case bodies will be two
   * levels deeper than the switch itself.
   */
  switchCaseIndent?: boolean
  /**
   * SpaceRedirects will put a space after most redirection operators. The exceptions are '>&',
   * '<&', '>(', and '<('.
   */
  spaceRedirects?: boolean
  /**
   * KeepPadding will keep most nodes and tokens in the same column that they were in the original
   * source. This allows the user to decide how to align and pad their code with spaces.
   *
   * Note that this feature is best-effort and will only keep the alignment stable, so it may need
   * some human help the first time it is run.
   *
   * @deprecated this formatting option is flawed and buggy, and often does
   * not result in what the user wants when the code gets complex enough.
   *
   * The next major version, v4, will remove this feature entirely.
   * See: https://github.com/mvdan/sh/issues/658
   */
  keepPadding?: boolean
  /**
   * Minify will print programs in a way to save the most bytes possible. For example, indentation
   * and comments are skipped, and extra whitespace is avoided when possible.
   */
  minify?: boolean
  /**
   * SingleLine will attempt to print programs in one line. For example, lists of commands or nested
   * blocks do not use newlines in this mode. Note that some newlines must still appear, such as
   * those following comments or around here-documents.
   *
   * Print's trailing newline when given a [*File] is not affected by this option.
   */
  singleLine?: boolean
  /** FunctionNextLine will place a function's opening braces on the next line. */
  functionNextLine?: boolean
}

export interface ShSyntaxOptions extends ShParserOptions, ShPrinterOptions {}

export interface ShOptions extends ShSyntaxOptions {
  filepath?: string

  useTabs?: boolean
  tabWidth?: number
}

export interface ShInteractiveOptions extends ShParserOptions {
  filepath?: string
}

export interface ShPrintOptions extends ShOptions {
  /** Format this source text instead of the current AST. */
  originalText?: string
}

export type * from './ast-types.js'
export * from './operators.js'

export interface Pos {
  offset: number
  line: number
  column: number
  /** Set when the parser recovered this position due to recoverErrors. */
  recovered?: boolean
}

export interface IParseError {
  filename?: string
  incomplete: boolean
  text: string
  pos?: Pos
}

export interface InteractiveResult {
  ast: File
  /** True when the next chunk is required, including when this chunk lacks a trailing newline. */
  incomplete: boolean
  /**
   * Unconsumed suffix after this chunk (comments, whitespace, incomplete syntax). The parser reuses
   * it for the next write unless `reset()` intervenes. This is often non-empty even for a complete
   * chunk; use `incomplete`, not `remaining === ''`.
   */
  remaining: string
}

export interface InteractiveParser {
  readonly incomplete: boolean
  write: (chunk: string) => InteractiveResult
  reset: () => void
}

export interface AsyncInteractiveParser {
  readonly incomplete: boolean
  write: (chunk: string) => Promise<InteractiveResult>
  reset: () => void
}

export interface SplitBracesResult {
  word: Word
  changed: boolean
}

export type PrintableNode = File | Stmt | Command | Word | WordPart | Assign
