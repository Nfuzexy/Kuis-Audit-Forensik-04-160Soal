const $=s=>document.querySelector(s),app=$('#app'),K='afq04';
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(K+k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v))}catch{}},del:k=>{try{localStorage.removeItem(K+k)}catch{}}};
try{if(!localStorage.getItem(K+'bank'))store.set('bank',QUESTIONS)}catch{}
const bank=()=>store.get('bank',QUESTIONS),byId=id=>bank().find(q=>q.id===id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const NAME={A:'Bank A',B:'Bank B',AB:'Gabungan'},DESC={A:'Buku IV, V, VI, VIII',B:'Buku IX · Penelusuran Aset',AB:'Bank A + Bank B'};
let S=store.get('session',null),view='home',rv={f:'all',bank:'all'},rid=null,pending=null;
function confirmBox(t,fn){$('#mtext').textContent=t;$('#modal').hidden=false;pending=fn}
$('#myes').onclick=()=>{$('#modal').hidden=true;pending&&pending()};$('#mno').onclick=()=>$('#modal').hidden=true;
const pool=m=>bank().filter(q=>m==='AB'||q.bank===m);
function start(m,n){const ids=shuffle(pool(m)).slice(0,n).map(q=>q.id);
 S={mode:m,t0:Date.now(),i:0,items:ids.map(id=>({id,order:shuffle(['A','B','C','D']),ans:null}))};store.set('session',S);view='quiz';render()}
function finish(){let c=0,w=0,e=0;const items=S.items.map(it=>{const q=byId(it.id),ok=it.ans&&it.ans===q.key;it.ans?(ok?c++:w++):e++;return{...it}});
 const r={rid:Date.now(),mode:S.mode,total:items.length,correct:c,wrong:w,empty:e,score:+(c/items.length*100).toFixed(1),dur:Math.round((Date.now()-S.t0)/1000),items};
 const h=store.get('hist',[]);h.unshift(r);store.set('hist',h);S=null;store.del('session');rid=r.rid;view='result';render()}
const fmt=s=>`${Math.floor(s/60)} mnt ${s%60} dtk`;
function home(){const h=store.get('hist',[]),cnt=m=>pool(m).length;
 const sizes=m=>[10,20,40,80,160].filter(n=>n<=cnt(m)).map(n=>`<button class="chip" data-m="${m}" data-n="${n}">${n} soal</button>`).join('');
 app.innerHTML=`<h1>Audit Forensic Quiz — Bank Soal 04</h1><p class="mut">${bank().length} soal · 2 bank soal · A: ${cnt('A')} soal · B: ${cnt('B')} soal</p>
 ${S?`<div class="card row sb"><span>Ada sesi yang belum selesai (${S.items.filter(i=>i.ans).length}/${S.items.length} terjawab)</span><button class="btn" id="resume">Lanjutkan</button></div>`:''}
 <div class="grid">${['A','B','AB'].map(m=>`<div class="card"><b>${NAME[m]}</b><p class="mut">${cnt(m)} soal · ${DESC[m]}</p><div class="row">${sizes(m)}</div></div>`).join('')}</div>
 <h2>Riwayat</h2>${h.length?h.map(r=>`<div class="card row sb"><span><b>${r.score}</b> · ${NAME[r.mode]} · ${r.correct}/${r.total}<br><span class="mut">${new Date(r.rid).toLocaleString('id-ID')} · ${fmt(r.dur)}</span></span><button class="btn ghost" data-r="${r.rid}">Review</button></div>`).join('')+'<button class="btn ghost" id="clr">Hapus riwayat</button>':'<p class="mut">Belum ada riwayat. Pilih bank dan jumlah soal untuk mulai.</p>'}`;
 app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const go=()=>start(b.dataset.m,+b.dataset.n);S?confirmBox('Sesi yang belum selesai akan dihapus. Mulai sesi baru?',go):go()});
 $('#resume')&&($('#resume').onclick=()=>{view='quiz';render()});
 app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{rid=+b.dataset.r;view='result';render()});
 $('#clr')&&($('#clr').onclick=()=>confirmBox('Hapus seluruh riwayat nilai? Tindakan ini tidak dapat dibatalkan.',()=>{store.del('hist');render()}))}
