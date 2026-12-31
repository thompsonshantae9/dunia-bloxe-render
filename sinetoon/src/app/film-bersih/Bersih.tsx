"use client";
// Halaman film bersih TANPA menu/UI untuk render frame Three.js.
// Query: ?story=<id>&t=<detik>&style=<0-7>&time=<0-4>&grade=lembut&pull=<0-1.25>
// pull kecil = kamera portrait lebih dekat (karakter 40-80% frame), bawaan 0.45.
// custom=selingkuh: film "MAS, KAMU SELINGKUH YA?!" dialog ACC kimie 2026-12-28,
// 8 adegan x 2 baris (narator+istri+adik+suami), kafe interior, grade lembut.
import { useMemo, useRef, useState } from "react";
import Stage, { type Clock } from "@/film/Stage";
import { TransportTest } from "@/film/Vehicles";
import { PLACE_INDEX } from "@/lib/places";
import { makeStory, type Line, type Role, type Scene, type Story } from "@/lib/stories";
import { profByName } from "@/lib/professions";
import type { Look } from "@/lib/characters";

const L = (who: Line["who"], name: string, text: string): Line => ({ who, name, text });
const N = (text: string) => L("N", "Narator", text);
const ISTRI = (text: string) => L("P", "Istri", text);
const SUAMI = (text: string) => L("H", "Suami", text);
const ADIK = (text: string) => L("T", "Adik", text);

function selingkuhStory(): Story {
  const base = makeStory(95); // keluarga cinta: prop give = bunga (kado)
  const cafe = PLACE_INDEX["restoran"];
  const sc = (cam: string, acts: Record<Role, string>, lines: Line[]): Scene => ({ place: cafe, interior: true, cam, acts, lines });
  return {
    ...base,
    title: "Mas, Kamu Selingkuh Ya?!",
    style: 7,
    time: 0,
    names: { H: "Suami", P: "Istri", T: "Adik" },
    roles: { H: "Suami", P: "Istri", T: "Adik" },
    looks: {
      H: { gender: "p", body: 1, skin: "#c4854f", hair: 1, outfit: { top: "#1f7a8c", bottom: "#25304d", shoe: "#17171c", sleeves: true } },
      P: { gender: "w", body: 0, skin: "#eabb8f", hair: 98, outfit: { top: "#c7278f", bottom: "#8c1c5a", shoe: "#5a1038", skirt: true } },
      T: { gender: "w", body: 0, skin: "#d9a06b", hair: 143, outfit: { top: "#f2a93b", bottom: "#2b5ea7", shoe: "#f4f1ea" } },
    },
    scenes: [
      sc("two", { H: "handsup", P: "point", T: "shock" }, [N("Di kafe ini, rumah tangga mereka hampir runtuh!"), ISTRI("Mas, kamu selingkuh ya?!")]),
      sc("hero", { H: "handsup", P: "angry", T: "shock" }, [SUAMI("Sayang, ini tidak seperti kelihatannya!"), ISTRI("Kamu memeluk perempuan lain!")]),
      sc("two", { H: "handsup", P: "angry", T: "talk" }, [N("Semua pengunjung langsung menoleh!"), ADIK("Mbak, aku adik kandung Mas!")]),
      sc("partner", { H: "talk", P: "point", T: "talk" }, [ISTRI("Adik? Kenapa sembunyi-sembunyi?"), SUAMI("Dia baru pulang merantau, Sayang.")]),
      sc("hero", { H: "talk", P: "think", T: "give" }, [ADIK("Kami menyiapkan kado ulang tahunmu!"), N("Kado itu membuat istri terdiam.")]),
      sc("partner", { H: "talk", P: "shock", T: "cheer" }, [ISTRI("Jadi... aku salah paham?"), SUAMI("Iya, cuma kamu istriku.")]),
      sc("two", { H: "laugh", P: "laugh", T: "laugh" }, [ISTRI("Maaf ya, Mas. Aku cemburu."), N("Semua tertawa membuka kado.")]),
      sc("partner", { H: "phone", P: "point", T: "laugh" }, [ISTRI("Mas, perempuan di foto itu siapa?"), SUAMI("Itu juga adikku!")]),
    ],
  };
}

