/* Efek suara (dibuat langsung dengan WebAudio, tanpa file audio). Tombol 🔊/🔇 di pojok atas untuk membisukan. */
const Snd=(()=>{
let C=null,on=true;try{on=localStorage.gvsnd!=='0'}catch{}
const N=[523.25,587.33,659.25,783.99,880,1046.5]; // tangga nada pentatonik
const ac=()=>{try{C=C||new(window.AudioContext||window.webkitAudioContext)();if(C.state==='suspended')C.resume()}catch{C=null}return C};
const vib=p=>{try{if(navigator.vibrate)navigator.vibrate(p)}catch{}};
function tone(f,d,ty,v,at,to){const a=ac();if(!a||!on)return;const t=a.currentTime+(at||0),o=a.createOscillator(),g=a.createGain();
 o.type=ty||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.1,t+Math.min(.015,d/4));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.03)}
function noise(d,v,f,at,crackle){const a=ac();if(!a||!on)return;const t=a.currentTime+(at||0),n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);
 for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;
 const fl=a.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f||1800;fl.Q.value=.7;const g=a.createGain();
 if(crackle){const st=.03;for(let k=0;k*st<d;k++){const fade=Math.min(1,(d-k*st)/.8,k*st/.2+.2);g.gain.setValueAtTime((.25+Math.random()*.75)*v*fade,t+k*st)}}
 else{g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
 s.connect(fl);fl.connect(g);g.connect(a.destination);s.start(t);s.stop(t+d)}
return{
 unlock:ac,isOn:()=>on,
 toggle(){on=!on;try{localStorage.gvsnd=on?'1':'0'}catch{}if(on)tone(880,.12,'sine',.1);return on},
 // --- pengundian ---
 riser(sec){const a=ac();if(!a||!on)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='sawtooth';
  o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(380,t+sec);
  g.gain.setValueAtTime(.004,t);g.gain.linearRampToValueAtTime(.045,t+sec);g.gain.linearRampToValueAtTime(.0001,t+sec+.05);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+sec+.1)},          // suara naik selama 5 detik mengacak
 tick(p){tone(N[(Math.random()*6)|0]*(.5+(p||0)*.5),.06,'triangle',.07)},       // detak mesin acak
 hit(){tone(140,.4,'sine',.28,0,40);noise(.18,.12,900)},                          // dentum saat acakan berhenti
 lock(i,n){tone(N[i%6]*(i>=6?2:1),.4,'triangle',.13);tone(N[i%6]*2,.25,'sine',.05);                // ding per digit NIK
  if(i===n-1){[523.25,659.25,783.99,1046.5].forEach(f=>tone(f,.9,'triangle',.07,.05))}},
 win(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,.28,'square',.07,i*.12));
  [523.25,659.25,783.99,1046.5,1318.5].forEach(f=>tone(f,1.3,'triangle',.09,.55));noise(3,.16,1900,.45,true)}, // fanfare + tepuk tangan
 // --- scan ---
 // Getar HP ikut dibunyikan di tiap hasil scan. Tidak ikut tombol 🔊/🔇, jadi tetap getar saat HP disenyapkan.
 // (Android Chrome/Edge/Firefox. iPhone/iPad tidak mendukung getar dari web.)
 beep(){vib(60);tone(1200,.08,'square',.05)},                                     // barcode terbaca: getar pendek
 ok(){vib([90,50,90]);tone(880,.1,'sine',.12);tone(1320,.16,'sine',.12,.1)},      // berhasil: dua getar
 warn(){vib([140,80,140]);tone(440,.14,'square',.06);tone(440,.14,'square',.06,.2)}, // sudah pernah scan: dua getar lebih berat
 err(){vib(450);tone(200,.32,'sawtooth',.07)}                                      // tidak terdaftar / ditolak: getar panjang
}})();