function quiz(){const it=S.items[S.i],q=byId(it.id),done=S.items.filter(i=>i.ans).length;
 app.innerHTML=`<div class="row sb"><span class="mut">${NAME[S.mode]} · Soal ${S.i+1} dari ${S.items.length}</span><button class="btn ghost" id="home">Beranda</button></div>
 <div class="bar"><i style="width:${done/S.items.length*100}%"></i></div><p class="mut">${done} terjawab</p>
 <div class="card"><p>${esc(q.q)}</p>${it.order.map((k,i)=>`<button class="opt ${it.ans===k?'sel':''}" data-k="${k}"><b>${'ABCD'[i]}</b><span>${esc(q.o[k])}</span></button>`).join('')}</div>
 <div class="row sb"><button class="btn ghost" id="prev" ${S.i?'':'disabled'}>Sebelumnya</button><button class="btn ghost" id="next" ${S.i<S.items.length-1?'':'disabled'}>Berikutnya</button></div>
 <div class="nav">${S.items.map((x,i)=>`<button data-i="${i}" class="${x.ans?'done':''} ${i===S.i?'cur':''}" aria-label="Soal ${i+1}">${i+1}</button>`).join('')}</div>
 <button class="btn" id="end">Akhiri kuis</button>`;
 app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{it.ans=b.dataset.k;store.set('session',S);render()});
 $('#prev').onclick=()=>{S.i--;store.set('session',S);render()};$('#next').onclick=()=>{S.i++;store.set('session',S);render()};
 app.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>{S.i=+b.dataset.i;store.set('session',S);render()});
 $('#home').onclick=()=>{view='home';render()};
 $('#end').onclick=()=>{const e=S.items.length-done;confirmBox(e?`${e} soal belum dijawab. Akhiri kuis sekarang?`:'Akhiri kuis dan lihat hasil?',finish)}}
function result(){const r=store.get('hist',[]).find(x=>x.rid===rid);if(!r){view='home';return render()}
 const rows=r.items.map(it=>{const q=byId(it.id),st=!it.ans?'empty':it.ans===q.key?'ok':'bad';return{it,q,st}});
 const flt=rows.filter(x=>(rv.f==='all'||rv.f===x.st)&&(rv.bank==='all'||x.q.bank===rv.bank));
 const perf=r.score>=80?'Sangat baik.':r.score>=60?'Cukup baik, ulangi soal yang salah.':'Perlu belajar lagi; pelajari soal yang salah di bawah.';
 const chip=(g,v,l)=>`<button class="chip ${rv[g]===v?'on':''}" data-g="${g}" data-v="${v}">${l}</button>`;
 app.innerHTML=`<div class="row sb"><span class="mut">${NAME[r.mode]}</span><button class="btn ghost" id="home">Beranda</button></div>
 <div class="card"><p class="score">${r.score}</p><p>Benar ${r.correct} · Salah ${r.wrong} · Kosong ${r.empty} dari ${r.total} soal<br><span class="mut">Durasi ${fmt(r.dur)} · ${perf}</span></p></div>
 <h2>Review dan pembahasan</h2><div class="row">${[['all','Semua'],['ok','Benar'],['bad','Salah'],['empty','Tidak dijawab']].map(a=>chip('f',...a)).join('')}</div>
 <div class="row" style="margin-top:8px">${[['all','Semua bank'],['A','Bank A'],['B','Bank B']].map(a=>chip('bank',...a)).join('')}</div>
 ${flt.length?flt.map(({it,q,st})=>`<div class="card"><div class="row sb"><span class="tag">${q.id} · ${esc(q.bab)}</span><span class="tag ${st}">${{ok:'Benar',bad:'Salah',empty:'Tidak dijawab'}[st]}</span></div><p>${esc(q.q)}</p>
 ${it.order.map((k,i)=>`<div class="opt ${k===q.key?'ok':k===it.ans?'bad':''}"><b>${'ABCD'[i]}</b><span>${esc(q.o[k])}${k===q.key?' (kunci)':''}${k===it.ans?' (jawaban Anda)':''}</span></div>`).join('')}
 <p class="mut">${esc(q.exp)}${q.verify?' · perlu verifikasi':''}</p></div>`).join(''):'<p class="mut">Tidak ada soal untuk filter ini.</p>'}`;
 $('#home').onclick=()=>{view='home';render()};
 app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{rv[b.dataset.g]=b.dataset.v;render()})}
function render(){scrollTo(0,0);if(view==='quiz'&&!S)view='home';({home,quiz,result})[view]()}
if(S)view='quiz';render();
