# 함께 키워요 (다 같이 투표 게임)

- 학생 화면: `/`  (4자리 번호 + 동물 고르기)
- 선생님 화면: `/teacher.html`  (방 만들기 → 번호를 학생들에게 알려 주기)
- 장면 고치기: `public/scenes.js`

## Netlify에 올리기 (GitHub 방법)
1. 이 폴더 전체를 GitHub 저장소에 올려요.
2. Netlify → Add new project → Import an existing project → 그 저장소 선택.
3. Build command는 비워 두고, Publish directory는 `public`, Functions directory는 `netlify/functions` (netlify.toml에 이미 있어요).
4. Deploy 후 `https://(내 사이트 주소)/teacher.html`을 열어요.

## Netlify CLI 방법
```
npm install
npx netlify login
npx netlify deploy --prod
```
컴퓨터에서 먼저 해 보기: `npx netlify dev`

## 참고
- 학생 이름·개인정보는 받지 않아요. 동물 그림과 임의 번호만 써요.
- 학생 화면은 2.5초마다 확인해요. 많은 학생이 오래 켜 두면 Netlify 사용량이 늘 수 있어요.
- 수업 기록은 Netlify Blobs(rooms)에 남아요. 필요 없으면 Netlify 화면에서 지울 수 있어요.
