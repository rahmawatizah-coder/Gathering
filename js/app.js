/* ===== PENGATURAN: ganti akun & jam scan di sini ===== */
// Username/password sekarang diatur di server (Vercel > Environment Variables: PIC_PASSWORD, PANITIA_PASSWORD).
// SC di bawah hanya untuk tampilan; jam scan sebenarnya dicek server (SCAN_START / SCAN_END, default sama).
const SC={start:'06:00',end:'08:00'}; // jam scan PIC (WIB)
/* ===================================================== */
const K='gv26',$=id=>document.getElementById(id),esc=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c])),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rn=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
let S;try{S=JSON.parse(localStorage.getItem(K))}catch{}
const DEFP=[
{id:1,nama:'MOTOR LISTRIK',merk:'VinFast FELIZ II',kuota:1,img:'🛵',min:null,max:null},
{id:2,nama:'SEPEDA LISTRIK',merk:'E-bike U*winfly D66A 600W',kuota:1,img:'🚲',min:null,max:null},
{id:3,nama:'KULKAS',merk:'Kulkas 2 Pintu Aqua',kuota:1,img:'🧊',min:null,max:null},
{id:4,nama:'TELEVISI 32 INCH',merk:'LG 32LQ630B6LA TV 81,3 cm (32\") HD TV Cerdas Wi-Fi',kuota:1,img:'📺',min:null,max:null},
{id:5,nama:'TABLET',merk:'Redmi Pad SE Tablet 4/128GB 1unit',kuota:1,img:'📱',min:null,max:null},
{id:6,nama:'HANDPHONE',merk:'Tecno Spark 20',kuota:1,img:'📱',min:null,max:null},
{id:7,nama:'DISPENSER',merk:'MIYAKO WDP-200',kuota:1,img:'🚰',min:null,max:null},
{id:8,nama:'AIR COOLER',merk:'MIDEA AC100-18B',kuota:1,img:'❄️',min:null,max:null},
{id:9,nama:'SMART WATCH',merk:'REDMI WATCH 6 ACTIVE',kuota:1,img:'⌚',min:null,max:null},
{id:10,nama:'EARPHONE BLUETOOTH',merk:'PHILIPS AUDIO TWS TAT1109',kuota:1,img:'🎧',min:null,max:null},
{id:11,nama:'TUMBLER',merk:'Tyeso sport TS01010',kuota:1,img:'🥤',min:null,max:null},
{id:12,nama:'RICE COOKER',merk:'MIYAKO MCM-508 SBC',kuota:1,img:'🍚',min:null,max:null},
{id:13,nama:'VOUCHER ALFAMART',merk:'ALFA MART',kuota:1,img:'🎫',min:null,max:null}
];
const sigP=P=>JSON.stringify((P||[]).map(p=>[p.id,p.nama,p.merk,p.kuota,p.img])),DEFSIG=sigP(DEFP);
S=S||{people:[],prizes:JSON.parse(JSON.stringify(DEFP))};
// Aturan kategori sekarang melekat di setiap hadiah (Edit Hadiah): kat, min, minOp ('gt' = di atas, 'ge' = minimal), max, perm (karyawan Permanent ikut berapa pun masa kerja).
// v:2 = aturan baru. Hadiah yang tersimpan di browser dari versi lama dimigrasi sekali di sini.
const RULE_DEF=id=>id<=6?{kat:1,min:3,minOp:'gt',max:null,perm:true}:id<=12?{kat:2,min:1,minOp:'ge',max:null,perm:false}:{kat:3,min:0,minOp:'ge',max:null,perm:false};
if(S.v!==2){S.prizes.forEach(p=>{if(p.id>=1&&p.id<=13)Object.assign(p,RULE_DEF(p.id));else{p.kat=p.kat||(p.min!=null&&p.min>3?1:p.min!=null&&p.min>=1?2:3);p.minOp=p.minOp||'ge';p.perm=!!p.perm}});S.v=2;try{localStorage.setItem(K,JSON.stringify({v:2,prizes:S.prizes}))}catch{}}
S.people=[];S.stats=null;S.loaded=false;
const save=()=>{try{localStorage.setItem(K,JSON.stringify({v:2,prizes:S.prizes}))}catch{}pushPrizes()};
/* ---- Hadiah disimpan di server agar sama di semua laptop (sebelumnya hanya di browser masing-masing) ---- */
let PTS='',pushT=0,dirty=false,pulling=false;try{PTS=localStorage.gv26pts||''}catch{}
function pushPrizes(now){clearTimeout(pushT);if(typeof U==='undefined'||!U||U.r!='panitia')return;dirty=true;
 const go=async()=>{try{const r=await api('setprizes',{prizes:S.prizes});PTS=String(r.ts);try{localStorage.gv26pts=PTS}catch{}dirty=false;const e=$('psy');if(e)e.textContent='Tersimpan di server ('+r.n+' hadiah).';return r}catch(e){dirty=false;toast('Hadiah belum tersimpan ke server: '+e.message)}};
 if(now)return go();pushT=setTimeout(go,700)}
async function pullPrizes(force){if(pulling||dirty||!U||U.r!='panitia')return;pulling=true;
 try{const r=await api('getprizes',{since:force?'':PTS});if(r.same)return;
  if(!r.prizes){if(force||sigP(S.prizes)!==DEFSIG)await pushPrizes(true);return}
  PTS=String(r.ts);try{localStorage.gv26pts=PTS}catch{}
  if(JSON.stringify(r.prizes)===JSON.stringify(S.prizes))return;
  S.prizes=r.prizes;try{localStorage.setItem(K,JSON.stringify({v:2,prizes:S.prizes}))}catch{}
  if(force)toast('Hadiah diambil dari server ('+S.prizes.length+' hadiah)');
  const ov=$('ov');if(!busy&&!(ov&&ov.className.includes('show'))&&(V=='draw'||V=='data'))renderView()}
 catch(e){if(force)toast(e.message)}finally{pulling=false}}
let U=null;try{U=JSON.parse(sessionStorage.gv)}catch{}
let V=U?(U.r=='pic'?'scan':'draw'):'home',busy=false,pz=null,cam=null,camOn=false,H=[],cfOn=false,q='',lc='',lt=0,gate='',pend=null,sending=false,qh='';
const DEV=(()=>{let d='';try{d=localStorage.gvdev||''}catch{}if(!d){d=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>(b%36).toString(36)).join('');try{localStorage.gvdev=d}catch{}}return d})();
const byName=b=>{const[n,d]=String(b||'').split('#');return n+(d?' ('+d.slice(0,4)+')':'')};
const wib=(d=new Date())=>{const p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jakarta',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(d).forEach(x=>p[x.type]=x.value);return p};
const fD=i=>{const p=wib(new Date(i));return`${p.day}/${p.month}/${p.year}`},fT=i=>{const p=wib(new Date(i));return`${p.hour}:${p.minute}:${p.second}`};
let ACC={mode:'auto',open:null,msg:'',ready:true}; // saklar akses web dari server: auto (ikut jam scan) | open (dibuka) | closed (ditutup untuk PIC)
const mm=s=>{const[a,b]=s.split(':');return a*60+ +b},winOpen=()=>{const p=wib(),c=+p.hour*60+ +p.minute;return c>=mm(SC.start)&&c<mm(SC.end)},isOpen=()=>ACC.mode=='open'||(ACC.mode!='closed'&&ACC.mode!='locked'&&winOpen());
const cur=()=>S.prizes.find(x=>x.id==pz),left=p=>p.kuota-S.people.filter(x=>x.win&&x.pid==p.id).length,pn=id=>(S.prizes.find(x=>x.id==id)||{}).nama||'-';
const giftIcon=x=>String(x.img||'🎁').startsWith('data:image/')?`<img class="gi" src="${x.img}" alt="Ikon hadiah" style="width:54px;height:54px;object-fit:contain;border-radius:10px">`:esc(x.img||'🎁');
const toast=m=>{const t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(t.h);t.h=setTimeout(()=>t.style.display='none',3200)};
const go=v=>{V=v;pend=null;render()};
async function api(action,data){let r;try{r=await fetch('/api/gv',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,token:U&&U.t,...data})})}catch{throw Error('Tidak bisa terhubung ke server. Periksa internet.')}
let j={};try{j=await r.json()}catch{}
if(r.status==401&&U&&action!='login'){out();toast('Sesi berakhir, silakan login lagi');throw Error('Sesi berakhir')}
if(j.locked&&U){ACC.mode='locked';ACC.msg=j.error||ACC.msg;out();throw Error(j.error||'Web terkunci')}
if(j.closed&&U&&U.r=='pic'){ACC.mode='closed';ACC.msg=j.error||ACC.msg;pend=null;renderView();throw Error(j.error||'Web ditutup')}
if(!r.ok)throw Error(j.error||'Server error '+r.status);return j}
let syncErr=false;
async function refresh(){if(!U)return;try{if(U.r=='panitia'){if(V=='scan')S.sc=await api('scans');else S.people=(await api('list')).people}else{S.mine=await api('mine')}syncErr=false;if(U.r=='panitia')pullPrizes();const first=!S.loaded;S.loaded=true;if(first&&V!='scan'&&!busy)renderView();else paint()}catch(e){if(!syncErr&&U)toast(e.message);syncErr=true}}
const cnt=()=>U&&U.r=='pic'?{in:(S.mine||{}).count||0,total:0}:V=='scan'?{in:(S.sc||{}).scanned||0,total:(S.sc||{}).total||0}:{in:S.people.filter(x=>x.in).length,total:S.people.length};
const histHtml=()=>{const pic=U&&U.r=='pic',L=pic?((S.mine||{}).list||[]):((S.sc||{}).list||[]);return L.map(x=>`<li><span>${esc(x.nama)} · ${esc(x.nik)}${pic?'':`<br><small class="m">oleh ${esc(byName(x.by))}</small>`}</span><span class="m">${x.inAt?fT(x.inAt):''}</span></li>`).join('')||'<li><span class="m">Belum ada hasil scan.</span></li>'};
const whT=W=>`<table><tr><th>Nama</th><th>NIK</th><th>Hadiah</th><th>Tanggal</th><th>Waktu</th></tr>${W.slice(0,5).map(rowH).join('')||'<tr><td colspan=5 class="m">Belum ada pemenang.</td></tr>'}</table>`;
const hasilT=(W,o=0)=>`<table><tr><th><input type="checkbox" title="Pilih semua di halaman ini" onchange="wall(this)"></th><th>No</th><th>Nama</th><th>NIK</th><th>Hadiah</th><th>Tanggal</th><th>Waktu</th></tr>${W.map((x,i)=>`<tr><td><input type="checkbox" class="wk" value="${esc(x.bc)}" ${WSEL.has(x.bc)?'checked':''} onchange="wsel()"></td><td>${o+i+1}</td><td>${esc(x.nama)}</td><td class="mo">${esc(x.nik)}</td><td>${esc(pn(x.pid))}</td><td>${fD(x.at)}</td><td class="mo">${fT(x.at)}</td></tr>`).join('')||(qh.trim()?'<tr><td colspan=7 class="m">Tidak ada pemenang yang cocok dengan pencarian.</td></tr>':'<tr><td colspan=7 class="m">Belum ada pemenang.</td></tr>')}</table>`;
function paint(){if(!U)return;const c=cnt(),W=S.people.filter(x=>x.win).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
if(V=='scan'){if($('cn'))$('cn').textContent=c.in;if($('ct'))$('ct').textContent=c.total;if($('hl'))$('hl').innerHTML=histHtml()}
else if(V=='draw'){if($('s1')){$('s1').textContent=S.people.length;$('s2').textContent=W.length;$('wh').innerHTML=whT(W)}}
else if(V=='data'){if($('hw'))hwr();if($('pl'))fl();if($('ssr'))ssrR()}}
(function lp(){setTimeout(async()=>{if(U&&!busy&&!sending&&document.visibilityState=='visible')await refresh();lp()},V=='scan'?5000:12000)})(); // halaman scan menyegarkan tiap 5 detik
const tsnd=b=>{b.textContent=Snd.toggle()?'🔊':'🔇'};
const out=()=>{sessionStorage.clear();U=null;V='home';pend=null;H=[];S.people=[];S.mine=null;S.sc=null;S.stats=null;S.loaded=false;renderView()};

