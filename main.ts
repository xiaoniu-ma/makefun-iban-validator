// Fastest Bulk IBAN Checksum Validator (ISO 13616 mod-97), pure Node (entrypoint: node main.ts).
// One candidate per stdin line -> "<CC> VALID" / "<CC> INVALID" / "XX INVALID".
// Single pass over the raw bytes: spaces skipped, letters upper-cased on the
// fly, mod-97 accumulated in chunks so no BigInt and no per-line allocation
// beyond the output string. The first 4 chars are deferred (they move to the
// end for the checksum), so the body is folded first, then the head.
import { readFileSync } from 'node:fs';

const buf = readFileSync(0);
const out = [];
let start = 0;

for (let i = 0; i <= buf.length; i++) {
  if (i !== buf.length && buf[i] !== 10) continue;
  // Line is buf[start..i); a final empty segment is just the trailing \n.
  if (!(i === buf.length && start === i)) out.push(check(start, i));
  start = i + 1;
}
process.stdout.write(out.join('\n') + (out.length ? '\n' : ''));

function check(s, e) {
  // Collect the stripped, uppercased chars; track format while scanning.
  let len = 0;          // stripped length
  let cc0 = 0, cc1 = 0; // country letters (char codes), 0 if absent
  let head = '';        // first 4 stripped chars, deferred for mod-97
  let mod = 0;          // running mod-97 of the rearranged number
  let ok = true;

  for (let i = s; i < e; i++) {
    let c = buf[i];
    if (c === 32 || c === 9 || c === 13) continue;      // strip space/tab/CR
    if (c >= 97 && c <= 122) c -= 32;                   // uppercase
    const isLetter = c >= 65 && c <= 90;
    const isDigit = c >= 48 && c <= 57;
    if (!isLetter && !isDigit) ok = false;
    if (len === 0) cc0 = isLetter ? c : 0;
    else if (len === 1) cc1 = isLetter ? c : 0;
    else if (len === 2 || len === 3) { if (!isDigit) ok = false; }
    if (len < 4) head += String.fromCharCode(c);
    else mod = fold(mod, c, isLetter);
    len++;
  }
  // Fold the deferred head (chars 0..3) last: that is the rearrangement.
  for (let i = 0; i < head.length; i++) {
    const c = head.charCodeAt(i);
    mod = fold(mod, c, c >= 65 && c <= 90);
  }
  if (!cc0 || !cc1) return 'XX INVALID';
  const cc = String.fromCharCode(cc0, cc1);
  const valid = ok && len >= 15 && len <= 34 && mod === 1;
  return cc + (valid ? ' VALID' : ' INVALID');
}

// Append one IBAN char to the running value: digit -> *10+d,
// letter -> *100+(10..35). mod stays < 97*100, exact in a double.
function fold(mod, c, isLetter) {
  return isLetter ? (mod * 100 + (c - 55)) % 97 : (mod * 10 + (c - 48)) % 97;
}
