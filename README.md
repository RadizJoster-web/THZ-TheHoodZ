# TheHoodZ (THZ) — Official E-Commerce & Management System (UAS)

> **Proyek Akhir (UAS) — Pemrograman Web Tingkat Mahir (Kelompok AF)**  
> **Arsitektur:** Backend Laravel REST API (Sanctum Token Auth) + Frontend React SPA (Vite + React Router + Axios + Bootstrap 5)  
> **Tema:** Sistem Informasi Penjualan (*Streetwear Clothing Brand & Backoffice Management*)

---

**Daftar Kelompok**
- Radiz Dirganta (2411500107) [ Sendiri ]

---

## 1. Deskripsi & Tujuan Aplikasi

**TheHoodZ (THZ)** adalah aplikasi web e-commerce dan sistem manajemen penjualan pakaian streetwear (*Baju/T-Shirt, Jacket, Sweater, dan Hoodie*) yang dikembangkan dari proyek UTS monolitik Blade menjadi **arsitektur terpisah (decoupled)**:
1. **Backend (`Laravel REST API`):** Bertanggung jawab atas seluruh logika bisnis, validasi input, otentikasi token (`Laravel Sanctum`), otorisasi berbasis role, pengelolaan upload gambar lokal, dan penyediaan data berformat JSON konsisten melalui API Resources.
2. **Frontend (`React SPA` di folder `frontend/`):** Bertanggung jawab penuh atas antarmuka pengguna (*Storefront* bertema *Urban Brutalist Dark* dengan aksen Neon Lime `#D4FF00` & *Admin Backoffice* bertema *Sleek Matte Dark SaaS*), navigasi halaman menggunakan `React Router`, pengelolaan state dengan React Hooks (`useState`, `useEffect`, `useContext`), konsumsi API via `Axios`, serta visualisasi grafik menggunakan `Chart.js`.

---

## 2. Daftar Pembaruan UAS vs UTS (Alasan & Kesesuaian Ketentuan)

Bagian ini merangkum seluruh pembaruan yang ditambahkan pada Proyek UAS untuk memenuhi setiap poin ketentuan pada **Panduan Proyek Akhir (UAS)**:

| No | Ketentuan UAS | Pembaruan yang Diterapkan | Alasan & Manfaat Teknis / Bisnis |
| :---: | :--- | :--- | :--- |
| **1** | **Arsitektur Backend & Frontend Terpisah** | Memisahkan Laravel menjadi penyedia **REST API murni** (`routes/api.php`) dan membangun **React SPA** baru di folder `frontend/` (menghapus Blade lama). | Memenuhi prinsip *decoupled architecture* sehingga frontend dan backend dapat dikembangkan, diskalakan, dan di-deploy secara independen melalui komunikasi HTTP/JSON. |
| **2** | **Menambah Database (Minimal 5 Tabel)** | Menambahkan **2 tabel baru**: `cart_items` (Keranjang Belanja) dan `order_items` (Detail Transaksi), sehingga total menjadi **6 tabel utama** (+ `personal_access_tokens` Sanctum). | **Alasan `cart_items`:** Memungkinkan pelanggan menampung beberapa produk sekaligus sebelum checkout (tidak lagi terpaksa beli 1 per 1 seperti di UTS).<br>**Alasan `order_items`:** Memungkinkan 1 transaksi (`orders`) mencatat banyak produk dengan harga satuan & subtotal masing-masing secara akurat. |
| **3** | **Autentikasi API Berbasis Token** | Memasang **Laravel Sanctum** (`POST /api/login`, `/api/register`, `/api/logout`, `GET /api/me`) dengan Bearer Token dan Axios Interceptor di React. | Session cookie web tidak ideal untuk SPA terpisah; token Sanctum memastikan setiap request API terautentikasi secara stateless dan langsung tidak berlaku (*revoked*) saat logout. |
| **4** | **Otorisasi & Protected API** | Memperbarui `RoleMiddleware` agar merespons JSON `401`/`403` serta menambahkan `ProtectedRoute` dan `AdminRoute` di React Router. | Mencegah akses langsung oleh `customer` maupun pengguna tanpa token ke endpoint `/api/admin/*` sekaligus menjaga navigasi halaman di frontend. |
| **5** | **Minimal 4 Modul CRUD via REST API + API Resources** | Membangun 4 modul CRUD Admin via REST API (`categories`, `products`, `orders`, `users`) lengkap dengan *API Resource*, *search*, *filter*, *sorting*, dan *pagination*. | Memastikan format respons JSON konsisten (`success`, `message`, `data`, `meta`), validasi tetap terpusat di backend Laravel (`422`), dan pesan error ditampilkan jelas di React. |
| **6** | **Fitur Bisnis Baru Tema Penjualan** | Menambahkan **Keranjang Belanja (`CartPage`)**, **Checkout Multi-Item**, dan **Laporan Penjualan (`SalesReportPage` + `GET /api/admin/reports/sales`)**. | Melengkapi alur bisnis e-commerce nyata: pelanggan bisa belanja banyak item sekaligus, sementara admin bisa memantau rekap omzet per rentang tanggal, status, dan Top 5 produk terlaris. |
| **7** | **Penanganan State UI di React** | Menambahkan komponen reusable `LoadingState`, `EmptyState`, `ErrorAlert`, dan `PaginationBar` di seluruh halaman. | Memberikan pengalaman pengguna (*UX*) yang responsif saat menunggu respons API, saat hasil pencarian/data kosong, maupun saat terjadi error validasi dari server. |

