/* ============================================================
   DATA TESTIMONI JH LAUNDRY
   Tambah testimoni asli di dalam tanda [ ] di bawah ini.
   Satu testimoni = satu blok { ... } dipisah koma. Contoh bentuknya:

   {
     nama: "Bu Rina",
     info: "Pelanggan sejak 2025",     // boleh dikosongkan: ""
     teks: "Cucian selalu rapi dan wangi, antar jemputnya tepat waktu.",
     bintang: 5,                        // 1 sampai 5, boleh dihapus
     sumber: "Google",                  // atau "WhatsApp", boleh dikosongkan
     foto: "img/testimoni/rina.jpg"     // tangkapan layar chat, boleh dihapus
   },

   Aturannya:
   - Pakai testimoni asli dan izin pelanggan untuk menampilkan namanya.
     Boleh pakai nama depan atau inisial, misalnya "Bu R.".
   - Testimoni yang paling atas tampil paling besar di halaman testimoni.
   - Selama daftar ini kosong, menu dan bagian testimoni di halaman utama
     otomatis tersembunyi.
   ============================================================ */
window.TESTIMONI = [
  { nama: "Miguel Tjondro", info: "", bintang: 5, sumber: "Google",
    teks: "Nyuci kiloan di JH Laundry nggak pernah mengecewakan. Baju pulang-pulang udah licin, wangi segar, dan rapi tinggal masuk lemari. Stafnya juga ramah banget, recommended pokoknya!" },
  { nama: "Haris Gh", info: "", bintang: 5, sumber: "Google",
    teks: "Laundry terbaik di Paris 2" }
];

/* Tempel link ulasan Google Business Profile di sini kalau sudah ada.
   Cara dapatnya: buka Google Business Profile > "Minta ulasan" > salin link.
   Kalau kosong, tombol "Tulis ulasan di Google" tidak ditampilkan. */
window.GOOGLE_REVIEW_URL = "https://g.page/r/CQVPqBaKjzzXECE/review";

window.WA = "6285346457272";
