import {Game} from "./game.js";
import {loadSave,saveGame,clearSave} from "./save.js";
import {AudioEngine} from "./audio.js";

const $=id=>document.getElementById(id);
const show=id=>$(id).classList.remove("hidden"),hide=id=>$(id).classList.add("hidden");
let save=loadSave(),audio=new AudioEngine(),game;
const ui={
 showGame(){hide("main-menu");hide("pause-screen");hide("day-end");show("hud");},
 hud(d){$("clock").textContent=d.clock;$("day-tag").textContent=d.day;$("suspicion-val").textContent=d.suspicion+"%";$("work-val").textContent=d.work+"%";$("motivation-val").textContent=d.motivation+"%";$("money-val").textContent=Math.round(d.money).toLocaleString("de-DE")+" €";$("suspicion-bar").style.width=d.suspicion+"%";$("work-bar").style.width=d.work+"%";$("motivation-bar").style.width=d.motivation+"%";if(d.mission){$("mission-text").textContent=d.mission.text;$("mission-progress").style.width=Math.min(100,(d.mission.progress||0)/d.mission.target*100)+"%";$("mission-count").textContent=`${d.mission.progress||0} / ${d.mission.target}`;}},
 toast(msg){$("toast").textContent=msg;show("toast");clearTimeout(this.toastTimeout);this.toastTimeout=setTimeout(()=>hide("toast"),2700);},
 dialog(n,t){$("dialog-name").textContent=n;$("dialog-text").textContent=t;show("dialog");},hideDialog(){hide("dialog");},
 dayEnd(r,missions){hide("hud");show("day-end");$("report-title").textContent=r.forced?"Personalgespräch. Feierabend.":"Feierabend!";$("report-sub").textContent=r.forced?"Der Chef hat den Arbeitstag eigenmächtig beendet.":"Du hast einen weiteren Tag im Büro überlebt."; $("report-work").textContent=r.work+"%";$("report-suspicion").textContent=r.suspicion+"%";$("report-missions").textContent=`${r.completed} / ${r.total}`;$("report-money").textContent=r.money.toLocaleString("de-DE")+" €";$("report-flavour").textContent=r.forced?"Die Personalakte hat jetzt einen neuen Eintrag.":"Die Geschäftsführung dankt für deinen Beitrag zur Unternehmenskultur.";},
 save(){saveGame(save);}
};
game=new Game($("game"),save,audio,ui);

