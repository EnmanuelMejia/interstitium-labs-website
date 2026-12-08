/* il-sysdiagram.js — Staged Architecture Diagrams (estate original).
   Distillation: ~/workspace/estate-architecture/feed-intake/bytebytego/ (rules B1-B8).
   Mounts on <figure class="asd" data-sysdiagram="spec-name"></figure>.
   A diagram assembles stage by stage in teaching order (B2/B3), stamps its
   labels on the boxes (B5), then traces one request end to end (B4).
   Vanilla SVG, one shared rAF ticker, IntersectionObserver pauses offscreen
   figures, honors prefers-reduced-motion (final state + manual stepping).
   B8: every stage change emits a bubbling 'il-sysdiagram-stage' CustomEvent
   on the figure (detail: name/stage/total/caption) for narration-beat sync.
   B6: a spec may carry variants:{key:{label, nodes:{id:partial|null},
   stages:[{caption}], trace, traceNote}} -- same stages, swapped components;
   swapped nodes get a gold delta halo and a variant control row. */
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg';
var C={grid:'rgba(148,163,184,.08)',edge:'rgba(148,163,184,.38)',text:'#e2e8f0',dim:'#8b98ad',
 cyan:'#22d3ee',violet:'#a78bfa',gold:'#fbbf24',emerald:'#34d399',rose:'#fb7185',
 orange:'#fb923c',blue:'#60a5fa',pink:'#f472b6',panel:'#0d1526',panelEdge:'rgba(148,163,184,.28)'};
var KIND={
 client:{fill:'#12233b',stroke:C.blue,tag:'CLIENT'},
 edge:{fill:'#0f2a33',stroke:C.cyan,tag:'EDGE'},
 lb:{fill:'#2a2110',stroke:C.gold,tag:'BALANCER'},
 service:{fill:'#1d1733',stroke:C.violet,tag:'SERVICE'},
 cache:{fill:'#0f2e22',stroke:C.emerald,tag:'CACHE'},
 queue:{fill:'#331d10',stroke:C.orange,tag:'QUEUE'},
 db:{fill:'#33121f',stroke:C.rose,tag:'DATABASE'},
 external:{fill:'#1a1f2b',stroke:C.dim,tag:'EXTERNAL'}
};
function E(t,a,p){var n=document.createElementNS(NS,t);for(var k in a)n.setAttribute(k,a[k]);if(p)p.appendChild(n);return n;}
function label(g,x,y,s,fill,size,anchor,weight){var n=E('text',{x:x,y:y,'font-size':size||11,fill:fill||C.text,'text-anchor':anchor||'middle','font-family':'ui-monospace,SFMono-Regular,Menlo,monospace','font-weight':weight||'400'},g);n.textContent=s;return n;}
function reduced(){try{return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}}

var SPECS={};
function register(name,spec){SPECS[name]=spec;}
window.ILSysDiagram={register:register,specs:SPECS};

/* ---- glyph drawing per kind (B1 fixed vocabulary) ---- */
function glyph(g,kind,x,y){
 var k=KIND[kind]||KIND.service,W=104,H=52,x0=x-W/2,y0=y-H/2;
 if(kind==='db'){ /* cylinder */
  E('path',{d:'M'+x0+' '+y0+' a52 10 0 0 0 104 0 a52 10 0 0 0 -104 0 L'+x0+' '+(y0+H)+' a52 10 0 0 0 104 0 L'+(x0+W)+' '+y0,fill:k.fill,stroke:k.stroke,'stroke-width':1.4},g);
 } else if(kind==='queue'){
  E('rect',{x:x0,y:y0,width:W,height:H,rx:8,fill:k.fill,stroke:k.stroke,'stroke-width':1.4},g);
  for(var i=0;i<3;i++)E('rect',{x:x0+14+i*26,y:y0+10,width:16,height:8,rx:2,fill:k.stroke,opacity:.55},g);
 } else if(kind==='lb'){
  E('path',{d:'M'+(x0+10)+' '+y0+' L'+(x0+W-10)+' '+y0+' L'+(x0+W)+' '+(y0+H)+' L'+x0+' '+(y0+H)+' Z',fill:k.fill,stroke:k.stroke,'stroke-width':1.4},g);
 } else if(kind==='client'){
  E('rect',{x:x0,y:y0,width:W,height:H,rx:26,fill:k.fill,stroke:k.stroke,'stroke-width':1.4},g);
 } else if(kind==='external'){
  E('rect',{x:x0,y:y0,width:W,height:H,rx:8,fill:k.fill,stroke:k.stroke,'stroke-width':1.4,'stroke-dasharray':'5 4'},g);
 } else {
  E('rect',{x:x0,y:y0,width:W,height:H,rx:8,fill:k.fill,stroke:k.stroke,'stroke-width':1.4},g);
 }
 label(g,x,y0+15,k.tag,k.stroke,8,'middle','700');
}

