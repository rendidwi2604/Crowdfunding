# Pengujian Sistem (Black-Box, White-Box, & Blockchain Audit) — RuangBaik

Dokumen ini berisi rancangan pengujian sistem untuk aplikasi web **RuangBaik** (platform _crowdfunding_ berbasis Next.js, React, PostgreSQL, MetaMask, dan smart contract `Crowdfunding` di jaringan Ethereum Sepolia), yang terdiri atas:

- **Bagian I — Pengujian Black-Box**: Pengujian fungsional dari sisi pengguna/antarmuka (`BB-01` s.d. `BB-58`).
- **Bagian II — Pengujian White-Box (Basis Path Testing)**: Pengujian struktur logika internal untuk memetakan _flowgraph_, menghitung _cyclomatic complexity_ $V(G)$, dan menentukan _independent path_ (`WB-01` s.d. `WB-08`).
- **Bagian III — Pengujian Ketahanan & Transparansi Blockchain**: Pengujian langsung perilaku jaringan Ethereum Sepolia testnet (`11155111`) dan Sepolia Etherscan (`RS-01` s.d. `RS-05` dan `TR-01` s.d. `TR-04`).

---

## Bagian I — Pengujian Black-Box

### 1. Informasi Pengujian

| Atribut                  | Keterangan                                                                                                                                                                                                                                      |
| :----------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nama Aplikasi**        | RuangBaik                                                                                                                                                                                                                                       |
| **Metode Pengujian**     | _Black-Box Testing_ (Pengujian Fungsional, _Equivalence Partitioning_, dan _Boundary Value Analysis_)                                                                                                                                           |
| **Lingkungan Pengujian** | Browser Desktop/Mobile, Ekstensi MetaMask (Ethereum Sepolia Testnet, Chain ID `11155111`), Server Next.js, Database PostgreSQL                                                                                                                  |
| **Ruang Lingkup**        | Antarmuka pengguna (`UI`), validasi formulir, integrasi API (`/api/campaigns`, `/api/profiles`, `/api/campaigns/[id]/donations`, `/api/campaigns/[id]/withdrawals`), interaksi dompet MetaMask, dan transaksi smart contract `Crowdfunding.sol` |
| **Tanggal Pengujian**    | `_____________________` _(diisi saat eksekusi)_                                                                                                                                                                                                 |
| **Penguji**              | `_____________________` _(diisi saat eksekusi)_                                                                                                                                                                                                 |

---

## 2. Daftar Modul yang Diuji

| Kode Modul | Nama Modul / Fitur                                                 | Referensi Use Case / Alur     |
| :--------: | :----------------------------------------------------------------- | :---------------------------- |
|  **M01**   | Eksplorasi Kampanye, Pencarian, Filter, Pengurutan, dan Bookmark   | `UC01`, `UC02`, `UC12`        |
|  **M02**   | Koneksi & Manajemen Dompet MetaMask                                | `UC04`, `F01`                 |
|  **M03**   | Pendaftaran & Pembaruan Identitas Wallet                           | `UC05`, `F02`                 |
|  **M04**   | Pembuatan & Penerbitan Kampanye serta Pemulihan Metadata           | `UC06`, `UC14`, `F03`         |
|  **M05**   | Detail Kampanye & Donasi ETH Testnet                               | `UC03`, `UC07`, `F04`         |
|  **M06**   | Pencairan Dana Bertahap oleh Pembuat Kampanye                      | `UC09`, `F05`                 |
|  **M07**   | Riwayat Donasi, Riwayat Pencairan, dan Penelusuran Etherscan       | `UC08`, `UC10`, `UC15`, `F06` |
|  **M08**   | Dashboard Aktivitas Saya                                           | `UC11`                        |
|  **M09**   | Navigasi, Carousel Cerita, dan Modal Informasi/FAQ                 | `UI`                          |
|  **M10**   | Penanganan Kegagalan Koneksi/Konfigurasi API & Aksesabilitas Modal | `B14`                         |

---

## 3. Skenario Pengujian Black-Box

### M01 — Eksplorasi Kampanye, Pencarian, Filter, Pengurutan, dan Bookmark

| ID Uji    | Fitur / Skenario                                                  | Prakondisi & Langkah Pengujian                                                                                           | Hasil yang Diharapkan                                                                                                                                                                                                                                                      | Hasil Aktual | Status                        |
| :-------- | :---------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :---------------------------- |
| **BB-01** | Memuat daftar kampanye awal                                       | Buka halaman utama aplikasi (`/`).                                                                                       | Indikator `Memuat kampanye dari Sepolia…` muncul sementara, lalu daftar kartu kampanye tampil lengkap dengan foto, kategori, badge durasi (`<N> hari lagi` / `Berakhir` / `Pernah dicairkan`), penggalang, judul, dana terkumpul, persentase progress bar, dan target ETH. |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-02** | Filter berdasarkan kategori                                       | Klik tab kategori `Lingkungan`, lalu coba `Pendidikan`, `Kemanusiaan`, `Kesehatan`, dan kembali ke `Semua`.              | Daftar kampanye langsung menyaring sesuai kategori yang dipilih; tab `Semua` menampilkan seluruh kampanye yang tersedia.                                                                                                                                                   |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-03** | Pencarian kampanye (kata kunci cocok)                             | Klik tombol `Filter`, lalu ketik kata kunci yang ada pada judul, nama komunitas, atau lokasi kampanye.                   | Hanya kampanye yang judul, `organizer`, atau `location`-nya mengandung kata kunci (tidak peka huruf besar/kecil) yang ditampilkan.                                                                                                                                         |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-04** | Pencarian kampanye (kata kunci tidak ditemukan)                   | Klik tombol `Filter`, lalu ketik kata kunci acak yang tidak cocok dengan kampanye mana pun (mis. `xyz123tidakada`).      | Tampil _empty state_ `Belum ada kampanye di sini.` beserta tombol `Lihat semua kampanye` untuk mereset filter.                                                                                                                                                             |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-05** | Pengurutan kampanye (`Segera berakhir` & `Paling banyak didanai`) | Klik tombol `Filter`, ubah pilihan dropdown `Urutkan` menjadi `Segera berakhir`, lalu ubah ke `Paling banyak didanai`.   | Pada `Segera berakhir`, kampanye terurut dari tenggat terdekat; pada `Paling banyak didanai`, kampanye terurut dari persentase pendanaan tertinggi ke terendah.                                                                                                            |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-06** | Menandai & memfilter kampanye tersimpan (_bookmark_)              | Klik ikon bookmark pada satu kartu kampanye, lalu klik tombol ikon bookmark di toolbar (`Tampilkan kampanye tersimpan`). | Ikon bookmark pada kartu menjadi aktif (`Hapus dari tersimpan`), dan daftar hanya menampilkan kampanye yang ditandai.                                                                                                                                                      |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-07** | Filter tersimpan saat belum ada bookmark                          | Pastikan tidak ada kampanye yang di-bookmark, lalu aktifkan `Tampilkan kampanye tersimpan`.                              | Tampil _empty state_ `Belum ada kampanye di sini.` dengan pesan `Simpan kampanye dengan menekan ikon bookmark.` dan tombol `Lihat semua kampanye`.                                                                                                                         |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-08** | Reset bookmark saat halaman dimuat ulang                          | Tandai satu kampanye dengan bookmark, lalu muat ulang (_refresh_) tab browser.                                           | Karena bookmark hanya disimpan di _state_ tab (tanpa `localStorage`), daftar bookmark kembali kosong setelah halaman dimuat ulang.                                                                                                                                         |              | `[ ] Valid` `[ ] Tidak Valid` |

---

### M02 — Koneksi & Manajemen Dompet MetaMask

| ID Uji    | Fitur / Skenario                                             | Prakondisi & Langkah Pengujian                                                                             | Hasil yang Diharapkan                                                                                                                                                         | Hasil Aktual | Status                        |
| :-------- | :----------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :---------------------------- |
| **BB-09** | Koneksi dompet tanpa ekstensi MetaMask                       | Gunakan browser tanpa ekstensi MetaMask, klik `Hubungkan wallet` → `Hubungkan MetaMask`.                   | Muncul pesan kesalahan `MetaMask belum ditemukan. Instal ekstensi MetaMask atau buka melalui browser MetaMask.` dan tautan `Belum punya MetaMask?`.                           |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-10** | Koneksi dompet MetaMask berhasil (jaringan Sepolia)          | Klik `Hubungkan wallet` → `Hubungkan MetaMask`, pilih akun pada jendela MetaMask dan setujui izin koneksi. | Modal tertutup, muncul notifikasi toast `Dompet terhubung ke Ethereum Sepolia.`, dan tombol header menampilkan alamat singkat wallet serta saldo ETH.                         |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-11** | Penolakan izin koneksi di MetaMask                           | Klik `Hubungkan wallet` → `Hubungkan MetaMask`, lalu klik _Cancel / Reject_ di pop-up MetaMask.            | Koneksi dibatalkan dan tampil pesan kesalahan `Permintaan dibatalkan di dompet. Anda dapat mencoba lagi.`                                                                     |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-12** | Otomatis minta perpindahan jaringan jika bukan Sepolia       | Setel MetaMask ke jaringan selain Sepolia (mis. Ethereum Mainnet), lalu klik `Hubungkan MetaMask`.         | MetaMask menampilkan permintaan pergantian jaringan ke `Sepolia` (`0xaa36a7`). Jika disetujui, wallet terhubung ke Sepolia; jika ditolak, muncul pesan pembatalan.            |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-13** | Salin alamat dompet pada modal dompet                        | Dalam kondisi terhubung, klik tombol wallet di header → klik tombol alamat singkat (`0x…`).                | Alamat lengkap wallet tersalin ke _clipboard_ dan muncul toast `Alamat dompet disalin.`                                                                                       |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-14** | Ganti akun MetaMask melalui modal dompet                     | Klik tombol wallet di header → klik `Ganti akun MetaMask`, lalu pilih akun berbeda di MetaMask.            | Alamat singkat dan saldo ETH di header serta modal dompet diperbarui sesuai akun baru yang dipilih.                                                                           |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-15** | Putuskan koneksi dompet dari website                         | Klik tombol wallet di header → klik `Putuskan koneksi`.                                                    | State wallet dihapus, modal tertutup, tombol header kembali menjadi `Hubungkan wallet`, dan muncul toast `Dompet diputuskan dari website.`                                    |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-16** | Perubahan akun atau jaringan langsung dari ekstensi MetaMask | Dalam kondisi wallet terhubung, ubah akun aktif atau pindah jaringan langsung dari ekstensi MetaMask.      | Aplikasi mendeteksi `accountsChanged`/`chainChanged`, menghapus koneksi wallet di website, dan menampilkan toast `Akun atau jaringan berubah. Hubungkan kembali dompet Anda.` |              | `[ ] Valid` `[ ] Tidak Valid` |

---

### M03 — Pendaftaran & Pembaruan Identitas Wallet

