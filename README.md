# Expense Tracker

Monorepo sederhana untuk aplikasi pencatatan pengeluaran harian dengan backend Go (Gin + Gorm + SQLite) dan frontend Next.js (Tailwind CSS).

## Arsitektur

- `backend/` – REST API menggunakan Gin, persistence dengan Gorm, database SQLite.
- `frontend/` – Next.js 16 App Router dengan Tailwind CSS dan SWR untuk fetching.

## Prasyarat

- Go 1.25+
- Node.js 20+
- npm 10+

## Konfigurasi Environment

### Backend

Backend tidak memerlukan konfigurasi environment khusus. Secara default database SQLite akan dibuat di `backend/expense.db`.

### Frontend

Salin berkas contoh environment dan sesuaikan bila perlu:

```bash
cd frontend
cp env.example .env.local
```

Variabel yang tersedia:

- `NEXT_PUBLIC_API_BASE_URL` – URL basis API backend (default: `http://localhost:8080/api`).

## Menjalankan Secara Lokal

### Backend

```bash
cd backend
go run ./...
```

Atau gunakan skrip bantu: `./scripts/run-backend.sh` (Linux/Mac) atau `.\scripts\run-backend.ps1` (Windows PowerShell).

Endpoint utama:

- `GET /health`
- `POST /api/users`
- `GET /api/categories`, `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id`
- `GET /api/expenses`, `POST /api/expenses`, `PUT /api/expenses/:id`, `DELETE /api/expenses/:id`

Autentikasi sederhana melalui header `X-User-ID` (default `1`). Server melakukan seeding user demo dan kategori dasar saat startup.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Aplikasi berjalan di `http://localhost:3000`.

Skrip bantu tersedia: `./scripts/run-frontend.sh` atau `.\scripts\run-frontend.ps1`.

Untuk menyalakan backend dan frontend sekaligus:

- Linux/Mac: `./scripts/dev.sh`
- Windows PowerShell: `.\scripts\dev.ps1`

## Testing

- Backend: `cd backend && go test ./...`
- Frontend: `cd frontend && npm run lint && npm run test`

## Struktur Database

- `users` – penyimpanan data pengguna.
- `categories` – kategori pengeluaran per pengguna.
- `expenses` – catatan pengeluaran, relasi ke kategori dan pengguna.

Auto migration dan seeding dijalankan otomatis saat server start.

## Catatan Tambahan

- Backend menggunakan driver SQLite pure Go (`github.com/glebarez/sqlite`) sehingga tidak membutuhkan CGO.
- Frontend menggunakan SWR hooks untuk sinkronisasi data dengan backend dan komponen telah dilengkapi pengujian dasar menggunakan Vitest + Testing Library.