function mergeVariant(base,v){
 var eff={};for(var k in base)eff[k]=base[k];
 eff.nodes={};
 Object.keys(base.nodes).forEach(function(id){var n={};for(var f in base.nodes[id])n[f]=base.nodes[id][f];eff.nodes[id]=n;});
 if(v.nodes)Object.keys(v.nodes).forEach(function(id){
  if(v.nodes[id]===null){delete eff.nodes[id];return;}
  if(!eff.nodes[id])eff.nodes[id]={x:64,y:170};
  for(var f in v.nodes[id])eff.nodes[id][f]=v.nodes[id][f];
 });
 eff.stages=base.stages.map(function(st,i){
  var o={add:st.add,caption:st.caption};
  if(v.stages&&v.stages[i]&&v.stages[i].caption)o.caption=v.stages[i].caption;
  return o;
 });
 if(v.trace)eff.trace=v.trace;
 if(v.traceNote)eff.traceNote=v.traceNote;
 if(v.title)eff.title=v.title;
 return eff;
}
function nodeChanged(a,b){if(!a||!b)return true;var fs=['kind','label','sub','stamp','x','y'];for(var i=0;i<fs.length;i++)if((a[fs[i]]||'')!==(b[fs[i]]||''))return true;return false;}

var instances=[];
var tickerOn=false,lastT=0;
function ticker(t){
 var dt=Math.min(64,t-(lastT||t));lastT=t;var any=false;
 for(var i=0;i<instances.length;i++){var it=instances[i];if(it.visible&&!it.done){it.step(dt);any=true;}}
 if(any||instances.some(function(i){return i.visible&&!i.done;}))requestAnimationFrame(ticker);
 else{tickerOn=false;lastT=0;}
}
function kick(){if(!tickerOn){tickerOn=true;requestAnimationFrame(ticker);}}

