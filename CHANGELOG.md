# sh-syntax

## 0.8.9

### Patch Changes

- [#195](https://github.com/un-ts/sh-syntax/pull/195) [`fca0bd3`](https://github.com/un-ts/sh-syntax/commit/fca0bd37cf73a086e36ca83b75c4b2701927fa29) Thanks [@jjloneman](https://github.com/jjloneman)! - `variant` now accepts a shell's name as well as a `LangVariant` value: `bash`, `bats`, `dash`, `mksh`, `posix`, `sh` or `zsh`, the names `mvdan/sh` accepts, so `parse(text, { variant: 'zsh' })` works. The new `LangVariantNames` map and `LangVariantName` type export them. An unknown name throws an `InputError`, as an unknown value does.
  
  Every `LangVariant` member is now typed as a literal (`1`, `2`, `4`, `8`, `16`, `32`) instead of `number`, so `variant` no longer accepts an arbitrary `number` at compile time. Code that passes `LangVariant.LangZsh` and the like is unaffected, and nothing changes at run time.

## 0.8.8

### Patch Changes

- [#190](https://github.com/un-ts/sh-syntax/pull/190) [`25fe734`](https://github.com/un-ts/sh-syntax/commit/25fe734e4ac1491075f7611f6eac7e31c90c3acb) Thanks [@renovate](https://github.com/apps/renovate)! - Update `mvdan.cc/sh/v3` to v3.15.0. AST nodes gain the new upstream fields (`WhileClause.braces`/`short`, `ForClause.foreach`/`short`, `RepeatClause.short`, `WordIter.lparen`/`rparen`, `CaseItem.lparen`), and parser/printer behavior picks up the upstream fixes, including heredoc and comment handling.

## 0.8.7

### Patch Changes

- [#185](https://github.com/un-ts/sh-syntax/pull/185) [`7df9dae`](https://github.com/un-ts/sh-syntax/commit/7df9daebdb7765ce4f0421bd468775d5d83164d9) Thanks [@JounQin](https://github.com/JounQin)! - Add `createInteractiveParser()` for REPL-style chunked parsing. Each `write(chunk)` returns the statements completed by that chunk, the unconsumed trailing text, and whether it is incomplete.

- [#187](https://github.com/un-ts/sh-syntax/pull/187) [`ac975ad`](https://github.com/un-ts/sh-syntax/commit/ac975ad4365d834013044ff54f48978d21ab68cd) Thanks [@JounQin](https://github.com/JounQin)! - Update `mvdan.cc/sh/v3` to a pinned commit containing the parser nesting limit, `BraceExp` walk support, heredoc/Interactive fixes, and current AST fields. AST heredoc redirects now expose `closePos`, and split brace expansions retain their brace positions. Deeper JS/WASM transport handling, including the nesting limit's practical ceiling, remains tracked in [#188](https://github.com/un-ts/sh-syntax/issues/188).

## 0.8.6

### Patch Changes

- [#180](https://github.com/un-ts/sh-syntax/pull/180) [`8c770b7`](https://github.com/un-ts/sh-syntax/commit/8c770b7125e82c7caa7a3239a507e9f7f817c3a9) Thanks [@JounQin](https://github.com/JounQin)! - Expose stable error classes and codes. `ParseError` now extends `ShSyntaxError`/`SyntaxError` and reports `name: "ParseError"`; `InputError` extends `TypeError`; other syntax failures use `ShSyntaxError` with one of `SH_SYNTAX_LANGUAGE`, `SH_SYNTAX_PRINT`, or `SH_SYNTAX_SPLIT_BRACES`.

## 0.8.5

### Patch Changes

- [#176](https://github.com/un-ts/sh-syntax/pull/176) [`889d042`](https://github.com/un-ts/sh-syntax/commit/889d042143f29b99e28eaa85ea604b00b797ff12) Thanks [@JounQin](https://github.com/JounQin)! - Use a generated binary wire for AST transport, removing the JSON parser and `encoding/json` from the WASM path.

- [#173](https://github.com/un-ts/sh-syntax/pull/173) [`ac1cbee`](https://github.com/un-ts/sh-syntax/commit/ac1cbee65936396f1850912ed007bee4dfbda907) Thanks [@JounQin](https://github.com/JounQin)! - `print(ast)` now prints the current syntax tree, including edits made to its fields, instead of requiring `originalText`.

- [#178](https://github.com/un-ts/sh-syntax/pull/178) [`910c9a3`](https://github.com/un-ts/sh-syntax/commit/910c9a3dcae3edb9063f6e2f89f9bf77f277b796) Thanks [@JounQin](https://github.com/JounQin)! - `print(node)` now prints printable syntax subtrees: files, statements, commands, words, word parts, and assigns. File output keeps its trailing newline; subtree output does not.

- [#179](https://github.com/un-ts/sh-syntax/pull/179) [`fec2d3f`](https://github.com/un-ts/sh-syntax/commit/fec2d3f0151653702b00be9780a3f1be3658a0cd) Thanks [@JounQin](https://github.com/JounQin)! - Add `splitBraces(word)` returning `{ word, changed }` to split brace expressions into `BraceExp` parts for analysis. `changed` is true when mvdan processed brace syntax, even if no `BraceExp` remains. The returned word keeps its original source span. Split literals lack source positions, while composite `BraceExp` bounds may be derived from retained children and serialized. The printer cannot render `BraceExp`; such trees are rejected explicitly.

## 0.8.4

### Patch Changes

- [#163](https://github.com/un-ts/sh-syntax/pull/163) [`6235123`](https://github.com/un-ts/sh-syntax/commit/6235123ddb24eb39d65fa12f5d3e5f6a453e1d20) Thanks [@JounQin](https://github.com/JounQin)! - Add `init()` to load the WASM runtime explicitly and cache it. The async `parse` and `print` APIs initialize automatically. `init()` now rejects when the Go program fails to start instead of reporting success and leaking an unhandled rejection. The browser entry now uses the same `init()` plus async API without top-level await.

- [#162](https://github.com/un-ts/sh-syntax/pull/162) [`532ecab`](https://github.com/un-ts/sh-syntax/commit/532ecabf5aa3a22e6dfc35a5b0498d2ac654c142) Thanks [@JounQin](https://github.com/JounQin)! - Add `createSourceIndex`, which converts the AST's UTF-8 byte offsets to UTF-16 code-unit offsets for JavaScript string slicing.

- [#167](https://github.com/un-ts/sh-syntax/pull/167) [`68f9c6c`](https://github.com/un-ts/sh-syntax/commit/68f9c6c45725949be534c09d3afee4c8b84ae2bb) Thanks [@JounQin](https://github.com/JounQin)! - Move the synchronous API to the `sh-syntax/sync` entry (Node and browser top-level await variants; workerd has no sync variant and fails at build/import time) and keep the root entry async-only. The old `parseSync` / `printSync` names are now `parse` / `print` from `sh-syntax/sync`.

- [#168](https://github.com/un-ts/sh-syntax/pull/168) [`dcbe443`](https://github.com/un-ts/sh-syntax/commit/dcbe443029f49d0a4d58a42cb539782bb6ee0eaa) Thanks [@JounQin](https://github.com/JounQin)! - Surface Go startup failures from both async `init()` and the synchronous `sh-syntax/sync` processor instead of leaking an unhandled rejection.

- [#160](https://github.com/un-ts/sh-syntax/pull/160) [`a3227de`](https://github.com/un-ts/sh-syntax/commit/a3227de6330c6fb3231ad55dffb4ad2e7545a7b4) Thanks [@JounQin](https://github.com/JounQin)! - Add enter/exit visitors to `walk`: a function is the `enter` phase, an object may pair optional `enter` with required `exit`, and visitors receive `(node, parent, prop, index)`. Returning `false` from `enter` skips a node's children; returning `false` from `exit` stops the walk.

- [#164](https://github.com/un-ts/sh-syntax/pull/164) [`94ee1ab`](https://github.com/un-ts/sh-syntax/commit/94ee1ab847388d1bffac0bbfc294778add9046ae) Thanks [@JounQin](https://github.com/JounQin)! - Add a dedicated `workerd` entry that imports the bundled `main.wasm` as a compiled module and exports the same async `init` / `parse` / `print` API. `getProcessor` now also accepts a compiled `WebAssembly.Module`.

## 0.8.3

### Patch Changes

- [#157](https://github.com/un-ts/sh-syntax/pull/157) [`d326627`](https://github.com/un-ts/sh-syntax/commit/d326627425ffe78b087699bac596721b560415b6) Thanks [@JounQin](https://github.com/JounQin)! - Keep the vendored Go runtime in bundled builds by pointing `sideEffects` at
  `vendors/wasm_exec.cjs` instead of the renamed `vendors/wasm_exec.js`.

## 0.8.2

### Patch Changes

- [#155](https://github.com/un-ts/sh-syntax/pull/155) [`ac466ec`](https://github.com/un-ts/sh-syntax/commit/ac466ec137a1720adc27385fb589951ae32991f3) Thanks [@JounQin](https://github.com/JounQin)! - Build WASM with standard Go instead of TinyGo. The standard Go GC removes the
  `-gc=leaking` memory growth that made long-running synchronous parsing unsafe. The
  binary is larger; a fresh runtime has higher startup cost, although async reuse amortizes it.
  `wasm-opt -Oz` is used to trim the final artifact. The async processor now reuses one Go runtime and serializes
  calls, so it no longer pays WASM instantiation cost per call. That runtime retains the Go heap
  high-water mark for the processor lifetime; memory stays bounded but does not shrink after a
  large parse. The internal
  `process` ABI changed, so `main.wasm` must match the package version.

## 0.8.1

### Patch Changes

- [#148](https://github.com/un-ts/sh-syntax/pull/148) [`84a41e5`](https://github.com/un-ts/sh-syntax/commit/84a41e518afaff0f95fba3f6414d2c548ffb0ffc) Thanks [@renovate](https://github.com/apps/renovate)! - Update `mvdan.cc/sh/v3` to 3.14.1 and expose the new `ParamExp` fields
  `globSubst`, `rcExpand`, and `split`, and refresh the Go/TinyGo toolchain.

## 0.8.0

### Minor Changes

- [#145](https://github.com/un-ts/sh-syntax/pull/145) [`8f2c8c6`](https://github.com/un-ts/sh-syntax/commit/8f2c8c61c21acba5569741ae342a6cec83c0ff58) Thanks [@JounQin](https://github.com/JounQin)! - Return the full shell syntax tree and keep printing source text.

  ### Breaking changes
  - Node.js >=18 is required.

  - The AST is no longer Go-shaped. Fields are lowerCamelCase and node
    positions are explicit: use `node.type`, `start`/`end`, and
    `{ offset, line, column }` objects instead of `Pos`/`End`, `Stmts`,
    `Cmd`, `Parts`, `Value`, and the other Go field names.
  - `ParseError` / `IParseError` fields are renamed from Go style:
    `Filename` → `filename`, `Incomplete` → `incomplete`, `Text` → `text`,
    and `Pos` → `pos`.
  - Operator-valued fields (`op`) now use the upstream numeric enum values instead
    of display strings. Typed constants such as `RedirOperator`,
    `CaseOperator`, `ProcOperator`, and `BinAritOperator` are exported.
  - `Word.Lit` is gone; use `parts`. `File.Last` is now `lastComments`.
  - `print(ast)` without `originalText` is no longer supported and throws a
    `TypeError`. Printing an edited AST is deferred to a follow-up; the AST is
    currently a parse result, not a second input format.

  ### Features
  - `parse()` now returns every node and field from `mvdan.cc/sh`'s syntax
    package instead of only positions. The tree is plain JSON-compatible data:
    every node has `type`, `start`, and `end`; fields use lowerCamelCase; and
    position fields are `{ offset, line, column }` objects.
  - Add a `walk()` helper for the typed tree; use `node.type` instead of a
    node-type helper.
  - Public AST types are a discriminated union: `BaseNode` plus literal
    `type` fields, with `Node`, `Command`, `WordPart`, `Loop`,
    `ArithmExpr`, and `TestExpr` unions so `node.type` narrows in TypeScript.
  - `print()` continues to format source text. `print(ast, { originalText })`
    and `processor(ast, { originalText })` remain accepted for tooling
    compatibility, but the AST is deliberately ignored and `originalText` is
    formatted.
  - `getProcessor()` caches the compiled WebAssembly module, uses
    `compileStreaming()` for `application/wasm` responses, accepts
    `Buffer`/`BufferSource`/`Response`/response-like sources, and instantiates a
    fresh runtime per call.
  - Add `parseSync()` and `printSync()` for bounded synchronous work, plus
    `getProcessorSync()` for preloaded WASM bytes or a synchronous loader.
    Long-lived processes should use the async APIs; the TinyGo leaking GC means
    unbounded synchronous loops accumulate memory.
  - Positions recovered by `recoverErrors` now expose `recovered: true`.

## 0.7.0

### Minor Changes

- [#143](https://github.com/un-ts/sh-syntax/pull/143) [`ea9643f`](https://github.com/un-ts/sh-syntax/commit/ea9643f2669b810da3589c995098a075d94e2650) Thanks [@celluj34](https://github.com/celluj34)! - Add a `simplify` print option to remove redundant shell syntax.

## 0.6.0

### Minor Changes

- [#136](https://github.com/un-ts/sh-syntax/pull/136) [`ecd5eb7`](https://github.com/un-ts/sh-syntax/commit/ecd5eb71a3ba47862b183746f15ca52d410d2272) Thanks [@jjloneman](https://github.com/jjloneman)! - Add zsh dialect support by rebuilding the WASM against a newer `mvdan/sh`:

  - Rebuild `main.wasm` against `mvdan/sh` v3.13.1 (was v3.11.0) and expose the `zsh` `LangVariant`.
  - Valid zsh such as `${0:A:h:h}` now parses and prints instead of erroring with `ternary operator missing ? before :`.

  **Breaking:** `LangVariant` is now a bit-flag enum (`1 << iota`) to match `mvdan/sh` v3.13, so every numeric value changed. Code using the exported `LangVariant` constants is unaffected; only code passing raw variant numbers needs updating:

  - `LangBash`: `0` → `1`
  - `LangPOSIX`: `1` → `2`
  - `LangMirBSDKorn`: `2` → `4`
  - `LangBats`: `3` → `8`
  - `LangZsh`: _(new)_ → `16`
  - `LangAuto`: `4` → `32`

### Patch Changes

- [#138](https://github.com/un-ts/sh-syntax/pull/138) [`2aa922b`](https://github.com/un-ts/sh-syntax/commit/2aa922bcfe789ee6f0f19ecb44e623a2c3ab1fb9) Thanks [@JounQin](https://github.com/JounQin)! - Fix `File.Stmts` JSON field name to match the `mvdan/sh` syntax library, correcting a serialization mismatch between the WASM runtime and TypeScript types.

- [#139](https://github.com/un-ts/sh-syntax/pull/139) [`eea166d`](https://github.com/un-ts/sh-syntax/commit/eea166d9150ae488cb1c3c2a29f40d2098f96dba) Thanks [@JounQin](https://github.com/JounQin)! - Remove unused `tslib` from dependencies.

## 0.5.8

### Patch Changes

- [#124](https://github.com/un-ts/sh-syntax/pull/124) [`a000d0a`](https://github.com/un-ts/sh-syntax/commit/a000d0a4aa3642d3cd29b1f1c27c7fd05427dcde) Thanks [@JounQin](https://github.com/JounQin)! - fix: remove buggy `module-sync` exports field

## 0.5.7

### Patch Changes

- [#119](https://github.com/un-ts/sh-syntax/pull/119) [`7c19ba8`](https://github.com/un-ts/sh-syntax/commit/7c19ba840f160428cbb163b28cfb46aa09d12170) Thanks [@JounQin](https://github.com/JounQin)! - fix(types): node `Buffer` should be supported

## 0.5.6

### Patch Changes

- [`5636672`](https://github.com/un-ts/sh-syntax/commit/5636672233a01ae51eeef4cebf156237971a1da1) Thanks [@JounQin](https://github.com/JounQin)! - chore: remove `browser` entry

## 0.5.5

### Patch Changes

- [#114](https://github.com/un-ts/sh-syntax/pull/114) [`c500f6d`](https://github.com/un-ts/sh-syntax/commit/c500f6dfd9e12370904dcf00917a53363491d77f) Thanks [@JounQin](https://github.com/JounQin)! - feat: support more ways to load `wasm` on browser

## 0.5.4

### Patch Changes

- [#111](https://github.com/un-ts/sh-syntax/pull/111) [`8b93f9a`](https://github.com/un-ts/sh-syntax/commit/8b93f9a3ed8297ec32256b9dfcec8ecf651d3ac7) Thanks [@JounQin](https://github.com/JounQin)! - fix: increase memory usage

## 0.5.3

### Patch Changes

- [#109](https://github.com/un-ts/sh-syntax/pull/109) [`e55d939`](https://github.com/un-ts/sh-syntax/commit/e55d939ab5ccf7d33ba13682a7ea553a994f8ae4) Thanks [@JounQin](https://github.com/JounQin)! - fix: block style comments are required for jsdoc

## 0.5.2

### Patch Changes

- [#107](https://github.com/un-ts/sh-syntax/pull/107) [`3152cd3`](https://github.com/un-ts/sh-syntax/commit/3152cd3debf4bc01eae1bd914aaaa905a4c8f975) Thanks [@JounQin](https://github.com/JounQin)! - feat: add new `LangVariant` option `LangAuto` although it's unsupported

## 0.5.1

### Patch Changes

- [#104](https://github.com/un-ts/sh-syntax/pull/104) [`ece2ff4`](https://github.com/un-ts/sh-syntax/commit/ece2ff4e852a34c38a2f1eef1222a63b7b5c11a0) Thanks [@JounQin](https://github.com/JounQin)! - feat: add new options `recoverErrors` and `singleLine` support

## 0.5.0

### Minor Changes

- [#97](https://github.com/un-ts/sh-syntax/pull/97) [`28d68ba`](https://github.com/un-ts/sh-syntax/commit/28d68ba10e72fa2e87afbae43949f39a03562e18) Thanks [@JounQin](https://github.com/JounQin)! - chore: housekeeping, bump `mvdan/sh` and `easyjson` deps, upgrade `go` to `v1.23`

### Patch Changes

- [#97](https://github.com/un-ts/sh-syntax/pull/97) [`28d68ba`](https://github.com/un-ts/sh-syntax/commit/28d68ba10e72fa2e87afbae43949f39a03562e18) Thanks [@JounQin](https://github.com/JounQin)! - fix: incorrect typing for `cjs` entry

## 0.4.2

### Patch Changes

- [#85](https://github.com/un-ts/sh-syntax/pull/85) [`e2d3165`](https://github.com/un-ts/sh-syntax/commit/e2d3165e90cf6728a1d986d8cbc38af8404fdb71) Thanks [@JounQin](https://github.com/JounQin)! - feat(deps): bump `mvdan/sh` and `tinygo`

## 0.4.1

### Patch Changes

- [`5760ee9`](https://github.com/un-ts/sh-syntax/commit/5760ee92111726ee2716000ca9e6a82e17d66e77) Thanks [@JounQin](https://github.com/JounQin)! - fix: better LangVariant typing for compatibility with mvdan-sh

## 0.4.0

### Minor Changes

- [`e13b13a`](https://github.com/un-ts/sh-syntax/commit/e13b13a93701f97268cb2c53cac67ab3b7a9ef30) Thanks [@JounQin](https://github.com/JounQin)! - fix: add a trailing 0 for bytes, this should fix several known issues

  feat: drop node 14 support

## 0.3.7

### Patch Changes

- [#52](https://github.com/un-ts/sh-syntax/pull/52) [`487fee4`](https://github.com/un-ts/sh-syntax/commit/487fee4b77c91e1e8c36dc979bbb94b340364d55) Thanks [@jlarmstrongiv](https://github.com/jlarmstrongiv)! - fix: check property existence before patching

## 0.3.6

### Patch Changes

- [`6c23285`](https://github.com/un-ts/sh-syntax/commit/6c23285060e8674b31d64479b1c4468e04fab557) Thanks [@JounQin](https://github.com/JounQin)! - chore: migrate to un-ts org

* [`ddf06b0`](https://github.com/un-ts/sh-syntax/commit/ddf06b035e32f6e4f83b253a5c61335021d9d144) Thanks [@JounQin](https://github.com/JounQin)! - chore: add donate and funding fields

## 0.3.5

### Patch Changes

- [#42](https://github.com/rx-ts/sh-syntax/pull/42) [`de46f55`](https://github.com/rx-ts/sh-syntax/commit/de46f557f99d6ab90108852793843e513c0d77f8) Thanks [@JounQin](https://github.com/JounQin)! - fix: print error for workaround

## 0.3.4

### Patch Changes

- [#40](https://github.com/rx-ts/sh-syntax/pull/40) [`fb92edf`](https://github.com/rx-ts/sh-syntax/commit/fb92edf1403aa87521aff2070522156edb580eab) Thanks [@JounQin](https://github.com/JounQin)! - fix: do not panic, return the error instead

## 0.3.3

### Patch Changes

- [#38](https://github.com/rx-ts/sh-syntax/pull/38) [`44ee9f9`](https://github.com/rx-ts/sh-syntax/commit/44ee9f9b274828a1dab167294a353170d1172e72) Thanks [@JounQin](https://github.com/JounQin)! - fix: print error info before panic

## 0.3.2

### Patch Changes

- [`6193518`](https://github.com/rx-ts/sh-syntax/commit/6193518c33f75f3d3d3c8284a436940f0efd1fa4) Thanks [@JounQin](https://github.com/JounQin)! - chore(deps): upgrade sh v3.5.1 and tinygo v0.23.0

## 0.3.1

### Patch Changes

- [`2645131`](https://github.com/rx-ts/sh-syntax/commit/2645131e8727b3a5c07efb58b0b0e28cfed5e2d8) Thanks [@JounQin](https://github.com/JounQin)! - fix: add main.wasm into exports

## 0.3.0

### Minor Changes

- [#26](https://github.com/rx-ts/sh-syntax/pull/26) [`7ed3de3`](https://github.com/rx-ts/sh-syntax/commit/7ed3de30d24fe1c16a9427f848b7a5e36774df1d) Thanks [@JounQin](https://github.com/JounQin)! - feat: upgrade go 1.18 and deps

* [#26](https://github.com/rx-ts/sh-syntax/pull/26) [`7ed3de3`](https://github.com/rx-ts/sh-syntax/commit/7ed3de30d24fe1c16a9427f848b7a5e36774df1d) Thanks [@JounQin](https://github.com/JounQin)! - feat: print with text directly

## 0.2.1

### Patch Changes

- [`04be352`](https://github.com/rx-ts/sh-syntax/commit/04be352916ec9527d39b07ca7ad3c41a203d9f9e) Thanks [@JounQin](https://github.com/JounQin)! - fix: types field should always come first

## 0.2.0

### Minor Changes

- [`d81883f`](https://github.com/rx-ts/sh-syntax/commit/d81883f20437f2259cdc5ef9f1c0b9f11269c59f) Thanks [@JounQin](https://github.com/JounQin)! - feat: use tinygo to decrease wasm file size

## 0.1.4

### Patch Changes

- [#15](https://github.com/rx-ts/sh-syntax/pull/15) [`174f66c`](https://github.com/rx-ts/sh-syntax/commit/174f66c58174006b2e6ec82a0591e645c1bc5650) Thanks [@JounQin](https://github.com/JounQin)! - fix: use global Go to store text due to go.argv limitation

## 0.1.3

### Patch Changes

- [`b652c1a`](https://github.com/rx-ts/sh-syntax/commit/b652c1ac86073f00773ff925c0bc42bd368f1419) Thanks [@JounQin](https://github.com/JounQin)! - fix: add main/module field for compatibility

## 0.1.2

### Patch Changes

- [`af7c8ad`](https://github.com/rx-ts/sh-syntax/commit/af7c8ad0df82424854669e4fbbddcc35a84d87bb) Thanks [@JounQin](https://github.com/JounQin)! - fix: do not stringify ast for now

## 0.1.1

### Patch Changes

- [#11](https://github.com/rx-ts/sh-syntax/pull/11) [`19e755d`](https://github.com/rx-ts/sh-syntax/commit/19e755d4600bb6b60dc6733506296d80283cd3b3) Thanks [@JounQin](https://github.com/JounQin)! - feat: use nanoid as uid

## 0.1.0

### Minor Changes

- [#8](https://github.com/rx-ts/sh-syntax/pull/8) [`c3c9aaa`](https://github.com/rx-ts/sh-syntax/commit/c3c9aaa050b777afe603f4fedfce035eb569944a) Thanks [@JounQin](https://github.com/JounQin)! - feat: support parse as AST

## 0.0.2

### Patch Changes

- [#6](https://github.com/rx-ts/sh-syntax/pull/6) [`3ed45c3`](https://github.com/rx-ts/sh-syntax/commit/3ed45c37d2278043e7847d837155a35014c4e7b9) Thanks [@JounQin](https://github.com/JounQin)! - feat: add parse error details

## 0.0.1

### Patch Changes

- [#4](https://github.com/rx-ts/sh-syntax/pull/4) [`047bd6b`](https://github.com/rx-ts/sh-syntax/commit/047bd6bd70707e8f5c33d98922669bc3b9324cc2) Thanks [@JounQin](https://github.com/JounQin)! - fix: support usage in browser
