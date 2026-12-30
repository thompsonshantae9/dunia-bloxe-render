import { useCallback, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Actor } from "@/film/Actor";
import type { Look, Outfit } from "@/lib/characters";
import { hairId } from "@/lib/hair";
import { store, type CharId } from "./store";

/** Model karakter BARU untuk film asli (menggantikan model lama). */
const CAST: Record<CharId, { look: Omit<Look, "outfit">; outfits: Record<string, Outfit>; bags?: boolean }> = {
  fikri: {
    look: { gender: "p", body: 0, skin: "#c4854f", hair: hairId(4, 0) }, // Quiff Hollywood hitam
    outfits: {
      work: { top: "#2f66c4", bottom: "#222a44", shoe: "#ffffff", acc: ["belt", "badge"] },
      home: { top: "#f3f0ea", bottom: "#3f63c9", shoe: "#2a3a70", shorts: true },
    },
  },
  odi: {
    look: { gender: "p", body: 2, skin: "#d9a06b", hair: hairId(3, 3) }, // Spike Anime cokelat
    outfits: { pj: { top: "#2f9a6c", bottom: "#2f9a6c", shoe: "#f08a2a", sleeves: true } },
    bags: true,
  },
  ibu: {
    look: { gender: "w", body: 3, skin: "#d9a06b", hair: hairId(36, 9) }, // Hijab burgundy
    outfits: { dress: { top: "#e56a9e", bottom: "#b4447a", shoe: "#7a4fb5", skirt: true, sleeves: true, acc: ["glasses", "sash"] } },
  },
};

const HELD = ["stick", "phone", "lantern", "speaker", "nasi", "key"];

export function Character({ id }: { id: CharId }) {
  const cfg = CAST[id];
  const [outfit, setOutfit] = useState(Object.keys(cfg.outfits)[0]);

  useFrame(() => {
    const want = store.frame.cs[id]?.outfit;
    if (want && want !== outfit && cfg.outfits[want]) setOutfit(want);
  });

  const frame = useCallback(() => {
    const f = store.frame;
    return { s: f.shot ? f.cs[id] : undefined, t: f.t, talking: f.caption?.who === id, snap: f.shotChanged };
  }, [id]);

  return <Actor key={outfit} look={{ ...cfg.look, outfit: cfg.outfits[outfit] }} frame={frame} held={HELD} seed={id.length} bags={cfg.bags} lantern={id === "fikri"} />;
}
