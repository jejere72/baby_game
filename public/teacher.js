var app=document.getElementById("app"),T=null,st=null,drawn="",cur="";
document.getElementById("say").onclick=function(){say(cur)};
try{T=JSON.parse(sessionStorage.getItem("T"))}catch(e){}
function startScreen(msg){app.innerHTML="";head(0);app.appendChild(el("div","scene","👩‍🏫🧑‍🤝‍🧑"));app.appendChild(el("p","q","새 방을 만들어요. 학생들이 번호로 들어와요."));
  if(msg)app.appendChild(el("p","fb no",msg));
  var b=el("button","go","새 방 만들기");b.type="button";b.onclick=async function(){var r=await api({a:"create"});if(r.code){T={code:r.code,tk:r.token};sessionStorage.setItem("T",JSON.stringify(T));loop()}else startScreen("방을 만들지 못했어요. 잠시 뒤에 다시 해 봐요.")};app.appendChild(b)}
async function poll(){
  var r=await api(null,"code="+T.code+"&tk="+T.tk);
  if(r.status===404){sessionStorage.removeItem("T");T=null;startScreen("방이 사라졌어요. 새로 만들어요.");return false}
  if(r.e)return true;st=r;
  var key=JSON.stringify([r.idx,r.phase,r.counts,r.voters,r.n]);if(key!==drawn){drawn=key;draw()}return true}
async function loop(){while(T){var ok=await poll();if(!ok)break;await new Promise(function(f){setTimeout(f,2000)})}}
function draw(){
  app.innerHTML="";var top=el("div");top.appendChild(el("p","sm","학생 주소: "+location.origin+"/   입장 번호"));top.appendChild(el("div","code",T.code));
  top.appendChild(el("p","sm","👥 들어온 사람 "+(st.n||0)+"명"+(st.idx<SCENES.length?"  ·  ✋ 고른 사람 "+(st.total||0)+"명":"")));app.appendChild(top);
  if(st.idx>=SCENES.length){head(5);cur="모두 끝까지 했어요.";app.appendChild(el("div","scene","🎉👨‍👩‍👧🎓"));app.appendChild(el("p","q","모두 끝까지 했어요! 이야기를 나눠 봐요."));return}
  var q=SCENES[st.idx];head(q.g);cur=q.q;
  app.appendChild(el("div","scene",q.s));app.appendChild(el("p","q",q.q));
  var res=st.phase==="result";
  app.appendChild(cardsFor(q,{show:res,counts:st.counts,voters:st.voters}));
  if(res){var good=q.c.filter(function(o){return o[2]})[0];var f=el("div","fb ok");f.appendChild(el("big","","👍"));f.appendChild(el("span","",good[3]));app.appendChild(f);say(good[3])}
  var row=el("div","row2"),b=el("button","go",res?(st.idx===SCENES.length-1?"끝내기":"다음 장면 ▶"):"결과 보기 ✅");b.type="button";
  b.onclick=async function(){b.disabled=true;await api({a:res?"next":"phase",code:T.code,tk:T.tk});await poll()};row.appendChild(b);
  var n=el("button","pill","새 방 만들기");n.type="button";n.onclick=function(){if(confirm("지금 방을 닫고 새로 만들까요?")){sessionStorage.removeItem("T");T=null;startScreen()}};row.appendChild(n);app.appendChild(row);
  app.appendChild(el("p","sm","💡 결과를 보기 전에 \"왜 그걸 골랐어요?\"하고 이야기해 보세요."));
}
if(T)loop();else startScreen();
