import type { Metadata, Viewport } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'청라 출근버스 | 청라국제도시역 방향',description:'경연초중학교에서 출발하는 701, 702, 43, 2-1번의 실시간 도착 정보',icons:{icon:'/favicon.svg'},appleWebApp:{capable:true,title:'출근버스',statusBarStyle:'default'}};
export const viewport: Viewport = {width:'device-width',initialScale:1,themeColor:'#f5f7f6'};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="ko"><body>{children}</body></html>}
