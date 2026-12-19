"use client";
import { useRouter } from "next/navigation";
import { Landing } from "@/domains/winter-shuttle/components/landing";
import { routes } from "@/lib/routes";

/** /landing 주소의 소개 화면. 시작 버튼을 누르면 여행 찾기로 간다. */
export default function LandingEntry() {
  const router = useRouter();
  return <Landing onStart={() => router.push(routes.trips)} />;
}
