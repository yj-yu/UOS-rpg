/* school.js: 이 저장소의 학교 설정. 엔진 파일은 *-rpg 저장소가 같고(univ-rpg-template) 학교마다 다른 것은 이 파일, content/*.json, tools/site.json, campus.json, campus-traffic.js 뿐이다.
   시립대 판의 학교 전용 모듈: food.js(학식), npc.js, landmarks.js. 저장 키는 예전과 같은 "uos.*". */
window.SCHOOL = {
 "id": "uos",
 "short": [
  "시립대",
  "UOS"
 ],
 "full": [
  "서울시립대학교",
  "University of Seoul"
 ],
 "campus": [
  "전농동 캠퍼스",
  "Jeonnong-dong campus"
 ],
 "start": [
  -318,
  37
 ],
 "yaw": 1.5708,
 "titles": [
  [
   1,
   "새내기",
   "Freshman"
  ],
  [
   3,
   "전농동 산책러",
   "Jeonnong-dong Stroller"
  ],
  [
   5,
   "캠퍼스 지도 장인",
   "Campus Cartographer"
  ],
  [
   8,
   "빨간 벽돌 탐정",
   "Red Brick Detective"
  ],
  [
   12,
   "중도 단골",
   "Library Regular"
  ],
  [
   16,
   "배봉산 산책 동호인",
   "Baebongsan Walker"
  ],
  [
   20,
   "졸업 프로젝트 생존자",
   "Capstone Survivor"
  ],
  [
   25,
   "자작마루의 친구",
   "Friend of Jajak Maru"
  ],
  [
   30,
   "시립대 전설",
   "UOS Legend"
  ]
 ],
 "quests": [
  {
   "id": "brick",
   "t": [
    "1937년 빨간 벽돌 건물 세 곳(경농관, 박물관, 자작마루)",
    "Three red brick buildings from 1937 (Gyeongnong Hall, Museum, Jajak Maru)"
   ],
   "rx": "경농관|박물관|자작마루",
   "goal": 3,
   "xp": 120
  },
  {
   "id": "lib",
   "t": [
    "중앙도서관 찾아가기",
    "Visit the Central Library"
   ],
   "kind": "library",
   "goal": 1,
   "xp": 50
  },
  {
   "id": "union",
   "t": [
    "학생회관과 대강당 들러 보기",
    "Drop by the Student Union and Main Auditorium"
   ],
   "rx": "학생회관|대강당",
   "goal": 2,
   "xp": 60
  },
  {
   "id": "eng",
   "t": [
    "공대 라인 네 곳(건설공학관, 제2공학관, 정보기술관, 과학기술관)",
    "Engineering row: four buildings"
   ],
   "rx": "건설공학관|제2공학관|정보기술관|과학기술관|창공관",
   "goal": 4,
   "xp": 100
  },
  {
   "id": "hum",
   "t": [
    "인문사회 쪽 네 곳(인문학관, 법학관, 미래관, 배봉관)",
    "Humanities and social science side: four buildings"
   ],
   "rx": "인문학관|법학관|미래관|배봉관|전농관",
   "goal": 4,
   "xp": 100
  },
  {
   "id": "art",
   "t": [
    "음악관, 조형관, 미디어관 둘러보기",
    "Tour the Music, Design and Media halls"
   ],
   "rx": "음악관|조형관|미디어관",
   "goal": 3,
   "xp": 90
  },
  {
   "id": "dorm",
   "t": [
    "생활관과 국제학사 둘러보기",
    "Tour the dorm and International House"
   ],
   "kind": "dorm",
   "goal": 3,
   "xp": 80
  },
  {
   "id": "labs",
   "t": [
    "연구동 3곳 들여다보기(자동화온실, 건축구조실험동, 스마트연구동)",
    "Peek into 3 research buildings"
   ],
   "kind": "lab",
   "goal": 3,
   "xp": 90
  },
  {
   "id": "clubs",
   "t": [
    "동아리방과 체육 시설 3곳",
    "3 club rooms and sports spots"
   ],
   "kind": "club",
   "goal": 3,
   "xp": 75
  },
  {
   "id": "office",
   "t": [
    "본부와 행정 건물 2곳",
    "2 admin buildings"
   ],
   "kind": "admin",
   "goal": 2,
   "xp": 60
  }
 ],
 "allGoals": [
  30
 ],
 "testBuilding": "중앙도서관"
};

/* school-mascot: 학교 색과 상징물(mascot.js, loading.js가 읽는다). 출처는 mascot.source */
Object.assign(window.SCHOOL, {
 "colors": {
  "main": "#0060a9",
  "accent": "#8fd3ff"
 },
 "mascot": {
  "kind": "eagle",
  "body": "#7a5232",
  "headC": "#9a6a40",
  "tailC": "#7a5232",
  "belly": "#c9a477",
  "name": [
   "이루매",
   "Irumae"
  ],
  "about": [
   "시립대 마스코트 이루매는 학교 상징인 장산곶매의 어린 매로, 갈색 깃털이 특징이에요.",
   "Irumae, UOS's mascot, is a young Jangsan-got hawk, the school's symbol bird, with brown feathers."
  ],
  "source": "https://uos.ac.kr/eng/web/contents/UOS_About_04_02_09",
  "emoji": "🦅"
 },
 "short": [
  "시립대",
  "UOS"
 ],
 "full": [
  "서울시립대학교",
  "University of Seoul"
 ],
 "campus": [
  "전농동 캠퍼스",
  "Jeonnong-dong campus"
 ]
});

/* school-landmarks: 대표 랜드마크(campus-landmarks.js가 읽는다). 자리는 OSM 노드와 길, 모양은 공개 자료 설명을 보고 단순화한 것 */
window.SCHOOL.landmarks = [
 {"id": "mascot", "kind": "animal", "at": [-110, -80]}
];

/* 교내 셔틀(공용 school-routes.js): campus-traffic.js 의 east 고리, 정류장 [id, 한국어, English, 건물 이름, 건물이 없을 때 [x, z], 길에서 물러설 거리] */
window.SCHOOL.shuttle = { loop: "east", stops: [
    ["gate", "정문", "Main Gate", null, [-300, 45], 3.5],
    ["hq", "대학본부", "University Center", "대학본부", null, 3.5],
    ["lib", "중앙도서관", "Central Library", "중앙도서관", null, 3.5],
    ["union", "학생회관", "Student Union", "학생회관", null, 3.5],
    ["it", "정보기술관", "IT Building", "정보기술관", null, 3.5],
    ["law", "법학관", "Law School", "법학관", null, 3.5],
    ["museum", "박물관", "Museum", "서울시립대학교박물관", null, 3.5]
  ] };
// school-facades: 건물 외벽 종류(campus-facades.js가 읽는다). 근거: 서울시 미디어허브 사진 기사에 콘크리트 건물 사이로 붉은 벽돌의 경농관, 자작마루, 박물관이 있고 100주년 기념관은 붉은 벽돌과 회색 벽돌로 지었다고 나옴
window.SCHOOL.facades = { mix: { ribbon: .5, brick: .3, stone: .1, glass: .1 }, names: [["경농관|자작마루|박물관|100주년", "brick"], ["생활관|국제학사", "dorm"], ["자동화온실", "glass"]], tint: { brick: "#ffffff" } };