| ID Uji    | Fitur / Skenario                                              | Prakondisi & Langkah Pengujian                                                                                                                        | Hasil yang Diharapkan                                                                                                                                                                                                                                                           | Hasil Aktual | Status                        |
| :-------- | :------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------- | :---------------------------- |
| **BB-17** | Visibilitas tombol daftar identitas wallet                    | Bandingkan tampilan halaman saat wallet belum terhubung dan setelah wallet terhubung.                                                                 | Tombol melayang `Daftarkan identitas wallet` di pojok kanan bawah hanya muncul ketika wallet sudah terhubung.                                                                                                                                                                   |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-18** | Validasi nama yayasan/komunitas terlalu pendek (< 3 karakter) | Buka `Daftarkan identitas wallet`, isi `Nama yayasan / komunitas` dengan `AB` (2 karakter), lalu submit.                                              | Formulir menolak pengiriman (validasi HTML `minLength={3}` / pesan `Nama harus 3–100 karakter dan keterangan maksimal 500 karakter.`).                                                                                                                                          |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-19** | Validasi batas panjang keterangan singkat (> 500 karakter)    | Buka `Daftarkan identitas wallet`, isi nama valid, coba masukkan lebih dari 500 karakter pada `Keterangan singkat`.                                   | Input dibatasi maksimal 500 karakter (`maxLength={500}`) dan API menolak jika melebihi batas.                                                                                                                                                                                   |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-20** | Pendaftaran identitas wallet berhasil (tanpa biaya gas)       | Isi nama 3–100 karakter (mis. `Yayasan Tangerang Peduli`), isi bio opsional, klik `Tandatangani dan daftarkan`, lalu tanda tangani pesan di MetaMask. | MetaMask hanya meminta _Signature_ (bukan transaksi ETH/gas). Setelah disetujui, modal tertutup, muncul toast `Identitas Yayasan Tangerang Peduli berhasil dikaitkan dengan wallet.`, dan nama terdaftar muncul dengan ikon terverifikasi pada kampanye milik address tersebut. |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-21** | Pembaruan identitas wallet yang sudah terdaftar               | Buka kembali `Daftarkan identitas wallet` dengan wallet yang sama, ubah nama/keterangan, lalu tanda tangani di MetaMask.                              | Data profil di PostgreSQL terbarui (_upsert_) dan nama penggalang pada daftar/detail kampanye milik address tersebut ikut diperbarui.                                                                                                                                           |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-22** | Pembatalan tanda tangan profil di MetaMask                    | Isi formulir identitas dengan data valid, klik `Tandatangani dan daftarkan`, lalu tolak permintaan tanda tangan di MetaMask.                          | Penyimpanan dibatalkan dan tampil pesan `Permintaan dibatalkan di dompet. Anda dapat mencoba lagi.`                                                                                                                                                                             |              | `[ ] Valid` `[ ] Tidak Valid` |

---

### M04 — Pembuatan & Penerbitan Kampanye serta Pemulihan Metadata

| ID Uji    | Fitur / Skenario                                                           | Prakondisi & Langkah Pengujian                                                                                                                                                                                                       | Hasil yang Diharapkan                                                                                                                                                                                                                                                                                | Hasil Aktual | Status                        |
| :-------- | :------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :---------------------------- |
| **BB-23** | Membuka form buat kampanye saat wallet belum terhubung                     | Tanpa menghubungkan wallet, klik `Mulai galang dana`.                                                                                                                                                                                | Modal menampilkan ajakan `Setiap cerita dimulai dari satu koneksi.` dan tombol `Hubungkan wallet`. Setelah berhasil connect, tampilan otomatis diarahkan kembali ke formulir pembuatan kampanye.                                                                                                     |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-24** | Validasi judul kampanye kurang dari 8 karakter                             | Isi judul dengan `Bantu` (5 karakter) dan lengkapi field lain dengan valid, lalu submit.                                                                                                                                             | Pengiriman ditolak dengan validasi minimal 8 karakter (`Judul minimal 8 karakter.`).                                                                                                                                                                                                                 |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-25** | Validasi cerita kampanye kurang dari 40 karakter                           | Isi judul valid, isi cerita hanya 20 karakter, dan lengkapi field lain dengan valid, lalu submit.                                                                                                                                    | Pengiriman ditolak dengan validasi minimal 40 karakter (`Cerita minimal 40 karakter.`).                                                                                                                                                                                                              |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-26** | Validasi nominal target dana tidak valid (`0`, negatif, atau > 18 desimal) | Masukkan target dana `0`, `-1`, `1000001`, atau `0.1234567890123456789` (19 desimal), lalu submit.                                                                                                                                   | Pengiriman ditolak dengan pesan validasi nominal (`Gunakan angka dengan maksimal 18 desimal.` atau `Jumlah harus lebih dari 0 dan maksimal 1.000.000 ETH.`).                                                                                                                                         |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-27** | Validasi batas waktu di masa lalu / terlalu dekat (< 60 detik)             | Pilih tanggal/waktu `Batas waktu` yang sudah lewat atau kurang dari 1 menit dari waktu sekarang, lalu submit.                                                                                                                        | Pengiriman ditolak oleh atribut `min` HTML atau pesan `Pilih batas waktu di masa depan.`                                                                                                                                                                                                             |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-28** | Upload foto sampul dengan format/ukuran tidak valid                        | Pilih tab `Upload gambar`, lalu unggah file `.pdf`/`.gif` atau file gambar JPG/PNG berukuran `> 1 MB`.                                                                                                                               | Muncul pesan error `Pilih file JPG, PNG, atau WebP maksimal 1 MB.` dan input file dibersihkan.                                                                                                                                                                                                       |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-29** | Foto sampul mode URL dikosongkan vs diisi URL HTTPS valid / Google imgres  | Uji 1: Kosongkan input `URL gambar HTTPS`. Uji 2: Isi URL `https://...` gambar valid atau link Google `/imgres?imgurl=https://...`.                                                                                                  | Uji 1: Kampanye memakai gambar bawaan `/images/community.jpg`. Uji 2: Pratinjau tampil dan URL gambar tersimpan dengan benar.                                                                                                                                                                        |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-30** | Upload foto sampul JPG/PNG/WebP valid (≤ 1 MB)                             | Pilih tab `Upload gambar`, unggah file JPG/PNG/WebP berukuran ≤ 1 MB.                                                                                                                                                                | Muncul pratinjau foto sampul dan tombol `Hapus gambar` tersedia.                                                                                                                                                                                                                                     |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-31** | Pembuatan kampanye baru hingga terbit penuh                                | Pastikan wallet memiliki ETH Sepolia cukup. Isi seluruh field valid, klik `Terbitkan kampanye di Sepolia`, konfirmasikan transaksi `createCampaign` di MetaMask, tunggu konfirmasi Sepolia, lalu tanda tangani metadata di MetaMask. | Transaksi on-chain berhasil, metadata tersimpan ke PostgreSQL, modal tertutup, muncul toast `Kampanye berhasil diterbitkan. Saatnya mengajak lebih banyak orang!`, dan kampanye baru tampil di daftar utama.                                                                                         |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-32** | Penolakan transaksi `createCampaign` di MetaMask                           | Isi formulir valid, klik `Terbitkan kampanye di Sepolia`, lalu klik _Reject_ saat konfirmasi transaksi kontrak di MetaMask.                                                                                                          | Muncul pesan `Permintaan dibatalkan di dompet. Anda dapat mencoba lagi.`, tidak ada transaksi on-chain maupun metadata yang tersimpan.                                                                                                                                                               |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-33** | Pemulihan penyimpanan metadata setelah transaksi kontrak sukses (`UC14`)   | Lakukan `createCampaign` sampai transaksi Sepolia sukses, lalu klik _Reject_ saat MetaMask meminta tanda tangan metadata. Setelah itu klik tombol `Simpan metadata` dan setujui tanda tangan.                                        | Saat tanda tangan ditolak, muncul kotak `Transaksi kampanye sudah berhasil.` dengan tautan Etherscan dan tombol `Simpan metadata` (input formulir dinonaktifkan agar tidak membuat transaksi baru). Saat `Simpan metadata` diklik dan ditandatangani, kampanye terbit tanpa transaksi kontrak ulang. |              | `[ ] Valid` `[ ] Tidak Valid` |

---

### M05 — Detail Kampanye & Donasi ETH Testnet

| ID Uji    | Fitur / Skenario                                                        | Prakondisi & Langkah Pengujian                                                                                                                                    | Hasil yang Diharapkan                                                                                                                                                                                                                                   | Hasil Aktual | Status                        |
| :-------- | :---------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------- | :---------------------------- |
| **BB-34** | Membuka modal detail kampanye                                           | Klik judul, gambar, atau tombol `Beri dukungan` pada salah satu kartu kampanye.                                                                                   | Modal `Sebuah cerita. Sebuah harapan.` terbuka menampilkan gambar, kategori, lokasi, judul, penggalang, tautan address Etherscan, tab cerita/donasi/pencairan, progress pendanaan, `Total dicairkan`, dan `Saldo tersedia`.                             |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-35** | Upaya donasi saat wallet belum terhubung                                | Buka detail kampanye aktif dalam kondisi belum terhubung wallet.                                                                                                  | Panel kanan menampilkan tombol `Hubungkan wallet`. Mengkliknya mengarahkan ke modal koneksi dompet dan mengembalikan ke detail kampanye setelah terhubung.                                                                                              |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-36** | Pemilihan nominal preset dan input manual donasi                        | Klik tombol preset `0.01 ETH`, `0.05 ETH`, `0.1 ETH`, lalu ketik angka manual (mis. `0.005`).                                                                     | Input nominal donasi terisi sesuai tombol preset yang dipilih (dengan status terpilih pada tombol) dan dapat diubah secara manual.                                                                                                                      |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-37** | Validasi nominal donasi tidak valid (`0`, negatif, huruf, > 18 desimal) | Masukkan nominal `0`, `-0.1`, `abc`, atau angka dengan 19 digit desimal, lalu klik `Donasi sekarang`.                                                             | Transaksi tidak dikirim ke MetaMask dan muncul pesan kesalahan validasi nominal (`Gunakan angka dengan maksimal 18 desimal.` atau `Jumlah harus lebih dari 0 dan maksimal 1.000.000 ETH.`).                                                             |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-38** | Validasi saldo wallet tidak mencukupi                                   | Masukkan nominal donasi lebih besar dari saldo ETH Sepolia di wallet, lalu klik `Donasi sekarang`.                                                                | Muncul pesan `Saldo dompet belum cukup untuk donasi ini.` sebelum memicu transaksi ke MetaMask.                                                                                                                                                         |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-39** | Donasi ETH testnet berhasil                                             | Pada kampanye aktif (belum melewati tenggat), masukkan nominal valid sesuai saldo (mis. `0.01`), klik `Donasi sekarang`, dan konfirmasikan transaksi di MetaMask. | Setelah terkonfirmasi di Sepolia, jumlah `ETH terkumpul`, persentase progress bar, dan `Saldo tersedia` bertambah; saldo wallet berkurang; tab otomatis pindah ke `Riwayat dukungan`; dan muncul toast `Donasi terkonfirmasi di Sepolia. Terima kasih!` |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-40** | Donasi pada kampanye yang sudah berakhir                                | Buka detail kampanye yang tenggat waktunya sudah lewat (`0 hari lagi`).                                                                                           | Formulir dan tombol donasi tidak ditampilkan pada panel kanan.                                                                                                                                                                                          |              | `[ ] Valid` `[ ] Tidak Valid` |

---

### M06 — Pencairan Dana Bertahap oleh Pembuat Kampanye