function hdr(a){return`<div class="top"><div class="logo"><span>Z</span>VERSIGENT</div><h1>Gathering <b>Versigent</b> <i>2026</i></h1><div class="ub"><span>${U.r=='pic'?'PIC':'Panitia'}</span><button class="sn" title="Suara" onclick="tsnd(this)">${Snd.isOn()?'🔊':'🔇'}</button><button onclick="out()">⏻ Keluar</button></div></div>`+(U.r=='panitia'?`<nav>${[['draw','Undian'],['scan','Scan Peserta'],['data','Hasil & Data']].map(([k,t])=>`<a class="pill${k==a?' on':''}" onclick="go('${k}')">${t}</a>`).join('')}</nav>`:'')}
function render(){renderView();refresh()}
/* ---------- Saklar akses web ---------- */
function closedV(){return hdr('scan')+`<div class="card" style="text-align:center;padding:40px 18px"><h2 style="font-size:1.6rem;margin-bottom:8px">🔒 Web sedang ditutup</h2><p class="m" style="font-size:1.05rem">${esc(ACC.msg||'Web sedang ditutup oleh panitia.')}</p><p class="m" style="margin:10px 0 18px">Halaman ini terbuka kembali otomatis saat panitia membukanya.</p><button class="btn g" onclick="chkAcc(true)">Periksa lagi</button></div>`}
const accHtml=()=>{const m=ACC.mode,b=(k,t)=>`<button class="btn${m==k?' g':''}" onclick="setAcc('${k}')">${t}</button>`;
return`<div class="card" id="acc"><h3>Akses Web (Gate PIC)</h3><p class="m" style="margin-bottom:10px">Status sekarang: <b style="color:#fff">${m=='locked'?'🔐 Terkunci total':m=='closed'?'🔒 Ditutup untuk PIC':m=='open'?'🔓 Dibuka (jam scan diabaikan)':'⏱ Otomatis ('+SC.start.replace(':','.')+' - '+SC.end.replace(':','.')+' WIB)'}</b>${ACC.open===true?' · PIC bisa scan sekarang':ACC.open===false?' · PIC tidak bisa scan sekarang':''}. Panitia selalu bisa masuk.</p><div class="bs">${b('auto','Otomatis (ikut jam scan)')}${b('open','Buka sekarang')}${b('closed','Tutup web')}${b('locked','🔐 Kunci total')}</div><p class="m" style="margin-top:8px;font-size:.85rem">Kunci total: PIC dan Panitia tidak bisa login. Dibuka kembali dengan klik 5x logo Z di halaman depan.</p><label class="m" for="accmsg" style="display:block;margin:12px 0 4px">Pesan untuk PIC saat web ditutup (opsional)</label><input id="accmsg" maxlength="200" value="${esc(ACC.msg||'')}" placeholder="mis. Scan dibuka kembali pukul 06.00 WIB">${ACC.ready===false?'<p class="m" style="color:#ffb4b4;margin-top:8px">Tabel settings belum dibuat di Supabase. Jalankan supabase.sql terbaru agar pengaturan ini tersimpan.</p>':''}</div>`};
const updAcc=()=>{const c=$('acc');if(c)c.outerHTML=accHtml()};
async function setAcc(mode){const msg=$('accmsg')?$('accmsg').value:'';try{const r=await api('setaccess',{mode,msg});Object.assign(ACC,r);updAcc();if(mode=='locked'){toast('Web dikunci');return out()}toast(mode=='closed'?'Web ditutup untuk PIC':mode=='open'?'Gate PIC dibuka':'Gate PIC mengikuti jam scan')}catch(e){toast(e.message)}}
async function chkAcc(manual){try{const was=ACC.mode=='closed'||ACC.mode=='locked',r=await api('access');Object.assign(ACC,r);const now=ACC.mode=='closed'||ACC.mode=='locked';
 if(U&&ACC.mode=='locked'){out();toast('Web dikunci');return}
 if(!U&&was!==now){renderView();return}
 if(U&&U.r=='panitia')updAcc();
 else if(was!==now&&!busy&&!sending&&(!U||!pend)){pend=null;renderView();if(U)refresh()}
 else if(manual&&now)toast('Web masih ditutup')}catch{}}
setInterval(()=>{if(document.visibilityState=='visible')chkAcc()},8000);chkAcc();
function renderView(){stopCam();$('app').innerHTML='<div class="w'+(U&&V=='scan'?' sv':'')+'">'+(!U?home():U.r=='pic'&&ACC.mode=='closed'?closedV():V=='draw'?drawV():V=='scan'?scanV():dataV())+'</div>';if(U&&V=='data'){hwr();fl();ssrR()}if(U&&V=='draw')keepPrize()}
function keepPrize(){const r=$('pr'),o=r&&r.querySelector('.pz.on');if(r&&o)r.scrollTop=Math.max(0,o.offsetTop-(r.clientHeight-o.offsetHeight)/2)}

/* ---------- Login ---------- */
function home(){return`<div class="home"><div class="logo"><span id="zl" onclick="zc()" style="user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent">Z</span>VERSIGENT</div><h1 style="font-size:clamp(2.1rem,6vw,4.3rem)">Gathering <b>Versigent</b> <i>2026</i></h1><p class="tg">Together We Are Happy</p>
<div class="gates"><div class="card gate"><h2>Gate PIC</h2><p>Scan barcode peserta menggunakan kamera</p>${ACC.mode=='locked'?'<button class="btn" disabled>🔒 Terkunci</button><p class="m" style="margin-top:8px;min-height:0">'+esc(ACC.msg||'Web terkunci.')+'</p>':ACC.mode=='closed'?'<button class="btn" disabled>Ditutup sementara</button><p class="m" style="margin-top:8px;min-height:0">'+esc(ACC.msg||'Web sedang ditutup oleh panitia.')+'</p>':'<button class="btn g" onclick="lg(\'pic\')">Scan Sekarang</button>'}</div><div class="card gate"><h2>Gate Panitia</h2><p>Akses penuh ke dashboard</p>${ACC.mode=='locked'?'<button class="btn" disabled>🔒 Terkunci</button>':'<button class="btn g" onclick="lg(\'panitia\')">Masuk sebagai Panitia</button>'}</div></div></div>`}
function lg(g){gate=g;const o=$('ov');o.className='ov show';o.innerHTML=`<form class="lc" onsubmit="return dl(event)"><h2>Login Gate ${g=='pic'?'PIC':'Panitia'}</h2><p class="m">${g=='pic'?(ACC.mode=='open'?'Scan barcode peserta. Gate sedang dibuka oleh panitia.':'Scan barcode peserta, pukul '+SC.start.replace(':','.')+' - '+SC.end.replace(':','.')+' WIB.'):'Akses penuh ke dashboard.'}</p><label>Username</label><input id="lu" autocapitalize="none" autocomplete="username" required><label>Password</label><input id="lp" type="password" autocomplete="current-password" required><div class="err" id="le"></div><button class="btn g">Masuk</button><button type="button" class="btn" onclick="$('ov').className='ov'">Batal</button></form>`;$('lu').focus()}
async function dl(e){e.preventDefault();const nm=$('lu').value.trim(),pw=$('lp').value;$('le').textContent='Memeriksa...';
try{const r=await api('login',{gate,username:nm,password:pw,dev:DEV});U={u:r.u,r:r.r,t:r.token};sessionStorage.gv=JSON.stringify(U);$('ov').className='ov';V=r.r=='pic'?'scan':'draw';S.loaded=false;render()}catch(err){$('le').textContent=err.message;$('lp').select()}return false}

/* ---------- Undian ---------- */
const rowH=x=>`<tr><td>${esc(x.nama)}</td><td class="mo">${esc(x.nik)}</td><td>${esc(pn(x.pid))}</td><td>${fD(x.at)}</td><td class="mo">${fT(x.at)}</td></tr>`;
function drawV(){const P=S.prizes;if(!P.find(x=>x.id==pz))pz=(P.find(x=>left(x)>0)||P[0]||{}).id;const c=cur(),W=S.people.filter(x=>x.win).sort((a,b)=>a.at<b.at?1:-1);
return hdr('draw')+`<div class="dash"><div class="st"><small>Total Peserta</small><b id="s1">${S.people.length}</b></div><div class="st"><small>Pemenang</small><b id="s2">${W.length}</b></div><div class="st"><small>Hadiah Dipilih</small><b class="g">${c?esc(c.nama):'-'}</b></div><button class="btn p" onclick="rst('all')">Reset<br>Keseluruhan</button><button class="btn r" onclick="rst('db')">Hapus<br>Database</button></div>
<div class="two"><div class="card"><h3>Pilih Hadiah Doorprize</h3><div class="car"><div id="pr" class="pr" tabindex="0" aria-label="Daftar hadiah, geser ke bawah untuk melihat lainnya">${P.map(x=>`<button class="pz${x.id==pz?' on':''}" onclick="pk(${x.id})"><span>${giftIcon(x)}</span><b>${esc(x.nama)}</b>${left(x)>0?'':'<small>Kuota terpenuhi</small>'}</button>`).join('')||'<p class="m">Belum ada hadiah. Tambahkan di Hasil &amp; Data.</p>'}</div></div><p class="m" style="text-align:center;margin:8px 0 0">${P.length} hadiah · geser ke bawah untuk melihat semua</p><p class="c"><button class="btn g xl" id="bnb" onclick="draw()" ${c&&left(c)>0?'':'disabled'}>${c?bnTxt(c):'Mulai Pengundian (Spasi)'}</button></p>${c&&bnOf(c)>1?`<p class="c bnr"><label>Jumlah pemenang sekali undi <input type="number" min="1" max="50" value="${bnOf(c)}" oninput="setBn(this.value)"></label></p>`:''}</div>
<div class="card"><div class="ph"><h3>Riwayat Pemenang <small>(Terbaru)</small></h3><a onclick="go('data')">Lihat Semua →</a></div><div class="tw" id="wh">${whT(W)}</div></div></div>`}
const pk=id=>{const r=$('pr'),st=r?r.scrollTop:0;pz=id;render();if($('pr'))$('pr').scrollTop=st};

const bnVal=v=>Math.min(50,Math.max(1,parseInt(v)||1)),bnOf=p=>bnVal(p&&p.bn);
const setBn=v=>{const p=cur();if(!p)return;p.bn=bnVal(v);save();const b=$('bnb');if(b)b.textContent=bnTxt(p)};
const bnTxt=p=>{const n=Math.min(bnOf(p),Math.max(1,left(p)));return n>1?'Mulai Pengundian ('+n+' orang sekaligus, Spasi)':'Mulai Pengundian (Spasi)'};
const SHUF=3000,REVL=5500,PAUSE=2000; // lama acak angka dan lama menampilkan pemenang, dan jeda sebelum layar Selamat (ms). Ubah di sini untuk mempercepat/memperlambat
const pdb=p=>`<div class="pdb">${giftIcon(p)}<b>${esc(p.nama)}</b></div>`;
const anyNik=()=>(S.people.find(x=>x.nik)||{nik:'000000'}).nik.length;
async function pickOne(p){let w=null;
 for(let t=0;t<4&&!w;t++){if(t)await refresh();let pool=S.people.filter(x=>x.in&&!x.win&&eligibleForPrize(x,p));
  if(!pool.length&&!t){await refresh();pool=S.people.filter(x=>x.in&&!x.win&&eligibleForPrize(x,p))}
  if(!pool.length)throw Error('Tidak ada peserta (sudah scan) yang memenuhi syarat');
  if(left(p)<=0)throw Error('Kuota hadiah ini sudah terpenuhi');
  const c=pool[rn(pool.length)];try{const r=await api('win',{bc:c.bc,pid:p.id});c.win=true;c.at=r.person.at;c.pid=p.id;w=c}catch(e){if(e.message!=='CONFLICT')throw e}}
 if(!w)throw Error('Gagal memilih pemenang, coba lagi');return w}
