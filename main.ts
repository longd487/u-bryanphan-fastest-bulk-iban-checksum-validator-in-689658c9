import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const name = readdirSync('/input')[0];
const buf = readFileSync('/input/' + name);
const n = buf.length;
// answers are at most 11 bytes per line; lines <= n/1 + 1
let out = Buffer.allocUnsafe(Math.max(64, n + 16));
let op = 0;
// rearranged number = body digits then the 6 head digits; 10^6 mod 97 = 27
const VALID = Buffer.from(' VALID\n'), INVALID = Buffer.from(' INVALID\n');
let i = 0;
while (i < n) {
  // one line: scan to LF
  let cnt = 0;          // non-space char count
  let c0 = 0, c1 = 0;   // first two upper-cased bytes
  let head = 0;         // mod-97 value of first 4 chars (6 digits)
  let body = 0;         // running value for chars from 5th on
  let bad = 0;
  while (i < n) {
    let b = buf[i++];
    if (b === 10) break;
    if (b === 32) continue;
    if (b >= 97 && b <= 122) b -= 32;
    cnt++;
    if (cnt === 1) { c0 = b; if (b < 65 || b > 90) bad = 1; head = (b - 55) % 97; continue; }
    if (cnt === 2) { c1 = b; if (b < 65 || b > 90) bad = 1; head = (head * 100 + (b - 55)) % 97; continue; }
    if (cnt <= 4) { // check digits must be digits
      if (b < 48 || b > 57) bad = 1;
      head = (head * 10 + (b - 48)) % 97;
      continue;
    }
    if (b >= 48 && b <= 57) {
      body = body * 10 + (b - 48);
    } else if (b >= 65 && b <= 90) {
      body = body * 100 + (b - 55);
    } else { bad = 1; continue; }
    if (body > 10000000) body %= 97;
  }
  const ccOk = c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90;
  if (op + 11 > out.length) { const nb = Buffer.allocUnsafe(out.length * 2); out.copy(nb); out = nb; }
  if (!ccOk) {
    out[op++] = 88; out[op++] = 88;
    INVALID.copy(out, op); op += 9;
  } else {
    out[op++] = c0; out[op++] = c1;
    const ok = !bad && cnt >= 15 && cnt <= 34 && ((body % 97) * 27 + head) % 97 === 1;
    const w = ok ? VALID : INVALID;
    w.copy(out, op); op += w.length;
  }
}
writeFileSync('/output/' + name.replace(/\.in$/, '.out'), out.subarray(0, op));
