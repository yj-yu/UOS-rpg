/* 배포 설정. 멀티플레이는 여러 학교가 함께 쓰는 서버 univ-world(univ-rpg-template의 server/)를 쓴다.
   방 코드 앞에 SCHOOL.id가 붙어 다른 학교와 섞이지 않는다. 다른 서버는 Actions 변수 UNIV_SERVER. */
window.SCHOOL = window.SCHOOL || { id: "uos" };
window.UNIV_SERVER = window.UNIV_SERVER || "wss://univ-world.youngjae4yu.workers.dev/ws";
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
