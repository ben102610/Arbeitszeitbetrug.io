const pool=[
 {id:"coffee",text:"Drei Kaffees trinken",target:3,reward:85,kind:"coffee"},
 {id:"chat",text:"Zwei Kollegen ansprechen",target:2,reward:100,kind:"chat"},
 {id:"break",text:"Mindestens eine Pause machen",target:1,reward:75,kind:"break"},
 {id:"work",text:"40 % Arbeitsleistung erreichen",target:40,reward:120,kind:"work"},
 {id:"phone",text:"Zwei Stunden produktiv am Handy sein",target:2,reward:90,kind:"phone"},
 {id:"low",text:"Verdacht unter 35 % halten",target:35,reward:130,kind:"low"}
];
export function createMissions(day){const a=pool[(day-1)%pool.length],b=pool[(day+2)%pool.length];return [structuredClone(a),structuredClone(b)];}
export function updateMissions(missions,kind,amount=1,state={}){for(const m of missions){if(m.kind===kind)m.progress=Math.min(m.target,(m.progress||0)+amount);if(m.kind==="work")m.progress=Math.min(40,state.work||0);if(m.kind==="low")m.progress=(state.suspicion||0)<=35?35:0;}}
export function missionDone(m){return (m.progress||0)>=m.target;}