const WANITA = (text: string) => L("P", "Pacar Wanita", text);
const LAKI = (text: string) => L("H", "Pacar Laki-laki", text);
const KAKAK = (text: string) => L("T", "Kakak", text);

// custom=putus: film "KITA PUTUS!" dialog ACC kimie 2026-12-28, taman kota,
// kotak cincin + foto wajib terlihat di tangan, gerakan lengkap, kamera dialog
// mengikuti pembicara (cam "dialog" di Stage), grade lembut.
function putusStory(): Story {
  const base = makeStory(95);
  const taman = PLACE_INDEX["taman"];
  const sc = (acts: Record<Role, string>, lines: Line[]): Scene => ({ place: taman, interior: false, cam: "dialog", acts, lines });
  return {
    ...base,
    title: "Kita Putus!",
    style: 7,
    time: 0,
    names: { H: "Pacar Laki-laki", P: "Pacar Wanita", T: "Kakak" },
    roles: { H: "Pacar Laki-laki", P: "Pacar Wanita", T: "Kakak" },
    looks: {
      H: { gender: "p", body: 1, skin: "#c4854f", hair: 1, outfit: { top: "#2458c9", bottom: "#25304d", shoe: "#17171c", sleeves: true } },
      P: { gender: "w", body: 0, skin: "#eabb8f", hair: 98, outfit: { top: "#e8413c", bottom: "#8c1c2e", shoe: "#5a1038", skirt: true } },
      T: { gender: "w", body: 0, skin: "#d9a06b", hair: 219, outfit: { top: "#f2a93b", bottom: "#2b5ea7", shoe: "#f4f1ea", skirt: true } },
    },
    scenes: [
      sc({ H: "shock", P: "point", T: "wave" }, [N("Di taman ini, hubungan mereka berakhir!"), WANITA("Kita putus!")]),
      sc({ H: "handsup", P: "angry", T: "shock" }, [LAKI("Kenapa tiba-tiba?"), WANITA("Kamu jalan sama perempuan lain!")]),
      sc({ H: "talk", P: "shock", T: "wave" }, [LAKI("Itu kakakku, baru pulang!"), N("Semua orang langsung menoleh!")]),
      sc({ H: "pegangKotak", P: "think", T: "clap" }, [WANITA("Kakakmu cantik sekali..."), KAKAK("Aku bantu dia beli cincin!")]),
      sc({ H: "lamar", P: "shock", T: "clap" }, [WANITA("Cincin untuk siapa?"), LAKI("Untuk melamarmu hari ini.")]),
      sc({ H: "bow", P: "cry", T: "bow" }, [N("Wanita itu langsung menangis."), WANITA("Maaf, aku salah paham.")]),
      sc({ H: "hug", P: "hug", T: "clap" }, [LAKI("Jadi kita tidak putus?"), WANITA("Tidak. Kita menikah!")]),
      sc({ H: "laugh", P: "pegangFoto", T: "wave" }, [WANITA("Perempuan di foto itu siapa?"), LAKI("Itu juga kakakku!")]),
    ],
  };
}

const FIKRI = (text: string) => L("H", "Fikri", text);
const BRAM = (text: string) => L("P", "Pak Bram", text);
const MAYA = (text: string) => L("P", "Maya", text);
const SINTA = (text: string) => L("T", "Sinta", text);

