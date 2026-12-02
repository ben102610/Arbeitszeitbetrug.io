(() => {
"use strict";
/* Arbeitszeitbetrug.io – V2: größere, handgebaute Büro-Welt */
const TILE=32, COLS=60, ROWS=40, WORLD_W=COLS*TILE, WORLD_H=ROWS*TILE;
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");ctx.imageSmoothingEnabled=false;
const $=id=>document.getElementById(id);
const ui={score:$("score"),time:$("time"),best:$("best"),taskList:$("task-list"),toast:$("toast"),
 start:$("start-screen"),over:$("gameover-screen"),pause:$("pause-screen"),progress:$("action-progress"),
 progressFill:$("progress-fill"),actionLabel:$("action-label"),actionSeconds:$("action-seconds"),actionBtn:$("action-btn"),
 joystick:$("joystick"),stick:$("stick")};
const TASKS=[
 {id:"coffee",name:"Kaffee trinken",short:"Kaffee",icon:"☕",x:9,y:29,points:50,color:"#e5b75b",hint:"KÜCHE"},
 {id:"mandy",name:"Mit Mandy flirten",short:"Mandy",icon:"💘",x:27,y:29,points:100,color:"#d98ac4",hint:"MANDY"},
 {id:"smoke",name:"Rauchen",short:"Rauchen",icon:"🚬",x:51,y:33,points:75,color:"#a6b5c8",hint:"RAUCHERBEREICH"},
 {id:"beer",name:"Bier trinken",short:"Bier",icon:"🍺",x:39,y:33,points:150,color:"#e8a94b",hint:"PAUSENRAUM"}
];
let walls=[],floorTypes=[],furniture=[],doors=[],mapLabels=[],player=null,boss=null;
let score=0,elapsed=0,action=null,state="menu",last=0,toastTimer=0,counts={coffee:0,mandy:0,smoke:0,beer:0},best=Number(localStorage.getItem("abio-best-v2")||0);
let touchVector={x:0,y:0},joyActive=false,animTime=0;
ui.best.textContent=best;
const keys={};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=s=>{let m=Math.floor(s/60),sec=Math.floor(s%60);return String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0")};
function cellKey(x,y){return y*COLS+x}
function buildWorld(){
 walls=Array.from({length:ROWS},()=>Array(COLS).fill(false));
 floorTypes=Array.from({length:ROWS},()=>Array(COLS).fill("hall"));
 furniture=[];doors=[];mapLabels=[];
 // Außenwände und Gebäudegrundriss
 for(let x=0;x<COLS;x++){walls[0][x]=true;walls[ROWS-1][x]=true}
 for(let y=0;y<ROWS;y++){walls[y][0]=true;walls[y][COLS-1]=true}
 // Zentrale Hauptflure: quer und längs
 for(let y=18;y<=21;y++)for(let x=1;x<59;x++)floorTypes[y][x]="hall";
 for(let y=1;y<39;y++)for(let x=28;x<=31;x++)floorTypes[y][x]="hall";
 // Räume: linke/mittlere/rechte obere Etage und vier untere Bereiche
 const rooms=[
  {x:1,y:1,w:18,h:16,type:"office",label:"GROSSRAUMBÜRO"},
  {x:20,y:1,w:19,h:16,type:"meeting",label:"KONFERENZ"},
  {x:41,y:1,w:18,h:16,type:"boss",label:"CHEFZIMMER"},
  {x:1,y:22,w:14,h:17,type:"storage",label:"DRUCKER & LAGER"},
  {x:16,y:22,w:14,h:17,type:"kitchen",label:"KAFFEEKÜCHE"},
  {x:32,y:22,w:14,h:17,type:"mandy",label:"MANDYS BÜRO"},
  {x:47,y:22,w:12,h:8,type:"toilet",label:"TOILETTEN"},
  {x:47,y:31,w:12,h:8,type:"lounge",label:"PAUSENRAUM"},
 ];
 for(const r of rooms){
  for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)floorTypes[y][x]=r.type;
  // Wände um jeden Raum
  for(let x=r.x;x<r.x+r.w;x++){walls[r.y][x]=true;walls[r.y+r.h-1][x]=true}
  for(let y=r.y;y<r.y+r.h;y++){walls[y][r.x]=true;walls[y][r.x+r.w-1]=true}
  mapLabels.push({x:r.x+r.w/2,y:r.y+1.15,text:r.label});
 }
 // Türen zu den Fluren (in den Raumgrenzen ausgespart)
 const doorSpecs=[
  [9,16,"v"],[29,16,"v"],[50,16,"v"],
  [8,22,"v"],[23,22,"v"],[39,22,"v"],[52,22,"v"],[52,31,"v"]
 ];
 for(const [x,y] of doorSpecs){walls[y][x]=false;doors.push({x,y})}
 // Querflur bekommt ein paar Nischen und Durchgänge, aber bleibt gut passierbar
 // Interne Raumteiler und Möbel
 addFurniture(3,4,3,1,"desk",true);addFurniture(8,4,3,1,"desk",true);addFurniture(13,4,3,1,"desk",true);
 addFurniture(3,9,3,1,"desk",true);addFurniture(8,9,3,1,"desk",true);addFurniture(13,9,3,1,"desk",true);
 addFurniture(4,13,2,1,"plant",false);addFurniture(15,13,1,1,"plant",false);
 addFurniture(22,4,4,2,"meetingtable",true);addFurniture(22,11,4,2,"meetingtable",true);
 addFurniture(33,4,2,1,"cabinet",true);addFurniture(36,4,2,1,"cabinet",true);
 addFurniture(46,4,4,2,"bossdesk",true);addFurniture(52,10,2,1,"bookshelf",true);
 addFurniture(3,25,3,2,"printer",true);addFurniture(9,26,3,2,"shelf",true);addFurniture(3,33,3,2,"boxes",true);addFurniture(10,34,2,2,"shelf",true);
 addFurniture(18,25,3,2,"counter",true);addFurniture(24,25,3,2,"fridge",true);addFurniture(18,34,2,1,"table",true);addFurniture(25,34,2,1,"plant",false);
 addFurniture(34,25,4,2,"mandydesk",true);addFurniture(40,25,2,1,"sofa",true);addFurniture(35,34,3,1,"sofa",true);
 addFurniture(49,24,2,2,"stall",true);addFurniture(54,24,2,2,"stall",true);addFurniture(50,28,2,1,"sink",true);
 addFurniture(49,33,3,2,"sofa",true);addFurniture(54,33,2,2,"vending",true);
 // Deko entlang der Flure
 addFurniture(4,19,1,1,"plant",false);addFurniture(17,19,1,1,"water",false);addFurniture(34,19,1,1,"plant",false);addFurniture(44,20,1,1,"water",false);addFurniture(56,19,1,1,"plant",false);
}
function addFurniture(x,y,w,h,type,solid){furniture.push({x,y,w,h,type,solid})}
function isSolid(px,py){
 const tx=Math.floor(px/TILE),ty=Math.floor(py/TILE);
 if(tx<0||ty<0||tx>=COLS||ty>=ROWS||walls[ty][tx])return true;
 for(const f of furniture)if(f.solid&&px>=f.x*TILE-8&&px<=(f.x+f.w)*TILE+8&&py>=f.y*TILE-8&&py<=(f.y+f.h)*TILE+8)return true;
 return false;
}
function hasLineOfSight(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>160)return false;
 const steps=Math.ceil(d/7);
 for(let i=1;i<steps;i++){const t=i/steps;if(isSolid(a.x+dx*t,a.y+dy*t))return false}
 return true;
}
function showToast(t){ui.toast.textContent=t;ui.toast.classList.add("show");toastTimer=1.8}
function updateTaskUI(){ui.taskList.innerHTML=TASKS.map(t=>`<span class="task-chip">${t.icon} <b>${counts[t.id]}</b></span>`).join("")}
function reset(){
 buildWorld();score=0;elapsed=0;action=null;counts={coffee:0,mandy:0,smoke:0,beer:0};
 player={x:7*TILE+16,y:7*TILE+16,r:9,speed:140,faceX:1,faceY:0};
 boss={x:51*TILE+16,y:8*TILE+16,r:10,speed:122,dx:-1,dy:0,turnAt:.2};
 state="playing";ui.start.classList.add("hidden");ui.over.classList.add("hidden");ui.pause.classList.add("hidden");ui.progress.classList.add("hidden");
 ui.score.textContent="0";ui.time.textContent="00:00";updateTaskUI();showToast("Willkommen im Büro. Der Chef ist irgendwo unterwegs …");
}
function nearestTask(){let found=null,dist=Infinity;for(const t of TASKS){const d=Math.hypot(player.x-(t.x*TILE+16),player.y-(t.y*TILE+16));if(d<52&&d<dist){found=t;dist=d}}return found}
function startAction(t){if(state!=="playing"||action)return;action={task:t,remaining:5};ui.actionLabel.textContent=t.icon+" "+t.name;ui.progress.classList.remove("hidden");showToast(t.name+" … jetzt nicht erwischen lassen!")}
function cancelAction(){if(!action)return;action=null;ui.progress.classList.add("hidden");showToast("Aktion abgebrochen – nichts wie weg!")}
function finishAction(){score+=action.task.points;counts[action.task.id]++;showToast(action.task.icon+" "+action.task.name+" erledigt! +"+action.task.points);action=null;ui.progress.classList.add("hidden");ui.score.textContent=score;updateTaskUI()}
function gameOver(){
 if(state!=="playing")return;state="over";action=null;ui.progress.classList.add("hidden");
 if(score>best){best=score;localStorage.setItem("abio-best-v2",String(best))}
 ui.best.textContent=best;$("final-score").textContent=score;$("final-time").textContent=fmt(elapsed);
 $("final-actions").textContent=Object.values(counts).reduce((a,b)=>a+b,0);$("final-best").textContent=best;ui.over.classList.remove("hidden");
}
function move(ent,dx,dy){
 const nx=ent.x+dx,ny=ent.y+dy;
 if(!isSolid(nx,ent.y))ent.x=nx;
 if(!isSolid(ent.x,ny))ent.y=ny;
}
function updateBoss(dt){
 boss.turnAt-=dt;
 if(boss.turnAt<=0){
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  // An Kreuzungen zufällig abbiegen; leichte Tendenz, nicht sofort umzudrehen
  let choices=dirs.filter(d=>!(d[0]===-boss.dx&&d[1]===-boss.dy));
  if(!choices.length)choices=dirs;
  const d=choices[Math.floor(Math.random()*choices.length)];boss.dx=d[0];boss.dy=d[1];boss.turnAt=.55+Math.random()*1.1;
 }
 const ox=boss.x,oy=boss.y;move(boss,boss.dx*boss.speed*dt,boss.dy*boss.speed*dt);
 if(Math.hypot(boss.x-ox,boss.y-oy)<.15){
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]],opts=dirs.filter(d=>!(d[0]===-boss.dx&&d[1]===-boss.dy));
  const d=opts[Math.floor(Math.random()*opts.length)];boss.dx=d[0];boss.dy=d[1];boss.turnAt=.12;
 }
 if(hasLineOfSight(boss,player))gameOver();
}
function update(dt){
 if(state!=="playing")return;elapsed+=dt;animTime+=dt;ui.time.textContent=fmt(elapsed);
 let ix=0,iy=0;
 if(keys.ArrowLeft||keys.a||keys.A)ix--;if(keys.ArrowRight||keys.d||keys.D)ix++;
 if(keys.ArrowUp||keys.w||keys.W)iy--;if(keys.ArrowDown||keys.s||keys.S)iy++;
 ix+=touchVector.x;iy+=touchVector.y;const len=Math.hypot(ix,iy);if(len>1){ix/=len;iy/=len}
 if(len>.08){if(action)cancelAction();player.faceX=ix;player.faceY=iy;move(player,ix*player.speed*dt,iy*player.speed*dt)}
 updateBoss(dt);
 if(action){action.remaining-=dt;const p=clamp((5-action.remaining)/5,0,1);ui.progressFill.style.width=(p*100)+"%";ui.actionSeconds.textContent=Math.max(0,action.remaining).toFixed(1)+"s";if(action.remaining<=0)finishAction()}
 const t=nearestTask();ui.actionBtn.disabled=!t||!!action;ui.actionBtn.textContent=action?"LÄUFT …":(t?"AKTION":"ZU WEIT");
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)ui.toast.classList.remove("show")}
}
function tileColor(type,x,y){
 const n=(x*17+y*31)%7;
 if(type==="hall")return n<3?"#b9ad91":"#c3b69a";
 if(type==="office")return n<3?"#9eac9a":"#a8b69f";
 if(type==="meeting")return n<3?"#9b9eae":"#a6a9b9";
 if(type==="boss")return n<3?"#856e62":"#927b6e";
 if(type==="storage")return n<3?"#9c8c76":"#a8977f";
 if(type==="kitchen")return n<3?"#b7a18a":"#c3ad94";
 if(type==="mandy")return n<3?"#b28b9b":"#bd98a7";
 if(type==="toilet")return n<3?"#8eabb0":"#9ab8bd";
 if(type==="lounge")return n<3?"#8b9b78":"#97a584";
 return "#b9ad91";
}
function drawFloor(x,y){
 const px=x*TILE,py=y*TILE,type=floorTypes[y][x];
 ctx.fillStyle=tileColor(type,x,y);ctx.fillRect(px,py,TILE,TILE);
 // kleine Pixelstruktur / Fugen
 ctx.fillStyle="#0000000b";ctx.fillRect(px,py+TILE-2,TILE,2);ctx.fillRect(px+TILE-2,py,2,TILE);
 if(type==="hall"&&((x*13+y*7)%29===0)){ctx.fillStyle="#d8cdb5";ctx.fillRect(px+5,py+5,2,2);ctx.fillRect(px+22,py+21,2,2)}
 if(type==="office"&&((x+y)%5===0)){ctx.fillStyle="#84957e";ctx.fillRect(px+3,py+3,1,1)}
}
function drawWalls(){
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(walls[y][x]){
  const px=x*TILE,py=y*TILE;
  ctx.fillStyle="#394b5a";ctx.fillRect(px,py,TILE,TILE);
  ctx.fillStyle="#526879";ctx.fillRect(px+1,py+1,TILE-2,6);
  ctx.fillStyle="#293a48";ctx.fillRect(px+2,py+8,TILE-4,TILE-10);
  ctx.fillStyle="#607786";ctx.fillRect(px+3,py+TILE-4,TILE-6,2);
 }
}
function drawDesk(f){
 const x=f.x*TILE,y=f.y*TILE,w=f.w*TILE,h=f.h*TILE;
 ctx.fillStyle="#00000030";ctx.fillRect(x+3,y+5,w,h);
 ctx.fillStyle="#75533a";ctx.fillRect(x,y,w,h);
 ctx.fillStyle="#b8875c";ctx.fillRect(x+2,y+2,w-4,h-6);
 ctx.fillStyle="#8b6040";ctx.fillRect(x+3,y+h-7,w-6,4);
 // Monitor
 ctx.fillStyle="#293847";ctx.fillRect(x+w/2-9,y+3,18,12);
 ctx.fillStyle="#6fb4bb";ctx.fillRect(x+w/2-7,y+5,14,8);
 ctx.fillStyle="#42505b";ctx.fillRect(x+w/2-2,y+15,4,3);
 ctx.fillStyle="#d9d4c4";ctx.fillRect(x+5,y+5,8,5);
}
function drawFurniture(){
 for(const f of furniture){
  const x=f.x*TILE,y=f.y*TILE,w=f.w*TILE,h=f.h*TILE;
  if(f.type==="desk"||f.type==="bossdesk"||f.type==="mandydesk"){drawDesk(f);if(f.type==="bossdesk"){ctx.fillStyle="#a63c43";ctx.fillRect(x+w/2-3,y+h-4,6,9)}}
  else if(f.type==="meetingtable"||f.type==="table"){
   ctx.fillStyle="#00000028";ctx.fillRect(x+3,y+5,w,h);ctx.fillStyle="#875c3e";ctx.fillRect(x,y,w,h);ctx.fillStyle="#bd8a5d";ctx.fillRect(x+3,y+3,w-6,h-6);
   ctx.fillStyle="#394b5a";for(let i=0;i<Math.max(2,f.w);i++){ctx.fillRect(x+5+i*30,y-5,13,6);ctx.fillRect(x+5+i*30,y+h-1,13,6)}
  }
  else if(f.type==="plant"){
   ctx.fillStyle="#78533b";ctx.fillRect(x+8,y+13,16,14);ctx.fillStyle="#a97750";ctx.fillRect(x+10,y+13,12,3);
   ctx.fillStyle="#367c55";ctx.fillRect(x+7,y+3,18,12);ctx.fillStyle="#4d9b65";ctx.fillRect(x+3,y+7,10,9);ctx.fillRect(x+18,y+5,11,10);ctx.fillStyle="#9acb75";ctx.fillRect(x+13,y+1,5,7);
  }
  else if(f.type==="cabinet"||f.type==="bookshelf"||f.type==="shelf"){
   ctx.fillStyle="#6b4936";ctx.fillRect(x,y,w,h);for(let yy=5;yy<h;yy+=12){ctx.fillStyle="#c19462";ctx.fillRect(x+2,y+yy,w-4,2);for(let xx=5;xx<w-6;xx+=13){ctx.fillStyle=["#d8bd83","#9e6d58","#6e8c91"][((xx+yy)/13|0)%3];ctx.fillRect(x+xx,y+yy-7,7,7)}}
  }
  else if(f.type==="printer"){
   ctx.fillStyle="#d9d9cf";ctx.fillRect(x+2,y+5,w-4,h-8);ctx.fillStyle="#75818a";ctx.fillRect(x+6,y+2,w-12,7);ctx.fillStyle="#4c5c67";ctx.fillRect(x+9,y+12,w-18,5);ctx.fillStyle="#fff";ctx.fillRect(x+8,y+18,w-16,5);
  }
  else if(f.type==="boxes"){
   for(let i=0;i<3;i++){ctx.fillStyle=i%2?"#a97845":"#c18a4d";ctx.fillRect(x+(i%2)*18,y+(i>1?18:0),25,22);ctx.strokeStyle="#805c37";ctx.strokeRect(x+(i%2)*18+2,y+(i>1?18:0)+2,21,18);ctx.fillStyle="#e0b56d";ctx.fillRect(x+(i%2)*18+10,y+(i>1?18:0)+2,3,18)}
  }
  else if(f.type==="counter"||f.type==="fridge"){
   ctx.fillStyle=f.type==="fridge"?"#d8e1df":"#79553d";ctx.fillRect(x,y,w,h);ctx.fillStyle=f.type==="fridge"?"#eef3ef":"#b98a5e";ctx.fillRect(x+3,y+3,w-6,h-6);
   if(f.type==="fridge"){ctx.fillStyle="#81959a";ctx.fillRect(x+w-8,y+9,3,h-18);ctx.fillStyle="#8cc7d0";ctx.fillRect(x+8,y+9,w-20,8)}
   else {ctx.fillStyle="#49382d";ctx.fillRect(x+8,y+8,w-16,6);ctx.fillStyle="#d9c49b";ctx.fillRect(x+12,y+4,10,4)}
  }
  else if(f.type==="sofa"){
   ctx.fillStyle="#00000028";ctx.fillRect(x+3,y+5,w,h);ctx.fillStyle="#465d78";ctx.fillRect(x,y,w,h);ctx.fillStyle="#7890aa";ctx.fillRect(x+3,y+3,w-6,h-8);ctx.fillStyle="#34485e";ctx.fillRect(x+3,y+h-7,w-6,5);ctx.fillStyle="#a8b6c4";ctx.fillRect(x+7,y+5,12,8);
  }
  else if(f.type==="stall"){
   ctx.fillStyle="#d4d7d0";ctx.fillRect(x,y,w,h);ctx.strokeStyle="#71838b";ctx.strokeRect(x+2,y+2,w-4,h-4);ctx.fillStyle="#aebbb8";ctx.fillRect(x+w/2-4,y+h/2-4,8,8);
  }
  else if(f.type==="sink"){
   ctx.fillStyle="#e4e9e5";ctx.fillRect(x,y,w,h);ctx.fillStyle="#89a9ad";ctx.fillRect(x+5,y+5,w-10,h-10);ctx.fillStyle="#526e76";ctx.fillRect(x+w/2-2,y+2,4,7);
  }
  else if(f.type==="vending"){
   ctx.fillStyle="#405c70";ctx.fillRect(x,y,w,h);ctx.fillStyle="#82b5b4";ctx.fillRect(x+4,y+4,w-8,h-8);for(let i=0;i<4;i++){ctx.fillStyle=["#d85c55","#e8c45b","#78a96b","#b07db2"][i];ctx.fillRect(x+7+(i%2)*17,y+8+Math.floor(i/2)*18,11,13)}ctx.fillStyle="#d6e0d9";ctx.fillRect(x+w-9,y+9,4,h-18);
  }
  else if(f.type==="water"){
   ctx.fillStyle="#718a98";ctx.fillRect(x+9,y+7,14,20);ctx.fillStyle="#a5d4d8";ctx.fillRect(x+11,y+2,10,8);ctx.fillStyle="#d9e7e3";ctx.fillRect(x+12,y+13,8,7);
  }
 }
}
function drawDoors(){
 for(const d of doors){const x=d.x*TILE,y=d.y*TILE;ctx.fillStyle="#67472f";ctx.fillRect(x+3,y+3,26,26);ctx.fillStyle="#c08b5b";ctx.fillRect(x+5,y+5,22,22);ctx.fillStyle="#f1d17a";ctx.fillRect(x+21,y+15,3,3)}
}
function drawLabels(){
 ctx.textAlign="center";ctx.textBaseline="top";ctx.font="bold 8px monospace";
 for(const l of mapLabels){ctx.fillStyle="#17242a88";ctx.fillText(l.text,l.x*TILE+16,l.y*TILE+4)}
}
function drawStation(t){
 const x=t.x*TILE+16,y=t.y*TILE+16,pulse=1+Math.sin(animTime*4)*.08;
 ctx.save();ctx.translate(x,y);ctx.scale(pulse,pulse);
 ctx.fillStyle="#1d2938";ctx.fillRect(-15,-15,30,30);ctx.fillStyle=t.color;ctx.fillRect(-12,-12,24,24);
 ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.strokeRect(-15,-15,30,30);
 ctx.font="18px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(t.icon,0,1);
 ctx.restore();
 ctx.font="bold 8px monospace";ctx.textAlign="center";ctx.fillStyle="#1b2634";ctx.fillText(t.hint,x,y+24);
}
function drawPerson(ent,bossPerson){
 const x=Math.round(ent.x),y=Math.round(ent.y),bob=Math.sin(animTime*11+(bossPerson?2:0))*(Math.hypot(ent.dx||0,ent.dy||0)>.01?1:0);
 ctx.fillStyle="#17202a55";ctx.fillRect(x-11,y+9,22,6);
 // Schuhe und Beine
 ctx.fillStyle="#283341";ctx.fillRect(x-7,y+3+bob,5,9);ctx.fillRect(x+2,y+3-bob,5,9);
 ctx.fillStyle="#566474";ctx.fillRect(x-8,y+10+bob,7,3);ctx.fillRect(x+1,y+10-bob,7,3);
 // Körper und Arme
 ctx.fillStyle=bossPerson?"#9c3d43":"#347db4";ctx.fillRect(x-10,y-8,20,14);
 ctx.fillStyle=bossPerson?"#c75a59":"#5da0ca";ctx.fillRect(x-9,y-7,18,4);
 ctx.fillStyle="#e6c6a2";ctx.fillRect(x-13,y-6,4,9);ctx.fillRect(x+9,y-6,4,9);
 // Kopf
 ctx.fillStyle="#e8c7a4";ctx.fillRect(x-7,y-17,14,12);
 ctx.fillStyle=bossPerson?"#4a403a":"#674832";ctx.fillRect(x-8,y-19,16,6);ctx.fillRect(x-7,y-14,3,3);
 // Gesicht
 ctx.fillStyle="#29303a";ctx.fillRect(x-4,y-12,2,2);ctx.fillRect(x+3,y-12,2,2);
 if(bossPerson){ctx.fillStyle="#e8c64f";ctx.fillRect(x-2,y-6,4,8);ctx.fillStyle="#f0e5d0";ctx.fillRect(x-4,y-17,8,2)}
 else{ctx.fillStyle="#f2d5a5";ctx.fillRect(x-3,y-5,6,2)}
}
function draw(){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 if(!player){ctx.fillStyle="#25394b";ctx.fillRect(0,0,canvas.width,canvas.height);return}
 const camX=clamp(player.x-canvas.width/2,0,WORLD_W-canvas.width),camY=clamp(player.y-canvas.height/2,0,WORLD_H-canvas.height);
 ctx.save();ctx.translate(-Math.floor(camX),-Math.floor(camY));
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)drawFloor(x,y);
 drawWalls();drawFurniture();drawDoors();drawLabels();for(const t of TASKS)drawStation(t);
 const dist=Math.hypot(player.x-boss.x,player.y-boss.y);
 if(dist<260){ctx.beginPath();ctx.arc(boss.x,boss.y,160,0,Math.PI*2);ctx.fillStyle="#ed4c5518";ctx.fill();ctx.strokeStyle="#ed4c5550";ctx.setLineDash([6,5]);ctx.stroke();ctx.setLineDash([])}
 drawPerson(boss,true);drawPerson(player,false);
 const t=nearestTask();if(t){ctx.beginPath();ctx.arc(player.x,player.y,23,0,Math.PI*2);ctx.strokeStyle="#f4c95d";ctx.lineWidth=2;ctx.stroke()}
 ctx.restore();
}
function setupJoystick(){
 const joy=ui.joystick,stick=ui.stick;
 function setFrom(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy,max=34,l=Math.hypot(dx,dy);if(l>max){dx=dx/l*max;dy=dy/l*max}touchVector={x:dx/max,y:dy/max};stick.style.transform=`translate(${dx}px,${dy}px)`}
 joy.addEventListener("pointerdown",e=>{joyActive=true;joy.setPointerCapture(e.pointerId);setFrom(e)});
 joy.addEventListener("pointermove",e=>{if(joyActive)setFrom(e)});
 const stop=()=>{joyActive=false;touchVector={x:0,y:0};stick.style.transform="translate(0,0)"};
 joy.addEventListener("pointerup",stop);joy.addEventListener("pointercancel",stop);
}
function pause(){if(state==="playing"){state="paused";ui.pause.classList.remove("hidden")}}
function resume(){if(state==="paused"){state="playing";ui.pause.classList.add("hidden")}}
document.addEventListener("keydown",e=>{keys[e.key]=true;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();if((e.key==="e"||e.key==="E"||e.key==="Enter")&&state==="playing"){const t=nearestTask();if(t)startAction(t)}if(e.key==="Escape"){if(state==="playing")pause();else if(state==="paused")resume()}});
document.addEventListener("keyup",e=>{keys[e.key]=false});
ui.actionBtn.addEventListener("click",()=>{const t=nearestTask();if(t)startAction(t)});
$("start-btn").addEventListener("click",reset);$("restart-btn").addEventListener("click",reset);
$("pause-btn").addEventListener("click",pause);$("resume-btn").addEventListener("click",resume);
setupJoystick();
function resizeCanvas(){
 const rect=canvas.getBoundingClientRect();
 const width=Math.max(320,Math.floor(rect.width));
 const height=Math.max(240,Math.floor(rect.height));
 if(canvas.width!==width||canvas.height!==height){
  canvas.width=width;canvas.height=height;ctx.imageSmoothingEnabled=false;
 }
}
window.addEventListener("resize",resizeCanvas,{passive:true});
window.addEventListener("orientationchange",()=>setTimeout(resizeCanvas,120),{passive:true});
if(window.ResizeObserver){new ResizeObserver(resizeCanvas).observe(document.getElementById("game-wrap"))}
resizeCanvas();
function loop(ts){const dt=Math.min((ts-last)/1000||0,.05);last=ts;if(state==="playing")update(dt);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
})();