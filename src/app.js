(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>1-Math.pow(1-t,3);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- background: animated contour lines (WebGL) ---------- */
(function(){
  const c=$('#bg'); const gl=c.getContext('webgl',{antialias:false,alpha:false}); if(!gl||reduce)return;
  const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs=`precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float s;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
  void main(){
    vec2 uv=gl_FragCoord.xy/r;vec2 p=(uv-.5)*vec2(r.x/r.y,1.);
    vec2 c0=vec2(0.,.12-s*.35)+(m-.5)*.07;
    float d=length(p-c0);
    float f=d*1.5+(fbm(p*1.7+vec2(t*.035,-t*.025)+s*1.5)-.5)*.85;
    float k=f*8.5-t*.12;
    float dist=abs(fract(k+.5)-.5);
    float line=1.-smoothstep(0.,.024,dist);
    float glow=exp(-d*d*4.2);
    vec3 col=mix(vec3(.838,.855,.922),vec3(.965,.978,1.),glow);
    col=mix(col,vec3(.808,.875,.929),smoothstep(.55,1.2,d)*.35);
    col=mix(col,vec3(1.),line*(.14+.3*smoothstep(.05,.8,d)));
    gl_FragColor=vec4(col,1.);
  }`;
  const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
  const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,vs));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
  gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(pr,n);const uR=U('r'),uT=U('t'),uM=U('m'),uS=U('s');
  let mx=.5,my=.5,sm=.5,sy=.5,sc=0,tsc=0;
  
  const size=()=>{const d=.5;c.width=Math.ceil(screen.width*d);c.height=Math.ceil(screen.height*d);gl.viewport(0,0,c.width,c.height)};
  size();
  let t0=performance.now(),last=0;
  (function loop(now){
    if(!document.hidden&&now-last>66){last=now;
      sm+=(mx-sm)*.05;sy+=(my-sy)*.05;sc+=(tsc-sc)*.06;
      gl.uniform2f(uR,c.width,c.height);gl.uniform1f(uT,(now-t0)/4000);gl.uniform2f(uM,sm,sy);gl.uniform1f(uS,sc);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    requestAnimationFrame(loop);
  })(t0);
  
})();

/* ---------- simulated claims (invented) ---------- */
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const mean=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
const pc=x=>Math.round(x*100), h1=x=>x.toFixed(1);
const EHRS=['A','B','C','D'];
const CL=(()=>{const R=rng(11),a=[];
  for(let i=0;i<520;i++){
    const week=1+Math.floor(R()*8),u=R(),ehr=u<.4?'A':u<.65?'B':u<.85?'C':'D';
    const m25=R()<.035,dx=R()<.03,cnt=R()<((ehr==='B'&&week>=5)?.45:.005);
    const flag=m25||dx||cnt,denied=R()<(flag?.85:.02);
    a.push({week,ehr,m25,dx,cnt,flag,denied,r2:R(),r3:R()})}
  return a})();
const den=f=>{const s=CL.filter(f);return s.filter(c=>c.denied).length/(s.length||1)};
const D1=den(c=>c.week<=4),D2=den(c=>c.week>=5);
const DN=CL.filter(c=>c.denied);
const ST={n:DN.length,sM:mean(DN.map(c=>+c.m25)),sC:mean(DN.map(c=>+c.cnt)),sD:mean(DN.map(c=>+c.dx)),
  cB:DN.filter(c=>c.cnt&&c.ehr==='B'&&c.week>=5).length/(DN.filter(c=>c.cnt).length||1)};

/* ---------- tiles ---------- */
const MAP=[
['Claim desk','Sort eight tickets, rank the themes','desk'],
['Bugs vs roadmap','See how a dropped field is handled','desk'],
['Integration map','Follow a field from four EHRs to the claim','integrations'],
['Confidence gate','Price the line between auto and review','ai'],
['Discovery','Today versus the version we want','discovery'],
['Stakeholders','What each group needs from me','align'],
['Ship dates','Move the slider, see what ships','align'],
['Releases','One theme split into three releases','requirements'],
['KPIs','A number and a target for each theme','kpis'],
['An AI feature','Flag gaps while the note is open','ai'],
['Re-planning','Two providers start Monday','roadmap'],
['First 90 days','Month by month','cadence'],
['A spec engineers can build','Data model, interface and scope','integrations'],
['A week on site','Interview, map, connect, train, go live','onboard'],
['Client report','Weekly and monthly, designed as a product','report'],
['The SQL','Completeness by connection and week','integrations']];
$('#mapgrid').innerHTML=MAP.map((m,i)=>`<button class="it" data-go="${m[2]}"><small>${String(i+1).padStart(2,'0')}</small><b>${esc(m[0])}</b><span>${esc(m[1])} &rarr;</span></button>`).join('');

/* ---------- tickets and themes ---------- */
const TICKETS=[
{id:'T1',team:'Billing',theme:'doc',text:'Denied as bundled, code CO-97, on a visit and a freezing procedure on the same day. I add modifier 25 by hand every week and nobody told me which notes support it.'},
{id:'T2',team:'Provider',theme:'doc',text:'I write the lesion count in my note and then billing calls me to ask for it. I have 25 patients today.'},
{id:'T3',team:'Integrations',bug:true,sev:'High',impact:'Lesion counts stopped arriving from one EHR connection, so destruction claims go out wrong',next:'Restore the mapping, fix the affected claims before payer filing windows close, then add a completeness alert for every field',text:'Procedure notes from one EHR connection stopped carrying the lesion count after that vendor\'s update on the 4th. No alert fired. We found out from denials.'},
{id:'T4',team:'Practice manager',theme:'cov',text:'Eligibility showed active, then the claim came back not covered. The patient had switched plans and the front desk did not re-check.'},
{id:'T5',team:'Billing',theme:'setup',text:'Two providers who joined last month had claims rejected for a missing rendering NPI. We found out from the rejection report days later.'},
{id:'T6',team:'Billing',theme:'queue',text:'My denial list is sorted by date. I open the cheap ones first and now and then I miss a filing deadline.'},
{id:'T7',team:'Billing',bug:true,sev:'High',impact:'Patient balances are wrong on 11 accounts before statements run',next:'Reverse the duplicate postings before statements go out, then reject any remittance file that was already posted',text:'One payer\'s remittance posted twice and the balance is wrong on 11 patients.'},
{id:'T8',team:'Practice manager',theme:'queue',text:'I cannot tell which denials are our documentation and which are the payer. Everyone has a theory.'}];
const THEMES=[
{id:'doc',name:'Documentation gaps reach the claim',ids:['T1','T2'],impact:5,effort:3,
 hyp:'Details that decide the code, like the lesion count or the evidence for a separate visit, live in the note or in the biller\'s head, not in a field the claim is built from (T1, T2).',
 story:'As a biller, I want missing details flagged while the provider is still in the note, so that I am not phoning providers about claims that already went out.',
 ac:['A same-day visit and procedure with no modifier 25 is flagged, with the note text that supports or contradicts it','A destruction claim cannot be released until the lesion count is a number the provider has confirmed','A flag the provider resolves does not return on the same claim'],
 kpi:{name:'First-pass acceptance',base:pc(1-D2)+'%',target:pc(1-D1)+'% or better',how:'Share of claims the payer accepts on the first submission, split by cause of denial.',series:[pc(1-D2),pc(1-D2),pc(1-D2)+1,pc(1-D2)+3,pc(1-D2)+4,pc(1-D1)-1,pc(1-D1)]},
 slices:[['R1','Flag, do not fix','Show billers the gap and the note text behind it. Nothing changes without a person.'],['R2','Lesion count at sign-off','The provider confirms a pre-filled count. If the note gives no number, the field stays empty.'],['R3','Diagnosis specificity prompt','Ask once, inside the note, when a more specific diagnosis is likely available.']],
 uat:['A visit plus procedure with no modifier is flagged and shows the note text','A count the note does not state is left empty, never guessed','Provider confirmation takes under 30 seconds on a sample note','A resolved flag does not return']},
{id:'queue',name:'The denial queue has no priority and no cause',ids:['T6','T8'],impact:3,effort:2,
 hyp:'The queue sorts by date and hides the cause, so billers open cheap claims first and the practice cannot tell its own documentation problems from payer behavior (T6, T8).',
 story:'As a biller, I want denials sorted by dollars and filing deadline with a likely cause attached, so that I work the claims that matter before they expire.',
 ac:['The queue sorts by filing deadline, then dollars, and shows both','Each denial carries a likely cause taken from the remittance code and the note','A practice manager can see denials split by documentation and by payer'],
 kpi:{name:'Dollars recovered per biller hour',base:'$140',target:'$210',how:'Recovered dollars from resubmitted denials divided by logged biller hours, per week.',series:[140,140,146,160,178,195,210]},
 slices:[['R1','Sort by deadline and dollars','No new data needed. Billers confirm the order makes sense.'],['R2','Cause attached to each denial','Map remittance codes to plain causes, and link the note text where it applies.'],['R3','Practice view','A weekly split of denials by cause for the practice manager.']],
 uat:['The queue shows the claim closest to its filing deadline first','A denial shows a plain cause and the code behind it','A practice manager can filter by cause without asking billing','A claim past its deadline is flagged to the owner']},
{id:'cov',name:'Coverage changes are caught after the visit',ids:['T4'],impact:4,effort:2,
 hyp:'Eligibility is checked once, when the visit is booked, so a plan change in between is only found when the claim is denied (T4). One ticket so far, so I would check how often it happens, and whether an eligibility check already covers it, before building.',
 story:'As a front desk coordinator, I want a heads up at check-in when a patient\'s coverage may have changed, so that we fix it before the visit and not after.',
 ac:['Eligibility is re-checked at check-in for visits booked more than a week earlier','A changed or inactive plan shows on the check-in screen before the visit starts','The re-check result is saved on the claim'],
 kpi:{name:'Coverage denials per 1,000 claims',base:'about 12',target:'5 or fewer',how:'Count claims denied for coverage reasons, split by whether eligibility was re-checked in the last 7 days.',series:[12,12,11,9,8,6,5]},
 slices:[['R1','Check the size of the problem','Ask billing how often this happens and whether an existing eligibility check already runs at check-in.'],['R2','Re-check at check-in','Run the check again when the visit was booked more than a week ago.'],['R3','Alert on a changed plan','Tell the front desk before the patient is seen, and save the result on the claim.']],
 uat:['A visit booked 10 days ago is re-checked at check-in','A changed plan shows before the visit starts','The result is attached to the claim','A visit booked yesterday is not re-checked']},
{id:'setup',name:'New provider setup breaks claims',ids:['T5'],impact:3,effort:2,
 hyp:'A provider can start seeing patients before their billing record is complete, and the gap shows up as a clearinghouse rejection days later (T5). One ticket so far, so I would count how many rejections it causes before building.',
 story:'As a practice manager, I want a new provider\'s billing record checked before their first claim, so that nothing is rejected for missing setup.',
 ac:['A provider record without an NPI cannot be attached to a visit','The practice sees what is missing, in plain words, the day the provider is added','A claim never reaches the clearinghouse with a blank rendering provider'],
 kpi:{name:'Claims rejected for provider setup, per month',base:'about 6',target:'0',how:'Count clearinghouse rejections for provider fields, per month, from the rejection report.',series:[6,6,6,5,3,1,0]},
 slices:[['R1','Check the size of the problem','Count rejections for provider fields over the last quarter.'],['R2','Setup checklist before the first claim','NPI, taxonomy and payer enrollment status in one list.'],['R3','Stop it at entry','Block a visit from being billed under an incomplete provider record.']],
 uat:['A provider with no NPI is flagged on the day they are added','The checklist shows what is missing in plain words','A visit under an incomplete record cannot be billed','A complete record passes with no extra step']}];
