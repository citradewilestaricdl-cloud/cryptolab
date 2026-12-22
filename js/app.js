import * as vigenere from './vigenere.js';
import * as autokey from './autokey.js';
import * as extended from './extended-vigenere.js';
import * as playfair from './playfair.js';
import * as affine from './affine.js';
import * as hill from './hill.js';
import { readBytes, download, toBase64, fromBase64 } from './file-handler.js';

const $ = (id) => document.getElementById(id);
const textKey = '<label for="key">Kunci</label><input id="key" autocomplete="off">';

function defaultHillMatrix(n) {
  const matrix = Array(n * n).fill(0);
  for (let i = 0; i + 1 < n; i += 2) {
    matrix[i * n + i] = 3;
    matrix[i * n + i + 1] = 3;
    matrix[(i + 1) * n + i] = 2;
    matrix[(i + 1) * n + i + 1] = 5;
  }
  if (n % 2) matrix[n * n - 1] = 1;
  return matrix.join(' ');
}

const ciphers = {
  vigenere: { name: 'Vigenere Standard', mod: vigenere, desc: 'Kunci diulang, modulo 26.', keys: textKey },
  autokey: { name: 'Auto-Key Vigenere', mod: autokey, desc: 'Kunci awal disambung dengan plaintext.', keys: textKey },
  extended: { name: 'Extended Vigenere', mod: extended, desc: '256 byte. Hasil enkripsi teks ditampilkan sebagai Base64.', keys: textKey },
  playfair: { name: 'Playfair', mod: playfair, desc: 'Matriks 5x5, J digabung ke I.', keys: textKey },
  affine: { name: 'Affine', mod: affine, desc: 'C = (aP + b) mod 26.',
    keys: '<label for="a">a</label><input id="a" value="5"><label for="b">b</label><input id="b" value="8">' },
  hill: { name: 'Hill', mod: hill, desc: 'C = K x P mod 26, padding X.',
    keys: '<label for="n">Ukuran matriks</label><select id="n">' +
      '<option value="2">2 x 2</option><option value="3">3 x 3</option><option value="4">4 x 4</option>' +
      '<option value="5">5 x 5</option><option value="6">6 x 6</option></select>' +
      '<label for="matrix">Matriks contoh (otomatis berubah mengikuti ukuran; isi per baris)</label><input id="matrix" value="3 3 2 5">' +
      '<label for="pad">Jumlah X padding yang dibuang saat dekripsi</label><input id="pad" type="number" min="0" max="1" value="0">' },
};

let current = 'vigenere';
let result = null; // { data, name }

function notify(text, isError = false) {
  $('message').textContent = text;
  $('message').className = isError ? 'error' : '';
}

function clearResult() {
  result = null;
  $('output').value = '';
  $('copy').disabled = $('download').disabled = true;
  notify('');
}

function select(id) {
  current = id;
  const c = ciphers[id];
  $('title').textContent = c.name;
  $('desc').textContent = c.desc;
  $('keys').innerHTML = c.keys;
  if (id === 'hill') {
    $('n').onchange = () => {
      const n = Number($('n').value);
      $('matrix').value = defaultHillMatrix(n);
      $('pad').max = String(n - 1);
      $('pad').value = '0';
      clearResult();
    };
    $('pad').max = String(Number($('n').value) - 1);
  }
  document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('active', b.dataset.id === id));
  clearResult();
}

const getKey = () =>
  current === 'affine' ? { a: $('a').value, b: $('b').value }
  : current === 'hill' ? { n: Number($('n').value), matrix: $('matrix').value }
  : $('key').value;

async function process(action) {
  clearResult();
  try {
    const id = current, key = getKey(), file = $('file').files[0];
    const cipher = ciphers[id].mod;
    let data, shown, note = 'Selesai.';

    if (id === 'extended') {
      let bytes;
      if (file) bytes = await readBytes(file);
      else {
        if (!$('input').value) throw new Error('Input masih kosong.');
        bytes = action === 'encrypt' ? new TextEncoder().encode($('input').value) : fromBase64($('input').value);
      }
      if (!bytes.length) throw new Error('File kosong.');
      data = cipher[action](bytes, key);
      if (file) {
        shown = `(${data.length} byte diproses. Klik Download.)`;
      } else if (action === 'encrypt') {
        shown = toBase64(data);
        note = 'Teks diubah ke UTF-8, dienkripsi, lalu ditampilkan sebagai Base64. Download menyimpan byte mentah.';
      } else {
        try { shown = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(data); }
        catch { shown = '(Bukan teks UTF-8. Periksa kunci, atau Download sebagai file.)'; }
      }
    } else {
      const text = file ? await file.text() : $('input').value;
      if (!/[A-Za-z]/.test(text)) throw new Error('Input kosong atau tidak mengandung huruf A-Z.');
      data = shown = cipher[action](text, key);
      if (id === 'playfair' && action === 'decrypt')
        note = 'X/Q sisipan sengaja dipertahankan karena bisa saja huruf asli. Hapus manual sesuai konteks. J tampil sebagai I.';
      if (id === 'hill' && action === 'encrypt') {
        const added = data.length - cipher.decrypt(data, key).replace(/X+$/, '').length;
        const count = (key.n - (text.match(/[A-Za-z]/g).length % key.n)) % key.n;
        $('pad').value = count;
        note = `Padding ditambahkan: ${count} huruf X.` + (added > count ? ' Plaintext asli juga berakhiran X.' : '');
      }
      if (id === 'hill' && action === 'decrypt') {
        const count = Number($('pad').value);
        if (!Number.isInteger(count) || count < 0 || count >= key.n || !data.endsWith('X'.repeat(count)))
          throw new Error('Jumlah padding tidak cocok dengan hasil dekripsi.');
        data = shown = data.slice(0, data.length - count);
        note = `${count} huruf X padding dibuang.`;
      }
    }

    let name = `hasil-${action}.txt`;
    if (file) {
      if (id !== 'extended') name = `${action}-${file.name}.txt`;
      else if (action === 'encrypt') name = `${file.name}.enc`;
      else name = file.name.endsWith('.enc') ? file.name.slice(0, -4) : `decrypted-${file.name}`;
    } else if (id === 'extended' && action === 'encrypt') name = 'ciphertext.bin';

    result = { data, name };
    $('output').value = shown;
    $('copy').disabled = id === 'extended' && Boolean(file);
    $('download').disabled = false;
    notify(note);
  } catch (error) {
    notify(error.message, true);
  }
}

for (const [id, c] of Object.entries(ciphers)) {
  const button = document.createElement('button');
  button.textContent = c.name;
  button.dataset.id = id;
  button.onclick = () => select(id);
  $('nav').append(button);
}

$('encrypt').onclick = () => process('encrypt');
$('decrypt').onclick = () => process('decrypt');
$('reset').onclick = () => {
  $('input').value = $('file').value = '';
  $('input').disabled = false;
  select(current);
};
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('output').value); notify('Hasil disalin.'); }
  catch { notify('Gagal menyalin. Salin manual dari kotak hasil.', true); }
};
$('download').onclick = () => result && download(result.data, result.name);
$('file').onchange = () => { $('input').disabled = $('file').files.length > 0; clearResult(); };
$('input').oninput = clearResult;
$('keys').oninput = (e) => { if (e.target.id !== 'pad') clearResult(); };

select(current);
