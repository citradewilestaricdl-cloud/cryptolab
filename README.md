# CryptoLab

## Menjalankan (VS Code)
1. Ekstrak ZIP, lalu File > Open Folder > pilih folder `CryptoLab`.
2. Buka tab Extensions, pasang **Live Server** (Ritwick Dey).
3. Klik kanan `index.html` > **Open with Live Server**.
Jangan membuka lewat klik ganda: ES Modules diblokir pada `file://`.
Uji algoritma (opsional, perlu Node.js): `node tests/test.js`

## Cara pakai
Pilih algoritma > ketik teks atau unggah file > isi kunci > Encrypt/Decrypt > Copy/Download.
Tekan Reset untuk melepas file.

## Fungsi file
| File | Fungsi |
|---|---|
| index.html | Struktur halaman |
| css/style.css | Tampilan dan responsif |
| js/app.js | Navigasi, validasi input, tombol |
| js/vigenere.js | Vigenere dan fungsi bantu huruf |
| js/autokey.js | Plaintext autokey |
| js/extended-vigenere.js | Vigenere 256 byte |
| js/playfair.js | Matriks 5x5 dan pasangan huruf |
| js/affine.js | Affine dan invers modular |
| js/hill.js | Determinan, invers matriks, Hill |
| js/file-handler.js | Baca file, unduh, Base64 |
| tests/test.js, package.json | Pengujian dengan Node.js |
| assets/ | Cadangan untuk gambar/ikon |

## Asumsi
- Keluaran huruf kapital tanpa spasi. Kunci alfabet hanya huruf dan spasi.
- Playfair: huruf kembar dalam pasangan disisipi X (Q bila hurufnya X). Padding tidak dihapus otomatis.
- Hill: mendukung matriks 2x2 sampai 6x6, vektor kolom, matriks diisi per baris. Contoh matriks valid dibuat otomatis saat ukuran diganti. Jumlah padding terisi otomatis setelah enkripsi; bila ciphertext berasal dari sesi lain, isi jumlah padding secara manual.
- Extended: kunci dibaca sebagai byte UTF-8. Teks terenkripsi berupa Base64. File terenkripsi diberi akhiran `.enc`.
- Cipher alfabet membaca file sebagai teks; gunakan Extended untuk file biner.

## Contoh pengujian
| Cipher | Plaintext | Kunci | Ciphertext |
|---|---|---|---|
| Vigenere | ATTACKATDAWN | LEMON | LXFOPVEFRNHR |
| Autokey | ATTACKATDAWN | QUEENLY | QNXEPVYTWTWP |
| Extended | ABC | K | jI2O (byte 140,141,142) |
| Playfair | HIDETHEGOLDINTHETREESTUMP | PLAYFAIR EXAMPLE | BMODZBXDNABEKUDMUIXMMOUVIF |
| Affine | AFFINECIPHER | a=5, b=8 | IHHWVCSWFRCP |
| Hill 2x2 | HELP | 3 3 2 5 | HIAT |
| Hill 3x3 | ACT | 6 24 1 13 16 10 20 17 15 | POH |
| Hill 4x4–6x6 | CRYPTOGRAPHY | Matriks contoh otomatis | Round-trip diuji dengan padding |

Hitung manual:
- Vigenere: A(0)+L(11)=11=L.
- Extended: 65+75=140.
- Affine: F=5, (5*5+8) mod 26 = 7 = H.
- Hill: HE=(7,4): 3*7+3*4=33, mod 26=7=H; 2*7+5*4=34, mod 26=8=I.

Skenario lain:
| Uji | Harapan |
|---|---|
| Input kosong | Pesan error |
| Kunci 123 (Vigenere), a=13 (Affine), matriks 2 4 2 4 (Hill) | Ditolak |
| Unggah .txt, enkripsi, unduh, dekripsi | Kembali ke huruf hasil normalisasi |
| Unggah gambar di Extended, enkripsi, unduh, dekripsi .enc | File identik dengan asli |
