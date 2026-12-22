window.__store={};window.__subs=[];window.__uid='u-owner';window.__own=true;
const notify=()=>window.__subs.forEach(f=>f());
const mkDb={
 collection(c){const col={path:c,
  onSnapshot(next){const f=()=>{const docs=Object.entries(window.__store).filter(([k])=>k.startsWith(c+'/')&&k.split('/').length==c.split('/').length+1).map(([k,v])=>({id:k.split('/').pop(),exists:true,data:()=>JSON.parse(JSON.stringify(v)),metadata:{fromCache:false}}));next({docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false,hasPendingWrites:false},docChanges:()=>[]})};window.__subs.push(()=>setTimeout(f,0));setTimeout(f,0);return()=>{}},
  doc(id){return mkDb.doc(c+'/'+(id||Math.random().toString(36).slice(2)))},
  async add(d){const r=this.doc();await r.set(d);return r}};return col},
 doc(p){return{id:p.split('/').pop(),path:p,
  async get(){const v=window.__store[p];return{id:p.split('/').pop(),exists:!!v,data:()=>v&&JSON.parse(JSON.stringify(v)),metadata:{fromCache:false}}},
  async set(d){window.__store[p]=JSON.parse(JSON.stringify(d));notify()},
  async update(d){if(!window.__store[p])throw{code:'invalid_argument'};Object.assign(window.__store[p],JSON.parse(JSON.stringify(d)));notify()},
  async delete(){delete window.__store[p];notify()},
  async acquire(){return{acquired:true}},
  onSnapshot(next){const f=()=>{const v=window.__store[p];next({id:p.split('/').pop(),exists:!!v,data:()=>v&&JSON.parse(JSON.stringify(v)),metadata:{fromCache:false}})};window.__subs.push(()=>setTimeout(f,0));setTimeout(f,0);return()=>{}}}}};
window.claude={use:async n=>n=='db'?mkDb:n=='user'?{id:async()=>window.__uid,isOwner:async()=>window.__own}:null};
