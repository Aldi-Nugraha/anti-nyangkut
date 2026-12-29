// ===== NOTIF TOAST =====
let timerNotif;
function notif(pesan, tipe = 'peringatan') {
  const el = document.getElementById('notif');
  el.textContent = pesan;
  el.className = 'muncul' + (tipe === 'sukses' ? ' sukses' : '');
  clearTimeout(timerNotif);
  timerNotif = setTimeout(() => el.className = '', 3000);
}
// ===== FORMAT ANGKA =====
function ambilAngka(id) { return Number(document.getElementById(id).value.replace(/\./g, '')) || 0; }
function ambilDesimal(id) { return Number(document.getElementById(id).value.replace(',', '.')) || 0; }
function tampilDesimal(angka) { return Number(angka).toLocaleString('id-ID', { maximumFractionDigits: 2 }); }
const totalTersimpan = localStorage.getItem('totalPorto');
if (totalTersimpan) {
  document.getElementById('totalPorto').value = Number(totalTersimpan).toLocaleString('id-ID');
  document.getElementById('portoKalkulator').value = Number(totalTersimpan).toLocaleString('id-ID');
}
document.querySelectorAll('.uang').forEach(input => {
  input.addEventListener('input', () => {
    const angka = input.value.replace(/\D/g, '');
    input.value = angka ? Number(angka).toLocaleString('id-ID') : '';
    if (input.id === 'totalPorto' || input.id === 'portoKalkulator') {
      document.getElementById('totalPorto').value = input.value;
      document.getElementById('portoKalkulator').value = input.value;
      localStorage.setItem('totalPorto', angka || 0);
      tampilPorto();
    }
  });
});
// ===== MODE GELAP / TERANG =====
if (localStorage.getItem('tema') === 'terang') document.body.classList.add('terang');
document.getElementById('tombolTema').textContent = document.body.classList.contains('terang') ? '🌙 Mode Gelap' : '☀️ Mode Terang';
function gantiTema() {
  document.body.classList.toggle('terang');
  const tema = document.body.classList.contains('terang') ? 'terang' : 'gelap';
  localStorage.setItem('tema', tema);
  document.getElementById('tombolTema').textContent = tema === 'terang' ? '🌙 Mode Gelap' : '☀️ Mode Terang';
}
// ===== NAVIGASI =====
function tampilHalaman(id, tombol) {
  document.querySelectorAll('.halaman').forEach(h => h.classList.remove('aktif'));
  document.getElementById(id).classList.add('aktif');
  document.querySelectorAll('.menu').forEach(m => m.classList.remove('aktif'));
  tombol.classList.add('aktif');
}
// ===== DASHBOARD PORTO =====
let porto = JSON.parse(localStorage.getItem('porto')) || [];
let indexEdit = -1;
function resetForm() {
  indexEdit = -1;
  document.getElementById('kodeSaham').value = '';
  document.getElementById('nilaiSaham').value = '';
  document.getElementById('pnlSaham').value = '';
  document.getElementById('skorPorto').value = '';
  document.getElementById('tombolTambah').textContent = 'Tambah Saham';
  document.getElementById('tombolBatal').style.display = 'none';
}
function batalEdit() { resetForm(); notif('Edit dibatalkan', 'sukses'); }
function tambahSaham() {
  const saham = {
    kode: document.getElementById('kodeSaham').value.toUpperCase().trim(),
    nilai: ambilAngka('nilaiSaham'),
    pnl: Math.round(Number(document.getElementById('pnlSaham').value)),
    skor: ambilDesimal('skorPorto')
  };
  if (!saham.kode || !saham.nilai) { notif('Kode saham dan nilai wajib diisi'); return; }
  if (document.getElementById('pnlSaham').value.trim() === '') { notif('P&L wajib diisi, isi 0 kalo emang impas'); return; }
  if (!saham.skor || saham.skor < 1 || saham.skor > 5) { notif('Skor checklist wajib diisi, 1 sampai 5'); return; }
  const indexDobel = porto.findIndex((s, i) => s.kode === saham.kode && i !== indexEdit);
  if (indexDobel !== -1) { notif(saham.kode + ' udah ada di porto, klik Edit di kartunya aja'); return; }
  if (indexEdit === -1) { porto.push(saham); notif(saham.kode + ' berhasil ditambah ke porto', 'sukses'); }
  else { porto[indexEdit] = saham; notif(saham.kode + ' berhasil diperbarui', 'sukses'); }
  localStorage.setItem('porto', JSON.stringify(porto));
  tampilPorto();
  resetForm();
}
function editSaham(index) {
  const s = porto[index];
  indexEdit = index;
  document.getElementById('kodeSaham').value = s.kode;
  document.getElementById('nilaiSaham').value = s.nilai.toLocaleString('id-ID');
  document.getElementById('pnlSaham').value = Math.round(s.pnl);
  document.getElementById('skorPorto').value = tampilDesimal(s.skor);
  document.getElementById('tombolTambah').textContent = 'Simpan Perubahan';
  document.getElementById('tombolBatal').style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  notif('Lagi edit ' + s.kode + ', ubah terus klik Simpan Perubahan');
}
function hapusSaham(index) {
  const kode = porto[index].kode;
  porto.splice(index, 1);
  localStorage.setItem('porto', JSON.stringify(porto));
  tampilPorto();
  if (index === indexEdit) resetForm();
  notif(kode + ' dihapus dari porto', 'sukses');
}
function tampilPorto() {
  const total = ambilAngka('totalPorto');
  const wadah = document.getElementById('daftarPorto');
  wadah.innerHTML = '';
  const totalSaham = porto.reduce((jumlah, s) => jumlah + s.nilai, 0);
  const cash = total - totalSaham;
  document.getElementById('ringkasanPorto').innerHTML = `<div class="ringkasan"><div class="kartu"><small>Total Porto</small><b>Rp${total.toLocaleString('id-ID')}</b></div><div class="kartu"><small>Di Saham</small><b>Rp${totalSaham.toLocaleString('id-ID')}</b></div><div class="kartu"><small>Cash</small><b class="${cash < 0 ? 'merah' : 'hijau'}">Rp${cash.toLocaleString('id-ID')}</b></div></div>`;
  porto.forEach((s, index) => {
    const persen = total ? (s.nilai / total * 100).toFixed(1) : 0;
    const warnPersen = persen > 25 ? '<p class="merah">⚠ Lewat batas 25% porto</p>' : '';
    const batas = s.skor >= 4 ? -15 : -10;
    const warnPnl = s.pnl <= batas ? `<p class="merah">⚠ Lewat batas ${s.skor >= 4 ? 'review' : 'cut'} ${batas}%</p>` : '';
    const kelasBar = persen > 25 ? 'lewat' : '';
    wadah.innerHTML += `<div class="kartu"><b>${s.kode}</b> <small>Skor ${s.skor ? tampilDesimal(s.skor) : '-'}/5</small><div class="bar"><div class="${kelasBar}" style="width:${Math.min(persen,100)}%"></div></div><p>Nilai: Rp${s.nilai.toLocaleString('id-ID')}</p><p>Porsi: ${tampilDesimal(persen)}% | P&L: ${Math.round(s.pnl)}%</p>${warnPersen}${warnPnl}<button onclick="editSaham(${index})">Edit</button><button class="hapus" onclick="hapusSaham(${index})">Hapus</button></div>`;
  });
}
tampilPorto();
// ===== CHECKLIST 9 =====
const poin = ['1. Jualan apa','2. Laba naik/turun','3. PER mahal/murah','4. ROE dan utang','5. Market cap dan dividen','6. Pemiliknya siapa','7. Risiko utama','8. Harga sekarang','9. Kapan harus jual'];
const wadahChecklist = document.getElementById('daftarChecklist');
poin.forEach((p, i) => {
  wadahChecklist.innerHTML += `<div><label>${p}</label><select id="poin${i}"><option value="">-- Pilih dulu --</option><option value="2">Bagus</option><option value="1">Biasa</option><option value="0">Jelek</option></select></div>`;
});
let riwayat = JSON.parse(localStorage.getItem('riwayat')) || [];
function hitungSkor() {
  let total = 0;
  for (let i = 0; i < poin.length; i++) {
    const nilai = document.getElementById('poin' + i).value;
    if (nilai === '') { notif('Poin ' + (i + 1) + ' belum dipilih'); return; }
    total += Number(nilai);
  }
  const skor = (total / 18 * 5).toFixed(1);
  const kode = document.getElementById('kodeChecklist').value.toUpperCase();
  if (!kode) { notif('Kode saham wajib diisi'); return; }
  const kesimpulan = skor >= 4 ? 'Layak investor, review di -15%' : skor >= 3 ? 'Hati-hati, posisi kecil aja' : 'Jangan beli, cut di -10% kalo udah punya';
  document.getElementById('hasilSkor').innerHTML = `<div class="kartu"><b>${kode}: ${tampilDesimal(skor)}/5</b><p>${kesimpulan}</p></div>`;
  const tanggal = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  riwayat.unshift({ kode, skor, kesimpulan, tanggal });
  localStorage.setItem('riwayat', JSON.stringify(riwayat));
  tampilRiwayat();
  notif(kode + ' selesai dinilai, skor ' + tampilDesimal(skor) + '/5', 'sukses');
  poin.forEach((p, i) => document.getElementById('poin' + i).value = '');
  document.getElementById('kodeChecklist').value = '';
}
function tampilRiwayat() {
  const wadah = document.getElementById('riwayatChecklist');
  wadah.innerHTML = riwayat.length ? '' : '<p>Belum ada saham yang dinilai.</p>';
  riwayat.forEach((r, index) => {
    const warna = r.skor >= 4 ? 'hijau' : r.skor >= 3 ? '' : 'merah';
    wadah.innerHTML += `<div class="kartu"><b>${r.kode}</b> <span class="${warna}">${tampilDesimal(r.skor)}/5</span> <small>${r.tanggal || ''}</small><p>${r.kesimpulan}</p><button class="hapus" onclick="hapusRiwayat(${index})">Hapus</button></div>`;
  });
}
function hapusRiwayat(index) {
  riwayat.splice(index, 1);
  localStorage.setItem('riwayat', JSON.stringify(riwayat));
  tampilRiwayat();
  notif('Riwayat dihapus', 'sukses');
}
tampilRiwayat();
// ===== KALKULATOR LOT DAN CUT LOSS =====
function bulatkanFraksi(harga) {
  const fraksi = harga < 200 ? 1 : harga < 500 ? 2 : harga < 2000 ? 5 : harga < 5000 ? 10 : 25;
  return Math.floor(harga / fraksi) * fraksi;
}
function hitungKalkulator() {
  const portoTotal = ambilAngka('portoKalkulator');
  const harga = ambilAngka('hargaSaham');
  const skor = ambilDesimal('skorSaham');
  if (!portoTotal || !harga || !skor) { notif('Semua kolom kalkulator wajib diisi'); return; }
  if (skor < 1 || skor > 5) { notif('Skor saham cuma boleh 1 sampai 5'); return; }
  const jatahPersen = skor >= 4 ? 25 : skor >= 3 ? 10 : 0;
  if (jatahPersen === 0) {
    document.getElementById('hasilKalkulator').innerHTML = `<div class="kartu"><b class="merah">🚫 Jangan beli</b><p>Skor ${tampilDesimal(skor)}/5 gak lolos checklist. Maksimal 0 lot.</p></div>`;
    notif('Skor di bawah 3, jangan beli');
    return;
  }
  const maksimalLot = Math.floor((portoTotal * jatahPersen / 100) / (harga * 100));
  if (maksimalLot === 0) {
    document.getElementById('hasilKalkulator').innerHTML = `<div class="kartu"><b class="merah">💸 Jatah gak cukup</b><p>Skor ${tampilDesimal(skor)}/5 jatahnya ${jatahPersen}% porto, tapi 1 lot aja Rp${(harga*100).toLocaleString('id-ID')}. Sahamnya kemahalan buat porto lu, skip dulu.</p></div>`;
    notif('Jatah gak cukup buat 1 lot');
    return;
  }
  const persenCut = skor >= 4 ? 15 : 10;
  const hargaCut = bulatkanFraksi(harga * (1 - persenCut / 100));
  const butuhNaik = (persenCut / (100 - persenCut) * 100).toFixed(1);
  document.getElementById('hasilKalkulator').innerHTML = `<div class="kartu"><p>Jatah porto: <b>${jatahPersen}%</b> (skor ${tampilDesimal(skor)}/5)</p><p>Maksimal beli: <b>${maksimalLot} lot</b> (Rp${(maksimalLot*harga*100).toLocaleString('id-ID')})</p><p>Harga ${skor >= 4 ? 'review' : 'cut'} -${persenCut}%: <b>${hargaCut.toLocaleString('id-ID')}</b></p><p>Kalo turun ${persenCut}%, butuh naik ${tampilDesimal(butuhNaik)}% buat balik modal</p></div>`;
}