const fs=require('fs'),vm=require('vm'),assert=require('assert');
const elements=new Map();
function element(id){if(id==='scope')throw Error('Removed scope selector accessed');if(!elements.has(id))elements.set(id,{value:({divide:'',tier:'',faction:'',category:'',search:''})[id]||'',checked:false,scrollTop:0,style:{},innerHTML:'',textContent:'',addEventListener(){},scrollIntoView(){},showModal(){},close(){},contains(){return true}});return elements.get(id)}
const context=vm.createContext({console,document:{getElementById:element,querySelectorAll:()=>[],querySelector:()=>element('panel')},fetch:async()=>({ok:true,json:async()=>JSON.parse(fs.readFileSync('dist/data.json','utf8'))}),setTimeout,URL,Blob});
vm.runInContext(fs.readFileSync('dist/app.js','utf8').replace(/init\(\);\s*$/,'globalThis.ready=init();'),context);
(async()=>{await context.ready;const run=s=>vm.runInContext(s,context);assert.equal(run('units.length'),574);assert.equal(run('keys.length'),22);assert.equal(run('selected.size'),0);assert.equal(run('pool().length'),0);assert(!element('visual').innerHTML.includes('<svg'));assert(run('units.every((u,i)=>!i||units[i-1].stats.metal<=u.stats.metal)'));run('toggle("armpw");toggle("corak")');assert.equal(run('pool().length'),2);assert.equal(run('view'),'bars');
assert(element('visual').innerHTML.includes('class="barlist"'));
assert(element('xControl').hidden);
run('$("compareSelected").onclick()');
assert.equal(run('view'),'bars');
run('setView("scatter")');
assert(element('visual').innerHTML.includes('<svg'));run('$("search").value="zzzz-no-match";applyFilters()');assert.equal(run('filtered.length'),0);assert.equal(run('pool().length'),2);run('$("search").value="";applyFilters()');assert.equal(run('stat(units.find(u=>u.id==="armpw"),"dps")'),90);run('$("divide").value="metal"');assert(Math.abs(run('yval(units.find(u=>u.id==="armpw"))')-90/54)<1e-10);run('$("selectAll").onclick()');for(const key of run('[...keys]')){element('x').value=key;element('y').value=key;for(const log of [false,true]){element('log').checked=log;run('setView("scatter")');assert(!/NaN|Infinity/.test(element('visual').innerHTML),key);run('setView("bars")');assert(!/NaN|Infinity/.test(element('visual').innerHTML),key)}}run('$("divide").value="";selected=new Set(["armpw","corak"]);setView("compare")');assert.equal((element('visual').innerHTML.match(/<th/g)||[]).length,4);run('selected=new Set(units.map(u=>u.id));render()');assert.equal((element('visual').innerHTML.match(/<th>/g)||[]).length,1);assert(element('coverage').textContent.startsWith('574'));run('selected.clear();render()');assert(element('visual').innerHTML.includes('Choose your units'));run('$("search").value="zzzz-no-match";applyFilters()');assert.equal(run('filtered.length'),0);console.log('PASS: empty initial selection; selected-only comparisons despite roster filters; ascending metal order; removed scope control; 574 records; 22 metrics on linear/log plots and rankings; ratios; two/all/zero-unit comparisons; empty filtering.');})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{await context.ready;const run=s=>vm.runInContext(s,context);run('selected=new Set(["corak","armpw"]);$("x").value="metal";$("y").value="dps";$("divide").value="";$("log").checked=false;setView("scatter")');assert.equal(run('bounds(units.find(u=>u.id==="corak"),"dps").min'),37);assert.equal(run('bounds(units.find(u=>u.id==="corak"),"dps").max'),74);assert.equal(run('bounds(units.find(u=>u.id==="armpw"),"dps").min'),90);assert(element('visual').innerHTML.includes('range-whisker'));assert(element('visual').innerHTML.includes('37–74'));run('$("x").value="dps";$("y").value="metal";setView("scatter")');assert(element('visual').innerHTML.includes('range-whisker'));run('$("y").value="dps";$("divide").value="metal"');assert(Math.abs(run('ybounds(units.find(u=>u.id==="corak")).min')-37/43)<1e-10);assert(Math.abs(run('ybounds(units.find(u=>u.id==="corak")).max')-74/43)<1e-10);run('$("divide").value="dps"');assert.equal(run('ybounds(units.find(u=>u.id==="corak")).min'),1);assert.equal(run('ybounds(units.find(u=>u.id==="corak")).max'),1);run('$("y").value="metal"');assert(Math.abs(run('ybounds(units.find(u=>u.id==="corak")).max')-43/37)<1e-10);run('$("y").value="dps";$("divide").value="";setView("bars")');assert(element('visual').innerHTML.includes('37–74'));assert(element('visual').innerHTML.includes('range-solid'));run('setView("compare");renderCards()');assert(element('visual').innerHTML.includes('37–74'));assert(element('selectedCards').innerHTML.includes('37–74'));assert(!element('selectedCards').innerHTML.includes('[object Object]'));assert(run('units.every(u=>Object.values(u.ranges||{}).every(r=>Number.isFinite(r.min)&&r.min>=0&&r.max>=r.min))'));console.log('PASS: laser DPS bounds; fixed damage; horizontal/vertical whiskers; efficiency/inverse/self ratios; split bars; side-by-side and cards.');})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{await context.ready;const run=s=>vm.runInContext(s,context);
assert.equal(run('units.filter(u=>u.faction==="Legion"&&u.category==="aircraft"&&u.tier==="T2").length'),9);
assert.equal(run('units.find(u=>u.id==="legdecom").category'),'bots');
for(const id of ['legvenator','legafigdef','legwhisper','legmineb','legaca','legphoenix','legatorpbomber','legstronghold','legfort']){
 run('selected=new Set(["'+id+'"]);$("log").checked=false;$("y").value="health";$("divide").value="";setView("bars")');
 assert(element('visual').innerHTML.includes('data-id="'+id+'"'),id);
 assert(element('selectedCards').innerHTML.includes('data-remove="'+id+'"'),id);
}
console.log('PASS: all nine Legion T2 aircraft render in charts and cards; decoy stays in Bots.');
})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{
 await context.ready;
 const run=s=>vm.runInContext(s,context);
 run('selected=new Set(["armzeus","armpw"]);$("log").checked=false;$("x").value="metal";$("y").value="dps";$("divide").value="";setView("bars")');
 assert.equal(run('yval(units.find(u=>u.id==="armzeus"))'),129);
 assert(element('selectedCards').innerHTML.includes('+85'));
 assert(run('units.every(u=>!u.weapons.some(w=>w.dps>0)||u.stats.dps>0)'));
 run('selected=new Set(["armfus","armsolar","armwin","armtide"]);$("y").value="energy_output";setView("bars")');
 assert(!element('visual').innerHTML.includes('data-id="armwin"'));
 assert(element('visual').innerHTML.includes('>750</span>'));
 assert(element('visual').innerHTML.includes('>20</span>'));
 run('$("wind").value="12.5";$("tidal").value="17";$("wind").oninput()');
 assert(element('visual').innerHTML.includes('>12.5</span>'));
 assert(element('visual').innerHTML.includes('>17</span>'));
 run('$("divide").value="metal";setView("scatter")');
 assert.equal(run('yval(units.find(u=>u.id==="armwin"))'),12.5/40);
 assert.equal(run('stat(units.find(u=>u.id==="armwin"),"energy")'),175);
 console.log('PASS: direct DPS, additional damage, fixed and map-dependent energy output, cost ratios.');
})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{
 await context.ready;
 const run=s=>vm.runInContext(s,context);
 run('selected=new Set(["armzeus","armpw","corak","armsolar"]);$("log").checked=false;$("y").value="fire_rate";$("divide").value="";setView("bars")');
 const bars=element('visual').innerHTML;
 assert(bars.indexOf('armpw')<bars.indexOf('armzeus')&&bars.indexOf('armzeus')<bars.indexOf('corak'));
 assert(!bars.includes('armsolar'));
 assert(bars.includes('>5.88</span>')&&bars.includes('>10</span>'));
 run('$("y").value="volley_rate";renderVisual()');
 assert(element('visual').innerHTML.includes('>0.59</span>'));
 assert.equal(run('stat(units.find(u=>u.id==="corak"),"volley_rate")'),2);
 run('$("divide").value="metal";$("y").value="fire_rate";setView("scatter")');
 assert.equal(run('yval(units.find(u=>u.id==="armpw"))'),10/54);
 assert(run('units.filter(u=>u.stats.fire_rate>0).length')===301);
 console.log('PASS: ranked default, burst and single-shot rates, firing efficiency and missing reloads.');
})().catch(e=>{console.error(e);process.exitCode=1});