function openModal(id){show(id);audio.start();}
function closeModal(id){hide(id);}
$("start-btn").onclick=()=>{audio.start();game.start();};
$("continue-btn").onclick=()=>{audio.start();game.start();};
$("editor-btn").onclick=()=>{openModal("editor");fillEditor();};
$("help-btn").onclick=()=>openModal("help");
$("settings-btn").onclick=()=>{openModal("settings");$("sound-toggle").checked=save.settings.sound;$("vibrate-toggle").checked=save.settings.vibrate;};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeModal(b.dataset.close));
function fillEditor(){for(const k of ["hair","hairColor","shirt","pants","accessory","skin"])$(k).value=save.look[k];drawPreview();}
function drawPreview(){const c=$("preview").getContext("2d"),l={...save.look};c.clearRect(0,0,160,160);c.fillStyle="#26364b";c.fillRect(0,0,160,160);c.fillStyle=l.pants;c.fillRect(66,96,12,38);c.fillRect(84,96,12,38);c.fillStyle=l.shirt;c.fillRect(58,54,46,48);c.fillStyle=l.skin;c.fillRect(68,24,28,30);c.fillStyle=l.hairColor;if(l.hair!=="bald"){c.fillRect(67,20,30,10);if(l.hair==="spiky"){c.fillRect(70,12,8,12);c.fillRect(83,10,8,13);}if(l.hair==="long")c.fillRect(64,27,6,32);}if(l.accessory==="glasses"){c.strokeStyle="#222";c.lineWidth=3;c.strokeRect(68,34,10,8);c.strokeRect(85,34,10,8);}if(l.accessory==="tie"){c.fillStyle="#e6c45f";c.fillRect(78,56,7,30);}}
for(const k of ["hair","hairColor","shirt","pants","accessory","skin"])$(k).addEventListener("input",()=>{save.look[k]=$(k).value;drawPreview();});
$("save-look").onclick=()=>{save.look={hair:$("hair").value,hairColor:$("hairColor").value,shirt:$("shirt").value,pants:$("pants").value,accessory:$("accessory").value,skin:$("skin").value};game.player.look=save.look;ui.save();closeModal("editor");ui.toast("Personalakte aktualisiert. Der Look ist genehmigt.");};
$("sound-toggle").onchange=e=>{save.settings.sound=e.target.checked;audio.setEnabled(e.target.checked);ui.save();};
$("vibrate-toggle").onchange=e=>{save.settings.vibrate=e.target.checked;ui.save();};
audio.setEnabled(save.settings.sound);
$("reset-save").onclick=()=>{if(confirm("Wirklich den gesamten Spielstand löschen?")){save=clearSave();game.save=save;game.player.look=save.look;audio.setEnabled(true);closeModal("settings");ui.toast("Spielstand zurückgesetzt.");}};
$("pause-btn").onclick=pause;$("pause-mobile").onclick=pause;
function pause(){if(!game.running)return;game.running=false;hide("hud");show("pause-screen");ui.save();}
$("resume-btn").onclick=()=>{hide("pause-screen");show("hud");game.running=true;game.last=performance.now();requestAnimationFrame(t=>game.loop(t));};
$("pause-save-btn").onclick=()=>{ui.save();hide("pause-screen");hide("hud");show("main-menu");};
$("next-day").onclick=()=>{hide("day-end");game.nextDay();};
$("menu-from-report").onclick=()=>{hide("day-end");show("main-menu");};
$("dialog-next").onclick=()=>game.closeDialog();
$("quick-btn").onclick=()=>game.interact();
$("phone-btn").onclick=()=>{game.near={type:"action",action:"phone",label:"Handy"};game.perform("phone");};
window.addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();if(k==="escape"){if(game.running)pause();else if(!$("pause-screen").classList.contains("hidden"))$("resume-btn").click();}if(k==="e")game.interact();if(k==="w"||k==="arrowup")game.keys.up=true;if(k==="s"||k==="arrowdown")game.keys.down=true;if(k==="a"||k==="arrowleft")game.keys.left=true;if(k==="d"||k==="arrowright")game.keys.right=true;syncKeys();});
window.addEventListener("keyup",e=>{const k=e.key.toLowerCase();if(k==="w"||k==="arrowup")game.keys.up=false;if(k==="s"||k==="arrowdown")game.keys.down=false;if(k==="a"||k==="arrowleft")game.keys.left=false;if(k==="d"||k==="arrowright")game.keys.right=false;syncKeys();});
function syncKeys(){game.move({x:(game.keys.right?1:0)-(game.keys.left?1:0),y:(game.keys.down?1:0)-(game.keys.up?1:0)});}
const joy=$("joystick"),stick=$("stick");let pointer=null;
joy.addEventListener("pointerdown",e=>{pointer=e.pointerId;joy.setPointerCapture(pointer);joyMove(e);audio.start();});
joy.addEventListener("pointermove",e=>{if(pointer===e.pointerId)joyMove(e);});
function joyMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,len=Math.hypot(dx,dy),max=34,s=Math.min(1,max/(len||1));const x=dx*s,y=dy*s;stick.style.transform=`translate(${x}px,${y}px)`;game.move({x:x/max,y:y/max});}
function joyEnd(e){if(pointer===e.pointerId){pointer=null;stick.style.transform="";game.move({x:0,y:0});}}
joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
window.addEventListener("pagehide",()=>ui.save());
if(save.day>1){$("continue-btn").textContent=`Fortsetzen · Tag ${save.day}`;}else{$("continue-btn").disabled=true;$("continue-btn").style.opacity=".45";}
