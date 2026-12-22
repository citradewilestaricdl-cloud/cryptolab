export const readBytes = async (file) => new Uint8Array(await file.arrayBuffer());

export function download(data, name) {
  const url = URL.createObjectURL(new Blob([data], { type: 'application/octet-stream' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function toBase64(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

export function fromBase64(text) {
  try { return Uint8Array.from(atob(text.replace(/\s/g, '')), (c) => c.charCodeAt(0)); }
  catch { throw new Error('Untuk dekripsi teks, masukkan ciphertext Base64 yang valid.'); }
}
