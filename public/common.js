window.AV=["🐶","🐱","🐰","🐻","🐼","🦊","🐸","🐵","🦁","🐯","🐷","🐮"];
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n}
function say(x){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(x);u.lang="ko-KR";u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
function rid(n){var s="abcdefghjkmnpqrstuvwxyz23456789",o="";for(var i=0;i<n;i++)o+=s[Math.floor(Math.random()*s.length)];return o}
async function api(body,qs){
  try{
    var r=body?await fetch("/api/room",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)}):await fetch("/api/room?"+qs,{cache:"no-store"});
    var j=await r.json();j.status=r.status;return j;
  }catch(e){return{e:"net",status:0}}
}
function head(g){var b=document.getElementById("grow");b.innerHTML="";GROW.forEach(function(x,k){var d=el("div",k<g?"on":k===g?"now":"");d.appendChild(el("span","",x[0]));d.appendChild(document.createTextNode(x[1]));b.appendChild(d)})}
function cardsFor(q,opt){ // opt: {onPick, mine, show(result), counts, voters}
  var grid=el("div","grid");
  q.c.forEach(function(o,k){
    var b=el("button","pick");b.type="button";b.appendChild(el("b","",o[0]));b.appendChild(el("span","",o[1]));
    if(opt.mine===k)b.classList.add("mine");
    if(opt.show&&o[2]){b.classList.add("right");b.appendChild(el("span","tag","✅ 정답"))}
    if(opt.counts){b.appendChild(el("div","cnt","👥 "+(opt.counts[k]||0)))}
    if(opt.voters){b.appendChild(el("div","chips",(opt.voters[k]||[]).map(function(a){return AV[a]||"🙂"}).join("")))}
    if(opt.mine===k)b.appendChild(el("span","tag","✋ 내 선택"));
    if(opt.onPick)b.onclick=function(){opt.onPick(k)};else b.disabled=true;
    grid.appendChild(b)});
  return grid;
}
