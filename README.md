# 청라 출근버스

[실시간 도착 페이지 열기](https://cheongna-morning-bus.shseo417.chatgpt.site) (로그인 불필요)

청라국제도시역 방향 버스의 정류장 도착 예상 시간을 한 화면에서 확인합니다.
- 경연초중학교(89272): 701, 702번
- 경연초중학교·청라센텀로제비앙(89286): 43, 2-1번
- 30초 자동 갱신, 도보 시간 설정(기기에만 저장)

## 실행
Node.js 22.13 이상이 필요합니다.
1. [공공데이터포털의 TAGO 버스도착정보](https://www.data.go.kr/data/15098530/openapi.do) 활용을 신청합니다.
2. 승인된 **일반 인증키(Decoding)**를 서버 환경 변수 `TAGO_SERVICE_KEY`에 설정합니다. 로컬에선 `.env.local`을 사용합니다. 실제 키나 환경 파일은 GitHub에 올리지 마세요.
3. `npm ci`, `npm test`, `npm run dev` 순서로 실행합니다. 운영 빌드는 `npm run build`, 운영 실행은 `npm start`입니다.

GitHub는 코드를 보관하는 곳입니다. 로그인 없이 실제 도착 정보를 보려면 Next.js 서버 실행이 가능한 호스팅에 이 코드를 배포하고, 호스팅의 비밀 환경 변수에 키를 설정하세요. 정적 GitHub Pages만으로는 `/api/arrivals`가 실행되지 않습니다. 데이터 출처: 국토교통부 TAGO. 도착 시간은 실제 교통 상황에 따라 달라질 수 있습니다.
