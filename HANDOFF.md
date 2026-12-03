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
| `index.html` | 껍데기. 스크립트 순서: three, config, i18n, world, uos-gta, uos-traffic, player, combat, fleet-specs, fleet-roadster, fleet-details, fleet-police-model, fleet-models, fleet-adapter, campus-olev-model, vehicles, wanted, shuttle-job, rpg, ui, roles, landmarks, food, npc, net, main |
| `uos-gta.js` | KAIST에서 온 모듈이 기대하는 고리를 시립대 지도로 채움: `K.walkHeightAt`, `K.roadAt`(20m 격자), 물 관련 빈 값, `K.createShuttleRoute`(교내 순환로 위 정류장 6곳) |
| `uos-traffic.js` | `window.CampusTraffic`(차 순환로 east/west/north/research/clinic/southwest/forecourt, 교차점, 택시 승강장, 세워 둔 차)와 `window.CampusPeople`(보행자 모이는 건물). 순환로는 `python3 tools/traffic_loops.py`로 campus.json 도로 그래프에서 찾은 것(교차점은 한 도로 위의 공유 꼭짓점이어야 함) |
| `player.js`, `combat.js`, `vehicles.js`, `wanted.js`, `shuttle-job.js`, `fleet-*.js`, `campus-olev-model.js`, `ui.js`, `ui.css` | KAIST RPG에서 복사. 바꾼 곳은 시작 위치, 저장 키(`uos.*`), 셔틀 이름과 정류장, `window.CampusTraffic`/`CampusPeople` 읽기뿐. KAIST 쪽이 고쳐지면 같은 파일을 다시 복사하고 이 차이만 다시 넣는다 |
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
| `net.js` | 함께 걷기. 👥 단추, 이름(12자), 이모트만(채팅 없음), 가까운 10~24명만 그림. 서버 주소 `config.js`의 `UOS_SERVER` 또는 `?server=`, `?server=off`로 끔 |
| `server/` | 멀티플레이 서버. `room.js`(채널 30명, AOI 220m, 200ms 묶음, 위치 초당 5번 제한), `worker.js`(Cloudflare Durable Object, 휴면), `node.js`(로컬, 게임 파일도 제공), `room.test.js` |
| `content/facts.json` | 학교 이야기(출처 있는 사실)와 건물 종류별 장면 |
| `campus.json` | 지도 자료(tools/build_campus.py 생성물, 손으로 고치지 않음) |
| `tools/site.json` | 학교 설정: 원점(127.0588E, 37.5838N), 범위, 캠퍼스 경계 OSM way 1012785889, 건물 종류 정규식 `kinds`, 이름별 손질 `overrides`(층, 높이, 색, 영어 이름) |
| `tools/fetch_osm.py`, `tools/build_campus.py` | OSM과 고도 타일 받기, campus.json 만들기 |
| `tests/run.js`, `tests/boot.js` | Playwright 스모크(데스크톱, 휴대폰 영어판) |
| `tests/gta.js` | 차종 넷, 차 뺏기, 운전해서 움직이는지 |

## 지도 메모
- OSM에 시립대 건물 번호가 없어서 `d`는 비어 있다. 퀘스트와 저장은 이름 또는 `osm` id를 쓴다.
- OSM에 층수가 거의 없어 대부분 기본값 4층. 확인한 것만 `overrides`에 넣었다: 문화재 세 동은 단층, 시대융합관 지상 5층(SPACE 2024), 미래관 8, 21세기관 6, 100주년기념관 8, 자연과학관 5, 과학기술관 5, 건설공학관 8은 학교 강의실 사용 안내의 학과 사무실 층으로 본 최소값. 실제 층수를 확인하면 `site.json`에 더하고 `python3 tools/build_campus.py`.
- 이름 없는 캠퍼스 건물이 몇 채 있다(OSM에서 이름 붙이기 전).

## 멀티플레이 배포
- 서버는 Cloudflare Workers의 "Import a repository"로 이 저장소를 고르고 루트 디렉터리를 `server`로 하면 `wrangler.toml`대로 `uos-world` 워커가 생긴다. `config.js`에는 관악과 같은 계정 하위 도메인을 가정한 `wss://uos-world.youngjae4yu.workers.dev/ws`를 넣어 두었다. 주소가 다르면 저장소 Actions 변수 `UOS_SERVER`를 넣고 Pages를 다시 배포한다.
- 로컬: `npm ci --prefix server && npm start --prefix server` → `http://localhost:8788/?server=ws://localhost:8788/ws`. 검사: `node tests/multiplayer.js /tmp/out`(두 창), `npm test --prefix server`.

## 다음 할 일
1. 그래픽: 벽돌 세 동의 창 모양과 벽돌 질감, 배봉산 데크길, 하늘과 해 위치(서울 37.58N)
2. 셔틀, 수업 시간표(공개 자료만), 실제 식단 연동(학교 식단표는 CORS 때문에 서버에서 받아 와야 함)
3. 관악 RPG의 PWA, 첫 화면 용량 검사, NPC 마음(npc-mind) 옮기기
4. 역할별 두 번째 이야기(시험 기간, 축제, 졸업식)
