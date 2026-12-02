var app=document.getElementById("app"),me=null,st=null,drawn="",mine={},cur="";
document.getElementById("say").onclick=function(){say(cur)};
try{me=JSON.parse(sessionStorage.getItem("me"))}catch(e){}
function joinScreen(msg){
  app.innerHTML="";head(0);
  app.appendChild(el("div","scene","🚪👋"));app.appendChild(el("p","q","선생님 화면의 4자리 번호를 써요"));
  var inp=el("input","in");inp.inputMode="numeric";inp.maxLength=4;inp.placeholder="0000";inp.setAttribute("aria-label","방 번호");app.appendChild(inp);
  app.appendChild(el("p","q","나는 어떤 동물일까요?"));
  var av=-1,g=el("div","avs");AV.forEach(function(a,k){var b=el("button","",a);b.type="button";b.setAttribute("aria-label","동물 "+(k+1));b.onclick=function(){av=k;[].forEach.call(g.children,function(x,j){x.classList.toggle("sel",j===k)})};g.appendChild(b)});app.appendChild(g);
  var m=el("p","fb no",msg||"");if(!msg)m.style.display="none";app.appendChild(m);
  var go=el("button","go","들어가기");go.type="button";go.onclick=async function(){
    var code=inp.value.replace(/\D/g,"");if(code.length!==4||av<0){m.style.display="block";m.textContent="번호 4자리와 동물을 골라요.";return}
    var p=rid(8),r=await api({a:"join",code:code,pid:p,av:av});
    if(r.ok){me={code:code,pid:p,av:av};sessionStorage.setItem("me",JSON.stringify(me));loop()}else{m.style.display="block";m.textContent="방을 찾을 수 없어요. 번호를 다시 확인해요."}};
  app.appendChild(go);
}
async function poll(){
  var r=await api(null,"code="+me.code);
  if(r.status===404){sessionStorage.removeItem("me");me=null;joinScreen("방이 없어요. 번호를 다시 써요.");return false}
  if(r.e){return true}
  st=r;var key=r.idx+":"+r.phase+":"+(r.counts?1:0);
  if(key!==drawn){drawn=key;draw()}
  return true;
}
async function loop(){while(me){var ok=await poll();if(!ok)break;await new Promise(function(f){setTimeout(f,2500)})}}
function draw(){
  app.innerHTML="";window.scrollTo(0,0);
  if(st.idx>=SCENES.length){head(5);cur="모두 끝까지 했어요. 잘했어요!";app.appendChild(el("div","scene","🎉👨‍👩‍👧🎓"));app.appendChild(el("p","q","모두 끝까지 했어요!"));app.appendChild(el("p","q","아이는 어른이 될 때까지 함께 키워요. 힘들면 도움을 요청해요."));return}
  var q=SCENES[st.idx];head(q.g);cur=q.q;
  app.appendChild(el("div","scene",q.s));app.appendChild(el("p","q",q.q));
  var res=st.phase==="result";
  var grid=cardsFor(q,{mine:mine[st.idx],show:res,counts:res?st.counts:null,onPick:res?null:async function(k){
    mine[st.idx]=k;var r=await api({a:"vote",code:me.code,pid:me.pid,av:me.av,choice:k});if(r.ok){draw()}}});
  app.appendChild(grid);
  if(!res){app.appendChild(el("p","sm",mine[st.idx]===undefined?"그림을 눌러서 골라요.":"✋ 골랐어요! 선생님이 결과를 볼 때까지 바꿀 수 있어요."))}
  else{var m=mine[st.idx],c=q.c[m],good=q.c.filter(function(o){return o[2]})[0];
    var f=el("div","fb "+(c&&c[2]?"ok":"no"));f.appendChild(el("big","",m===undefined?"🙂":c[2]?"👍":"🤔"));
    f.appendChild(el("span","",(c&&!c[2]?"내 선택: "+c[3]+" ":"")+"정답: "+good[3]));app.appendChild(f);say(good[3])}
  if(me){var h=el("button","pill","🙋 도움 요청하기");h.type="button";h.style.marginTop="14px";h.onclick=function(){var o=app.querySelector(".help");if(o){o.remove();return}app.appendChild(el("div","help","🙋 도움 카드: "+q.h))};app.appendChild(h)}
}
if(me)loop();else joinScreen();