// custom=dipecat: film "KAMU DIPECAT!" dialog ACC kimie 2026-12-29, 12 shot x 6 dtk,
// kantor+rumah interior dari latar yang sudah ada, profesi Direktur/Sekretaris/Manajer,
// amplop/surat/name tag/kunci wajib terlihat, gerakan lengkap, kamera dialog.
function dipecatStory(): Story {
  const base = makeStory(95);
  const kantor = PLACE_INDEX["kantor"];
  const rumah = PLACE_INDEX["rumah"];
  const fikri: Look = { gender: "p", body: 2, skin: "#d9a06b", hair: 1, outfit: { top: "#7fb2e5", bottom: "#25304d", shoe: "#17171c", sleeves: true, acc: ["tie"] } };
  const fikriManajer: Look = { ...fikri, outfit: { ...fikri.outfit, acc: ["tie", "nametagManajer"] } };
  const bram: Look = { gender: "p", body: 1, skin: "#eabb8f", hair: 959, outfit: { top: "#1c2030", bottom: "#1c2030", shoe: "#0d0d12", sleeves: true, acc: ["coat", "tie", "glasses"] } };
  const sinta: Look = { gender: "w", body: 0, skin: "#c4854f", hair: 316, outfit: { top: "#8c1c3a", bottom: "#3b3b46", shoe: "#17171c", sleeves: true, skirt: true, acc: ["badge"] } };
  const maya: Look = { gender: "w", body: 0, skin: "#eabb8f", hair: 138, outfit: { top: "#f2c93b", bottom: "#e8a93b", shoe: "#8a4a2a", skirt: true } };
  const K = (acts: Record<Role, string>, lines: Line[], looks?: Scene["looks"], cam = "dialog"): Scene => ({ place: kantor, interior: true, cam, acts, lines, looks: { P: bram, T: sinta, ...looks } });
  const R = (acts: Record<Role, string>, lines: Line[], cam = "dialog"): Scene => ({ place: rumah, interior: true, cam, acts, lines, looks: { P: maya } });
  return {
    ...base,
    title: "Kamu Dipecat!",
    style: 2,
    time: 0,
    sceneLen: 6,
    prof: profByName("Sekretaris"),
    names: { H: "Fikri", P: "Pak Bram", T: "Sinta" },
    roles: { H: "Staf Kantor", P: "Direktur", T: "Sekretaris" },
    looks: { H: fikri, P: bram, T: sinta },
    scenes: [
      K({ H: "shock", P: "pointAmplop", T: "hidden" }, [BRAM("Fikri! Mulai hari ini, kamu DIPECAT dari jabatanmu!"), FIKRI("Pak?! Saya salah apa, Pak?!"), N("Pagi itu, hidup Fikri runtuh dalam satu kalimat!")]),
      K({ H: "sad", P: "pegangAmplop", T: "pegangMap" }, [FIKRI("Sepuluh tahun saya kerja di sini, Pak... jangan begini..."), SINTA("Fikri, dengarkan dulu sampai selesai...")]),
      K({ H: "terimaAmplop", P: "sodorAmplop", T: "pegangMap" }, [BRAM("Ini suratnya. Baca sendiri. Tanda tangan di bawah."), N("Amplop cokelat itu terasa lebih berat dari batu!")]),
      R({ H: "amplopSedih", P: "wave", T: "hidden" }, [MAYA("Mas, kok pulang pagi? Wajahmu pucat banget..."), FIKRI("Aku dipecat, Sayang. Kita mau makan apa bulan ini...")]),
      R({ H: "hugSedih", P: "hugAmplop", T: "hidden" }, [MAYA("Kita hadapi sama-sama. Sini, biar aku yang buka suratnya."), N("Tapi Maya menemukan sesuatu yang Fikri lewatkan...")], "two"),
      R({ H: "think", P: "pegangAmplopEmas", T: "hidden" }, [MAYA("Mas... surat dipecat kok pakai stempel emas dan pita?"), FIKRI("Hah? Pita?")]),
      K({ H: "hidden", P: "laughAmplop", T: "whisper" }, [SINTA("Pak, jangan lama-lama ngerjainnya, kasihan Fikri."), BRAM("Sedikit lagi. Biar dia ingat seumur hidup."), N("Ternyata pagi itu, ada rahasia yang disembunyikan semua orang!")]),
      R({ H: "shock", P: "bukaSurat", T: "hidden" }, [MAYA("Bismillah... 'Surat Keputusan Direksi'... Mas, baca ini!"), FIKRI("Keputusan apa? Aku nggak berani lihat!")]),
      R({ H: "cheer", P: "pegangSurat", T: "hidden" }, [MAYA("'Fikri diangkat menjadi MANAJER!'"), FIKRI("Manajer?! Jadi aku dipecat dari jabatan staf... karena NAIK JABATAN?!")], "two"),
      K({ H: "terimaTag", P: "pasangTag", T: "clap" }, [BRAM("Selamat, Pak Manajer. Maaf, ini kejutan dari kami."), FIKRI("Terima kasih, Pak. Hampir copot jantung saya!")], { H: fikriManajer }),
      K({ H: "waveKunci", P: "clap", T: "sodorKunci" }, [SINTA("Ini kunci ruangan barumu, Pak Manajer."), FIKRI("Dipecat yang paling membahagiakan!")], { H: fikriManajer }),
      K({ H: "shock", P: "pointAmplop", T: "clap" }, [BRAM("Fikri! Mulai hari ini, kamu DIPECAT lagi!"), FIKRI("Lagi?! Kali ini jadi apa, Pak?!"), N("Kira-kira amplop kedua isinya apa? Tulis di komentar!")], { H: fikriManajer }),
    ],
  };
}