const state={ran:false,approved:{},hold:{}};

/* ---------- claim desk ---------- */
const dot=$('#dot'),stat=$('#stat'),tk=$('#tickets'),th=$('#themes');
function setStat(t,run){stat.textContent=t;dot.className='dot'+(run?' run':'')}
const TAGNAME={doc:'Documentation',queue:'Denial queue',cov:'Coverage',setup:'Provider setup',bug:'Bug: fix track'};
function renderTickets(assign){tk.innerHTML=TICKETS.map(t=>{const x=assign&&assign[t.id];return `<div class="tk" id="tk-${t.id}"><b>${t.id}</b><div><small>${esc(t.team)}</small>${esc(t.text)}</div>${x?`<span class="tag${x==='bug'?' bug':''}">${esc(TAGNAME[x])}</span>`:''}</div>`}).join('')}
function classify(){const a={};TICKETS.forEach(t=>{a[t.id]=t.bug?'bug':t.theme});return a}
const score=t=>(t.ids.length*t.impact/t.effort*(t.boost||1));
const ranked=()=>[...THEMES].sort((a,b)=>score(b)-score(a));
function renderThemes(flip){
  const before={};if(flip)$$('.theme',th).forEach(e=>before[e.dataset.id]=e.getBoundingClientRect().top);
  const bugs=TICKETS.filter(t=>t.bug);
  th.innerHTML=(bugs.length?`<div class="theme fix"><div class="rank"><b>Now</b>fix track</div><h3>Bugs skip the roadmap</h3><p>Bugs get a severity and an owner the same day. They are handled outside the ranking.</p>${bugs.map(b=>`<div class="bugrow"><b>${b.id} &middot; ${esc(b.sev)}</b> ${esc(b.impact)}<small>Next: ${esc(b.next)}</small></div>`).join('')}</div>`:'')+ranked().map((t,i)=>`<div class="theme" data-id="${t.id}"><div class="rank"><b>${score(t).toFixed(1)}</b>priority</div>
  <h3>${esc(t.name)}</h3>
  <div class="meta"><span>${t.ids.length} ticket${t.ids.length>1?'s':''}: ${t.ids.join(', ')}</span><span>#${i+1} of ${THEMES.length}</span>${t.boost?'<span>Urgent: new providers Monday</span>':''}<span>Rule-based preview</span></div>
  <p>${esc(t.hyp)}</p>
  <ul>${t.ac.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>
  <p style="color:var(--ink);font-size:14.5px"><b style="font-weight:500">Story:</b> ${esc(t.story)}</p>
  <div class="steps"><span class="stp">Impact <button aria-label="Lower impact for ${esc(t.name)}" data-a="imp-" data-id="${t.id}">-</button><b>${t.impact}</b><button aria-label="Raise impact for ${esc(t.name)}" data-a="imp+" data-id="${t.id}">+</button></span><span class="stp">Effort <button aria-label="Lower effort for ${esc(t.name)}" data-a="eff-" data-id="${t.id}">-</button><b>${t.effort}</b><button aria-label="Raise effort for ${esc(t.name)}" data-a="eff+" data-id="${t.id}">+</button></span></div>
  <div class="gate">${state.approved[t.id]?'<span class="ok">Approved by me. Added to the roadmap.</span> <button class="pill ghost sm" data-a="undo" data-id="'+t.id+'">Undo</button>':state.hold[t.id]?'<span class="muted" style="font-size:14px">On hold: needs more evidence.</span> <button class="pill ghost sm" data-a="undo" data-id="'+t.id+'">Reopen</button>':`<button class="pill dark sm" data-a="ok" data-id="${t.id}">Approve</button><button class="pill ghost sm" data-a="hold" data-id="${t.id}">Hold</button>`}</div></div>`).join('')+'<p class="note">Priority = tickets x impact / effort. Impact and effort are my judgment calls, so change them and see the ranking move. A model can draft these write-ups, and I approve every item.</p>';
  if(flip&&!reduce)$$('.theme',th).forEach(e=>{const b=before[e.dataset.id];if(b==null)return;const d=b-e.getBoundingClientRect().top;if(Math.abs(d)>2){e.style.transition='none';e.style.transform=`translateY(${d}px)`;requestAnimationFrame(()=>{e.style.transition='';e.style.transform=''})}});
  renderRoad();renderKpis();
}
th.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const t=THEMES.find(x=>x.id===b.dataset.id),a=b.dataset.a;
  if(a==='imp+')t.impact=Math.min(5,t.impact+1);if(a==='imp-')t.impact=Math.max(1,t.impact-1);if(a==='eff+')t.effort=Math.min(5,t.effort+1);if(a==='eff-')t.effort=Math.max(1,t.effort-1);
  if(a==='ok'){state.approved[t.id]=1;delete state.hold[t.id]}if(a==='hold'){state.hold[t.id]=1;delete state.approved[t.id]}if(a==='undo'){delete state.approved[t.id];delete state.hold[t.id]}
  renderThemes(true)});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let running=false;
async function _run(){
  running=true;$('#run').disabled=true;
  th.innerHTML='';setStat('Reading each ticket...',true);renderTickets();
  const assign=classify();
  for(const t of TICKETS){const el=$('#tk-'+t.id);el.classList.add('hot');if(!reduce)await wait(380);const tag=document.createElement('span');tag.className='tag'+(assign[t.id]==='bug'?' bug':'');tag.textContent=TAGNAME[assign[t.id]]||'Unsorted';el.appendChild(tag);if(!reduce)await wait(120);el.classList.remove('hot')}
  state.ran=true;setStat('2 bugs to the fix track, 6 tickets into 4 themes. Approve, hold or re-rank each theme.',false);renderThemes();
  $$('.theme',th).forEach((e,i)=>{e.classList.add('off');setTimeout(()=>e.classList.remove('off'),reduce?0:i*180)});
  running=false;$('#run').disabled=false;$('#run').textContent='Run it again';
}
let runP=null;
function run(){if(runP)return runP;runP=_run().finally(()=>{runP=null});return runP}
$('#run').addEventListener('click',()=>{if(!running){state.ran=false;run()}});
renderTickets();

/* ---------- roadmap ---------- */
function renderRoad(){
  const el=$('#road');if(!state.ran){el.innerHTML=['Now','Next','Later'].map(c=>`<div class="col"><h4>${c}</h4><div class="empty">Open the claim desk and this fills in from the evidence.</div></div>`).join('');return}
  const r=ranked(),cols={Now:r.slice(0,1),Next:r.slice(1,3),Later:r.slice(3)};
  el.innerHTML=Object.keys(cols).map(c=>`<div class="col"><h4>${c}</h4>${cols[c].map(t=>`<div class="rc${state.approved[t.id]?' done':''}"><b style="font-weight:500">${esc(t.name)}</b><small>${esc(t.slices[0][1])}: ${esc(t.slices[0][2])}</small><small>${state.approved[t.id]?'Approved':state.hold[t.id]?'On hold':'Proposed, needs my review'} &middot; score ${score(t).toFixed(1)}</small></div>`).join('')||'<div class="empty">Nothing yet</div>'}</div>`).join('');
}
const rp=$('#replan');
function replan(){const t=THEMES.find(x=>x.id==='setup');const before=ranked().map(x=>x.name);t.boost=t.boost?0:4;renderThemes(true);const after=ranked();
  const n=$('#replannote');n.hidden=false;
  n.innerHTML=t.boost?`<h3 class="h3">Re-planned</h3><p class="muted" style="font-size:14px">"${esc(after[0].name)}" moves to Now because two providers start Monday and a rejected first claim is a bad first week for them. "${esc(before[0])}" moves down. Its first release is small and still ships next. I would also tell the affected teams today why the order changed, and what it costs them.</p>`:`<h3 class="h3">Back to the evidence-based order</h3><p class="muted" style="font-size:14px">With the urgent scenario removed, the ranking returns to tickets times impact over effort.</p>`;
  rp.textContent=t.boost?'Undo the change':'Priorities just changed'}
rp.addEventListener('click',()=>{if(!state.ran){run().then(replan)}else replan()});

/* ---------- discovery ---------- */
const FLOW={now:[['Provider signs the note'],['EHR sends the visit'],['Biller reads the note and picks codes',1],['Claim goes out'],['Denied weeks later',1],['Biller phones the provider',1],['Rework and resubmit',1]],
 want:[['Provider writes the note'],['Gaps flagged inside the note'],['Provider confirms one field'],['Coded and checked'],['Submitted and tracked']]};
