// Bekerja pada byte (0-255), sehingga aman untuk file biner
function run(bytes, key, sign) {
  if (!key) throw new Error('Kunci tidak boleh kosong.');
  const k = new TextEncoder().encode(key);
  // Uint8Array otomatis melakukan mod 256, termasuk untuk nilai negatif
  return Uint8Array.from(bytes, (b, i) => b + sign * k[i % k.length]);
}
export const encrypt = (bytes, key) => run(bytes, key, 1);
export const decrypt = (bytes, key) => run(bytes, key, -1);