const NENEK = (text: string) => L("H", "Nenek", text);
const SATPAM = (text: string) => L("P", "Satpam", text);
const RESEPSIONIS = (text: string) => L("T", "Resepsionis", text);
const MANAJER = (text: string) => L("T", "Manajer", text);

// custom=hotel: film "RUMAH INI BUKAN MILIKMU!" dialog ACC kimie 2026-12-30,
// 10 shot x 7,2 dtk, lobi hotel interior yang sudah ada, kamera Seedance dracin
// (establish wide -> dialog zoom pembicara/lawan -> orbit reaksi -> two-shot),
// senja keemasan, tas + kartu emas wajib terlihat di tangan, gerakan lengkap.
function hotelStory(): Story {
  const base = makeStory(95);
  const hotel = PLACE_INDEX["hotel"];
  const nenek: Look = { gender: "w", body: 8, skin: "#d9a06b", hair: 949, outfit: { top: "#5e7a4f", bottom: "#3f5233", shoe: "#4a3220", sleeves: true, skirt: true } };
  const satpam: Look = { gender: "p", body: 4, skin: "#a5683b", hair: 0, outfit: { top: "#1b2540", bottom: "#1b2540", shoe: "#0d0d12", sleeves: true, hat: "police", hatColor: "#1b2540", acc: ["badge", "belt"] } };
  const resepsionis: Look = { gender: "w", body: 0, skin: "#eabb8f", hair: 138, outfit: { top: "#8c1c3a", bottom: "#2b2b36", shoe: "#17171c", sleeves: true, skirt: true, acc: ["badge"] } };
  const manajer: Look = { gender: "p", body: 1, skin: "#c4854f", hair: 1, outfit: { top: "#23232e", bottom: "#23232e", shoe: "#0d0d12", sleeves: true, acc: ["coat", "tie", "glasses", "badge"] } };
  const sc = (cam: string, acts: Record<Role, string>, lines: Line[], tLook: Look = resepsionis, lineAtSec?: number[]): Scene =>
    ({ place: hotel, interior: true, cam, acts, lines, lineAtSec, looks: { H: nenek, P: satpam, T: tLook } });
  return {
    ...base,
    title: "Rumah Ini Bukan Milikmu!",
    style: 0,
    time: 2,
    sceneLen: 7.2,
    prof: profByName("Satpam"),
    names: { H: "Nenek", P: "Satpam", T: "Resepsionis" },
    roles: { H: "Pemilik Hotel", P: "Satpam", T: "Resepsionis" },
    looks: { H: nenek, P: satpam, T: resepsionis },
    scenes: [
      sc("dracinWide", { H: "pegangTas", P: "point", T: "wave" }, [N("Di hotel mewah ini, nenek sederhana diusir!")], resepsionis, [0.25]),
      sc("dialog", { H: "pegangTas", P: "point", T: "shock" }, [SATPAM("Rumah ini bukan milikmu! Keluar!")], resepsionis, [0.6]),
      sc("dialog", { H: "pegangTas", P: "angry", T: "talk" }, [NENEK("Saya hanya mau duduk sebentar."), RESEPSIONIS("Pak, jangan kasar sama tamu.")], resepsionis, [0.8, 3.54]),
      sc("dialog", { H: "angkatKartu", P: "point", T: "shock" }, [SATPAM("Dia tidak punya kartu kamar!"), NENEK("Kartuku ada di tas ini.")], resepsionis, [0.8, 3.3]),
      sc("dracinOrbit", { H: "angkatKartu", P: "shock", T: "wave" }, [N("Semua tamu langsung menoleh!"), MANAJER("Ibu pemilik hotel datang!")], manajer, [0.7, 2.84]),
      sc("dialog", { H: "angkatKartu", P: "shock", T: "bow" }, [SATPAM("Pemilik hotel?!"), NENEK("Iya, hotel ini milik saya.")], manajer, [0.9, 2.42]),
      sc("dialog", { H: "pegangTas", P: "bow", T: "bow" }, [RESEPSIONIS("Maafkan kami, Bu."), NENEK("Saya sedang menguji pelayanan kalian.")], resepsionis, [0.8, 2.39]),
      sc("dialog", { H: "talk", P: "bow", T: "clap" }, [SATPAM("Saya salah, Bu. Maafkan saya."), NENEK("Tamu sederhana juga harus dihormati.")], resepsionis, [0.8, 3.33]),
      sc("dracinOrbit", { H: "waveKartu", P: "clap", T: "clap" }, [N("Semua tamu bertepuk tangan!")], manajer, [1.6]),
      sc("dracinTengah", { H: "waveKartuTengah", P: "hidden", T: "hidden" }, [NENEK("Besok saya datang lagi menyamar!")], resepsionis, [1.8]),
    ],
  };
}


