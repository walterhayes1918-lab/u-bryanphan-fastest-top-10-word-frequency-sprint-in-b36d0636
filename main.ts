// Fastest Top-10 Word Frequency Sprint
// Byte-level scan over a single Buffer + open-addressing hash table keyed by
// (offset, length) into that buffer, so no per-word string is ever allocated.
// Only the final top 10 are materialised; the distinct set is never sorted.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

function solve(buf) {
  const n = buf.length;
  if (n === 0) return "";

  // Capacity: power of two, sized from input length but capped so a huge
  // low-distinct input does not pay to zero an enormous table. Grows on demand.
  let cap = 1024;
  const guess = n >> 4; // ~one distinct word per 16 bytes as a first guess
  while (cap < guess && cap < 4194304) cap <<= 1;

  let mask = cap - 1;
  let hashes = new Uint32Array(cap);
  let offs = new Int32Array(cap);
  let lens = new Int32Array(cap); // 0 = empty slot (words are never empty)
  let counts = new Int32Array(cap);
  let distinct = 0;

  let i = 0;
  while (i < n) {
    // Skip whitespace (space, tab, LF, CR, VT, FF are all <= 32).
    while (i < n && buf[i] <= 32) i++;
    if (i >= n) break;
    const start = i;
    let h = 2166136261;
    while (i < n && buf[i] > 32) {
      h ^= buf[i];
      h = Math.imul(h, 16777619);
      i++;
    }
    const len = i - start;
    h ^= h >>> 16;
    h = Math.imul(h, 2246822519);
    h ^= h >>> 13;
    const hash = h >>> 0;

    let idx = hash & mask;
    for (;;) {
      const slotLen = lens[idx];
      if (slotLen === 0) {
        hashes[idx] = hash;
        offs[idx] = start;
        lens[idx] = len;
        counts[idx] = 1;
        distinct++;
        if (distinct * 10 > cap * 7) {
          // Grow: rehash into a table twice the size.
          const oldHashes = hashes, oldOffs = offs, oldLens = lens, oldCounts = counts;
          cap <<= 1;
          mask = cap - 1;
          hashes = new Uint32Array(cap);
          offs = new Int32Array(cap);
          lens = new Int32Array(cap);
          counts = new Int32Array(cap);
          for (let s = 0; s < oldLens.length; s++) {
            if (oldLens[s] === 0) continue;
            let j = oldHashes[s] & mask;
            while (lens[j] !== 0) j = (j + 1) & mask;
            hashes[j] = oldHashes[s];
            offs[j] = oldOffs[s];
            lens[j] = oldLens[s];
            counts[j] = oldCounts[s];
          }
        }
        break;
      }
      if (slotLen === len && hashes[idx] === hash) {
        const o = offs[idx];
        let k = 0;
        while (k < len && buf[o + k] === buf[start + k]) k++;
        if (k === len) {
          counts[idx]++;
          break;
        }
      }
      idx = (idx + 1) & mask;
    }
  }

  if (distinct === 0) return "";

  // Lexicographic compare of two words inside buf: <0, 0, >0.
  function cmpWord(o1, l1, o2, l2) {
    const m = l1 < l2 ? l1 : l2;
    for (let k = 0; k < m; k++) {
      const d = buf[o1 + k] - buf[o2 + k];
      if (d !== 0) return d;
    }
    return l1 - l2;
  }

  // Maintain only the top 10, kept sorted count desc, then word asc.
  const topOff = [];
  const topLen = [];
  const topCnt = [];
  for (let s = 0; s < cap; s++) {
    const len = lens[s];
    if (len === 0) continue;
    const cnt = counts[s];
    const off = offs[s];
    if (topCnt.length === 10) {
      const worstCnt = topCnt[9];
      if (cnt < worstCnt) continue;
      if (cnt === worstCnt && cmpWord(off, len, topOff[9], topLen[9]) > 0) continue;
    }
    let pos = topCnt.length;
    while (pos > 0) {
      const pc = topCnt[pos - 1];
      if (pc > cnt) break;
      if (pc === cnt && cmpWord(topOff[pos - 1], topLen[pos - 1], off, len) < 0) break;
      pos--;
    }
    const newLen = topCnt.length < 10 ? topCnt.length + 1 : 10;
    for (let t = newLen - 1; t > pos; t--) {
      topOff[t] = topOff[t - 1];
      topLen[t] = topLen[t - 1];
      topCnt[t] = topCnt[t - 1];
    }
    topOff[pos] = off;
    topLen[pos] = len;
    topCnt[pos] = cnt;
    topOff.length = newLen;
    topLen.length = newLen;
    topCnt.length = newLen;
  }

  let out = "";
  for (let t = 0; t < topCnt.length; t++) {
    out += buf.toString("utf8", topOff[t], topOff[t] + topLen[t]) + " " + topCnt[t] + "\n";
  }
  return out;
}

function main() {
  let inputs = null;
  try {
    inputs = readdirSync("/input").filter((name) => name.endsWith(".in"));
  } catch {
    inputs = null;
  }
  if (inputs !== null && inputs.length > 0) {
    mkdirSync("/output", { recursive: true });
    // Clear only the entries inside /output; never remove /output itself.
    for (const entry of readdirSync("/output")) {
      rmSync(join("/output", entry), { recursive: true, force: true });
    }
    inputs.sort();
    for (const name of inputs) {
      const id = name.slice(0, -3);
      const data = readFileSync(join("/input", name));
      writeFileSync(join("/output", id + ".out"), solve(data));
    }
    return;
  }
  const data = readFileSync(0);
  process.stdout.write(solve(data));
}

main();