---

## 3. Target Pengguna & Hak Akses (Role)

| Role | Hak Akses & Fitur Utama | Route Utama (React) |
| :--- | :--- | :--- |
| **`admin`** | Akses penuh ke Executive Dashboard (KPI & Chart.js), CRUD Kategori, CRUD Produk (multi-image upload + live preview), CRUD Pesanan & verifikasi bukti bayar (auto-restock saat cancelled), CRUD Pengguna & Role, serta **Laporan Penjualan**. | `/admin/dashboard`, `/admin/reports`, `/admin/*` |
| **`customer`** | Menjelajahi katalog publik, detail produk, mengelola **Keranjang Belanja**, melakukan **Checkout Multi-Item**, melihat riwayat pesanan beserta rincian item, dan mengunggah bukti pembayaran. Ditolak (`403 Forbidden`) jika mengakses endpoint `/api/admin/*`. | `/`, `/product/:slug`, `/cart`, `/my-orders` |

---

## 4. Rancangan Database & Entity Relationship Diagram (ERD)

### 4.1 Diagram Relasi Entitas (6 Tabel Utama)
```mermaid
erDiagram
    USERS ||--o{ CART_ITEMS : "owns (1:N)"
    USERS ||--o{ ORDERS : "places (1:N)"
    CATEGORIES ||--o{ PRODUCTS : "has (1:N)"
    PRODUCTS ||--o{ CART_ITEMS : "added_to (1:N)"
    PRODUCTS ||--o{ ORDER_ITEMS : "purchased_in (1:N)"
    ORDERS ||--|{ ORDER_ITEMS : "contains (1:N)"

    USERS {
        bigint id PK
        string name
        string username UK
        string email UK
        string password
        enum role "admin, customer"
        timestamp created_at
    }

    CATEGORIES {
        bigint id PK
        string name
        string slug UK
        text description
        timestamp created_at
    }

    PRODUCTS {
        bigint id PK
        bigint category_id FK
        string name
        string slug UK
        enum size "S, M, L, XL, XXL"
        unsignedInteger price
        unsignedInteger stock
        string image
        json images
        text description
    }

    CART_ITEMS {
        bigint id PK
        bigint user_id FK
        bigint product_id FK
        unsignedInteger quantity
        timestamp created_at
    }

    ORDERS {
        bigint id PK
        string order_code UK
        bigint user_id FK
        bigint product_id FK "nullable"
        unsignedInteger quantity
        unsignedBigInteger total_price
        text shipping_address
        string payment_proof "nullable"
        enum status "pending, paid, shipped, completed, cancelled"
        timestamp created_at
    }

    ORDER_ITEMS {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        unsignedInteger quantity
        unsignedInteger unit_price
        unsignedBigInteger subtotal
    }
```

