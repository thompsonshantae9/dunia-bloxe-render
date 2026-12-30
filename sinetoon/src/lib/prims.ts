/** Primitive 3D ringkas: seluruh set & properti dibangun dari data ini. */
export type Shape = "b" | "c" | "s" | "k" | "t";

export interface Prim {
  s: Shape;
  p: [number, number, number];
  z: [number, number, number]; // ukuran (x,y,z)
  c: string;
  r?: [number, number, number];
  g?: boolean; // menyala (tidak terpengaruh cahaya)
}

export const b = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, r?: Prim["r"], g?: boolean): Prim => ({ s: "b", p: [x, y, z], z: [w, h, d], c, r, g });
export const cy = (x: number, y: number, z: number, dia: number, h: number, c: string, r?: Prim["r"], g?: boolean): Prim => ({ s: "c", p: [x, y, z], z: [dia, h, dia], c, r, g });
export const sp = (x: number, y: number, z: number, w: number, c: string, h = w, d = w, g?: boolean): Prim => ({ s: "s", p: [x, y, z], z: [w, h, d], c, g });
export const cn = (x: number, y: number, z: number, dia: number, h: number, c: string, r?: Prim["r"]): Prim => ({ s: "k", p: [x, y, z], z: [dia, h, dia], c, r });
export const tr = (x: number, y: number, z: number, dia: number, c: string, r?: Prim["r"]): Prim => ({ s: "t", p: [x, y, z], z: [dia, dia, dia], c, r });

/** Pindahkan (dan putar pada sumbu Y) sekelompok primitive. */
export function at(prims: Prim[], x: number, y: number, z: number, ry = 0, k = 1): Prim[] {
  const co = Math.cos(ry);
  const si = Math.sin(ry);
  return prims.map((q) => {
    const [px, py, pz] = q.p;
    const r = q.r ?? [0, 0, 0];
    return {
      ...q,
      p: [x + (px * co + pz * si) * k, y + py * k, z + (-px * si + pz * co) * k],
      z: [q.z[0] * k, q.z[1] * k, q.z[2] * k],
      r: [r[0], r[1] + ry, r[2]],
    };
  });
}