async function pickMany(p,want){const W=[];
 for(let t=0;t<4&&W.length<want;t++){if(t)await refresh();
  let pool=S.people.filter(x=>x.in&&!x.win&&eligibleForPrize(x,p));
  if(!pool.length&&!t){await refresh();pool=S.people.filter(x=>x.in&&!x.win&&eligibleForPrize(x,p))}
  const take=Math.min(want-W.length,pool.length);if(!take)break;
  const ch=[];for(let i=0;i<take;i++)ch.push(pool.splice(rn(pool.length),1)[0]);
  const rs=await Promise.allSettled(ch.map(c=>api('win',{bc:c.bc,pid:p.id})));
  rs.forEach((r,i)=>{if(r.status=='fulfilled'){const c=ch[i];c.win=true;c.at=r.value.person.at;c.pid=p.id;W.push(c)}else if(r.reason.message!=='CONFLICT'&&!W.length)throw r.reason})}
 if(!W.length)throw Error('Tidak ada peserta (sudah scan) yang memenuhi syarat');return W}
async function draw(){Snd.unlock();const p=cur();if(busy||!p)return;if(left(p)<=0)return toast('Kuota hadiah ini sudah terpenuhi');
if(bnOf(p)>1)return drawBatch(p);
busy=true;const o=$('ov');o.className='ov show';
o.innerHTML=`<div class="si">${pdb(p)}<h2>Pengundian Sedang Berlangsung...</h2><div class="sg"><div class="tiles" id="tl">${Array.from({length:anyNik()},()=>'<span>'+rn(10)+'</span>').join('')}</div><div class="note" id="nt"></div></div><div class="bar"><i id="pb"></i></div></div>`;
let T=[...$('tl').children],w=null,fail=null;const t0=Date.now(),SH=SHUF,RV=REVL,sec=ms=>Math.max(0,Math.ceil(ms/1000));
pickOne(p).then(x=>w=x,e=>fail=e); // pemilihan pemenang berjalan paralel dengan animasi (tidak menunda awal)
const pb=setInterval(()=>$('pb').style.width=Math.min(100,(Date.now()-t0)/(SH+RV)*100)+'%',100);
const abort=()=>{clearInterval(pb);o.className='ov';busy=false;toast(fail.message)};
let tk=0;Snd.riser(SH/1000);const t1=setInterval(()=>{if(fail){clearInterval(t1);return abort()}
 if(w&&T.length!=w.nik.length){$('tl').innerHTML=Array.from({length:w.nik.length},()=>'<span>0</span>').join('');T=[...$('tl').children]}
 if(tk++%2==0)Snd.tick((Date.now()-t0)/SH);T.forEach(s=>s.textContent=rn(10));$('nt').textContent=`Mengacak Nomor... (${sec(SH-(Date.now()-t0))} detik)`},55);
await sleep(SH);clearInterval(t1);
while(!w&&!fail)await sleep(50);
if(fail){if(busy)abort();return}
if(T.length!=w.nik.length){$('tl').innerHTML=Array.from({length:w.nik.length},()=>'<span>0</span>').join('');T=[...$('tl').children]}
Snd.hit();T.forEach(s=>s.className='');$('nt').textContent='Menampilkan NIK...';
const n=w.nik.length,r0=Date.now(),per=RV/n;let lk=0;
await new Promise(d=>{const t=setInterval(()=>{const e=Date.now()-r0,k=Math.min(n,Math.floor(e/per));if(k>lk){for(let j=lk;j<k;j++)Snd.lock(j,n);lk=k}T.forEach((s,i)=>{if(i<k){s.className='lk';s.textContent=w.nik[i]}else s.textContent=rn(10)});$('nt').textContent=`Menampilkan NIK... (${sec(RV-e)} detik)`;if(e>=RV){clearInterval(t);d()}},55)});
clearInterval(pb);await sleep(PAUSE);
o.className='ov show wn';
o.innerHTML=`<div class="ww"><h2>Selamat kepada Pemenang!</h2><div class="wb"><div class="pd">${giftIcon(p)}</div><dl class="wc" style="margin:0"><div><dt>Nama</dt><dd>${esc(w.nama)}</dd></div><div><dt>NIK</dt><dd class="mo">${esc(w.nik)}</dd></div><div><dt>Hadiah</dt><dd>${esc(p.nama)}</dd></div></dl></div><button class="btn g" onclick="cw()">Lanjut ke Pengundian Berikutnya →</button></div>`;
cfOn=true;confetti(9000);Snd.win()}
async function drawBatch(p){busy=true;const want=Math.min(bnOf(p),left(p)),o=$('ov'),n0=anyNik(),rnd=l=>Array.from({length:l},()=>rn(10)).join('');
o.className='ov show';
const rows=m=>Array.from({length:m},(_,i)=>`<div class="br"><em>${i+1}</em><span class="bn">${rnd(n0)}</span></div>`).join('');
o.innerHTML=`<div class="si">${pdb(p)}<h2>Pengundian ${want} Pemenang...</h2><div class="bl" id="bl">${rows(want)}</div><div class="note" id="nt"></div><div class="bar"><i id="pb"></i></div></div>`;
let R=[...$('bl').children],W=null,fail=null;const t0=Date.now(),SH=SHUF,RV=REVL,sec=ms=>Math.max(0,Math.ceil(ms/1000));
pickMany(p,want).then(x=>W=x,e=>fail=e);
const pb=setInterval(()=>$('pb').style.width=Math.min(100,(Date.now()-t0)/(SH+RV)*100)+'%',100);
const abort=()=>{clearInterval(pb);o.className='ov';busy=false;toast(fail.message)};
const fit=()=>{if(W&&R.length!=W.length){$('bl').innerHTML=rows(W.length);R=[...$('bl').children]}};
const len=i=>W&&W[i]?W[i].nik.length:n0;
let tk=0;Snd.riser(SH/1000);const t1=setInterval(()=>{if(fail){clearInterval(t1);return abort()}fit();
 if(tk++%2==0)Snd.tick((Date.now()-t0)/SH);R.forEach((r,i)=>r.querySelector('.bn').textContent=rnd(len(i)));$('nt').textContent=`Mengacak Nomor... (${sec(SH-(Date.now()-t0))} detik)`},55);
await sleep(SH);clearInterval(t1);
while(!W&&!fail)await sleep(50);
if(fail){if(busy)abort();return}
fit();const n=W.length;Snd.hit();$('nt').textContent='Menampilkan pemenang...';
const r0=Date.now(),per=RV/n;let lk=0;
await new Promise(d=>{const t=setInterval(()=>{const e=Date.now()-r0,k=Math.min(n,Math.floor(e/per));if(k>lk){for(let j=lk;j<k;j++)Snd.lock(j,n);lk=k;const el=R[k-1];if(el&&el.scrollIntoView)el.scrollIntoView({block:'nearest'})}
R.forEach((r,i)=>{const b=r.querySelector('.bn');if(i<k){r.className='br lk';b.textContent=W[i].nik}else b.textContent=rnd(len(i))});$('nt').textContent=`Menampilkan pemenang... (${sec(RV-e)} detik)`;if(e>=RV){clearInterval(t);d()}},55)});
clearInterval(pb);await sleep(PAUSE);
o.className='ov show wn';
o.innerHTML=`<div class="ww"><h2>Selamat kepada ${n} Pemenang!</h2><p class="bh">${giftIcon(p)} ${esc(p.nama)}</p><div class="bl">${W.map((w,i)=>`<div class="br fin"><em>${i+1}</em><b>${esc(w.nama)}</b><span class="bn mo">${esc(w.nik)}</span></div>`).join('')}</div><button class="btn g" onclick="cw()">Lanjut ke Pengundian Berikutnya →</button></div>`;
cfOn=true;confetti(9000);Snd.win()}
function cw(){cfOn=false;busy=false;$('ov').className='ov';render()}
function confetti(ms){const c=$('cf');c.width=innerWidth;c.height=innerHeight;const x=c.getContext('2d'),C=['#ffc83d','#ff2e88','#2ee6d6','#8e5bff','#fff'],P=Array.from({length:150},()=>({x:Math.random()*c.width,y:-Math.random()*c.height,v:2+Math.random()*4,s:5+Math.random()*7,c:C[rn(5)],r:Math.random()*6})),e=Date.now()+ms;
(function f(){x.clearRect(0,0,c.width,c.height);if(!cfOn||Date.now()>e)return;P.forEach(a=>{a.y+=a.v;a.r+=.1;if(a.y>c.height)a.y=-10;x.fillStyle=a.c;x.fillRect(a.x+Math.sin(a.r)*20,a.y,a.s,a.s*.6)});requestAnimationFrame(f)})()}

/* ---------- Scan (Gate PIC) ---------- */
function scanV(){const pic=U.r=='pic';
return hdr('scan')+`<h2 class="gt">${pic?'Gate PIC':'Scan Peserta'}</h2><div class="two scn"><div class="card sc-a"><div class="cam"><div id="reader"></div><i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i><div id="idle" class="idle">📷<p>Arahkan kamera ke barcode peserta</p></div><div id="fl" class="fl" hidden></div></div><p class="c"><button class="btn g" id="cb" onclick="tg()">Nyalakan kamera</button></p>${pic?'':'<form class="row" onsubmit="return mn(event)"><input id="mc" placeholder="Input manual / alat scan, lalu Enter" inputmode="numeric" autocomplete="off"><button class="btn">Cek</button></form><div class="nmb"><label class="m" for="nm">Barcode hilang / rusak? Cari nama peserta</label><input type="search" id="nm" placeholder="Ketik nama (minimal 2 huruf)" oninput="fnm()" autocomplete="off"><div id="nr" class="nr"></div></div>'}</div>
<div class="card sc-b"><b>🕒 Waktu Scan</b><div class="bt">${pic?(ACC.mode=='open'?'Dibuka oleh panitia':SC.start.replace(':','.')+' - '+SC.end.replace(':','.')+' WIB'):'Tanpa batas waktu'}</div><p class="m" style="margin:.4rem 0">✓ Scan hanya sekali untuk setiap barcode</p><p class="m" style="margin:.4rem 0">✓ Data tersimpan setelah Anda menekan <b style="color:#fff">Kirim</b></p>${pic?`<p class="m" style="margin:.4rem 0;font-size:.88rem">Hasil scan perangkat ini: <b id="cn" style="color:#fff">${cnt().in}</b> peserta</p>`:`<p class="m" style="margin:.4rem 0;font-size:.88rem">Sudah scan (semua PIC) <b id="cn" style="color:#fff">${cnt().in}</b> dari <b id="ct" style="color:#fff">${cnt().total}</b> peserta</p>`}</div><div class="card sc-c"><div id="rs" class="rs">Belum ada scan. Arahkan kamera ke barcode peserta.</div><h3>${pic?'Riwayat scan perangkat ini':'Riwayat scan semua PIC'}</h3>${pic?'':`<p><button class="btn r" onclick="rst('scan')">Hapus Riwayat Scan</button></p>`}<input type="search" id="qss" class="sq" placeholder="🔎 Cari peserta yang sudah scan (nama / NIK)" oninput="fscan()" autocomplete="off"><ul id="sr" hidden></ul><ul id="hl">${histHtml()}</ul></div></div>`}
/* Cari peserta yang sudah scan (PIC & Panitia), dicari di server agar mencakup semua scan */
let fst=0,fsq=0,fsp=0;
function fscan(pg){clearTimeout(fst);if(typeof pg!=='number')fsp=0;else fsp=Math.max(0,pg);const q=($('qss')||{value:''}).value.trim(),sr=$('sr'),hl=$('hl');if(!sr)return;
 if(q.length<2){sr.hidden=true;sr.innerHTML='';hl.hidden=false;return}
 hl.hidden=true;sr.hidden=false;sr.innerHTML='<li><span class="m">Mencari...</span></li>';const my=++fsq;
 fst=setTimeout(async()=>{try{const r=await api('searchscan',{q,offset:fsp*50});if(my!==fsq||!$('sr'))return;
  $('sr').innerHTML=(r.list||[]).map(x=>`<li><span>${esc(x.nama)} · ${esc(x.nik)}<br><small class="m">sudah scan oleh ${esc(x.by||'-')}</small></span><span class="m">${x.inAt?fD(x.inAt)+'<br>'+fT(x.inAt):''}</span></li>`).join('')||'<li><span class="m">Belum ada peserta yang sudah scan dengan nama/NIK itu.</span></li>';
  if(fsp>0||r.more)$('sr').innerHTML+=`<li style="justify-content:center;gap:10px"><button class="btn" ${fsp?'':'disabled'} onclick="fscan(${fsp-1})">← Sebelumnya</button><span class="m">Hal. ${fsp+1}</span><button class="btn" ${r.more?'':'disabled'} onclick="fscan(${fsp+1})">Berikutnya →</button></li>`}
  catch(e){if(my===fsq&&$('sr'))$('sr').innerHTML='<li><span class="m">'+esc(e.message||'Gagal mencari')+'</span></li>'}},300)}
