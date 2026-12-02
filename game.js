import {Player} from "./player.js";
import {World} from "./world.js";
import {Boss} from "./boss.js";
import {Coworkers} from "./coworkers.js";
import {ACTIONS} from "./interactions.js";
import {createMissions,updateMissions,missionDone} from "./missions.js";
import {randomEvent} from "./events.js";

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const weekdays=["MONTAG","DIENSTAG","MITTWOCH","DONNERSTAG","FREITAG"];
export class Game{
 constructor(canvas,save,audio,ui){this.canvas=canvas;this.ctx=canvas.getContext("2d");this.save=save;this.audio=audio;this.ui=ui;this.world=new World();this.player=new Player(650,700,save.look);this.boss=new Boss();this.coworkers=new Coworkers();this.camera={x:0,y:0};this.keys={};this.axis={x:0,y:0};this.running=false;this.last=0;this.time=9*60;this.work=0;this.suspicion=12;this.motivation=68;this.phoneHours=0;this.coffee=0;this.breaks=0;this.chats=0;this.missions=[];this.dayStartSuspicion=12;this.dayMoney=0;this.near=null;this.currentDialog=null;this.toastTimer=0;this.eventClock=0;this.bossTalkCooldown=0;this.actionLock=false;this.resize();window.addEventListener("resize",()=>this.resize());}
 resize(){const dpr=Math.min(devicePixelRatio||1,2),w=this.canvas.clientWidth,h=this.canvas.clientHeight;this.canvas.width=Math.floor(w*dpr);this.canvas.height=Math.floor(h*dpr);this.ctx.setTransform(dpr,0,0,dpr,0,0);this.vw=w;this.vh=h;}
 start(){this.time=540;this.work=0;this.suspicion=12;this.motivation=68;this.phoneHours=0;this.coffee=0;this.breaks=0;this.chats=0;this.dayMoney=0;this.dayStartSuspicion=12;this.player.x=650;this.player.y=700;this.player.state="idle";this.boss=new Boss();this.missions=createMissions(this.save.day);this.missions.forEach(m=>m.progress=0);this.running=true;this.last=performance.now();this.audio.start();this.ui.showGame();this.updateHud();requestAnimationFrame(t=>this.loop(t));}
 loop(t){if(!this.running)return;const dt=Math.min(.04,(t-this.last)/1000||0);this.last=t;this.update(dt);this.render();requestAnimationFrame(n=>this.loop(n));}
 iso(x,y){return {x:(x-y)*.72+1100,y:(x+y)*.36};}
 update(dt){if(this.currentDialog)return;this.player.update(dt,this.axis,this.world);this.coworkers.update(dt,this.world,this.player);this.boss.update(dt,this.player,this.world,this.suspicion);const projected=this.iso(this.player.x,this.player.y);this.camera.x=projected.x-this.vw/2;this.camera.y=projected.y-this.vh/2;
 this.near=this.world.nearest(this.player.x,this.player.y,100);const person=this.coworkers.nearest(this.player.x,this.player.y,90);if(person&&(!this.near||Math.hypot(person.x-this.player.x,person.y-this.player.y)<Math.hypot(this.near.x-this.player.x,this.near.y-this.player.y)))this.near={...person,type:"person",action:"chat",label:person.name};
 this.eventClock+=dt;if(this.eventClock>34){this.eventClock=0;if(Math.random()<.42)this.triggerEvent();}
 this.bossTalkCooldown=Math.max(0,this.bossTalkCooldown-dt);
 const d=Math.hypot(this.player.x-this.boss.x,this.player.y-this.boss.y);if(d<42&&this.suspicion>38&&this.bossTalkCooldown<=0){this.suspicion=clamp(this.suspicion+8,0,100);this.bossTalkCooldown=8;this.say("DER CHEF","Ist das hier ein Arbeitsplatz oder eine private Außenstelle?");this.audio.alert();}
 if(this.toastTimer>0)this.toastTimer-=dt;
 }
 render(){const c=this.ctx;c.clearRect(0,0,this.vw,this.vh);c.save();c.translate(-this.camera.x,-this.camera.y);const iso=(x,y)=>this.iso(x,y);this.world.draw(c,iso);this.coworkers.draw(c,iso);this.boss.draw(c,iso);this.player.draw(c,iso);
 // interaction marker
 if(this.near){c.strokeStyle="#f6c85f";c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();const marker=iso(this.near.x,this.near.y);c.arc(marker.x,marker.y-18,25+Math.sin(performance.now()/180)*2,0,Math.PI*2);c.stroke();c.setLineDash([]);}
 c.restore();}
 move(x,y){this.axis={x,y};}
 interact(){if(!this.running||this.currentDialog||this.actionLock)return;this.audio.start();if(!this.near){this.toast("Hier gibt es gerade nichts zu tun.");return;}if(this.near.type==="person"){this.talk(this.near);return;}const key=this.near.action||"idle";if(key==="coffee"||key==="work"||key==="printer"||key==="toilet"||key==="meeting"||key==="boss"){this.perform(key);return;}this.perform("idle");}
 perform(key){const a=ACTIONS[key]||ACTIONS.idle;this.actionLock=true;this.player.state=key==="work"?"work":key==="break"?"sit":key==="phone"?"phone":"interact";this.time+=a.time;this.work=clamp(this.work+(a.work||0),0,100);this.motivation=clamp(this.motivation+(a.motivation||0),0,100);this.suspicion=clamp(this.suspicion+(a.suspicion||0),0,100);if(key==="phone")this.phoneHours+=a.time/60;if(key==="coffee")this.coffee++;if(key==="break")this.breaks++;updateMissions(this.missions,a.mission,1,{work:this.work,suspicion:this.suspicion});this.toast(a.text);this.audio.click();if(key==="coffee")this.audio.coffee();if(key==="work")this.audio.work();this.actionLock=false;this.afterAction();}
 afterAction(){if(Math.random()<.22)this.triggerEvent();this.updateHud();if(this.time>=1020)this.endDay();else if(this.suspicion>=100){this.say("DER CHEF","Wir müssen über deine… nennen wir es: Anwesenheit sprechen. Der Tag ist für dich beendet.");this.suspicion=85;setTimeout(()=>this.endDay(true),1800);}}
 talk(person){this.chats++;const line=person.lines[Math.floor(Math.random()*person.lines.length)];this.say(person.name.toUpperCase()+" · "+person.role,line);this.suspicion=clamp(this.suspicion+(person.name==="Sabine"?5:person.name==="Jens"?-3:0),0,100);this.motivation=clamp(this.motivation+(person.name==="Jens"?7:person.name==="Frank"?-3:2),0,100);updateMissions(this.missions,"chat",1,{work:this.work,suspicion:this.suspicion});this.updateHud();}
 say(name,text){this.currentDialog={name,text};this.ui.dialog(name,text);}
 closeDialog(){this.currentDialog=null;this.ui.hideDialog();this.player.state="idle";}
 triggerEvent(){const e=randomEvent();this.suspicion=clamp(this.suspicion+(e.suspicion||0),0,100);this.work=clamp(this.work+(e.work||0),0,100);this.motivation=clamp(this.motivation+(e.motivation||0),0,100);this.time+=e.time||0;this.toast("EREIGNIS: "+e.text);this.audio.alert();this.updateHud();if(this.time>=1020)this.endDay();}
 toast(msg){this.ui.toast(msg);}
 updateHud(){const pct=(v)=>Math.round(v);const hh=Math.floor(this.time/60),mm=this.time%60;this.ui.hud({clock:`${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")}`,day:`${weekdays[this.save.weekday]} · TAG ${this.save.day}`,suspicion:pct(this.suspicion),work:pct(this.work),motivation:pct(this.motivation),money:this.save.money,mission:this.missions[0],missions:this.missions});}
 endDay(forced=false){if(!this.running)return;this.running=false;this.axis={x:0,y:0};const completed=this.missions.filter(missionDone),bonus=completed.reduce((s,m)=>s+m.reward,0);const daily=Math.round(this.save.salary/22*(this.work/100));this.dayMoney=daily+bonus;this.save.money+=this.dayMoney;this.save.totalWork+=this.work;this.save.totalDays++;this.save.bestSuspicion=Math.max(this.save.bestSuspicion,this.suspicion);this.save.lastReport={work:Math.round(this.work),suspicion:Math.round(this.suspicion),completed:completed.length,total:this.missions.length,money:this.dayMoney,bonus,forced};this.save.weekday=(this.save.weekday+1)%5;if(this.save.weekday===0)this.save.money+=this.save.salary;this.save.day++;this.ui.dayEnd(this.save.lastReport,this.missions);this.ui.save();}
 nextDay(){this.start();}
}
