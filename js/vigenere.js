// Fungsi bantu alfabet (dipakai juga oleh cipher lain)
export const clean = (text) => text.replace(/[^A-Za-z]/g, '').toUpperCase(); // buang selain A-Z
export const toNum = (ch) => ch.charCodeAt(0) - 65;                          // A=0 ... Z=25
export const toChar = (n) => String.fromCharCode((((n % 26) + 26) % 26) + 65);

export function checkKey(key) {
  if (!/^[A-Za-z ]+$/.test(key) || !clean(key)) throw new Error('Kunci harus berisi huruf A-Z (spasi boleh).');
  return clean(key);
}

function run(text, key, sign) {
  const k = checkKey(key);
  return [...clean(text)].map((c, i) => toChar(toNum(c) + sign * toNum(k[i % k.length]))).join('');
}
export const encrypt = (text, key) => run(text, key, 1);
export const decrypt = (text, key) => run(text, key, -1);
