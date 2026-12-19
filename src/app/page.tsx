import { submitSleigh } from "@/domains/sleigh/actions";
import WinterShuttle from "@/domains/winter-shuttle/components/package-prototype";
export default function Home() {
  return <WinterShuttle validateAction={submitSleigh} />;
}