| ID Uji    | Fitur / Skenario                                                             | Prakondisi & Langkah Pengujian                                                                                                                                                                         | Hasil yang Diharapkan                                                                                                                                                                                                                                                                | Hasil Aktual | Status                        |
| :-------- | :--------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :---------------------------- |
| **BB-41** | Visibilitas panel pencairan bagi bukan pembuat kampanye                      | Hubungkan wallet yang berbeda dari `creator` kampanye, lalu buka detail kampanye tersebut.                                                                                                             | Bagian `Cairkan bertahap` tidak ditampilkan pada panel kanan.                                                                                                                                                                                                                        |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-42** | Status tombol pencairan sebelum target tercapai dan sebelum tenggat berakhir | Hubungkan wallet `creator`, buka kampanye yang belum mencapai target (`raised < target`) dan masih aktif (`daysLeft > 0`).                                                                             | Bagian `Cairkan bertahap` tampil dengan pesan `Pencairan tersedia setelah target tercapai atau tenggat berakhir.` dan tombol pencairan dalam keadaan nonaktif (_disabled_).                                                                                                          |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-43** | Validasi nominal pencairan melebihi saldo tersedia                           | Pada kampanye milik sendiri yang sudah layak cair (`raised >= target` atau tenggat berakhir) dengan `Saldo tersedia > 0`, isi nominal lebih besar dari `Saldo tersedia`, lalu klik tombol `Cairkan`.   | Muncul pesan `Nominal pencairan melebihi saldo kampanye yang tersedia.` dan transaksi tidak dikirim.                                                                                                                                                                                 |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-44** | Pencairan dana bertahap (sebagian saldo) berhasil                            | Pada kampanye milik sendiri yang sudah mencapai target (atau tenggat berakhir), masukkan nominal sebagian dari `Saldo tersedia` (mis. `0.01`), klik `Cairkan 0,01 ETH`, dan konfirmasikan di MetaMask. | Transaksi `withdrawFunds` sukses, `Total dicairkan` bertambah sesuai nominal, `Saldo tersedia` berkurang, `ETH terkumpul` (`raised`) tetap tidak berkurang, saldo wallet creator bertambah, dan muncul toast `Dana berhasil dicairkan. TxHash dapat dilihat pada riwayat pencairan.` |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-45** | Pencairan dana setelah tenggat berakhir meski target tidak tercapai          | Gunakan kampanye milik sendiri yang tenggatnya sudah berakhir (`0 hari lagi`) dengan `raised < target` dan `Saldo tersedia > 0`, lalu lakukan pencairan.                                               | Pencairan tetap berhasil diproses oleh smart contract karena tenggat telah berakhir (sesuai aturan tanpa _refund_).                                                                                                                                                                  |              | `[ ] Valid` `[ ] Tidak Valid` |

---

### M07 — Riwayat Donasi, Riwayat Pencairan, dan Penelusuran Etherscan

| ID Uji    | Fitur / Skenario                                            | Prakondisi & Langkah Pengujian                                                                                                                                      | Hasil yang Diharapkan                                                                                                                                                                               | Hasil Aktual | Status                        |
| :-------- | :---------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :---------------------------- |
| **BB-46** | Menampilkan riwayat donasi kosong                           | Buka detail kampanye yang belum memiliki donasi, klik tab `Riwayat dukungan`.                                                                                       | Tampil pesan `Belum ada donasi.` setelah proses pemuatan selesai.                                                                                                                                   |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-47** | Menampilkan daftar riwayat donasi & tautan TxHash Etherscan | Buka detail kampanye yang sudah memiliki donasi, klik tab `Riwayat dukungan`, lalu klik tautan `Lihat TxHash` pada salah satu baris.                                | Daftar donasi tampil memuat alamat donatur singkat, tanggal/waktu, nominal ETH, dan tautan `Lihat TxHash` yang membuka halaman transaksi di `https://sepolia.etherscan.io/tx/<hash>` pada tab baru. |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-48** | Menampilkan riwayat pencairan kosong dan berisi data        | Buka detail kampanye, klik tab `Riwayat pencairan` sebelum dan sesudah ada pencairan dana.                                                                          | Sebelum ada pencairan tampil `Belum ada pencairan.`; setelah ada pencairan tampil alamat pembuat, tanggal/waktu, jumlah pencairan ETH, dan tautan `Lihat TxHash` ke Sepolia Etherscan.              |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-49** | Membuka tautan alamat penggalang ke Etherscan               | Pada modal detail kampanye, klik tautan alamat singkat penggalang di bawah nama komunitas.                                                                          | Terbuka tab baru menuju `https://sepolia.etherscan.io/address/<creator>`.                                                                                                                           |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-50** | Memuat riwayat lebih lama (paginasi cursor > 5.000 blok)    | Pada kampanye yang dibuat lebih dari 5.000 blok yang lalu, buka tab `Riwayat dukungan` atau `Riwayat pencairan`, lalu klik `Muat transaksi lebih lama` jika muncul. | API mengambil event pada rentang 5.000 blok sebelumnya menggunakan `cursor` dan menambahkan transaksi lebih lama ke daftar riwayat.                                                                 |              | `[ ] Valid` `[ ] Tidak Valid` |

---

### M08 — Dashboard Aktivitas Saya

| ID Uji    | Fitur / Skenario                                                    | Prakondisi & Langkah Pengujian                                                                                                                        | Hasil yang Diharapkan                                                                                                                                                                                                                                          | Hasil Aktual | Status                        |
| :-------- | :------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :---------------------------- |
| **BB-51** | Membuka `Aktivitas saya` saat wallet belum terhubung                | Klik `Aktivitas saya` di footer (atau menu mobile) saat wallet belum terhubung.                                                                       | Modal `Aktivitas saya` menampilkan _empty state_ `Kebaikanmu, dalam satu tempat.` dan tombol `Hubungkan wallet`.                                                                                                                                               |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-52** | Melihat daftar `Kampanye saya` dan `Tersimpan`                      | Hubungkan wallet yang memiliki kampanye dan telah menandai bookmark, buka `Aktivitas saya`, lalu bergantian klik tab `Kampanye saya` dan `Tersimpan`. | Tab `Kampanye saya` hanya menampilkan kampanye milik address wallet aktif beserta ringkasan `raised / target ETH · withdrawn ETH dicairkan`; tab `Tersimpan` menampilkan kampanye yang di-bookmark. Jika kosong, tampil pesan _empty state_ masing-masing tab. |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-53** | Navigasi dari baris kampanye di Dashboard ke Detail / Buat Kampanye | Pada modal `Aktivitas saya`, klik salah satu baris kampanye; uji juga klik tombol `Buat kampanye baru`.                                               | Mengklik baris kampanye langsung membuka modal detail kampanye tersebut; mengklik `Buat kampanye baru` membuka modal formulir pembuatan kampanye.                                                                                                              |              | `[ ] Valid` `[ ] Tidak Valid` |

---

### M09 — Navigasi, Carousel Cerita, dan Modal Informasi/FAQ

| ID Uji    | Fitur / Skenario                                    | Prakondisi & Langkah Pengujian                                                                                                                                           | Hasil yang Diharapkan                                                                                                                                                                        | Hasil Aktual | Status                        |
| :-------- | :-------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :---------------------------- |
| **BB-54** | Navigasi antar seksi & menu seluler responsif       | Uji klik tautan header (`Jelajahi kampanye`, `Cara kerja`, `Tentang kami`) pada desktop, lalu perkecil viewport ke ukuran mobile dan klik tombol menu (`Buka navigasi`). | Halaman menggulir ke seksi terkait (`#kampanye`, `#cara-kerja`, `#tentang`). Pada viewport mobile, drawer navigasi seluler terbuka memuat tautan seksi, `Aktivitas saya`, dan tombol wallet. |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-55** | Navigasi carousel cerita inspirasi (`RUANG CERITA`) | Pada bagian cerita inspirasi, klik tombol panah berikutnya, panah sebelumnya, dan titik indikator (`story-dots`).                                                        | Kartu cerita berganti antara `01` (`Bumi Kita`), `02` (`Ruang Belajar`), dan `03` (`Alirkan Kebaikan`) secara sinkron dengan indikator titik aktif.                                          |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-56** | Modal `Panduan & FAQ`, `Privasi`, dan `Ketentuan`   | Klik tombol `Apa itu?` / `Panduan & FAQ` / `Kenali cara kerjanya`, lalu uji klik item FAQ accordion; uji juga klik `Privasi` dan `Ketentuan` di footer.                  | Modal terbuka dengan judul dan konten yang sesuai (`Kebaikan, tanpa tanda tanya.`, `Privasi di RuangBaik`, `Ketentuan penggunaan`), dan setiap `<details>` FAQ dapat dibuka/tutup.           |              | `[ ] Valid` `[ ] Tidak Valid` |

---

### M10 — Penanganan Kegagalan Koneksi/Konfigurasi & Perilaku Modal

| ID Uji    | Fitur / Skenario                                                                 | Prakondisi & Langkah Pengujian                                                                                                                                        | Hasil yang Diharapkan                                                                                                     | Hasil Aktual | Status                        |
| :-------- | :------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------ | :----------- | :---------------------------- |
| **BB-57** | Penanganan kegagalan server / konfigurasi Sepolia tidak lengkap                  | Simulasikan `GET /api/campaigns` gagal atau environment variable belum diisi (`503`).                                                                                 | Halaman menampilkan banner kesalahan (`error-message`) dan tombol `Muat ulang` tanpa menampilkan data demo palsu (`B14`). |              | `[ ] Valid` `[ ] Tidak Valid` |
| **BB-58** | Penutupan modal via tombol `X`, klik luar area (_backdrop_), dan tombol `Escape` | Buka sembarang modal (mis. detail kampanye atau panduan), lalu uji tutup dengan 3 cara berbeda: tombol `X`, klik area gelap di luar modal, dan tekan tombol `Escape`. | Modal tertutup rapi pada ketiga cara tersebut dan pesan error sementara ter-reset.                                        |              | `[ ] Valid` `[ ] Tidak Valid` |

---

## 4. Rekapitulasi Hasil Pengujian

_(Tabel ini diisi setelah seluruh skenario pada Bagian 3 dieksekusi secara langsung pada aplikasi.)_

| Modul                                     | Jumlah Skenario | Valid | Tidak Valid | Belum Diuji |
| :---------------------------------------- | :-------------: | :---: | :---------: | :---------: |
| **M01** — Eksplorasi, Filter, & Bookmark  |        8        |   -   |      -      |      8      |
| **M02** — Koneksi & Manajemen Dompet      |        8        |   -   |      -      |      8      |
| **M03** — Identitas Wallet                |        6        |   -   |      -      |      6      |
| **M04** — Pembuatan Kampanye & Metadata   |       11        |   -   |      -      |     11      |
| **M05** — Detail Kampanye & Donasi        |        7        |   -   |      -      |      7      |
| **M06** — Pencairan Dana Bertahap         |        5        |   -   |      -      |      5      |
| **M07** — Riwayat Transaksi & Etherscan   |        5        |   -   |      -      |      5      |
| **M08** — Dashboard Aktivitas Saya        |        3        |   -   |      -      |      3      |
| **M09** — Navigasi, Carousel, & Informasi |        3        |   -   |      -      |      3      |
| **M10** — Kegagalan Koneksi & Modal       |        2        |   -   |      -      |      2      |
| **Total**                                 |     **58**      | **0** |    **0**    |   **58**    |

---

## 5. Catatan Prasyarat Eksekusi Uji

