const $ = id => document.getElementById(id);
const symbols = {
 EURUSD:{price:1.08425,digits:5,change:.18}, GBPUSD:{price:1.27184,digits:5,change:-.12},
 USDJPY:{price:149.382,digits:3,change:.09}, XAUUSD:{price:2034.62,digits:2,change:.34},
 XAGUSD:{price:24.183,digits:3,change:-.21}, USOIL:{price:78.42,digits:2,change:.27}
};
let current="EURUSD", timeframe="M5", candles=[], deferredPrompt=null;
const rand=(a,b)=>a+Math.random()*(b-a);
function makeCandles(){
 const base=symbols[current].price; let p=base*(1-rand(.002,.008)); candles=[];
 for(let i=0;i<65;i++){let drift=rand(-.0007,.0007),o=p,c=p*(1+drift),h=Math.max(o,c)*(1+rand(.00005,.0005)),l=Math.min(o,c)*(1-rand(.00005,.0005));candles.push({o,h,l,c});p=c;}
}
function drawChart(){
 const canvas=$("priceChart"), rect=canvas.getBoundingClientRect(), dpr=window.devicePixelRatio||1;
 canvas.width=Math.max(1,rect.width*dpr);canvas.height=Math.max(1,rect.height*dpr);
 const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);const w=rect.width,h=rect.height;
 ctx.clearRect(0,0,w,h);ctx.strokeStyle="#252a32";ctx.lineWidth=1;
 for(let i=1;i<5;i++){let y=h*i/5;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
 const min=Math.min(...candles.map(x=>x.l)),max=Math.max(...candles.map(x=>x.h)),pad=15,step=(w-28)/candles.length;
 const y=v=>h-pad-(v-min)/(max-min)*(h-pad*2);
 candles.forEach((c,i)=>{let x=14+i*step+step/2,up=c.c>=c.o;ctx.strokeStyle=up?"#39c58b":"#f06b70";ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y(c.h));ctx.lineTo(x,y(c.l));ctx.stroke();let top=y(Math.max(c.o,c.c)),bottom=y(Math.min(c.o,c.c));ctx.fillRect(x-Math.max(2,step*.27),top,Math.max(3,step*.54),Math.max(1,bottom-top));});
 const last=candles[candles.length-1].c;ctx.setLineDash([4,4]);ctx.strokeStyle="#d8ad52";ctx.beginPath();ctx.moveTo(0,y(last));ctx.lineTo(w,y(last));ctx.stroke();ctx.setLineDash([]);
}
function trendFor(arr){let n=arr.length,fast=arr.slice(-Math.min(8,n)).reduce((a,x)=>a+x.c,0)/Math.min(8,n),slow=arr.slice(-Math.min(21,n)).reduce((a,x)=>a+x.c,0)/Math.min(21,n);return fast>slow*1.00008?"BULLISH":fast<slow*.99992?"BEARISH":"NEUTRAL";}
function analyse(){
 const closes=candles.map(c=>c.c), last=candles.at(-1),prev=candles.at(-2);
 const trend=trendFor(candles),score=(trend!=="NEUTRAL"?2:1)+(last.c>last.o?1:0)+(last.c>prev.h?2:0)+(last.l<prev.l?1:0)+(Math.abs(last.c-last.o)>(last.h-last.l)*.55?1:0);
 let signal=score>=6&&trend==="BULLISH"?"BUY":score>=6&&trend==="BEARISH"?"SELL":"WAIT";
 $("signalValue").textContent=signal;$("signalValue").style.color=signal==="BUY"?"var(--green)":signal==="SELL"?"var(--red)":"var(--gold2)";
 $("signalReason").textContent=signal==="WAIT"?"No high-score setup confirmed":`Illustrative ${trend.toLowerCase()} setup`;
 $("scoreValue").textContent=`${Math.min(score,8)} / 8`;$("scoreMeter").style.width=`${Math.min(score,8)/8*100}%`;
 $("trendM5").textContent=trend;$("trendM15").textContent=trend;$("trendH1").textContent=trend;
 $("trendM5").style.color=trend==="BULLISH"?"var(--green)":trend==="BEARISH"?"var(--red)":"var(--gold2)";
 ["trendM15","trendH1"].forEach(id=>$(id).style.color=$("trendM5").style.color);
 $("liquidity").textContent=last.l<prev.l?"Possible low sweep":last.h>prev.h?"Possible high sweep":"Not detected";
 $("structure").textContent=last.c>prev.h?"Bullish break":last.c<prev.l?"Bearish break":"Range";
 $("fvg").textContent=Math.abs(last.c-prev.c)>(last.h-last.l)*.7?"Possible gap":"Not detected";
 const mid=(Math.max(...candles.slice(-20).map(c=>c.h))+Math.min(...candles.slice(-20).map(c=>c.l)))/2;
 $("pd").textContent=last.c>mid?"Premium":"Discount";
 $("orderBlock").textContent=last.c>last.o?"Bullish candidate":"Bearish candidate";
 const hr=new Date().getUTCHours();$("session").textContent=hr>=7&&hr<16?"London overlap":hr>=12&&hr<21?"New York":"Asia / quiet";
 const price=symbols[current].price*(1+(last.c-closes[0])/closes[0]);$("lastPrice").textContent=price.toFixed(symbols[current].digits);
 $("priceChange").textContent=`${symbols[current].change>0?"+":""}${symbols[current].change.toFixed(2)}% · DEMO`;
 $("priceChange").className="change "+(symbols[current].change>=0?"positive":"negative");
}
function renderStrength(){
 const items=[["USD",63],["EUR",57],["GBP",48],["JPY",39],["CHF",44],["CAD",53],["AUD",34],["NZD",42]];
 $("strengthList").innerHTML=items.map(([c,v])=>`<div class="strength-item"><strong>${c}</strong><div class="bar"><span style="width:${v}%"></span></div><em>${v}/100</em></div>`).join("");
}
function renderWatchlist(){
 $("watchlist").innerHTML=Object.entries(symbols).map(([s,v])=>`<div class="watch-row"><div><b>${s==="XAUUSD"?"GOLD":s==="XAGUSD"?"SILVER":s==="USOIL"?"US OIL":s.slice(0,3)+"/"+s.slice(3)}</b><small>DEMO MARKET</small></div><b>${v.price.toFixed(v.digits)}</b><span class="${v.change>=0?"positive":"negative"}">${v.change>0?"+":""}${v.change.toFixed(2)}%</span></div>`).join("");
}
function update(){makeCandles();drawChart();analyse();renderWatchlist();}
$("symbolSelect").addEventListener("change",e=>{current=e.target.value;update();});
document.querySelectorAll(".tf").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tf").forEach(x=>x.classList.remove("active"));b.classList.add("active");timeframe=b.dataset.tf;update();}));
$("refreshBtn").addEventListener("click",()=>{Object.values(symbols).forEach(v=>{v.price*=1+rand(-.0004,.0004);v.change+=rand(-.03,.03)});update();});
window.addEventListener("resize",drawChart);
function clock(){ $("marketClock").textContent=new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit",second:"2-digit"});}
setInterval(clock,1000);clock();renderStrength();update();

$("enableNotifications").addEventListener("click",async()=>{
 if(!("Notification" in window)){ $("notificationStatus").textContent="Notifications are not supported by this browser.";return;}
 const p=await Notification.requestPermission();
 $("notificationStatus").textContent=p==="granted"?"Permission granted. Demo alerts can be shown while the app is active.":`Notification permission: ${p}.`;
 if(p==="granted")new Notification("FSMI PRO",{body:"Phone notifications are enabled for this demo app."});
});
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").hidden=false;});
$("installBtn").addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("installBtn").hidden=true;});
