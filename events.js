const events=[
 {text:"Der Drucker hat Papierstau. Natürlich. Es ist immer Papierstau.",work:2,motivation:-3,time:5},
 {text:"Das WLAN fällt aus. Drei Leute stehen ratlos vor dem Router.",work:-1,motivation:4,time:0},
 {text:"Ein Kollege verschüttet Kaffee auf einen Bericht. Der Bericht war ohnehin veraltet.",suspicion:2,motivation:-2,time:4},
 {text:"Spontanes Meeting! Es wurde nichts entschieden, aber alle waren dabei.",work:3,motivation:-5,time:10},
 {text:"Die Kaffeemaschine blinkt rot. Ein ernstes Infrastrukturproblem.",motivation:-4,time:5},
 {text:"Frank sagt: „Ich will ja nichts sagen, aber…“ Niemand wollte es hören.",motivation:-2},
 {text:"Sabine hat etwas gesehen. Sie sagt nicht was. Das ist schlimmer.",suspicion:9},
 {text:"Der Chef steht plötzlich hinter dir. Er wollte nur den Locher.",suspicion:8},
 {text:"Nora fragt, ob Überstunden in Freizeit umgerechnet werden. Alle lachen zu laut.",motivation:2},
 {text:"Ein Paket mit Büromaterial kommt an. Es ist ein einzelner USB-Stick.",work:2,motivation:1}
];
export function randomEvent(){return {...events[Math.floor(Math.random()*events.length)]};}
