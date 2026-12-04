# SPACIUM-G SEVENGER — Optimasi Kinerja Sistem Terintegrasi

Repositori ini berisi kode sumber dan dokumentasi optimasi kinerja aplikasi web dashboard IoT **SPACIUM-G SEVENGER** untuk memenuhi tugas Pertemuan 14 (Optimasi Kinerja Sistem Terintegrasi), Program Studi Teknologi Informasi, Fakultas Teknik, Universitas Tidar.

- **Mata Kuliah:** Teknologi Sistem Terintegrasi (Semester 20261)
- **Dosen Pengampu:** Ir. Ikhwan Alfath Nurul Fathony, S.Kom., M.Kom.
- **Kelompok:** Kelompok 14
  - Rino Ahmad Raga (Koordinator)
  - Muhamad Ridwansah
- **URL Deployment (Cloudflare Workers):** `https://sgs01-web.tifrombel2.workers.dev`

---

## 1. Gambaran Umum Aplikasi

**SPACIUM-G SEVENGER** adalah aplikasi web *monitoring real-time* untuk robot tank dan sistem deteksi dini kebakaran berbasis mikrokontroler ESP32. 
Aplikasi menerima data telemetri sensor (api/flame sensor, buzzer, suhu & kelembapan DHT22, gas/asap MQ-2, jarak ultrasonik HY-SRF05, status gerakan robot, dan koneksi Blynk) melalui protokol **MQTT over Secure WebSocket (WSS)**.

### Struktur Direktori
```text
sgs01-web/
├── css/
│   └── style.css          # Styling antarmuka tema gelap & indikator status
├── js/
│   ├── config.js          # Konfigurasi broker MQTT, topik, dan ambang batas sensor
│   ├── mqtt-service.js    # Layanan koneksi klien MQTT & mekanisme reconnect
│   └── app.js             # Logika pembaruan tampilan (DOM rendering) telemetri
├── _headers               # Konfigurasi Cache-Control untuk Cloudflare (branch optimized)
├── index.html             # Struktur halaman utama dashboard
└── README.md              # Dokumentasi repositori
