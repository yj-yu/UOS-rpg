# HANDOFF: 시립대 RPG

서울시립대학교 전농동 캠퍼스 3D 오픈월드 RPG. 관악 RPG(yj-yu/gwanak-rpg, 서울대)와 KAIST RPG(yj-yu/kaist-rpg)와 같은 방법(OSM + 고도 타일 → campus.json → three.js)으로 2026-12-03에 시작했다. KAIST RPG 첫 뼈대(c8c2748)를 가져와 학교만 바꿨다. 지금은 뼈대와 초기 콘텐츠 단계.

## 지금 상태
- 공개 주소: https://yj-yu.github.io/UOS-rpg/ (main push → `.github/workflows/pages.yml` 배포)
- three.js r160 UMD(`three.min.js`), 빌드 도구 없음, 모듈은 `<script>`로 붙는 순수 JS. 전역 이름은 KAIST 판과 같은 `window.KRPG`(그래픽 고리 호환).
- 들어 있는 것: 지형(고도 161x161, 배봉산 포함), 바닥 그림(OSM 면, 길), 건물 1321채(캠퍼스 안 37), 1937년 등록문화재 세 동(경농관, 박물관, 자작마루)은 빨간 벽돌색, 나무, 걷기/달리기/충돌, 3인칭 카메라, 휴대폰 막대, 건물 카드(E), 경험치와 레벨, 칭호, 탐험 퀘스트 10개, 알쓸신잡 11개, 역할 4개와 역할별 이야기 길, 명소 5곳(정문, 하늘못, 대운동장, 후문, 배봉산 정상과 보루 터), 미니맵 목적지 별, 영어판(`?lang=en`), 품질 단계(`?gfx=low|mid|high`).
- 시작 위치: 정문 안쪽 길, 동쪽을 본다.
- 2026-12-03 3차: KAIST RPG(main cdaf06f)의 GTA식 놀이를 통째로 옮겼다. 사람 캐릭터 모델, 걷기/점프/주먹(F), 차 타기와 차 뺏기(E), 운전, 차종 넷(경차, 세단, SUV, 셔틀)과 로드스터, 경찰차와 수배 별, 보행자 싸움, 셔틀 운전 알바. 멀티플레이는 위치와 이모트만 맞추고 차와 싸움은 혼자 하는 놀이다.

