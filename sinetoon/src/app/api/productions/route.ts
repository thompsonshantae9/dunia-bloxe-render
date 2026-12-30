import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { productions } from "@/db/schema";

export const dynamic = "force-dynamic";

const int = (v: unknown, max: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < max ? (v as number) : undefined);

export async function GET() {
  const rows = await db.select().from(productions).orderBy(desc(productions.id)).limit(100);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const storyId = int(body?.storyId, 10000);
  const title = typeof body?.title === "string" ? body.title.trim().slice(0, 160) : "";
  if (storyId === undefined || !title) return NextResponse.json({ error: "Data proyek tidak valid" }, { status: 400 });
  const h = body.hero ?? {};
  const [row] = await db
    .insert(productions)
    .values({
      title,
      storyId,
      hero: {
        name: typeof h.name === "string" ? h.name.slice(0, 24) : undefined,
        gender: h.gender === "p" || h.gender === "w" ? h.gender : undefined,
        body: int(h.body, 10),
        skin: typeof h.skin === "string" && /^#[0-9a-f]{6}$/i.test(h.skin) ? h.skin : undefined,
        hair: int(h.hair, 1000),
      },
      look: { style: int(body.look?.style, 8) ?? null, time: int(body.look?.time, 5) ?? null },
    })
    .returning();
  return NextResponse.json(row, { status: 201 });
}

export async function DELETE(req: Request) {
  const id = int(Number(new URL(req.url).searchParams.get("id")), 2 ** 31);
  if (!id) return NextResponse.json({ error: "id tidak valid" }, { status: 400 });
  await db.delete(productions).where(eq(productions.id, id));
  return NextResponse.json({ ok: true });
}