1. Pastikan `.env.local` telah terisi (`NEXT_PUBLIC_CONTRACT_ADDRESS`, `SEPOLIA_RPC_URL`, `DATABASE_URL`) dan skema PostgreSQL sudah diterapkan (`npm.cmd run db:push`).
2. Siapkan minimal **2 akun MetaMask** pada jaringan **Ethereum Sepolia Testnet** yang memiliki saldo **Sepolia ETH** untuk menguji skenario pembuat kampanye (`creator`), donatur bukan pembuat (`non-owner`), pergantian akun, serta validasi saldo tidak mencukupi.
3. Untuk skenario **BB-45** (pencairan setelah tenggat tanpa mencapai target), buat kampanye uji dengan batas waktu dekat (mis. 2–3 menit ke depan), lakukan donasi di bawah target sebelum tenggat berakhir, tunggu hingga tenggat terlewati (`0 hari lagi`), lalu lakukan pencairan.

---

## Bagian II — Pengujian White-Box (Pendekatan Basis Path)

### 1. Tujuan dan Ruang Lingkup White-Box Testing

Pengujian _white-box_ menggunakan pendekatan **Basis Path Testing** (metode _McCabe_) bertujuan untuk:

1. Memodelkan alur kendali (_control flow_) fungsi-fungsi kritis pada kode sumber ke dalam bentuk **Flowgraph**.
2. Menghitung nilai **Cyclomatic Complexity $V(G)$** sebagai ukuran kompleksitas logika dan batas atas jumlah skenario uji minimum yang harus dieksekusi, menggunakan tiga rumus ekuivalen:
   - $V(G) = E - N + 2$ ($E$ = jumlah _edge_/panah, $N$ = jumlah _node_/simpul)
   - $V(G) = P + 1$ ($P$ = jumlah _predicate node_/simpul keputusan dengan kondisi atomik)
   - $V(G) = R$ ($R$ = jumlah _region_ pada _flowgraph_ planar, termasuk area luar)
3. Menentukan himpunan **Independent Path** (jalur eksekusi yang masing-masing melewati setidaknya satu _edge_ baru yang belum dilalui jalur sebelumnya) agar seluruh percabangan kondisi dan penanganan galat teruji.

### 2. Daftar Fungsi yang Perlu Diuji

Pemilihan fungsi difokuskan pada modul dengan percabangan logika tinggi, aturan keamanan finansial/kriptografi, validasi input, dan penanganan kesalahan API. Komponen antarmuka presentasional (`sections.tsx`, `ui.tsx`, `language-provider.tsx`) tidak diprioritaskan dalam _basis path_ karena minim percabangan logika bisnis; sedangkan `GET /api/campaigns/[id]/withdrawals` memiliki struktur kontrol yang simetris dengan `GET /api/campaigns/[id]/donations` (`WB-05`).

|    ID     | Fungsi / Endpoint                                          | Berkas Sumber                                           | Alasan Pemilihan Pengujian White-Box                                                                                                                          |
| :-------: | :--------------------------------------------------------- | :------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **WB-01** | `createCampaign(target, deadline)`                         | `contracts/Crowdfunding.sol` (L18–24)                   | Mengubah state permanen smart contract saat pembuatan kampanye dan memvalidasi target serta tenggat.                                                          |
| **WB-02** | `donateToCampaign(id)` _(+ modifier `exists`)_             | `contracts/Crowdfunding.sol` (L15, L25–31)              | Menerima transfer ETH `payable` on-chain dengan guard ID, batas waktu, dan nominal positif.                                                                   |
| **WB-03** | `withdrawFunds(id, amount)` _(+ `exists`, `nonReentrant`)_ | `contracts/Crowdfunding.sol` (L15–16, L32–42)           | Fungsi paling kritis: mengatur pencairan dana ETH, proteksi _reentrancy_, otorisasi `creator`, kondisi majemuk `deadline \|\| raised >= target`, dan saldo.   |
| **WB-04** | `POST /api/campaigns`                                      | `src/app/api/campaigns/route.ts` (L24–63)               | Memverifikasi batas ukuran stream (`2 MB`), validasi skema Zod, _receipt_ transaksi kontrak, event `CampaignCreated`, tanda tangan EIP-191, dan transaksi DB. |
| **WB-05** | `GET /api/campaigns/[id]/donations`                        | `src/app/api/campaigns/[id]/donations/route.ts` (L8–26) | Mengatur validasi `id`, _cursor_ paginasi blok (maks. 5.000 blok), pengecekan `creationBlock`, dan query event RPC.                                           |
| **WB-06** | `donate(c, amount)`                                        | `src/components/ruangbaik.tsx` (L131–160)               | Validasi pra-transaksi sisi klien (skema nominal, status wallet, tenggat, saldo) dan penanganan _receipt_ serta blok `try/catch/finally`.                     |
| **WB-07** | `withdraw(c, amount)`                                      | `src/components/ruangbaik.tsx` (L161–193)               | Validasi otorisasi pembuat, kelayakan pencairan (`daysLeft > 0 && raised < target`), saldo tersedia, dan alur transaksi MetaMask.                             |
| **WB-08** | `isUploadedImage(value)`                                   | `src/lib/images.ts` (L6–16)                             | Validasi keamanan unggahan gambar base64 (MIME, panjang data, kelipatan 4, ukuran maks. 1 MB, serta _magic bytes_ JPEG, PNG, dan WebP).                       |

---

### 3. Analisis Flowgraph, Cyclomatic Complexity, dan Independent Path

#### WB-01 — `createCampaign(uint256 target, uint256 deadline)`

Sumber: `contracts/Crowdfunding.sol` (baris 18–24)

**Pemetaan Node:**

- `1`: Mulai `createCampaign(target, deadline)`
- `2`: Keputusan `target > 0` _(Predicate)_
- `3`: Revert `"Target must be positive"`
- `4`: Keputusan `deadline > block.timestamp` _(Predicate)_
- `5`: Revert `"Deadline must be future"`
- `6`: Simpan `Campaign`, naikkan `campaignCount`, emit `CampaignCreated`, return `id`
- `7`: Selesai

```mermaid
flowchart TD
    N1["1. Mulai createCampaign"] --> N2{"2. target > 0 ?"}
    N2 -- False --> N3["3. Revert Target must be positive"]
    N2 -- True --> N4{"4. deadline > block.timestamp ?"}
    N4 -- False --> N5["5. Revert Deadline must be future"]
    N4 -- True --> N6["6. Simpan Campaign & emit event"]
    N3 --> N7["7. Selesai"]
    N5 --> N7
    N6 --> N7
```

**Perhitungan Cyclomatic Complexity:**

- Jumlah Node ($N$) = `7` | Jumlah Edge ($E$) = `8` | Jumlah Predicate Node ($P$) = `2` (`{2, 4}`) | Jumlah Region ($R$) = `3`
- $V(G) = E - N + 2 = 8 - 7 + 2 = 3$
- $V(G) = P + 1 = 2 + 1 = 3$
- $V(G) = R = 3$

**Independent Paths & Kasus Uji ($V(G) = 3$):**

|  Path ID  | Lintasan Node       | Kondisi / Data Uji                                | Hasil yang Diharapkan                                                                 |    Status    |
| :-------: | :------------------ | :------------------------------------------------ | :------------------------------------------------------------------------------------ | :----------: |
| **P1-01** | `1 → 2 → 3 → 7`     | `target = 0`, `deadline = now + 3600`             | Transaksi revert dengan pesan `"Target must be positive"`.                            | `[ ] Teruji` |
| **P1-02** | `1 → 2 → 4 → 5 → 7` | `target = 1000 wei`, `deadline = block.timestamp` | Transaksi revert dengan pesan `"Deadline must be future"`.                            | `[ ] Teruji` |
| **P1-03** | `1 → 2 → 4 → 6 → 7` | `target = 1 ether`, `deadline = now + 86400`      | Kampanye tersimpan pada mapping `campaigns[id]` dan event `CampaignCreated` ter-emit. | `[ ] Teruji` |

---

#### WB-02 — `donateToCampaign(uint256 id)`

Sumber: `contracts/Crowdfunding.sol` (baris 15, 25–31)

**Pemetaan Node:**

- `1`: Mulai `donateToCampaign(id)`
- `2`: Keputusan `id < campaignCount` (`exists`) _(Predicate)_
- `3`: Revert `"Campaign not found"`
- `4`: Keputusan `block.timestamp < c.deadline` _(Predicate)_
- `5`: Revert `"Campaign ended"`
- `6`: Keputusan `msg.value > 0` _(Predicate)_
- `7`: Revert `"Donation must be positive"`
- `8`: Tambah `c.raised += msg.value` dan emit `DonationReceived`
- `9`: Selesai

```mermaid
flowchart TD
    N1["1. Mulai donateToCampaign"] --> N2{"2. id < campaignCount ?"}
    N2 -- False --> N3["3. Revert Campaign not found"]
    N2 -- True --> N4{"4. block.timestamp < c.deadline ?"}
    N4 -- False --> N5["5. Revert Campaign ended"]
    N4 -- True --> N6{"6. msg.value > 0 ?"}
    N6 -- False --> N7["7. Revert Donation must be positive"]
    N6 -- True --> N8["8. Update raised & emit DonationReceived"]
    N3 --> N9["9. Selesai"]
    N5 --> N9
    N7 --> N9
    N8 --> N9
```

**Perhitungan Cyclomatic Complexity:**

- Jumlah Node ($N$) = `9` | Jumlah Edge ($E$) = `11` | Jumlah Predicate Node ($P$) = `3` (`{2, 4, 6}`) | Jumlah Region ($R$) = `4`
- $V(G) = 11 - 9 + 2 = 4$ | $P + 1 = 3 + 1 = 4$ | $R = 4$

**Independent Paths & Kasus Uji ($V(G) = 4$):**

|  Path ID  | Lintasan Node           | Kondisi / Data Uji                                    | Hasil yang Diharapkan                                                    |    Status    |
| :-------: | :---------------------- | :---------------------------------------------------- | :----------------------------------------------------------------------- | :----------: |
| **P2-01** | `1 → 2 → 3 → 9`         | `id = 999` (`>= campaignCount`)                       | Transaksi revert dengan pesan `"Campaign not found"`.                    | `[ ] Teruji` |
| **P2-02** | `1 → 2 → 4 → 5 → 9`     | `id` valid, `block.timestamp >= c.deadline`           | Transaksi revert dengan pesan `"Campaign ended"`.                        | `[ ] Teruji` |
| **P2-03** | `1 → 2 → 4 → 6 → 7 → 9` | `id` valid, sebelum tenggat, `msg.value = 0`          | Transaksi revert dengan pesan `"Donation must be positive"`.             | `[ ] Teruji` |
| **P2-04** | `1 → 2 → 4 → 6 → 8 → 9` | `id` valid, sebelum tenggat, `msg.value = 0.01 ether` | `c.raised` bertambah `0.01 ether` dan event `DonationReceived` ter-emit. | `[ ] Teruji` |

---

#### WB-03 — `withdrawFunds(uint256 id, uint256 amount)`

Sumber: `contracts/Crowdfunding.sol` (baris 15–16, 32–42)

**Pemetaan Node (kondisi majemuk `||` dipecah menjadi simpul keputusan atomik):**

