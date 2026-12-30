---
"sh-syntax": patch
---

Update `mvdan.cc/sh/v3` to v3.15.0. AST nodes gain the new upstream fields (`WhileClause.braces`/`short`, `ForClause.foreach`/`short`, `RepeatClause.short`, `WordIter.lparen`/`rparen`, `CaseItem.lparen`), and parser/printer behavior picks up the upstream fixes, including heredoc and comment handling.
