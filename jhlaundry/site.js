/* JH Laundry: kalkulator estimasi dan tampilan testimoni.
   Data harga ada di PAKET di bawah. Ubah di sini kalau tarif berubah
   (papan harga di index.html juga perlu diubah). */
(function () {
  var WA = window.WA || "6285346457272";
  var TM = Array.isArray(window.TESTIMONI) ? window.TESTIMONI : [];
  var rp = function (n) { return "Rp" + Math.round(n).toLocaleString("id-ID"); };
  var wa = function (text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); };

  /* ---------- kalkulator estimasi ---------- */
  var PAKET = {
    "Reguler":      { min: 3, lama: "2 hari",   t: { "Cuci Komplit": 7000, "Cuci Lipat": 5000, "Setrika Wangi": 5000 } },
    "1 Hari":       { min: 3, lama: "1 hari",   t: { "Cuci Komplit": 8000, "Cuci Lipat": 6000, "Setrika Wangi": 6000 } },
    "Kilat 12 Jam": { min: 2, lama: "12 jam",   t: { "Cuci Komplit": 12000, "Cuci Lipat": 10000, "Setrika Wangi": 10000 } },
    "Kilat 5 Jam":  { min: 2, lama: "5 jam",    t: { "Cuci Komplit": 14000, "Cuci Lipat": 11000, "Setrika Wangi": 11000 } },
    "Cuci Kering":  { min: 5, lama: "",         t: { "": 4000 } },
    "Pakaian Bayi": { min: 2, lama: "",         t: { "": 12000 } }
  };
  var form = document.getElementById("est");
  if (form) {
    var $ = function (id) { return document.getElementById(id); };
    var boxK = $("est-kiloan"), boxS = $("est-barang"), oBaris = $("est-baris");
    var oTot = $("est-total"), oNote = $("est-note"), oAnt = $("est-antar"), oBtn = $("est-wa");
    var mkEl = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

    /* Barang satuan dibaca dari daftar harga di halaman, jadi harga cukup diubah di satu tempat.
       Harga rentang (boneka) tidak bisa dihitung, jadi tidak ikut. */
    var barang = [], grup = [];
    var angka = function (s) { return parseInt(s.replace(/\./g, ""), 10); };
    var daftar = function (judul, items) {
      grup.push({ judul: judul, ids: items.map(function (it) { return barang.push(it) - 1; }) });
    };
    var ukuran = [].slice.call(document.querySelectorAll("#satuan thead th")).slice(1).map(function (e) { return e.textContent; });
    var sprei = [];
    document.querySelectorAll("#satuan tbody tr").forEach(function (tr) {
      tr.querySelectorAll("td").forEach(function (td, i) { sprei.push({ nama: tr.querySelector("th").textContent + " " + ukuran[i], harga: angka(td.textContent) }); });
    });
    daftar("Sprei dan bedcover", sprei);
    document.querySelectorAll("#satuan .daftar section").forEach(function (sec) {
      var items = [];
      sec.querySelectorAll("li").forEach(function (li) {
        var h = li.querySelector("b").textContent;
        if (/^[\d.]+$/.test(h)) items.push({ nama: li.querySelector("span").textContent, harga: angka(h) });
      });
      daftar(sec.querySelector("h3").textContent, items);
    });

    var baru = function (tpl, box) {
      var row = $(tpl).content.firstElementChild.cloneNode(true);
      row.querySelector(".hapus").addEventListener("click", function () {
        var next = row.previousElementSibling || row.nextElementSibling;
        row.remove(); rapikan(); hitung();
        var f = next && next.querySelector("select"); (f || $(box === boxK ? "est-add-kilo" : "est-add-satuan")).focus();
      });
      box.appendChild(row); return row;
    };
    var barisKilo = function (kg) { var r = baru("tpl-kilo", boxK); r.querySelector(".kg").value = kg; return r; };
    var barisSatuan = function () {
      var r = baru("tpl-satuan", boxS), sel = r.querySelector(".item"), n = r.querySelector(".n");
      grup.forEach(function (g) {
        var og = document.createElement("optgroup"); og.label = g.judul;
        g.ids.forEach(function (id) { var o = mkEl("option", "", barang[id].nama + " (" + rp(barang[id].harga) + ")"); o.value = id; og.appendChild(o); });
        sel.appendChild(og);
      });
      var geser = function (d) { n.value = Math.max(1, (parseInt(n.value, 10) || 0) + d); hitung(); };
      r.querySelector(".kurang").addEventListener("click", function () { geser(-1); });
      r.querySelector(".lebih").addEventListener("click", function () { geser(1); });
      return r;
    };
    /* Tombol Hapus hanya muncul kalau ada lebih dari satu baris di kelompoknya. */
    var rapikan = function () {
      [boxK, boxS].forEach(function (box) {
        box.querySelectorAll(".hapus").forEach(function (b) { b.hidden = box.children.length < 2; });
      });
    };

    var hitung = function () {
      var kiloan = 0, satuan = 0, berat = 0, psnK = [], psnS = [], cat = [];
      oBaris.textContent = "";
      var tulis = function (kiri, kanan) { var ln = mkEl("div", "ln"); ln.appendChild(mkEl("span", "", kiri)); ln.appendChild(mkEl("b", "", kanan)); oBaris.appendChild(ln); };
      boxK.querySelectorAll(".kilo").forEach(function (r) {
        var sp = r.querySelector(".p").value, p = PAKET[sp], selL = r.querySelector(".l");
        var tunggal = !p.t["Cuci Komplit"];                 // Cuci Kering dan Pakaian Bayi tidak punya jenis layanan
        selL.disabled = tunggal;
        var kg = parseFloat(r.querySelector(".kg").value.replace(",", "."));
        if (!(kg > 0)) return;
        var ditagih = Math.max(kg, p.min), tarif = tunggal ? p.t[""] : p.t[selL.value], h = ditagih * tarif;
        var nama = sp + (tunggal ? "" : " " + selL.value);
        kiloan += h; berat += kg;
        tulis(nama + ", " + ditagih.toLocaleString("id-ID") + " kg", rp(h));
        psnK.push("- " + nama + (p.lama ? " (selesai " + p.lama + ")" : "") + ", " + kg.toLocaleString("id-ID") + " kg: " + rp(h));
        if (kg < p.min) cat.push(sp + " minimal " + p.min + " kg, jadi dihitung " + p.min + " kg.");
      });
      boxS.querySelectorAll(".sat").forEach(function (r) {
        var id = r.querySelector(".item").value, n = parseInt(r.querySelector(".n").value, 10);
        if (id === "" || !(n > 0)) return;
        var it = barang[+id], h = n * it.harga;
        satuan += h; tulis(n + " x " + it.nama, rp(h)); psnS.push("- " + n + " x " + it.nama + ": " + rp(h));
      });
      var total = kiloan + satuan;
      oTot.textContent = rp(total);
      if (!total) { oAnt.textContent = "-"; oNote.textContent = "Isi berat cucian atau pilih barang satuan."; oBtn.href = wa("Halo JH Laundry, saya mau tanya laundry."); return; }
      var gratis = berat >= 3;
      oAnt.textContent = gratis ? "Gratis" : (berat ? "Gratis mulai 3 kg" : "Tanya lewat WhatsApp");
      if (gratis) cat.push("Gratis untuk area Paris 2 dan sekitarnya.");
      if (satuan) cat.push("Waktu selesai barang satuan kami kabari lewat WhatsApp.");
      cat.push("Harga akhir mengikuti " + (berat ? "timbangan." : "pengecekan barang."));
      oNote.textContent = cat.join(" ");
      var pesan = "Halo JH Laundry, saya mau minta jemput cucian.";
      if (psnK.length) pesan += "\nKiloan:\n" + psnK.join("\n");
      if (psnS.length) pesan += "\nSatuan:\n" + psnS.join("\n");
      oBtn.href = wa(pesan + "\nEstimasi total: " + rp(total) + "\nNama:\nAlamat:");
    };

    barisKilo("5"); barisSatuan(); rapikan();
    $("est-add-kilo").addEventListener("click", function () { var r = barisKilo(""); rapikan(); hitung(); r.querySelector(".p").focus(); });
    $("est-add-satuan").addEventListener("click", function () { var r = barisSatuan(); rapikan(); hitung(); r.querySelector(".item").focus(); });
    ["input", "change"].forEach(function (ev) { form.addEventListener(ev, hitung); });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    hitung();
  }

  /* ---------- testimoni ---------- */
  var demo = /contoh/.test(location.hash);
  var contoh = [
    { nama: "Nama Pelanggan", info: "Keterangan singkat", bintang: 5, sumber: "Google", contoh: true,
      teks: "Di sini muncul isi testimoni dari pelanggan. Teks yang panjang akan turun ke baris berikutnya dengan sendirinya, jadi tidak perlu dipotong." },
    { nama: "Nama Pelanggan", info: "Pelanggan sejak 2025", bintang: 5, sumber: "WhatsApp", contoh: true,
      teks: "Testimoni yang lebih pendek tampil di kartu yang lebih kecil." },
    { nama: "Nama Pelanggan", info: "", bintang: 5, sumber: "Google", contoh: true,
      teks: "Kartu ketiga. Tangkapan layar chat WhatsApp juga bisa ditampilkan di bawah teks." }
  ];
  var list = TM.length ? TM : (demo ? contoh : []);

  var mk = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  var kartu = function (t, besar) {
    var c = mk("figure", "tm-card" + (besar ? " big" : ""));
    var n = Math.max(0, Math.min(5, t.bintang == null ? 5 : t.bintang));
    if (n) { var s = mk("div", "stars", "★★★★★".slice(0, n)); s.setAttribute("aria-label", n + " dari 5 bintang"); c.appendChild(s); }
    c.appendChild(mk("blockquote", "", t.teks));
    if (t.foto) { var im = mk("img"); im.src = t.foto; im.alt = "Tangkapan layar testimoni dari " + t.nama; im.loading = "lazy"; c.appendChild(im); }
    var w = mk("figcaption", "tm-who"); w.appendChild(mk("strong", "", t.nama));
    if (t.info) w.appendChild(mk("span", "", t.info));
    if (t.sumber) w.appendChild(mk("span", "chip", t.sumber));
    if (t.contoh) w.appendChild(mk("span", "chip", "Contoh tampilan"));
    c.appendChild(w); return c;
  };
  var isi = function (el, arr, pakaiBesar) {
    el.textContent = "";
    arr.forEach(function (t, i) { el.appendChild(kartu(t, pakaiBesar && i === 0)); });
  };

  if (TM.length) document.querySelectorAll("[data-tm]").forEach(function (e) { e.hidden = false; });

  var home = document.getElementById("tm-home");
  if (home && TM.length) {
    document.getElementById("tm-home-sec").hidden = false;
    isi(home, TM.slice(0, 3), false);
    var more = document.getElementById("tm-more"); if (more) more.hidden = TM.length <= 3;
  }

  var all = document.getElementById("tm-all");
  if (all) {
    var kosong = document.getElementById("tm-empty");
    if (list.length) {
      isi(all, list, true); if (kosong) kosong.hidden = true;
      if (!TM.length) document.getElementById("demo-note").hidden = false;
    } else if (kosong) kosong.hidden = false;
  }

  document.querySelectorAll("[data-wa-tm]").forEach(function (a) {
    a.href = wa("Halo JH Laundry, ini testimoni saya:\n\nNama:\nTestimoni:\n\n(Boleh nama ditampilkan di website? Ya / Tidak)");
  });
  if (window.GOOGLE_REVIEW_URL) document.querySelectorAll("[data-google]").forEach(function (a) { a.href = window.GOOGLE_REVIEW_URL; a.hidden = false; });

  /* ---------- foto asli ---------- */
  /* Taruh file di folder foto/ dengan nama yang pas. Kalau belum ada, ilustrasi tetap tampil. */
  document.querySelectorAll("[data-foto]").forEach(function (el) {
    var im = new Image();
    im.alt = el.getAttribute("data-alt");
    im.onload = function () { el.appendChild(im); };
    im.src = el.getAttribute("data-foto");
  });

  /* ---------- gelembung air ---------- */
  var air = mk("div", "bubbles"); air.setAttribute("aria-hidden", "true");
  var n = window.innerWidth < 700 ? 9 : 20;
  for (var k = 0; k < n; k++) {
    var b = mk("i"), d = 7 + Math.random() * 21, t = 14 + Math.random() * 16;
    var kiri = k % 3 === 0 ? Math.random() * 100 : (k % 2 ? Math.random() * 14 : 86 + Math.random() * 12);
    b.style.cssText = "width:" + d + "px;height:" + d + "px;left:" + kiri + "%;animation-duration:" + t + "s;animation-delay:-" + (Math.random() * t) + "s;--geser:" + (Math.random() * 80 - 40) + "px";
    air.appendChild(b);
  }
  document.body.appendChild(air);
})();
