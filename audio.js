export class AudioEngine{
  constructor(){this.ctx=null;this.enabled=true;this.master=null;this.musicTimer=null;this.note=0;}
  start(){if(!this.enabled)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!this.ctx){this.ctx=new C();this.master=this.ctx.createGain();this.master.gain.value=.12;this.master.connect(this.ctx.destination);}if(this.ctx.state==="suspended")this.ctx.resume();this.ambient();}
  setEnabled(v){this.enabled=v;if(!v&&this.musicTimer){clearInterval(this.musicTimer);this.musicTimer=null;}if(v&&this.ctx)this.ambient();}
  tone(freq=440,duration=.08,type="square",volume=.15){if(!this.enabled)return;this.start();if(!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,this.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+duration);o.connect(g);g.connect(this.master);o.start();o.stop(this.ctx.currentTime+duration);}
  click(){this.tone(620,.045,"square",.08)}
  coffee(){this.tone(390,.1,"sine",.12);setTimeout(()=>this.tone(520,.12,"sine",.1),90)}
  alert(){this.tone(880,.12,"square",.12);setTimeout(()=>this.tone(660,.18,"square",.1),130)}
  work(){this.tone(220+Math.random()*180,.025,"square",.035)}
  ambient(){if(!this.enabled||!this.ctx||this.musicTimer)return;const seq=[196,246.9,293.7,246.9,220,261.6,329.6,261.6];this.musicTimer=setInterval(()=>{if(this.enabled)this.tone(seq[this.note++%seq.length],.22,"triangle",.018)},850);}
}