- `1`: Mulai `withdrawFunds(id, amount)`
- `2`: Keputusan `id < campaignCount` _(Predicate)_
- `3`: Revert `"Campaign not found"`
- `4`: Keputusan `!locked` _(Predicate)_
- `5`: Revert `"Reentrant call"`
- `6`: Set `locked = true`, ambil storage `c`
- `7`: Keputusan `msg.sender == c.creator` _(Predicate)_
- `8`: Revert `"Only creator"`
- `9`: Keputusan `amount > 0` _(Predicate)_
- `10`: Revert `"Amount must be positive"`
- `11`: Keputusan `block.timestamp >= c.deadline` _(Predicate, sisi kiri `||`)_
- `12`: Keputusan `c.raised >= c.target` _(Predicate, sisi kanan `||`)_
- `13`: Revert `"Funding still active"`
- `14`: Keputusan `amount <= c.raised - c.withdrawn` _(Predicate)_
- `15`: Revert `"Insufficient campaign balance"`
- `16`: Tambah `c.withdrawn += amount`, kirim ETH via `.call`
- `17`: Keputusan `sent == true` _(Predicate)_
- `18`: Revert `"Transfer failed"`
- `19`: Emit `FundsWithdrawn`, set `locked = false`
- `20`: Selesai

```mermaid
flowchart TD
    N1["1. Mulai withdrawFunds"] --> N2{"2. id < campaignCount ?"}
    N2 -- False --> N3["3. Revert Campaign not found"]
    N2 -- True --> N4{"4. not locked ?"}
    N4 -- False --> N5["5. Revert Reentrant call"]
    N4 -- True --> N6["6. locked = true"]
    N6 --> N7{"7. sender == creator ?"}
    N7 -- False --> N8["8. Revert Only creator"]
    N7 -- True --> N9{"9. amount > 0 ?"}
    N9 -- False --> N10["10. Revert Amount must be positive"]
    N9 -- True --> N11{"11. timestamp >= deadline ?"}
    N11 -- True --> N14{"14. amount <= raised - withdrawn ?"}
    N11 -- False --> N12{"12. raised >= target ?"}
    N12 -- False --> N13["13. Revert Funding still active"]
    N12 -- True --> N14
    N14 -- False --> N15["15. Revert Insufficient balance"]
    N14 -- True --> N16["16. Tambah withdrawn & call transfer"]
    N16 --> N17{"17. sent == true ?"}
    N17 -- False --> N18["18. Revert Transfer failed"]
    N17 -- True --> N19["19. Emit FundsWithdrawn & unlock"]
    N3 --> N20["20. Selesai"]
    N5 --> N20
    N8 --> N20
    N10 --> N20
    N13 --> N20
    N15 --> N20
    N18 --> N20
    N19 --> N20
```

**Perhitungan Cyclomatic Complexity:**

- Jumlah Node ($N$) = `20` | Jumlah Edge ($E$) = `27` | Jumlah Predicate Node ($P$) = `8` (`{2, 4, 7, 9, 11, 12, 14, 17}`) | Jumlah Region ($R$) = `9`
- $V(G) = 27 - 20 + 2 = 9$ | $P + 1 = 8 + 1 = 9$ | $R = 9$

**Independent Paths & Kasus Uji ($V(G) = 9$):**

|  Path ID  | Lintasan Node                                              | Kondisi / Data Uji                                                                        | Hasil yang Diharapkan                                                                |    Status    |
| :-------: | :--------------------------------------------------------- | :---------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------- | :----------: |
| **P3-01** | `1 → 2 → 3 → 20`                                           | `id` tidak terdaftar                                                                      | Revert `"Campaign not found"`.                                                       | `[ ] Teruji` |
| **P3-02** | `1 → 2 → 4 → 5 → 20`                                       | Panggilan masuk saat `locked == true` (simulasi _reentrancy_)                             | Revert `"Reentrant call"`.                                                           | `[ ] Teruji` |
| **P3-03** | `1 → 2 → 4 → 6 → 7 → 8 → 20`                               | Pemanggil bukan `c.creator`                                                               | Revert `"Only creator"`.                                                             | `[ ] Teruji` |
| **P3-04** | `1 → 2 → 4 → 6 → 7 → 9 → 10 → 20`                          | `creator` valid, `amount = 0`                                                             | Revert `"Amount must be positive"`.                                                  | `[ ] Teruji` |
| **P3-05** | `1 → 2 → 4 → 6 → 7 → 9 → 11 → 12 → 13 → 20`                | Sebelum tenggat dan `raised < target`                                                     | Revert `"Funding still active"`.                                                     | `[ ] Teruji` |
| **P3-06** | `1 → 2 → 4 → 6 → 7 → 9 → 11 → 14 → 15 → 20`                | Tenggat lewat, namun `amount > raised - withdrawn`                                        | Revert `"Insufficient campaign balance"`.                                            | `[ ] Teruji` |
| **P3-07** | `1 → 2 → 4 → 6 → 7 → 9 → 11 → 12 → 14 → 16 → 17 → 18 → 20` | Sebelum tenggat dengan `raised >= target`, `creator` kontrak menolak ETH (`sent = false`) | Revert `"Transfer failed"`.                                                          | `[ ] Teruji` |
| **P3-08** | `1 → 2 → 4 → 6 → 7 → 9 → 11 → 14 → 16 → 17 → 19 → 20`      | Tenggat lewat (meski `raised < target`), `amount <= available`, transfer sukses           | `c.withdrawn` bertambah, ETH terkirim ke `creator`, event `FundsWithdrawn` ter-emit. | `[ ] Teruji` |
| **P3-09** | `1 → 2 → 4 → 6 → 7 → 9 → 11 → 12 → 14 → 16 → 17 → 19 → 20` | Sebelum tenggat dengan `raised >= target`, `amount <= available`, transfer sukses         | Pencairan berhasil sebelum tenggat karena target terpenuhi.                          | `[ ] Teruji` |

---

#### WB-04 — `POST /api/campaigns`

Sumber: `src/app/api/campaigns/route.ts` (baris 24–63)

**Pemetaan Node:**

- `1`: Mulai `POST /api/campaigns`
- `2`: Keputusan `configured()` _(Predicate)_
- `3`: Return HTTP `503` (belum dikonfigurasi)
- `4`: Keputusan `reader` tersedia pada `request.body` _(Predicate)_
- `5`: Keputusan loop pembacaan stream `done == true` _(Predicate)_
- `6`: Tambah `size += value.byteLength`
- `7`: Keputusan `size > 2 MB` _(Predicate)_
- `8`: Flush `decoder.decode()`
- `9`: Keputusan `JSON.parse` & `requestSchema.parse` valid _(Predicate)_
- `10`: Batalkan reader & return HTTP `413`
- `11`: Panggil `blockchain()` dan `getTransactionReceipt(transactionHash)`
- `12`: Keputusan pemanggilan RPC berhasil tanpa exception _(Predicate)_
- `13`: Keputusan `receipt` ada _(Predicate)_
- `14`: Keputusan `receipt.status === 1` _(Predicate)_
- `15`: Keputusan `receipt.to === CONTRACT_ADDRESS` _(Predicate)_
- `16`: Return HTTP `400` (`Transaksi kontrak belum terkonfirmasi.`)
- `17`: Parse log untuk mencari event `CampaignCreated`
- `18`: Keputusan `event` ditemukan _(Predicate)_
- `19`: Return HTTP `400` (`Transaksi bukan pembuatan kampanye.`)
- `20`: Keputusan `verifyMessage(...) === creator` _(Predicate)_
- `21`: Return HTTP `403` (`Tanda tangan harus berasal dari pembuat kampanye.`)
- `22`: Jalankan `db().transaction(...)` insert `users` & `campaigns`
- `23`: Tangani `ZodError`/`SyntaxError` → return HTTP `400`
- `24`: Tangani kegagalan server/RPC/DB → return HTTP `503`
- `25`: Keputusan transaksi database berhasil _(Predicate)_
- `26`: Selesai
- `27`: Return HTTP `201 { id }`

```mermaid
flowchart TD
    N1["1. Mulai POST /api/campaigns"] --> N2{"2. configured() ?"}
    N2 -- False --> N3["3. Return 503"]
    N2 -- True --> N4{"4. reader ada ?"}
    N4 -- False --> N9{"9. JSON & Zod valid ?"}
    N4 -- True --> N5{"5. stream done ?"}
    N5 -- False --> N6["6. Tambah size chunk"]
    N6 --> N7{"7. size > 2 MB ?"}
    N7 -- True --> N10["10. Cancel & Return 413"]
    N7 -- False --> N5
    N5 -- True --> N8["8. Flush decoder"]
    N8 --> N9
    N9 -- False --> N23["23. Return 400 metadata invalid"]
    N9 -- True --> N11["11. Ambil receipt dari Sepolia"]
    N11 --> N12{"12. RPC berhasil ?"}
    N12 -- False --> N24["24. Return 503 gagal simpan"]
    N12 -- True --> N13{"13. receipt ada ?"}
    N13 -- False --> N16["16. Return 400 tx belum terkonfirmasi"]
    N13 -- True --> N14{"14. status === 1 ?"}
    N14 -- False --> N16
    N14 -- True --> N15{"15. to === CONTRACT_ADDRESS ?"}
    N15 -- False --> N16
    N15 -- True --> N17["17. Parse log CampaignCreated"]
    N17 --> N18{"18. event ada ?"}
    N18 -- False --> N19["19. Return 400 bukan buat kampanye"]
    N18 -- True --> N20{"20. signer === creator ?"}
    N20 -- False --> N21["21. Return 403 signer tidak cocok"]
    N20 -- True --> N22["22. Simpan users & campaigns ke DB"]
    N22 --> N25{"25. DB transaksi sukses ?"}
    N25 -- False --> N24
    N25 -- True --> N27["27. Return 201 dengan ID"]
    N3 --> N26["26. Selesai"]
    N10 --> N26
    N23 --> N26
    N24 --> N26
    N16 --> N26
    N19 --> N26
    N21 --> N26
    N27 --> N26
```

**Perhitungan Cyclomatic Complexity:**

- Jumlah Node ($N$) = `27` | Jumlah Edge ($E$) = `38` | Jumlah Predicate Node ($P$) = `12` (`{2, 4, 5, 7, 9, 12, 13, 14, 15, 18, 20, 25}`) | Jumlah Region ($R$) = `13`
- $V(G) = 38 - 27 + 2 = 13$ | $P + 1 = 12 + 1 = 13$ | $R = 13$

**Independent Paths & Kasus Uji ($V(G) = 13$):**

