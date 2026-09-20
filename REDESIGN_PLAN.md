# PC Monitor — UI/UX Redesign Plan v2 ("Snow Bengal Dark")

> Plan lama tidak dipakai. Ini plan baru, disetujui user.

## Keputusan Desain
- **Gaya:** Compact dense dashboard ala Grafana — info padat, cocok untuk monitor 24/7
- **Tema:** Dark mode tetap, base warm-neutral (bukan hitam/biru gelap), palet terinspirasi snow bengal: ivory, taupe, cream, bronze
- **Cakupan:** Perubahan total — layout, navigasi, dan semua komponen didesain ulang
- **Navigasi:** Sidebar navigation, halaman tetap terpisah (Dashboard, Services, Logs, Alerts, Settings)

## 1. Design Tokens (rewrite `lib/tokens.ts`)

Palette "Snow Bengal Dark" (warm neutral dark, semua hue ditarik ke warm/khaki):

```
bg:
  base:      #1a1714   (warm charcoal, bukan #0d1117 biru)
  surface:   #242019   (card)
  elevated:  #2e2921   (hover/elevated card)
  sidebar:   #15120f   (sidebar lebih gelap dari content)

border:
  default:   #3a342b
  muted:     #2a251f

text:
  primary:   #ece7dd   (ivory)
  secondary: #a89f8d   (taupe)
  muted:     #6e675a

accent:
  cream:     #d6c9a8   (highlight brand / selektor aktif)
  bronze:    #b08d57   (primary action, logo, link)
  success:   #6fbf73
  warning:   #d9a441
  critical:  #d95d51
  info:      #6a9fb5
  purple:    #a488c4   (disk)
  cyan:      #5ab8bd   (network)
```

- **Typography:** mono di semua angka/data (tabular-nums), sans untuk label. Font size kecil (12–13px base data, 11px label uppercase tracking-wide).
- **Density:** padding kartu 12px, gap grid 8–10px, row tabel/list 28–32px.
- **Radius:** kecil (4–6px), look teknis. Tanpa glow/gradien — flat, garis tegas.

## 2. Layout Shell (baru)

```
┌──────────┬─────────────────────────────────────────┐
│ SIDEBAR  │  TOPBAR (status pill, clock, refresh)   │
│ logo     ├─────────────────────────────────────────┤
│ nav      │                                         │
│  ▸ Dashboard   [ konten dense grid ]            │
│  ▸ Services                                        │
│  ▸ Logs                                            │
│  ▸ Alerts                                          │
│  ▸ Settings                                        │
│ ...                                                │
│ footer: uptime, host, versi                        │
└──────────┴─────────────────────────────────────────┘
```

- Sidebar fixed 220px (collapsible ke 56px icon-only, state di localStorage).
- Topbar tipis (44px): overall status pill, jam live, timestamp update terakhir, tombol auto-refresh.
- Buat `AppShell` (`components/ui/AppShell.tsx`) yang membungkus semua halaman di `app/layout.tsx` — Navigation lama diganti/dihapus.

## 3. Per-Halaman

### Dashboard (`app/page.tsx`)
- Baris atas: 4 stat strip mini (CPU / RAM / Disk / Uptime) — angka besar mono + sparkline kecil, satu baris tipis, bukan kartu besar.
- Grid dense 12-col: services (ringkas, list baris bukan kartu besar), ports, tailscale, power — menyatu seperti panel Grafana, bukan stack kartu vertikal.
- History chart full-width di bawah, tinggi ~180px.

### Services (`app/services/page.tsx`)
- Tabel/list padat: nama, status dot, actions inline (start/stop/restart sebagai icon buttons), last-action.
- Bukan kartu per service.

### Logs (`app/logs/page.tsx`)
- Layout 2 kolom: filter sidebar (service list) + log stream mono dengan level badges, virtualized/tail 200 baris.

### Alerts & Settings
- Restyle dengan tokens baru + komponen primitives baru; struktur data tidak berubah.

## 4. Komponen Baru / Rewrite (`components/ui/`)
| Komponen | Aksi |
|---|---|
| `AppShell.tsx` | BARU — sidebar + topbar shell |
| `StatStrip.tsx` | BARU — stat mini + sparkline |
| `Panel.tsx` (ganti Card) | Panel Grafana-style: header tipis dengan judul uppercase + border bawah |
| `ServiceList.tsx` | Ganti ServiceCard — baris padat |
| `primitives/Button, Badge, Navigation` | Rewrite dgn tokens baru; Navigation → Sidebar |
| `ResourceCard, HistoryChart, PortsCard, TailscaleCard, PowerPanel, LogsPanel, Toast` | Rewrite tampilan, logic dipertahankan |

## 5. Urutan Pengerjaan
1. Rewrite `lib/tokens.ts` + `globals.css` (CSS variables warm dark)
2. `AppShell` + Sidebar + Topbar, pasang di `app/layout.tsx`
3. Rewrite primitives (Panel, Button, Badge, Sidebar)
4. Dashboard
5. Services, Logs
6. Alerts, Settings
7. Hapus komponen lama yang tergantikan, `npm run build` untuk verifikasi

## Out of scope
- Tidak ada perubahan API routes / `lib/server` / data logic
- Tidak ada light mode / theme toggle (dark fixed)
