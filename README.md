# PENALTIES LIVE — Stadium Broadcast & Tournament Desk

Aplikasi web *zero-dependency* bergaya siaran langsung stadion (**UCL & BRI Liga 1 Dual Theme**) untuk menjalankan turnamen sepak bola lengkap: **Liga Penuh**, **Fase Grup + Gugur Fleksibel**, **Knockout 1–20 Tim**, **Match Normal dengan Jam Skala 90 Menit**, hingga **Adu Penalti**.

## Fitur Utama

- **Atmosfer Stadion Langsung (5 Layer Asset WebP Teroptimasi)**: Tribun malam penuh penonton, bendera suporter, lapangan rumput perspektif, gawang & jaring animasi (*net ripple* & *post shake*), sorot *floodlight*, LED Perimeter Board dinamis, dan **Web Audio Stadium Engine** prosedural.
- **Dual Broadcast Theme**: Tema **UEFA Champions League (UCL)** dan **BRI Liga 1 Indonesia**.
- **Mode Pertandingan Normal & Adu Penalti**:
  - Durasi real per babak (`1–45` menit) otomatis dikonversi proporsional ke menit sepak bola (`1'–45'`, `46'–90'`, `ET 91'–120'`).
  - Dukungan **Added Time (`+1'`, `+3'`, `+5'`)**, **Kartu Merah**, **Pencetak Gol & Top Skor (*Golden Boot*)**, serta transisi mulus ke **Extra Time → Adu Penalti** saat seri di fase gugur.
  - **Mode Nobar / Clean Broadcast (`F`)**: Tampilan stadion penuh `100vh` tanpa panel operator.
- **3 Format Turnamen (1–20 Tim)**:
  - **Knockout**: 1–20 tim dengan BYE otomatis & seimbang, opsi 1 Leg atau **2 Leg Home & Away + Agregat**, garis konektor siku 90°, *drag-to-pan* (klik kiri / tahan `Space`), tukar posisi, dan mulai dari **Bracket Kosong**.
  - **Fase Grup + Gugur Fleksibel**: 2–6 grup, pilihan lolos `Pos 1` atau `Top 2`, kuota **Runner-Up / Peringkat 3 Terbaik** lengkap dengan tabel lintas grup.
  - **Liga Penuh**: Klasemen otomatis (`M, W, D, L, GM, GK, SG, PTS, FORM 5 laga`), paginasi jadwal per pekan, dan **Input Skor Cepat (`SKOR`)**.
- **Database Tim Hybrid**: 20 klub Liga 1, 20 klub Eropa/UCL, 20 Timnas + pencarian online **TheSportsDB Free API v1** (termasuk logo/crest PNG).
- **Manajemen Data**: `EDIT ATURAN` tanpa reset skor, Multi-Save (`localStorage`), serta **Export / Import / Template `.json`** (lihat folder [`templates/`](templates/)).

## Cara Menjalankan

Aplikasi ini murni HTML/CSS/JS tanpa proses *build*. Cukup buka `index.html` langsung di browser, atau jalankan server statis lokal:

```bash
python -m http.server 8767
# Buka http://localhost:8767/index.html
```

Siap langsung di-deploy ke **GitHub Pages**, **Vercel**, atau **Netlify**.

## Keyboard Shortcuts

| Tombol | Fungsi |
| :--- | :--- |
| `Space` | Play/Pause jam pertandingan (Stadium) atau tahan untuk geser bagan (Bracket) |
| `A` / `D` | Catat `+ GOL` Tim A / Tim B (Match Normal) |
| `G` / `X` | Catat `GOL (O)` / `GAGAL (X)` (Adu Penalti) |
| `Z` | Undo gol / tendangan terakhir |
| `F` | Toggle Mode Nobar / Clean Broadcast (`100vh`) |
| `T` | Ganti tema siaran (`UCL` / `Liga 1`) |
| `M` | Toggle suara stadion (Web Audio) |
