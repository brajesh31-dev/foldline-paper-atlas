import{PLATES,DEFAULT,normalize,layout,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory({...DEFAULT,plate:Object.hasOwn(PLATES,query)?query:DEFAULT.plate});
const plate=$("plate"),crease=$("crease"),side=$("side");
const coords=p=>p.map(x=>30+34*x);
function draft(){return normalize({plate:plate.value,crease:crease.value,side:side.value});}
function reportDraft(){
  const d=draft(),c=history.current;
  $("draft-status").textContent=Object.keys(d).every(k=>d[k]===c[k])?
    "Applied settings":"Draft differs from applied settings";
}
function paint(){
  const m=layout(history.current);
  for(const id of ["original","moving","stationary","reflected"])
    $(id).setAttribute("points",m[id].map(coords).map(p=>p.join(",")).join(" "));
  const ends={vertical:[[5,0],[5,10]],horizontal:[[0,5],[10,5]],
    diagonal:[[0,0],[10,10]]}[m.state.crease].map(coords);
  for(const [i,p] of ends.entries()){
    $("crease-line").setAttribute("x"+(i+1),String(p[0]));
    $("crease-line").setAttribute("y"+(i+1),String(p[1]));
  }
  $("applied").textContent=m.state.plate+" / "+m.state.crease+" / "+m.state.side;
  $("original-area").textContent=m.originalArea.toFixed(3);
  $("stationary-area").textContent=m.stationaryArea.toFixed(3);
  $("moving-area").textContent=m.movingArea.toFixed(3);
  $("reflected-area").textContent=m.reflectedArea.toFixed(3);
  $("vertices").textContent=String(m.reflected.length);
  const rows=$("rows");rows.replaceChildren();
  m.moving.forEach((p,i)=>{
    const tr=document.createElement("tr");
    for(const v of [i+1,p.map(x=>x.toFixed(3)).join(", "),
      m.reflected[i].map(x=>x.toFixed(3)).join(", ")]){
      const td=document.createElement("td");td.textContent=String(v);tr.append(td);
    }
    rows.append(tr);
  });
  $("undo").disabled=!history.canUndo;
}
function sync(){
  const s=history.current;plate.value=s.plate;crease.value=s.crease;side.value=s.side;
  reportDraft();paint();
}
for(const e of [plate,crease,side])e.addEventListener("change",reportDraft);
$("apply").addEventListener("click",()=>{history.apply(draft());sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
