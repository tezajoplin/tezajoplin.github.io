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
    var selP = $("est-paket"), selL = $("est-layanan"), inKg = $("est-kg");
    var oTot = $("est-total"), oDet = $("est-detail"), oNote = $("est-note"), oSub = $("est-sub"), oAnt = $("est-antar"), oBtn = $("est-wa");
    var hitung = function () {
      var p = PAKET[selP.value];
      var tunggal = !p.t["Cuci Komplit"];                 // Cuci Kering dan Pakaian Bayi tidak punya jenis layanan
      selL.disabled = tunggal;
      var tarif = tunggal ? p.t[""] : p.t[selL.value];
      var kg = parseFloat(String(inKg.value).replace(",", "."));
      if (!(kg > 0)) { oTot.textContent = "Rp0"; oSub.textContent = "Rp0"; oAnt.textContent = "-"; oDet.textContent = "Isi berat cucian dulu"; oNote.textContent = ""; oBtn.href = wa("Halo JH Laundry, saya mau tanya laundry."); return; }
      var ditagih = Math.max(kg, p.min);
      var total = ditagih * tarif;
      var nama = selP.value + (tunggal ? "" : " " + selL.value);
      var gratis = kg >= 3;
      oTot.textContent = oSub.textContent = rp(total);
      oDet.textContent = ditagih.toLocaleString("id-ID") + " kg x " + rp(tarif);
      oAnt.textContent = gratis ? "Gratis" : "Gratis mulai 3 kg";
      var cat = [];
      if (kg < p.min) cat.push("Paket ini minimal " + p.min + " kg, jadi dihitung " + p.min + " kg.");
      if (gratis) cat.push("Gratis untuk area Paris 2 dan sekitarnya.");
      cat.push("Harga akhir mengikuti timbangan.");
      oNote.textContent = cat.join(" ");
      oBtn.href = wa("Halo JH Laundry, saya mau minta jemput cucian.\nPaket: " + nama + (p.lama ? " (selesai " + p.lama + ")" : "") +
        "\nPerkiraan berat: " + kg.toLocaleString("id-ID") + " kg\nEstimasi: " + rp(total) + "\nNama:\nAlamat:");
    };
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