function show(k,t,nm,d,nik,ex){const f=$('fl');
if(f&&k=='pv'){f.hidden=false;f.innerHTML=`<span class="ft">🔎 ${esc(t)}</span><b class="rn">${esc(nm)}</b><div class="rk"><small>NIK</small> <b class="mo">${esc(nik||'')}</b></div><span class="m">${esc(d||'')}</span>${ex||''}`;
 $('rs').className='rs';$('rs').textContent='Periksa data di atas kamera, lalu tekan Kirim atau Batal.';return}
if(f){f.hidden=true;f.innerHTML=''}
$('rs').className='rs '+k;$('rs').innerHTML=`<span>${({ok:'✅ ',dup:'⚠️ ',wait:'⏳ ',pv:'🔎 '})[k]||'❌ '}${esc(t)}</span>${nm?'<b class="rn">'+esc(nm)+'</b>':''}${nik?'<div class="rk"><small>NIK</small><b class="mo">'+esc(nik)+'</b></div>':''}<span class="m">${esc(d||'')}</span>${ex||''}`}
// Isi barcode bisa "NIK,Nama" -> ambil NIK (bagian pertama sebelum , ; | tab)
const nikFromCode=c=>String(c).split(/[,;|\t\n]/)[0].trim();
const dupInfo=(r,p)=>'Scan pertama '+fT(p.inAt)+(U.r=='panitia'?' oleh '+byName(p.by):r.mine?' (perangkat ini)':' (perangkat lain)');
const closedMsg=()=>show('bad','Scan ditutup','',ACC.mode=='closed'?(ACC.msg||'Web sedang ditutup oleh panitia.'):`Scan PIC hanya dibuka pukul ${SC.start}-${SC.end} WIB.`);
// Tahap 1: barcode terbaca -> hanya DICEK (belum disimpan). Tahap 2: tekan Kirim -> disimpan (atomik di server).
async function sub(code){code=String(code).trim();if(!code||pend||sending)return;if(code==lc&&Date.now()-lt<2500)return;lc=code;lt=Date.now();
if(U.r=='pic'&&!isOpen()){stopCam();return closedMsg()}
const key=nikFromCode(code);show('wait','Memeriksa...','',key);sending=true;
try{const r=await api('lookup',{code});
if(r.status=='closed'){stopCam();return closedMsg()}
if(r.status=='none'){Snd.err();return show('bad','Barcode tidak terdaftar','','NIK terbaca: '+key)}
const p=r.person;
if(r.status=='dup'){Snd.warn();return show('dup','Sudah pernah di-scan',p.nama,dupInfo(r,p),p.nik)}
pend={code,person:p};Snd.beep();
show('pv','Periksa data, lalu klik Kirim',p.nama,'Masa kerja '+Number(p.mk||0).toFixed(1)+' tahun',p.nik,'<div class="rb"><button class="btn g" id="kr" onclick="kr()">Kirim</button><button class="btn" onclick="bt()">Batal</button></div>')}
catch(err){lc='';Snd.err();show('bad','Gagal terhubung ke server','',err.message)}finally{sending=false}}
async function kr(){const c=pend;if(!c||sending)return;sending=true;const b=$('kr');if(b){b.disabled=true;b.textContent='Mengirim...'}
try{const r=await api('checkin',{code:c.code});pend=null;
if(r.status=='closed'){stopCam();return closedMsg()}
if(r.status=='none'){Snd.err();return show('bad','Barcode tidak terdaftar','','Kode: '+c.code)}
const p=r.person;
if(r.status=='dup'){if(r.mine){Snd.ok();show('ok','Sudah tercatat dari perangkat ini',p.nama,'',p.nik)}else{Snd.warn();show('dup','Sudah di-scan lebih dulu oleh perangkat lain',p.nama,'Pukul '+fT(p.inAt)+'. Data Anda tidak ditambahkan.',p.nik)}return refresh()}
Snd.ok();
if(U.r=='pic'){S.mine=S.mine||{count:0,list:[]};S.mine.list.unshift(p);S.mine.count++}else{S.sc=S.sc||{scanned:0,total:0,list:[]};S.sc.list.unshift(Object.assign({by:U.u+'#P'+DEV},p));S.sc.scanned++}
show('ok','Check-in berhasil',p.nama,'',p.nik);paint();if($('nm')&&$('nm').value.trim().length>=2)runNm()}
catch(err){toast(err.message);const b2=$('kr');if(b2){b2.disabled=false;b2.textContent='Kirim'}}
finally{sending=false}}
function bt(){pend=null;lc='';const f=$('fl');if(f){f.hidden=true;f.innerHTML=''}$('rs').className='rs';$('rs').textContent='Dibatalkan. Scan barcode berikutnya.'}
let NMR=[],nmT=0,nmN=0;
function fnm(){clearTimeout(nmT);nmT=setTimeout(runNm,300)}
async function runNm(){const el=$('nm');if(!el)return;const v=el.value.trim(),n=++nmN;if(v.length<2){NMR=[];$('nr').innerHTML='';return}
try{const r=await api('find',{q:v});if(n!=nmN||!$('nr'))return;NMR=r.list.slice(0,15);
$('nr').innerHTML=NMR.map((x,i)=>`<button type="button" class="nri" onclick="pickNm(${i})"><span><b>${esc(x.nama)}</b><small class="m">NIK ${esc(x.nik)} · ${Number(x.mk||0).toFixed(1)} th${x.in?' · oleh '+esc(byName(x.by)):''}</small></span><i class="${x.in?'on':''}">${x.in?'Sudah scan':'Belum scan'}</i></button>`).join('')||'<p class="m">Nama tidak ditemukan.</p>';
if(r.list.length>15)$('nr').insertAdjacentHTML('beforeend','<p class="m">Menampilkan 15 teratas. Ketik nama lebih lengkap untuk mempersempit.</p>')}
catch(e){if(n==nmN&&$('nr'))$('nr').innerHTML='<p class="m">'+esc(e.message)+'</p>'}}
function pickNm(i){const x=NMR[i];if(!x)return;if(pend||sending)return toast('Selesaikan dulu data yang sedang diperiksa (Kirim atau Batal).');lc='';sub(x.nik);const r=document.querySelector('.cam');if(r)r.scrollIntoView({block:'nearest',behavior:'smooth'})}
const mn=e=>{e.preventDefault();sub($('mc').value);$('mc').value='';return false};
async function tg(){Snd.unlock();if(camOn)return stopCam();if(typeof Html5Qrcode=='undefined')return toast('Library kamera gagal dimuat. Periksa koneksi internet.');
if(U.r=='pic'&&!isOpen())return closedMsg();
try{cam=new Html5Qrcode('reader');await cam.start({facingMode:'environment'},{fps:10,qrbox:{width:260,height:140}},sub,()=>{});camOn=true;$('idle').hidden=true;$('cb').textContent='Matikan kamera'}catch{cam=null;toast('Kamera tidak bisa dibuka. Izinkan akses kamera di browser.')}}
async function stopCam(){const c=cam;cam=null;if(c&&camOn){try{await c.stop()}catch{}}camOn=false;if($('idle')){$('idle').hidden=false;$('cb').textContent='Nyalakan kamera'}}

/* ---------- Hasil & Data ---------- */
const hit=(text,qq)=>{const h=String(text||'').toLowerCase();return String(qq||'').toLowerCase().split(/\s+/).filter(Boolean).every(w=>h.includes(w))};
const plAll=()=>q.trim()?S.people.filter(x=>hit(x.nama+' '+x.nik+' '+x.bc+' '+(x.category||''),q)):S.people;
function plist(){const A=plAll(),g=PG.pl,pg=Math.max(1,Math.ceil(A.length/g.n));g.p=Math.min(g.p,pg-1);const o=g.p*g.n,L=A.slice(o,o+g.n);
return`<table><tr><th>No</th><th>No. undian</th><th>Nama</th><th>NIK</th><th>Category</th><th>Masa Kerja</th><th>Kategori Hadiah</th><th>Scan</th><th>Menang</th></tr>${L.map((x,i)=>`<tr><td class="mo">${o+i+1}</td><td class="mo">${esc(x.bc)}</td><td>${esc(x.nama)}</td><td class="mo">${esc(x.nik)}</td><td>${esc(x.category||'-')}</td><td>${Number(x.mk||0).toFixed(2)} thn</td><td>${giftEligibility(x).kategori}</td><td>${x.in?'Ya':'-'}</td><td>${x.win?'Ya':'-'}</td></tr>`).join('')||'<tr><td colspan=9 class="m">Tidak ada data.</td></tr>'}</table>`}
/* ---- rentang tampilan: pilih rentang nomor, jumlah per halaman, sebelumnya/berikutnya ---- */
const PG={pl:{n:50,p:0},hs:{n:50,p:0}},nf=n=>Number(n).toLocaleString('id-ID');
function pager(k,total){const g=PG[k],pages=Math.max(1,Math.ceil(total/g.n));g.p=Math.min(Math.max(0,g.p),pages-1);
const a=total?g.p*g.n+1:0,b=Math.min(total,(g.p+1)*g.n),off=total?'':' disabled';
const opts=Array.from({length:pages},(_,i)=>`<option value="${i}"${i==g.p?' selected':''}>${nf(i*g.n+1)} – ${nf(Math.min(total,(i+1)*g.n))}</option>`).join('');
return`<div class="pgr"><span class="m">Menampilkan <b>${nf(a)}–${nf(b)}</b> dari <b>${nf(total)}</b></span><span class="sp"></span>`
+`<label>Rentang <select${off} onchange="pgGo('${k}',+this.value)">${opts}</select></label>`
+`<label>Per halaman <select onchange="pgSize('${k}',+this.value)">${[25,50,100,200,500].map(n=>`<option${n==g.n?' selected':''}>${n}</option>`).join('')}</select></label>`
+`<button class="btn" ${g.p<=0?'disabled':''} onclick="pgGo('${k}',${g.p-1})">‹ Sebelumnya</button><button class="btn" ${g.p>=pages-1?'disabled':''} onclick="pgGo('${k}',${g.p+1})">Berikutnya ›</button></div>`}
const pgGo=(k,p)=>{PG[k].p=p;k=='pl'?fl():hwr()},pgSize=(k,n)=>{PG[k].n=n;PG[k].p=0;k=='pl'?fl():hwr()};
const winL=()=>S.people.filter(x=>x.win).sort((a,b)=>a.at<b.at?-1:1);
/* Reset pemenang TERPILIH (bukan keseluruhan): centang pemenang di tabel Hasil Pengundian */
const WSEL=new Set();
function updWsel(){const b=$('rsw');if(b){b.textContent='Reset Pemenang Terpilih ('+WSEL.size+')';b.disabled=!WSEL.size}}
function wsel(){document.querySelectorAll('.wk').forEach(c=>{c.checked?WSEL.add(c.value):WSEL.delete(c.value)});updWsel()}
function wall(c){document.querySelectorAll('.wk').forEach(x=>{x.checked=c.checked;c.checked?WSEL.add(x.value):WSEL.delete(x.value)});updWsel()}
async function rstSel(){const L=S.people.filter(x=>x.win&&WSEL.has(x.bc));if(!L.length)return toast('Centang pemenang yang akan di-reset');
 const nm=L.slice(0,5).map(x=>x.nama).join(', ')+(L.length>5?' dan '+(L.length-5)+' lainnya':''),t=prompt('Reset '+L.length+' pemenang: '+nm+'\nStatus scan tetap; hadiah kembali ke kuota.\nKetik RESET untuk melanjutkan:');
 if(t!=='RESET')return t!==null&&toast('Dibatalkan: kata konfirmasi tidak sesuai');
 try{await api('reset',{kind:'winners',bcs:L.map(x=>x.bc)});L.forEach(x=>WSEL.delete(x.bc));H=[];await refresh();renderView();toast(L.length+' pemenang di-reset')}catch(e){toast(e.message)}}
