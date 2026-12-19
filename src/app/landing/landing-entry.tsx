"use client";
import { useRouter } from "next/navigation";
import { Landing } from "@/domains/winter-shuttle/components/landing";

/** /landing 주소의 소개 화면. 시작 버튼을 누르면 홈의 여행 목록으로 바로 간다. */
export default function LandingEntry() {
  const router = useRouter();
  return (
    <Landing
      onStart={() => {
        // 홈은 보던 화면이 있으면 소개 화면을 건너뛴다.
        sessionStorage.setItem("noel-current-screen", JSON.stringify({ tab: "explore" }));
        router.push("/");
      }}
    />
  );
}