function mount(fig){
 var name=fig.getAttribute('data-sysdiagram');var spec=SPECS[name];
 if(!spec){fig.setAttribute('data-asd-missing',name);return;}
 var W=720,H=340;
 var svg=E('svg',{viewBox:'0 0 '+W+' '+H,class:'asd-svg',role:'img','aria-label':spec.title},fig);
 for(var gx=36;gx<W;gx+=36)E('line',{x1:gx,y1:0,x2:gx,y2:H,stroke:C.grid},svg);
 for(var gy=36;gy<H;gy+=36)E('line',{x1:0,y1:gy,x2:W,y2:gy,stroke:C.grid},svg);
 var linkG=E('g',{},svg),nodeG=E('g',{},svg),traceG=E('g',{},svg);
 var cap=document.createElement('figcaption');cap.className='asd-cap';
 var capT=document.createElement('strong');capT.textContent=spec.title;
 var capS=document.createElement('span');capS.setAttribute('aria-live','polite');
 cap.appendChild(capT);cap.appendChild(capS);fig.appendChild(cap);
 var ctl=document.createElement('div');ctl.className='asd-ctl';
 function btn(txt,fn,al){var b=document.createElement('button');b.type='button';b.textContent=txt;b.className='asd-btn';if(al)b.setAttribute('aria-label',al);b.addEventListener('click',fn);ctl.appendChild(b);return b;}
 fig.appendChild(ctl);

 var linkEls={},nodeEls={},stampEls={},deltaEls={};
 var tracePath=null,packet=null;
 var eff=spec,variantKey='';
 function buildScene(){
  while(linkG.firstChild)linkG.removeChild(linkG.firstChild);
  while(nodeG.firstChild)nodeG.removeChild(nodeG.firstChild);
  while(traceG.firstChild)traceG.removeChild(traceG.firstChild);
  linkEls={};nodeEls={};stampEls={};deltaEls={};tracePath=null;
  eff.links.forEach(function(L){
   var a=eff.nodes[L[0]],b=eff.nodes[L[1]];if(!a||!b)return;
   var ln=E('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:C.edge,'stroke-width':1.6,opacity:0},linkG);
   if(L[2])ln.setAttribute('stroke-dasharray','5 4');
   linkEls[L[0]+'>'+L[1]]=ln;
  });
  Object.keys(eff.nodes).forEach(function(id){
   var n=eff.nodes[id];var g=E('g',{opacity:0},nodeG);
   glyph(g,n.kind,n.x,n.y);
   label(g,n.x,n.y+6,n.label,C.text,11.5,'middle','600');
   if(n.sub)label(g,n.x,n.y+20,n.sub,C.dim,8.5);
   nodeEls[id]=g;
   /* B6 delta highlight: gold dashed halo on components the variant swapped */
   var vn=(variantKey&&spec.variants&&spec.variants[variantKey])?spec.variants[variantKey].nodes:null;
   if(vn&&(id in vn)&&nodeChanged(spec.nodes[id],n)){
    var dg=E('g',{opacity:0},nodeG);
    E('rect',{x:n.x-58,y:n.y-32,width:116,height:64,rx:10,fill:'none',stroke:C.gold,'stroke-width':1.6,'stroke-dasharray':'6 4'},dg);
    label(dg,n.x,n.y-38,'\u0394 CHANGED',C.gold,8,'middle','700');
    deltaEls[id]=dg;
   }
  });
  /* stamps (B5) */
  Object.keys(eff.nodes).forEach(function(id){
   var n=eff.nodes[id];if(!n.stamp)return;
   var g=E('g',{opacity:0},nodeG);
   E('rect',{x:n.x-46,y:n.y+32,width:92,height:16,rx:8,fill:'#0a0f1d',stroke:C.gold,'stroke-width':1},g);
   label(g,n.x,n.y+43,n.stamp,C.gold,8.5);
   stampEls[id]=g;
  });
  if(eff.trace&&eff.trace.length>1){
   var tr=eff.trace.filter(function(id){return !!eff.nodes[id];});
   if(tr.length>1){eff.trace=tr;var pts=tr.map(function(id){var n=eff.nodes[id];return n.x+','+n.y;}).join(' ');
   tracePath=E('polyline',{points:pts,fill:'none',stroke:C.cyan,'stroke-width':2,opacity:0,'stroke-linejoin':'round'},traceG);}
  }
  packet=E('circle',{r:6,fill:C.cyan,stroke:'#0a0f1d','stroke-width':2,opacity:0},traceG);
 }
 buildScene();

 var inst={fig:fig,visible:false,done:false,phase:'build',stage:-1,t:0,playing:!reduced(),manual:false,
  setStage:function(s,fromCtl){
   this.stage=s;
   var shown={};
   for(var i=0;i<=s&&i<eff.stages.length;i++)(eff.stages[i].add||[]).forEach(function(id){shown[id]=1;});
   Object.keys(nodeEls).forEach(function(id){nodeEls[id].setAttribute('opacity',shown[id]?1:0);if(stampEls[id])stampEls[id].setAttribute('opacity',shown[id]?1:0);if(deltaEls[id])deltaEls[id].setAttribute('opacity',shown[id]?1:0);});
   Object.keys(linkEls).forEach(function(k){var p=k.split('>');linkEls[k].setAttribute('opacity',(shown[p[0]]&&shown[p[1]])?0.9:0);});
   var st=eff.stages[Math.max(0,Math.min(s,eff.stages.length-1))];
   capS.textContent=st?('Stage '+(s+1)+' of '+eff.stages.length+' — '+st.caption):'';
   /* B8 lecture sync: emit the stage beat for narration alignment */
   if(s>=0)try{fig.dispatchEvent(new CustomEvent('il-sysdiagram-stage',{bubbles:true,detail:{name:name,stage:s,total:eff.stages.length,caption:st?st.caption:'',variant:variantKey}}));}catch(e){}
   if(tracePath)tracePath.setAttribute('opacity',0);packet.setAttribute('opacity',0);
   this.phase='build';this.t=0;
   if(s>=eff.stages.length-1&&eff.trace)this.phase='trace-wait';
  },
  step:function(dt){
   if(!this.playing)return;
   this.t+=dt;
   if(this.phase==='build'){
    if(this.stage<0){this.setStage(0);return;}
    if(this.t>1400){this.t=0;if(this.stage<eff.stages.length-1)this.setStage(this.stage+1);else this.phase='trace-wait';}
   } else if(this.phase==='trace-wait'){
    if(this.t>500){this.t=0;this.phase='trace';if(tracePath)tracePath.setAttribute('opacity',.55);packet.setAttribute('opacity',1);}
   } else if(this.phase==='trace'){
    var hops=eff.trace.length-1,per=700,total=hops*per;
    var tt=Math.min(this.t,total),seg=Math.min(hops-1,Math.floor(tt/per)),f=(tt-seg*per)/per;
    var a=eff.nodes[eff.trace[seg]],b=eff.nodes[eff.trace[seg+1]];
    packet.setAttribute('cx',a.x+(b.x-a.x)*f);packet.setAttribute('cy',a.y+(b.y-a.y)*f);
    if(this.t>=total){this.phase='hold';this.t=0;capS.textContent=eff.traceNote||capS.textContent;}
   } else if(this.phase==='hold'){
    if(this.t>2600){
     if(fig.hasAttribute('data-loop')){this.setStage(-1);this.stage=-1;this.phase='build';this.t=0;this.setStage(0);}
     else this.done=true;
    }
   }
  }};
 var playBtn=btn('Pause',function(){inst.playing=!inst.playing;playBtn.textContent=inst.playing?'Pause':'Play';inst.done=false;kick();},'Play or pause the diagram build');
 btn('‹ Stage',function(){inst.playing=false;playBtn.textContent='Play';inst.done=false;inst.setStage(Math.max(0,inst.stage-1));},'Previous stage');
 btn('Stage ›',function(){inst.playing=false;playBtn.textContent='Play';inst.done=false;inst.setStage(Math.min(eff.stages.length-1,inst.stage+1));},'Next stage');
 btn('Trace',function(){inst.setStage(eff.stages.length-1);inst.phase='trace';inst.t=0;inst.playing=true;playBtn.textContent='Pause';inst.done=false;if(tracePath)tracePath.setAttribute('opacity',.55);packet.setAttribute('opacity',1);kick();},'Trace one request through the diagram');
 btn('Restart',function(){inst.done=false;inst.playing=true;playBtn.textContent='Pause';inst.setStage(0);kick();},'Restart the build');
 /* B6 variant redraw controls: same stages, swapped components, delta highlight */
 var variantBtns={};
 function markVariantBtns(){Object.keys(variantBtns).forEach(function(k){variantBtns[k].setAttribute('aria-pressed',k===variantKey?'true':'false');});}
 function applyVariant(key){
  variantKey=key||'';
  eff=variantKey?mergeVariant(spec,spec.variants[variantKey]):spec;
  buildScene();
  inst.done=false;
  inst.setStage(inst.stage<0?0:Math.min(inst.stage,eff.stages.length-1));
  markVariantBtns();
  try{fig.dispatchEvent(new CustomEvent('il-sysdiagram-variant',{bubbles:true,detail:{name:name,variant:variantKey}}));}catch(e){}
 }
 if(spec.variants){
  variantBtns['']=btn('Base design',function(){applyVariant('');},'Show the base design');
  Object.keys(spec.variants).forEach(function(k){
   variantBtns[k]=btn(spec.variants[k].label||k,function(){applyVariant(k);},'Redraw as variant: '+(spec.variants[k].label||k));
  });
  markVariantBtns();
 }
 if(reduced()){inst.setStage(eff.stages.length-1);if(tracePath)tracePath.setAttribute('opacity',.55);inst.done=true;playBtn.textContent='Play';capS.textContent=eff.traceNote||eff.stages[eff.stages.length-1].caption;}
 else inst.setStage(0);
 instances.push(inst);
 if('IntersectionObserver' in window){
  new IntersectionObserver(function(es){es.forEach(function(en){inst.visible=en.isIntersecting;if(en.isIntersecting)kick();});},{threshold:.15}).observe(fig);
 } else {inst.visible=true;kick();}
}

/* ---- v1 registered specs (estate-original content) ---- */
register('url-shortener-read',{
 title:'URL Shortener — the read path, built in teaching order',
 nodes:{
  client:{kind:'client',label:'User',x:64,y:170,sub:'clicks a short link'},
  edge:{kind:'edge',label:'CDN Edge',x:196,y:170,sub:'close to the user'},
  lb:{kind:'lb',label:'Load Balancer',x:328,y:170,sub:'spreads the reads'},
  svc:{kind:'service',label:'Redirect Service',x:460,y:170,sub:'code \u2192 long URL'},
  cache:{kind:'cache',label:'Cache',x:592,y:96,sub:'hot codes',stamp:'checked first'},
  db:{kind:'db',label:'Database',x:592,y:248,sub:'every mapping',stamp:'source of truth'}
 },
 links:[['client','edge'],['edge','lb'],['lb','svc'],['svc','cache'],['cache','db','miss'],['svc','db','miss']],
 stages:[
  {add:['client'],caption:'Start with the actor: someone clicks a short link and expects an instant redirect.'},
  {add:['edge','lb'],caption:'Reads vastly outnumber writes here, so the edge and the balancer exist to absorb read pressure first.'},
  {add:['svc'],caption:'One small service owns the whole idea: turn a short code into the long URL and answer 302.'},
  {add:['cache'],caption:'The cache holds the hot mappings in memory \u2014 most redirects are answered without touching the database.'},
  {add:['db'],caption:'The database stores every mapping as the source of truth; it is only consulted on a cache miss.'}
 ],
 trace:['client','edge','lb','svc','cache'],
 traceNote:'One read, traced: the request travels to the cache and stops there on a hit \u2014 the database never wakes up.'
});
register('feed-fanout-write',{
 title:'Social Feed — fan-out on write, built in teaching order',
 nodes:{
  author:{kind:'client',label:'Author',x:64,y:170,sub:'publishes a post'},
  post:{kind:'service',label:'Post Service',x:196,y:170,sub:'stores the post once'},
  queue:{kind:'queue',label:'Fan-out Queue',x:328,y:170,sub:'one job per post'},
  worker:{kind:'service',label:'Feed Workers',x:460,y:96,sub:'push to each follower'},
  feed:{kind:'db',label:'Feed Store',x:592,y:96,sub:'precomputed feeds',stamp:'read-ready'},
  reader:{kind:'client',label:'Follower',x:592,y:248,sub:'opens the app'}
 },
 links:[['author','post'],['post','queue'],['queue','worker'],['worker','feed'],['feed','reader']],
 stages:[
  {add:['author'],caption:'Start with the write: an author publishes one post. The design question is who pays for distribution \u2014 writer or reader.'},
  {add:['post'],caption:'The post service stores the post exactly once. Nothing is copied to followers yet.'},
  {add:['queue'],caption:'A queue decouples publishing from distribution: the author is done instantly; fan-out happens asynchronously.'},
  {add:['worker'],caption:'Workers take the job and push the post reference into every follower\u2019s feed \u2014 the write cost is paid here, once.'},
  {add:['feed','reader'],caption:'Each follower\u2019s feed is precomputed in the feed store, so reading is a single lookup instead of a giant join at read time.'}
 ],
 trace:['author','post','queue','worker','feed'],
 traceNote:'One post, traced: stored once, queued once, then fanned out by workers into read-ready feeds.',
 variants:{
  'fanout-read':{
   label:'Variant: fan-out on read',
   nodes:{
    queue:{kind:'service',label:'Timeline Service',sub:'builds the feed on open',stamp:'cost paid at read time'},
    worker:{kind:'cache',label:'Author Cache',sub:'hot authors in memory'},
    feed:{kind:'db',label:'Post Store',sub:'posts kept by author',stamp:'nothing precomputed'}
   },
   stages:[
    {caption:'Start with the same write: an author publishes one post. The variant asks who pays for distribution \u2014 now the reader pays, at open time.'},
    {caption:'The post service stores the post exactly once. Still nothing is copied to followers.'},
    {caption:'No fan-out queue in this variant: distribution is deferred, and the timeline service assembles each feed when its owner opens the app.'},
    {caption:'A cache holds hot authors\u2019 recent posts so the common read stays fast; everything else is fetched live at read time.'},
    {caption:'The post store keeps posts by author \u2014 no precomputed feeds. Reading is a pull and a merge, paid on every open.'}
   ],
   trace:['reader','queue','worker','feed'],
   traceNote:'One read, traced: the follower opens the app, the timeline service pulls recent posts through the author cache from the post store, and the feed is assembled at read time.'
  }
 }
});

register('raft-quorum-commit',{
 title:'Raft Consensus \u2014 quorum commit in a 5-node cluster, built in teaching order',
 nodes:{
  client:{kind:'client',label:'Client',x:64,y:170,sub:'submits a write'},
  leader:{kind:'service',label:'Leader',x:220,y:170,sub:'elected for the term'},
  f1:{kind:'service',label:'Follower 1',x:396,y:56,sub:'replica'},
  f2:{kind:'service',label:'Follower 2',x:396,y:132,sub:'replica'},
  f3:{kind:'service',label:'Follower 3',x:396,y:208,sub:'replica'},
  f4:{kind:'service',label:'Follower 4',x:396,y:284,sub:'replica'},
  commit:{kind:'db',label:'Committed Log',x:600,y:170,sub:'applied in order',stamp:'majority = 3 of 5'}
 },
 links:[['client','leader'],['leader','f1'],['leader','f2'],['leader','f3'],['leader','f4'],['f2','commit','ack'],['leader','commit']],
 stages:[
  {add:['client'],caption:'Start with the write: a client submits one entry and needs the cluster to agree on it \u2014 agreement despite failures is the distributed-systems atom.'},
  {add:['leader'],caption:'The cluster elects one leader for a term. All writes flow through the leader, which is what makes the log order unambiguous.'},
  {add:['f1','f2','f3','f4'],caption:'The leader replicates the entry to every follower (log replication). Five nodes total: one leader, four followers.'},
  {add:['commit'],caption:'The entry commits once a majority holds it: the leader plus any two followers is 3 of 5. The cluster survives 2 failures and still commits \u2014 lose a third and liveness stops, but committed entries are never lost.'}
 ],
 trace:['client','leader','f2','commit'],
 traceNote:'One write, traced: client to leader, replicated to a follower, and committed the moment the 3-of-5 majority holds it \u2014 safety first, agreement on log order.'
});

register('cap-partition-choice',{
 title:'CAP \u2014 the partition choice, built in teaching order',
 nodes:{
  client:{kind:'client',label:'Client',x:64,y:170,sub:'submits a write'},
  svc:{kind:'service',label:'Write Path',x:196,y:170,sub:'one write, two replicas'},
  na:{kind:'service',label:'Replica A',x:328,y:96,sub:'holds the data'},
  nb:{kind:'service',label:'Replica B',x:328,y:248,sub:'holds the data'},
  part:{kind:'external',label:'Network Partition',x:460,y:170,sub:'the link breaks',stamp:'partitions are a fact'},
  cp:{kind:'db',label:'CP Choice',x:592,y:96,sub:'consistent, unavailable',stamp:'strong \u00b7 payments, inventory'},
  ap:{kind:'db',label:'AP Choice',x:592,y:248,sub:'available, inconsistent',stamp:'eventual \u00b7 feeds, analytics'}
 },
 links:[['client','svc'],['svc','na'],['svc','nb'],['na','part'],['nb','part'],['part','cp'],['part','ap']],
 stages:[
  {add:['client'],caption:'Start with the write: a client submits data that must live in more than one place \u2014 replication is what makes the CAP question possible.'},
  {add:['svc','na','nb'],caption:'The write path replicates to Replica A and Replica B. While the network is healthy, both copies agree and CAP never comes up.'},
  {add:['part'],caption:'Then the network partitions: the replicas can no longer talk. Partitions are a fact of networks \u2014 the system must choose, it cannot have both.'},
  {add:['cp'],caption:'Choose CP and the system stays consistent by refusing writes it cannot guarantee: strong consistency, because correctness cannot wait \u2014 payments, inventory.'},
  {add:['ap'],caption:'Choose AP and the system stays available with copies that temporarily disagree: eventual consistency, because availability and latency win \u2014 feeds, analytics. Consistency is a dial, and the business sets it.'}
 ],
 trace:['client','svc','na','part','cp'],
 traceNote:'One write, traced through the partition to the CP branch: it is refused rather than risk disagreement \u2014 the AP branch is the same moment decided the other way.'
});

register('back-of-envelope-estimation',{
 title:'Back-of-Envelope Estimation \u2014 users to a design decision, built in teaching order',
 nodes:{
  users:{kind:'client',label:'Users',x:64,y:170,sub:'100M daily active',stamp:'state assumptions first'},
  rate:{kind:'service',label:'Workload',x:196,y:170,sub:'10 requests each'},
  qps:{kind:'lb',label:'Average QPS',x:328,y:170,sub:'10\u2079 \u00f7 86,400 s/day',stamp:'\u2248 12,000 QPS'},
  storage:{kind:'db',label:'Storage',x:460,y:96,sub:'10K writes/s \u00d7 1 KB',stamp:'\u2248 860 GB / day'},
  bw:{kind:'edge',label:'Bandwidth',x:460,y:248,sub:'viewers \u00d7 bitrate',stamp:'convert to Gbps'},
  decision:{kind:'service',label:'Design Decision',x:600,y:170,sub:'the number decides',stamp:'shard \u00b7 cache \u00b7 CDN'}
 },
 links:[['users','rate'],['rate','qps'],['qps','storage'],['qps','bw'],['storage','decision'],['bw','decision']],
 stages:[
  {add:['users'],caption:'Start with scale, stated out loud: 100M daily active users. Estimation is order-of-magnitude judgment, not arithmetic \u2014 assumptions first, powers of 10 throughout.'},
  {add:['rate','qps'],caption:'Give each user 10 requests: 100M \u00d7 10 = 10\u2079 requests/day \u00f7 86,400 s/day \u2248 11,574 \u2014 round aggressively to roughly 12,000 average QPS.'},
  {add:['storage'],caption:'Run the same method on writes: 10K writes/sec \u00d7 1 KB records \u00d7 86,400 s \u2248 864 GB/day \u2014 roughly 860 GB of new storage every day.'},
  {add:['bw'],caption:'Bandwidth is the third leg: concurrent viewers \u00d7 bitrate, converted to Gbps \u2014 and state what breaks first, origin egress or cache hit ratio.'},
  {add:['decision'],caption:'The numbers exist to force a decision, bottleneck-first: shard the hot key, cache the hot read, CDN the static bytes. An estimate that changes no design choice was decoration.'}
 ],
 trace:['users','rate','qps','storage','decision'],
 traceNote:'One estimation, traced: 100M users at 10 requests each become ~12k QPS, the write rate becomes ~860 GB/day, and the chain ends where it must \u2014 in a design decision.'
});

register('sql-vs-nosql-choice',{
 title:'SQL vs NoSQL \u2014 choosing honestly, built in teaching order',
 nodes:{
  workload:{kind:'client',label:'Workload',x:64,y:170,sub:'the real reads + writes',stamp:'name the workload, not the hype'},
  patterns:{kind:'service',label:'Access Patterns',x:220,y:170,sub:'how data is read + written',stamp:'the honest deciding factor'},
  sql:{kind:'db',label:'Relational (SQL)',x:396,y:96,sub:'joins \u00b7 transactions',stamp:'flexible queries'},
  nosql:{kind:'db',label:'NoSQL Family',x:396,y:248,sub:'document \u00b7 key-value \u00b7 wide-column',stamp:'massive write scale'},
  decision:{kind:'service',label:'Storage Decision',x:600,y:170,sub:'follows the patterns',stamp:'access patterns + consistency needs'}
 },
 links:[['workload','patterns'],['patterns','sql'],['patterns','nosql'],['sql','decision'],['nosql','decision']],
 stages:[
  {add:['workload'],caption:'Start with the workload, not the hype: name the real reads and writes the product actually makes \u2014 the storage choice is downstream of that, never upstream.'},
  {add:['patterns'],caption:'Read the access patterns: how data is read and written is the honest deciding factor in SQL versus NoSQL \u2014 not hype, not habit, not popularity.'},
  {add:['sql'],caption:'Need joins, transactions, and flexible queries? That is the relational branch: one consistent store that can answer questions nobody planned for.'},
  {add:['nosql'],caption:'Massive write scale, simple key access, flexible schema? That is the NoSQL family, chosen by access pattern \u2014 document, key-value, wide-column. Its denormalization is a read-performance tradeoff: duplicate data to serve reads from one partition, paying write complexity for read speed.'},
  {add:['decision'],caption:'The decision lands where the evidence points: storage choice follows the data\u2019s access patterns and consistency needs. State both, and the choice defends itself.'}
 ],
 trace:['workload','patterns','sql','decision'],
 traceNote:'One choice, traced: workload to access patterns to the relational branch \u2014 the NoSQL branch is the same two steps decided by scale and key access instead.'
});

function scanMounts(root){(root||document).querySelectorAll('figure.asd[data-sysdiagram]').forEach(function(fig){if(!fig.querySelector('.asd-svg'))mount(fig);});}
function boot(){scanMounts(document);kick();
 /* Dynamic shells (university/course.html renders course-JSON notes after
    DOMContentLoaded) inject figures late — mount them as they arrive,
    mirroring il-algo-viz's observer; the .asd-svg check prevents doubles. */
 if('MutationObserver' in window){
  var mo=new MutationObserver(function(muts){muts.forEach(function(mu){
   mu.addedNodes.forEach(function(n){if(n.nodeType!==1)return;
    if(n.matches&&n.matches('figure.asd[data-sysdiagram]')){if(!n.querySelector('.asd-svg'))mount(n);}
    else if(n.querySelectorAll)n.querySelectorAll('figure.asd[data-sysdiagram]').forEach(function(f){if(!f.querySelector('.asd-svg'))mount(f);});});});});
  mo.observe(document.documentElement,{childList:true,subtree:true});
 }
}
window.ILSysDiagram.refresh=function(){scanMounts(document);kick();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