const FKP={now:[['7','steps'],['1 in 7','claims reworked'],['30 days','encounter to paid']],want:[['5','steps'],['under 1 in 15','claims reworked'],['26 days','target']]};
function renderFlow(k){$('#flow').innerHTML=FLOW[k].map((s,i)=>`<span class="fs${s[1]?' pain':''}">${esc(s[0])}</span>${i<FLOW[k].length-1?'<span class="arrow">&rarr;</span>':''}`).join('');
 $('#flowkp').innerHTML=FKP[k].map(x=>`<div><strong>${esc(x[0])}</strong>${esc(x[1])}</div>`).join('')+'<p class="note" style="flex-basis:100%">Illustrative numbers. In real discovery I replace these with what users tell me and what the data shows.</p>'}
$('#flowtabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#flowtabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderFlow(b.dataset.f)});renderFlow('now');
const QS=[['Walk me through the last claim that came back.','I listen for the actual steps.'],['When a note is unclear, who do you ask?','That is who really decides the code.'],['What do you fix by hand that nobody sees?','Workarounds show where the tool falls short.'],['If you could change one thing this week?','This often points to a good first release.'],['How will we know it got better?','Their answer usually becomes the KPI.']];
$('#qs').innerHTML=QS.map(q=>`<div class="q">${esc(q[0])}<small>${esc(q[1])}</small></div>`).join('');

/* ---------- stakeholders ---------- */
const WHO=[['Providers','Want a note done fast.','The first release asks one question at sign-off, usually pre-filled. I need 20 minutes with two providers on real notes before it ships, and if it adds more than 30 seconds, it goes back.','Two providers for a short test.'],
['Billers','Want claims that are right the first time.','Release 1 flags the gap and shows the note text. Nothing changes without you. Tell me the five denials you rework most.','The five denials they rework most.'],
['Practice managers','Want one number they can trust.','Before building anything, I want to agree on what counts as a clean claim and where each number comes from, so we stop arguing about the dashboard.','Their definition of a clean claim, and the numbers from their last payer meeting.'],
['Engineering','Wants a small, stable scope.','Release 1 uses fields we already receive. No new connection work until we know which fields stop arriving. I would like to write the acceptance criteria together.','A review of the stories before the sprint.'],
['Compliance and security','Wants nothing guessed and nothing exposed.','Every suggestion traces to note text, a person confirms it, and test data is synthetic. Tell me what has to be logged before anything touches real patient data.','The logging and retention rules, early.']];
$('#who').innerHTML=WHO.map((w,i)=>`<button data-i="${i}" aria-pressed="${i===0}">${esc(w[0])}</button>`).join('');
function showWho(i){const w=WHO[i];$('#whobody').innerHTML=`<p class="lab">What they need</p><p style="font-size:15px;margin-bottom:12px">${esc(w[1])}</p><p class="lab">What I would say</p><p class="say">${esc(w[2])}</p><p class="lab">What I will ask for</p><p style="font-size:14.5px">${esc(w[3])}</p>`}
$('#who').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#who button').forEach(x=>x.setAttribute('aria-pressed',x===b));showWho(+b.dataset.i)});showWho(0);
const SCOPE=[[2,'Flag a visit plus procedure with no modifier 25','Billing'],[3,'Lesion count confirmation at sign-off','Providers'],[4,'Completeness alert per EHR connection','Integrations'],[5,'Denial queue sorted by dollars and deadline','Billing'],[6,'New provider setup checklist','Practice'],[7,'Eligibility re-check at check-in','Front desk'],[8,'Denial cause report for practice managers','Practice']];
function renderScope(){const w=+$('#weeks').value;$('#wk').textContent=w;$('#scope').innerHTML=SCOPE.map(s=>`<li class="${s[0]<=w?'':'out'}"><span>${esc(s[1])}</span><span class="muted">${s[0]<=w?'Week '+s[0]:'Not yet'}</span></li>`).join('');
 const n=SCOPE.filter(s=>s[0]<=w).length;$('#scopenote').textContent=n===0?'One week is too short to ship anything.':n<4?`By week ${w} we ship ${n} thing${n>1?'s':''}. I commit to what fits and say so early.`:`By week ${w} we ship ${n} of ${SCOPE.length}. I would flag the risk that the later items depend on feedback from the earlier ones.`}
$('#weeks').addEventListener('input',renderScope);renderScope();

/* ---------- requirements ---------- */
let rt='doc',rtab='s';const rchecks={};
function renderReq(){
  $('#reqtheme').innerHTML=THEMES.map(t=>`<button data-id="${t.id}" aria-pressed="${t.id===rt}">${esc(t.name)}</button>`).join('');
  const t=THEMES.find(x=>x.id===rt);let h='';
  if(rtab==='s')h=t.slices.map((s,i)=>`<div class="slice"><span class="n${i?' l':''}">${esc(s[0])}</span><div><b>${esc(s[1])}</b><p>${esc(s[2])}</p></div></div>`).join('')+`<p class="note">Each release stands on its own. I would stop after any release if the numbers say the problem is solved.</p>`;
  if(rtab==='st')h=`<div class="story"><b>${esc(t.story)}</b><ul>${t.ac.map(a=>`<li>${esc(a)}</li>`).join('')}</ul></div><div class="story"><b>Definition of done</b><ul><li>Acceptance criteria pass in UAT with real users</li><li>The KPI is being captured</li><li>Support and the affected team have been told what changed</li></ul></div>`;
  if(rtab==='u'){const c=rchecks[rt]||(rchecks[rt]=[]);const done=t.uat.filter((_,i)=>c[i]).length;h=`<div class="uat">${t.uat.map((u,i)=>`<label class="${c[i]?'c':''}"><input type="checkbox" data-i="${i}" ${c[i]?'checked':''}>${esc(u)}</label>`).join('')}</div><p class="note">${done} of ${t.uat.length} passed. I run this with the people who will use it.${done===t.uat.length?' Ready for release.':''}</p>`}
  $('#reqbody').innerHTML=h;$$('#reqtab button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===rtab));
}
$('#reqtheme').addEventListener('click',e=>{const b=e.target.closest('button');if(b){rt=b.dataset.id;renderReq()}});
$('#reqtab').addEventListener('click',e=>{const b=e.target.closest('button');if(b){rtab=b.dataset.t;renderReq()}});
$('#reqbody').addEventListener('change',e=>{if(e.target.matches('input')){(rchecks[rt]||(rchecks[rt]=[]))[+e.target.dataset.i]=e.target.checked;renderReq()}});
renderReq();

/* ---------- kpis ---------- */
function spark(s){const w=300,h=70,mx=Math.max(...s),mn=Math.min(...s),rg=(mx-mn)||1;const pts=s.map((v,i)=>[i*(w/(s.length-1)),6+(1-(v-mn)/rg)*(h-14)]);let d='M'+pts.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' L');return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" pathLength="1" style="--len:1"/></svg>`}
function renderKpis(){const g=$('#kpigrid');const r=ranked();g.innerHTML=r.map(t=>`<div class="card"><p class="lab">${esc(t.name)}</p><h3 class="h3" style="font-size:19px;margin:4px 0 4px">${esc(t.kpi.name)}</h3><p style="font-size:14px;margin-bottom:6px"><b style="font-weight:500">${esc(t.kpi.base)}</b> <span class="arrowline">to</span> <b style="font-weight:500">${esc(t.kpi.target)}</b></p>${spark(t.kpi.series)}<p class="arrowline">Illustrative target path over 12 weeks.</p><p class="note" style="margin-top:8px">How I would measure it: ${esc(t.kpi.how)}</p></div>`).join('')}
function animSparks(){$$('.spark').forEach(s=>{s.classList.remove('in');void s.getBoundingClientRect();requestAnimationFrame(()=>s.classList.add('in'))})}

/* ---------- ai: pipeline, confidence gate, note feature ---------- */
const PIPE=[['Step 1','Inputs',['Only synthetic text goes into anything in this sample. In real work, patient data stays in approved, logged systems under the agreements already in place.','I use only tools the company has approved.','I write down what the model saw, so a result can be reproduced.']],
['Step 2','AI drafts',['Codes, flags, summaries, first-draft stories and acceptance criteria.','An agent acts alone only where a mistake is cheap to find and cheap to undo.','I use it for research too, and I check what it finds.']],
['Step 3','I verify',['Every suggestion traces to text in the note. I recount the numbers myself.','The confidence score is checked each week against what billers actually correct.','If the model sounds more certain than the evidence, I say so.']],
['Step 4','A person decides',['Below the line, a person approves, edits or sends it back, and each decision is logged with a reason.','Anyone can see what an agent did and what a person decided.','A provider can always correct a pre-filled field.']]];
let pi=0;function renderPipe(){$('#pipe').innerHTML=PIPE.map((p,i)=>`<button data-i="${i}" aria-pressed="${i===pi}"><small>${p[0]}</small><b>${p[1]}</b></button>`).join('');$('#pipebody').innerHTML='<ul>'+PIPE[pi][2].map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>'}
$('#pipe').addEventListener('click',e=>{const b=e.target.closest('button');if(b){pi=+b.dataset.i;renderPipe()}});renderPipe();

const GT=(()=>{const R=rng(5),a=[];for(let i=0;i<400;i++){a.push({conf:Math.min(.995,.5+.5*Math.pow(R(),.45)),u:R()})}return a})();
const gs={t:.7,drift:false};
function gateStats(t,drift){const auto=GT.filter(x=>x.conf>=t);const wrong=auto.filter(x=>x.u>=x.conf-(drift?.1:0)).length;const rev=GT.length-auto.length;return{auto:auto.length,rev,wrong,mins:rev*2+wrong*15}}
function bestT(drift){let b=null;for(let t=50;t<=99;t++){const s=gateStats(t/100,drift);if(!b||s.mins<b.mins)b={t:t/100,mins:s.mins}}return b}
function renderGate(){
  const s=gateStats(gs.t,gs.drift),b=bestT(gs.drift),b0=bestT(false),b1=bestT(true);
  $('#gate').innerHTML=`<div class="grid g2" style="gap:20px"><div><p class="lab">Confidence line: <b style="color:var(--ink)">${gs.t.toFixed(2)}</b></p><input class="range" id="gline" type="range" min="0.5" max="0.99" step="0.01" value="${gs.t}" aria-label="Confidence line"><div class="tabs" style="margin-bottom:0"><button data-d="0" aria-pressed="${!gs.drift}">Model is well calibrated</button><button data-d="1" aria-pressed="${gs.drift}">Model is 10 points overconfident</button></div><p class="note">400 invented claim lines. A line sent out alone costs nothing if it is right and 15 biller minutes to repair if it is wrong. A line sent to review costs 2 minutes.</p></div>
  <div><div class="kpis4"><div><span class="big">${s.auto}</span><small>go out on their own</small></div><div><span class="big">${s.rev}</span><small>wait for a biller</small></div><div class="${s.wrong>25?'warn':''}"><span class="big">${s.wrong}</span><small>wrong lines that went out</small></div><div><span class="big">${s.mins}</span><small>biller minutes in total</small></div></div>
  <p class="verdict ${Math.abs(s.mins-b.mins)<=b.mins*.06?'ok':'no'}">${Math.abs(s.mins-b.mins)<=b.mins*.06?'Close to the cheapest line for this model.':'The cheapest line for this model is about '+b.t.toFixed(2)+', at '+b.mins+' minutes.'}</p></div></div>
  <div class="insight"><b>Why I would own this setting</b>With a calibrated model the cheapest line is about ${b0.t.toFixed(2)}. If the model drifts ten points overconfident, it moves to about ${b1.t.toFixed(2)}. Nobody notices the drift on a dashboard of accepted claims, so I would compare the score to what billers correct every week and move the line on purpose.</div>`}
$('#gate').addEventListener('input',e=>{if(e.target.id==='gline'){gs.t=+e.target.value;renderGate();const r=$('#gline');if(r)r.focus()}});
$('#gate').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b){gs.drift=b.dataset.d==='1';renderGate()}});
renderGate();

