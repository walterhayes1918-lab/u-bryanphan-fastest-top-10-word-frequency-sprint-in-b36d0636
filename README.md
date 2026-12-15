# Fastest Top-10 Word Frequency Sprint in Node

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/walterhayes1918-lab/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/walterhayes1918-lab/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Reads UTF-8 ASCII text (lowercase words `a-z` separated by whitespace) from
`/input/<id>.in` and writes the top 10 most frequent words to
`/output/<id>.out`, one per line as `<word> <count>`, sorted by count
descending then word lexicographically ascending. With no `/input/*.in`
files present it reads stdin and writes stdout instead.

Method: one synchronous `Buffer` read, byte-level scanning, and a custom
open-addressing hash table keyed by `(offset, length)` into the buffer so no
per-word string is allocated. Only the top 10 are maintained; the distinct
set is never fully sorted. Node standard library only.

Run: `node main.ts`