## 파일
| 파일 | 내용 |
| --- | --- |
| `index.html` | 껍데기. 스크립트가 100개 넘으므로 순서는 파일을 직접 본다(three, config, school, i18n, loading, world ... 학교 전용 landmarks, food, npc, 마지막 main). 새 모듈은 `<script>` 한 줄씩 더한다 |
| `school-routes.js` | 공용 엔진. 차, 주먹, 수배, 셔틀 코드가 기대하는 고리를 campus.json 길로 채움: `K.walkHeightAt`, `K.roadAt`, `K.createShuttleRoute`. 셔틀 정류장은 `school.js`의 `SCHOOL.shuttle`(east 고리, 7곳). 2026-12-03 엔진 통합 전의 `uos-gta.js` 자리 |
| `campus-traffic.js` | 시립대 전용. `window.CampusTraffic`(차 순환로 east/west/north/research/clinic/southwest/forecourt, 교차점, 택시 승강장, 세워 둔 차). 순환로는 `python tools/traffic_loops.py`로 campus.json 도로 그래프에서 찾은 것(교차점은 한 도로 위의 공유 꼭짓점이어야 함). 예전 `uos-traffic.js` |
| `player.js`, `combat.js`, `vehicles.js`, `wanted.js`, `shuttle-job.js`, `fleet-*.js`, `campus-olev-model.js`, `ui.js`, `ui.css` | 공용 엔진(univ-rpg-template). 여기서 고치지 말고 템플릿에서 고쳐 옮긴다. 학교별 차이는 `school.js` 값(시작 위치, 저장 키 `uos.*`, 셔틀)으로만 |
| `content/vehicles/distance.json` | 차종별 원거리 표시 자료(KAIST와 같음) |
| `world.js` | `KRPG.buildWorld(D)`: 렌더러, 지형, 바닥 캔버스, 건물(벽 메시 1 + 지붕 메시 1), 나무, 빛, 건물 찾기 격자 |
| `player.js` | 캐릭터, 입력, 충돌, 카메라, 위치 저장 `uos.pos`, 이벤트 버스 `KRPG.on/emit` |
| `rpg.js` | XP, 레벨, 칭호, 퀘스트(건물 이름으로 묶음), 방문 처리. 저장 `uos.rpg.v1` |
| `ui.js` | HUD, 퀘스트 칸, 미니맵, 알림, 건물 카드, 도움말 |
| `roles.js` | 역할 고르기(⇄), 역할별 이야기 길(건물은 E로, 명소는 다가가면 도착), 명소 발견(+15 XP), 미니맵 목적지 별. 저장 `uos.role.v1` |
| `content/roles.json` | 역할과 명소 자료(ko + en). 명소 좌표는 campus.json에서 이름으로 찾고(하늘못, 트랙), 배봉산 정상은 고도 격자 최고점 |
| `landmarks.js` + `content/landmarks.json` | 1937년 벽돌 세 동의 박공지붕(사각형은 OSM 좌표에서 손으로 뽑음), 정문 기둥과 이름판, 하늘못 수면. 그리기 호출 3번 |
| `food.js` + `content/food.json` | 학식. 학생회관(1층 학생식당, 2층 아느칸), 자연과학관, 대학본부 카드에 예시 메뉴와 학교 식단표 링크, 먹기(3분 `K.speedMul` 1.2, 하루 한 번 XP). 위치, 시간은 2023년 공개 방문기 기준. 저장 `uos.food.v1` |
| `npc.js` + `content/npcs.json` | 보행로를 걷는 지어낸 사람 14~26명(InstancedMesh 2개), E로 대화. 먼 사람은 16프레임에 한 번 계산 |
| `net.js`, `campus-session.js`, `multiplayer-menu.js` | KAIST 멀티플레이 그대로(2026-12-03). 멀티 단추에서 방 코드로 입장(16명), 서로의 캐릭터, 차 나눠 타기, 플레이어끼리 주먹. 서버는 여러 학교가 함께 쓰는 univ-world(univ-rpg-template의 server/ 사본이 여기 server/), 방 코드 앞에 `SCHOOL.id`("uos", config.js). 주소는 `config.js`의 `UNIV_SERVER` 또는 Actions 변수 `UNIV_SERVER` |
| `server/` | 멀티플레이 서버. `room.js`(채널 30명, AOI 220m, 200ms 묶음, 위치 초당 5번 제한), `worker.js`(Cloudflare Durable Object, 휴면), `node.js`(로컬, 게임 파일도 제공), `room.test.js` |
| `content/facts.json` | 학교 이야기(출처 있는 사실)와 건물 종류별 장면 |
| `campus.json` | 지도 자료(tools/build_campus.py 생성물, 손으로 고치지 않음) |
| `tools/site.json` | 학교 설정: 원점(127.0588E, 37.5838N), 범위, 캠퍼스 경계 OSM way 1012785889, 건물 종류 정규식 `kinds`, 이름별 손질 `overrides`(층, 높이, 색, 영어 이름) |
| `tools/fetch_osm.py`, `tools/build_campus.py` | OSM과 고도 타일 받기, campus.json 만들기 |
| `tests/run.js`, `tests/boot.js` | Playwright 스모크(데스크톱, 휴대폰 영어판) |
| `tests/content-refs.test.cjs` | 브라우저 없이 `node tests/content-refs.test.cjs`. 퀘스트, 이달의 행사(seasons), 건물 대사(near), 이야기 길, 역할 길, 학식이 가리키는 이름이 campus.json에 있는지. 엔진은 짝 없는 항목을 조용히 빼므로 콘텐츠를 고치면 돌린다. near와 seasons의 rx는 건물 이름만 본다(하늘못, 운동장 같은 면 이름은 안 맞음) |
| `tests/gta.js` | 차종 넷, 차 뺏기, 운전해서 움직이는지 |

