import SleighGate from "./sleigh-gate";
export const metadata = { title: "내 썰매 꾸미기 | Noël, Solo" };
export default async function Page({ searchParams }: { searchParams: Promise<{ trip?: string }> }) {
  const { trip } = await searchParams;
  return <SleighGate key={trip} trip={typeof trip === "string" ? trip : ""} />;
}
