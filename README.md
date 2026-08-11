# Pengaduan Masyarakat - Mobile (User Only)

Aplikasi mobile untuk user membuat dan memantau laporan pengaduan.
Terhubung ke backend yang sama dengan versi web — laporan dari mobile langsung masuk ke dashboard web admin/superadmin.

## Cara Install & Jalankan

### 1. Install dependencies
Buka terminal, masuk ke folder ini lalu jalankan:
```
npx expo install expo-router expo-secure-store expo-image-picker react-native-safe-area-context react-native-screens react-native-gesture-handler react-native-reanimated axios @react-native-async-storage/async-storage
```

### 2. Atur IP Backend
Edit file `lib/api.ts`:
- **Android Emulator**: sudah otomatis pakai `10.0.2.2`
- **HP Fisik**: ganti IP dengan IP komputer kamu
  - Cek IP: buka CMD → ketik `ipconfig` → lihat IPv4 Address
  - Contoh: `http://192.168.1.5:5000/api`

### 3. Pastikan backend jalan
```
cd ../backend
npm run dev
```

### 4. Jalankan mobile
```
npm start
```
Lalu scan QR dengan **Expo Go** app di HP, atau tekan `a` untuk Android emulator.

## Fitur
- Login & Register
- Dashboard (statistik laporan + recent)
- List laporan dengan filter status
- Buat laporan (judul, kategori, prioritas, lokasi, deskripsi, foto)
- Detail laporan + gambar inline (tap untuk zoom)
- Komentar / diskusi laporan
- Edit profil & ganti password
