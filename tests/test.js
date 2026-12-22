import assert from 'node:assert/strict';
import * as vig from '../js/vigenere.js';
import * as auto from '../js/autokey.js';
import * as ext from '../js/extended-vigenere.js';
import * as pf from '../js/playfair.js';
import * as aff from '../js/affine.js';
import * as hill from '../js/hill.js';

function check(label, c, plain, key, expected, back = plain) {
  assert.equal(c.encrypt(plain, key), expected);
  assert.equal(c.decrypt(expected, key), back);
  console.log('LULUS', label);
}
check('Vigenere', vig, 'ATTACKATDAWN', 'LEMON', 'LXFOPVEFRNHR');
check('Autokey', auto, 'ATTACKATDAWN', 'QUEENLY', 'QNXEPVYTWTWP');
check('Playfair', pf, 'HIDETHEGOLDINTHETREESTUMP', 'PLAYFAIR EXAMPLE', 'BMODZBXDNABEKUDMUIXMMOUVIF', 'HIDETHEGOLDINTHETREXESTUMP');
check('Affine', aff, 'AFFINECIPHER', { a: 5, b: 8 }, 'IHHWVCSWFRCP');
check('Hill 2x2', hill, 'HELP', { n: 2, matrix: '3 3 2 5' }, 'HIAT');
check('Hill 3x3', hill, 'ACT', { n: 3, matrix: '6 24 1 13 16 10 20 17 15' }, 'POH');

for (const n of [4, 5, 6]) {
  const matrix = Array(n * n).fill(0);
  for (let i = 0; i + 1 < n; i += 2) {
    matrix[i * n + i] = 3;
    matrix[i * n + i + 1] = 3;
    matrix[(i + 1) * n + i] = 2;
    matrix[(i + 1) * n + i + 1] = 5;
  }
  if (n % 2) matrix[n * n - 1] = 1;
  const key = { n, matrix: matrix.join(' ') };
  const plain = 'CRYPTOGRAPHY';
  const padded = plain + 'X'.repeat((n - (plain.length % n)) % n);
  assert.equal(hill.decrypt(hill.encrypt(plain, key), key), padded);
  console.log(`LULUS Hill ${n}x${n}`);
}

assert.deepEqual([...ext.encrypt(Uint8Array.from([65, 66, 67]), 'K')], [140, 141, 142]);
const all = Uint8Array.from({ length: 1024 }, (_, i) => i);
assert.deepEqual(ext.decrypt(ext.encrypt(all, 'kunci é'), 'kunci é'), all);
console.log('LULUS Extended Vigenere (vektor manual + biner 1024 byte)');

assert.throws(() => vig.encrypt('A', '123'));
assert.throws(() => auto.encrypt('A', ''));
assert.throws(() => ext.encrypt(all, ''));
assert.throws(() => pf.encrypt('A', ''));
assert.throws(() => aff.encrypt('A', { a: 13, b: 1 }));
assert.throws(() => hill.encrypt('AB', { n: 2, matrix: '2 4 2 4' }));
console.log('LULUS penolakan kunci tidak valid');
