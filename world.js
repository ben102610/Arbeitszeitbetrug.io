const COLORS={floor:"#c9c4aa",line:"#aaa58f",desk:"#936b4d",dark:"#594735"};
export class World{
 constructor(){this.w=2200;this.h=1500;this.items=[];this.make();}
 make(){const add=(type,x,y,w,h,label,extra={})=>this.items.push({type,x,y,w,h,label,...extra});
 // desks and computers
 for(let r=0;r<3;r++)for(let c=0;c<4;c++)add("desk",280+c*245,250+r*260,100,58,"Arbeitsplatz",{action:"work"});
 add("printer",330,1120,76,58,"Drucker",{action:"printer"});
 add("coffee",1780,240,72,65,"Kaffeemaschine",{action:"coffee"});
 add("table",1610,360,150,90,"Pausenbereich",{action:"break"});
 add("toilet",1900,1090,95,85,"Toilette",{action:"toilet"});
 add("bossdesk",1740,800,125,70,"Chefzimmer",{action:"boss"});
 add("table",1120,1130,190,95,"Konferenzraum",{action:"meeting"});
 add("desk",180,700,110,65,"Empfang",{action:"idle"});
 for(let i=0;i<15;i++)add("plant",100+(i*137)%2000,120+(i*211)%1250,24,30,"Pflanze");
 for(let i=0;i<9;i++)add("cabinet",500+i*180,90,75,35,"Aktenschrank");
 for(let i=0;i<12;i++)add("paper",120+(i*163)%1950,480+(i*89)%900,18,15,"Papierstapel");
 }
 draw(ctx,iso){ctx.fillStyle="#647f70";ctx.fillRect(-500,-300,3800,2100);
 // Isometrische Bodenfliesen und farbige Abteilungsfelder.
 for(let y=0;y<this.h;y+=80)for(let x=0;x<this.w;x+=80){const p=iso(x,y);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+57.6,p.y+28.8);ctx.lineTo(p.x,p.y+57.6);ctx.lineTo(p.x-57.6,p.y+28.8);ctx.closePath();ctx.fillStyle=((x/80+y/80)%2===0)?"#d1cbb4":"#c7c1aa";ctx.fill();ctx.strokeStyle="#aaa58f";ctx.lineWidth=1;ctx.stroke();}
 const zone=(x,y,w,h,color)=>{const a=iso(x,y),b=iso(x+w,y),d=iso(x,y+h),e=iso(x+w,y+h);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(e.x,e.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle="#ffffff30";ctx.stroke();};
 zone(1490,100,570,460,"#a9c2a4aa");zone(1000,970,520,430,"#c6ad94aa");zone(1650,700,470,280,"#aebaca99");zone(80,580,360,260,"#d4bc91aa");
 const label=(txt,x,y)=>{const p=iso(x,y);ctx.fillStyle="#536e5e";ctx.font="bold 15px monospace";ctx.textAlign="center";ctx.fillText(txt,p.x,p.y);};
 label("KÜCHE & PAUSE",1775,125);label("KONFERENZ",1260,1000);label("CHEFBEREICH",1880,720);label("EMPFANG",260,590);
 for(const o of this.items){const p=iso(o.x,o.y);ctx.save();ctx.translate(p.x,p.y);if(o.type==="desk"||o.type==="bossdesk"||o.type==="table"){ctx.fillStyle="#0003";ctx.fillRect(-o.w/2+3,-o.h/2+8,o.w,o.h);ctx.fillStyle=o.type==="table"?"#a17a5b":COLORS.desk;ctx.fillRect(-o.w/2,-o.h/2,o.w,o.h);ctx.fillStyle="#b99068";ctx.fillRect(-o.w/2+5,-o.h/2+5,o.w-10,o.h-10);if(o.type==="desk"||o.type==="bossdesk"){ctx.fillStyle="#28394a";ctx.fillRect(-13,-o.h/2-18,27,19);ctx.fillStyle="#70a6a0";ctx.fillRect(-10,-o.h/2-15,21,13);ctx.fillStyle="#554735";ctx.fillRect(-4,-o.h/2+10,8,9);}}
 else if(o.type==="coffee"){ctx.fillStyle="#344a4c";ctx.fillRect(-22,-25,44,38);ctx.fillStyle="#d7b85f";ctx.fillRect(-13,-30,26,8);ctx.fillStyle="#eee";ctx.fillRect(-7,-5,14,13);}
 else if(o.type==="printer"){ctx.fillStyle="#d5d9d4";ctx.fillRect(-30,-18,60,35);ctx.fillStyle="#6b7780";ctx.fillRect(-22,-25,44,11);ctx.fillStyle="#fff";ctx.fillRect(-13,4,26,14);}
 else if(o.type==="plant"){ctx.fillStyle="#785a42";ctx.fillRect(-8,-2,16,13);ctx.fillStyle="#4b8a5d";ctx.fillRect(-12,-22,8,22);ctx.fillRect(2,-28,8,27);ctx.fillRect(-3,-34,8,18);}
 else if(o.type==="cabinet"){ctx.fillStyle="#80664e";ctx.fillRect(-o.w/2,-o.h/2,o.w,o.h);ctx.fillStyle="#c2a17a";ctx.fillRect(-o.w/2+5,-o.h/2+5,o.w-10,o.h-10);}
 else if(o.type==="toilet"){ctx.fillStyle="#e5e9e6";ctx.fillRect(-o.w/2,-o.h/2,o.w,o.h);ctx.fillStyle="#9db4b6";ctx.fillRect(-12,-13,24,28);}
 else if(o.type==="paper"){ctx.fillStyle="#f1eee1";ctx.fillRect(-8,-8,17,15);ctx.strokeStyle="#b3b0a3";ctx.strokeRect(-8,-8,17,15);}
 ctx.restore();}
 }
 nearest(x,y,max=95){let best=null,d0=max;for(const o of this.items){if(!o.action)continue;const d=Math.hypot(o.x-x,o.y-y);if(d<d0){best=o;d0=d;}}return best;}
}
