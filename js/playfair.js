import { clean, checkKey } from './vigenere.js';

// Matriks 5x5 disimpan sebagai string 25 huruf (tanpa J)
export function makeSquare(key) {
  const letters = (checkKey(key) + 'ABCDEFGHIKLMNOPQRSTUVWXYZ').replace(/J/g, 'I');
  return [...new Set(letters)].join('');
}

// Huruf kembar dalam satu pasangan disisipi X (atau Q bila hurufnya X)
export function makePairs(text) {
  const s = clean(text).replace(/J/g, 'I');
  const pairs = [];
  for (let i = 0; i < s.length; i++) {
    const a = s[i];
    let b = s[i + 1];
    if (b === undefined || b === a) b = a === 'X' ? 'Q' : 'X';
    else i++;
    pairs.push(a + b);
  }
  return pairs;
}

function transform(pairs, key, shift) {
  const sq = makeSquare(key);
  return pairs.map(([a, b]) => {
    const i = sq.indexOf(a), j = sq.indexOf(b);
    let r1 = Math.floor(i / 5), c1 = i % 5, r2 = Math.floor(j / 5), c2 = j % 5;
    if (r1 === r2) { c1 = (c1 + shift) % 5; c2 = (c2 + shift) % 5; }       // sebaris
    else if (c1 === c2) { r1 = (r1 + shift) % 5; r2 = (r2 + shift) % 5; }  // sekolom
    else [c1, c2] = [c2, c1];                                             // persegi panjang
    return sq[r1 * 5 + c1] + sq[r2 * 5 + c2];
  }).join('');
}

export const encrypt = (text, key) => transform(makePairs(text), key, 1);

export function decrypt(text, key) {
  const s = clean(text);
  const pairs = s.match(/../g) || [];
  if (s.length % 2 || s.includes('J') || pairs.some(([a, b]) => a === b))
    throw new Error('Ciphertext Playfair harus genap, tanpa J, dan tanpa pasangan huruf kembar.');
  return transform(pairs, key, 4); // geser -1 sama dengan +4
}