function hwr(){if(!$('hw'))return;const L=winL().filter(x=>!qh.trim()||hit(x.nama+' '+x.nik+' '+pn(x.pid),qh)),g=PG.hs;$('hwp').innerHTML=pager('hs',L.length);const o=g.p*g.n;$('hw').innerHTML=hasilT(L.slice(o,o+g.n),o);updWsel()}
const fl=()=>{const A=plAll();$('plp').innerHTML=pager('pl',A.length);$('pl').innerHTML=plist()};
/* ---------- Cari peserta yang sudah scan (oleh PIC maupun Panitia) ---------- */
let qs='',qsp=0;
const ssHtml=()=>`<div class="card" id="ss"><div class="ph"><h3>🔎 Cari Peserta yang Sudah Scan</h3></div><input type="search" id="qs" class="sq" placeholder="Ketik nama / NIK peserta, atau nama PIC (mis. Committee)" value="${esc(qs)}" oninput="qs=this.value;qsp=0;ssrR()" autocomplete="off"><p class="m" id="ssn"></p><div class="tw" id="ssr"></div></div>`;
function ssrR(){const el=$('ssr');if(!el)return;const A=S.people.filter(x=>x.in&&x.inAt).sort((a,b)=>a.inAt<b.inAt?1:-1),q=qs.trim();
 const L=q?A.filter(x=>{const w=whoScan(x);return hit(x.nama+' '+x.nik+' '+x.bc+' '+w.n+' '+w.role,q)}):A,pgs=Math.max(1,Math.ceil(L.length/50));if(qsp>=pgs)qsp=pgs-1;const o=qsp*50,show=L.slice(o,o+50);
 $('ssn').textContent=(q?L.length+' hasil dari ':'')+A.length+' peserta sudah scan'+(L.length>50?'. Halaman '+(qsp+1)+' dari '+pgs+' (50 per halaman).':'.');
 el.innerHTML=`${pgs>1?`<div class="bs" style="justify-content:center;align-items:center;margin-bottom:10px"><button class="btn" ${qsp?'':'disabled'} onclick="qsp--;ssrR()">← Sebelumnya</button><span class="m">${qsp+1} / ${pgs}</span><button class="btn" ${qsp<pgs-1?'':'disabled'} onclick="qsp++;ssrR()">Berikutnya →</button></div>`:''}<table><tr><th>No</th><th>Nama</th><th>NIK</th><th>Di-scan oleh</th><th>Tanggal</th><th>Jam</th><th>Status</th></tr>${show.map((x,i)=>{const w=whoScan(x);return`<tr><td>${o+i+1}</td><td>${esc(x.nama)}</td><td class="mo">${esc(x.nik)}</td><td>${esc(w.role)}: ${esc(w.n)}</td><td>${fD(x.inAt)}</td><td class="mo">${fT(x.inAt)}</td><td>${x.win?'🏆 '+esc(pn(x.pid)):'Sudah scan'}</td></tr>`}).join('')||`<tr><td colspan=7 class="m">${q?'Tidak ada peserta sudah-scan yang cocok.':'Belum ada yang scan.'}</td></tr>`}</table>`}
const prizeSyncHtml=()=>`<div class="card" id="ps"><div class="ph"><h3>🎁 Hadiah (sinkron antar laptop)</h3></div><p class="m">Daftar hadiah sekarang disimpan di server sehingga sama di semua laptop. Hadiah di laptop ini: <b>${S.prizes.length}</b>.</p><div class="bs"><button class="btn" onclick="pushPrizes(true).then(r=>r&&toast('Hadiah laptop ini disimpan ke server'))">⬆ Simpan hadiah laptop ini ke server</button><button class="btn" onclick="pullPrizes(true)">⬇ Ambil hadiah dari server</button></div><p class="m" id="psy"></p></div>`;
/* ---------- Tambah peserta manual ---------- */
const addManHtml=()=>`<div class="card" id="am"><div class="ph"><h3>➕ Tambah Peserta Manual</h3></div><form onsubmit="return addMan(event)"><div class="f"><label>Nama</label><input id="mnama" maxlength="200" required></div><div class="f"><label>NIK (tanpa spasi)</label><input id="mnik" maxlength="40" required></div><div class="f"><label>Masa kerja (tahun, boleh desimal, mis. 2.5)</label><input id="mmk" type="number" min="0" max="60" step="0.01" value="0" required></div><div class="f"><label>Category</label><select id="mcat"><option>Permanent</option><option>Contract</option><option>Non-Employee</option></select></div><div class="f"><label>Departemen (opsional)</label><input id="mdept" maxlength="80"></div><button class="btn g">Tambah Peserta</button><p class="m" id="mres"></p></form></div>`;
async function addMan(e){e.preventDefault();const nama=$('mnama').value.replace(/\s+/g,' ').trim(),nik=$('mnik').value.trim(),mk=+$('mmk').value;
 if(!nama||!/^[\w.\-]{1,40}$/.test(nik))return toast('Nama wajib diisi dan NIK tidak boleh berisi spasi.'),false;
 if(!Number.isFinite(mk)||mk<0)return toast('Masa kerja tidak valid.'),false;
 if(S.people.some(x=>x.bc===nik||x.nik===nik))return toast('NIK '+nik+' sudah ada di database.'),false;
 try{const r=await api('import',{mode:'add',first:false,rows:[{bc:nik,nik,nama,mk:Number(mk.toFixed(2)),employmentStatus:'Aktif',category:$('mcat').value,dept:$('mdept').value.trim(),joinDate:'',in:false}]});
  if(!(r.inserted>0))return toast('NIK '+nik+' sudah ada di database.'),false;
  await refresh();const t=nik+','+nama;renderView();$('mres').innerHTML=`✅ ${esc(nama)} ditambahkan. Teks barcode: <b class="mo">${esc(t)}</b> · <a href="https://quickchart.io/qr?text=${encodeURIComponent(t)}" target="_blank" rel="noopener" style="color:var(--g)">buka QR Code</a>`;toast('Peserta ditambahkan')}
 catch(x){toast(x.message||'Gagal menambahkan.')}return false}
