(function(g){
const D=typeof module!=="undefined"?require("./data.js"):g.CMD;const recipe=id=>D.R.find(r=>r.id===id);const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const copy=v=>JSON.parse(JSON.stringify(v));
function create(){return {version:1,level:1,coins:120,booth:"street",owned:["street"],scene:0,orders:[],seq:0,served:0,perfect:0,missed:0,shiftServed:0,shiftMissed:0,claims:[],upgrades:{heat:0,patience:0},relaxed:true,sound:true,started:false,record:{},questBase:{served:0,perfect:0},seed:123456,active:null};}
function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
function event(s){return D.E[Math.floor((s.level-1)/2)%D.E.length];}
function goal(s){return Math.min(12,3+Math.floor((s.level-1)/2));}
function makeOrder(s){const list=D.R.filter(r=>r.booth===s.booth);const avail=list.slice(0,Math.min(list.length,2+s.level));const r=avail[Math.floor(rng(s)*avail.length)];const max= Math.max(75,180-Math.min(85,s.level*2))+s.upgrades.patience*20+r.steps.length*7;const variant=s.level>=3&&r.booth==="tea"?{sugar:Math.floor(rng(s)*3),ice:Math.floor(rng(s)*3)}:null;
return {id:++s.seq,recipe:r.id,name:D.N[Math.floor(rng(s)*D.N.length)],avatar:Math.floor(rng(s)*24),max,remaining:max,step:0,added:{},progress:0,heat:null,quality:100,variant,spent:0};}
function fill(s){if(!s.started)return;const count=Math.min(3,1+Math.floor(s.level/3));while(s.orders.length<count&&s.shiftServed+s.orders.length<goal(s))s.orders.push(makeOrder(s));if(!s.orders.some(o=>o.id===s.active))s.active=s.orders[0]?.id||null;}
function start(s){s.started=true;fill(s);}
function current(s){return s.orders.find(o=>o.id===s.active);}
function steps(o){const list=copy(recipe(o.recipe).steps);if(o.variant){const items=list[0].items;for(const k of ["sugar","ice"]){if(o.variant[k])items[k]=o.variant[k];else delete items[k];}}return list;}
function step(o){return steps(o)[o.step];}
function advance(o){o.step++;o.added={};o.progress=0;o.heat=null;}
function add(s,o,id){const st=step(o);if(!st||st.action!=="add")return "Not an ingredient step";if(!st.items[id])return "Not needed for this step";if((o.added[id]||0)>=st.items[id])return "Already enough";const cost=D.I[id].cost;if(s.coins<cost)return "Not enough coins — use market aid";s.coins-=cost;o.spent+=cost;o.added[id]=(o.added[id]||0)+1;if(Object.keys(st.items).every(k=>o.added[k]===st.items[k]))advance(o);return null;}
function action(s,o){const st=step(o);if(!st||st.action==="add")return "Choose ingredients";if(st.seconds){if(o.heat===null){o.heat=0;return null;}const target=duration(s,st);if(o.heat<target*.8)return "Still cooking";const ratio=o.heat/target;o.quality=clamp(o.quality-(ratio<1?Math.round((1-ratio)*80):Math.round(Math.max(0,ratio-1.25)*65)),0,100);advance(o);return null;}
o.progress++;if(o.progress>=st.count)advance(o);return null;}
function duration(s,st){return st.seconds*Math.max(.55,1-s.upgrades.heat*.08);}
function tick(s,dt){if(!s.started)return;dt=clamp(dt,0,1);for(const o of s.orders){if(!s.relaxed)o.remaining-=dt;if(o.heat!==null)o.heat+=dt;}const lost=s.orders.filter(o=>o.remaining<=0);s.missed+=lost.length;s.shiftMissed+=lost.length;s.orders=s.orders.filter(o=>o.remaining>0);fill(s);}
function serve(s,o){if(!s.orders.includes(o)||step(o))return null;const r=recipe(o.recipe);const tip=o.quality>=95?Math.ceil(r.price*.15):0;const bonus=event(s).cat.includes(r.booth)?Math.ceil(r.price*.25):0;const pay=Math.max(1,Math.round(r.price*(.5+.5*o.quality/100)))+tip+bonus;s.coins+=pay;s.served++;s.shiftServed++;if(o.quality>=95)s.perfect++;s.record[r.id]=(s.record[r.id]||0)+1;s.orders=s.orders.filter(x=>x!==o);fill(s);return {pay,tip,bonus,quality:o.quality,complete:s.shiftServed>=goal(s)};}
function next(s){if(s.shiftServed<goal(s))return false;s.coins+=30+Math.min(100,s.level*5);s.level++;s.scene=(s.level-1)%D.S.length;s.shiftServed=0;s.shiftMissed=0;s.orders=[];s.active=null;fill(s);return true;}
function booth(s,id){const b=D.B.find(x=>x.id===id);if(!b)return "Unknown booth";if(s.orders.some(o=>o.step||o.spent))return "Finish or discard prepared orders first";if(!s.owned.includes(id)){if(s.level<b.level||s.coins<b.cost)return "Booth locked";s.coins-=b.cost;s.owned.push(id);}s.booth=id;s.orders=[];s.active=null;fill(s);return null;}
function discard(s,o){if(!s.orders.includes(o))return;const fresh={...o,step:0,added:{},progress:0,heat:null,quality:100,spent:0};Object.assign(o,fresh);}
function quests(s){return [{id:"serve-"+Math.floor(s.questBase.served/5),name:"Serve 5 dishes",value:s.served-s.questBase.served,target:5,reward:45,type:"served"},{id:"perfect-"+Math.floor(s.questBase.perfect/3),name:"Make 3 perfect dishes",value:s.perfect-s.questBase.perfect,target:3,reward:55,type:"perfect"},{id:"level-"+s.level,name:"Finish this shift",value:s.shiftServed,target:goal(s),reward:35,type:null}];}
function claim(s,id){const q=quests(s).find(x=>x.id===id);if(!q||q.value<q.target||s.claims.includes(id))return false;s.coins+=q.reward;s.claims.push(id);if(q.type)s.questBase[q.type]+=q.target;return true;}
function daily(s){const id="gift-"+s.level;if(s.claims.includes(id))return false;s.claims.push(id);s.coins+=25;return true;}
function upgrade(s,k){if(!Object.prototype.hasOwnProperty.call(s.upgrades,k)||s.upgrades[k]>=5)return false;const price=80+60*s.upgrades[k];if(s.coins<price)return false;s.coins-=price;s.upgrades[k]++;return true;}
function aid(s){if(s.coins>=15)return false;s.coins+=30;return true;}
function restore(raw){try{const x=JSON.parse(raw);if(!x||x.version!==1||!Array.isArray(x.orders)||!Number.isFinite(x.level)||!recipe(x.orders[0]?.recipe)&&x.orders.length)return create();return {...create(),...x};}catch{return create();}}
const E={D,create,restore,recipe,steps,step,current,event,goal,fill,start,add,action,tick,duration,serve,next,booth,discard,quests,claim,daily,upgrade,aid};if(typeof module!=="undefined")module.exports=E;else g.CME=E;
})(globalThis);