// custom=ekspresi: test pola ekspresi Shorts drama (riset fM2y8DbE294 2026-12-30)
// 8 adegan x 6 dtk, satu ekspresi besar per adegan, kamera dialog close.
function ekspresiStory(): Story {
  const base = makeStory(95);
  const taman = PLACE_INDEX["taman"];
  const sc = (actH: string, label: string): Scene => ({
    place: taman, interior: false, cam: "dialog",
    acts: { H: actH, P: "hidden", T: "hidden" },
    lines: [L("H", "Raka", label)],
  });
  return {
    ...base, title: "Test Ekspresi", style: 7, time: 0, sceneLen: 6,
    names: { H: "Raka", P: "Sari", T: "Bapak" },
    roles: { H: "Pacar", P: "Pacar", T: "Bapak" },
    looks: {
      H: { gender: "p", body: 1, skin: "#d9a06b", hair: 1, outfit: { top: "#2458c9", bottom: "#25304d", shoe: "#17171c", sleeves: true } },
      P: { gender: "w", body: 0, skin: "#eabb8f", hair: 98, outfit: { top: "#e8413c", bottom: "#8c1c2e", shoe: "#5a1038", skirt: true } },
      T: { gender: "p", body: 4, skin: "#a5683b", hair: 0, outfit: { top: "#1b2540", bottom: "#1b2540", shoe: "#0d0d12", sleeves: true } },
    },
    scenes: [
      sc("marahBesar", "MARAH!"),
      sc("kagetBesar", "KAGET!"),
      sc("sedihBesar", "SEDIH..."),
      sc("menangisBesar", "MENANGIS!"),
      sc("tertawaBesar", "TERTAWA!"),
      sc("cemburu", "CEMBURU..."),
      sc("panik", "PANIK!"),
      sc("lembut", "LEMBUT..."),
    ],
  };
}