function dataV(){const W=S.people.filter(x=>x.win).sort((a,b)=>a.at<b.at?-1:1);
return hdr('data')+accHtml()+ssHtml()+addManHtml()+prizeSyncHtml()+`<div class="card" id="hasil"><div class="ph"><h3>Hasil Pengundian</h3><div class="bs"><button class="btn" onclick="exp('pic')">⬇ Export Data PIC</button><button class="btn" onclick="exp('all')">⬇ Export Keseluruhan</button><button class="btn" id="rsw" onclick="rstSel()" disabled>Reset Pemenang Terpilih (0)</button><button class="btn r" onclick="rst('scan')">Hapus Riwayat Scan</button><button class="btn r" onclick="rst('db')">Hapus Database</button></div></div><input type="search" id="qh" class="sq" placeholder="Cari nama pemenang (atau NIK / hadiah)" value="${esc(qh)}" oninput="qh=this.value;PG.hs.p=0;hwr()" autocomplete="off"><div id="hwp"></div><div class="tw" id="hw"></div><p class="m">Tanggal dan jam dalam WIB. Export Data PIC: Rekap PIC, lalu satu sheet untuk setiap PIC berisi daftar orang yang di-scan. Export Keseluruhan: Pemenang, Rekap PIC, dan Semua Scan (nama PIC, tanggal, jam, peserta).</p></div>
<div class="two" style="grid-template-columns:1fr 1fr"><div class="card"><h3>Hadiah <small class="m">(${S.prizes.length})</small></h3><div class="pls">${S.prizes.map(x=>`<div class="pl"><span>${giftIcon(x)}</span><div><b>${esc(x.nama)}</b><br><small class="m">${esc(x.merk||'')}</small><br><small class="m">Terundi ${S.people.filter(y=>y.win&&y.pid==x.id).length} dari ${x.kuota}</small><br><small class="m">${prizeCategory(x)}: ${esc(ruleText(x))}</small></div><button class="btn" onclick="ep(${x.id})">Edit</button><button class="btn r" onclick="dp(${x.id})">Hapus</button></div>`).join('')||'<p class="m">Belum ada hadiah.</p>'}</div>
<form class="fg" onsubmit="return ap(event)"><div class="f"><label>Nama hadiah</label><input id="pn" maxlength="60" required placeholder="mis. Headphone"></div><div class="f"><label>Merek / tipe barang</label><input id="pmerk" maxlength="120" placeholder="Merek / tipe hadiah"></div><div><label>Jumlah</label><input id="pk" type="number" min="1" value="1" required></div><div><label>Ikon</label><select id="pi">${['📱','🚲','📺','💻','🎧','🎫','🧊','🎁'].map(e=>`<option>${e}</option>`).join('')}</select><input id="pimg" type="file" accept="image/*" style="margin-top:6px" onchange="readPrizeImage(this,'new')"><small class="m">Opsional: unggah foto ikon hadiah</small></div><div><label>Masa kerja min (tahun, opsional)</label><input id="pmin" type="number" step=".5" min="0"></div><div><label>Masa kerja maks (opsional, kurang dari)</label><input id="pmax" type="number" step=".5" min="0"></div><div><label>Batas minimum</label><select id="pop"><option value="ge">Minimal (termasuk angka ini)</option><option value="gt">Di atas (tidak termasuk)</option></select></div><div><label>Kategori hadiah</label><select id="pkat"><option value="1">Kategori 1</option><option value="2">Kategori 2</option><option value="3" selected>Kategori 3</option></select></div><div class="f"><label><input type="checkbox" id="pperm" style="width:auto;margin-right:8px">Karyawan Permanent ikut berapa pun masa kerja</label></div><div class="f"><label>Undi sekaligus (jumlah pemenang sekali undi, 1 = satu per satu)</label><input id="pbn" type="number" min="1" max="50" value="1"></div><div class="f"><button class="btn g">Tambah hadiah</button></div></form></div>
<div class="card"><h3>Data Peserta</h3><p class="m">Impor file Excel (.xlsx/.xls) atau CSV. Sistem membaca sheet pertama dan mengenali kolom nama, NIK, ID/barcode, status karyawan, serta masa kerja atau tanggal masuk. Kolom Employee, Status, dan Category wajib tersedia. Hanya baris dengan Employee = Employee, Status = Aktif, serta Category = Permanent atau Contract yang diproses. Kategori hadiah diatur di <b>Edit Hadiah</b> (kategori, rentang masa kerja, dan opsi karyawan Permanent). Saat ini: ${catList().map(k=>'Kategori '+k+' = '+esc(catTxt(k))).join('; ')}. Satu peserta bisa berhak atas lebih dari satu kategori, tetapi hanya bisa menang satu kali.</p><div class="bs"><label class="btn g">Impor Excel Data Karyawan<input type="file" accept=".xlsx,.xls,.csv,.txt" hidden onchange="imp(this)"></label><label class="btn">Tambah Data (All Employee + Peserta EmGath)<input type="file" accept=".xlsx,.xls" hidden onchange="impAdd(this)"></label><button class="btn" onclick="demo()">Isi data demo (300)</button><button class="btn r" onclick="clearExcelData()">Hapus seluruh data Excel</button><button class="btn r" onclick="rst('all')">Reset keseluruhan</button></div><p class="m" style="margin-top:12px">Excel berisi seluruh data karyawan, masa kerja, status scan/pemenang, serta kategori hadiah yang memenuhi syarat.</p></div></div>
<div class="card"><h3>Peserta</h3><input type="search" id="qp" class="sq" placeholder="Cari nama peserta (atau NIK / nomor undian)" autocomplete="off" value="${esc(q)}" oninput="q=this.value;PG.pl.p=0;fl()"><div id="plp"></div><div class="tw" id="pl"></div></div>`}
async function clearExcelData(){if(!S.people.length)return toast('Data peserta sudah kosong.');const t=prompt('Tindakan ini menghapus seluruh data peserta hasil impor Excel maupun data demo. Data hadiah tetap tersimpan.\nKetik HAPUS DATA EXCEL untuk melanjutkan:');if(t!=='HAPUS DATA EXCEL')return t!==null&&toast('Dibatalkan: kata konfirmasi tidak sesuai');q='';try{await api('reset',{kind:'db'});await refresh();renderView();toast('Seluruh data peserta berhasil dihapus.')}catch(e){toast(e.message)}}
async function rst(k){const w={win:'RESET',scan:'HAPUS SCAN',all:'RESET SEMUA',db:'HAPUS'}[k],m={win:'Menghapus semua pemenang (status scan tetap).',scan:'Menghapus RIWAYAT SCAN semua peserta (pemenang tetap tersimpan).',all:'Menghapus semua pemenang DAN status scan.',db:'MENGHAPUS PERMANEN seluruh data peserta di database online.'}[k],t=prompt(m+'\nKetik '+w+' untuk melanjutkan:');
if(t!==w)return t!==null&&toast('Dibatalkan: kata konfirmasi tidak sesuai');
try{await api('reset',{kind:k});H=[];await refresh();renderView();toast('Selesai')}catch(e){toast(e.message)}}
// ---- Export Excel (.xlsx): Pemenang + rekap tiap PIC (berapa orang & siapa saja) ----
const whoScan=x=>{const[n='',d='']=String(x.by||'').split('#'),pan=d.startsWith('P')||n.toLowerCase()=='committee';return{n:n||'(tidak tercatat)',dev:d.replace(/^P/,'').slice(0,4),role:pan?'Panitia':'PIC'}};
async function exp(mode){mode=mode=='pic'?'pic':'all';try{await refresh()}catch{}
const W=S.people.filter(x=>x.win).sort((a,b)=>a.at<b.at?-1:1),SCN=S.people.filter(x=>x.in&&x.inAt).sort((a,b)=>a.inAt<b.inAt?-1:1);
if(mode=='pic'&&!SCN.length)return toast('Belum ada data scan PIC');
if(mode=='all'&&!W.length&&!SCN.length)return toast('Belum ada pemenang maupun data scan');
const H=a=>a.map(v=>({v,s:1}));
// 1) Pemenang
const s1={name:'Pemenang',widths:[6,30,14,26,14,12],rows:[H(['No','Nama','NIK','Hadiah','Tanggal','Jam'])].concat(W.map((x,i)=>[i+1,x.nama,String(x.nik),pn(x.pid),fD(x.at),fT(x.at)]))};
// kelompokkan scan per pemindai + tanggal
const G=new Map();SCN.forEach(x=>{const w=whoScan(x),d=fD(x.inAt),k=w.role+'|'+w.n+'|'+d;if(!G.has(k))G.set(k,{role:w.role,name:w.n,date:d,at:x.inAt,list:[]});G.get(k).list.push(Object.assign({w},{x}))});
const grp=[...G.values()].sort((a,b)=>(a.role<b.role?-1:a.role>b.role?1:0)||(a.name.toLowerCase()<b.name.toLowerCase()?-1:a.name.toLowerCase()>b.name.toLowerCase()?1:0)||(a.at<b.at?-1:1));
// 2) Rekap PIC
const rk=[H(['Peran','Nama','Tanggal','Jumlah Scan (orang)','Scan Pertama','Scan Terakhir'])];
grp.forEach(g=>rk.push([g.role,g.name,g.date,g.list.length,fT(g.list[0].x.inAt),fT(g.list[g.list.length-1].x.inAt)]));
if(grp.length)rk.push([{v:'',s:2},{v:'TOTAL',s:2},{v:'',s:2},{v:SCN.length,s:2},'','']);else rk.push(['Belum ada data scan']);
const s2={name:'Rekap PIC',widths:[10,26,14,22,14,14],rows:rk};
// 4) Semua scan (satu daftar, mudah difilter)
const s4={name:'Semua Scan',widths:[6,10,22,14,12,30,14,12],rows:[H(['No','Peran','Nama PIC / Pemindai','Tanggal','Jam','Nama Peserta','NIK','Perangkat'])].concat(SCN.map((x,i)=>{const w=whoScan(x);return[i+1,w.role,w.n,fD(x.inAt),fT(x.inAt),x.nama,String(x.nik),w.dev]}))};
if(mode=='pic'){ // satu sheet untuk setiap PIC / pemindai (tanggal-tanggalnya ada di kolom Tanggal)
 const by=new Map();grp.forEach(g=>{const k=g.role+'|'+g.name;if(!by.has(k))by.set(k,{role:g.role,name:g.name,list:[]});by.get(k).list.push(...g.list)});
 const used=new Set(['rekap pic']),uniq=base=>{let b=String(base).replace(/[\[\]:*?\/\\]/g,' ').trim().slice(0,31)||'PIC',n=b,i=2;while(used.has(n.toLowerCase())){const sx=' ('+i++ +')';n=b.slice(0,31-sx.length)+sx}used.add(n.toLowerCase());return n};
 const sh=[...by.values()].map(g=>{const L=g.list.map(e=>e.x).sort((a,b)=>a.inAt<b.inAt?-1:1),days=[...new Set(L.map(x=>fD(x.inAt)))].join(', ');
  const r=[[{v:`${g.role}: ${g.name}`,s:3},{v:'',s:3},{v:'',s:3},{v:'',s:3},{v:'',s:3},{v:'',s:3}],[{v:'Jumlah scan: '+L.length+' orang',s:2}],[{v:'Tanggal: '+days,s:2}],H(['No','Nama Peserta','NIK','Tanggal','Jam Scan','Perangkat'])];
  L.forEach((x,i)=>r.push([i+1,x.nama,String(x.nik),fD(x.inAt),fT(x.inAt),whoScan(x).dev]));
  return {name:uniq((g.role=='Panitia'?'Panitia - ':'')+g.name),widths:[6,32,16,14,12,12],rows:r}});
 return XlsxLite.download([s2,...sh],'data-pic-gathering-versigent-2026.xlsx')}
XlsxLite.download([s1,s2,s4],'data-keseluruhan-gathering-versigent-2026.xlsx')}
// ===== KATEGORI DOORPRIZE: diatur per hadiah di Edit Hadiah (kategori, masa kerja minimum/maksimum, opsi Permanent) =====
// Seorang karyawan berhak atas hadiah bila: (hadiah mengizinkan Permanent DAN karyawan Permanent) ATAU masa kerjanya masuk rentang.
// Peserta bisa berhak atas lebih dari satu kategori (mis. Kategori 1, 2, dan 3).
function isPermanent(person){return ['permanent','permanentsalaried'].includes(normHead(person.category))}
const nTh=v=>String(+Number(v).toFixed(2)).replace('.',',');
function ruleText(p){const mn=p.min==null?null:Number(p.min),mx=p.max==null?null:Number(p.max),gt=p.minOp==='gt',noMin=mn==null||(mn===0&&!gt);let t;
 if(noMin&&mx==null)t='Semua karyawan, masa kerja 0 tahun sampai maksimal';
 else if(mx==null)t='Masa kerja '+(gt?'di atas ':'minimal ')+nTh(mn)+' tahun';
 else if(noMin)t='Masa kerja di bawah '+nTh(mx)+' tahun';
 else t='Masa kerja '+(gt?'di atas ':'minimal ')+nTh(mn)+' tahun dan di bawah '+nTh(mx)+' tahun';
 return t+(p.perm?'; karyawan Permanent berapa pun masa kerja':'')}
function eligibleForPrize(person,p){const y=Number(person.mk)||0;if(p.perm&&isPermanent(person))return true;
 const mn=p.min==null?null:Number(p.min);return(mn==null||(p.minOp==='gt'?y>mn:y>=mn))&&(p.max==null||y<Number(p.max))}
const prizeCategory=p=>'Kategori '+(p.kat||'-');
const inCat=(x,k)=>String(x['Kategori Kelayakan']).split(', ').includes('Kategori '+k);
const catList=()=>{const k=[...new Set(S.prizes.map(p=>+p.kat).filter(Boolean))].sort((a,b)=>a-b);return k.length?k:[1,2,3]};
const catTxt=k=>[...new Set(S.prizes.filter(p=>+p.kat===k).map(ruleText))].join(' / ')||'-';
function catItems(k){const L=S.prizes.filter(p=>+p.kat===k),ids=L.map(p=>+p.id).filter(n=>n<=99).sort((a,b)=>a-b),o=[],f=n=>String(n).padStart(2,'0');let a=null,b=null;
 const flush=()=>{if(a!=null)o.push(a===b?f(a):f(a)+'-'+f(b))};ids.forEach(n=>{if(a!=null&&n===b+1)b=n;else{flush();a=b=n}});flush();
 const names=L.filter(p=>+p.id>99).map(p=>p.nama);return(o.length?['No. '+o.join(', ')]:[]).concat(names).join('; ')||'-'}
function giftEligibility(person){
 const eligible=S.prizes.filter(p=>eligibleForPrize(person,p));
 const ks=[...new Set(eligible.map(p=>+p.kat).filter(Boolean))].sort((a,b)=>a-b);
 return {kategori:ks.map(k=>'Kategori '+k).join(', ')||'-',items:eligible.map(p=>String(p.id).padStart(2,'0')+' - '+p.nama).join('; ')};
}
function expKaryawan(){
 if(!S.people.length)return toast('Belum ada data karyawan untuk diekspor');
 if(typeof XLSX==='undefined')return toast('Library Excel belum termuat. Periksa koneksi internet lalu coba lagi.');
 const people=[...S.people].sort((a,b)=>String(a.nama).localeCompare(String(b.nama),'id'));
 const rows=people.map((x,i)=>{const e=giftEligibility(x);return {
  'No':i+1,'No. Undian / Barcode':String(x.bc||''),'Nama Karyawan':x.nama||'',
  'NIK':String(x.nik||''),'Category':String(x.category||''),'Service Year':Number(x.mk)||0,'Join Date Actual':String(x.joinDate||''),'Status':String(x.employmentStatus||''),'Masa Kerja (Tahun)':Number(x.mk)||0,
  'Kategori Kelayakan':e.kategori,'Nomor & Hadiah yang Memenuhi Syarat':e.items,
  'Status Scan':x.in?'Sudah Scan':'Belum Scan','Status Pemenang':x.win?'Pemenang':'Belum Menang',
  'Hadiah Dimenangkan':x.win?pn(x.pid):'-','Tanggal Menang':x.win&&x.at?fD(x.at):'-'
 }});
 const gifts=S.prizes.map(g=>({'No.':String(g.id).padStart(2,'0'),'Jenis Barang':g.nama,'Merk Barang':g.merk||'-','Kategori':prizeCategory(g),'Ketentuan':ruleText(g)}));
 const wb=XLSX.utils.book_new();
 const addSheet=(name,data,widths)=>{const ws=XLSX.utils.json_to_sheet(data);ws['!cols']=widths.map(w=>({wch:w}));ws['!autofilter']={ref:ws['!ref']};XLSX.utils.book_append_sheet(wb,ws,name);};
 addSheet('Data Karyawan',rows,[6,20,28,22,18,20,90,16,18,28,18]);
 catList().forEach(k=>addSheet('Kategori '+k,rows.filter(x=>inCat(x,k)),[6,20,28,22,18,20,90,16,18,28,18]));
 addSheet('Daftar Hadiah',gifts,[10,26,55,18,32]);
 const cn=k=>rows.filter(x=>inCat(x,k)).length;
 const summary=catList().map(k=>({'Kategori':'Kategori '+k,'Ketentuan':catTxt(k),'Jumlah Karyawan':cn(k),'Hadiah':catItems(k)}));
 addSheet('Rekap Kategori',summary,[18,34,20,18]);
 XLSX.writeFile(wb,'Data_Karyawan_dan_Kategori_Doorprize_Versigent_2026.xlsx');
 toast('Export Excel data karyawan berhasil dibuat');
}

