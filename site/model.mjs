const freeze=a=>Object.freeze(a.map(p=>Object.freeze(p)));
export const PLATES=Object.freeze({
  square:freeze([[1,1],[9,1],[9,9],[1,9]]),
  diamond:freeze([[5,0],[10,5],[5,10],[0,5]]),
  bevel:freeze([[1,2],[7,1],[9,4],[8,9],[2,8]]),
  kite:freeze([[2,1],[9,3],[7,9],[1,7]])
});
export const CREASES=Object.freeze({
  vertical:Object.freeze([1,0,5]),horizontal:Object.freeze([0,1,5]),
  diagonal:Object.freeze([1,-1,0])
});
export const DEFAULT=Object.freeze({plate:"square",crease:"vertical",side:"positive"});
const EPS=1e-9;
export function normalize(s){
  return {plate:Object.hasOwn(PLATES,s.plate)?s.plate:DEFAULT.plate,
    crease:Object.hasOwn(CREASES,s.crease)?s.crease:DEFAULT.crease,
    side:s.side==="negative"?"negative":"positive"};
}
export function area(poly){
  return Math.abs(poly.reduce((s,p,i)=>{
    const q=poly[(i+1)%poly.length];return s+p[0]*q[1]-p[1]*q[0];
  },0))/2;
}
export function clip(poly,crease,sign){
  const [a,b,c]=CREASES[crease],out=[];
  const d=p=>sign*(a*p[0]+b*p[1]-c);
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],u=d(p),v=d(q);
    const inside=u>=-EPS,next=v>=-EPS;
    if(inside)out.push([...p]);
    if(inside!==next){
      const t=u/(u-v);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
    }
  }
  const gap=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const clean=out.filter((p,i)=>!i||gap(p,out[i-1])>EPS);
  if(clean.length>1&&gap(clean[0],clean.at(-1))<=EPS)clean.pop();
  return clean;
}
export function reflect(p,crease){
  const [a,b,c]=CREASES[crease],d=(a*p[0]+b*p[1]-c)/(a*a+b*b);
  return [p[0]-2*a*d,p[1]-2*b*d];
}
export function layout(state){
  const s=normalize(state),original=PLATES[s.plate],sign=s.side==="positive"?1:-1;
  const moving=clip(original,s.crease,sign),stationary=clip(original,s.crease,-sign);
  const reflected=moving.map(p=>reflect(p,s.crease));
  return {state:s,original,moving,stationary,reflected,originalArea:area(original),
    movingArea:area(moving),stationaryArea:area(stationary),reflectedArea:area(reflected)};
}
export function createHistory(initial=DEFAULT){
  let current=normalize(initial),past=[];
  return{
    get current(){return {...current};},
    get canUndo(){return past.length>0;},
    apply(next){
      next=normalize(next);
      if(Object.keys(next).every(k=>next[k]===current[k]))return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=normalize(DEFAULT);}
  };
}
