# HANDOFF: 시립대 RPG

서울시립대학교 전농동 캠퍼스 3D 오픈월드 RPG. 관악 RPG(yj-yu/gwanak-rpg, 서울대)와 KAIST RPG(yj-yu/kaist-rpg)와 같은 방법(OSM + 고도 타일 → campus.json → three.js)으로 2026-12-03에 시작했다. KAIST RPG 첫 뼈대(c8c2748)를 가져와 학교만 바꿨다. 지금은 뼈대와 초기 콘텐츠 단계.

## 지금 상태
- 공개 주소: https://yj-yu.github.io/uos-rpg/ (main push → `.github/workflows/pages.yml` 배포)
- three.js r160 UMD(`three.min.js`), 빌드 도구 없음, 모듈은 `<script>`로 붙는 순수 JS. 전역 이름은 KAIST 판과 같은 `window.KRPG`(그래픽 고리 호환).
- 들어 있는 것: 지형(고도 161x161, 배봉산 포함), 바닥 그림(OSM 면, 길), 건물 1321채(캠퍼스 안 37), 1937년 등록문화재 세 동(경농관, 박물관, 자작마루)은 빨간 벽돌색, 나무, 걷기/달리기/충돌, 3인칭 카메라, 휴대폰 막대, 건물 카드(E), 경험치와 레벨, 칭호, 탐험 퀘스트 10개, 알쓸신잡 11개, 역할 4개와 역할별 이야기 길, 명소 5곳(정문, 하늘못, 대운동장, 후문, 배봉산 정상과 보루 터), 미니맵 목적지 별, 영어판(`?lang=en`), 품질 단계(`?gfx=low|mid|high`).
- 시작 위치: 정문 안쪽 100주년기념관 앞.

## 파일
| 파일 | 내용 |
| --- | --- |
| `index.html` | 껍데기. 스크립트 순서: three, config, i18n, world, player, rpg, ui, roles, main |
| `world.js` | `KRPG.buildWorld(D)`: 렌더러, 지형, 바닥 캔버스, 건물(벽 메시 1 + 지붕 메시 1), 나무, 빛, 건물 찾기 격자 |
| `player.js` | 캐릭터, 입력, 충돌, 카메라, 위치 저장 `uos.pos`, 이벤트 버스 `KRPG.on/emit` |
| `rpg.js` | XP, 레벨, 칭호, 퀘스트(건물 이름으로 묶음), 방문 처리. 저장 `uos.rpg.v1` |
| `ui.js` | HUD, 퀘스트 칸, 미니맵, 알림, 건물 카드, 도움말 |
| `roles.js` | 역할 고르기(⇄), 역할별 이야기 길(건물은 E로, 명소는 다가가면 도착), 명소 발견(+15 XP), 미니맵 목적지 별. 저장 `uos.role.v1` |
| `content/roles.json` | 역할과 명소 자료(ko + en). 명소 좌표는 campus.json에서 이름으로 찾고(하늘못, 트랙), 배봉산 정상은 고도 격자 최고점 |
| `content/facts.json` | 학교 이야기(출처 있는 사실)와 건물 종류별 장면 |
| `campus.json` | 지도 자료(tools/build_campus.py 생성물, 손으로 고치지 않음) |
| `tools/site.json` | 학교 설정: 원점(127.0588E, 37.5838N), 범위, 캠퍼스 경계 OSM way 1012785889, 건물 종류 정규식 `kinds`, 이름별 손질 `overrides`(층, 높이, 색, 영어 이름) |
| `tools/fetch_osm.py`, `tools/build_campus.py` | OSM과 고도 타일 받기, campus.json 만들기 |
| `tests/run.js`, `tests/boot.js` | Playwright 스모크(데스크톱, 휴대폰 영어판) |

## 지도 메모
- OSM에 시립대 건물 번호가 없어서 `d`는 비어 있다. 퀘스트와 저장은 이름 또는 `osm` id를 쓴다.
- OSM에 층수가 거의 없어 대부분 기본값 4층. 확실한 것만 `overrides`에 넣었다(문화재 세 동은 단층). 실제 층수를 확인하면 `site.json`에 더하고 `python3 tools/build_campus.py`.
- 이름 없는 캠퍼스 건물이 몇 채 있다(OSM에서 이름 붙이기 전).

## 다음 할 일
1. 그래픽: 경농관, 자작마루 전용 모델(빨간 벽돌, 목조 트러스 지붕), 정문, 하늘못 물, 배봉산 데크길, 하늘과 해 위치(서울 37.58N)
2. 식당 메뉴, 셔틀, 수업 시간표(공개 자료만)
3. 관악 RPG의 NPC, 멀티플레이(server/, net.js), PWA, 첫 화면 용량 검사 옮기기
4. 역할별 두 번째 이야기(시험 기간, 축제, 졸업식)