const NOTES=[['"AK x 14, face and scalp, LN2 to each, tolerated well. Return in 3 months."',[['Diagnosis','Actinic keratosis (L57.0). Sites: face, scalp'],['Procedure','Destruction of premalignant lesions, liquid nitrogen'],['Lesion count','14, stated in the note'],['Suggested codes','17000 plus 17003 with 13 units. A count of 15 or more would change this to 17004'],['Visit code','No separate evaluation described. No modifier 25 needed'],['Flags','None. Provider confirms the count']]],
['"Several AKs on both forearms treated with cryo. F/u 3 mo."',[['Diagnosis','Actinic keratosis (L57.0). Site: forearms, both'],['Procedure','Destruction of premalignant lesions, cryotherapy'],['Lesion count','Not stated. "Several" is not a number, so the field stays empty'],['Suggested codes','Cannot choose between 17000, 17003 and 17004 without a count'],['Visit code','No separate evaluation described'],['Flags','Missing lesion count. Provider confirms a number before sign-off']]],
['"New itchy rash on trunk x 2 wks, erythematous patches, started triamcinolone cream. Also froze 1 AK on left cheek."',[['Diagnosis','Rash (R21), which is nonspecific. Actinic keratosis (L57.0), left cheek'],['Procedure','Destruction of one premalignant lesion (17000)'],['Visit code','A separate rash evaluation is described, so modifier 25 on the visit looks supported. Biller confirms'],['Lesion count','1, stated in the note'],['Flags','Rash code is general. Ask the provider whether a more specific diagnosis is known']]]];
let ni=0;function renderNotes(){$('#notes').innerHTML=NOTES.map((n,i)=>`<button data-i="${i}" aria-pressed="${i===ni}">Note ${i+1}</button>`).join('');$('#notein').textContent=NOTES[ni][0];$('#fld').className='fld off';$('#fld').innerHTML=''}
$('#notes').addEventListener('click',e=>{const b=e.target.closest('button');if(b){ni=+b.dataset.i;renderNotes()}});renderNotes();
$('#struct').addEventListener('click',()=>{const f=$('#fld');f.innerHTML=NOTES[ni][1].map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('');f.className='fld off';requestAnimationFrame(()=>requestAnimationFrame(()=>f.className='fld'))});

/* ---------- cadence ---------- */
const PH=[['Days 1 to 30','Learn',['Sit beside billers and providers in two practices, and trace one claim from the note to the payment','Read a de-identified export of denials and remittances','Map each EHR and clearinghouse connection and its known gaps','Ship one small, visible fix'],'By day 30: a ranked backlog with evidence behind each item, and one small fix shipped.'],
['Days 31 to 60','First release',['Release 1 of the top theme to a few practices','Run UAT with the billers and providers who will use it','Capture the first-pass acceptance baseline before and after','Show progress weekly, including what did not work'],'By day 60: one release live, a measured before and after.'],
['Days 61 to 90','Next theme',['Add a completeness alert to every connection','Compare the confidence score with what billers correct, and move the line on purpose','Take the next theme through discovery to release','Bring leadership a roadmap with trade-offs stated plainly'],'By day 90: a roadmap leadership has reviewed, and a steady weekly rhythm.']];
$('#phases').innerHTML=PH.map(p=>`<div class="card ph"><small>${p[0]}</small><h3>${p[1]}</h3><ul>${p[2].map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="out">${esc(p[3])}</div></div>`).join('');

/* ---------- integration map ---------- */
const FIELDS=[
{id:'cnt',name:'Lesion count',claim:'Not a claim field. The count decides the procedure code (17000, 17003 or 17004) and the units on the service line (SV104).',
 ehr:[['A','A number on the procedure','Clean. Read it as a whole number.'],['B','Free text inside the procedure note','Needs extraction. A format change breaks it without any error.'],['C','A number for the first lesion only','Looks complete and is wrong for two or more lesions.'],['D','Not exported','Billers phone the practice. The product has to ask for it.']],
 watch:'Share of destruction claims with a confirmed count, per EHR per week. Alert when one EHR falls 10 points below its own four week average.',
 risk:'A wrong count gives the wrong code or units, and the payer underpays or denies.'},
{id:'mod',name:'Modifier 25 on the visit',claim:'A modifier on the visit line (SV101-3), telling the payer the visit was separate from the procedure.',
 ehr:[['A','A checkbox the provider sets on the visit line','Good, but ticked by habit. Check the note supports it.'],['B','Added later by a biller','No link to the note, so nobody can show the evidence.'],['C','Set by a rule when a visit and a procedure share a date','Fast, and the pattern payers audit.'],['D','Not captured','Has to be suggested from the note and confirmed by a person.']],
 watch:'Visit plus procedure claims with modifier 25 and no supporting note text, by provider and by payer.',
 risk:'A missing modifier gets a bundling denial (CARC 97). An unsupported one becomes an audit finding.'},
{id:'dx',name:'Diagnosis specificity',claim:'Diagnosis codes in the claim header (HI segments, loop 2300), pointed to from each service line (SV107).',
 ehr:[['A','Picked from a list at sign-off','Specific when the list is good.'],['B','Free text, coded by staff later','Coding depends on who reads the note.'],['C','Coded by the provider with a search box','Providers stop at the first match.'],['D','Filled by a template','Defaults to the general code.']],
 watch:'Share of claims with a general diagnosis where the note supports a more specific one.',
 risk:'A general code can fail a medical necessity review (CARC 50) on a procedure that needs a specific reason.'},
{id:'npi',name:'Rendering provider',claim:'The provider who did the work (NM1*82, with the NPI in NM109, loop 2310B).',
 ehr:[['A','A provider record with an NPI, synced nightly','Reliable once the record exists.'],['B','Typed by the practice at setup','Blank until someone remembers.'],['C','Taken from the login that signed the note','Wrong when staff sign for a provider.'],['D','Group NPI only','The individual is missing.']],
 watch:'New provider records without an NPI before their first claim, not after the first rejection.',
 risk:'The clearinghouse rejects the claim before the payer sees it.'}];
let fi=0;
function renderFields(){
  $('#ftabs').innerHTML=FIELDS.map((f,i)=>`<button data-i="${i}" aria-pressed="${i===fi}">${esc(f.name)}</button>`).join('');
  const f=FIELDS[fi];
  $('#fbody').innerHTML=`<p class="lab">Where it lives on the claim</p><p style="font-size:14.5px;margin:4px 0 14px">${esc(f.claim)}</p>
  <table class="tbl"><tr><th>Invented EHR</th><th style="text-align:left">How it arrives</th><th style="text-align:left">What it means for me</th></tr>${f.ehr.map(r=>`<tr><td>EHR ${r[0]}</td><td style="text-align:left">${esc(r[1])}</td><td style="text-align:left">${esc(r[2])}</td></tr>`).join('')}</table>
  <div class="grid g2" style="margin-top:14px"><div class="react" style="margin:0"><b style="font-weight:500">What goes wrong</b><br>${esc(f.risk)}</div><div class="react" style="margin:0"><b style="font-weight:500">What I would watch</b><br>${esc(f.watch)}</div></div>`}
