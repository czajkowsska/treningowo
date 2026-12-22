import {initializeApp} from 'firebase/app';
import {connectAuthEmulator,getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,signInWithRedirect,sendSignInLinkToEmail,isSignInWithEmailLink,signInWithEmailLink,signOut,setPersistence,browserLocalPersistence} from 'firebase/auth';
import {connectFirestoreEmulator,initializeFirestore,collection,doc,getDoc,setDoc,updateDoc,deleteDoc,addDoc,onSnapshot} from 'firebase/firestore';
import CONFIG from './config.js';

const TRAINERS=CONFIG.trainers.map(e=>e.toLowerCase());
const app=initializeApp(CONFIG.firebase);
const auth=getAuth(app);auth.languageCode='pl';
const fs=initializeFirestore(app,{ignoreUndefinedProperties:true});
if(CONFIG.emulator){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(fs,'127.0.0.1',8080)}

const wrapD=s=>({id:s.id,exists:s.exists(),data:()=>s.data(),metadata:{fromCache:s.metadata.fromCache,hasPendingWrites:s.metadata.hasPendingWrites}});
const wrapQ=s=>{const docs=s.docs.map(wrapD);return{docs,size:docs.length,empty:!docs.length,metadata:{fromCache:s.metadata.fromCache,hasPendingWrites:s.metadata.hasPendingWrites}}};
const clean=d=>JSON.parse(JSON.stringify(d));
const dbApi=Object.freeze({
  collection(p){return{path:p,
    onSnapshot(next,err){return onSnapshot(collection(fs,p),{includeMetadataChanges:true},s=>next(wrapQ(s)),e=>{console.warn('db',p,e.code);err&&err(e)})},
    doc(id){return dbApi.doc(id?p+'/'+id:doc(collection(fs,p)).path)},
    async add(d){const r=await addDoc(collection(fs,p),clean(d));return dbApi.doc(r.path)}}},
  doc(p){const r=doc(fs,p);return{id:r.id,path:p,
    async get(){return wrapD(await getDoc(r))},
    set:d=>setDoc(r,clean(d)),update:d=>updateDoc(r,clean(d)),delete:()=>deleteDoc(r),
    async acquire(){return{acquired:true}},
    onSnapshot(next,err){return onSnapshot(r,{includeMetadataChanges:true},s=>next(wrapD(s)),e=>{console.warn('db',p,e.code);err&&err(e)})}}}
});

let ready,readyRes;ready=new Promise(r=>readyRes=r);let cur=null;
const userApi=Object.freeze({id:async()=>cur&&cur.uid,isOwner:async()=>!!(cur&&cur.emailVerified&&TRAINERS.includes(String(cur.email||'').toLowerCase())),email:async()=>cur&&cur.email,signOut:()=>signOut(auth).then(()=>location.reload())});
window.claude=Object.freeze({use:async n=>{await ready;return n=='db'?dbApi:n=='user'?userApi:null}});

