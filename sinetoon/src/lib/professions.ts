import type { HatType, Outfit } from "./characters";

/**
 * 100 profesi. Format:
 * nama | ikon | lokasi | atasan | bawahan | topi:warna | aksesori | properti tangan | objek produksi | aktivitas | opsi(s=lengan panjang)
 */
const RAW = `
Dokter|🩺|rumahsakit|#ffffff|#3b4a63|none|coat,stethoscope|stetoskop|ranjangRS,monitorJantung,lemariObat|memeriksa pasien|s
Perawat|💉|rumahsakit|#dff4ff|#dff4ff|nurse:#ffffff|badge|suntik|ranjangRS,infus,lemariObat|merawat pasien
Bidan|🤱|rumahsakit|#f7c6da|#ffffff|none|badge|stetoskop|ranjangRS,infus,tanaman|membantu persalinan
Apoteker|💊|rumahsakit|#ffffff|#2f6d62|none|coat,glasses|map|lemariObat,etalase,mesinKasir|meracik obat|s
Dokter Gigi|🦷|rumahsakit|#8fe0d6|#8fe0d6|mask:#ffffff|badge|suntik|ranjangRS,monitorJantung,lemariObat|merawat gigi
Dokter Bedah|🔪|rumahsakit|#2a9d8f|#2a9d8f|beret:#2a9d8f|mask|suntik|ranjangRS,monitorJantung,infus|melakukan operasi|s
Sopir Ambulans|🚑|rumahsakit|#ffffff|#c8362e|cap:#c8362e|vest|phone|ambulans,cone,ranjangRS|mengantar pasien darurat
Psikolog|🧠|kantor|#b39ad9|#3a3f4b|none|glasses|buku|sofa,tanaman,rakBuku|mendengarkan klien|s
Ahli Gizi|🥗|rumahsakit|#c8f08a|#ffffff|none|coat|map|meja,whiteboard,gerobakSayur|menyusun menu sehat|s
Dokter Hewan|🐶|rumahsakit|#5ec1ee|#3b4a63|none|apron,stethoscope|stetoskop|hewanKandang,mejaLab,lemariObat|mengobati hewan
Guru|📚|sekolah|#5b7bd5|#2b2f3a|none|glasses,badge|kapur|papanTulis,mejaSiswa,globe|mengajar di kelas|s
Kepala Sekolah|🎓|sekolah|#6b4a2a|#2b2f3a|peci:#141416|tie,badge|map|mejaKerja,bendera,piala|memimpin sekolah|s
Murid SD|🎒|sekolah|#ffffff|#c8202a|cap:#c8202a|backpack,tie|buku|mejaSiswa,papanTulis,rakBuku|belajar di kelas
Siswa SMA|✏️|sekolah|#ffffff|#7d8794|none|backpack,tie|buku|mejaSiswa,papanTulis,bangku|menuntut ilmu
Mahasiswa|🧑‍🎓|sekolah|#f2a93b|#1f4e79|none|backpack|buku|mejaSiswa,whiteboard,rakBuku|mengerjakan skripsi
Dosen|👨‍🏫|sekolah|#8d7355|#3b3b46|none|coat,glasses,tie|buku|podium,whiteboard,rakBuku|memberi kuliah|s
Guru Ngaji|🕌|sekolah|#ffffff|#1f6b4a|peci:#ffffff|sash|buku|mimbar,mejaSiswa,rakBuku|mengajar mengaji|s
Pustakawan|📖|sekolah|#a0522d|#4b4b55|none|glasses,badge|buku|rakBuku,mejaKerja,globe|menata buku|s
Guru TK|🧸|sekolah|#ff8fb0|#ffd23f|none|apron|bunga|mejaSiswa,easel,whiteboard|mengajak anak bermain
Pelatih Olahraga|📣|stadion|#e8413c|#1c1c22|cap:#ffffff|badge|mic|gawang,bangku,cone|melatih tim
Polisi|👮|kantorpolisi|#a88f5a|#4a3b28|police:#4a3b28|badge,belt,epaulettes|borgol|mobilPolisi,garisPolisi,mejaKerja|menjaga keamanan|s
Detektif|🕵️|kantorpolisi|#8a6d46|#2b2b33|cowboy:#5b4630|coat,tie|kameraHand|garisPolisi,lemariArsip,mejaKerja|menyelidiki kasus|s
Polisi Lalu Lintas|🚦|kantorpolisi|#c9a56a|#3a2f22|police:#ffffff|vest,belt|pentungan|lampuLalin,cone,motor|mengatur lalu lintas
Tentara|🪖|kantorpolisi|#4a5a32|#3d4a2a|helmet:#3d4a2a|belt,backpack|phone|bendera,cone,mobil|menjaga negara|s
Satpam|🛡️|mall|#f4f4ef|#1b2540|police:#1b2540|badge,belt|pentungan|mejaKerja,garisPolisi,cone|menjaga gedung
Hakim|⚖️|pengadilan|#141416|#141416|wig:#e8e4da|cape,sash|palu|mejaHakim,bendera,podium|memimpin sidang|s
Pengacara|💼|pengadilan|#1f2a44|#1f2a44|none|coat,tie|koper|podium,bangku,lemariArsip|membela klien|s
Jaksa|📜|pengadilan|#2b1d22|#141416|none|coat,tie,sash|map|podium,mejaHakim,lemariArsip|menuntut perkara|s
Sipir Penjara|🔑|penjara|#3a5a7a|#1f2f44|cap:#1f2f44|badge,belt|pentungan|sel,mejaKerja,lemariArsip|mengawasi tahanan|s
Agen Rahasia|🕶️|hotel|#101114|#101114|none|coat,tie,glasses|phone|mobilMewah,brankas,kamera|menjalankan misi rahasia|s
Pemadam Kebakaran|🧯|kantorpolisi|#d8902a|#8a5a1a|fire:#d9261c|belt,backpack|selang|damkar,cone,garisPolisi|memadamkan api|s
Tim SAR|🛟|pelabuhan|#f07a24|#1c1c22|helmet:#f07a24|vest,backpack|pentungan|helikopter,perahu,cone|menyelamatkan korban|s
Penjaga Pantai|🏖️|pelabuhan|#e8413c|#e8413c|cap:#ffd23f|badge|phone|perahu,palem,bangku|mengawasi pantai
Pedagang Es Gerobak|🍧|warung|#5ec1ee|#4b5563|caping:#d8b25a|apron|esCone|gerobakEs,bangku,pohon|berjualan es keliling
Penjual Bakso|🍜|warung|#f4f4ef|#3b3b46|cap:#c8362e|apron|mangkuk|gerobakBakso,meja,bangku|berjualan bakso
Penjual Es Krim|🍦|mall|#ffd3e0|#7a4bb0|cap:#ff8fb0|apron|esCone|gerobakEs,etalase,mesinKasir|menjual es krim
Pedagang Pasar|🧺|pasar|#c9623a|#4b3a2a|none|apron,belt|uangLembar|mejaDagang,gerobakSayur,mesinKasir|berdagang di pasar
Penjual Sayur|🥬|pasar|#57a84a|#4b3a2a|caping:#d8b25a|apron|uangLembar|gerobakSayur,motor,mejaDagang|menjajakan sayur
Pemilik Toko|🏪|ruko|#2458c9|#2b2f3a|none|apron,glasses|uangLembar|etalase,mesinKasir,rakBuku|melayani pembeli
Kasir|🧾|mall|#e8413c|#1c1c22|headset:#1c1c22|badge,vest|uangLembar|mesinKasir,etalase,rakBuku|menghitung belanjaan
Koki|👨‍🍳|restoran|#ffffff|#22242c|chef:#ffffff|apron|spatula|kompor,meja,lemari|memasak hidangan|s
Barista|☕|restoran|#3a2a1f|#1c1c22|beret:#3a2a1f|apron|mangkuk|mesinKasir,etalase,meja|menyeduh kopi
Pelayan Restoran|🍽️|restoran|#ffffff|#141416|none|vest,tie|nampan|meja,kursi,lilin|mengantar pesanan|s
Tukang Roti|🥖|ruko|#f2dfa0|#8a5a35|chef:#ffffff|apron|spatula|kompor,etalase,meja|memanggang roti
Penjahit|🧵|ruko|#9b59d0|#2b2f3a|none|apron,glasses|gunting|mesinJahit,etalase,lemari|menjahit pakaian
Tukang Cukur|💈|ruko|#141416|#3b3b46|none|apron,belt|gunting|cerminSalon,bangku,mesinKasir|memangkas rambut
Penata Rias|💄|studio|#e86aa0|#141416|none|belt|kuas|cerminSalon,softbox,lemari|merias wajah
Florist|💐|ruko|#86c98a|#ffffff|none|apron|bunga|tanaman,etalase,mejaDagang|merangkai bunga
Sales Properti|🏡|mansion|#27496d|#27496d|none|coat,tie,badge|map|mobilMewah,sofaMewah,lukisan|menawarkan rumah mewah|s
Mekanik Motor|🏍️|bengkel|#3a5fc4|#2b3a63|cap:#e8413c|belt|kunciPas|motor,rakAlat,dongkrak|memperbaiki motor
Montir Mobil|🚗|bengkel|#c8362e|#22242c|none|belt,goggles|kunciPas|mobil,rakAlat,dongkrak|menservis mobil
Tukang Las|🔥|bengkel|#565d69|#3b3e46|goggles:#22242c|apron|palu|mesinPabrik,bahanBangunan,rakAlat|mengelas besi|s
Teknisi Elektronik|🔌|bengkel|#20bf8f|#3b3b46|none|belt,glasses|kunciPas|mejaKerja,tv,rakAlat|memperbaiki elektronik
Tukang Listrik|⚡|bengkel|#ffcc00|#3a3f4b|helmet:#ffcc00|belt,vest|kunciPas|lampuJalan,rakAlat,cone|memasang listrik|s
Tukang Bangunan|🧱|pabrik|#c58f55|#4b5563|helmet:#ffd23f|vest|palu|bahanBangunan,cone,dongkrak|membangun gedung
Arsitek|📐|kantor|#f4f4ef|#3a3f4b|helmet:#ffffff|glasses,vest|map|whiteboard,mejaKerja,bahanBangunan|merancang bangunan|s
Insinyur|⚙️|pabrik|#3f7ae0|#2b3a63|helmet:#ffffff|vest,badge|map|mesinPabrik,whiteboard,cone|mengawasi proyek|s
Buruh Pabrik|🏭|pabrik|#7d8794|#4b5563|cap:#2458c9|apron|palu|mesinPabrik,bahanBangunan,cone|mengoperasikan mesin
Tukang Kayu|🪚|pabrik|#a0693a|#4b3a2a|none|apron,belt|palu|bahanBangunan,meja,rakAlat|membuat perabot
Petani|🌾|desa|#6b8e4a|#4b3a2a|caping:#d8b25a|belt|cangkul|sawahPadi,gerobakSayur,pohon|menggarap sawah|s
Peternak|🐄|desa|#b9542f|#4a5a7a|cowboy:#8a5a35|apron|sapu|hewanKandang,kuda,bahanBangunan|merawat ternak|s
Nelayan|🎣|pelabuhan|#2a7f9e|#3a3f4b|caping:#c9a24a|belt|pancing|perahu,mejaDagang,palem|menangkap ikan
Penebang Kayu|🪓|hutan|#b4314f|#3b3b46|helmet:#f07a24|belt|palu|bahanBangunan,pohon,cone|mengelola kayu|s
Penjaga Hutan|🌳|hutan|#5a6b3a|#4a4028|cowboy:#5a4a2a|badge,backpack|pentungan|pohon,kuda,garisPolisi|menjaga hutan|s
Pawang Hewan|🦁|hutan|#c9a56a|#6b5138|cowboy:#c9a56a|belt,vest|sapu|hewanKandang,pohon,cone|merawat satwa
Pilot|🧑‍✈️|bandara|#ffffff|#1b2540|pilot:#1b2540|tie,epaulettes|koper|pesawat,cone,monitorJantung|menerbangkan pesawat
Pramugari|🛫|bandara|#27496d|#27496d|beret:#c8362e|sash,badge|nampan|pesawat,kursi,koper|melayani penumpang|s
Petugas Bandara|🛂|bandara|#3f7ae0|#1c1c22|cap:#1b2540|vest,headset|map|mejaKerja,pesawat,garisPolisi|memeriksa paspor
Masinis|🚆|bandara|#2b3a63|#1b2540|police:#1b2540|vest,badge|phone|lampuLalin,monitorJantung,bangku|menjalankan kereta|s
Sopir Taksi|🚕|hotel|#f2c14e|#3b3b46|cap:#141416|badge|phone|mobil,cone,lampuLalin|mengantar penumpang
Ojek Online|🛵|warung|#1fa84a|#1c1c22|helmet:#1fa84a|vest,backpack|phone|motor,cone,bangku|mengantar pesanan|s
Kurir Paket|📦|ruko|#f07a24|#3b3b46|cap:#f07a24|backpack,badge|map|motor,bahanBangunan,etalase|mengantar paket
Kapten Kapal|🚢|pelabuhan|#ffffff|#1b2540|pilot:#ffffff|coat,epaulettes|phone|perahu,globe,teleskop|memimpin pelayaran|s
Astronot|👨‍🚀|lab|#f4f4ef|#e4e6ea|astro:#f4f4ef|backpack,badge|phone|roket,monitorJantung,globe|menjelajah antariksa|s
Ilmuwan|🧪|lab|#ffffff|#3b4a63|goggles:#5ec1ee|coat|suntik|mejaLab,whiteboard,teleskop|melakukan eksperimen|s
Programmer|💻|kantor|#22242c|#1f4e79|headset:#27e0ff|glasses|phone|mejaKerja,whiteboard,kursi|menulis kode|s
Ahli Komputer Forensik|🖥️|lab|#3a3f4b|#22242c|none|glasses,badge|phone|mejaKerja,lemariArsip,garisPolisi|melacak bukti digital|s
Astronom|🔭|lab|#2b2f6b|#22242c|none|coat,glasses|buku|teleskop,globe,whiteboard|mengamati bintang|s
Direktur Perusahaan|👔|kantor|#1c2030|#1c2030|none|coat,tie,glasses|koper|mejaKerja,brankas,mobilMewah|memimpin rapat|s
Manajer|📊|kantor|#4b5d8a|#2b2f3a|none|tie,badge|map|whiteboard,mejaKerja,kursi|mengatur tim|s
Sekretaris|🗂️|kantor|#f4f4ef|#8c1c3a|none|badge,glasses|map|mejaKerja,lemariArsip,tanaman|mengatur jadwal|s
Akuntan|🧮|kantor|#c7d0dc|#3a3f4b|none|tie,glasses|buku|mejaKerja,brankas,lemariArsip|menyusun laporan|s
Teller Bank|🏦|kantor|#14706b|#1c1c22|none|vest,tie,badge|uangLembar|brankas,uang,mesinKasir|melayani nasabah|s
Pengusaha Sukses|💰|mansion|#f4f4ef|#2b2f3a|none|coat,glasses|koper|mobilMewah,brankas,sofaMewah|mengelola bisnis|s
Wartawan|📰|kantor|#c9a56a|#3b3b46|none|vest,badge|mic|kamera,mejaKerja,whiteboard|meliput berita|s
Presenter TV|📺|studio|#c7278f|#141416|headset:#141416|coat|mic|kamera,softbox,mejaKerja|membawakan acara|s
Sutradara|🎬|studio|#141416|#4b5563|beret:#141416|headset,glasses|map|kamera,softbox,kursi|mengarahkan film|s
Kameramen|🎥|studio|#3b3b46|#4a4028|cap:#141416|vest,backpack|kameraHand|kamera,softbox,panggung|merekam adegan
Aktor|🎭|studio|#8c1c3a|#141416|none|coat|bunga|panggung,kamera,softbox|berakting|s
Penyanyi|🎤|studio|#9b59d0|#141416|none|sash|mic|panggung,mejaDJ,softbox|bernyanyi di panggung
Musisi|🎸|studio|#b4532a|#22242c|beret:#22242c|belt|gitar|panggung,mejaDJ,kursi|memainkan musik|s
DJ|🎧|hotel|#141416|#141416|headset:#ff3fd0|glasses|phone|mejaDJ,softbox,panggung|memutar lagu
Pelukis|🎨|studio|#f4f4ef|#4b5563|beret:#c8362e|apron|kuas|easel,lukisan,meja|melukis kanvas|s
Fotografer|📸|studio|#3a3f4b|#1c1c22|cap:#3a3f4b|vest|kameraHand|softbox,kamera,easel|memotret model
Atlet Sepak Bola|⚽|stadion|#e8413c|#ffffff|none|badge|bola|gawang,bangku,piala|bertanding
Petinju|🥊|stadion|#c8362e|#141416|none|belt|bola|ring,bangku,piala|bertarung di ring
Pesulap|🎩|studio|#141416|#141416|tophat:#141416|cape,tie|bunga|panggung,softbox,brankas|mempertunjukkan sulap|s
Petugas Kebersihan|🧹|mall|#f07a24|#f07a24|cap:#f07a24|vest|sapu|tongSampah,cone,tanaman|menjaga kebersihan|s
Pemandu Wisata|🗺️|hotel|#20bf8f|#4b3a2a|cowboy:#c9a56a|backpack,badge|map|perahu,palem,bangku|memandu wisatawan
Dalang Wayang|🎎|studio|#4a2c17|#2b1d10|peci:#141416|sash|mic|panggung,lampuDinding,kursi|memainkan wayang|s
`;

export interface Profession {
  id: number;
  name: string;
  icon: string;
  place: string;
  outfit: Outfit;
  hand: string;
  objects: string[];
  activity: string;
}

export const PROFESSIONS: Profession[] = RAW.trim()
  .split("\n")
  .map((line, id) => {
    const [name, icon, place, top, bottom, hat, acc, hand, objects, activity, opt] = line.split("|");
    const [hatType, hatColor] = hat.split(":");
    return {
      id,
      name,
      icon,
      place,
      hand,
      objects: objects.split(","),
      activity,
      outfit: {
        top,
        bottom,
        shoe: top === "#ffffff" && bottom === "#ffffff" ? "#f4f4ef" : "#17171c",
        hat: hatType as HatType,
        hatColor,
        acc: acc.split(","),
        sleeves: opt === "s",
      },
    };
  });

export const profByName = (name: string) => PROFESSIONS.find((p) => p.name === name)!;
