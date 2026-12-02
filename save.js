const KEY = "arbeitszeitbetrug.io.save.v1";
export const freshSave = () => ({
  version:1, day:1, weekday:0, money:0, salary:1850, totalWork:0, totalDays:0,
  look:{hair:"short",hairColor:"#49342d",shirt:"#3976a8",pants:"#27344b",accessory:"none",skin:"#e7b18b"},
  settings:{sound:true,vibrate:true}, bestSuspicion:0
});
export function loadSave(){
  try { const raw=localStorage.getItem(KEY); if(!raw) return freshSave(); return {...freshSave(),...JSON.parse(raw)}; }
  catch { return freshSave(); }
}
export function saveGame(data){ try{localStorage.setItem(KEY,JSON.stringify(data));return true;}catch{return false;} }
export function clearSave(){localStorage.removeItem(KEY);return freshSave();}