|  Path ID  | Lintasan Node                                           | Kondisi / Data Uji                                                                       | Hasil yang Diharapkan                                                 |    Status    |
| :-------: | :------------------------------------------------------ | :--------------------------------------------------------------------------------------- | :-------------------------------------------------------------------- | :----------: |
| **P4-01** | `1→2→3→26`                                              | Env var Sepolia/DB belum terisi                                                          | HTTP `503` (`Integrasi Sepolia belum dikonfigurasi.`).                | `[ ] Teruji` |
| **P4-02** | `1→2→4→9→23→26`                                         | Request tanpa `body` (`reader == null`)                                                  | HTTP `400` (`Metadata kampanye tidak valid.`).                        | `[ ] Teruji` |
| **P4-03** | `1→2→4→5→8→9→23→26`                                     | Stream terbaca langsung `done`, payload JSON/Zod invalid                                 | HTTP `400` (`Metadata kampanye tidak valid.`).                        | `[ ] Teruji` |
| **P4-04** | `1→2→4→5→6→7→10→26`                                     | Payload > `2 MB` pada chunk pertama                                                      | Stream dibatalkan, HTTP `413` (`Data terlalu besar...`).              | `[ ] Teruji` |
| **P4-05** | `1→2→4→5→8→9→11→12→24→26`                               | Payload valid, RPC Sepolia gagal/timeout                                                 | HTTP `503` (`Metadata belum tersimpan...`).                           | `[ ] Teruji` |
| **P4-06** | `1→2→4→5→8→9→11→12→13→16→26`                            | `transactionHash` tidak menghasilkan `receipt` (`null`)                                  | HTTP `400` (`Transaksi kontrak belum terkonfirmasi.`).                | `[ ] Teruji` |
| **P4-07** | `1→2→4→5→8→9→11→12→13→14→16→26`                         | `receipt.status = 0` (transaksi revert di chain)                                         | HTTP `400` (`Transaksi kontrak belum terkonfirmasi.`).                | `[ ] Teruji` |
| **P4-08** | `1→2→4→5→8→9→11→12→13→14→15→16→26`                      | `receipt.to` menunjuk alamat kontrak lain                                                | HTTP `400` (`Transaksi kontrak belum terkonfirmasi.`).                | `[ ] Teruji` |
| **P4-09** | `1→2→4→5→8→9→11→12→13→14→15→17→18→19→26`                | Transaksi valid ke kontrak, namun transaksi `donateToCampaign` (tanpa `CampaignCreated`) | HTTP `400` (`Transaksi bukan pembuatan kampanye.`).                   | `[ ] Teruji` |
| **P4-10** | `1→2→4→5→8→9→11→12→13→14→15→17→18→20→21→26`             | `signature` ditandatangani wallet yang bukan `creator`                                   | HTTP `403` (`Tanda tangan harus berasal dari pembuat kampanye.`).     | `[ ] Teruji` |
| **P4-11** | `1→2→4→5→8→9→11→12→13→14→15→17→18→20→22→25→24→26`       | Semua verifikasi valid, koneksi/insert PostgreSQL gagal                                  | HTTP `503` (`Metadata belum tersimpan...`).                           | `[ ] Teruji` |
| **P4-12** | `1→2→4→5→8→9→11→12→13→14→15→17→18→20→22→25→27→26`       | Semua valid (tanpa pengulangan loop chunk tambahan), insert sukses                       | HTTP `201` berisi `{ id }`.                                           | `[ ] Teruji` |
| **P4-13** | `1→2→4→5→6→7→5→8→9→11→12→13→14→15→17→18→20→22→25→27→26` | Payload valid dikirim dalam 1+ chunk stream (≤ 2 MB) dan tersimpan sukses                | Loop pembacaan stream berjalan penuh lalu HTTP `201` berisi `{ id }`. | `[ ] Teruji` |

---

#### WB-05 — `GET /api/campaigns/[id]/donations`

Sumber: `src/app/api/campaigns/[id]/donations/route.ts` (baris 8–26)

**Pemetaan Node:**

- `1`: Mulai `GET /api/campaigns/[id]/donations`
- `2`: Keputusan `configured()` _(Predicate)_
- `3`: Return HTTP `503` (`Sepolia belum dikonfigurasi.`)
- `4`: Keputusan `/^\d+$/.test(id)` _(Predicate)_
- `5`: Return HTTP `400` (`ID tidak valid.`)
- `6`: Query `campaignMetadata` berdasarkan `id`
- `7`: Keputusan query DB berhasil _(Predicate)_
- `8`: Keputusan `row` ditemukan _(Predicate)_
- `9`: Return HTTP `404` (`Kampanye tidak ditemukan.`)
- `10`: Ambil `latest = provider.getBlockNumber()` dan parameter `cursor`
- `11`: Keputusan `getBlockNumber()` berhasil _(Predicate)_
- `12`: Keputusan `cursor` diberikan _(Predicate)_
- `13`: Keputusan `/^\d+$/.test(cursor)` _(Predicate)_
- `14`: Return HTTP `400` (`Cursor tidak valid.`)
- `15`: Keputusan `to < row.creationBlock` _(Predicate)_
- `16`: Return HTTP `200 { donations: [], nextCursor: null }`
- `17`: Hitung `from = Math.max(row.creationBlock, to - 4999)` dan panggil `queryFilter`
- `18`: Keputusan `queryFilter` berhasil _(Predicate)_
- `19`: Keputusan `from > row.creationBlock` _(Predicate)_
- `20`: Return HTTP `503` (`Riwayat transaksi belum dapat dimuat.`)
- `21`: Selesai
- `22`: Return HTTP `200` dengan `nextCursor = from - 1`
- `23`: Return HTTP `200` dengan `nextCursor = null`

```mermaid
flowchart TD
    N1["1. Mulai GET donations"] --> N2{"2. configured() ?"}
    N2 -- False --> N3["3. Return 503"]
    N2 -- True --> N4{"4. id angka desimal ?"}
    N4 -- False --> N5["5. Return 400 ID invalid"]
    N4 -- True --> N6["6. Query DB campaignMetadata"]
    N6 --> N7{"7. Query DB sukses ?"}
    N7 -- False --> N20["20. Return 503 gagal muat"]
    N7 -- True --> N8{"8. row ditemukan ?"}
    N8 -- False --> N9["9. Return 404"]
    N8 -- True --> N10["10. Ambil latest block & cursor"]
    N10 --> N11{"11. RPC latest sukses ?"}
    N11 -- False --> N20
    N11 -- True --> N12{"12. cursor ada ?"}
    N12 -- False --> N15{"15. to < creationBlock ?"}
    N12 -- True --> N13{"13. cursor angka desimal ?"}
    N13 -- False --> N14["14. Return 400 Cursor invalid"]
    N13 -- True --> N15
    N15 -- True --> N16["16. Return 200 array kosong"]
    N15 -- False --> N17["17. Hitung rentang & queryFilter"]
    N17 --> N18{"18. queryFilter sukses ?"}
    N18 -- False --> N20
    N18 -- True --> N19{"19. from > creationBlock ?"}
    N19 -- True --> N22["22. Return 200 + nextCursor"]
    N19 -- False --> N23["23. Return 200 nextCursor null"]
    N3 --> N21["21. Selesai"]
    N5 --> N21
    N20 --> N21
    N9 --> N21
    N14 --> N21
    N16 --> N21
    N22 --> N21
    N23 --> N21
```

**Perhitungan Cyclomatic Complexity:**

- Jumlah Node ($N$) = `23` | Jumlah Edge ($E$) = `32` | Jumlah Predicate Node ($P$) = `10` (`{2, 4, 7, 8, 11, 12, 13, 15, 18, 19}`) | Jumlah Region ($R$) = `11`
- $V(G) = 32 - 23 + 2 = 11$ | $P + 1 = 10 + 1 = 11$ | $R = 11$

**Independent Paths & Kasus Uji ($V(G) = 11$):**

|  Path ID  | Lintasan Node                            | Kondisi / Data Uji                                       | Hasil yang Diharapkan                                 |    Status    |
| :-------: | :--------------------------------------- | :------------------------------------------------------- | :---------------------------------------------------- | :----------: |
| **P5-01** | `1→2→3→21`                               | Konfigurasi tidak lengkap                                | HTTP `503` (`Sepolia belum dikonfigurasi.`).          | `[ ] Teruji` |
| **P5-02** | `1→2→4→5→21`                             | `id = "abc"`                                             | HTTP `400` (`ID tidak valid.`).                       | `[ ] Teruji` |
| **P5-03** | `1→2→4→6→7→20→21`                        | `id = "0"`, koneksi PostgreSQL error                     | HTTP `503` (`Riwayat transaksi belum dapat dimuat.`). | `[ ] Teruji` |
| **P5-04** | `1→2→4→6→7→8→9→21`                       | `id = "999"` tidak ada di DB                             | HTTP `404` (`Kampanye tidak ditemukan.`).             | `[ ] Teruji` |
| **P5-05** | `1→2→4→6→7→8→10→11→20→21`                | RPC `getBlockNumber()` error                             | HTTP `503`.                                           | `[ ] Teruji` |
| **P5-06** | `1→2→4→6→7→8→10→11→12→13→14→21`          | `cursor = "xyz"`                                         | HTTP `400` (`Cursor tidak valid.`).                   | `[ ] Teruji` |
| **P5-07** | `1→2→4→6→7→8→10→11→12→15→16→21`          | Tanpa `cursor`, `latest < row.creationBlock`             | HTTP `200 { donations: [], nextCursor: null }`.       | `[ ] Teruji` |
| **P5-08** | `1→2→4→6→7→8→10→11→12→13→15→17→18→20→21` | `cursor` valid (`>= creationBlock`), `queryFilter` gagal | HTTP `503`.                                           | `[ ] Teruji` |
| **P5-09** | `1→2→4→6→7→8→10→11→12→15→17→18→19→22→21` | Tanpa `cursor`, `latest - creationBlock > 4999`          | HTTP `200` berisi donasi dan `nextCursor = from - 1`. | `[ ] Teruji` |
| **P5-10** | `1→2→4→6→7→8→10→11→12→15→17→18→19→23→21` | Tanpa `cursor`, `latest - creationBlock <= 4999`         | HTTP `200` berisi donasi dan `nextCursor = null`.     | `[ ] Teruji` |
| **P5-11** | `1→2→4→6→7→8→10→11→12→13→15→16→21`       | `cursor` valid namun `< row.creationBlock`               | HTTP `200 { donations: [], nextCursor: null }`.       | `[ ] Teruji` |

---

#### WB-06 — `donate(c, amount)`

Sumber: `src/components/ruangbaik.tsx` (baris 131–160)

**Pemetaan Node:**

- `1`: Mulai `donate(c, amount)`, `setError('')`
- `2`: Keputusan `amountSchema.parse(amount)` valid _(Predicate)_
- `3`: Keputusan `wallet != null` _(Predicate)_
- `4`: Keputusan `daysLeft(c.deadline) === 0` _(Predicate)_
- `5`: Keputusan `parseEther(amount) > parseEther(wallet.balance)` _(Predicate)_
- `6`: Panggil `writeContract` dan `donateToCampaign`
- `7`: Keputusan pengiriman transaksi MetaMask berhasil _(Predicate)_
- `8`: Tunggu `tx.wait()`
- `9`: Keputusan `receipt?.status` berhasil _(Predicate)_
- `10`: Panggil `refresh()` dan `updateBalance()`
- `11`: Keputusan `refresh()` & `updateBalance()` berhasil _(Predicate)_
- `12`: Tampilkan `toast` sukses, return `true`
- `13`: Blok `catch`: `setError(friendlyError(e))`, return `false`
- `14`: Blok `finally`: `setBusy('')`
- `15`: Selesai

```mermaid
flowchart TD
    N1["1. Mulai donate & reset error"] --> N2{"2. amountSchema valid ?"}
    N2 -- False --> N13["13. catch: setError & return false"]
    N2 -- True --> N3{"3. wallet terhubung ?"}
    N3 -- False --> N13
    N3 -- True --> N4{"4. daysLeft === 0 ?"}
    N4 -- True --> N13
    N4 -- False --> N5{"5. amount > wallet.balance ?"}
    N5 -- True --> N13
    N5 -- False --> N6["6. writeContract & donateToCampaign"]
    N6 --> N7{"7. Tx disetujui & terkirim ?"}
    N7 -- False --> N13
    N7 -- True --> N8["8. Tunggu tx.wait()"]
    N8 --> N9{"9. receipt.status sukses ?"}
    N9 -- False --> N13
    N9 -- True --> N10["10. refresh() & updateBalance()"]
    N10 --> N11{"11. refresh & balance sukses ?"}
    N11 -- False --> N13
    N11 -- True --> N12["12. toast sukses & return true"]
    N13 --> N14["14. finally: setBusy kosong"]
    N12 --> N14
    N14 --> N15["15. Selesai"]
```

