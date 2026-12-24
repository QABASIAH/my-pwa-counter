const countEl=document.getElementById('count'),statusEl=document.getElementById('status');
let count=0,running=false,stream=null,ctx=null,analyser=null,source=null,timer=null,lastHit=0;
const fa=n=>String(n).replace(/\\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
function show(){countEl.textContent=fa(count)}
function stop(){running=false;if(timer)clearInterval(timer);timer=null;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;if(ctx){ctx.close();ctx=null}document.getElementById('start').disabled=false;statusEl.textContent='متوقف شد'}
async function start(){if(running)return;if(!navigator.mediaDevices?.getUserMedia){statusEl.textContent='دسترسی میکروفون پشتیبانی نمی‌شود';return}
try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
ctx=new(window.AudioContext||window.webkitAudioContext)();await ctx.resume();source=ctx.createMediaStreamSource(stream);analyser=ctx.createAnalyser();analyser.fftSize=512;analyser.smoothingTimeConstant=.1;source.connect(analyser);
running=true;lastHit=0;document.getElementById('start').disabled=true;statusEl.textContent='در حال گوش دادن…';
const data=new Uint8Array(analyser.fftSize);timer=setInterval(()=>{if(!running)return;analyser.getByteTimeDomainData(data);let sum=0;for(let i=0;i<data.length;i++){const v=(data[i]-128)/128;sum+=v*v}const rms=Math.sqrt(sum/data.length),now=Date.now(),threshold=.035+(100-Number(document.getElementById('level').value))*.00125;if(rms>threshold&&now-lastHit>450){count++;show();lastHit=now;statusEl.textContent='ضربه تشخیص داده شد'}else if(now-lastHit>850)statusEl.textContent='در حال گوش دادن…'},50);
}catch(e){statusEl.textContent='اجازه میکروفون داده نشد';stop()}}
document.getElementById('start').addEventListener('click',start);document.getElementById('stop').addEventListener('click',stop);
document.getElementById('reset').addEventListener('click',()=>{count=0;show();statusEl.textContent=running?'در حال گوش دادن…':'آماده شمارش'});
window.addEventListener('pagehide',stop);if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