$('#ftabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){fi=+b.dataset.i;renderFields()}});renderFields();
function renderDrift(){
  const W=760,H=200,pl=40,pr=30,pt=10,pb=26,cols={A:'#8d93b3',B:'#b0562b',C:'#6f86a8',D:'#9fb7a8'};
  const rate=(e,w)=>{const s=CL.filter(c=>c.ehr===e&&c.week===w);return s.length?s.filter(c=>!c.cnt).length/s.length:1};
  const X=w=>pl+(w-1)*((W-pl-pr)/7),Y=v=>pt+(1-(v-.4)/.6)*(H-pt-pb);
  let svg=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Share of claims arriving with a lesion count, by EHR and week" class="lc" style="max-height:230px">`;
  [.5,.75,1].forEach(v=>{svg+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(98,102,112,.18)"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end" fill="#777b89" font-size="10.5">${Math.round(v*100)}%</text>`});
  for(let w=1;w<=8;w++)svg+=`<text x="${X(w)}" y="${H-8}" text-anchor="middle" fill="#777b89" font-size="10.5">Wk ${w}</text>`;
  EHRS.forEach(e=>{const pts=[];for(let w=1;w<=8;w++)pts.push(X(w).toFixed(1)+','+Y(rate(e,w)).toFixed(1));svg+=`<polyline fill="none" stroke="${cols[e]}" stroke-width="${e==='B'?3:2}" stroke-linecap="round" stroke-linejoin="round" points="${pts.join(' ')}"/>`});
  svg+='</svg>';
  let alertWeek=null;for(let w=5;w<=8&&!alertWeek;w++){const base=mean([1,2,3,4].filter(k=>k<w).map(k=>rate('B',k)));if(rate('B',w)<base-.1)alertWeek=w}
  $('#drift').innerHTML=svg+`<div class="legend">${EHRS.map(e=>`<span><i style="background:${cols[e]}"></i>EHR ${e}</span>`).join('')}</div><p class="note">${alertWeek?`A ten point drop alert on EHR B would have fired in week ${alertWeek}. Without it, the practice finds out when payers start denying claims, which takes longer.`:'No week crosses a ten point drop in this sample.'} Weekly samples are small, so I would also alert on a run of two low weeks.</p>`}
renderDrift();

/* ---------- the case ---------- */
const STAGES=[['Note signed after the visit',1.8,1.6,'#c3c8dc'],['Coding and checks',2.6,1.2,'#5a5c72'],['Clearinghouse and acceptance',1.5,1.3,'#8d93b3'],['Payer adjudication',14,14,'#6f86a8'],['Denial rework and resubmission',6.4,4.2,'#b0562b'],['Patient balance and posting',3.3,3.3,'#9fb7a8']];
const TOT=i=>STAGES.reduce((s,x)=>s+x[i],0);
const cs={step:0,pick:null,split:'none',viewed:new Set(),plan:{},shown:false,verdict:null};
const STEPNAMES=['1  The ask','2  The data','3  The people','4  The plan','5  The pilot','6  The call'];
const PICKS=[['A','Hold every claim with a visit and a procedure for human review','Safe, and it slows everything down'],['B','Add modifier 25 automatically when a visit and a procedure share a date','One rule, fast to build'],['C','Hire two more billers to work the denials','They say they are underwater'],['D','Something else, or look first','Your call']];
const REACT={A:'Safe, and it would put a large share of claims in a queue. I would check how many of them are actually wrong first.',B:'Fast, and the one I would refuse. Payers look for modifier 25 added by rule, so a fix for some denials becomes an audit risk for all of them.',C:'Possible. It is also the slowest and most expensive option, so I would check where the denials come from before asking for headcount.',D:'Same. The question is where to look first.'};
const PICKNAME={A:'holding every claim',B:'adding the modifier automatically',C:'hiring two billers',D:'looking first'};
function hist(){
  const W=580,Hh=200,pad=24,nb=8,bw=(W-pad*2)/nb,key=cs.split==='none'?null:cs.split;
  const bins=[1,2,3,4,5,6,7,8].map(w=>DN.filter(c=>c.week===w));
  const mx=Math.max(...bins.map(b=>b.length));
  let svg=`<svg class="hist" viewBox="0 0 ${W} ${Hh+30}" width="100%" role="img" aria-label="Denied claims per week">`;
  bins.forEach((b,i)=>{const segs=key?[[b.filter(c=>c[key]).length,'#b0562b'],[b.filter(c=>!c[key]).length,'#c3c8dc']]:[[b.length,i<4?'#8d93b3':'#5a5c72']];
    let y=Hh;segs.forEach(([n,c])=>{const hh=n/mx*(Hh-24);y-=hh;svg+=`<rect x="${pad+i*bw+6}" y="${y}" width="${bw-12}" height="${Math.max(0,hh)}" rx="5" fill="${c}"/>`});
    svg+=`<text x="${pad+i*bw+bw/2}" y="${Hh+16}" text-anchor="middle">Wk ${i+1}</text><text x="${pad+i*bw+bw/2}" y="${y-6}" text-anchor="middle" style="fill:#333">${b.length}</text>`});
  svg+='</svg>';
  const L={none:`${CL.length} claims over eight weeks, ${DN.length} denied, grouped by week.`,m25:'<span><i style="background:#b0562b"></i>Visit and procedure sent without modifier 25</span>',cnt:'<span><i style="background:#b0562b"></i>Lesion count missing</span>',dx:'<span><i style="background:#b0562b"></i>Diagnosis too general for the procedure</span>'}[cs.split];
  return svg+`<div class="legend">${L}</div><div class="tabs" style="margin-bottom:0">${[['none','No split'],['m25','Modifier 25?'],['cnt','Lesion count?'],['dx','Diagnosis?']].map(x=>`<button data-split="${x[0]}" aria-pressed="${cs.split===x[0]}">${x[1]}${x[0]!=='none'&&cs.viewed.has(x[0])?' &#10003;':''}</button>`).join('')}</div>`}
function causeBars(){const r=[['Visit and procedure, no modifier 25',ST.sM],['Lesion count missing',ST.sC],['Diagnosis too general',ST.sD]];
  return `<div class="cb">${r.map(([l,v])=>`<div><span>${l}<b>${pc(v)}%</b></span><div class="t"><i style="width:${v*100}%"></i></div></div>`).join('')}</div><p class="note">Share of the ${ST.n} denied claims. Some had more than one cause, so it adds up past 100.</p>`}
const OPTS=[
 {k:'M',pts:2,t:'Flag a visit plus procedure with no modifier 25',d:'Shows the biller the note text that supports or contradicts it. A person decides.'},
 {k:'D',pts:1,t:'Prompt for a more specific diagnosis inside the note',d:'One question, asked once, when the note points to a specific diagnosis.'},
 {k:'L',pts:3,t:'Require the lesion count before the note is signed',d:'The provider confirms the count. Typed by hand, it adds over a minute to a note.'},
 {k:'P',pts:3,t:'Pre-fill the count from the note text',d:'Leaves the field empty when the note gives no number. The provider still confirms.',need:'L'},
 {k:'I',pts:2,t:'Alert when a field stops arriving from an EHR',d:'Watches completeness for each connection every week.'},
 {k:'H',pts:2,t:'Hold every visit plus procedure claim for review',d:'Safe and slow. Billers review all of them.'},
 {k:'A',pts:1,t:'Add modifier 25 automatically',d:'One rule. Removes the bundling denials.'}];
const cost=p=>OPTS.reduce((s,o)=>s+(p[o.k]?o.pts:0),0);
const friction=p=>(p.L?(p.P?18:70):0)+(p.D?10:0);
const reviews=p=>(p.M?95:0)+(p.H?350:0)+(p.I?5:0);
function denialAfter(p){const post=CL.filter(c=>c.week>=5);
  const still=c=>{if(!c.denied)return false;if(!c.flag)return true;
    const m=c.m25&&!(p.A||(p.M&&c.r2<.8)||(p.H&&c.r2<.9));
    const x=c.dx&&!((p.D&&c.r2<.6)||(p.H&&c.r2<.5));
    const n=c.cnt&&!((p.L&&p.P&&c.r2<.85)||(p.L&&!p.P&&c.r2<.7)||(p.I&&c.ehr==='B'&&c.r3<.7)||(p.H&&c.r2<.5));
    return m||x||n};
  return post.filter(still).length/post.length}
const MINE={M:1,L:1,P:1,I:1};
const PIL={};{PIL.before=D2;PIL.after=denialAfter(MINE)*1.15;PIL.cmpB=D2*1.02;PIL.cmpA=D2*.96;PIL.sec=20;PIL.rev=104}
function planOut(){const p=cs.plan,c=cost(p),f=friction(p),rv=reviews(p),d=denialAfter(p),over=c>10;
  const bad=p.A?'a':f>30?'f':rv>150?'r':'';
  return `<div class="meter"><span>Sprint points used</span><div class="t"><i style="width:${Math.min(100,c*10)}%;background:${over?'#b0562b':'var(--btn)'}"></i></div><b>${c} of 10</b></div>
  <div class="kpis4"><div><span class="big">${pc(d)}%</span><small>denial rate (now ${pc(D2)}%)</small></div><div class="${f>30?'warn':''}"><span class="big">+${f}s</span><small>seconds added per provider note (limit 30)</small></div><div class="${rv>150?'warn':''}"><span class="big">${rv}</span><small>biller reviews per 1,000 claims (limit 150)</small></div><div class="${p.A?'warn':''}"><span class="big">${p.A?'Risk':'Low'}</span><small>audit exposure</small></div></div>
  <p class="verdict ${over||bad?'no':c?'ok':''}">${over?'Over budget. Remove something.':bad==='a'?'Blind modifier 25 is an audit risk. Payers look for exactly this. Remove it.':bad==='f'?'This breaks the provider rule. Over a minute on every note will get skipped or guessed.':bad==='r'?'The review queue is bigger than billers can clear. Claims will wait.':c===0?'Pick what goes into the sprint.':'Fits the sprint. Providers stay under 30 seconds and the review queue stays small.'}</p>`}
function stackBar(i,label){const tot=TOT(i);return `<div class="stk"><span class="l">${label}<b>${tot.toFixed(1)} days</b></span><div class="t">${STAGES.map(s=>`<i style="width:${s[i]/tot*100}%;background:${s[3]}" title="${esc(s[0])}: ${s[i].toFixed(1)} days"></i>`).join('')}</div></div>`}
function renderCase(){
  $('#cstep').innerHTML=STEPNAMES.map((t,i)=>`<span class="${i===cs.step?'on':i<cs.step?'done':''}">${esc(t)}</span>`).join('');
  $('#cnext').textContent=cs.step===5?'See how I would run the rest of the job →':'Next →';
  let h='';
  if(cs.step===0){
    h=`<div class="grid g2"><div class="card"><p class="lab">Monday, 9:12am. A message from the practice manager</p>
    <div class="quote" style="font-size:15px">"Claims we used to get paid on the first try are coming back, and my billers are buried in rework. Is the system broken, or is it us? I need an answer before the payer meeting on Thursday."</div>
    <p class="lab" style="margin-top:14px">What the practice dashboard says</p><div class="dash"><div><span class="big">${pc(1-D2)}%</span><small>first-pass acceptance, last four weeks</small></div><div><span class="big" style="font-size:30px;color:#b0562b">down from ${pc(1-D1)}%</span><small>the four weeks before</small></div></div>
    <p class="note">Every compliance check stays.</p></div>
    <div class="card"><h3 class="h3">You have one sprint. What is your first move?</h3><p class="muted" style="font-size:13.5px;margin-bottom:12px">Pick one. I come back to it at the end.</p>
    ${PICKS.map(o=>`<button class="opt" data-pick="${o[0]}" aria-pressed="${cs.pick===o[0]}"><b style="font-weight:500">${o[1]}</b><small>${o[2]}</small></button>`).join('')}
    ${cs.pick?`<div class="react">${REACT[cs.pick]}</div>`:''}</div></div>`}
  if(cs.step===1){const all=['m25','cnt','dx'].every(k=>cs.viewed.has(k));const left=3-['m25','cnt','dx'].filter(k=>cs.viewed.has(k)).length;
    h=`<div class="card" style="margin-bottom:16px"><p class="lab">Before any dashboard, I read three denied claims</p><div class="grid g3" style="gap:10px;margin-top:8px">
    <div class="quote" style="margin:0"><b style="font-weight:500">Visit and freezing, same day.</b> Denied as bundled. The note describes a new rash that was evaluated separately, and the modifier was never added.</div>
    <div class="quote" style="margin:0"><b style="font-weight:500">Destruction of many lesions.</b> Paid as a single lesion. The note says "multiple AKs" and the count never reached the claim.</div>
    <div class="quote" style="margin:0"><b style="font-weight:500">Procedure, medical necessity.</b> Denied. The claim carries a general skin diagnosis and the note supports a specific one.</div></div>
    <p class="note">Three denials, three different causes. Three claims are too few to go on, so I look at all of them, and I ask for the payer remittances to confirm each reason.</p></div><div class="grid g2" style="grid-template-columns:1.35fr 1fr"><div class="card"><p style="font-size:14.5px;margin-bottom:10px">Denials rose from <b>${pc(D1)}%</b> of claims to <b>${pc(D2)}%</b>, and the rise starts in week 5. The early weeks look steady, so an average would hide it. Split the denials to see what is behind them.</p>${hist()}</div>
    <div class="card">${all?`<h3 class="h3">Three different problems</h3>${causeBars()}<div class="insight"><b>What the data says</b>The modifier and diagnosis gaps were always there at a low level. The lesion count gap began in week 5, and ${pc(ST.cB)}% of those denials came from one EHR connection. No single fix covers all three, and holding every claim would not repair the connection.</div>`:`<h3 class="h3">What is behind the denials?</h3><p class="muted" style="font-size:14px">Try each split on the chart. ${cs.viewed.size?'':'Start with "Lesion count?"'}</p><div class="lock">${left} split${left===1?'':'s'} left to unlock the summary.</div>`}</div></div>`}
  if(cs.step===2){
    h=`<div class="grid g2"><div class="card"><p class="lab">What I would hear sitting with each group</p>
    <div class="quote">"I put the lesion count in my note. I am not going to click through six more fields for every patient."<small>Provider</small></div>
    <div class="quote">"Half my morning is adding the same modifier and phoning providers for a number that is already in the note."<small>Biller</small></div>
    <div class="quote">"I do not care why. I care that cash is slower and I cannot explain it to the owners."<small>Practice manager</small></div>
    <div class="quote">"That EHR changed how it sends procedure notes on the 4th. Nothing told us a field had stopped arriving."<small>Integrations engineer</small></div>
    <div class="quote">"Anything that suggests a code has to show where in the note it came from."<small>Compliance lead</small></div></div>
    <div class="card"><h3 class="h3">Where they pull against each other</h3><p style="font-size:14.5px;margin-bottom:12px">Providers are measured on patients seen, so every extra field costs them. Billers are measured on clean claims. Compliance is measured on being right under audit. Each has a point.</p>
    <div class="react"><b style="font-weight:500">My rule going in:</b> nothing we build adds more than 30 seconds to a provider's note, and nothing writes a clinical fact the note does not contain. Past that, people work around it, or worse, trust it.</div>
    <div class="react"><b style="font-weight:500">One thing I asked for on day one:</b> the payer remittances behind each denial. Billing said the export would take a few weeks. I continued with the data I had, and I treated every cause as a hypothesis until the remittances confirmed it.</div></div></div>`}
  if(cs.step===3){
    h=`<div class="grid g2"><div class="card"><h3 class="h3">Ten points of sprint. Build your plan.</h3><p class="muted" style="font-size:13.5px;margin-bottom:10px">The numbers come from a simple model on the invented data above. Treat them as rough.</p>
    ${OPTS.map(o=>{const dis=o.need&&!cs.plan[o.need];return `<button class="opt sm tog" data-opt="${o.k}" aria-pressed="${!!cs.plan[o.k]}" ${dis?'disabled':''}><span class="pts">${o.pts}</span><b style="font-weight:500">${o.t}</b><small>${o.d}${dis?' Needs the count requirement first.':''}</small></button>`}).join('')}
    <div class="opt sm tog" style="opacity:.6;cursor:default"><span class="pts">-</span><b style="font-weight:500">Hire two billers</b><small>Not sprint work. Needs budget, and new billers take about two months to ramp up.</small></div></div>
    <div class="card"><div id="planout">${planOut()}</div><div class="row" style="margin-top:12px"><button class="pill dark sm" id="mine">Show me what I would pick</button></div>
    ${cs.shown?`<div class="react"><b style="font-weight:500">Modifier flag, count requirement with pre-fill, and the connection alert. Ten points.</b> The count requirement addresses the biggest cause, and typed by hand it costs providers over a minute a note, so the pre-fill is required. The connection alert is cheap and stops the same failure from repeating on another field. I left out the automatic modifier and the full hold. The automatic modifier trades a denial problem for an audit problem, and the full hold buries billers. The diagnosis prompt is first up next sprint.</div>`:''}</div></div>`}
  if(cs.step===4){
    h=`<div class="grid g2"><div class="card"><h3 class="h3">Four weeks, a few practices, next to similar practices that changed nothing</h3>
    <table class="tbl"><tr><th></th><th>Before</th><th>After</th></tr>
    <tr><td>Denial rate, pilot practices</td><td>${pc(PIL.before)}%</td><td><b>${pc(PIL.after)}%</b></td></tr>
    <tr><td>Denial rate, comparison practices</td><td>${pc(PIL.cmpB)}%</td><td>${pc(PIL.cmpA)}%</td></tr>
    <tr><td>Extra seconds per provider note</td><td>0</td><td>+${PIL.sec}</td></tr>
    <tr><td>Biller reviews per 1,000 claims</td><td>0</td><td>${PIL.rev}</td></tr></table>
    <p class="note">The comparison practices also improved slightly, likely seasonal. The real effect is the gap between the two groups. Results came in a bit below the model.</p>
    <p class="lab" style="margin-top:14px">Guardrail: providers changing the pre-filled lesion count</p>
    <div class="wk">${[4,5,14,5].map((v,i)=>`<div><i style="height:${v*7}px;background:${v>8?'#b0562b':'#8d93b3'}"></i><span>Wk ${i+1}</span><b>${v}%</b></div>`).join('')}</div>
    <p class="note">Week three jumped. The pre-fill was reading "several" as a number, and providers were correcting it. We changed it to leave the field empty unless the note gives a number, and the rate fell back to 5%.</p></div>
    <div class="card"><h3 class="h3">Then the full timeline I asked for showed up</h3><p style="font-size:14.5px;margin-bottom:12px">Encounter to paid, in days, averaged over all claims.</p>
    ${stackBar(1,'Before')}${stackBar(2,'After the pilot')}
    <div class="legend" style="flex-direction:column;gap:6px;margin-top:10px">${STAGES.map(s=>`<span><i style="background:${s[3]}"></i>${esc(s[0])}: ${s[1].toFixed(1)} → ${s[2].toFixed(1)}</span>`).join('')}</div>
    <p style="font-size:14.5px;margin:12px 0 8px">Denials fell and rework shrank. Payer adjudication is about two weeks and nobody on our side controls it, so it caps how much faster cash can arrive.</p>
    <h3 class="h3" style="font-size:16px;margin-top:12px">So, did it work?</h3>
    ${[['y','Yes. Denials fell a lot. Roll it out.'],['n','No. Cash barely moved. Roll it back.'],['p','Partly.']].map(o=>`<button class="opt sm" data-v="${o[0]}" aria-pressed="${cs.verdict===o[0]}">${o[1]}</button>`).join('')}
    ${cs.verdict?`<div class="react">${{y:'Denials did fall, and the full timeline moved by about four days, which is real money. It is also not the whole story: most of the wait is the payer.',n:'Cash moved about four days, the changes were cheap, providers accept them, and rework dropped. Rolling it back loses all of that.',p:'That is where I land too.'}[cs.verdict]} <b style="font-weight:500">My read: keep it, and measure days from encounter to paid from now on.</b> The next gains are in the connections, the denial queue and coverage checks.</div>`:''}</div></div>`}
  if(cs.step===5){
    h=`<div class="grid g2"><div class="card memo"><p class="lab">What I would send the practice manager and my own manager</p><h3 class="h3" style="font-size:19px;margin:4px 0 6px">Keep the flags and the confirmation step. Make first-pass acceptance the goal. Watch the connections, not only the claims.</h3>
    <h4>What we learned</h4><p>Denials fell from ${pc(PIL.before)}% to ${pc(PIL.after)}% in the pilot practices against ${pc(PIL.cmpB)}% to ${pc(PIL.cmpA)}% in the comparison group. Providers lose about ${PIL.sec} seconds a note. Encounter to paid improved from ${TOT(1).toFixed(1)} to ${TOT(2).toFixed(1)} days, because payer adjudication is about two weeks of it.</p>
    <h4>What I would do next</h4><ul><li>Put a completeness alert on every field of every EHR connection, so a field that stops arriving is caught in the week it happens.</li><li>Sort the denial queue by filing deadline and dollars, with a plain cause on each denial.</li><li>Re-check eligibility at check-in when a visit was booked more than a week earlier.</li><li>Check a new provider's billing record before their first claim.</li><li>Compare the model's confidence to what billers correct every week, and move the line on purpose.</li></ul>
    <h4>What I would tell the practice</h4><p>What happened to each of the three denied claims, what changed, and that a missing field now raises an alert the week it stops arriving.</p>
    <h4>What I would measure</h4><ul><li>First-pass acceptance, and days from encounter to paid over a full quarter</li><li>Guardrails: seconds added per provider note, biller reviews per 1,000 claims, provider changes to pre-filled fields</li></ul>
    <h4>What I would do differently</h4><p>Push harder for the payer remittances in the first week, before choosing what to fix.</p></div>
    <div class="card"><h3 class="h3">${cs.pick?`At the start you went with ${PICKNAME[cs.pick]}.`:'You skipped the first question.'}</h3><p class="muted" style="font-size:14px;margin-bottom:14px">${{A:'Holding every claim would have put about 350 of every 1,000 claims in a queue to catch the few that are wrong, and it would not have repaired the connection that was dropping the count.',B:'The automatic modifier fixes one of three causes and creates an audit risk. It also hides the evidence problem, because nobody checks the note any more.',C:'Two more billers would clear denials faster and leave every cause in place. The causes were upstream of the billers.',D:'Looking first found three causes and one connection that had quietly stopped sending a field.'}[cs.pick]||'You can go back and pick one.'}</p>
    <p style="font-size:15px;margin-bottom:14px">All of this data is invented. Your real numbers will differ, and I want to see them in my first week.</p>
    <div class="row"><button class="pill dark sm" id="copymemo">Copy the memo</button><a class="pill white sm" href="mailto:elenaraya.hi@gmail.com?subject=Where%20your%20case%20is%20wrong">Tell me where I am wrong</a></div><p class="note" id="copied"></p></div></div>`}
  $('#cbody').innerHTML=h;
}
function memoText(){return `Keep the flags and the confirmation step. Make first-pass acceptance the goal. Watch the connections, not only the claims.\n\nWhat we learned: denials fell from ${pc(PIL.before)}% to ${pc(PIL.after)}% in the pilot practices against ${pc(PIL.cmpB)}% to ${pc(PIL.cmpA)}% in the comparison group. Providers lose about ${PIL.sec} seconds a note. Encounter to paid improved from ${TOT(1).toFixed(1)} to ${TOT(2).toFixed(1)} days, because payer adjudication is about two weeks of it.\n\nNext: a completeness alert on every field of every EHR connection. Denial queue sorted by filing deadline and dollars with a plain cause. Eligibility re-check at check-in. A new provider's billing record checked before their first claim. Weekly comparison of model confidence with billers' corrections.\n\nFor the practice: what happened to each of the three denied claims, what changed, and that a missing field now raises an alert the week it stops arriving.\n\nMeasure: first-pass acceptance and days from encounter to paid over a full quarter. Guardrails: seconds added per provider note, biller reviews per 1,000 claims, provider changes to pre-filled fields.\n\nAll numbers are invented for illustration.`}
function caseStep(n){cs.step=Math.max(0,Math.min(5,n));renderCase()}
$('#cbody').addEventListener('click',e=>{
  const p=e.target.closest('[data-pick]');if(p){cs.pick=p.dataset.pick;renderCase();return}
  const s=e.target.closest('[data-split]');if(s){cs.split=s.dataset.split;cs.viewed.add(cs.split);renderCase();return}
  const o=e.target.closest('[data-opt]');if(o&&!o.disabled){const k=o.dataset.opt;cs.plan[k]=!cs.plan[k];if(k==='L'&&!cs.plan.L)cs.plan.P=false;renderCase();return}
  const v=e.target.closest('[data-v]');if(v){cs.verdict=v.dataset.v;renderCase();return}
  if(e.target.id==='mine'){cs.shown=true;cs.plan={...MINE};renderCase();return}
  if(e.target.id==='copymemo'){const ok=()=>{$('#copied').textContent='Copied.'},no=()=>{$('#copied').textContent='Could not copy here, but you can select the text.'};try{navigator.clipboard.writeText(memoText()).then(ok).catch(no)}catch(x){no()}}
});
$('#cnext').onclick=()=>{if(cs.step===5)go('integrations');else caseStep(cs.step+1)};
$('#cback').onclick=()=>{if(cs.step===0)go('overview');else caseStep(cs.step-1)};
renderCase();

/* ---------- sample data download ---------- */
const lesionOf=c=>c.cnt?'':String(1+Math.floor(c.r3*18));
const SQL=`select ehr as connection,
       week,
       count(*) as claims,
       round(100.0 * sum(case when lesion_count is not null then 1 else 0 end) / count(*)) as pct_with_count
from claims
where ehr = 'B'
group by ehr, week
order by week;`;
function csvText(){return 'claim_id,week,ehr,lesion_count,modifier_25_missing,diagnosis_general,denied\n'+CL.map((c,i)=>[i+1,c.week,c.ehr,lesionOf(c),+c.m25,+c.dx,+c.denied].join(',')).join('\n')+'\n'}
function sqlRows(){const r=[];for(let w=1;w<=8;w++){const s=CL.filter(c=>c.ehr==='B'&&c.week===w);r.push([w,s.length,Math.round(100*s.filter(c=>!c.cnt).length/s.length)])}return r}

/* ---------- spec ---------- */
const SPEC=[
['Problem',()=>`<p class="lab">The problem</p><p style="font-size:14.5px;margin:4px 0 12px">A field can stop arriving from an EHR connection without raising any error. The practice finds out from denials, weeks later.</p>
<p class="lab">Goal</p><p style="font-size:14.5px;margin:4px 0 12px">Notice within one day, for each connection and each field. Today it takes weeks.</p>
<p class="lab">Who uses it</p><p style="font-size:14.5px;margin:4px 0 12px">Integrations engineers get the alert. Billers see a banner on the affected claims. The weekly client report reads the same numbers.</p>
<p class="lab">Out of scope for version 1</p><p style="font-size:14.5px;margin:4px 0">Repairing the data, blocking claims, and payer-specific rules.</p>`],
['Data model',()=>`<pre class="code">create table field_completeness (
  connection_id   text    not null,
  field_name      text    not null,   -- 'lesion_count', 'modifier_25', 'rendering_npi'
  service_date    date    not null,
  claims_total    integer not null,
  claims_present  integer not null,
  primary key (connection_id, field_name, service_date)
);</pre><p style="font-size:14.5px">A nightly rollup from claim lines at intake. Alerts and the client report read the same table, so they cannot disagree, and no patient data leaves the intake tables.</p>`],
['Interface',()=>`<pre class="code">GET /v1/connections/{id}/completeness?field=lesion_count&amp;from=2026-10-01
-> [{ "week": "2026-W41", "present_rate": 0.99, "baseline": 0.99 }, ...]

event completeness.drop
  { connection_id, field, rate, baseline, first_seen }</pre><p style="font-size:14.5px">Alerts are keyed by connection, field and week, so a retry never sends a second one. Only one alert is open per connection and field at a time.</p>`],
['Rules and scope',()=>`<ul class="plain"><li>Fire when the rolling seven day rate is more than 10 points under the connection's own four week baseline, with at least 20 claims in the window.</li><li>Also fire on two low weeks in a row, because small practices have small samples.</li><li>High severity for fields that decide the code or units, such as lesion count. Medium for the rest.</li><li>Version 1 covers lesion count, modifier 25 and rendering provider.</li><li>Trade-off: a daily window is noisy at low volume, so version 1 uses a rolling seven days evaluated daily. I would revisit it after a month of real alerts.</li><li>Open questions: which connections report the service date and which only the received date, and who is on call for a High alert.</li></ul>`],
['The query',()=>`<p style="font-size:14.5px;margin-bottom:6px">The query behind the chart above, run on the sample claims.</p><pre class="code">${esc(SQL)}</pre>
<table class="tbl"><tr><th>week</th><th>claims</th><th>pct_with_count</th></tr>${sqlRows().map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>
<div class="row" style="margin-top:12px"><button class="pill white sm" id="csvbtn">Download the sample claims (CSV)</button><span class="note" style="margin:0" id="csvnote">520 invented claims, ready to open in a spreadsheet.</span></div>`]];
let si=0;
function renderSpec(){$('#stabs').innerHTML=SPEC.map((s,i)=>`<button data-i="${i}" aria-pressed="${i===si}">${esc(s[0])}</button>`).join('');$('#sbody').innerHTML=SPEC[si][1]()}
$('#stabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){si=+b.dataset.i;renderSpec()}});
$('#sbody').addEventListener('click',e=>{if(e.target.id==='csvbtn'){try{const u=URL.createObjectURL(new Blob([csvText()],{type:'text/csv'})),a=document.createElement('a');a.href=u;a.download='sample-claims.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);$('#csvnote').textContent='Downloaded.'}catch(x){$('#csvnote').textContent='Could not start the download here.'}}});
renderSpec();

/* ---------- a week on site ---------- */
const DAYS=[
['Monday','Sit and watch',['Interview the front desk, two billers and one provider, 45 minutes each','Follow one claim from check-in to payment, with a biller beside me','Ask what they fix by hand that nobody sees'],'A one-page map of how billing really works here, in their words.'],
['Tuesday','Map and connect',['Draw today\'s workflow with the practice manager','List the fields we need from their EHR and who owns each one','Connect in a test setup and check each field against ten past visits'],'A connection checklist. Each field is present, partial or missing.'],
['Wednesday','Configure and test',['Agree in writing what counts as a clean claim and when modifier 25 applies','Run a month of past, de-identified claims through and compare with what was paid','Review every difference with a biller and mark it ours, theirs or unclear'],'A list of differences, each with an owner.'],
['Thursday','Train',['Thirty minutes per role: providers see the one confirmation, billers see the review queue, the manager sees the weekly report','Each person does one real task without help, and I note where they stall','Leave a one-page guide for each role'],'Everyone has done one real task, and each role has a guide.'],
['Friday','Go live',['Walk the go-live check with the practice manager','Name one contact at the practice and one on our side','Plan daily checks for the first three days, and a way back to manual billing within an hour'],'A written go-live decision, signed off with the practice.']];
let di=0;
function renderDays(){$('#days').innerHTML=DAYS.map((d,i)=>`<button data-i="${i}" aria-pressed="${i===di}"><small>${esc(d[0])}</small><b>${esc(d[1])}</b></button>`).join('');
  const d=DAYS[di];$('#daybody').innerHTML=`<h3 class="h3">${esc(d[0])}: ${esc(d[1])}</h3><ul class="plain" style="margin-bottom:12px">${d[2].map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="react"><b style="font-weight:500">Output:</b> ${esc(d[3])}</div>`}
$('#days').addEventListener('click',e=>{const b=e.target.closest('button');if(b){di=+b.dataset.i;renderDays()}});renderDays();
const GOLIVE=['Every required field is present on a sample of 50 past claims','What counts as a clean claim is agreed in writing','Each role has done one real task without help','One named contact at the practice and one on our side','Claims can go back to manual billing within an hour','The weekly report has been reviewed with the practice manager'];
const glc=[];
function renderGoLive(){$('#golive').innerHTML=GOLIVE.map((g,i)=>`<label class="${glc[i]?'c':''}"><input type="checkbox" data-i="${i}" ${glc[i]?'checked':''}>${esc(g)}</label>`).join('');
  const n=GOLIVE.filter((_,i)=>glc[i]).length,open=GOLIVE.filter((_,i)=>!glc[i]);
  $('#goverdict').innerHTML=`<p class="verdict ${n===GOLIVE.length?'ok':n?'no':''}">${n===GOLIVE.length?'Ready. We go live Monday, with daily checks for three days.':n?`Not yet. ${open.length} open: ${esc(open[0].toLowerCase())}${open.length>1?' and '+(open.length-1)+' more':''}. I would rather move the date than go live on a guess.`:'Tick what is true. Anything open moves the date, not the standard.'}</p>`}
$('#golive').addEventListener('change',e=>{if(e.target.matches('input')){glc[+e.target.dataset.i]=e.target.checked;renderGoLive()}});renderGoLive();

/* ---------- client report ---------- */
let rm='w',rw=8;
const wkStats=w=>{const s=CL.filter(c=>c.week===w),d=s.filter(c=>c.denied);return{n:s.length,d:d.length,fp:1-d.length/s.length,m25:d.filter(c=>c.m25).length,cnt:d.filter(c=>c.cnt).length,dx:d.filter(c=>c.dx).length,cntB:d.filter(c=>c.cnt&&c.ehr==='B').length}};
const rangeStats=(a,b)=>{const s=CL.filter(c=>c.week>=a&&c.week<=b),d=s.filter(c=>c.denied);return{n:s.length,d:d.length,fp:1-d.length/s.length,m25:d.filter(c=>c.m25).length,cnt:d.filter(c=>c.cnt).length,dx:d.filter(c=>c.dx).length}};
function actionText(x){const top=[['cnt',x.cnt],['m25',x.m25],['dx',x.dx]].sort((a,b)=>b[1]-a[1])[0];
  if(!top[1])return 'Nothing needs your attention this week.';
  return {cnt:`${x.cnt} denied claims are missing a lesion count. We are tracing it to one EHR connection and fixing it with the vendor. Nothing is needed from your team yet.`,m25:`${x.m25} visit and procedure claims went out without modifier 25. Billers have the supporting note text in the review queue.`,dx:`${x.dx} claims used a diagnosis that was too general. Providers will see one prompt in the note.`}[top[0]]}
function repChart(sel){const W=420,H=120,pl=30,pr=10,pt=10,pb=22,xs=w=>pl+(w-1)*((W-pl-pr)/7),ys=v=>pt+(1-(v-.75)/.25)*(H-pt-pb);
  const pts=[1,2,3,4,5,6,7,8].map(w=>[xs(w),ys(Math.max(.75,wkStats(w).fp))]);
  let svg=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="First-pass acceptance by week">`;
  [.8,.9,1].forEach(v=>{svg+=`<line x1="${pl}" x2="${W-pr}" y1="${ys(v)}" y2="${ys(v)}" stroke="rgba(98,102,112,.18)"/><text x="${pl-5}" y="${ys(v)+4}" text-anchor="end" fill="#777b89" font-size="10">${Math.round(v*100)}%</text>`});
  svg+=`<polyline fill="none" stroke="#5a5c72" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" points="${pts.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ')}"/>`;
  pts.forEach((p,i)=>{const on=sel==='m'?true:i+1===sel;svg+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${on&&sel!=='m'?6:3}" fill="${on&&sel!=='m'?'#b0562b':'#5a5c72'}"/><text x="${p[0].toFixed(1)}" y="${H-6}" text-anchor="middle" fill="#777b89" font-size="10">${i+1}</text>`});
  return svg+'</svg>'}
function renderReport(){
  $$('#reptabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===rm));
  $('#repsel').style.display=rm==='w'?'flex':'none';
  let h='';
  if(rm==='w'){const x=wkStats(rw),p=rw>1?wkStats(rw-1):null,dlt=p?Math.round((x.fp-p.fp)*100):0;
    h=`<p class="lab">Sample Dermatology Group, week ${rw}</p><div class="dash"><div><span class="big">${pc(x.fp)}%</span><small>first-pass acceptance</small></div>${p?`<div><span class="big" style="font-size:30px;color:${dlt<0?'#b0562b':'var(--ok)'}">${dlt>0?'+':''}${dlt} pts</span><small>against the week before</small></div>`:''}</div>
    ${repChart(rw)}
    <p class="lab" style="margin-top:12px">Why claims were denied this week (${x.d} of ${x.n})</p>
    <div class="cb">${[['Lesion count missing',x.cnt],['Visit and procedure, no modifier 25',x.m25],['Diagnosis too general',x.dx]].map(([l,v])=>`<div><span>${l}<b>${v}</b></span><div class="t"><i style="width:${x.d?v/x.d*100:0}%"></i></div></div>`).join('')}</div>
    <div class="react"><b style="font-weight:500">What to do:</b> ${esc(actionText(x))}</div>`}
  else{const a=rangeStats(1,4),b=rangeStats(5,8),dl=Math.round((b.fp-a.fp)*100);
    h=`<p class="lab">Sample Dermatology Group, month over month</p><div class="dash"><div><span class="big">${pc(b.fp)}%</span><small>first-pass acceptance, last four weeks</small></div><div><span class="big" style="font-size:30px;color:${dl<0?'#b0562b':'var(--ok)'}">${dl>0?'+':''}${dl} pts</span><small>against the four weeks before</small></div></div>
    ${repChart('m')}
    <table class="tbl"><tr><th>Denied claims</th><th>Weeks 1 to 4</th><th>Weeks 5 to 8</th></tr><tr><td>Lesion count missing</td><td>${a.cnt}</td><td>${b.cnt}</td></tr><tr><td>Visit and procedure, no modifier 25</td><td>${a.m25}</td><td>${b.m25}</td></tr><tr><td>Diagnosis too general</td><td>${a.dx}</td><td>${b.dx}</td></tr></table>
    <div class="react"><b style="font-weight:500">For the owners:</b> acceptance moved ${dl} points. The change comes from one cause, lesion counts that stopped arriving from one connection. Modifier and diagnosis gaps are steady. The fix is under way, and next month's report will show whether it held.</div>`}
  $('#repbody').innerHTML=h;$('#repwkn').textContent=rw}
$('#reptabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){rm=b.dataset.m;renderReport()}});
$('#repwk').addEventListener('input',e=>{rw=+e.target.value;renderReport()});
renderReport();

/* ---------- shell: routing, rail, pager ---------- */
const MODS=[['overview','Welcome'],['case','The Case'],['integrations','Integration map'],['desk','Claim desk'],['roadmap','Roadmap'],['discovery','Discovery'],['onboard','A week on site'],['align','Stakeholders'],['requirements','Requirements'],['kpis','KPIs'],['report','Client report'],['ai','AI, responsibly'],['cadence','First 90 days'],['wrap','Wrap-up']];
const seen=new Set([0]);let cur=0;
$('#rail').innerHTML=MODS.map((m,i)=>`<button data-go="${m[0]}" data-i="${i}" aria-current="${i===0}"><span class="n">${i+1}</span>${esc(m[1])}</button>`).join('');
$$('.mod').forEach(m=>{const id=m.id.slice(2);const i=MODS.findIndex(x=>x[0]===id);if(i>0){const h=document.createElement('div');h.className='mhead';h.innerHTML=`<span class="step">${i===1?'The centerpiece':'Part '+(i-1)+' of '+(MODS.length-2)}</span><h2>${esc(m.dataset.title)}</h2><p>${esc(m.dataset.sub)}</p>`;m.prepend(h)}});
function go(id){
  const i=MODS.findIndex(m=>m[0]===id);if(i<0)return;
  cur=i;seen.add(i);document.body.classList.toggle('oncase',id==='case');
  $$('.mod').forEach(m=>m.classList.toggle('on',m.id==='m-'+id));
  $$('#rail button').forEach((b,j)=>{b.setAttribute('aria-current',j===i);b.classList.toggle('seen',seen.has(j)&&j!==i)});
  $('#back').style.visibility=i?'visible':'hidden';$('#next').style.visibility=i<MODS.length-1?'visible':'hidden';
  $('#pg').textContent=`${i+1} of ${MODS.length}`;
  history.replaceState(null,'','#'+id);scrollTo({top:0,behavior:reduce?'auto':'smooth'});
  if(id==='case')renderCase();
  if(id==='desk'&&!state.ran)setTimeout(()=>{if(MODS[cur][0]==='desk')run()},900);
  if(id==='kpis'){if(!state.ran)run();setTimeout(animSparks,250)}
  if(id==='roadmap'&&!state.ran)run();
  if(id==='discovery'){$$('#flowtabs button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f==='now'));renderFlow('now')}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){go(b.dataset.go)}});
$('#back').onclick=()=>go(MODS[Math.max(0,cur-1)][0]);$('#next').onclick=()=>go(MODS[Math.min(MODS.length-1,cur+1)][0]);

/* ---------- boot ---------- */
renderRoad();renderKpis();
{const h=location.hash.slice(1);if(h&&MODS.some(m=>m[0]===h))go(h)}
})();
