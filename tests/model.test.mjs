import assert from "node:assert/strict";
import{test}from "node:test";
import{PLATES,CREASES,DEFAULT,layout,reflect,clip,area,createHistory}from "../site/model.mjs";
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+" differs from "+b);
// Independent oracle collects retained original vertices and proper edge intersections.
function oracle(poly,key,sign){
  const [a,b,c]=CREASES[key],d=p=>a*p[0]+b*p[1]-c;
  const points=poly.filter(p=>sign*d(p)>=0).map(p=>[...p]);
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],P=d(p),Q=d(q);
    if(P*Q<0)points.push([(Q*p[0]-P*q[0])/(Q-P),(Q*p[1]-P*q[1])/(Q-P)]);
  }
  if(points.length<3)return {points,area:0};
  const center=[0,1].map(i=>points.reduce((s,p)=>s+p[i],0)/points.length);
  points.sort((p,q)=>Math.atan2(p[1]-center[1],p[0]-center[0])-
    Math.atan2(q[1]-center[1],q[0]-center[0]));
  const area=points.reduce((sum,p,i)=>{
    const q=points[(i+1)%points.length];
    return sum+Math.abs((p[0]-center[0])*(q[1]-center[1])-
      (p[1]-center[1])*(q[0]-center[0]))/2;
  },0);
  return {points,area};
}
function compare(poly,key,sign){
  const exp=oracle(poly,key,sign),actual=clip(poly,key,sign);
  assert.equal(actual.length,exp.points.length);near(area(actual),exp.area);
  for(const p of actual)assert.ok(exp.points.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-8));
}
test("all plate, crease and side settings plus equality cases",()=>{
  for(const plate of Object.keys(PLATES))for(const crease of Object.keys(CREASES)){
    for(const side of ["positive","negative"]){
      const m=layout({plate,crease,side}),sign=side==="positive"?1:-1;
      compare(m.original,crease,sign);compare(m.original,crease,-sign);
      near(m.originalArea,m.movingArea+m.stationaryArea);near(m.movingArea,m.reflectedArea);
      m.moving.forEach(([x,y],i)=>{
        const expected={vertical:[10-x,y],horizontal:[x,10-y],diagonal:[y,x]}[crease];
        expected.forEach((v,j)=>near(m.reflected[i][j],v));
        reflect(m.reflected[i],crease).forEach((v,j)=>near(v,[x,y][j]));
      });
    }
  }
  for(const poly of [[[1,1],[4,1],[4,4]],[[5,1],[8,1],[8,4],[5,4]]]){
    for(const sign of [-1,1])compare(poly,"vertical",sign);
  }
});
test("history preserves settings and reset",()=>{
  const h=createHistory();assert.deepEqual(h.current,DEFAULT);
  assert.equal(h.apply(DEFAULT),false);
  assert.equal(h.apply({plate:"bevel",crease:"diagonal",side:"negative"}),true);
  assert.equal(h.undo(),true);assert.deepEqual(h.current,DEFAULT);
  h.apply({plate:"kite",crease:"horizontal",side:"positive"});h.reset();
  assert.equal(h.canUndo,false);
});