### 4.2 Penjelasan Tabel & Relasi
1. **`users`**: Data kredensial akun (`password` di-hash `bcrypt`), `username` unik, dan `role` (`admin` / `customer`). Berelasi `1:N` ke `cart_items` dan `orders`.
2. **`categories`**: Kategori pakaian (*Baju, Jacket, Sweater, Hoodie*). Berelasi `1:N` ke `products`.
3. **`products`**: Katalog pakaian lengkap dengan ukuran, harga, stok, foto cover (`image`), dan galeri multi-foto (`images` JSON). Berelasi `N:1` ke `categories` serta `1:N` ke `cart_items` dan `order_items`.
4. **`cart_items` *(Baru — UAS)***: Menyimpan item keranjang belanja per user (`unique(user_id, product_id)`).
5. **`orders`**: Header transaksi pesanan (`order_code`, `total_price`, `shipping_address`, `payment_proof`, `status`). Berelasi `1:N` ke `order_items`.
6. **`order_items` *(Baru — UAS)***: Rincian setiap produk yang dibeli dalam satu transaksi (`unit_price`, `quantity`, `subtotal`), mendukung pembelian multi-item dari keranjang.

---

## 5. Dokumentasi Endpoint REST API

**Base URL Lokal:** `http://127.0.0.1:8000/api`  
**Header Standar:** `Accept: application/json` (dan `Authorization: Bearer <token>` untuk endpoint terlindungi).

### 5.1 Autentikasi & Publik
| Method | Endpoint | Auth | Fungsi | Parameter / Body Utama |
| :--- | :--- | :---: | :--- | :--- |
| `POST` | `/api/register` | Public | Registrasi customer baru | `username`, `name`, `email`, `password`, `password_confirmation` |
| `POST` | `/api/login` | Public | Login & terbitkan token Sanctum | `email`, `password` |
| `GET` | `/api/me` | Sanctum | Ambil profil user aktif | - |
| `POST` | `/api/logout` | Sanctum | Revoke token aktif | - |
| `GET` | `/api/categories` | Public | Daftar kategori + jumlah produk | - |
| `GET` | `/api/products` | Public | Katalog produk | `?search=`, `?category=`, `?size=`, `?sort=`, `?page=`, `?per_page=` |
| `GET` | `/api/products/{slug}` | Public | Detail produk + galeri + produk serupa | Path `slug` |

### 5.2 Customer (Keranjang, Checkout & Pesanan) — Middleware: `auth:sanctum`, `role:customer,admin`
| Method | Endpoint | Fungsi | Parameter / Body Utama |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | Ambil isi keranjang & total harga | - |
| `POST` | `/api/cart` | Tambah produk ke keranjang | `product_id`, `quantity` |
| `PUT` | `/api/cart/{cartItem}` | Ubah jumlah item keranjang | `quantity` |
| `DELETE` | `/api/cart/{cartItem}` | Hapus item dari keranjang | - |
| `POST` | `/api/checkout` | Checkout dari keranjang / direct | `shipping_address`, `payment_proof` (file, opsional), `product_id` (opsional) |
| `GET` | `/api/my-orders` | Riwayat pesanan user + `order_items` | - |
| `POST` | `/api/my-orders/{order}/upload-proof` | Unggah/ganti bukti transfer | `payment_proof` (`multipart/form-data`, max 2MB) |