const SARI = (text: string) => L("H", "Sari", text);
const RIAN = (text: string) => L("P", "Rian", text);
const BAPAK = (text: string) => L("T", "Bapak", text);

// custom=angkot: film "BAPAK GALAK DI ANGKOT!" dialog ACC kimie 2026-12-30,
// REVISI kamera kimie 2026-12-30 malam: pembicara depan full body utuh /
// close-up emosi, berdua berdampingan full body, samping sebentar, drone
// zoom turun pembuka, tracking turun angkot depan->samping, ganti kamera
// pas ganti bicara, gerak pelan halus tanpa kejut, karakter TANPA loncat.
// Wajib adegan dalam angkot rapi (duduk sebangku berjarak tetap) + adegan
// turun angkot berurutan kaki menyentuh anak tangga lalu tanah.
function angkotStory(): Story {
  const base = makeStory(95);
  const angkot = PLACE_INDEX["angkot"];
  const sari: Look = { gender: "w", body: 0, skin: "#eabb8f", hair: 98, outfit: { top: "#ff7ba9", bottom: "#c7278f", shoe: "#5a1038", skirt: true } };
  const rian: Look = { gender: "p", body: 2, skin: "#c4854f", hair: 1, outfit: { top: "#2458c9", bottom: "#25304d", shoe: "#17171c", sleeves: true } };
  const bapak: Look = { gender: "p", body: 4, skin: "#a5683b", hair: 959, outfit: { top: "#5e3b22", bottom: "#2b2b36", shoe: "#17171c", sleeves: true, hat: "cap", hatColor: "#17171c", } };
  const penumpang: Look = { gender: "w", body: 0, skin: "#d9a06b", hair: 219, outfit: { top: "#f2a93b", bottom: "#2b5ea7", shoe: "#f4f1ea", skirt: true } };
  const sc = (cam: string, acts: Record<Role, string>, lines: Line[], tLook: Look = bapak, interior = true): Scene =>
    ({ place: angkot, interior, cam, acts, lines, lineAtSec: [0.45], looks: { H: sari, P: rian, T: tLook } });
  return {
    ...base,
    title: "Bapak Galak di Angkot!",
    style: 7,
    time: 2,
    sceneLen: 4,
    names: { H: "Sari", P: "Rian", T: "Bapak" },
    roles: { H: "Pacar", P: "Pacar", T: "Bapak Galak" },
    looks: { H: sari, P: rian, T: bapak },
    scenes: [
      // drone dari udara zoom turun ke pasangan depan angkot
      sc("akDrone", { H: "akNaikManja", P: "akNaikLembut", T: "hidden" }, [N("Di angkot ini, pacaran mereka ketahuan!")], bapak, false),
      // dalam angkot rapi: berdua berdampingan full body sebangku
      sc("akBerdua", { H: "akDudukManja", P: "akDudukLembut", T: "hidden" }, [SARI("Rian, pegang tanganku dong...")]),
      sc("akBertiga", { H: "akDudukCemburu", P: "akDudukKaget", T: "akDudukSenyum" }, [SARI("Eh, jangan senyum-senyum ke pacarku!")], penumpang),
      sc("akDepanP", { H: "akDudukCemburu", P: "akDudukPanik", T: "hidden" }, [RIAN("Sari, aku tidak kenal dia!")]),
      sc("akCloseH", { H: "akHpPanik", P: "akDudukKaget", T: "hidden" }, [SARI("Bapakku galak! Sembunyi!")]),
      sc("akDepanP", { H: "akDudukPanik", P: "akDudukSedih", T: "hidden" }, [RIAN("Aku di bawah kursi saja?")]),
      // Bapak berdiri di lorong, disorot depan full body utuh
      sc("akDepanT", { H: "akDudukKaget", P: "akDudukKaget", T: "akBerdiriMarah" }, [BAPAK("Sari! Laki-laki itu siapa?!")]),
      sc("akCloseH", { H: "akDudukMohon", P: "akDudukSedih", T: "akBerdiriMarah" }, [SARI("Pak, jangan marah ya... dia baik.")]),
      sc("akDepanT", { H: "akDudukMenangis", P: "akDudukSedih", T: "akBerdiriMarah" }, [BAPAK("Baik saja tidak cukup!")]),
      sc("akCloseH", { H: "akDudukMenangis", P: "akDudukSedih", T: "akBerdiriMarah" }, [SARI("Pak, aku sayang dia...")]),
      sc("akDepanP", { H: "akDudukMenangis", P: "akBerdiriMenunduk", T: "akBerdiriMarah" }, [RIAN("Saya Rian, Pak. Saya serius.")]),
      sc("akDepanT", { H: "akDudukKaget", P: "akBerdiriMenunduk", T: "akBerdiriTantang" }, [BAPAK("Serius? Buktikan sekarang!")]),
      // samping hanya sebentar untuk variasi, meluncur pelan ke depan
      sc("akSamping", { H: "akDudukKaget", P: "akDudukKaget", T: "akDudukSenyum" }, [N("Semua penumpang menahan napas!")], penumpang),
      // lamar romantis: Rian berlutut MENGHADAP Sari, Sari berdiri menghadap
      // Rian, zoom bergantian pelamar -> dilamar, lembut merona, tanpa loncat
      sc("akLamarP", { H: "akDilamarKaget", P: "akLamar", T: "hidden" }, [RIAN("Saya mau melamar Sari.")]),
      sc("akLamarH", { H: "akDilamarLembut", P: "akLamar", T: "hidden" }, [SARI("Rian, kamu serius?")]),
      sc("akDepanT", { H: "akDudukLembut", P: "akDudukLembut", T: "akBerdiriTertawa" }, [BAPAK("Akhirnya berani juga kamu!")]),
      sc("akBertiga", { H: "akDudukClap", P: "akDudukClap", T: "akBerdiriRestu" }, [BAPAK("Restu Bapak untuk kalian.")]),
      // turun angkot berurutan rapi, tracking depan ke samping
      sc("akTrackingTurun", { H: "akTurun", P: "akTurun", T: "akTurun" }, [BAPAK("Aduh, ibumu lebih galak!")], bapak, false),
    ],
  };
}


