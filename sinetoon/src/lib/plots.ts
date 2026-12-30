/**
 * 20 keluarga cerita × 5 kasus = 100 alur.
 * Baris adegan: lokasi | kamera | aksiHero,aksiPartner,aksiKetiga | siapa:dialog | siapa:dialog
 * Lokasi: W=tempat kerja hero, H=rumah, atau id lokasi; akhiran "-" = eksterior, "+" = interior.
 * Siapa: H=hero, P=partner, T=ketiga, N=narator.
 * Token: {H} {P} {T} nama, {job} profesi, {act} aktivitas, {x} objek kasus, {y} petunjuk, {z} twist.
 */
export interface Family {
  key: string;
  genre: string;
  icon: string;
  mood: "tegang" | "haru" | "ceria" | "seram" | "romantis" | "aksi";
  partner: string; // peran
  third: string;
  style: number; // indeks gaya latar bawaan
  time: number; // indeks waktu bawaan
  cases: string; // judul;x;y;z per baris
  scenes: string;
}

export const FAMILIES: Family[] = [
  {
    key: "dituduh", genre: "Dituduh", icon: "😱", mood: "tegang", partner: "Penuduh", third: "Saksi Kecil", style: 4, time: 2,
    cases: `Dituduh Mencuri Uang Kas;uang kas yang hilang;rekaman CCTV warung sebelah;tikus menyeret amplopnya ke kolong lemari
Dituduh Menyembunyikan Cewek di Kamar;suara tangisan perempuan dari kamarnya;speaker bluetooth yang tersambung otomatis;suara itu dari drama Korea di HP tetangga
Dituduh Merusak Motor Tetangga;motor tetangga yang lecet parah;bulu kucing di jok motor;kucing oren yang menjatuhkannya
Dituduh Mencontek Ujian;lembar jawaban yang sama persis;tulisan tangan di balik kertas;justru jawabannya yang disalin orang lain
Dituduh Menipu Pelanggan;pesanan yang tidak pernah sampai;nomor resi yang salah satu angka;paketnya nyasar ke rumah si penuduh sendiri`,
    scenes: `W-|establish|walk,idle,idle|N:Sore itu {H}, seorang {job}, tidak tahu hidupnya akan jungkir balik.|H:Akhirnya kerjaan selesai juga…
W+|two|shock,point,idle|P:Heh {H}! Ini pasti ulahmu! Soal {x}!|H:Hah?! Aku? Demi apa pun bukan aku!
W+|orbit|handsup,angry,shock|P:Jangan ngeles! Semua orang sudah curiga sama kamu!|T:Tapi Kak… apa sudah ada buktinya?
H+|hero|sitcry,hidden,talk|H:Aku kerja jujur bertahun-tahun… kenapa dituduh begini?|T:Jangan nangis. Aku percaya sama Kakak. Ayo cari buktinya!
W-|track|sneak,hidden,sneak|N:Malam itu mereka menyelidiki diam-diam.|T:Kak, lihat! Ada {y}!
W+|low|point,shock,cheer|H:Ternyata {z}!|P:Astaga… jadi selama ini… aku salah?
W+|partner|idle,bow,idle|P:Maafkan aku, {H}. Aku menuduhmu tanpa bukti.|H:Aku maafkan. Tapi lain kali, tanya dulu sebelum menunjuk.
W-|crane|shake,shake,cheer|T:Hore! Nama Kakak sudah bersih!|N:Jangan cepat menuduh. Satu jari menunjuk, empat jari kembali ke diri sendiri.`,
  },
  {
    key: "dipuji", genre: "Dipuji", icon: "🌟", mood: "ceria", partner: "Warga", third: "Wartawan", style: 7, time: 0,
    cases: `Dompet Jutaan Rupiah Dikembalikan;dompet berisi jutaan rupiah;KTP tua di dalam dompet;pemiliknya ternyata wali kota
Karya Sederhana Mendunia;karya kecil buatannya;video yang ditonton sejuta orang;tawaran kerja sama datang dari luar negeri
Juara Pertama Se-Provinsi;lomba profesi se-provinsi;latihan diam-diam setiap subuh;ia mengalahkan juara bertahan lima tahun
Pegawai Paling Jujur;timbangan yang selalu pas;buku catatan utang yang rapi;kejujurannya diangkat jadi teladan kota
Menyelamatkan Anak Tersesat;anak kecil yang tersesat;gelang nama di tangan si anak;orang tuanya pemilik rumah sakit terbesar`,
    scenes: `W-|establish|walk,hidden,hidden|N:{H} hanyalah {job} biasa yang setiap hari {act}.|H:Kerjakan yang terbaik, walau tak ada yang lihat.
W+|wide|work,idle,hidden|H:Eh, apa ini? Ini soal {x}…|P:Serahkan saja ke saya… eh, kamu mau apakan?
W+|hero|think,idle,hidden|H:Ada {y}. Aku harus lakukan yang benar.|P:Kamu yakin? Tidak ada yang tahu, lho.
W-|track|run,walk,hidden|N:Tanpa ragu, {H} pergi menunaikannya.|H:Yang penting amanah sampai.
W-|two|bow,shock,phone|P:Luar biasa! Ternyata {z}!|T:Pemirsa, hari ini kita temukan pahlawan sesungguhnya!
W+|orbit|shy,cheer,talk|T:{H}, bagaimana perasaan Anda?|H:Saya cuma melakukan yang seharusnya.
W-|low|trophy,cheer,cheer|P:Terimalah penghargaan ini. Kamu kebanggaan kami!|H:Terima kasih… saya tidak menyangka.
W-|crane|dance,dance,cheer|N:Kebaikan yang tulus tak perlu dikejar, pujian akan datang sendiri.|T:Sekian dan sampai jumpa!`,
  },
  {
    key: "dibantu", genre: "Dibantu", icon: "🤝", mood: "haru", partner: "Penolong", third: "Anak", style: 4, time: 4,
    cases: `Ditolong Saat Kehujanan;barang-barang yang basah kuyup;payung tua milik si penolong;penolong itu dulu pernah ia bantu
Modal Usaha dari Orang Asing;modal usaha yang habis;amplop tanpa nama;pengirimnya guru SD-nya dulu
Biaya Rumah Sakit Dilunasi;tagihan rumah sakit yang besar;kuitansi bertanda lunas;dokternya adalah anak jalanan yang dulu ia beri makan
Kerja Bakti Membangun Kembali;tempat usaha yang roboh;daftar sumbangan warga;seluruh kampung patungan diam-diam
Motor Mogok Tengah Malam;motor mogok di jalan sepi;kartu nama di bawah jok;penolongnya pemilik pabrik motor`,
    scenes: `W-|establish|sad,hidden,hidden|N:Hari itu hujan, dan nasib {job} bernama {H} sedang di titik terendah.|H:Ya Tuhan… {x}. Aku harus bagaimana?
W-|hero|sitcry,hidden,hidden|H:Aku sudah tidak punya apa-apa lagi…|N:Semua orang hanya lewat.
W-|two|shock,give,idle|P:Berdirilah. Kamu tidak sendirian.|T:Ini buat Kakak, jangan sedih ya.
H+|wide|sit,talk,sit|P:Minum dulu yang hangat.|H:Kenapa kalian mau menolong orang asing?
W+|orbit|work,work,work|N:Keesokan harinya mereka bekerja bersama.|P:Pelan-pelan, kita selesaikan sama-sama!
W+|low|shock,talk,idle|H:Tunggu… ini {y}!|P:Ya. Sebenarnya, {z}.
W+|partner|bow,shake,cheer|H:Aku tidak akan pernah melupakan ini.|P:Teruskan saja kebaikan itu ke orang lain.
W-|crane|wave,wave,wave|N:Tidak ada kebaikan yang hilang. Ia hanya sedang berjalan pulang.|T:Dadah Kakak!`,
  },
  {
    key: "penjahat", genre: "Menjadi Penjahat", icon: "🦹", mood: "tegang", partner: "Bos Geng", third: "Polisi", style: 1, time: 3,
    cases: `Terjebak Komplotan Perampok;brankas bank kota;denah dengan cap palsu;bos geng menyiapkannya sebagai kambing hitam
Jadi Kurir Barang Gelap;koper misterius tanpa label;bubuk putih di resleting;isinya bukti kejahatan sang bos sendiri
Pemalsu yang Insyaf;cetakan uang palsu;kertas yang warnanya luntur;ia diam-diam menandai setiap lembar untuk polisi
Peretas Bayaran;data rahasia ribuan warga;alamat server yang mencurigakan;yang diretas justru komputer sang bos
Pencopet Pasar;dompet seorang nenek;foto masa kecil di dalam dompet;nenek itu ternyata neneknya sendiri`,
    scenes: `W-|establish|walk,hidden,hidden|N:Dulu {H} adalah {job} yang jujur. Sampai utang mencekiknya.|H:Uang dari mana lagi? Aku sudah buntu…
pabrik+|two|idle,smug,hidden|P:Gampang. Bantu aku urus {x}, semua utangmu lunas.|H:Itu… itu kejahatan!
pabrik+|hero|think,laugh,hidden|P:Pilih mana? Jadi orang baik yang kelaparan, atau orang kaya?|H:…Baiklah. Sekali ini saja.
mansion-|track|sneak,sneak,hidden|N:Tengah malam, aksi dimulai.|P:Jangan berisik. Waktumu tiga menit.
mansion+|low|shock,smug,hidden|H:Ada {y}… ini jebakan!|P:Ha ha! Terlambat. Kamu yang akan disalahkan!
mansion+|orbit|point,shock,arrest|H:Aku sudah duga. Ternyata {z}!|T:Angkat tangan! Polisi!
kantorpolisi+|wide|bow,arrested,talk|T:Kejujuranmu di saat terakhir meringankan hukumanmu.|H:Saya siap bertanggung jawab, Pak.
W-|crane|wave,hidden,hidden|N:Jalan pintas selalu berujung buntu.|H:Mulai hari ini, aku kembali ke jalan yang benar.`,
  },
  {
    key: "tangkap", genre: "Menangkap Penjahat", icon: "🚓", mood: "aksi", partner: "Penjahat", third: "Rekan Polisi", style: 2, time: 3,
    cases: `Kejar-kejaran Pencuri Motor;motor warga yang raib;jejak oli di aspal;pelaku sembunyi di bengkel temannya sendiri
Membongkar Sindikat Uang Palsu;uang palsu yang beredar;nomor seri yang kembar;percetakannya ada di balik toko roti
Penyelamatan Sandera Bank;sandera di dalam bank;sinyal morse dari jendela;pistol pelaku ternyata mainan
Memburu Copet Legendaris;copet yang tak pernah tertangkap;sepatu dengan sol merah;dia menyamar sebagai petugas parkir
Jebakan di Pelabuhan;kontainer selundupan;peta di bungkus rokok;penjaga gudang adalah otak komplotan`,
    scenes: `kantorpolisi+|wide|idle,hidden,talk|T:{H}! Ada laporan: {x}!|H:Siap. Kali ini aku yang turun tangan.
W-|establish|run,sneak,hidden|N:Sebagai {job}, {H} punya cara sendiri melacak penjahat.|H:Itu dia! Gerak-geriknya mencurigakan.
ruko-|two|think,hidden,talk|H:Lihat, ada {y}.|T:Berarti dia belum jauh. Kita kejar!
ruko-|chase|run,run,run|H:Berhenti! Jangan lari!|P:Tangkap aku kalau bisa!
pelabuhan-|low|point,angry,point|H:Menyerahlah. Aku sudah tahu, {z}.|P:Sial! Bagaimana kamu bisa tahu?!
pelabuhan-|orbit|fight,fight,run|N:Pertarungan sengit pun pecah!|P:Rasakan ini!
pelabuhan-|partner|point,arrested,cheer|T:Borgol terpasang. Selesai, Bos.|P:Ampun… aku menyerah.
kantorpolisi-|crane|salute,hidden,salute|N:Kejahatan sepintar apa pun akan bertemu akhirnya.|H:Kota ini aman. Untuk malam ini.`,
  },
  {
    key: "selingkuh", genre: "Perselingkuhan", icon: "💔", mood: "haru", partner: "Pasangan", third: "Orang Ketiga", style: 2, time: 3,
    cases: `Ketahuan Selingkuh di Restoran;pesan mesra tengah malam;struk makan malam untuk dua orang;pasangannya sudah tahu sejak sebulan lalu
Dua HP Rahasia;HP kedua di laci;nama kontak Tukang Galon;orang ketiga itu juga punya dua HP
Alasan Lembur Palsu;lembur setiap malam;kantor yang gelap gulita;pasangannya bekerja di restoran tempat ia kencan
Lipstik di Kerah Baju;noda merah di kerah;warna lipstik yang tidak ada di rumah;bukti itu membuat orang ketiga kabur
Foto Liburan Bocor;liburan dinas yang mencurigakan;foto di media sosial teman;semua temannya sudah jadi saksi`,
    scenes: `H+|two|phone,idle,hidden|P:Kamu akhir-akhir ini sibuk sekali, ya, sebagai {job}?|H:I-iya, sayang. Banyak kerjaan. Tidur duluan saja.
restoran-|establish|walk,hidden,walk|N:Tapi malam itu {H} bukan pergi bekerja.|T:Kamu lama sekali. Aku sudah kangen.
restoran+|hero|sit,hidden,sit|H:Tenang, dia tidak akan pernah tahu.|T:Kamu yakin? Bagaimana soal {x}?
H+|partner|hidden,think,hidden|P:Apa ini? Ada {y}…|P:Jadi selama ini aku dibohongi?
restoran+|low|shock,angry,shock|P:Oh, jadi ini yang namanya lembur?!|H:Sayang! Ini tidak seperti yang kamu lihat!
restoran+|orbit|handsup,point,angry|T:Tunggu, kamu bilang masih lajang!|P:Perlu kamu tahu: {z}.
H-|wide|kneel,sad,hidden|H:Maafkan aku… aku khilaf. Beri aku kesempatan.|P:Kepercayaan itu seperti kaca. Sekali pecah, tak sama lagi.
H-|crane|sitcry,walk,hidden|N:Setia itu bukan tidak ada godaan, tapi memilih pulang.|H:Aku sudah kehilangan yang paling berharga.`,
  },
  {
    key: "murid", genre: "Menjadi Murid", icon: "🎒", mood: "ceria", partner: "Guru", third: "Teman Sekelas", style: 4, time: 0,
    cases: `Murid Baru yang Diejek;sepatu yang sudah bolong;nilai ulangan yang selalu sempurna;ia mewakili sekolah ke olimpiade nasional
Telat Gara-gara Membantu;alasan terlambat masuk kelas;foto dari warga sekitar;ia menolong nenek menyeberang
Lupa Mengerjakan PR;PR matematika setumpuk;buku yang basah kena hujan;PR itu ternyata untuk minggu depan
Takut Maju ke Depan;presentasi di depan kelas;catatan kecil penyemangat;suaranya jadi yang paling merdu
Belajar Lagi di Usia Dewasa;cita-cita sekolah yang tertunda;ijazah lama yang lusuh;ia lulus dengan nilai terbaik`,
    scenes: `sekolah-|establish|walk,hidden,walk|N:Walau kesehariannya {job}, hari ini {H} duduk di bangku sekolah.|H:Deg-degan banget… hari pertama.
sekolah+|wide|wave,teach,sit|P:Anak-anak, kita kedatangan teman baru, {H}.|H:Ha-halo semuanya.
sekolah+|two|sad,hidden,laugh|T:Lihat! Masalahnya {x}! Hahaha!|H:Jangan diejek dong…
sekolah+|hero|write,talk,hidden|P:Tidak apa-apa. Yang penting kamu mau belajar.|H:Saya akan berusaha, Bu Guru.
H+|orbit|write,hidden,hidden|N:Setiap malam {H} belajar tanpa lelah.|H:Sedikit lagi… aku pasti bisa.
sekolah+|low|point,shock,shock|P:Luar biasa! Ada {y}!|T:Hah? Beneran?
sekolah+|partner|trophy,cheer,bow|P:Dan yang paling membanggakan: {z}!|T:Maafkan aku sudah mengejekmu.
sekolah-|crane|cheer,cheer,cheer|N:Tidak ada kata terlambat untuk belajar.|H:Terima kasih, Guru!`,
  },
  {
    key: "guru", genre: "Guru Mengajar", icon: "👩‍🏫", mood: "haru", partner: "Murid Nakal", third: "Orang Tua Murid", style: 5, time: 1,
    cases: `Menghadapi Murid Paling Bandel;kelas yang selalu gaduh;gambar rahasia di buku si murid;anak itu jenius menggambar
Kelas Tanpa Listrik;pelajaran sains tanpa alat;botol bekas dan lampu senter;eksperimennya juara tingkat kota
Murid yang Selalu Tidur;murid yang tidur di kelas;tangan yang penuh bekas tali;anak itu bekerja malam demi ibunya
Hari Terakhir Mengajar;surat pensiun di meja;kotak kenangan dari murid lama;para alumni datang memberi kejutan
Profesi Masuk Kelas;cita-cita anak-anak yang hilang;daftar mimpi di papan tulis;satu kelas kini punya cita-cita lagi`,
    scenes: `sekolah-|establish|walk,hidden,hidden|N:Hari ini {H}, sang {job}, berdiri di depan kelas sebagai guru.|H:Semoga anak-anak mau mendengarkan.
sekolah+|wide|teach,dance,hidden|H:Selamat pagi! Buka buku halaman tujuh.|P:Males ah! Bosen, Pak Bu Guru!
sekolah+|two|shock,laugh,hidden|H:Jadi inilah masalahnya: {x}.|P:Emang bisa apa sih belajar?
sekolah+|hero|teach,sit,hidden|H:Ilmu itu bukan buat pintar saja, tapi buat menolong orang.|P:Menolong… orang?
sekolah+|orbit|think,sitcry,hidden|H:Tunggu, apa ini? {y}…|P:Jangan bilang siapa-siapa…
sekolah+|low|point,cheer,shock|H:Kamu tidak nakal. Ternyata {z}!|T:Ya ampun, anak saya? Saya tidak tahu…
sekolah+|partner|shake,bow,cry|P:Terima kasih sudah percaya sama saya.|T:Terima kasih, Guru. Anak saya berubah.
sekolah-|crane|wave,cheer,wave|N:Guru hebat tidak hanya mengajar, ia menyalakan harapan.|H:Sampai besok, anak-anak!`,
  },
  {
    key: "kepsek", genre: "Kepala Sekolah", icon: "🏫", mood: "tegang", partner: "Pejabat Yayasan", third: "Guru Honorer", style: 5, time: 1,
    cases: `Menyelamatkan Sekolah dari Digusur;surat penggusuran sekolah;sertifikat tanah di arsip tua;tanah itu wakaf sah milik sekolah
Membongkar Dana Hilang;dana bantuan siswa yang hilang;kuitansi dengan tanda tangan palsu;pelakunya justru sang pejabat
Gaji Guru Honorer;gaji guru yang tertunda setahun;laporan keuangan ganda;anggaran sebenarnya cukup untuk semua
Murid Terancam Putus Sekolah;tunggakan uang sekolah;surat dari ibu si murid;beasiswa alumni menanggung semuanya
Akreditasi Dadakan;penilaian akreditasi besok pagi;atap kelas yang bocor;warga bergotong royong semalaman`,
    scenes: `sekolah-|establish|walk,hidden,hidden|N:Sebagai kepala sekolah sekaligus mantan {job}, {H} memikul beban besar.|H:Sekolah ini harapan ratusan anak.
sekolah+|two|shock,smug,hidden|P:Ini masalah serius: {x}. Waktumu tiga hari!|H:Tiga hari?! Itu mustahil!
sekolah+|hero|sad,hidden,talk|T:Bapak Ibu Kepala, kami para guru ikut Anda.|H:Terima kasih. Kita tidak boleh menyerah.
kantor+|wide|think,hidden,work|N:Mereka membuka arsip hingga larut malam.|T:Ketemu! Ada {y}!
sekolah+|orbit|write,hidden,cheer|H:Dengan ini kita bisa melawan.|T:Besok kita hadapi mereka!
sekolah+|low|point,shock,cheer|H:Faktanya, {z}!|P:Tidak mungkin… dari mana kamu dapat itu?!
sekolah-|partner|idle,arrested,talk|P:Saya… saya mengaku kalah.|T:Sekolah kita selamat!
sekolah-|crane|cheer,hidden,cheer|N:Pemimpin sejati berdiri paling depan saat badai datang.|H:Upacara bendera besok, lebih semangat!`,
  },
  {
    key: "dagang", genre: "Berdagang", icon: "🛒", mood: "ceria", partner: "Pesaing", third: "Pembeli", style: 4, time: 0,
    cases: `Lapak Sepi Jadi Viral;dagangan yang tidak laku;video pembeli di media sosial;antrean mengular sampai jalan raya
Perang Harga di Pasar;harga yang dibanting pesaing;timbangan pesaing yang curang;pelanggan kembali karena jujur
Resep Warisan Ibu;warung yang hampir tutup;buku resep lusuh di dapur;rasanya memenangkan lomba kuliner
Modal Seratus Ribu;modal tinggal seratus ribu;catatan untung receh harian;setahun kemudian ia punya tiga ruko
Borongan Misterius;pesanan seribu porsi mendadak;alamat pengantaran sebuah istana;pemesannya pelanggan kecil yang kini sukses`,
    scenes: `pasar-|establish|walk,hidden,hidden|N:{H} si {job} nekat membuka usaha dagang.|H:Bismillah, semoga hari ini laris!
pasar+|wide|sell,smug,idle|H:Ayo Kak, mampir! Masih segar!|P:Percuma teriak, dagangan di sebelah jauh lebih laku.
pasar+|two|sad,laugh,hidden|H:Seharian cuma dua pembeli… {x}.|P:Sudah, tutup saja sana!
H+|hero|think,hidden,hidden|H:Aku tidak boleh menyerah. Harus ada cara.|H:Apa ini… {y}!
pasar+|orbit|sell,shock,cheer|T:Wah enak banget! Aku posting ya, Kak!|H:Silakan! Terima kasih sudah mampir.
pasar-|crane|sell,shock,phone|N:Keajaiban pun terjadi: {z}!|T:Antre dong, antre!
pasar-|partner|give,bow,cheer|P:Aku malu… boleh aku belajar darimu?|H:Tentu. Rezeki sudah ada porsinya masing-masing.
pasar-|wide|cheer,cheer,cheer|N:Dagang jujur, rezeki akur.|H:Besok buka lebih pagi!`,
  },
  {
    key: "bengkel", genre: "Membuka Bengkel", icon: "🔧", mood: "haru", partner: "Pelanggan Galak", third: "Montir Magang", style: 4, time: 1,
    cases: `Bengkel Pertama Si Pemimpi;bengkel tanpa satu pun pelanggan;obeng warisan sang ayah;pelanggan pertamanya pembalap terkenal
Motor Tua Penuh Kenangan;motor tua yang mati belasan tahun;foto di balik jok;motor itu milik almarhum ayah pelanggan
Dituduh Menukar Onderdil;onderdil asli yang disebut hilang;kode unik yang digoreskan di onderdil;onderdil asli masih terpasang rapi
Servis Gratis untuk Ojol;ongkos servis yang tak sanggup dibayar;buku utang yang tak pernah ditagih;ratusan ojol kini jadi pelanggan tetap
Lomba Modifikasi;mobil bobrok untuk lomba;sketsa rahasia di dinding;mobil itu juara pertama se-Asia`,
    scenes: `bengkel-|establish|walk,hidden,walk|N:Berbekal tabungan sebagai {job}, {H} membuka bengkel sendiri.|H:Akhirnya… bengkel milikku sendiri!
bengkel+|wide|work,hidden,idle|T:Bos, sudah seminggu belum ada yang datang.|H:Sabar. Rapikan dulu alatnya.
bengkel+|two|talk,angry,hidden|P:Heh, bisa benerin ini atau tidak? Soal {x}!|H:Bisa, Kak. Beri saya waktu sampai sore.
bengkel+|low|work,angry,work|P:Awas kalau malah tambah rusak!|T:Tenang Pak, bos saya teliti.
bengkel+|orbit|work,hidden,work|N:Keringat bercucuran hingga senja.|H:Sebentar… ada {y}.
bengkel+|hero|cheer,shock,cheer|H:Coba nyalakan sekarang!|P:Hidup! Luar biasa… dan ternyata {z}.
bengkel-|partner|shake,cry,cheer|P:Maaf saya galak. Ini bayaran lebih, terimalah.|H:Cukup sesuai jasa saja, Kak.
bengkel-|crane|wave,wave,wave|N:Tangan yang jujur tidak akan kehabisan pekerjaan.|T:Antrean besok sudah penuh, Bos!`,
  },
  {
    key: "es", genre: "Jualan Es Gerobak", icon: "🍧", mood: "haru", partner: "Preman", third: "Anak Pembeli", style: 4, time: 1,
    cases: `Es Gerobak Demi Sekolah Adik;biaya sekolah adik;celengan kaleng penuh receh;seorang dermawan menanggung sekolah sampai kuliah
Preman Minta Setoran;uang keamanan setiap hari;rekaman HP dari seorang anak;preman itu ternyata teman masa kecilnya
Es Kelapa Rahasia;es yang tidak laku saat hujan;gula aren resep nenek;es hangatnya jadi tren baru
Gerobak Hilang Dicuri;gerobak es kesayangan;jejak roda menuju gang;gerobak itu dipinjam untuk dicat jadi hadiah
Borongan Pesta Pernikahan;pesanan lima ratus gelas es;kartu undangan berlapis emas;pengantinnya pelanggan cilik yang dulu ia beri gratis`,
    scenes: `rumah-|establish|push,hidden,hidden|N:Sebelum dikenal orang, {H} si {job} mendorong gerobak es keliling.|H:Es… es segar! Es, Kak!
sekolah-|wide|sell,hidden,cheer|T:Beli satu dong! Tapi uangku kurang…|H:Ambil saja, gratis buat anak pintar.
pasar-|two|shock,angry,hidden|P:Woi! Mau jualan di sini? Urusannya {x}!|H:Tapi Bang, hari ini belum ada untung…
H+|hero|sitcry,hidden,hidden|H:Berat sekali… tapi aku tidak boleh berhenti.|H:Semua ini demi keluarga.
pasar-|orbit|sell,sneak,phone|N:Keesokan harinya, ada yang berubah.|T:Kak! Aku punya {y}!
pasar-|low|point,shock,point|H:Cukup, Bang. Cari rezeki yang halal.|P:Kamu… berani juga. Aku malu.
sekolah-|crane|bow,cheer,cheer|N:Tak disangka, {z}!|H:Alhamdulillah… ini seperti mimpi.
sekolah-|wide|sell,sell,cheer|P:Sini Bang {H}, aku bantu dorong gerobaknya.|N:Rezeki yang manis lahir dari sabar yang dingin seperti es.`,
  },
  {
    key: "bakso", genre: "Jualan Bakso", icon: "🍜", mood: "ceria", partner: "Kritikus Kuliner", third: "Pelanggan Setia", style: 3, time: 3,
    cases: `Bakso Malam yang Legendaris;kuah bakso yang dianggap biasa;tulang sapi direbus dua belas jam;baksonya masuk acara kuliner dunia
Fitnah Bakso Tikus;kabar bohong soal daging tikus;sertifikat halal dari dinas;penyebar fitnahnya pedagang sebelah
Bakso Raksasa Viral;tantangan bakso seberat lima kilo;video mukbang yang meledak;antrean datang dari luar kota
Semangkuk untuk Kakek;kakek yang tak mampu membayar;medali veteran di saku kakek;kakek itu mewariskan sebuah ruko
Resep yang Dicuri;resep rahasia yang bocor;sobekan catatan di tempat sampah;rasa asli tak bisa ditiru tanpa ketulusannya`,
    scenes: `warung-|establish|push,hidden,walk|N:Malam hari, {H} yang dulunya {job} kini mendorong gerobak bakso.|H:Bakso… bakso! Panas, gurih!
warung-|wide|sell,hidden,sit|T:Seperti biasa ya, kuahnya yang banyak!|H:Siap, pelanggan setia!
warung-|two|shock,smug,sit|P:Hmm. Saya dengar ada masalah: {x}.|H:Silakan cicipi dulu, baru menilai.
warung+|hero|think,hidden,talk|T:Jangan dipikirkan, kita buktikan saja!|H:Aku punya {y}.
warung+|low|give,eat,cheer|H:Ini semangkuk spesial. Silakan.|P:Sluurp… Astaga! Ini…
warung-|orbit|cheer,shock,cheer|P:Ini bakso terenak seumur hidup saya!|T:Sudah kubilang!
warung-|crane|sell,phone,cheer|N:Sejak malam itu, {z}.|H:Sabar ya, semua kebagian!
warung-|partner|shake,shake,eat|P:Saya minta maaf sudah meremehkan.|N:Kuah boleh mendidih, hati tetap harus sejuk.`,
  },
  {
    key: "selamat", genre: "Aksi Penyelamatan", icon: "🆘", mood: "aksi", partner: "Korban", third: "Warga Panik", style: 2, time: 4,
    cases: `Kebakaran di Ruko Tiga Lantai;bayi yang terjebak kobaran api;jendela belakang yang tidak terkunci;semua selamat tanpa satu luka
Banjir Bandang Tengah Malam;keluarga di atas atap;galon kosong untuk pelampung;seluruh gang berhasil dievakuasi
Gedung Miring Setelah Gempa;pekerja tertimpa reruntuhan;ketukan pelan di balik tembok;ditemukan hidup setelah sepuluh jam
Perahu Terbalik;nelayan hanyut di laut;pelampung merah di kejauhan;korban ternyata ayah si penolong
Kucing di Menara;kucing terjebak di menara tinggi;ikan asin sebagai umpan;video penyelamatannya menginspirasi ribuan orang`,
    scenes: `ruko-|establish|walk,hidden,run|T:Tolong! Tolong! Ada {x}!|H:Apa?! Di mana?!
ruko-|hero|think,hidden,cry|N:{H} hanya seorang {job}. Tapi nyalinya melebihi siapa pun.|H:Aku masuk. Panggil bantuan!
ruko-|chase|run,hidden,run|H:Bertahanlah! Aku datang!|T:Hati-hati!
ruko+|low|sneak,sitcry,hidden|P:Aku di sini… aku takut…|H:Pegang tanganku. Lihat, ada {y}!
ruko+|orbit|work,cry,hidden|H:Pelan-pelan… satu, dua, tiga!|P:Jangan tinggalkan aku!
ruko-|wide|walk,walk,cheer|T:Mereka keluar! Mereka selamat!|N:Luar biasa, {z}.
rumahsakit+|two|talk,lie,cry|P:Kamu menyelamatkan hidupku.|H:Kita semua saling menyelamatkan.
rumahsakit-|crane|salute,wave,cheer|N:Pahlawan tidak selalu berjubah.|T:Hidup {H}!`,
  },
  {
    key: "seram", genre: "Misteri Seram", icon: "👻", mood: "seram", partner: "Sosok Misterius", third: "Penjaga Tua", style: 1, time: 4,
    cases: `Tangisan di Kamar Kosong;tangisan setiap tengah malam;radio tua di balik lemari;suara itu rekaman pesan seorang ibu untuk anaknya
Lampu Rumah Kosong;lampu yang menyala sendiri;bekas lilin dan mi instan;seorang tunawisma tinggal diam-diam
Bayangan di Lorong;bayangan putih melayang;jemuran sprei dan kipas angin;hantunya cuma sprei yang tertiup angin
Warisan Berkutuk;lukisan yang matanya bergerak;lubang kecil di balik bingkai;penjaga mengintai demi harta warisan
Ketukan Jam Tiga;ketukan pintu jam tiga pagi;jejak kaki berlumpur;itu roh penjaga yang memperingatkan longsor`,
    scenes: `hantu-|establish|walk,hidden,hidden|N:{H}, seorang {job}, mendapat panggilan ke rumah tua di ujung desa.|H:Kenapa hawanya dingin sekali…
hantu-|two|talk,hidden,idle|T:Jangan masuk, Nak. Di dalam ada {x}.|H:Saya hanya perlu memastikannya, Kek.
hantu+|wide|sneak,hidden,hidden|N:Pintu tertutup sendiri. BRAK!|H:Si… siapa di sana?
hantu+|hero|shock,ghost,hidden|P:Hihihi… pergi… dari sini…|H:Astaga! Apa itu?!
hantu+|chase|run,ghost,hidden|H:Tidaaak! Jangan kejar aku!|P:Kembaliii…
hantu+|low|think,hidden,hidden|H:Tunggu dulu. Ada {y}…|H:Ini bukan hal gaib!
hantu+|orbit|point,idle,shock|H:Aku sudah tahu! Ternyata {z}!|T:Ya Tuhan… selama ini begitu rupanya.
hantu-|crane|walk,ghost,walk|N:Ketakutan terbesar sering lahir dari yang belum kita pahami.|H:Kek… kalau begitu, siapa yang melambai di jendela?`,
  },
  {
    key: "sahabat", genre: "Persahabatan & Pengkhianatan", icon: "🎭", mood: "haru", partner: "Sahabat", third: "Rekan", style: 2, time: 2,
    cases: `Sahabat Mencuri Ide;ide usaha yang dicuri;tanggal di sketsa lama;sahabatnya terpaksa demi biaya operasi
Janji di Bawah Pohon;janji sukses bersama;kaleng waktu yang dikubur;mereka bertemu lagi sebagai mitra
Surat yang Tak Terkirim;salah paham bertahun-tahun;surat lusuh di dalam buku;sahabatnya diam-diam melunasi utangnya
Rebutan Promosi;satu kursi jabatan;laporan yang diubah diam-diam;pelakunya orang lain yang mengadu domba
Sahabat Sakit Parah;sahabat yang tiba-tiba menjauh;obat di dalam tasnya;ia menjauh agar tak merepotkan`,
    scenes: `W-|establish|walk,walk,hidden|N:{H} dan {P} bersahabat sejak lama, jauh sebelum {H} jadi {job}.|P:Kita sukses bareng ya!
W+|two|laugh,laugh,hidden|H:Pasti! Apa pun yang terjadi.|N:Sampai suatu hari, muncul {x}.
W+|wide|shock,smug,talk|T:{H}, kamu sudah dengar soal sahabatmu?|H:Tidak mungkin dia begitu!
W+|hero|angry,sad,hidden|H:Jelaskan! Kenapa kamu tega?!|P:Kamu tidak akan mengerti…
H+|orbit|think,hidden,talk|T:Lihat ini sebelum kamu membencinya.|H:Ini… {y}?
rumahsakit+|low|shock,sitcry,hidden|P:Maaf… aku tidak sanggup jujur.|H:Jadi sebenarnya {z}?
rumahsakit+|partner|shake,cry,cry|H:Sahabat itu berbagi beban, bukan menyembunyikannya.|P:Terima kasih sudah tidak meninggalkanku.
W-|crane|walk,walk,cheer|N:Persahabatan diuji bukan saat tertawa, tapi saat kecewa.|T:Selamat datang kembali!`,
  },
  {
    key: "kaya", genre: "Orang Kaya Menyamar", icon: "👑", mood: "tegang", partner: "Manajer Sombong", third: "Pegawai Baik", style: 0, time: 2,
    cases: `CEO Jadi Petugas Kebersihan;hinaan soal baju lusuh;kartu nama berlapis emas;dia pemilik seluruh gedung
Pewaris Hotel Diusir;ditolak masuk hotel mewah;cincin keluarga pendiri;dialah pewaris tunggal hotel itu
Sultan Beli Mobil Pakai Sandal;diremehkan saat melihat mobil;tas kresek berisi uang tunai;ia memborong seluruh ruang pamer
Pemilik Restoran Menyamar;diberi makanan sisa;buku saham di tasnya;restoran itu miliknya sendiri
Istana di Balik Gubuk;dihina karena tinggal di gubuk;kunci gerbang berukir lambang;gubuk itu pos jaga istananya`,
    scenes: `mansion-|establish|walk,hidden,hidden|N:Tak ada yang tahu siapa sebenarnya {H}. Mereka hanya melihat seorang {job}.|H:Hari ini aku mau lihat hati mereka.
hotel-|wide|idle,smug,hidden|P:Stop! Orang sepertimu lewat belakang!|H:Saya cuma mau bertanya, Pak.
hotel+|two|sad,laugh,hidden|P:Ha ha! Lihat dia! Ini namanya {x}.|H:Apakah penampilan segalanya?
hotel+|hero|sit,hidden,give|T:Kak, minum dulu. Jangan diambil hati.|H:Kamu baik sekali. Siapa namamu?
hotel+|low|idle,angry,shock|P:Kamu dipecat karena melayani gelandangan!|T:Tapi Pak, semua orang harus dihormati!
mansion+|orbit|point,shock,shock|H:Cukup. Perhatikan {y}.|P:Ti-tidak mungkin… jadi {z}?!
mansion+|partner|give,kneel,cry|H:Mulai besok, kamu manajer baru di sini.|T:Saya? Terima kasih banyak!
mansion-|crane|wave,sad,cheer|N:Jangan menilai buku dari sampulnya.|P:Saya menyesal…`,
  },
  {
    key: "keluarga", genre: "Perjuangan Keluarga", icon: "👨‍👩‍👧", mood: "haru", partner: "Ibu", third: "Adik", style: 4, time: 2,
    cases: `Malu dengan Pekerjaan Orang Tua;rasa malu di depan teman;foto lembur di balik pintu;adiknya juara lewat cerita tentang dia
Pulang Kampung Setelah 10 Tahun;rindu yang lama dipendam;tiket bus yang disimpan ibu;ibu menyisakan kamarnya tetap sama
Demi Operasi Ibu;biaya operasi ibu;celengan adik yang dipecah;rekan-rekan kerja menggalang dana diam-diam
Wisuda Tanpa Ayah;kursi kosong di hari wisuda;surat wasiat sang ayah;ayahnya sudah menabung untuk hari itu
Rumah untuk Ibu;atap rumah yang bocor;buku tabungan bertahun-tahun;ia menghadiahkan rumah mewah`,
    scenes: `rumah-|establish|walk,idle,idle|N:Menjadi {job} adalah cara {H} menghidupi keluarganya.|P:Hati-hati di jalan, Nak.
W+|wide|work,hidden,hidden|N:Siang malam ia {act}.|H:Capek itu nanti, yang penting mereka bahagia.
rumah+|two|sad,talk,sad|T:Kak, aku tidak mau sekolah lagi.|H:Kenapa? Apa ini soal {x}?
rumah+|hero|sit,sit,hidden|P:Ibu tidak butuh apa-apa, asal kamu sehat.|H:Aku janji akan membahagiakan Ibu.
rumah+|orbit|shock,hidden,talk|T:Aku menemukan {y}…|H:Ibu menyimpannya selama ini?
W-|low|cheer,cry,cheer|N:Hari yang ditunggu tiba: {z}!|P:Anakku… Ibu bangga sekali.
mansion-|partner|give,cry,cheer|H:Ini untuk Ibu.|P:Ya Allah… terima kasih, Nak.
mansion-|crane|shake,shake,dance|N:Keluarga adalah alasan untuk bangkit setiap pagi.|T:Kakakku hebat!`,
  },
  {
    key: "lomba", genre: "Kompetisi Bergengsi", icon: "🏆", mood: "aksi", partner: "Rival", third: "Pelatih", style: 2, time: 3,
    cases: `Final Profesi Terbaik Nasional;sabotase sebelum final;rekaman di belakang panggung;ia menang walau tanpa alat lengkap
Melawan Juara Bertahan;ejekan sang juara bertahan;jurus rahasia dari sang pelatih;skor terakhir membalik keadaan
Cedera Sebelum Tanding;tangan yang cedera;perban dan tekad baja;ia menang dengan satu tangan
Diskualifikasi Curang;tuduhan memakai cara curang;segel peralatan yang utuh;rivalnyalah yang memalsukan bukti
Panggung Dunia;lawan dari lima puluh negara;bendera kecil pemberian ibu;merah putih berkibar paling tinggi`,
    scenes: `stadion-|establish|walk,walk,hidden|N:Seluruh negeri menonton. {H}, sang {job}, masuk ke arena.|H:Ini impianku sejak kecil.
stadion+|two|idle,smug,hidden|P:Pulang saja. Kamu bukan levelku.|H:Kita lihat di pertandingan.
stadion+|wide|shock,laugh,talk|T:Gawat! Terjadi {x}!|H:Apa pun yang terjadi, aku tetap maju.
studio+|hero|work,hidden,talk|T:Latih sekali lagi. Fokus!|H:Siap, Pelatih!
studio+|chase|fight,fight,cheer|N:Pertandingan berlangsung sengit!|P:Menyerahlah!
studio+|low|sitcry,smug,shock|T:Bangun, {H}! Ingat {y}!|H:Aku… belum… selesai!
studio+|orbit|trophy,shock,cheer|N:Dan hasilnya… {z}!|H:YEEEAAAH!
stadion-|crane|trophy,bow,dance|P:Kamu memang pantas menang.|N:Juara sejati menang atas dirinya sendiri lebih dulu.`,
  },
  {
    key: "cinta", genre: "Kisah Cinta", icon: "💘", mood: "romantis", partner: "Si Dia", third: "Mak Comblang", style: 7, time: 2,
    cases: `Cinta di Tempat Kerja;perasaan yang dipendam setahun;puisi di balik struk belanja;si dia juga diam-diam menyukainya
Ditolak Calon Mertua;restu orang tua yang tak kunjung datang;piagam kejujuran sang hero;calon mertua ternyata pernah ditolongnya
Payung Satu Berdua;pertemuan singkat saat hujan;sapu tangan bersulam inisial;mereka tetangga sejak kecil
Lamaran di Tengah Kota;cincin lamaran yang hilang;kilau di dalam adonan;lamarannya disiarkan di layar raksasa
LDR Lima Tahun;jarak yang memisahkan;tumpukan tiket yang tak jadi dipakai;ia sudah pindah kerja ke kota yang sama`,
    scenes: `W-|establish|walk,walk,hidden|N:Cinta datang tanpa permisi, bahkan untuk seorang {job} seperti {H}.|H:Siapa dia? Senyumnya…
W+|two|shy,wave,hidden|P:Hai! Bisa bantu aku sebentar?|H:Bi-bisa! Bisa banget!
W+|hero|think,hidden,talk|T:Sudah, ungkapkan saja!|H:Tapi masalahnya {x}…
restoran+|wide|sit,sit,hidden|P:Kamu orangnya tulus, ya.|H:Aku cuma apa adanya.
restoran-|orbit|sad,sad,hidden|N:Namun jalan cinta tidak selalu mulus.|P:Mungkin kita tidak ditakdirkan…
restoran+|low|shock,hidden,point|T:Tunggu! Lihat ini: {y}!|H:Jadi… selama ini…
hotel-|partner|kneel,shy,cheer|H:Maukah kamu menjadi teman hidupku?|P:Iya! Aku mau!
hotel-|crane|dance,dance,cheer|N:Dan ternyata, {z}. Jodoh tak akan ke mana.|T:Sah! Selamat!`,
  },
];
