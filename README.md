# sepak-bola-senja

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/utuh007/sepak-bola-senja/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/utuh007/sepak-bola-senja/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Sepak Bola Senja adalah game sepak bola jalanan 5 lawan 5 di waktu senja: Senja FC melawan Bintang FC di lapangan kampung, di bawah langit oranye, lampu gantung, dan sorak penonton. Pertandingan 2 menit — siapa paling banyak gol, dia menang.

## Cara main

Kamu mengendalikan pemain Senja FC yang berlingkar putih (otomatis pindah ke pemain paling dekat bola).

- **WASD / panah**: gerak
- **Spasi**: tendang ke gawang lawan (arahkan sedikit dengan atas/bawah)
- **Shift**: oper ke teman satu tim
- **Klik**: tendang ke arah titik yang diklik
- **Enter**: mulai · **R**: main lagi setelah peluit panjang

Kiper menjaga gawang, teman satu tim membantumu, dan lawan mengejar bola serta menembak kalau sudah dekat. Gol dirayakan dengan spanduk "GOOOL!", lalu kick-off lagi. Waktu habis, peluit panjang berbunyi dan skor akhir ditampilkan.

## Run it

Game ini file statis biasa — sajikan folder `game/` dari server statis apa pun, mis.:

```sh
python3 -m http.server 8080 --directory game
```

Lalu buka http://localhost:8080 di browser desktop.

## Screenshots

- `1-start.jpg` — layar judul
- `2-play.jpg` — tengah pertandingan, Senja unggul 1–0
- `3-goal.jpg` — perayaan gol, Senja 2–1
- `4-end.jpg` — peluit panjang, skor akhir

---

<sub>Entered on [make.fun](https://make.fun/?ref=5cen73np&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
