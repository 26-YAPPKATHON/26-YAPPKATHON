import { redirect } from "next/navigation";
import { routes } from "@/lib/routes";

/** 첫 주소는 소개 화면으로 보낸다. 팀원이 만든 한 페이지 셔틀 앱은 /prototype에 있다. */
export default function Home() {
  redirect(routes.landing);
}
