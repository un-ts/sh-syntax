---
"sh-syntax": minor
---

`variant` now accepts a shell's name as well as a `LangVariant` value: `bash`, `bats`, `dash`, `mksh`, `posix`, `sh` or `zsh`, the names `mvdan/sh` accepts, so `parse(text, { variant: 'zsh' })` works. The new `LangVariantNames` map and `LangVariantName` type export them. An unknown name throws an `InputError`, as an unknown value does.

Every `LangVariant` member is now typed as a literal (`1`, `2`, `4`, `8`, `16`, `32`) instead of `number`, so `variant` no longer accepts an arbitrary `number` at compile time. Code that passes `LangVariant.LangZsh` and the like is unaffected, and nothing changes at run time.
