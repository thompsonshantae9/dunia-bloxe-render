import Bersih from "./Bersih";

export const dynamic = "force-dynamic";

const num = (v: string | string[] | undefined, d: number) => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) ? n : d;
};

export default async function FilmBersihPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const style = q.style === undefined ? null : num(q.style, 0);
  const time = q.time === undefined ? null : num(q.time, 0);
  return <Bersih storyId={Math.max(0, Math.floor(num(q.story, 0)))} t={Math.min(87.9, Math.max(0, num(q.t, 2)))} style={style} time={time} grade={q.grade === "lembut"} pull={Math.min(1.25, Math.max(0, num(q.pull, 0.45)))} custom={Array.isArray(q.custom) ? q.custom[0] : q.custom} />;
}
