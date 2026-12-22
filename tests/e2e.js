const p=require('/tmp/pt/node_modules/puppeteer-core');
const BASE='http://127.0.0.1:8000/';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function login(ctx,email){const pg=await ctx.newPage();await pg.setViewport({width:390,height:844});pg.errs=[];
pg.on('pageerror',e=>pg.errs.push('PAGEERR '+e.message));pg.on('console',m=>{if(m.type()=='warn')console.log('WARN',m.text().slice(0,200));if(m.type()=='error'&&!/PERMISSION|Grpc|favicon/.test(m.text()))pg.errs.push(m.text())});
await pg.goto(BASE);await pg.waitForSelector('#lg_e',{visible:true,timeout:15000});
await pg.type('#lg_e',email);await pg.click('#lg_s');await pg.waitForFunction(()=>/Link wysłany/.test(document.querySelector('#lg_m').textContent),{timeout:15000});
const r=await (await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-czt/oobCodes')).json();
const c=r.oobCodes.filter(x=>x.email==email).pop();
await pg.goto(BASE+'?mode=signIn&oobCode='+c.oobCode+'&apiKey=fake-key&lang=pl');
await pg.waitForFunction(()=>{const b=document.querySelector('.lg');return (!b||getComputedStyle(b).display=='none')&&typeof DBM!='undefined'&&DBM},{timeout:20000});await sleep(800);return pg}
const ev=(pg,f,...a)=>pg.evaluate(f,...a);
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const ca=await b.createBrowserContext(),cw=await b.createBrowserContext(),cj=await b.createBrowserContext();
// login screen screenshot
{const pg=await ca.newPage();await pg.setViewport({width:390,height:844});await pg.goto(BASE);await pg.waitForSelector('#lg_e',{visible:true});await sleep(300);await pg.screenshot({path:'/tmp/work/e0.png'});await pg.close()}
const A=await login(ca,'anna@x.pl');
await sleep(3000);console.log('dbg',await ev(A,()=>JSON.stringify({myPlanOk,myCliOk,ME,dbState,tab})),A.errs);
console.log('A url clean',await ev(A,()=>location.search==''),'switch',await ev(A,()=>getComputedStyle(document.querySelector('.sw')).display),'main',await ev(A,()=>document.querySelector('#main').innerText.slice(0,50)));
await ev(A,()=>setTab('survey'));
await ev(A,()=>{document.querySelector('#f_name').value='Anna';document.querySelector('#f_last').value='Nowak';document.querySelector('#f_dob').value='1995-03-02';document.querySelectorAll('input[name=sex]')[0].click();document.querySelectorAll('input[name=svc]')[1].click();document.querySelector('#f_ok').checked=true;saveSurvey()});
await sleep(1200);console.log('A saved',await ev(A,()=>document.querySelector('#msg').textContent+' SVERR:'+SVERR));
const W=await login(cw,'czajkowsska@gmail.com');
console.log('W owner',await ev(W,()=>OWN),'switch',await ev(W,()=>getComputedStyle(document.querySelector('.sw')).display));
await ev(W,()=>setRole('t'));await sleep(800);
console.log('W clients',await ev(W,()=>[...document.querySelectorAll('#cli_s option')].map(x=>x.textContent).join(',')));
await ev(W,()=>{document.querySelector('#p_n').value='Martwy ciąg';addEx()});await sleep(1000);
console.log('W SVERR',await ev(W,()=>SVERR),'plan',await ev(W,()=>ST.plan.map(e=>e.name).join(',')));
await ev(W,()=>setTab('surv'));console.log('W surv',await ev(W,()=>document.querySelector('#main').innerText.slice(0,40).replace(/\n/g,' ')));
await A.reload();await A.waitForFunction(()=>typeof DBM!='undefined'&&DBM&&myPlanOk&&myCliOk,{timeout:20000});await sleep(500);
console.log('A train',await ev(A,()=>document.querySelector('#main').innerText.replace(/\n/g,' | ').slice(0,200)));
await ev(A,()=>addLog(S.plan[0].id));await sleep(1000);
await ev(A,()=>{const t=document.querySelector('.nt textarea');t.value='Lekko w krzyżu';t.dispatchEvent(new Event('change'))});await sleep(1000);
await ev(W,()=>setTab('prog'));await sleep(500);console.log('W sees logs',await ev(W,()=>ST.logs.length+' notes '+JSON.stringify(ST.notes)));
await ev(W,()=>setTab('plan'));await sleep(300);console.log('W note',await ev(W,()=>(document.querySelector('.cn')||{}).textContent));
await W.screenshot({path:'/tmp/work/e1.png'});await A.screenshot({path:'/tmp/work/e2.png'});
const J=await login(cj,'jan@x.pl');
await ev(J,()=>setRole('t'));console.log('J role',await ev(J,()=>role),'switch',await ev(J,()=>getComputedStyle(document.querySelector('.sw')).display),'plan len',await ev(J,()=>S.plan.length));
const jr=await ev(J,async()=>{const db=await window.claude.use('db');try{await db.doc('clients/'+'x').get();}catch(e){}try{const s=await new Promise((res,rej)=>db.collection('clients').onSnapshot(res,rej));return 'LEAK '+s.size}catch(e){return 'denied'}});console.log('J list clients',jr);
// trainer diet + contact write
const wd=await ev(W,async()=>{const db=await window.claude.use('db');await db.doc('config/contact').set({name:'Wiktoria',tel:'535001110'});return 'ok'});console.log('W contact',wd);
const jd=await ev(J,async()=>{const db=await window.claude.use('db');try{await db.doc('config/contact').set({name:'hack'});return 'LEAK'}catch(e){return 'denied'}});console.log('J contact write',jd);
await ev(J,()=>setTab('kont'));await sleep(800);console.log('J kontakt',await ev(J,()=>document.querySelector('#main').innerText.slice(0,60).replace(/\n/g,' ')));
// logout
await ev(J,()=>document.querySelector('.out').click());await sleep(2500);console.log('J after logout overlay',await ev(J,()=>getComputedStyle(document.querySelector('.lg')).display!='none'));
console.log('overflow',await ev(A,()=>document.documentElement.scrollWidth),'ERR A',A.errs,'W',W.errs,'J',J.errs);
await b.close()})().catch(e=>{console.error('TEST CRASH',e);process.exit(1)});
