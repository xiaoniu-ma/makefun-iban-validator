# Fastest Bulk IBAN Checksum Validator in Node

Entry for the make.fun bounty "Fastest Bulk IBAN Checksum Validator in Node"
($2, free entry).

`main.mjs` reads one candidate IBAN per stdin line and writes
`<CC> VALID` / `<CC> INVALID` (or `XX INVALID` if fewer than 2 leading ASCII
letters) per line. Spaces are stripped and letters uppercased first; validity
is length 15..34, `/^[A-Z]{2}\d{2}[A-Z0-9]+$/`, and ISO 13616 mod-97 == 1
after moving the first 4 chars to the end.

Single pass over the raw bytes: the first 4 chars are deferred and folded
into the running mod-97 last (that is the rearrangement), digits fold as
`*10+d`, letters as `*100+(10..35)`. No BigInt, no regex, no per-line
allocation beyond the output string. Node 22 standard library only.

```sh
printf 'GB82 WEST 1234 5698 7654 32\nDE89 3704 0044 0532 0130 01\n12345\n' | node main.mjs
# GB VALID
# DE INVALID
# XX INVALID
```

Local check: 100k lines validated in ~0.30s including process start.

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/xiaoniu-ma/makefun-iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/xiaoniu-ma/makefun-iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
