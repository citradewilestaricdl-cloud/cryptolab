import { clean, toNum, toChar } from './vigenere.js';
import { modInverse } from './affine.js';

const mod = (v) => ((v % 26) + 26) % 26;
// Minor: hapus baris r dan kolom c
const minor = (m, r, c) => m.filter((_, i) => i !== r).map((row) => row.filter((_, j) => j !== c));
const det = (m) => m.length === 1 ? m[0][0]
  : m[0].reduce((sum, v, j) => sum + (-1) ** j * v * det(minor(m, 0, j)), 0);

// "3 3 2 5" -> [[3,3],[2,5]] (diisi per baris)
export function parseMatrix({ n, matrix }) {
  const parts = matrix.trim().split(/[\s,;]+/);
  if (parts.length !== n * n || !parts.every((p) => /^-?\d+$/.test(p)))
    throw new Error(`Matriks ${n}x${n} memerlukan tepat ${n * n} bilangan bulat.`);
  return Array.from({ length: n }, (_, r) => parts.slice(r * n, r * n + n).map((v) => mod(Number(v))));
}

// Invers = det^-1 * adjoin (mod 26)
export function inverse(m) {
  let d;
  try { d = modInverse(mod(det(m))); }
  catch { throw new Error('Matriks tidak punya invers mod 26 (FPB(det, 26) harus 1).'); }
  return m.map((row, r) => row.map((_, c) => mod(d * (-1) ** (r + c) * det(minor(m, c, r)))));
}

// Setiap blok dianggap vektor kolom: hasil = M x blok
function multiply(text, m) {
  let out = '';
  for (let i = 0; i < text.length; i += m.length)
    for (const row of m)
      out += toChar(row.reduce((sum, v, j) => sum + v * toNum(text[i + j]), 0));
  return out;
}

export function encrypt(text, key) {
  const m = parseMatrix(key);
  inverse(m); // tolak kunci yang tidak bisa didekripsi
  let s = clean(text);
  while (s.length % m.length) s += 'X';
  return multiply(s, m);
}

export function decrypt(text, key) {
  const inv = inverse(parseMatrix(key));
  const s = clean(text);
  if (s.length % inv.length) throw new Error(`Panjang ciphertext harus kelipatan ${inv.length}.`);
  return multiply(s, inv);
}