### 5.3 Admin Backoffice — Middleware: `auth:sanctum`, `role:admin`
| Method | Endpoint | Fungsi | Parameter / Body Utama |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | Ringkasan KPI, data Chart.js, pesanan terbaru, stok menipis | - |
| `GET` | `/api/admin/reports/sales` | **Laporan Penjualan** (omzet, top 5 produk, rincian transaksi) | `?start_date=`, `?end_date=`, `?status=` |
| `GET/POST/PUT/DELETE` | `/api/admin/categories` | CRUD Kategori Pakaian | `name`, `description`, `?search=`, `?page=` |
| `GET/POST/PUT/DELETE` | `/api/admin/products` | CRUD Produk + multi-image upload | `category_id`, `name`, `size`, `price`, `stock`, `description`, `images[]` |
| `GET/POST/PUT/DELETE` | `/api/admin/orders` | CRUD Pesanan & update status | `status`, `shipping_address`, `payment_proof`, `?status=`, `?search=` |
| `GET/POST/PUT/DELETE` | `/api/admin/users` | CRUD Akun Pengguna & Role | `name`, `username`, `email`, `role`, `password`, `?search=`, `?role=` |

### 5.4 Contoh Response JSON (`POST /api/login`)
```json
{
  "success": true,
  "message": "Login berhasil.",
  "data": {
    "token": "1|xYzAbCdEfGhIjKlMnOpQrStUvWxYz...",
    "user": {
      "id": 1,
      "name": "Admin TheHoodZ",
      "username": "admin",
      "email": "admin@thehoodz.com",
      "role": "admin"
    }
  }
}
```

---

## 6. Screenshot Halaman & Fitur Utama (React SPA + Laravel API)

### 6.1 Storefront & Alur Pelanggan
#### 1. Halaman Utama Katalog Storefront (5 Produk Unik + 2 Varian)
![Storefront Home](docs/screenshots/uas_01_home.png)

#### 2. Halaman Detail Produk & Galeri Multi-Gambar
![Detail Produk](docs/screenshots/uas_02_product_detail.png)

#### 3. Halaman Login Pengguna (Sanctum Token Auth)
![Login Page](docs/screenshots/uas_03_login.png)

#### 4. Keranjang Belanja & Multi-Item Checkout *(Fitur Baru UAS)*
![Cart Page](docs/screenshots/uas_04_cart.png)

#### 5. Riwayat Pesanan Saya & Upload Bukti Bayar
![My Orders](docs/screenshots/uas_05_my_orders.png)

### 6.2 Backoffice Admin Dashboard
#### 6. Executive Dashboard Admin (KPI + Chart.js + Low Stock Alert)
![Admin Dashboard](docs/screenshots/uas_06_admin_dashboard.png)

#### 7. Modul CRUD Produk Pakaian Admin
![Admin Products](docs/screenshots/uas_07_admin_products.png)

#### 8. Modul CRUD Pesanan & Verifikasi Bukti Bayar
![Admin Orders](docs/screenshots/uas_08_admin_orders.png)

#### 9. Laporan Penjualan & Top 5 Produk Terlaris *(Fitur Baru UAS)*
![Admin Sales Report](docs/screenshots/uas_09_admin_sales_report.png)

#### 10. Modul CRUD Manajemen User & Role
![Admin Users](docs/screenshots/uas_10_admin_users.png)

---

## 7. Cara Menjalankan Aplikasi (Backend + Frontend)

### Prasyarat
- PHP `>= 8.2`, Composer `>= 2.x`, Node.js `>= 18.x`, dan MySQL/MariaDB.

### Langkah 1 — Jalankan Backend Laravel REST API
```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan storage:link
php artisan serve --port=8000
```
*(API aktif di `http://127.0.0.1:8000/api`)*

### Langkah 2 — Jalankan Frontend React SPA
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
*(Aplikasi React aktif di `http://localhost:5173`)*

### Langkah 3 — Pengujian Otomatis API
```bash
php artisan test tests/Feature/ApiFlowTest.php
```

---

## 8. Akun Pengujian Default (Seeder)

| Role | Email | Password | Akses |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@thehoodz.com` | `password123` | Dashboard, 4 Modul CRUD, Laporan Penjualan |
| **Customer** | `customer@thehoodz.com` | `password123` | Katalog, Keranjang Belanja, Checkout, Pesanan Saya |
