import { clean, toNum, toChar, checkKey } from './vigenere.js';

export function encrypt(text, key) {
  const plain = clean(text);
  const stream = checkKey(key) + plain; // kunci awal disambung plaintext
  return [...plain].map((c, i) => toChar(toNum(c) + toNum(stream[i]))).join('');
}

export function decrypt(text, key) {
  let stream = checkKey(key);
  let plain = '';
  [...clean(text)].forEach((c, i) => {
    const p = toChar(toNum(c) - toNum(stream[i]));
    plain += p;
    stream += p; // huruf yang baru didapat menjadi kunci berikutnya
  });
  return plain;
}
