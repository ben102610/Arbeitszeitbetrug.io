(() => {
"use strict";
const TILE=32, COLS=28, ROWS=20, WORLD_W=COLS*TILE, WORLD_H=ROWS*TILE;
const canvas=document.getElementById("game"), ctx=canvas.getContext("2d");
ctx.imageSmoothingEnabled=false;
const $=id=>document.getElementById(id);
const ui={score:$("score"),time:$("time"),best:$("best"),taskList:$("task-list"),toast:$("toast"),
 start:$("start-screen"),over:$("gameover-screen"),pause:$("pause-screen"),progress:$("action-progress"),
 progressFill:$("progress-fill"),actionLabel:$("action-label"),actionSeconds:$("action-seconds"),
 actionBtn:$("action-btn"),joystick:$("joystick"),stick:$("stick")};
const TASKS=[
 {id:"coffee",name:"Kaffee trinken",short:"Kaffee",icon:"☕",x:22,y:4,points:50,color:"#e5b75b"},
 {id:"mandy",name:"Mit Mandy flirten",short:"Mandy",icon:"💘",x:4,y:14,points:100,color:"#d98ac4"},
 {id:"smoke",name:"Rauchen",short:"Rauchen",icon:"🚬",x:22,y:14,points:75,color:"#a6b5c8"},
 {id:"beer",name:"Bier trinken",short:"Bier",icon:"🍺",x:14,y:14,points:150,color:"#e8a94b"}
];
let map=[], obstacles=[], player, boss, score=0, elapsed=0, action=null, state="menu", last=0, bossDecision=0, toastTimer=0, counts={coffee:0,mandy:0,smoke:0,beer:0}, best=Number(localStorage.getItem("abio-best")||0);
ui.best.textContent=best;
const keys={};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=s=>{let m=Math.floor(s/60),sec=Math.floor(s%60);return String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0")};
function makeMap(){
 map=Array.from({length:ROWS},()=>Array(COLS).fill(0));
 // Außenwände
 for(let x=0;x<COLS;x++){map[0][x]=1;map[ROWS-1][x]=1}
 for(let y=0;y<ROWS;y++){map[y][0]=1;map[y][COLS-1]=1}
 // Raumtrennwände mit Türen und zentralem Verbindungsgang
 for(let y=1;y<19;y++){if(y!==4&&y!==9&&y!==14){map[y][10]=1;map[y][17]=1}}
 // Türrahmen / Querwände zwischen oberer und unterer Raumreihe; Gang bleibt bei y=9
 for(let x=1;x<27;x++){if(x!==4&&x!==14&&x!==22){map[9][x]=0}}
 // Einige Wände formen Bürobereiche und Nischen
 for(let x=2;x<=8;x++) if(x!==5) map[6][x]=1;
 for(let x=19;x<=25;x++) if(x!==22) map[6][x]=1;
 for(let x=2;x<=8;x++) if(x!==4) map[17][x]=1;
 for(let x=19;x<=25;x++) if(x!==22) map[17][x]=1;
 // kleine Möbelblöcke
 obstacles=[
  {x:3,y:2,w:2,h:1},{x:7,y:3,w:1,h:2},{x:3,y:7,w:2,h:1},
  {x:19,y:2,w:2,h:1},{x:24,y:3,w:1,h:2},
  {x:12,y:2,w:2,h:1},{x:14,y:6,w:1,h:1},
  {x:2,y:12,w:2,h:1},{x:7,y:12,w:1,h:2},
  {x:19,y:12,w:2,h:1},{x:24,y:15,w:1,h:1},
  {x:12,y:16,w:2,h:1}
 ];
}
function solidAt(px,py){
 const tx=Math.floor(px/TILE),ty=Math.floor(py/TILE);
 if(tx<0||ty<0||tx>=COLS||ty>=ROWS||map[ty][tx]===1)return true;
 for(const o of obstacles) if(px>=o.x*TILE-9&&px<=(o.x+o.w)*TILE+9&&py>=o.y*TILE-9&&py<=(o.y+o.h)*TILE+9)return true;
 return false;
}
function canSee(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
 if(d>160)return false;
 const steps=Math.ceil(d/8);
 for(let i=1;i<steps;i++){let t=i/steps;if(solidAt(a.x+dx*t,a.y+dy*t))return false}
 return true;
}
function reset(){
 makeMap();score=0;elapsed=0;action=null;counts={coffee:0,mandy:0,smoke:0,beer:0};
 player={x:4*TILE+16,y:4*TILE+16,r:10,speed:120,faceX:1,faceY:0};
 boss={x:14*TILE+16,y:4*TILE+16,r:10,speed:110,dx:0,dy:1,turnAt:0};
 bossDecision=0;state="playing";ui.start.classList.add("hidden");ui.over.classList.add("hidden");ui.pause.classList.add("hidden");
 ui.progress.classList.add("hidden");ui.score.textContent="0";ui.time.textContent="00:00";
 updateTaskUI();showToast("Pssst … der Chef ist unterwegs!");
}
function showToast(t){ui.toast.textContent=t;ui.toast.classList.add("show");toastTimer=1.8}
function updateTaskUI(){
 ui.taskList.innerHTML=TASKS.map(t=>`<span class="task-chip">${t.icon} <b>${counts[t.id]}</b></span>`).join("");
}
function nearbyTask(){
 let found=null,dist=Infinity;
 for(const t of TASKS){let d=Math.hypot(player.x-(t.x*TILE+16),player.y-(t.y*TILE+16));if(d<48&&d<dist){found=t;dist=d}}
 return found;
}
function startAction(t){
 if(state!=="playing"||action)return;
 action={task:t,remaining:5};
 ui.actionLabel.textContent=t.icon+" "+t.name;
 ui.progress.classList.remove("hidden");
 showToast(t.name+" … 5 Sekunden durchhalten!");
}
function cancelAction(){
 if(!action)return;
 action=null;ui.progress.classList.add("hidden");showToast("Aktion abgebrochen!");
}
function completeAction(){
 score+=action.task.points;counts[action.task.id]++;showToast(action.task.icon+" "+action.task.name+" abgeschlossen! +"+action.task.points);
 action=null;ui.progress.classList.add("hidden");ui.score.textContent=score;updateTaskUI();
}
function gameOver(){
 if(state!=="playing")return;
 state="over";action=null;ui.progress.classList.add("hidden");
 if(score>best){best=score;localStorage.setItem("abio-best",String(best))}
 ui.best.textContent=best;$("final-score").textContent=score;$("final-time").textContent=fmt(elapsed);
 $("final-actions").textContent=Object.values(counts).reduce((a,b)=>a+b,0);$("final-best").textContent=best;
 $("caught-line").textContent="Der Chef hat dich gesehen. Zurück an die Arbeit!";
 ui.over.classList.remove("hidden");
}
function moveEntity(ent,dx,dy){
 const nx=ent.x+dx,ny=ent.y+dy;
 if(!solidAt(nx,ent.y))ent.x=nx;
 if(!solidAt(ent.x,ny))ent.y=ny;
}
function updateBoss(dt){
 boss.turnAt-=dt;
 if(boss.turnAt<=0){
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  // häufig geradeaus, gelegentlich zufällig abbiegen
  if(Math.random()<.72){const opts=dirs.filter(d=>!(d[0]===-boss.dx&&d[1]===-boss.dy));const d=opts[Math.floor(Math.random()*opts.length)];boss.dx=d[0];boss.dy=d[1]}
  else {const d=dirs[Math.floor(Math.random()*dirs.length)];boss.dx=d[0];boss.dy=d[1]}
  boss.turnAt=.45+Math.random()*1.25;
 }
 const oldX=boss.x,oldY=boss.y;
 moveEntity(boss,boss.dx*boss.speed*dt,boss.dy*boss.speed*dt);
 if(Math.hypot(boss.x-oldX,boss.y-oldY)<.2){
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]],d=dirs[Math.floor(Math.random()*dirs.length)];boss.dx=d[0];boss.dy=d[1];boss.turnAt=.15;
 }
 if(canSee(boss,player))gameOver();
}
function update(dt){
 if(state!=="playing")return;
 elapsed+=dt;ui.time.textContent=fmt(elapsed);
 let ix=0,iy=0;
 if(keys.ArrowLeft||keys.a||keys.A)ix-=1;if(keys.ArrowRight||keys.d||keys.D)ix+=1;
 if(keys.ArrowUp||keys.w||keys.W)iy-=1;if(keys.ArrowDown||keys.s||keys.S)iy+=1;
 ix+=touchVector.x;iy+=touchVector.y;
 const len=Math.hypot(ix,iy);if(len>1){ix/=len;iy/=len}
 if(len>.08){
  if(action)cancelAction();
  player.faceX=ix;player.faceY=iy;
  moveEntity(player,ix*player.speed*dt,iy*player.speed*dt);
 }
 updateBoss(dt);
 if(action){
  action.remaining-=dt;
  const p=clamp((5-action.remaining)/5,0,1);
  ui.progressFill.style.width=(p*100)+"%";ui.actionSeconds.textContent=Math.max(0,action.remaining).toFixed(1)+"s";
  if(action.remaining<=0)completeAction();
 }
 const t=nearbyTask();
 ui.actionBtn.disabled=!t||!!action;
 ui.actionBtn.textContent=action?"LÄUFT …":(t?"AKTION":"ZU WEIT");
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)ui.toast.classList.remove("show")}
}
function drawTile(x,y){
 const px=x*TILE,py=y*TILE;
 if(map[y][x]===1){
  ctx.fillStyle="#34465a";ctx.fillRect(px,py,TILE,TILE);
  ctx.fillStyle="#455a70";ctx.fillRect(px+2,py+2,TILE-4,5);
  ctx.fillStyle="#263649";ctx.fillRect(px+2,py+8,TILE-4,TILE-10);
 }else{
  ctx.fillStyle=((x+y)%2===0)?"#b9ad91":"#b3a68a";ctx.fillRect(px,py,TILE,TILE);
  ctx.fillStyle="#a99c81";ctx.fillRect(px,py+TILE-2,TILE,2);
 }
}
function drawFurniture(){
 for(const o of obstacles){
  ctx.fillStyle="#6a4934";ctx.fillRect(o.x*TILE,o.y*TILE,o.w*TILE,o.h*TILE);
  ctx.fillStyle="#a8754d";ctx.fillRect(o.x*TILE+3,o.y*TILE+3,o.w*TILE-6,5);
  ctx.fillStyle="#493629";ctx.fillRect(o.x*TILE+4,o.y*TILE+o.h*TILE-5,o.w*TILE-8,3);
 }
}
function drawStation(t){
 const x=t.x*TILE+16,y=t.y*TILE+16;
 ctx.fillStyle="#243247";ctx.fillRect(x-13,y-13,26,26);
 ctx.fillStyle=t.color;ctx.fillRect(x-10,y-10,20,20);
 ctx.fillStyle="#1b2635";ctx.font="bold 17px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(t.icon,x,y+1);
 ctx.strokeStyle="#fff";ctx.lineWidth=1;ctx.strokeRect(x-14,y-14,28,28);
}
function drawCharacter(ent,isBoss){
 const x=ent.x,y=ent.y;
 // Schatten
 ctx.fillStyle="#1b243088";ctx.fillRect(x-10,y+8,20,5);
 // Beine
 ctx.fillStyle="#26334a";ctx.fillRect(x-7,y+3,5,8);ctx.fillRect(x+2,y+3,5,8);
 // Körper
 ctx.fillStyle=isBoss?"#a63c43":"#347db4";ctx.fillRect(x-9,y-7,18,13);
 ctx.fillStyle=isBoss?"#e6d9c5":"#e7c7a2";ctx.fillRect(x-7,y-16,14,11);
 // Haare
 ctx.fillStyle=isBoss?"#49413b":"#5b4032";ctx.fillRect(x-8,y-17,16,5);
 // Accessoire
 if(isBoss){ctx.fillStyle="#e5c34e";ctx.fillRect(x-2,y-5,4,8);ctx.fillStyle="#222";ctx.fillRect(x-5,y-12,2,2);ctx.fillRect(x+3,y-12,2,2)}
 else {ctx.fillStyle="#f1d8a5";ctx.fillRect(x-4,y-4,8,2)}
}
function draw(){
 const w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);
 if(!player){ctx.fillStyle="#24364a";ctx.fillRect(0,0,w,h);return}
 const camX=clamp(player.x-w/2,0,WORLD_W-w),camY=clamp(player.y-h/2,0,WORLD_H-h);
 ctx.save();ctx.translate(-Math.floor(camX),-Math.floor(camY));
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)drawTile(x,y);
 drawFurniture();
 for(const t of TASKS)drawStation(t);
 // Chef-Radius: subtil sichtbar, wenn in der Nähe
 const bd=Math.hypot(player.x-boss.x,player.y-boss.y);
 if(bd<240){ctx.beginPath();ctx.arc(boss.x,boss.y,160,0,Math.PI*2);ctx.fillStyle="#ef444414";ctx.fill();ctx.strokeStyle="#ef444455";ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([])}
 drawCharacter(boss,true);drawCharacter(player,false);
 // Interaktionsring
 const nt=nearbyTask();if(nt){ctx.beginPath();ctx.arc(player.x,player.y,20,0,Math.PI*2);ctx.strokeStyle="#f4c95d";ctx.lineWidth=2;ctx.stroke()}
 ctx.restore();
}
let touchVector={x:0,y:0},joyActive=false,joyCenter=null;
function setupJoystick(){
 const joy=ui.joystick,stick=ui.stick;
 function setFrom(e){
  const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy,max=34,l=Math.hypot(dx,dy);
  if(l>max){dx=dx/l*max;dy=dy/l*max}
  touchVector={x:dx/max,y:dy/max};stick.style.transform=`translate(${dx}px,${dy}px)`;
 }
 joy.addEventListener("pointerdown",e=>{joyActive=true;joy.setPointerCapture(e.pointerId);setFrom(e)});
 joy.addEventListener("pointermove",e=>{if(joyActive)setFrom(e)});
 const stop=()=>{joyActive=false;touchVector={x:0,y:0};stick.style.transform="translate(0,0)"};
 joy.addEventListener("pointerup",stop);joy.addEventListener("pointercancel",stop);
}
function loop(ts){
 const dt=Math.min((ts-last)/1000||0,0.05);last=ts;
 update(dt);draw();requestAnimationFrame(loop);
}
function pause(){if(state==="playing"){state="paused";ui.pause.classList.remove("hidden")}}
function resume(){if(state==="paused"){state="playing";ui.pause.classList.add("hidden")}}
document.addEventListener("keydown",e=>{
 keys[e.key]=true;
 if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();
 if((e.key==="e"||e.key==="E"||e.key==="Enter")&&state==="playing"){const t=nearbyTask();if(t)startAction(t)}
 if(e.key==="Escape"){if(state==="playing")pause();else if(state==="paused")resume()}
});
document.addEventListener("keyup",e=>{keys[e.key]=false});
ui.actionBtn.addEventListener("click",()=>{const t=nearbyTask();if(t)startAction(t)});
$("start-btn").addEventListener("click",reset);$("restart-btn").addEventListener("click",reset);
$("pause-btn").addEventListener("click",pause);$("resume-btn").addEventListener("click",resume);
setupJoystick();requestAnimationFrame(loop);
})();