// custom=mu: film "MU MENANG, TAHUN BARU MERAH!" dialog ACC kimie 2026-12-31,
// 15 shot x 4,8 dtk, bus merah Manchester kursi 2x2 anti-tembus lalu luar
// bus kembang api perisai merah trisula, Bang Motion overlapping ekspresi,
// kamera dracin depan full body/close-up, tanpa loncat, suara situasi.
function muStory(): Story {
  const base = makeStory(95);
  const bus = PLACE_INDEX["busmu"];
  const sari: Look = { gender: "w", body: 0, skin: "#eabb8f", hair: 98, outfit: { top: "#ff7ba9", bottom: "#c7278f", shoe: "#5a1038", skirt: true } };
  const rian: Look = { gender: "p", body: 2, skin: "#c4854f", hair: 1, outfit: { top: "#c1121f", bottom: "#25304d", shoe: "#17171c", sleeves: true } };
  const penumpang: Look = { gender: "w", body: 0, skin: "#d9a06b", hair: 219, outfit: { top: "#f2a93b", bottom: "#2b5ea7", shoe: "#f4f1ea", skirt: true } };
  const sc = (cam: string, acts: Record<Role, string>, lines: Line[], interior = true): Scene =>
    ({ place: bus, interior, cam, acts, lines, lineAtSec: [0.45], looks: { H: sari, P: rian, T: penumpang } });
  return {
    ...base,
    title: "MU Menang, Tahun Baru Merah!",
    style: 7,
    time: 3,
    sceneLen: 4.8,
    names: { H: "Sari", P: "Rian", T: "Penumpang" },
    roles: { H: "Pacar", P: "Fans MU", T: "Penumpang" },
    looks: { H: sari, P: rian, T: penumpang },
    scenes: [
      sc("muBertiga", { H: "muDudukManja", P: "muDudukSorak", T: "muDudukTertawa" }, [N("Malam Tahun Baru di Manchester, MU menang!")]),
      sc("muDepanP", { H: "muDudukKaget", P: "muDudukSorak", T: "hidden" }, [RIAN("GOOOL! MU MENANG!")]),
      sc("muBerdua", { H: "muDudukManja", P: "muDudukLembut", T: "hidden" }, [SARI("Rian, lihat aku dong, jangan bola terus...")]),
      sc("muDepanP", { H: "muDudukManja", P: "muDudukSorak", T: "hidden" }, [RIAN("Sebentar, ini menit terakhir!")]),
      sc("muCloseH", { H: "muDudukMarah", P: "muDudukKaget", T: "hidden" }, [SARI("Kamu lebih sayang MU daripada aku?!")]),
      sc("muBertiga", { H: "muDudukMarah", P: "muDudukPanik", T: "muDudukTertawa" }, [N("Semua penumpang tertawa!")]),
      sc("muDepanP", { H: "muDudukMarah", P: "muDudukPanik", T: "hidden" }, [RIAN("Sari, jangan marah...")]),
      sc("muCloseH", { H: "muDudukMenangis", P: "muDudukLembut", T: "hidden" }, [SARI("Tahun baru aku dicueki...")]),
      sc("muDrone", { H: "muBerdiriKaget", P: "muBerdiriSorak", T: "hidden" }, [N("Jam menunjukkan pukul dua belas!")], false),
      sc("muApi", { H: "muBerdiriKaget", P: "muBerdiriSorak", T: "hidden" }, [SARI("Kembang api merah menyala!")], false),
      sc("muLamarP", { H: "muDilamarKaget", P: "muLamar", T: "hidden" }, [RIAN("MU menang di lapangan, kamu menang di hatiku.")], false),
      sc("muLamarH", { H: "muDilamarLembut", P: "muLamar", T: "hidden" }, [SARI("Rian, kamu melamarku?")], false),
      sc("muLamarP", { H: "muDilamarLembut", P: "muLamar", T: "hidden" }, [RIAN("Maukah kamu jadi istriku?")], false),
      sc("muPasangan", { H: "muBerdiriTertawa", P: "muBerdiriClap", T: "hidden" }, [SARI("Iya! Tahun baru, hidup baru!")], false),
      sc("muPasangan", { H: "muBerdiriLembut", P: "muHpBapak", T: "hidden" }, [BAPAK("MU menang, tapi restu tetap dari Bapak!")], false),
    ],
  };
}