## 지도 메모
- OSM에 시립대 건물 번호가 없어서 `d`는 비어 있다. 퀘스트와 저장은 이름 또는 `osm` id를 쓴다.
- OSM에 층수가 거의 없어 대부분 기본값 4층. 확인한 것만 `overrides`에 넣었다: 문화재 세 동은 단층, 시대융합관 지상 5층(SPACE 2024), 미래관 8, 21세기관 6, 100주년기념관 8, 자연과학관 5, 과학기술관 5, 건설공학관 8은 학교 강의실 사용 안내의 학과 사무실 층으로 본 최소값. 실제 층수를 확인하면 `site.json`에 더하고 `python3 tools/build_campus.py`.
- 이름 없는 캠퍼스 건물이 몇 채 있다(OSM에서 이름 붙이기 전).

## 멀티플레이 배포
- 서버는 학교마다 따로 두지 않고 univ-world 하나를 쓴다: Cloudflare Workers "Import a repository"로 yj-yu/univ-rpg-template, 루트 `server`. 예전 uos-world와 이모트 멀티는 KAIST 방식으로 바꾸며 뺐다.
- 로컬: `npm ci --prefix server && npm start --prefix server` → `http://localhost:8788/?server=ws://localhost:8788/ws`. 검사: `node tests/multiplayer.js /tmp/out`(두 창), `npm test --prefix server`.

## 다음 할 일
1. 그래픽: 벽돌 세 동의 창 모양과 벽돌 질감, 배봉산 데크길, 하늘과 해 위치(서울 37.58N)
2. 셔틀, 수업 시간표(공개 자료만), 실제 식단 연동(학교 식단표는 CORS 때문에 서버에서 받아 와야 함)
3. 관악 RPG의 PWA, 첫 화면 용량 검사, NPC 마음(npc-mind) 옮기기
4. 역할별 두 번째 이야기(시험 기간, 축제, 졸업식)

## 생활 기능

| 파일 | 학교마다? | 내용 |
| --- | --- | --- |
| `campus-audio.js`, `campus-critters.js`, `campus-daily.js`, `campus-photo.js`, `campus-lamps.js` | 같음 | 생활 기능. 파일 없는 Web Audio 소리(🔊), 식당 카드의 학식 버프(시립대는 공용 campus-food.js 대신 전용 `food.js`: K.speedMul, 하루 한 번 XP), 고양이와 비둘기(InstancedMesh, E로 쓰다듬기), 오늘의 도전 3개(🎯, K.clock.day마다), 사진(P, 사진첩 Shift+P, 📷), 큰길 가로등(InstancedMesh 2개, 밤에 발광). ui.js가 카드를 열 때 `K.emit("card", {B, res, row})`를 내서 카드에 단추를 단다. 저장 키는 `SCHOOL.id + ".food"` 처럼 학교별. 테스트 `tests/featurestest.js`, 다른 저장소에는 `gen/add_features.py` |
| `campus-talk.js`, `campus-encounters.js` | 같음 | 걷는 사람(K.combat.pedestrians)에게 E로 말 걸기, 가끔 심부름 부탁(K.errand: 목적지 빛기둥, 남은 거리와 시간). 돌발 사건(K.encounters.spawn: 잃어버린 지갑, 버스킹, 소나기)이 몇 분마다, 자동 테스트에서는 꺼짐. 걷는 사람이 붙을 건물은 school-routes.js가 `window.CampusPeople`로 정한다(학교 파일에 있으면 그것). 테스트 `tests/talktest.js` |
| `campus-travel.js` | 같음 | 캠퍼스 여권과 여행. 허브(yj-yu/univ-rpg)의 passport.js(localStorage `univ.passport.v1`, 같은 출처라 모든 게임이 공유)를 불러 쓰고, 못 불러오면 같은 형식의 대체판. 시작 때 stamp(SCHOOL.id), 학교 XP를 Passport.xp로. 🧭 창은 허브 games.json의 캠퍼스를 가나다 순으로 보여 주고 Passport.travel로 이동(멀티 방에 있으면 ?room=&autojoin=1). ?from=으로 오면 환영과 첫 방문 30 XP. 멀티 이름과 여권 이름을 서로 채운다. SCHOOL.id는 games.json id와 같아야 한다. 테스트 `tests/traveltest.js` |
| `campus-chat.js`, `server/chat.js` | 같음 | 쉬운 온라인과 전체 채팅. 시작 2.5초 뒤 이 학교 광장 방(plaza)에 여권 이름으로 자동 접속(localStorage `univ.online`=off면 안 함, 자동 테스트에서도 안 함). 같은 서버 `/ws?chat=1`(Cloudflare ChatHub DO 하나, 로컬은 index.js)로 모든 캠퍼스 한 채널, 최근 80개 기록, 200자, 1.5초에 한 번. 탭: 전체, 우리 학교, 우리 방. T 키, 💬. 테스트 `node tests/chattest.js`, `node --test server/chat.test.js` |