**Perhitungan Cyclomatic Complexity:**

- Jumlah Node ($N$) = `15` | Jumlah Edge ($E$) = `21` | Jumlah Predicate Node ($P$) = `7` (`{2, 3, 4, 5, 7, 9, 11}`) | Jumlah Region ($R$) = `8`
- $V(G) = 21 - 15 + 2 = 8$ | $P + 1 = 7 + 1 = 8$ | $R = 8$

**Independent Paths & Kasus Uji ($V(G) = 8$):**

|  Path ID  | Lintasan Node                      | Kondisi / Data Uji                            | Hasil yang Diharapkan                                                                   |    Status    |
| :-------: | :--------------------------------- | :-------------------------------------------- | :-------------------------------------------------------------------------------------- | :----------: |
| **P6-01** | `1→2→13→14→15`                     | `amount = "0"` atau `"-1"`                    | Error validasi nominal tampil, return `false`.                                          | `[ ] Teruji` |
| **P6-02** | `1→2→3→13→14→15`                   | `amount = "0.01"`, `wallet = null`            | Pesan `"Hubungkan dompet melalui tombol di header sebelum berdonasi."`, return `false`. | `[ ] Teruji` |
| **P6-03** | `1→2→3→4→13→14→15`                 | `wallet` ada, `deadline` sudah lewat          | Pesan `"Kampanye sudah berakhir."`, return `false`.                                     | `[ ] Teruji` |
| **P6-04** | `1→2→3→4→5→13→14→15`               | `amount = "10"`, `wallet.balance = "0.5"`     | Pesan `"Saldo dompet belum cukup untuk donasi ini."`, return `false`.                   | `[ ] Teruji` |
| **P6-05** | `1→2→3→4→5→6→7→13→14→15`           | User menolak transaksi (`4001`) di MetaMask   | Pesan `"Permintaan dibatalkan di dompet. Anda dapat mencoba lagi."`, return `false`.    | `[ ] Teruji` |
| **P6-06** | `1→2→3→4→5→6→7→8→9→13→14→15`       | Transaksi _mined_ dengan `receipt.status = 0` | Pesan `"Transaksi belum berhasil."`, return `false`.                                    | `[ ] Teruji` |
| **P6-07** | `1→2→3→4→5→6→7→8→9→10→11→13→14→15` | Receipt sukses namun `refresh()` API gagal    | Error tampil pada panel donasi, return `false`.                                         | `[ ] Teruji` |
| **P6-08** | `1→2→3→4→5→6→7→8→9→10→11→12→14→15` | Seluruh tahap valid dan terkonfirmasi         | Data kampanye & saldo terbarui, toast sukses tampil, return `true`.                     | `[ ] Teruji` |

---

#### WB-07 — `withdraw(c, amount)`

Sumber: `src/components/ruangbaik.tsx` (baris 161–193)

**Pemetaan Node (kondisi `&&` dipecah atomik):**

- `1`: Mulai `withdraw(c, amount)`
- `2`: Keputusan `wallet != null` _(Predicate)_
- `3`: Return awal (`undefined`)
- `4`: Set `setError('')`, `setBusy(...)`
- `5`: Keputusan `wallet.address === c.creator` (case-insensitive) _(Predicate)_
- `6`: Keputusan `amountSchema.parse(amount)` valid _(Predicate)_
- `7`: Hitung `available = parseEther(c.raised) - parseEther(c.withdrawn)`
- `8`: Keputusan `daysLeft(c.deadline) > 0` _(Predicate, sisi kiri `&&`)_
- `9`: Keputusan `Number(c.raised) < Number(c.target)` _(Predicate, sisi kanan `&&`)_
- `10`: Keputusan `available <= 0n` _(Predicate)_
- `11`: Keputusan `parseEther(amount) > available` _(Predicate)_
- `12`: Panggil `writeContract` dan `withdrawFunds`
- `13`: Keputusan transaksi MetaMask & `tx.wait()` sukses _(Predicate)_
- `14`: Keputusan `receipt?.status` berhasil _(Predicate)_
- `15`: Panggil `refresh()`, `updateBalance()`, dan `toast`
- `16`: Blok `catch`: `setError(friendlyError(e))`
- `17`: Blok `finally`: `setBusy('')`
- `18`: Selesai

```mermaid
flowchart TD
    N1["1. Mulai withdraw"] --> N2{"2. wallet terhubung ?"}
    N2 -- False --> N3["3. Return awal"]
    N2 -- True --> N4["4. Reset error & setBusy"]
    N4 --> N5{"5. wallet === creator ?"}
    N5 -- False --> N16["16. catch: setError"]
    N5 -- True --> N6{"6. amountSchema valid ?"}
    N6 -- False --> N16
    N6 -- True --> N7["7. Hitung available"]
    N7 --> N8{"8. daysLeft > 0 ?"}
    N8 -- False --> N10{"10. available <= 0 ?"}
    N8 -- True --> N9{"9. raised < target ?"}
    N9 -- True --> N16
    N9 -- False --> N10
    N10 -- True --> N16
    N10 -- False --> N11{"11. amount > available ?"}
    N11 -- True --> N16
    N11 -- False --> N12["12. writeContract & withdrawFunds"]
    N12 --> N13{"13. Tx & wait sukses ?"}
    N13 -- False --> N16
    N13 -- True --> N14{"14. receipt.status sukses ?"}
    N14 -- False --> N16
    N14 -- True --> N15["15. refresh, updateBalance & toast"]
    N15 --> N17["17. finally: setBusy kosong"]
    N16 --> N17
    N3 --> N18["18. Selesai"]
    N17 --> N18
```

**Perhitungan Cyclomatic Complexity:**

- Jumlah Node ($N$) = `18` | Jumlah Edge ($E$) = `26` | Jumlah Predicate Node ($P$) = `9` (`{2, 5, 6, 8, 9, 10, 11, 13, 14}`) | Jumlah Region ($R$) = `10`
- $V(G) = 26 - 18 + 2 = 10$ | $P + 1 = 9 + 1 = 10$ | $R = 10$

**Independent Paths & Kasus Uji ($V(G) = 10$):**

|  Path ID  | Lintasan Node                             | Kondisi / Data Uji                                                    | Hasil yang Diharapkan                                                              |    Status    |
| :-------: | :---------------------------------------- | :-------------------------------------------------------------------- | :--------------------------------------------------------------------------------- | :----------: |
| **P7-01** | `1→2→3→18`                                | `wallet = null`                                                       | Fungsi langsung keluar tanpa mengubah state error/busy.                            | `[ ] Teruji` |
| **P7-02** | `1→2→4→5→16→17→18`                        | `wallet.address != c.creator`                                         | Error `"Hanya pembuat kampanye yang dapat mencairkan dana."`.                      | `[ ] Teruji` |
| **P7-03** | `1→2→4→5→6→16→17→18`                      | `creator` cocok, `amount = "abc"`                                     | Error validasi format angka `amountSchema`.                                        | `[ ] Teruji` |
| **P7-04** | `1→2→4→5→6→7→8→9→16→17→18`                | `daysLeft > 0` dan `raised < target`                                  | Error `"Dana dapat dicairkan setelah target tercapai atau batas waktu berakhir."`. | `[ ] Teruji` |
| **P7-05** | `1→2→4→5→6→7→8→10→16→17→18`               | `daysLeft = 0`, namun `raised == withdrawn` (`available = 0`)         | Error `"Tidak ada saldo kampanye yang tersedia untuk dicairkan."`.                 | `[ ] Teruji` |
| **P7-06** | `1→2→4→5→6→7→8→9→10→11→16→17→18`          | `daysLeft > 0`, `raised >= target`, `amount > available`              | Error `"Nominal pencairan melebihi saldo kampanye yang tersedia."`.                | `[ ] Teruji` |
| **P7-07** | `1→2→4→5→6→7→8→10→11→12→13→16→17→18`      | User menolak transaksi di MetaMask                                    | Error `"Permintaan dibatalkan di dompet. Anda dapat mencoba lagi."`.               | `[ ] Teruji` |
| **P7-08** | `1→2→4→5→6→7→8→10→11→12→13→14→16→17→18`   | `receipt.status = 0`                                                  | Error `"Transaksi belum berhasil."`.                                               | `[ ] Teruji` |
| **P7-09** | `1→2→4→5→6→7→8→10→11→12→13→14→15→17→18`   | `daysLeft = 0`, `available > 0`, transaksi sukses                     | Pencairan sukses pasca-tenggat, saldo & toast tampil.                              | `[ ] Teruji` |
| **P7-10** | `1→2→4→5→6→7→8→9→10→11→12→13→14→15→17→18` | `daysLeft > 0`, `raised >= target`, `available > 0`, transaksi sukses | Pencairan sukses saat target tercapai sebelum tenggat.                             | `[ ] Teruji` |

---

#### WB-08 — `isUploadedImage(value)`

Sumber: `src/lib/images.ts` (baris 6–16)

**Pemetaan Node:**

- `1`: Mulai `isUploadedImage(value)`
- `2`: Keputusan regex `data:image/(jpeg|png|webp);base64,...` cocok _(Predicate)_
- `3`: Keputusan `value.length <= MAX_IMAGE_VALUE_LENGTH` _(Predicate)_
- `4`: Keputusan `match[2].length % 4 === 0` _(Predicate)_
- `5`: Keputusan `atob(match[2])` berhasil tanpa exception _(Predicate)_
- `6`: Keputusan `bytes.length > 0` _(Predicate)_
- `7`: Keputusan `bytes.length <= MAX_IMAGE_BYTES` _(Predicate)_
- `8`: Keputusan `match[1] === 'image/jpeg'` _(Predicate)_
- `9`: Return `bytes.startsWith('\xff\xd8\xff')`
- `10`: Keputusan `match[1] === 'image/png'` _(Predicate)_
- `11`: Return `bytes.startsWith('\x89PNG\r\n\x1a\n')`
- `12`: Cabang `image/webp`
- `13`: Keputusan `bytes.startsWith('RIFF')` _(Predicate)_
- `14`: Return `bytes.slice(8, 12) === 'WEBP'`
- `15`: Return `false`
- `16`: Selesai

```mermaid
flowchart TD
    N1["1. Mulai isUploadedImage"] --> N2{"2. Regex data URL cocok ?"}
    N2 -- False --> N15["15. Return false"]
    N2 -- True --> N3{"3. length <= MAX_IMAGE_VALUE_LENGTH ?"}
    N3 -- False --> N15
    N3 -- True --> N4{"4. base64 length mod 4 === 0 ?"}
    N4 -- False --> N15
    N4 -- True --> N5{"5. atob berhasil ?"}
    N5 -- False --> N15
    N5 -- True --> N6{"6. bytes.length > 0 ?"}
    N6 -- False --> N15
    N6 -- True --> N7{"7. bytes.length <= 1 MB ?"}
    N7 -- False --> N15
    N7 -- True --> N8{"8. MIME image/jpeg ?"}
    N8 -- True --> N9["9. Return cek magic JPEG"]
    N8 -- False --> N10{"10. MIME image/png ?"}
    N10 -- True --> N11["11. Return cek magic PNG"]
    N10 -- False --> N12["12. Cabang image/webp"]
    N12 --> N13{"13. Diawali RIFF ?"}
    N13 -- False --> N15
    N13 -- True --> N14["14. Return cek signature WEBP"]
    N15 --> N16["16. Selesai"]
    N9 --> N16
    N11 --> N16
    N14 --> N16
```

