export class Player{
 constructor(x,y,look){this.x=x;this.y=y;this.vx=0;this.vy=0;this.look=look;this.state="idle";this.dir=1;this.frame=0;this.sit=0;}
 update(dt,axis,world){const speed=145;this.vx=axis.x*speed;this.vy=axis.y*speed;if(Math.abs(axis.x)+Math.abs(axis.y)>.05){this.x+=this.vx*dt;this.y+=this.vy*dt;this.state="walk";if(axis.x)this.dir=Math.sign(axis.x);}else if(!["work","sit","phone"].includes(this.state))this.state="idle";this.x=Math.max(50,Math.min(world.w-50,this.x));this.y=Math.max(50,Math.min(world.h-50,this.y));this.frame+=dt*9;}
 draw(ctx,iso){const p=iso(this.x,this.y);const bob=this.state==="walk"?Math.sin(this.frame*2)*2:Math.sin(this.frame)*.7;ctx.save();ctx.translate(p.x,p.y+bob);ctx.fillStyle="#0004";ctx.beginPath();ctx.ellipse(0,4,12,5,0,0,Math.PI*2);ctx.fill();ctx.translate(0,-12);
 const l=this.look;ctx.fillStyle=l.pants;ctx.fillRect(-7,3,6,12);ctx.fillRect(1,3,6,12);ctx.fillStyle="#34313a";ctx.fillRect(-8,14,8,3);ctx.fillRect(1,14,8,3);
 ctx.fillStyle=l.shirt;ctx.fillRect(-9,-10,18,16);ctx.fillStyle=l.skin;ctx.fillRect(-6,-22,12,12);ctx.fillRect(-10,-17,4,6);ctx.fillRect(6,-17,4,6);
 ctx.fillStyle=l.hairColor;if(l.hair!=="bald"){ctx.fillRect(-7,-24,14,5);if(l.hair==="spiky"){ctx.fillRect(-7,-28,4,5);ctx.fillRect(-1,-29,4,6);ctx.fillRect(4,-27,4,4);}if(l.hair==="long")ctx.fillRect(-8,-22,3,13);}
 ctx.fillStyle="#25252b";ctx.fillRect(this.dir>0?2:-4,-17,2,2);
 if(l.accessory==="glasses"){ctx.strokeStyle="#20232b";ctx.lineWidth=1.5;ctx.strokeRect(-6,-18,5,4);ctx.strokeRect(1,-18,5,4);ctx.beginPath();ctx.moveTo(-1,-16);ctx.lineTo(1,-16);ctx.stroke();}
 if(l.accessory==="tie"){ctx.fillStyle="#e9c65e";ctx.fillRect(-1,-8,3,9);ctx.fillRect(-2,-9,5,2);}
 ctx.restore();}
}
