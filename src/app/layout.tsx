import type { Metadata, Viewport } from "next";
import { Diphylleia, IBM_Plex_Sans_KR } from "next/font/google";
import localFont from "next/font/local";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Noël, Solo",
  description: "서울에서 지역 축제까지 함께 떠나는 왕복 여행",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#faf7f2",
};

const pretendard = localFont({
  src: "../../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

// 시안 본문 글꼴. 한글 글리프는 unicode-range 조각으로 나뉘어 있어 미리 불러오지 않는다.
const plexKr = IBM_Plex_Sans_KR({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-plex-kr",
  display: "swap",
  preload: false,
});

// 장식용 세리프(축제 이름, 탑승권 제목). font-display로 쓴다.
const diphylleia = Diphylleia({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-diphylleia",
  display: "swap",
  preload: false,
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${plexKr.variable} ${diphylleia.variable} ${pretendard.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
