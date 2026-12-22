import { clean, toNum, toChar } from './vigenere.js';

const gcd = (x, y) => (y ? gcd(y, x % y) : Math.abs(x));

export function modInverse(a) {
  for (let x = 1; x < 26; x++) if ((((a * x) % 26) + 26) % 26 === 1) return x;
  throw new Error(`${a} tidak memiliki invers modulo 26.`);
}

function check({ a, b }) {
  if (![a, b].every((v) => /^-?\d+$/.test(String(v).trim()))) throw new Error('a dan b harus bilangan bulat.');
  const na = Number(a) % 26, nb = Number(b) % 26;
  if (gcd(na, 26) !== 1) throw new Error('FPB(a, 26) harus 1. Contoh a: 1,3,5,7,9,11,15,17,19,21,23,25.');
  return [na, nb];
}

export function encrypt(text, key) {
  const [a, b] = check(key);
  return [...clean(text)].map((c) => toChar(a * toNum(c) + b)).join('');
}

export function decrypt(text, key) {
  const [a, b] = check(key);
  const inv = modInverse(a);
  return [...clean(text)].map((c) => toChar(inv * (toNum(c) - b))).join('');
}