export default function Bersih({ storyId, t, style, time, grade, pull = 0.45, custom }: { storyId: number; t: number; style: number | null; time: number | null; grade: boolean; pull?: number; custom?: string }) {
  const [tTrans, setTTrans] = useState(t);
  if (custom === "transportasi") {
    if (typeof window !== "undefined") (window as unknown as { __setT: (v: number) => void }).__setT = (v: number) => setTTrans(v);
    return <TransportTest t={tTrans} />;
  }
  const story = useMemo(() => (custom === "selingkuh" ? selingkuhStory() : custom === "putus" ? putusStory() : custom === "dipecat" ? dipecatStory() : custom === "hotel" ? hotelStory() : custom === "ekspresi" ? ekspresiStory() : custom === "angkot" ? angkotStory() : custom === "mu" ? muStory() : makeStory(storyId)), [storyId, custom]);
  const clock = useRef<Clock>({ time: t, playing: false, seeked: true }).current;
  clock.time = t;
  if (typeof window !== "undefined") (window as unknown as { __setT: (v: number) => void }).__setT = (v: number) => { clock.time = v; clock.seeked = true; };
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000", filter: grade ? "brightness(0.86) saturate(0.88) contrast(0.96)" : undefined }}>
      <Stage story={story} clock={clock} look={{ style, time }} pullK={pull} />
    </div>
  );
}
