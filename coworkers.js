const people=[
 ["Sabine","Petzerin",["Ich will ja nichts sagen, aber ich habe da etwas beobachtet.","Der Chef sollte das wissen. Rein informativ.","Ich führe keine Liste. Mehr."],"#bd796e"],
 ["Timo","Faulenzer",["Wenn wir langsam genug arbeiten, ist es irgendwann morgen.","Ich habe eine Excel-Tabelle für Pausen. Sie ist sehr umfangreich.","Das ist kein Nichtstun. Das ist Ressourcenmanagement."],"#d4a15f"],
 ["Murat","Streber",["Ich habe die Aufgabe bereits vor der Aufgabenstellung erledigt.","Effizienz ist kein Zufall. Ich schon.","Möchtest du meine 47-Punkte-Checkliste sehen?"],"#6d9fc2"],
 ["Jens","Freund",["Der Chef ist gerade im Konferenzraum. Nur so.","Ich decke dich. Aber nur bis zur Mittagspause.","Tipp: Tu beschäftigt. Niemand fragt nach Ergebnissen."],"#77ad83"],
 ["Leonie","Tratschtante",["Hast du gehört? Der Drucker wird vielleicht ersetzt.","Ich sage das nur dir. Und den anderen.","Es gibt Neuigkeiten. Sie sind nicht gut, aber neu."],"#a58ac7"],
 ["Kai","Technikprofi",["Schon mal neu gestartet? Das löst 80 Prozent der Probleme.","Das WLAN ist nicht kaputt. Es hat nur Feierabend.","Ich kann den Drucker reparieren. Will ich aber nicht."],"#6cabb1"],
 ["Nora","Die Neue",["Muss man hier wirklich die ganze Zeit arbeiten?","Wo beantrage ich einen zweiten Bildschirm? Für Netflix.","Ist das hier die Kaffeeecke oder die Druckerecke?"],"#d38b9e"],
 ["Frank","Pessimist",["Das wird heute nichts mehr. Es ist 09:17.","Schlechte Nachrichten: Es gibt neue schlechte Nachrichten.","Früher war alles besser. Sogar der Drucker."],"#9299a4"]
];
export class Coworkers{
 constructor(){this.list=people.map((p,i)=>({name:p[0],role:p[1],lines:p[2],color:p[3],x:260+(i%4)*210,y:220+Math.floor(i/4)*340,phase:i*1.7,target:null,chat:0}));}
 update(dt,world,player){for(const c of this.list){c.phase+=dt*(.4+c.chat*.01);if(!c.target||Math.hypot(c.x-c.target.x,c.y-c.target.y)<20||Math.random()<.002){c.target={x:150+Math.random()*(world.w-300),y:150+Math.random()*(world.h-300)};}const dx=c.target.x-c.x,dy=c.target.y-c.y,d=Math.hypot(dx,dy);if(d>12){c.x+=dx/d*dt*22;c.y+=dy/d*dt*22;}}}
 draw(ctx,iso){for(const c of this.list){const p=iso(c.x,c.y);ctx.save();ctx.translate(p.x,p.y+Math.sin(c.phase)*1.5);ctx.fillStyle="#0004";ctx.beginPath();ctx.ellipse(0,3,10,4,0,0,7);ctx.fill();ctx.fillStyle=c.color;ctx.fillRect(-7,-13,14,15);ctx.fillStyle="#e4b38e";ctx.fillRect(-5,-23,10,10);ctx.fillStyle="#554239";ctx.fillRect(-6,-25,12,4);ctx.fillStyle="#fff";ctx.font="9px monospace";ctx.textAlign="center";ctx.fillText(c.name,0,-29);ctx.restore();}}
 nearest(x,y,max=85){let best=null,dist=max;for(const c of this.list){const d=Math.hypot(c.x-x,c.y-y);if(d<dist){best=c;dist=d;}}return best;}
}
