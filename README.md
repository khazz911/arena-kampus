# Arena Kampus — Aplikasi Manajemen Turnamen Kampus

Aplikasi mobile dan web berbasis **React Native (Expo) + TypeScript + Supabase** untuk memenuhi Tugas Ujian Akhir Semester (UAS) Mata Kuliah **Konsep dan Pengembangan Aplikasi Web dan Mobile** (Unit 5 - Kelompok 2).

## Anggota Kelompok 2 (Unit 5)
- **240705055** — Khasfil Aziz Maulana
- **240705061** — Radiansyah Putra
- **240705081** — Teuku Aqil Azmi Yoelandani
- **240705094** — Muhammad Ilham Mauridha
- **240705096** — Muhammad Hayyan

## Fitur Utama Aplikasi
1. **Autentikasi & Middleware Guard (Supabase Auth):**
   - Register akun baru, Login email & kata sandi, dan Logout.
   - Proteksi rute: Dashboard dan seluruh fitur CRUD hanya dapat diakses setelah pengguna login (`session !== null`).
2. **Beranda Penonton:**
   - Filter cabang olahraga (`Futsal`, `Pingpong`, `MLBB`, `Basket`), kartu turnamen unggulan **Piala Rektor**, pertandingan `LIVE`, dan jadwal mendatang.
3. **Jadwal & Detail Pertandingan:**
   - Pencarian tim, filter status (`LIVE`, `Akan Datang`, `Selesai`), dan detail pertandingan.
4. **Bracket Turnamen:**
   - Bagan pertandingan otomatis berdasarkan babak dari database Supabase.
5. **Panel Panitia (CRUD Penuh ke PostgreSQL Supabase):**
   - **Create:** Tambah jadwal pertandingan baru.
   - **Read:** Tampilkan seluruh pertandingan dan skor terkini.
   - **Update:** Update skor langsung (`+`/`-`) beserta status pertandingan dan edit detail pertandingan.
   - **Delete:** Hapus pertandingan dengan dialog konfirmasi.

## Menjalankan Secara Lokal
1. Salin `.env.example` menjadi `.env.local` lalu isi `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
2. Jalankan SQL pada `supabase/schema.sql` di SQL Editor Supabase.
3. Jalankan aplikasi:
   ```bash
   npm install
   npx expo start
   ```
   Tekan `w` untuk membuka versi Web atau scan QR menggunakan **Expo Go** di HP.