- `campus-clock.js`: 게임 시계(K.clock: hour, day, night, setTime)와 아침 저녁 하늘빛. 키 `SCHOOL.id + ".worldclock.v1"`. HUD에 시각과 빠르기 단추. 오늘의 도전, 가로등이 이 시계를 읽는다.
## 상징물과 로딩 화면
- `mascot.js`: `SCHOOL.mascot`(kind, name, about, 색, cast)을 읽어 상징물을 낮은 폴리곤 도형으로 만들어 캠퍼스에 풀어 놓는다(캐릭터마다 InstancedMesh 하나). 다가가면 인사하고 처음 만날 때 경험치, 모두 만나면 보너스.
- `loading.js`: 학교 색(`SCHOOL.colors`), 이름, 상징물 3D 미리 보기, `content/facts.json` 상식과 꿀팁. API `window.KaistLoading`.
- 학교별 값은 `school.js` 끝의 `school-mascot` 블록. kind 목록은 mascot.js 머리말. 공식 마스코트가 없는 학교는 이름에 "(게임 창작)"을 붙인다.

## 휴대폰 성능과 살아 있는 사람(2026-12-03)
- `campus-perf.js`: 휴대폰이나 `?gfx=low`면 도는 차를 220m 안에서만 그린다(`K.trafficRange`, vehicles.js `displayTraffic`가 읽음). 차와 사람 수는 줄이지 않는다. 멀티플레이(campus-session.js)가 번호로 맞추므로 모든 기기에서 같아야 한다. 걷는 사람은 InstancedMesh라 그리기 호출이 거의 늘지 않는다. 노는 동안 3초마다 rAF로 fps를 재서 목표(휴대폰 30, 그 밖 45)보다 낮으면 해상도, 그림자, 차 범위 순으로 한 단계씩 내리고 넉넉하면 되돌린다. `?perf=off` 끄기, `?perf=full` 휴대폰도 처음 범위 그대로, 자동 테스트에서는 런타임 조절을 쉰다(`?perf=auto`로 강제). `K.perf.calls()`로 그리기 호출 수.
- `campus-mind.js`: 관악 RPG `npc-mind.js`를 학교 공용으로 줄여 옮긴 것. 걷는 사람(번호와 SCHOOL.id로 이름, 말투, 취미, 고민 고정)이 호감 4단계, 기분, 기억, 대화 기록을 갖는다. 날마다 학교 건물 이름으로 소문 3개(+레벨 5 이상이면 플레이어 소문). 카드 단추: 요즘 어때요, 들은 소문, 직접 말하기, ⚙️ AI 대화 설정. campus-talk.js의 `K.emit("talk", {offer, person})`에 붙는다(부탁 카드는 그대로).
- Claude 대화는 선택: 플레이어가 자기 API 키를 넣는다(localStorage `campus.claudeKey`, 같은 github.io라 다른 학교 판과 공유, 관악판 `gwanak.claudeKey`도 읽음). SDK `vendor/anthropic-sdk.js`(관악판과 같은 번들)는 키가 있을 때 처음 말할 때만 받는다. 기본 모델 claude-opus-5-5, effort low, JSON 스키마 출력, Opus는 `fallbacks:"default"`. 키가 없거나 실패하면 미리 쓴 대답. 저장소 어디에도 키를 넣지 않는다.
- 테스트 `tests/mindtest.js`.

## 캠퍼스 랜드마크
- `campus-landmarks.js` + `SCHOOL.landmarks`: 정문, 시계탑, 석탑, 조형물 등 대표 랜드마크를 실제 OSM 자리에. 자세한 것은 `docs/LANDMARKS.md`.