let pendingPrizeImage='';
function readPrizeImage(input,target){const f=input.files&&input.files[0];if(!f)return;if(!f.type.startsWith('image/'))return toast('Pilih file gambar.');if(f.size>5*1024*1024)return toast('Ukuran foto maksimal 5 MB.');const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),max=320,scale=Math.min(1,max/Math.max(im.width,im.height));c.width=Math.round(im.width*scale);c.height=Math.round(im.height*scale);c.getContext('2d').drawImage(im,0,0,c.width,c.height);pendingPrizeImage=c.toDataURL('image/jpeg',.78);toast('Foto ikon siap digunakan');};im.src=r.result};r.readAsDataURL(f)}
function ap(e){e.preventDefault();const mn=$('pmin').value,mx=$('pmax').value;if(mn!==''&&mx!==''&&+mx<=+mn){toast('Masa kerja maksimum harus lebih besar dari minimum.');return false}S.prizes.push({id:Date.now(),nama:$('pn').value.trim(),merk:$('pmerk').value.trim(),kuota:Math.max(1,+$('pk').value|0),img:pendingPrizeImage||$('pi').value,min:mn===''?null:+mn,max:mx===''?null:+mx,minOp:$('pop').value,kat:+$('pkat').value,perm:$('pperm').checked,bn:bnVal($('pbn').value)});pendingPrizeImage='';save();render();return false}
function ep(id){const p=S.prizes.find(x=>x.id==id);if(!p)return;pendingPrizeImage='';const o=$('ov');o.className='ov show';o.innerHTML=`<form class="lc" onsubmit="return savePrizeEdit(event,${id})"><h2>Edit Hadiah</h2><label>Nama hadiah</label><input id="enama" maxlength="80" required value="${esc(p.nama)}"><label>Merek / tipe barang</label><input id="emerk" maxlength="120" value="${esc(p.merk||'')}"><label>Jumlah / kuota</label><input id="ekuota" type="number" min="1" required value="${p.kuota}"><label>Kategori hadiah</label><select id="ekat">${[1,2,3].map(k=>`<option value="${k}"${+p.kat===k?' selected':''}>Kategori ${k}</option>`).join('')}</select><label>Batas minimum masa kerja</label><select id="eop"><option value="ge"${p.minOp!=='gt'?' selected':''}>Minimal (termasuk angka ini)</option><option value="gt"${p.minOp==='gt'?' selected':''}>Di atas (tidak termasuk)</option></select><label>Masa kerja minimum (tahun, kosongkan = tanpa batas)</label><input id="emin" type="number" min="0" step=".1" value="${p.min??''}"><label>Masa kerja maksimum (opsional, kurang dari)</label><input id="emax" type="number" min="0" step=".1" value="${p.max??''}"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="eperm" style="width:auto"${p.perm?' checked':''}>Karyawan Permanent ikut berapa pun masa kerja</label><label>Undi sekaligus (jumlah pemenang sekali undi, 1 = satu per satu)</label><input id="ebn" type="number" min="1" max="50" value="${bnOf(p)}"><p class="m">Pilihan khusus. Isi lebih dari 1 hanya untuk hadiah yang diundi banyak sekaligus, misalnya voucher. Jumlahnya masih bisa diubah di halaman Undian.</p><p class="m">Aturan saat ini: ${esc(ruleText(p))}</p><label>Foto ikon hadiah (opsional)</label><input type="file" accept="image/*" onchange="readPrizeImage(this,'edit')"><p class="m">${String(p.img||'').startsWith('data:image/')?'Foto ikon sudah tersimpan.':`Ikon saat ini: ${esc(p.img||'🎁')}`}</p><button class="btn g">Simpan Perubahan</button><button type="button" class="btn" onclick="$ ('ov').className='ov';render()">Batal</button></form>`;}
function savePrizeEdit(e,id){e.preventDefault();const p=S.prizes.find(x=>x.id==id);if(!p)return false;const mn=$('emin').value,mx=$('emax').value;p.nama=$('enama').value.trim();p.merk=$('emerk').value.trim();p.kuota=Math.max(1,parseInt($('ekuota').value)||1);const nmn=mn===''?null:Number(mn),nmx=mx===''?null:Number(mx);if(nmn!==null&&nmx!==null&&nmx<=nmn)return toast('Masa kerja maksimum harus lebih besar dari minimum.');p.min=nmn;p.max=nmx;p.kat=+$('ekat').value;p.minOp=$('eop').value;p.perm=$('eperm').checked;p.bn=bnVal($('ebn').value);if(pendingPrizeImage)p.img=pendingPrizeImage;pendingPrizeImage='';save();$('ov').className='ov';render();toast('Hadiah berhasil diperbarui');return false}
function dp(id){if(S.people.some(x=>x.win&&x.pid==id))return toast('Hadiah ini sudah punya pemenang. Reset undian dulu.');if(!confirm('Hapus hadiah ini?'))return;S.prizes=S.prizes.filter(x=>x.id!=id);save();render()}
async function uploadPeople(list){toast('Mengunggah '+list.length+' peserta ke database...');for(let i=0;i<list.length;i+=400)await api('import',{first:i==0,rows:list.slice(i,i+400)});await refresh();renderView()}
function normHead(v){return String(v??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')}
function pickCol(headers,aliases){return headers.findIndex(h=>aliases.includes(normHead(h)))}
function findImportHeader(rows){
 const aliases={nama:['nama','namakaryawan','name','employeename','namalengkap'],employee:['employee','statuskepegawaian','employeetype','employeecategory','employeestatuscategory','tipekaryawan','jeniskaryawan'],category:['category','kategori','employeecategory','employmentcategory'],nik:['nik','nomorindukkependudukan','noidentitas'],status:['status','employmentstatus','employeestatus','statusemployee','statuskaryawan','statuskepegawaian','statuskontrak','statusaktif','statuspegawai','statuspekerjaan','karyawanstatus'],service:['serviceyear','serviceyears','serviceyr','service','masakerja','masakerjatahun','tahunmasakerja','tenure','tenureyears','workingyears','lamakerja','tahunbekerja'],join:['joindateactual','joindate','actualjoindate','tanggalmasukaktual','tanggalmasuk','tglmasuk','hiredate','tanggalbergabung','startdate','tglbergabung'],dept:['deptuser','departemen','department','dept'],bc:['barcode','kodebarcode','noinduk','idkaryawan','employeeid','nik','nomorkaryawan','badge','employeeidnumber','id']};
 let best=null;
 for(let i=0;i<Math.min(rows.length,20);i++){
  const h=(rows[i]||[]).map(x=>String(x??'').trim());
  const ix={};for(const k of Object.keys(aliases))ix[k]=pickCol(h,aliases[k]);
  const score=(ix.nama>=0?3:0)+(ix.status>=0?4:0)+(ix.employee>=0?4:0)+(ix.category>=0?4:0)+(ix.nik>=0?2:0)+(ix.service>=0||ix.join>=0?2:0)+(ix.bc>=0?1:0);
  if(ix.nama>=0&&ix.status>=0&&ix.employee>=0&&ix.category>=0&&(ix.service>=0||ix.join>=0)&&(!best||score>best.score))best={headerIndex:i,headers:h,ix,score};
 }
 return best;
}
function tenureFromDate(v){if(v===undefined||v===null||v==='')return null;let d;if(v instanceof Date)d=v;else if(typeof v==='number'&&typeof XLSX!=='undefined'){const z=XLSX.SSF.parse_date_code(v);d=z?new Date(z.y,z.m-1,z.d):null}else{const z=String(v).trim();let m=z.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);d=m?new Date(+m[3],+m[2]-1,+m[1]):new Date(z)}if(!d||isNaN(d))return null;const ref=new Date(2026,11,22);return Math.max(0,(ref-d)/(365.2425*86400000))}
function isActiveStatus(v){return normHead(v)==='aktif'}
function isEmployeeType(v){return normHead(v)==='employee'}
function parseServiceYear(v){if(v===undefined||v===null||String(v).trim()==='')return null;if(typeof v==='number'&&Number.isFinite(v))return v>=0?v:null;const z=String(v).trim().toLowerCase().replace(/,/g,'.');let m=z.match(/(-?\d+(?:\.\d+)?)\s*(?:year|years|yr|yrs|thn|tahun)\s*(?:(\d+(?:\.\d+)?)\s*(?:month|months|mo|mos|bulan))?/);if(m)return Math.max(0,Number(m[1])+(Number(m[2]||0)/12));m=z.match(/^(\d+(?:\.\d+)?)$/);return m?Number(m[1]):null}
async function importRows(rows){
 if(!rows.length)throw Error('Sheet tidak memiliki data.');
 const found=findImportHeader(rows);
 if(!found)throw Error('Header Excel tidak terbaca. Pastikan terdapat kolom Nama, Employee, Status, Category, dan Service Year atau Join Date Actual.');
 const {headerIndex,ix}=found;
 // Prioritaskan kolom dengan header persis 'Status' bila tersedia.
 const headerCells=(rows[headerIndex]||[]).map(v=>String(v??'').trim());
 const exactStatusCol=headerCells.findIndex(v=>normHead(v)==='status');
 if(exactStatusCol>=0)ix.status=exactStatusCol;
 // Excel bisa punya dua kolom 'Category' (mis. DIRECT/INDIRECT dan PERMANENT/CONTRACT): pilih yang isinya Permanent/Contract.
 {const re=/^(permanent|permanent\s+salaried|contract)$/i,dataRows=rows.slice(headerIndex+1);let bestN=-1;
  headerCells.forEach((h,c)=>{if(!['category','kategori','employeecategory','employmentcategory'].includes(normHead(h)))return;const n=dataRows.reduce((a,r)=>a+(re.test(String((r||[])[c]??'').trim())?1:0),0);if(n>bestN){bestN=n;ix.category=c}})}
 if(ix.status<0)throw Error('Kolom Status tidak ditemukan. Pastikan file Excel memiliki kolom bernama Status.');
 if(ix.category<0)throw Error('Kolom Category tidak ditemukan. Pastikan file Excel memiliki kolom Category dengan nilai Permanent, Permanent Salaried, atau Contract.');
 const have=new Set(),incoming=[];let skipped=0,skippedNonEmployee=0,skippedNonActive=0,skippedNoNik=0;
 for(const row of rows.slice(headerIndex+1)){
  if(!row||row.every(v=>v==null||String(v).trim()===''))continue;
  const employeeType=String(row[ix.employee]??'').trim();
  const employmentStatus=String(row[ix.status]??'').trim();
  const category=String(row[ix.category]??'').trim();
  if(!isEmployeeType(employeeType)){skipped++;skippedNonEmployee++;continue}
  if(!isActiveStatus(employmentStatus)){skipped++;skippedNonActive++;continue}
  if(!/^(permanent|permanent\s+salaried|contract)$/i.test(category)){skipped++;continue}
  const nama=String(row[ix.nama]??'').trim();if(!nama){skipped++;continue}
  const nik=ix.nik>=0?String(row[ix.nik]??'').trim():'';
  if(!nik){skipped++;skippedNoNik++;continue}
  let bc=ix.bc>=0?String(row[ix.bc]??'').trim():'';if(!bc)bc=nik;
  const joinRaw=ix.join>=0?row[ix.join]:'';
  let mk=ix.join>=0?tenureFromDate(joinRaw):null;if(mk===null&&ix.service>=0)mk=parseServiceYear(row[ix.service]);
  if(mk===null||!Number.isFinite(mk)||mk<0){skipped++;continue}
  if(have.has(bc)){skipped++;continue}have.add(bc);
  const joinDate=joinRaw instanceof Date?`${joinRaw.getFullYear()}-${String(joinRaw.getMonth()+1).padStart(2,'0')}-${String(joinRaw.getDate()).padStart(2,'0')}`:String(joinRaw??'').trim();
  incoming.push({bc,nama,nik,mk:Number(mk.toFixed(2)),joinDate,employmentStatus,category,dept:ix.dept>=0?String(row[ix.dept]??'').trim():'',in:false,inAt:null,win:false,at:null,pid:null});
 }
 if(!incoming.length)throw Error(`Tidak ada peserta valid. ${skippedNonEmployee} baris bukan Employee, ${skippedNonActive} baris status bukan Aktif, dan ${skippedNoNik} baris tanpa NIK dilewati. Pastikan Category berisi Permanent, Permanent Salaried, atau Contract.`);
 await uploadPeople(incoming);toast(`${incoming.length} Employee Aktif berhasil diimpor; ${skippedNonEmployee} bukan Employee, ${skippedNonActive} bukan Aktif, ${skippedNoNik} tanpa NIK, dan ${skipped} total baris dilewati.`)
}
function loadXLSX(){return typeof XLSX!=='undefined'?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>no(Error('Library Excel gagal dimuat. Periksa koneksi internet.'));document.head.appendChild(s)})}
function imp(i){const f=i.files[0];if(!f)return;if(!/\.csv$|\.txt$/i.test(f.name)&&typeof XLSX==='undefined'){loadXLSX().then(()=>imp(i)).catch(err=>{toast(err.message);i.value=''});return}const r=new FileReader();r.onload=()=>{try{let rows;if(/\.csv$|\.txt$/i.test(f.name)){const text=r.result.replace(/^\ufeff/,'');const lines=text.split(/\r?\n/).filter(x=>x.trim());rows=lines.map(line=>{const sep=line.includes('\t')?'\t':line.includes(';')?';':',';return line.split(sep).map(x=>x.trim().replace(/^"|"$/g,''))})}else{if(typeof XLSX==='undefined')throw Error('Library Excel belum termuat. Periksa koneksi internet.');const wb=XLSX.read(r.result,{type:'array',cellDates:true});const ws=wb.Sheets[wb.SheetNames[0]];rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:true})}if(S.people.length&&!confirm('Impor akan mengganti daftar karyawan yang saat ini tersimpan. Lanjutkan?'))return;return importRows(rows).catch(err=>toast(err.message||'Gagal mengimpor.'))}catch(err){toast(err.message||'Gagal membaca file.')}finally{i.value=''}};if(/\.csv$|\.txt$/i.test(f.name))r.readAsText(f);else r.readAsArrayBuffer(f)}
/* ---------- Tambah data tanpa menghapus: sheet "All Employee" + "Peserta EmGath" ---------- */
function buildAddRows(allRows,pesRows){
 const col=(h,al)=>h.findIndex(x=>al.includes(normHead(x))),hd=a=>(a[0]||[]).map(v=>String(v??''));
 const ha=hd(allRows),hp=hd(pesRows);
 const A={nik:col(ha,['nik']),nama:col(ha,['name','nama']),join:col(ha,['joindateactual','joindate']),svc:col(ha,['serviceyear']),stat:col(ha,['status']),dept:col(ha,['deptuser','deptowner','departemen'])};
 const re=/^(permanent|permanent\s+salaried|contract)$/i;let best=-1;ha.forEach((h,c)=>{if(normHead(h)!=='category')return;const n=allRows.slice(1).reduce((t,r)=>t+(re.test(String((r||[])[c]??'').trim())?1:0),0);if(n>best){best=n;A.cat=c}});
 const P={nik:col(hp,['nik']),nama:col(hp,['nama','name']),dept:col(hp,['departemen','department','dept']),join:col(hp,['joindate','joindateactual']),svc:col(hp,['serviceyear'])};
 if(A.nik<0||A.nama<0||P.nik<0||P.nama<0)throw Error('Kolom NIK / Nama tidak ditemukan di sheet All Employee atau Peserta EmGath.');
 const ds=v=>v instanceof Date?`${v.getFullYear()}-${String(v.getMonth()+1).padStart(2,'0')}-${String(v.getDate()).padStart(2,'0')}`:String(v??'').trim();
 const emp=new Map();allRows.slice(1).forEach(r=>{const k=String((r||[])[A.nik]??'').trim();if(!k)return;let mk=A.join>=0?tenureFromDate(r[A.join]):null;if(mk==null&&A.svc>=0)mk=parseServiceYear(r[A.svc]);
  emp.set(k,{category:A.cat>=0?String(r[A.cat]??'').trim():'',status:A.stat>=0?String(r[A.stat]??'').trim():'Aktif',dept:A.dept>=0?String(r[A.dept]??'').trim():'',join:A.join>=0?ds(r[A.join]):'',mk})});
 const out=[],seen=new Set(),st={baris:0,karyawan:0,nonKaryawan:0,keluarga:0,dobel:0};
 for(const r of pesRows.slice(1)){if(!r||r.every(v=>v==null||String(v).trim()===''))continue;
  const nama=String(r[P.nama]??'').replace(/\s+/g,' ').trim();if(!nama)continue;st.baris++;
  const raw=String(r[P.nik]??'').trim();let nik,cat,type;const e=emp.get(raw);
  if(!raw||/\bfamily\b/i.test(nama)){st.baris--;st.keluarga++;continue} // keluarga (tanpa NIK / bertanda Family) tidak ikut dihitung
  if(!/^\d+$/.test(raw)){st.baris--;st.nonKaryawan++;continue} // hanya yang punya NIK asli (angka); Internship/PKL/CS/IT/Klinik/Security tidak ikut
  else if(/^\d+$/.test(raw)){nik=raw;cat=e?e.category:'';type='karyawan'}
  else{nik=raw.toUpperCase().replace(/\s+/g,'-').replace(/[^\w.\-]/g,'');cat='Non-Employee';type='nonKaryawan'}
  if(!nik||seen.has(nik)){st.dobel++;continue}seen.add(nik);
  let mk=P.join>=0?tenureFromDate(r[P.join]):null;if(mk==null&&P.svc>=0)mk=parseServiceYear(r[P.svc]);if(mk==null&&e)mk=e.mk;if(mk==null||!Number.isFinite(mk))mk=0;
  const join=P.join>=0&&r[P.join]?ds(r[P.join]):(e?e.join:'');
  st[type]++;
  out.push({bc:nik,nama,nik,mk:Number(mk.toFixed(2)),joinDate:join,employmentStatus:e&&e.status?e.status:'Aktif',category:cat,dept:(P.dept>=0&&String(r[P.dept]??'').trim())||(e?e.dept:''),in:false,inAt:null,win:false,at:null,pid:null})}
 return {incoming:out,stats:st}}