**Perhitungan Cyclomatic Complexity:**

- Jumlah Node ($N$) = `16` | Jumlah Edge ($E$) = `24` | Jumlah Predicate Node ($P$) = `9` (`{2, 3, 4, 5, 6, 7, 8, 10, 13}`) | Jumlah Region ($R$) = `10`
- $V(G) = 24 - 16 + 2 = 10$ | $P + 1 = 9 + 1 = 10$ | $R = 10$

**Independent Paths & Kasus Uji ($V(G) = 10$):**

|  Path ID  | Lintasan Node                    | Kondisi / Data Uji                                                   | Hasil yang Diharapkan                                              |    Status    |
| :-------: | :------------------------------- | :------------------------------------------------------------------- | :----------------------------------------------------------------- | :----------: |
| **P8-01** | `1→2→15→16`                      | String `"data:image/gif;base64,R0lGODlh"`                            | Mengembalikan `false`.                                             | `[ ] Teruji` |
| **P8-02** | `1→2→3→15→16`                    | Data URL JPEG valid tetapi panjang string > `MAX_IMAGE_VALUE_LENGTH` | Mengembalikan `false`.                                             | `[ ] Teruji` |
| **P8-03** | `1→2→3→4→15→16`                  | Panjang payload base64 bukan kelipatan 4 (mis. `"AAAA="`)            | Mengembalikan `false`.                                             | `[ ] Teruji` |
| **P8-04** | `1→2→3→4→5→15→16`                | Padding/karakter base64 memicu error saat `atob` (mis. `"===="`)     | Masuk `catch`, mengembalikan `false`.                              | `[ ] Teruji` |
| **P8-05** | `1→2→3→4→5→6→15→16`              | Payload base64 valid tetapi hasil dekode 0 byte                      | Mengembalikan `false`.                                             | `[ ] Teruji` |
| **P8-06** | `1→2→3→4→5→6→7→15→16`            | Ukuran hasil dekode > `1.048.576` byte (`1 MB`)                      | Mengembalikan `false`.                                             | `[ ] Teruji` |
| **P8-07** | `1→2→3→4→5→6→7→8→9→16`           | MIME `image/jpeg` dengan _magic bytes_ `\xff\xd8\xff`                | Mengembalikan `true` (atau `false` jika _magic bytes_ dipalsukan). | `[ ] Teruji` |
| **P8-08** | `1→2→3→4→5→6→7→8→10→11→16`       | MIME `image/png` dengan _magic bytes_ `\x89PNG\r\n\x1a\n`            | Mengembalikan `true` (atau `false` jika _magic bytes_ dipalsukan). | `[ ] Teruji` |
| **P8-09** | `1→2→3→4→5→6→7→8→10→12→13→15→16` | MIME `image/webp` tidak diawali `RIFF`                               | Mengembalikan `false`.                                             | `[ ] Teruji` |
| **P8-10** | `1→2→3→4→5→6→7→8→10→12→13→14→16` | MIME `image/webp` diawali `RIFF....WEBP`                             | Mengembalikan `true` (atau `false` jika byte 8–12 bukan `WEBP`).   | `[ ] Teruji` |

---

### 4. Rekapitulasi Nilai Cyclomatic Complexity & Independent Path

_(Kategori risiko berdasarkan standar McCabe: $1\text{–}10$ = sederhana / risiko rendah, $11\text{–}20$ = kompleksitas moderat / risiko sedang)._

|    ID     | Fungsi / Endpoint                                |   $N$   |   $E$   |  $P$   | $V(G)$ | Jumlah Independent Path | Kategori Kompleksitas |
| :-------: | :----------------------------------------------- | :-----: | :-----: | :----: | :----: | :---------------------: | :-------------------- |
| **WB-01** | `createCampaign` (`Crowdfunding.sol`)            |    7    |    8    |   2    | **3**  |            3            | Sederhana (Rendah)    |
| **WB-02** | `donateToCampaign` (`Crowdfunding.sol`)          |    9    |   11    |   3    | **4**  |            4            | Sederhana (Rendah)    |
| **WB-03** | `withdrawFunds` (`Crowdfunding.sol`)             |   20    |   27    |   8    | **9**  |            9            | Sederhana (Rendah)    |
| **WB-04** | `POST /api/campaigns` (`route.ts`)               |   27    |   38    |   12   | **13** |           13            | Moderat (Sedang)      |
| **WB-05** | `GET /api/campaigns/[id]/donations` (`route.ts`) |   23    |   32    |   10   | **11** |           11            | Moderat (Sedang)      |
| **WB-06** | `donate` (`ruangbaik.tsx`)                       |   15    |   21    |   7    | **8**  |            8            | Sederhana (Rendah)    |
| **WB-07** | `withdraw` (`ruangbaik.tsx`)                     |   18    |   26    |   9    | **10** |           10            | Sederhana (Rendah)    |
| **WB-08** | `isUploadedImage` (`images.ts`)                  |   16    |   24    |   9    | **10** |           10            | Sederhana (Rendah)    |
|           | **Total**                                        | **135** | **187** | **60** | **68** |         **68**          | —                     |

---

## Bagian III — Pengujian Ketahanan & Transparansi Blockchain

Rancangan pengujian ini menguji langsung perilaku jaringan **Ethereum Sepolia testnet** (Chain ID `11155111`) dan **Sepolia Etherscan** (`sepolia.etherscan.io`), meliputi ketahanan transaksi terhadap kondisi jaringan/biaya serta keterbukaan data _on-chain_ pada buku besar publik.

### 1. Pengujian Ketahanan (_Resilience Testing_ di Jaringan Sepolia)

| ID Uji    | Aspek Jaringan                      | Skenario Pengujian Langsung di Blockchain                                                                                                         | Hasil yang Diharapkan                                                                                                                                                                                            | Hasil Aktual |            Status             |
| :-------- | :---------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :---------------------------: |
| **RS-01** | Validasi Jaringan (Chain ID)        | Mencoba menyiarkan transaksi pada jaringan selain Sepolia (mis. Mainnet) atau mengarahkan RPC non-Sepolia (`chainId != 11155111`).                | Transaksi tidak dijalankan di kontrak Sepolia; koneksi dompet meminta perpindahan ke Sepolia (`0xaa36a7`), RPC non-Sepolia ditolak, dan transaksi dengan Chain ID berbeda tidak valid di node Sepolia (EIP-155). |              | `[ ] Valid` `[ ] Tidak Valid` |
| **RS-02** | Kecukupan Saldo & Gas Fee           | Mengirim transaksi saat saldo ETH Sepolia kosong atau cukup untuk nominal donasi tetapi kurang untuk menutup biaya gas (`gas limit × gas price`). | Node Sepolia menolak transaksi sebelum masuk blok (`insufficient funds for gas * price + value`) dan tidak terjadi perubahan saldo pada pengirim maupun kontrak.                                                 |              | `[ ] Valid` `[ ] Tidak Valid` |
| **RS-03** | Penolakan / Pembatalan Transaksi    | Membatalkan konfirmasi transaksi pada dompet sebelum transaksi ditandatangani dan disiarkan ke _mempool_ jaringan Sepolia.                        | Tidak ada `txHash` yang terbentuk atau terkonfirmasi di blok Sepolia dan _state_ smart contract tetap utuh.                                                                                                      |              | `[ ] Valid` `[ ] Tidak Valid` |
| **RS-04** | Konfirmasi Blok & Finalitas Testnet | Mengirim transaksi valid di Sepolia lalu memantau status _pending_ hingga masuk ke blok terkonfirmasi.                                            | Transaksi memperoleh `txHash`, nomor blok (_block number_), nilai `gasUsed`, serta status `Success` (`status = 1`) pada jaringan Sepolia.                                                                        |              | `[ ] Valid` `[ ] Tidak Valid` |
| **RS-05** | Ketahanan RPC Node & Rentang Blok   | Melakukan query riwayat event ke RPC node Sepolia pada rentang > 5.000 blok dari `creationBlock` serta menguji kondisi gangguan/timeout RPC.      | Sistem membagi query maksimal 5.000 blok per permintaan menggunakan mekanisme _cursor_ (`nextCursor`), serta menangani galat koneksi RPC tanpa _crash_.                                                          |              | `[ ] Valid` `[ ] Tidak Valid` |

---

### 2. Pengujian Transparansi (_Transparency Testing_ di Sepolia Etherscan)

| ID Uji    | Aspek Transparansi                         | Skenario Pengujian di Blockchain & Etherscan                                                                                                                                       | Hasil yang Diharapkan                                                                                                                                                                                               | Hasil Aktual |            Status             |
| :-------- | :----------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------- | :---------------------------: |
| **TR-01** | Pelacakan `txHash` & Block Explorer        | Membuka `txHash` transaksi pembuatan, donasi, dan pencairan di `sepolia.etherscan.io` serta memeriksa rincian bloknya.                                                             | Informasi `From`, `To` (alamat kontrak RuangBaik), `Timestamp`, `Block`, status `Success`, dan nilai ETH tampil akurat (pada `donateToCampaign` di kolom `Value`; pada `withdrawFunds` di _Internal Transactions_). |              | `[ ] Valid` `[ ] Tidak Valid` |
| **TR-02** | Keterbukaan Event Log & Internal Tx        | Memeriksa tab **Logs** (untuk `CampaignCreated`, `DonationReceived`, `FundsWithdrawn`) serta tab **Internal Transactions** (untuk pencairan `withdrawFunds`) di Sepolia Etherscan. | Event log lengkap beserta parameter (`campaignId`, alamat, nominal ETH, waktu) dan perpindahan ETH keluar dari kontrak tercatat permanen sesuai blok transaksi.                                                     |              | `[ ] Valid` `[ ] Tidak Valid` |
| **TR-03** | Sifat Kekal (_Immutability_) Data On-Chain | Memeriksa ulang transaksi terkonfirmasi dan state kontrak (`getCampaignDetails` pada _Read Contract_ Etherscan) setelah blok-blok baru terbentuk.                                  | Catatan transaksi pada blok sebelumnya dan data akumulasi _on-chain_ tetap konsisten serta tidak dapat diubah atau dihapus secara sepihak.                                                                          |              | `[ ] Valid` `[ ] Tidak Valid` |
| **TR-04** | Akses Audit Publik Tanpa Akun              | Mengakses halaman alamat kontrak, daftar transaksi, tab _Events_, dan _Read Contract_ di Sepolia Etherscan melalui browser mode penyamaran (_Incognito_) tanpa login/wallet.       | Seluruh informasi blok, alamat pengirim/penerima, saldo kontrak, dan riwayat event dapat diaudit secara terbuka oleh siapa saja.                                                                                    |              | `[ ] Valid` `[ ] Tidak Valid` |

---

### 3. Rekapitulasi Pengujian Ketahanan & Transparansi Blockchain

| Kategori Pengujian                                    |        ID Uji        | Jumlah Skenario | Valid | Tidak Valid | Belum Diuji |
| :---------------------------------------------------- | :------------------: | :-------------: | :---: | :---------: | :---------: |
| **Ketahanan Jaringan Sepolia** (_Resilience Testing_) | `RS-01` s.d. `RS-05` |        5        |   -   |      -      |      5      |
| **Transparansi Blockchain** (_Transparency Testing_)  | `TR-01` s.d. `TR-04` |        4        |   -   |      -      |      4      |
| **Total**                                             |                      |      **9**      | **0** |    **0**    |    **9**    |