/* ---- ekran logowania ---- */
const css=`.lg[hidden]{display:none!important}.lg{position:fixed;inset:0;z-index:50;background:var(--bg,#141015);display:flex;align-items:center;justify-content:center;padding:24px;overflow:auto}
.lg .bx{width:min(420px,100%);text-align:center}.lg h1{font-family:var(--hd,serif);font-style:italic;font-size:30px;margin:8px 0 4px}
.lg p{color:var(--mu,#A89BA4);margin:0 0 18px}.lg .btn{width:100%;margin:6px 0}.lg input{width:100%;margin:6px 0}.lg .or{margin:14px 0;color:var(--mu,#A89BA4);font-size:13px}
.lg .m{min-height:22px;margin-top:10px;color:var(--tx,#F6F0F3)}.lg .lo{max-width:220px;margin:0 auto}.lg .lo svg{width:100%;height:auto}
.out{display:block;margin:10px auto 0;background:none;border:0;color:var(--mu,#A89BA4);font:inherit;font-size:13px;text-decoration:underline;cursor:pointer;min-height:44px}`;
function el(h){const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
let box=null;
function showLogin(msg,askEmail){if(!box){const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const logo=document.querySelector('header .logo');
box=el(`<div class="lg" role="dialog" aria-modal="true" aria-labelledby="lg_t"><div class="bx"><div class="lo"></div><h1 id="lg_t">Zaloguj się</h1><p>Twój plan treningowy, wyniki i dieta w jednym miejscu.</p>
<button class="btn" id="lg_g" type="button">Zaloguj przez Google</button><div class="or">albo dostań link na e-mail</div>
<label for="lg_e" class="mu" style="display:block;text-align:left;font-size:13px">Adres e-mail</label><input id="lg_e" type="email" autocomplete="email" inputmode="email" placeholder="np. anna@gmail.com">
<button class="btn s" id="lg_s" type="button">Wyślij link do logowania</button><div class="m" id="lg_m" role="status" aria-live="polite"></div></div></div>`);
if(logo)box.querySelector('.lo').appendChild(logo.cloneNode(true));
document.body.appendChild(box);
box.querySelector('#lg_g').onclick=google;box.querySelector('#lg_s').onclick=()=>askEmail?finishLink():sendLink();
box.querySelector('#lg_e').onkeydown=e=>{if(e.key=='Enter')box.querySelector('#lg_s').click()}}
if(askEmail){box.querySelector('#lg_s').textContent='Zaloguj';box.querySelector('#lg_s').onclick=finishLink}
box.querySelector('#lg_m').textContent=msg||'';box.hidden=false}
const M=t=>{if(box)box.querySelector('#lg_m').textContent=t};
const ERR={'auth/invalid-email':'Sprawdź adres e-mail.','auth/popup-closed-by-user':'Okno logowania zostało zamknięte.','auth/cancelled-popup-request':'','auth/network-request-failed':'Brak internetu. Spróbuj ponownie.','auth/invalid-action-code':'Ten link już wygasł albo został użyty. Wyślij nowy.','auth/unauthorized-domain':'Ta strona nie jest jeszcze dodana w ustawieniach logowania Firebase.','auth/operation-not-allowed':'Ta metoda logowania nie jest jeszcze włączona w Firebase.','auth/too-many-requests':'Za dużo prób. Spróbuj za kilka minut.'};
const em=e=>ERR[e&&e.code]??'Nie udało się zalogować. Spróbuj ponownie.';
async function google(){M('');const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
try{await signInWithPopup(auth,p)}catch(e){if(e.code=='auth/popup-blocked'||e.code=='auth/operation-not-supported-in-this-environment'){try{await signInWithRedirect(auth,p)}catch(x){M(em(x))}}else M(em(e))}}
const LINK_URL=()=>location.origin+location.pathname;
async function sendLink(){const v=box.querySelector('#lg_e').value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){M('Wpisz poprawny adres e-mail.');return}
M('Wysyłam…');try{await sendSignInLinkToEmail(auth,v,{url:LINK_URL(),handleCodeInApp:true});localStorage.setItem('czt_login_email',v);M('Link wysłany na '+v+'. Otwórz go na tym urządzeniu, sprawdź też folder Spam.')}catch(e){M(em(e))}}
async function finishLink(){const v=box.querySelector('#lg_e').value.trim();if(!v){M('Wpisz adres e-mail, na który przyszedł link.');return}await doLink(v)}
async function doLink(v){M('Loguję…');try{await signInWithEmailLink(auth,v,location.href);localStorage.removeItem('czt_login_email');history.replaceState(null,'',LINK_URL())}catch(e){M(em(e));history.replaceState(null,'',LINK_URL())}}

function addLogout(u){const f=document.querySelector('.foot');if(!f||f.querySelector('.out'))return;const b=document.createElement('button');b.className='out';b.type='button';b.textContent='Wyloguj ('+(u.email||'konto')+')';b.onclick=()=>userApi.signOut();f.appendChild(b)}

setPersistence(auth,browserLocalPersistence).catch(()=>{});
const start=()=>{let first=true;
if(isSignInWithEmailLink(auth,location.href)){const v=localStorage.getItem('czt_login_email');if(v)doLink(v);else showLogin('Wpisz adres e-mail, na który przyszedł link.',true)}
onAuthStateChanged(auth,u=>{if(u){cur=u;if(box)box.hidden=true;addLogout(u);readyRes()}else{if(cur){location.reload();return}showLogin('')}first=false})};
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',start);else start();