let addPend=null;
function impAdd(i){const f=i.files[0];if(!f)return;const run=()=>{const r=new FileReader();r.onload=()=>{try{const wb=XLSX.read(r.result,{type:'array',cellDates:true});
  const nm=k=>wb.SheetNames.find(n=>normHead(n)===k);const a=nm('allemployee'),p=nm('pesertaemgath');
  if(!a||!p)throw Error('Sheet "All Employee" dan "Peserta EmGath" tidak ditemukan di file ini.');
  const g=n=>XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,defval:'',raw:true});
  const {incoming,stats}=buildAddRows(g(a),g(p));const have=new Set(S.people.map(x=>x.bc)),fresh=incoming.filter(x=>!have.has(x.bc));
  addPend=fresh;const o=$('ov');o.className='ov show';
  o.innerHTML=`<div class="lc"><h2>Tambah Data Peserta</h2><p class="m">Peserta EmGath ber-NIK: <b>${stats.baris}</b> orang. Dilewati: ${stats.nonKaryawan} Internship/PKL/CS/IT/Klinik/Security (tanpa NIK) dan ${stats.keluarga} baris Family.</p><p class="m">Sudah ada di database (dilewati): <b>${incoming.length-fresh.length}</b>. <b>Akan ditambahkan: ${fresh.length}</b> orang. Data lama, status scan, dan pemenang tidak diubah.</p><div class="bs"><button class="btn g" ${fresh.length?'':'disabled'} onclick="impAddGo()">Tambahkan ${fresh.length} orang</button><button class="btn" onclick="$('ov').className='ov'">Batal</button></div></div>`}
  catch(e){toast(e.message||'Gagal membaca file.')}finally{i.value=''}};r.readAsArrayBuffer(f)};
 if(typeof XLSX==='undefined')loadXLSX().then(run).catch(e=>{toast(e.message);i.value=''});else run()}
async function impAddGo(){const L=addPend||[];addPend=null;$('ov').className='ov';if(!L.length)return;
 try{toast('Menambahkan '+L.length+' peserta ke database...');let n=0;for(let i=0;i<L.length;i+=400)n+=(await api('import',{mode:'add',first:false,rows:L.slice(i,i+400)})).inserted||0;await refresh();renderView();toast(n+' peserta ditambahkan. Daftar barcode tambahan sedang diunduh.');
  XlsxLite.download([{name:'Barcode Tambahan',widths:[6,18,32,40,70],rows:[['No','NIK','Nama','Teks Barcode (NIK,Nama)','URL QR Code'].map(v=>({v,s:1}))].concat(L.map((x,i)=>{const t=x.nik+','+x.nama;return[i+1,x.nik,x.nama,t,'https://quickchart.io/qr?text='+encodeURIComponent(t)]}))}],'barcode-tambahan-gathering-versigent-2026.xlsx')}
 catch(e){toast(e.message||'Gagal menambahkan.')}}
function demo(){if(S.people.length&&!confirm('Ganti data peserta yang ada dengan data demo?'))return;const A=['Budi','Siti','Agus','Intan','Rizky','Wulan','Bayu','Dewi','Ahmad','Putri'],B=['Santoso','Rahayu','Wijaya','Nugroho','Pratama','Kusuma','Utami','Setiawan'];
uploadPeople(Array.from({length:300},(_,i)=>({bc:String(i+1).padStart(4,'0'),nama:A[rn(10)]+' '+B[rn(8)],nik:String(100000+rn(900000)),mk:rn(48)/2,category:rn(2)?'Permanent':'Contract',employmentStatus:'Aktif',in:i<240,inAt:i<240?new Date().toISOString():null}))).catch(e=>toast(e.message))}
document.addEventListener('pointerdown',()=>Snd.unlock(),{once:true});
render();

/* ---------- Buka kunci: klik 5x logo Z di halaman depan ---------- */
let zn=0,zt=0;
function zc(){if(ACC.mode!='locked'||U)return;clearTimeout(zt);zn++;zt=setTimeout(()=>zn=0,2500);if(zn<5)return;zn=0;unl('')}
async function unl(code){try{const r=await api('unlock',{code});if(r.ok){Object.assign(ACC,r);$('ov').className='ov';renderView();toast('Web diaktifkan. Silakan login.');return}
 const o=$('ov');o.className='ov show';o.innerHTML=`<form class="lc" onsubmit="return unf(event)"><h2>Buka Kunci</h2><label>Kode</label><input id="uc" type="password" autocomplete="off" required><div class="err" id="ue">${esc(r.error||'')}</div><button class="btn g">Buka</button><button type="button" class="btn" onclick="$('ov').className='ov'">Batal</button></form>`;$('uc').focus()}
 catch(e){toast(e.message)}}
function unf(e){e.preventDefault();unl($('uc').value);return false}

/* Tombol Spasi di keyboard = Mulai Pengundian (halaman Undian, Panitia). Tidak aktif saat mengetik di kolom isian atau saat jendela lain terbuka. */
document.addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 if(!U||U.r!='panitia'||V!='draw'||busy)return;const t=e.target,tag=t&&t.tagName;
 if(tag=='INPUT'||tag=='TEXTAREA'||tag=='SELECT'||(t&&t.isContentEditable))return;
 const ov=$('ov');if(ov&&ov.className.includes('show'))return;
 e.preventDefault();draw()});
