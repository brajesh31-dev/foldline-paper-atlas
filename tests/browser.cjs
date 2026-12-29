const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/foldline-paper-atlas/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const polygon=async(id,expected,area)=>{
    const g=await l(id).evaluate(e=>{
      const pts=Array.from({length:e.points.numberOfItems},(_,i)=>{
        const p=e.points.getItem(i);return [p.x,p.y];
      });
      const a=Math.abs(pts.reduce((s,p,i)=>{
        const q=pts[(i+1)%pts.length];return s+p[0]*q[1]-p[1]*q[0];
      },0))/(2*34*34);
      return {pts,area:a,fill:getComputedStyle(e).fill,stroke:getComputedStyle(e).stroke};
    });
    assert.equal(g.pts.length,expected.length);
    expected.forEach((p,i)=>p.forEach((v,j)=>assert.ok(Math.abs(g.pts[i][j]-v)<1e-4)));
    assert.ok(Math.abs(g.area-area)<1e-4);assert.notEqual(g.stroke,"none");
    assert.ok(await l(id).isVisible());
  };
  await text("applied","square / vertical / positive");await text("original-area","64.000");
  await text("moving-area","32.000");await text("stationary-area","32.000");
  await text("reflected-area","32.000");await text("vertices",4);
  await polygon("moving",[[200,64],[336,64],[336,336],[200,336]],32);
  await polygon("stationary",[[64,64],[200,64],[200,336],[64,336]],32);
  await polygon("reflected",[[200,64],[64,64],[64,336],[200,336]],32);
  await l("crease").focus();await page.keyboard.press("End");
  await l("side").focus();await page.keyboard.press("End");
  assert.equal(await l("crease").inputValue(),"diagonal");
  assert.equal(await l("side").inputValue(),"negative");
  await text("applied","square / vertical / positive");
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("applied","square / diagonal / negative");await text("vertices",3);
  await polygon("reflected",[[64,64],[336,336],[336,64]],32);
  assert.equal(await l("crease-line").getAttribute("x1"),"30");
  assert.equal(await l("crease-line").getAttribute("y2"),"370");
  await l("undo").click();await text("applied","square / vertical / positive");
  await l("plate").selectOption("bevel");await l("crease").selectOption("horizontal");
  await l("apply").click();await text("applied","bevel / horizontal / positive");
  await text("original-area","48.500");await text("stationary-area","25.150");
  await text("moving-area","23.350");await text("reflected-area","23.350");
  await polygon("reflected",[[329.2,200],[302,64],[98,98],[81,200]],23.35);
  assert.equal(await l("rows").locator("tr").count(),4);
  await l("reset").click();await text("applied","square / vertical / positive");
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=kite"]').click();
  await text("applied","kite / vertical / positive");await text("original-area","42.000");
  await text("reflected-area","19.619");await text("stationary-area","22.381");
  await polygon("reflected",[[200,30+34*13/7],[64,132],[132,336],
    [200,30+34*25/3]],19.619047619);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted polygon-reflection journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
