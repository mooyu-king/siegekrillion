import{scout}from'./scout.mjs'
import{norm,groups,tr,labels,local,version}from'./bank.mjs'
import{bank,day,date,daily,practice,practiceDecks,markPractice,decide,rank,ranks,cuts,check,points,total,tiers,parseKey,shareKey}from'./rules.mjs'
import{btn,icon,nav,menu,esc,pic}from'./ui.mjs'
const $=s=>document.querySelector(s),game=$('#game'),panel=$('dialog'),storage='siege-'+version
let db={},canStore=true
try{
 db=JSON.parse(localStorage.getItem(storage)||'null')
 if(!db||typeof db!=='object'||Array.isArray(db)){
  const {lang,muted,level,best,days,played}=JSON.parse(localStorage.getItem('siege-A1')||'{}')||{}
  db={lang,muted,level,best,days,played}
 }
 if(!Array.isArray(db.days))db.days=[]
 if(!db.runs||typeof db.runs!=='object')db.runs={}
 if(![0,1,2].includes(db.lang))delete db.lang
 if(![0,1,2].includes(db.level))delete db.level
 for(const k of Object.keys(db.runs))if(+k.split('-')[0]<day()-8)delete db.runs[k]
}catch{db={};canStore=false}
let l=game?(db.lang??(navigator.languages||[navigator.language]).map(s=>({en:0,zh:1,es:2})[s.split('-')[0]]).find(i=>i!=null)??0):0
const t=(e,z,s)=>[e,z,s][l],tx=s=>tr(s,l),name=a=>local(a,l)+(local(a,l)!==a.name?' ('+a.name+')':''),mode=m=>m?t('Crowd','大众','Popular'):t('Rare','稀有','Raro'),mi=m=>m?'group':'gem'
const save=()=>{try{localStorage.setItem(storage,JSON.stringify(db))}catch{canStore=false}}
let g,free=0,topic=-1,opponent,install,clock,sound,toastTimer,calendarDay=day(),composing=false
function context(q,a){
 if(!a)return ''
 if([0,3,5,7,8].includes(q.cat))return (a.g==='0'?t('Launch lineup','首发阵容','Lanzamiento'):t('Year ','第 ','Año ')+a.g+t('',' 年',''))
 if(q.cat===2)return a.g==='A'?t('Attack gear','进攻装备','Ataque'):t('Defense gear','防守装备','Defensa')
 if(q.cat===1)return ({AR:t('Assault rifle','突击步枪','Fusil'),SG:t('Shotgun','霰弹枪','Escopeta'),DMR:t('Marksman rifle','精确射手步枪','Fusil de tirador'),HG:t('Handgun','手枪','Pistola')})[a.g]||a.g
 return ({US:t('USA','美国','EE. UU.'),EU:t('Europe','欧洲','Europa'),AS:t('Asia','亚洲','Asia'),BR:t('Brazil','巴西','Brasil'),NA:t('North America','北美','Norteamérica'),AP:t('Asia Pacific','亚太','Asia Pacífico')})[a.g]||tx(labels[q.cat])
}
const difficulty=i=>tx(['Recruit|新兵|Recluta','Standard|标准|Normal','Expert|专家|Experto'][i])
const deckKey='siege-draws-'+version
let recent=[],drawing=false,pending
function seen(){
 if(canStore)try{
  const saved=JSON.parse(localStorage.getItem(deckKey)||'[]')
  if(Array.isArray(saved))recent=saved
 }catch{canStore=false}
 return recent
}
function remaining(c){
 const used=new Set(seen())
 return practiceDecks[c].filter(n=>!used.has(n)).length
}
async function draw(m,c=-1,level=db.level??1,reset=[],short=false,same){
 if(drawing)return
 drawing=true
 try{
  const reserve=()=>{
   const history=seen().filter(id=>!reset.includes(bank[id]?.col))
   const {ids,blocked}=same?{ids:same.ids,blocked:[]}:practice(c,history,Math.random,short)
   if(blocked.length){
    const left=blocked[0].left
    pending={m,c,level,blocked}
    const categories=blocked.map(b=>topicLabel(b.c)).join(' / ')
    const description=left?t('Finish the last questions before restarting this topic.','先完成本主题剩余题，再决定是否重新洗牌。','Completa las últimas preguntas antes de reiniciar el tema.'):t('All questions in these topics have been dealt. Reshuffling allows repeats only in the listed topics.','这些主题的题已全部分配。重新洗牌后，仅这些主题会再次出现旧题。','Ya salieron todas las preguntas de estos temas. Al barajar, solo se repetirán los temas indicados.')
    return popup(t('Practice deck','练习题池','Banco de práctica'),'<h3>'+categories+'</h3><p>'+description+'</p>'+(left?btn('rest','play',t('Finish last ','完成剩余 ','Terminar las últimas ')+left,'primary wide'):btn('resetDeck','history',t('Reshuffle these topics','重新洗牌','Volver a barajar'),'primary wide'))+btn('browse','target',t('Change topic','换个主题','Cambiar de tema'),'wide'))
   }
   recent=markPractice(history,ids)
   if(canStore)try{localStorage.setItem(deckKey,JSON.stringify(recent))}catch{canStore=false}
   if(!canStore)toast(t('History is limited to this tab.','仅本次打开页面期间可记住已抽题目。','Historial limitado a esta pestaña.'))
   pending=null
   start(m,0,ids,same?.vs,level)
  }
  if(navigator.locks)await navigator.locks.request(deckKey,reserve)
  else reserve()
 }finally{drawing=false}
}
function practiceKey(m,level,subject){return [m,level,subject].join(':')}
function slot(r){return practiceKey(r.mode,r.level,r.ids.length===7?-1:bank[r.ids[0]].col)}
const pendingRuns=db.inProgress??={}
if(db.practice&&!db.practice.end&&db.practice.ids?.length){
 pendingRuns[slot(db.practice)]=db.practice
}
delete db.practice
function savedPractice(m){return pendingRuns[practiceKey(m,db.level??1,topic)]}
function resumable(r,m){
 return !!(r&&r.mode===m&&!r.end&&r.level===(db.level??1)&&(topic<0?r.ids.length===7:r.ids.length<7&&bank[r.ids[0]].col===topic))
}
function startGame(m){
 if(!free)return start(m,day())
 if(resumable(savedPractice(m),m))return start(m,0,null,undefined,savedPractice(m).level)
 return draw(m,topic)
}
const topicLabel=i=>i<0?t('All topics','全部主题','Todos los temas'):i===4?t('Teams & operators','战队与干员','Equipos y agentes'):tx(labels[i])
const seconds=i=>[40,25,15][i??1]
const coach=(mood,label)=>{const el=$('.scout');if(el)el.outerHTML=scout(mood,label)}
const score=()=>total(g.rows),current=()=>bank[g.ids[g.rows.length]],key=(d,m)=>d+'-'+m
const runs=db.runs??={},days=db.days??=[]
let saveTimer
function persist(){
 clearTimeout(saveTimer)
 if(g?.d)runs[key(g.d,g.mode)]=g
 else if(g){
  if(g.end)delete pendingRuns[slot(g)]
  else pendingRuns[slot(g)]=g
 }
 save()
}
function tone(hz=580){
 if(db.muted||!window.AudioContext)return
 try{sound??=new AudioContext();sound.resume();const osc=sound.createOscillator(),gain=sound.createGain()
 osc.type='triangle';osc.frequency.value=hz;osc.connect(gain);gain.connect(sound.destination)
 gain.gain.setValueAtTime(.15,sound.currentTime);gain.gain.exponentialRampToValueAtTime(.001,sound.currentTime+.18);osc.start();osc.stop(sound.currentTime+.2)}catch{}
}
function toast(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;toastTimer=setTimeout(()=>$('#toast').textContent='',3200)}
const close=()=>panel.close()
function popup(head,html){
 panel.innerHTML=`<div class="head"><h2>${head}</h2>${btn('close','cross',t('Close','关闭','Cerrar'),'close',true)}</div>${html}`
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function header(){
 $('header nav').innerHTML=nav(l,db.muted,!!game)
 $('header nav').lang=panel.lang=['en','zh-Hans','es'][l]
 if(game)game.lang=panel.lang
}
function updateAddress(){
 opponent=null
 if(!location.hash.startsWith('#vs='))return
 opponent=parseKey(location.hash.slice(4))
 if(!opponent){resetHash();toast(t('This challenge is invalid or from an older edition.','链接已过期或题库版本不一致。','Reto inválido o de otra edición.'))}
}
function resetHash(){opponent=null;history.replaceState(null,'',location.pathname)}
function landing(){
 if(g)persist()
 clearInterval(clock);g=null;header()
 let info=[0,1].map(m=>{
  const r=free?savedPractice(m):runs[key(day(),m)]
  return r&&r.mode===m&&(free?resumable(r,m):true)?r.end?total(r.rows)+' / 700 · '+t('Review','复盘','Revisar'):t('Resume','继续','Continuar')+' '+r.rows.length+'/'+r.ids.length:''
 })
 game.className='';game.innerHTML=menu(l,free,info);$('.back').innerHTML=icon('down')+t('Field guide','英文攻略','Guía en inglés')
 if(free&&!opponent){
  const level=db.level??1
  $('.tabs').insertAdjacentHTML('afterend','<div class="difficulty">'+['shield','target','bolt'].map((ic,i)=>btn('level-'+i,ic,difficulty(i)+' '+seconds(i)+'s',level===i?'active':'')).join('')+'</div>')
  $('.facts').innerHTML=$('.facts').innerHTML.replace('25',seconds(level))
  if(topic>=0){
   const active=[0,1].map(savedPractice).find(Boolean)
   const length=active?.ids.length||(Math.min(3,remaining(topic))||3)
   $('.facts').innerHTML=$('.facts').innerHTML.replace('7 ',length+' ').replace('700',length*100)
  }
  $('.facts').insertAdjacentHTML('afterend',btn('topic','target',topicLabel(topic)+(topic<0?' · 7':' · '+remaining(topic)+'/90'),'picktopic'))
 }
 if(opponent){
  const {mode:m,vs}=opponent
  $('.facts').innerHTML=$('.facts').innerHTML.replace('25',seconds(opponent.level))
  $('.tabs').outerHTML=`<div class="invite">${icon('trophy')} ${mode(m)} · ${t('Beat','挑战','Supera')} ${total(vs)} · ${seconds(opponent.level)}s ${btn('cancel','cross',t('Cancel','取消','Cancelar'),'',true)}</div>`
  $('.choices').innerHTML=btn('accept','play',t('Play same set','挑战同题','Jugar el mismo set'),'primary')
 }
 if(!canStore)toast(t('Storage unavailable. Keep this tab open.','无法保存，请保留当前页面。','No hay almacenamiento. Mantén esta pestaña abierta.'))
}
function start(m,d=0,ids,vs,level=d?1:db.level??1){
 if(g)persist()
 close()
 let prior=d?runs[key(d,m)]:null
 if(!d&&!ids&&resumable(savedPractice(m),m))prior=savedPractice(m)
 if(!d&&!ids&&!prior)return
 free=d?0:1;if(!d&&ids)topic=ids.length<7?bank[ids[0]].col:-1
 composing=false;g=prior||{level,ids:ids||daily(d,m),mode:m,d,rows:[],used:false,phase:'ready',deadline:Date.now()+3000}
 if(vs)g.vs=vs
 if(opponent)resetHash()
 persist();render()
 game.scrollIntoView({block:'start',behavior:'instant'})
 clearInterval(clock);clock=setInterval(tick,100);tick()
}
function hud(){
 const pts=score(),r=rank(pts),n=g.rows.length
 const diff=g.vs?pts-total(g.vs.slice(0,n)):0
 const a=g.rows.at(-1)
 const won=g.phase==='end'&&pts>0||(g.phase==='locked'&&a.p>=80)
 const say=g.phase==='end'?t('Debrief ready!','战报已送达！','¡Informe listo!'):g.phase==='locked'?(a.delta>0?t('Clutch saved us!','这波保底赚到了！','¡Gran rescate!'):a.p===100?t('Perfect pick!','命中最高档！','¡Elección perfecta!'):a.p?t('Points secured.','分数拿下了。','Puntos seguros.'):t('Next one is ours.','下题再来！','A por la siguiente.')):g.hold?t('Your score is safe.','分数已保住。','Puntos a salvo.'):t('On your mark!','准备就绪！','¡En posición!')
 return `<aside>${scout(won?'win':'calm',say)}<div class="counter">${icon(mi(g.mode))} ${mode(g.mode)} · ${g.d===day()?t('Daily','每日','Diario'):g.d?t('Archive','往期','Archivo'):difficulty(g.level)}</div>
 <div class="big">${pts}<small> / ${g.ids.length*100}</small></div>
 ${g.ids.length===7?`<b class="gold">${ranks[r]}</b><small>${cuts[r+1]?' +'+(cuts[r+1]-pts)+' → '+ranks[r+1]:''}</small>`:''}
 <div class="route">${g.ids.map((id,i)=>`<div class="${n===i?'here':''}"><span>${tx(labels[bank[id].cat])}</span><div>${[1,2,3,4,5].map(k=>`<i class="${g.rows[i]?.p>=k*20?'on':''}"></i>`).join('')}</div><b>${g.rows[i]?.p??'–'}</b></div>`).join('')}</div>
 ${g.vs?`<div class="versus">VS ${total(g.vs)} · ${diff>=0?'+':''}${diff}${n===6?`<br>${t('To win','获胜还需','Para ganar')} ${Math.max(0,total(g.vs)+20-pts)}`:''}</div>`:''}
 ${btn('home','home',t('Home','首页','Inicio'),'subtle')}</aside>`
}
function clue(q){
 return '<img class="clue" width="560" height="260" data-id="'+q.id+'" src="/img/siegekrillion-q'+q.id+'.webp" alt="'+esc(q.prompt(l))+'">'
}
document.addEventListener('error',e=>{
 const img=e.target
 if(!img.matches?.('img.clue[data-id]'))return
 const q=bank[+img.dataset.id]
 if(q)img.outerHTML='<div class="clue offline-card">'+pic('symbol-'+Math.min(q.cat,7),tx(labels[q.cat]))+'<b>'+esc(q.code)+'</b></div>'
},true)
function render(){
 composing=false
 if(!g)return landing()
 header()
 const q=current(),i=g.rows.length
 game.className='playing'
 let html=''
 if(g.phase==='end')html=summary()
 else if(g.phase==='locked')html=answer(i-1)
 else if(g.phase==='ready')html=`<div class="ready">${pic('watch')}<b>${t('Get ready','准备开始','Prepárate')}</b><strong id="secs"></strong></div>`
 else{
 const held=g.hold
 html=`<div class="row"><b>${i+1} / ${g.ids.length}　${tx(labels[q.cat])}</b><span class="timer">${icon('time')}<strong id="secs"></strong></span></div>
 <div class="bar"><i></i></div>${clue(q)}
 <h2>${q.prompt(l)}</h2><small>${q.note(l)} · ${g.mode?t('Pick a favorite','猜热门','Elige algo popular'):t('Think rare','找冷门','Busca una rareza')}</small>
 ${held?`<div class="held">${name(held.a)} · +${held.p} ${t('secured','已保底','asegurados')}</div>`:''}
 ${g.phase==='offer'?`<div class="actions">${btn('keep','check',t('Keep','保留','Guardar'),'primary')}${btn('clutch','bolt',t('Use Clutch','保底再答','Usar Clutch'),'amber')}</div><p>${t('Try one more answer on this clock. Keep the higher score. Once per run.','用剩余时间再答一次，取较高分。每局限一次。','Prueba otra respuesta con el tiempo restante. Se guarda la mejor. Una vez por ronda.')}</p>`:
 `<form id="guess"><input maxlength="72" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="${tx(labels[q.cat])}" placeholder="${held?t('Another answer','换一个答案','Otra respuesta'):t('Type your answer','输入中文或英文答案','Escribe tu respuesta')}" value="${esc(g.draft)}"><button class="primary" aria-label="${t('Submit','提交','Enviar')}">${icon('arrow')}</button></form><div id="hint" role="status"></div>${btn('skip','skip',held?t('Keep','保留','Guardar'):t('Skip','跳过','Saltar'),'subtle')}`}`
 }
 game.innerHTML=`<div class="round">${hud()}<section class="card">${html}</section></div>`
 const input=$('#guess input')
 if(input){
  input.oncompositionstart=()=>composing=true
  input.oncompositionend=()=>composing=false
  input.oninput=()=>{
   if(Date.now()>=g.deadline){tick();return}
   g.draft=input.value;$('#hint').textContent='';clearTimeout(saveTimer);saveTimer=setTimeout(persist,110)
  }
  input.focus({preventScroll:true})
 }
 if(g.phase==='locked'||g.phase==='end'||g.phase==='offer'){$('.card').tabIndex=-1;$('.card').focus({preventScroll:true})}
 paint()
}
function paint(){
 const n=$('#secs');if(!n||!g)return
 const dt=Math.max(0,g.deadline-Date.now())
 n.textContent=Math.ceil(dt/1000)
 if($('.bar i')){
  $('.bar i').style.transform='scaleX('+Math.min(dt/(seconds(g.level)*1000),1)+')'
  if(dt<6000&&!$('.timer').classList.contains('low')){
   $('.timer').classList.add('low');coach('rush',t('Last seconds!','最后几秒！','¡Últimos segundos!'));tone(370)
  }
 }
}
function tick(){
 if(g?.phase==='end'&&$('#reset'))$('#reset').textContent=new Date(Math.max(0,(g.d+1)*86400000-Date.now())).toISOString().slice(11,19)
 if(!g||g.phase==='locked'||g.end)return
 if(Date.now()>=g.deadline){
  if(g.phase==='ready'){g.phase='input';g.deadline+=seconds(g.level)*1000;persist();tone();render();return tick()}
  return submit(true)
 }
 paint()
}
function submit(expired=false,value){
 if(!g||!['input','offer'].includes(g.phase))return
 expired||=Date.now()>=g.deadline
 const q=current(),guess=expired?g.draft:value??$('#guess input')?.value
 const {a,suggest,ambiguous}=check(q,guess||'',!expired)
 const duplicate=a&&a.name===g.hold?.a.name
 if(!a||duplicate){
  if(expired)return lock(null,'time')
  tone(160)
  const retry=groups[q.cat].some(x=>x.aliases.includes(norm(guess||'')))
  coach('miss',retry?t('Check the clue.','再看题目限定。','Revisa la pista.'):t('Try again!','再试一个！','¡Otra vez!'))
  $('#hint').innerHTML=duplicate?t('Choose a different answer.','请换一个答案。','Prueba otro nombre.'):suggest?btn('confirm','check',t('Did you mean ','确认答案为 ','¿Querías decir ')+name(suggest)+'?'):ambiguous?t('Use a full name.','请填完整名字。','Usa el nombre completo.'):t('No match in this set. Try again.','本题未收录，换一个试试。','No coincide. Inténtalo de nuevo.')
  if(!suggest&&!duplicate){
   if(retry)$('#hint').textContent=t('Real name, different condition.','名称存在，但不符合本题条件。','Nombre válido, otra condición.')
   if(g.level===0){
    const best=q.entries.find(x=>points(x.t,g.mode)===100)
    $('#hint').textContent+=' '+t('First letter','高分首字母','Inicial')+' → '+best.name[0]
   }
  }
  $('#guess input').select();return
 }
 const pick={a,p:points(a.t,g.mode)}
 g.draft=''
 if(!expired&&!g.used&&pick.p<100){g.hold=pick;g.phase='offer';tone(720);persist();render()}
 else lock(pick,expired?'time':'ok')
}
function lock(pick,reason){
 const {win,delta}=decide(g.hold,pick)
 const row={...(win||{p:0}),reason,delta:g.extra?delta:null,other:g.extra?pick?.a.name:null}
 g.rows.push(row);g.hold=null;g.draft='';g.extra=false;g.phase='locked';composing=false
 tone(row.p===100?1040:row.p?720:180)
 if(!current()){
  g.end=Date.now()
  if(g.d===day()&&!days.includes(g.d))days.push(g.d)
  if(g.ids.length===7){
   db.best??=[0,0];db.best[g.mode]=Math.max(db.best[g.mode],score());db.played=(db.played||0)+1
  }
 }
 persist();render()
 if(current()){
  const preload=new Image()
  preload.src='/img/siegekrillion-q'+current().id+'.webp'
 }
}
function answer(i){
 const q=bank[g.ids[i]],r=g.rows[i],a=r.a,other=points(a?.t,1-g.mode)
 const best=q.entries.find(x=>points(x.t,g.mode)===100)
 return `<div class="result ${r.p===100?'topscore':''}"><small>${i+1} / ${g.ids.length} · ${q.prompt(l)}</small>${clue(q)}
 <h2>${a?name(a):r.reason==='time'?t('Time up','时间到','Se acabó el tiempo'):t('Skipped','已跳过','Omitida')}</h2>
 <strong class="earned" data-p="${r.p}">+${r.p}</strong>
 <p>${a?context(q,a)+' · '+tx(tiers[a.t])+' · '+mode(1-g.mode)+' '+other:t('Only valid answers score.','有效答案才能得分。','Solo puntúan respuestas válidas.')}<br>
 ${r.delta!=null?'Clutch +'+r.delta+' · ':''}${r.p===100?t('Top tier!','本题最高档！','¡Nivel máximo!'):mode(g.mode)+' 100 → '+name(best)}</p>
 ${rank(score())>rank(score()-r.p)&&g.ids.length===7?`<b class="gold">↑ ${ranks[rank(score())]}</b>`:''}
 <div class="actions">${btn('next','arrow',current()?t('Next','下一题','Siguiente'):t('Results','结算','Resultados'),'primary')}${btn('report-'+i,'flag',t('Report','题目反馈','Informar'),'subtle')}</div><small>${t('Editorial tiers · No live vote','编辑分档 · 非实时投票','Niveles editoriales · Sin voto en vivo')}</small></div>`
}
function next(){
 if(g.phase!=='locked')return
 g.phase=current()?'input':'end';g.deadline=Date.now()+seconds(g.level)*1000;persist();render();tick()
}
function streak(){
 const all=[...new Set(days)].sort((a,b)=>a-b)
 let n=0,best=0
 all.forEach((d,i)=>{n=all[i-1]===d-1?n+1:1;best=Math.max(best,n)})
 return [all.at(-1)>=day()-1?n:0,best]
}
function review(q,i){
 const r=g.rows[i]
 return `<details><summary>${tx(labels[q.cat])} · ${r.a?name(r.a):'—'} <b>+${r.p}</b>${icon('down')}</summary><p>${q.prompt(l)} · ${q.note(l)}</p>
 ${[1,2,3,4,5].map(tier=>`<p><b>${tx(tiers[tier])} · ${mode(0)} ${points(tier,0)} / ${mode(1)} ${points(tier,1)}</b><br>${q.entries.filter(a=>a.t===tier).map(name).join(' · ')}</p>`).join('')}
 ${btn('report-'+i,'flag',t('Report question','题目反馈','Informar sobre la pregunta'))}</details>`
}
function summary(){
 const n=g.ids.length,p=score(),diff=g.vs?p-total(g.vs):0
 let weak=g.rows.findIndex(r=>r.p===Math.min(...g.rows.map(r=>r.p))),target=g.mode,duo=''
 const other=runs[key(g.d,1-g.mode)]
 if(other?.end){
  const ar=[runs[key(g.d,0)],runs[key(g.d,1)]]
  const pairs=g.ids.map((_,i)=>ar.map(x=>x.rows[i].p))
  const gaps=pairs.map(([a,b])=>Math.abs(a-b))
  weak=gaps.indexOf(Math.max(...gaps));target=+(pairs[weak][1]<pairs[weak][0])
  duo=`<details open><summary>${mode(0)} / ${mode(1)} ${icon('down')}</summary>${pairs.map(([a,b],i)=>`<div class="row">${topicLabel(bank[g.ids[i]].col)} ${Math.min(a,b)>=80?'★':''}<b>${a} / ${b}</b></div>`).join('')}</details>`
 }
 const c=bank[g.ids[weak]].col
 const gain=g.rows.find(r=>r.delta>0)?.delta||0
 const tops=g.rows.filter(r=>r.p===100).length
 const highlight=gain?('Clutch +'+gain+(g.vs&&diff>0&&diff<=gain?t(' · Decisive save!',' · 关键逆转！',' · ¡Decisivo!'):'')):tops?(tops+' × '+t('Top tier','最高档','Nivel máximo')):p?t('Run complete','顺利完赛','Ronda completa'):g.level===0?t('Open a row to find your next answer.','展开下方题目，看看下次能答什么。','Abre una fila para ver las respuestas.'):t('Try Recruit for a first letter hint.','试试新兵模式的首字母提示。','Prueba las pistas del modo Recluta.')
 return `<div class="summary"><div class="award">${icon(gain?'bolt':tops?'trophy':'target')}${highlight}</div><h2>${n===7?ranks[rank(p)]:t('Drill complete','专项完成','Práctica completa')} · ${p}/${n*100}</h2>
 ${g.vs?`<b>${diff>0?t('Win','胜出','Victoria'):diff===0?t('Draw','平局','Empate'):t('Behind','落后','Por detrás')} ${Math.abs(diff)}</b>`:''}
 <p>${g.d?date(g.d)+' UTC · ':''}${t('Streak','连续天数','Racha')} ${streak()[0]}</p>
 <div class="actions">${n===7?btn('share','copy',t('Copy challenge','复制挑战','Copiar reto'),'primary'):''}
 ${g.d===day()&&!other?.end?btn('mode-'+(1-g.mode),mi(1-g.mode),mode(1-g.mode)):btn('again','infinity',t('New practice set','新一组练习','Nueva práctica'))}</div>
 ${g.d===day()?'<div class="reset">'+t('Next set','距明日题组','Siguiente serie')+' <time id="reset"></time> UTC</div>':''}
 ${duo}${btn('drill-'+target+'-'+c,'target',mode(target)+' · '+(c===4?t('Mixed','综合','Mixto'):tx(labels[c]))+' × 3','wide')}
 ${!g.d&&n===7?btn('reverse',mi(1-g.mode),t('Same questions in ','原题重玩 · ','Mismas preguntas en ')+mode(1-g.mode),'wide'):''}
 <h3>${t('Review every answer','查看全部答案','Todas las respuestas')}</h3>
 ${g.ids.map((id,i)=>review(bank[id],i)).join('')}
 ${btn('report-set','flag',t('Round feedback','整局反馈','Opinión de la ronda'),'wide')}</div>`
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);toast(t('Copied','已复制','Copiado'))}
 catch{popup(t('Copy text','复制文本','Copiar texto'),`<textarea readonly>${esc(text)}</textarea>`);$('dialog textarea').select()}
}
function report(i){
 const id=i==='set'?'set':g.ids[+i]
 popup(t('Feedback','反馈','Comentarios'),`<form id="report"><p>${version} · ${mode(g.mode)} · ${id==='set'?date(g.d||day()):bank[id].prompt(l)}</p>
 <select aria-label="${t('Topic','主题','Tema')}"><option value="answer">${t('Missing answer or alias','我的答案也应该算','Falta una respuesta')}</option><option value="tier">${t('Score tier','档位有误','Puntuación')}</option><option value="text">${t('Translation or picture','翻译或图片','Traducción o imagen')}</option><option value="other">${t('Other','其他','Otro')}</option></select>
 <textarea required maxlength="600" aria-label="${t('Message','留言','Mensaje')}" placeholder="${t('Tell us what happened. Leave out personal details.','请描述情况，不要填写个人信息。','Describe el problema sin datos personales.')}"></textarea>
 <p>${t('Sends your note, set, mode, question ID and language. Keep the receipt to check the status on Contact.','发送留言、题组、模式、题号与语言。凭回执可在联系页查询。','Envía tu nota, serie, modo, pregunta e idioma. Guarda el código para consultar en Contact.')}</p><button class="primary">${icon('mail')}${t('Send','发送','Enviar')}</button><output></output></form>`)
 $('#report').onsubmit=async e=>{
  e.preventDefault()
  const f=e.target,b=f.querySelector('button'),note=f.querySelector('textarea').value.trim()
  if(!note){f.querySelector('output').textContent=t('Add a message first.','请先填写留言。','Escribe un mensaje.');return}
  if(b.disabled)return
  b.disabled=true
  try{
   const res=await fetch('/api/feedback',{method:'POST',signal:AbortSignal.timeout(12000),headers:{'Content-Type':'application/json'},body:JSON.stringify({id,version,ids:g.ids,d:g.d,m:g.mode,l,topic:f.querySelector('select').value,note})})
   if(!res.ok)throw Error()
   const {receipt}=await res.json();if(!/^[a-f0-9-]{36}$/.test(receipt))throw Error();f.innerHTML=`<p>${t('Received. Keep your receipt.','已收到，请保留回执。','Recibido. Guarda tu código.')}</p><code>${esc(receipt)}</code>${btn('receipt','copy',t('Copy','复制','Copiar'))}`
  }catch{b.disabled=false;f.querySelector('output').textContent=t('Could not send. Retry online or use Contact.','未发送，请联网重试或使用联系页。','No enviado. Vuelve a intentarlo en línea.')}
 }
}
function showHelp(){
 popup(t('How to play','玩法说明','Cómo jugar'),`<p>${t('Daily gives 25 seconds. Practice gives 40, 25 or 15. Type one name. Retry misses freely. Submit with Enter. Only a matching answer scores.','日赛每题 25 秒，练习可选 40、25、15 秒。输入一个名字，回车提交。错误可重试，未答中得 0 分。','Tienes 25 segundos en Diario y 40, 25 o 15 en práctica. Escribe un nombre. Pulsa Intro. Puedes corregir errores. Sin acierto recibes cero.')}</p>
 <p>${t('Five fixed editorial tiers estimate what players recall first. No live percentages.','按编辑预估的玩家熟悉度分五档，没有实时投票。','Cinco niveles editoriales estiman qué nombres se recuerdan antes. Sin votos en vivo.')}</p>
 <div class="row"><b>${mode(0)}</b><b>${mode(1)}</b></div>${[1,2,3,4,5].map(i=>`<div class="row">${points(i,0)} <span>${tx(tiers[i])}</span> ${points(i,1)}</div>`).join('')}
 <p>${t('Clutch protects one answer per run. Use the time left to try another. Only the better one counts. Leaving does not pause the timer.','每局可用一次保底再答。用剩余时间尝试不同答案，只计较高分。离开页面计时继续。','Con Clutch puedes intentar otra respuesta una vez por ronda. Solo cuenta la mejor. Salir no detiene el reloj.')}</p>
 <p>${t('Daily resets at 00:00 UTC. No repeats in 30 days. Practice remembers draws across modes.  English names determine letter clues. Translations and common aliases work across languages.','每日 UTC 零点刷新，30 天内不重题。练习两种方向共用抽题记录。字母条件以英文名为准，可输入本地译名及常见别名。','Cambio diario a las 00:00 UTC. Sin repeticiones en 30 días. Las pistas de letras usan nombres en inglés. Aceptamos traducciones y alias.')}</p>
 ${btn('guide','book',t('Full guide in English','英文完整指南','Guía en inglés'),'wide')}`)
}
async function action(a){
 let [cmd,s,h]=a.split('-')
 if(cmd==='close')return close()
 if(cmd==='receipt'){const b=$('dialog code').textContent;await copy(b);if($('dialog code'))$('dialog button[data-a=receipt]').innerHTML=icon('check')+t('Copied','已复制','Copiado');return}
 if(cmd==='native'&&install){const prompt=install;install=null;close();await prompt.prompt();return}
 if(cmd==='install'){
  return popup(t('Install App','安装应用','Instalar app'),`<p>${matchMedia('(display-mode: standalone)').matches?t('Already running as an app.','已在应用中打开。','Ya está instalada.'):t('On iPhone or iPad open Safari, tap Share and choose Add to Home Screen. On Android or desktop use Install app or Add to Home Screen in the browser menu if offered.','在 iPhone 或 iPad 上用 Safari 打开，点分享并添加到主屏幕。安卓或桌面端可在浏览器菜单中选择安装应用或添加到主屏幕。','En iOS, abre Safari y elige Compartir y Añadir a inicio. En Android o escritorio busca Instalar aplicación en el menú.')}</p>${install?btn('native','install',t('Install now','立即安装','Instalar'),'primary'):''}${btn('link','copy',t('Copy site link','复制网址','Copiar enlace'))}`)
 }
 if(cmd==='link'){close();return copy('https://siegekrillion.net/')}
 if(!game)return
 if(cmd==='guideFree'){free=1;topic=-1;resetHash();landing();scrollTo(0,0);return}
 if(cmd==='today'){
  const d=day()
  const message=t('Choose a mode to review a finished run. Answers unlock after all seven questions.','请选择已完成的方向复盘。完成全部七题后开放本组答案。','Elige un modo para revisar. Las respuestas aparecen al completar las siete preguntas.')
  return popup(t('Today’s answers','今日答案','Respuestas de hoy'),'<p>'+date(d)+' UTC</p><p>'+message+'</p>'+[0,1].map(m=>{
   const r=runs[key(d,m)]
   return btn('todayMode-'+m,mi(m),mode(m)+' · '+(r?.end?t('Review','复盘','Revisar'):r?t('Resume','继续','Continuar'):t('Play','开始','Jugar')),'wide')
  }).join(''))
 }
 if(cmd==='todayMode'){
  const today=runs[key(day(),+s)]
  if(today?.end)today.phase='end'
  start(+s,day())
  if(today?.end)$('.summary details')?.scrollIntoView({block:'center'})
  return
 }
 if(cmd==='help')return showHelp()
 if(cmd==='guide'){close();if(document.body.hasAttribute('data-partner'))window.open('/#guide','_blank','noopener,noreferrer');else $('#guide').scrollIntoView();return}
 if(cmd==='sound'){db.muted=!db.muted;save();header();tone();return}
 if(cmd==='lang')return popup('Language · 语言 · Idioma',['English','简体中文','Español'].map((v,i)=>btn('set-'+i,l===i?'check':'globe',v,'wide')).join(''))
 if(cmd==='set'){l=db.lang=+s;save();close();render();tick();return}
 if(cmd==='stats'){
  const [st,best]=streak()
  const misses=Object.values(runs).filter(r=>r.end).sort((a,b)=>b.end-a.end).flatMap(run=>run.rows.map((row,i)=>({row,id:run.ids[i],mode:run.mode}))).filter(x=>x.row.p<60).slice(0,4)
  const notebook=misses.length?'<h3>'+t('Revisit your low scores','低分复习','Repasa tus fallos')+'</h3>'+misses.map(x=>{
   const q=bank[x.id],better=q.entries.find(a=>points(a.t,x.mode)===100)
   return '<details><summary>'+mode(x.mode)+' · '+q.prompt(l)+icon('down')+'</summary><p>'+x.row.p+' → 100 · '+name(better)+'</p></details>'
  }).join(''):''
  return popup(t('My stats','我的战绩','Estadísticas'),`<p>${t('Saved in this browser','保存在本机浏览器','Guardado en este navegador')}</p>${[[t('Rounds','完整局数','Rondas'),db.played||0],[t('Daily streak','连续天数','Racha'),st],[t('Longest streak','最长连续','Mejor racha'),best],[mode(0),db.best?.[0]||0],[mode(1),db.best?.[1]||0]].map(r=>`<div class="row">${r[0]}<b>${r[1]}</b></div>`).join('')}<p>${ranks.map((r,i)=>r+' '+cuts[i]).join(' · ')}</p>${notebook}`)
 }
 if(cmd==='archive')return popup(t('Past rounds','往期题组','Archivo'),`<p>${t('Practice only · UTC','仅练习 · UTC','Solo práctica · UTC')}</p>${Array.from({length:7},(_,i)=>day()-i-1).map(d=>`<div class="row past">${date(d)} ${[0,1].map(m=>btn('past-'+d+'-'+m,mi(m),mode(m)+(runs[key(d,m)]?.end?' ✓':''))).join('')}</div>`).join('')}`)
 if(cmd==='past')return start(+h,+s)
 if(cmd==='home'||cmd==='cancel'){resetHash();landing();scrollTo(0,0);return}
 if(cmd==='daily'||cmd==='free'){free=+(cmd==='free');landing();return}
 if(cmd==='topic')return popup(t('Choose a practice set','选择练习主题','Elige una serie'),'<p>'+t('Unseen questions per topic. A drill draws three. All modes share your history here.','显示各主题剩余题量。每次专项练习抽 3 题，各难度和方向共享记录。','Preguntas nuevas por tema. Tres por práctica. Historial común para todos los niveles.')+'</p>'+[-1,0,5,1,2,3,4,6].map(i=>btn('choose-'+(i+1),i===topic?'check':(['target','gem','target','bolt','calendar','trophy','shield','globe'][i+1]),topicLabel(i)+(i<0?' × 7':' · '+remaining(i)+'/90'),'wide')).join(''))
 if(cmd==='choose'){topic=+s-1;close();landing();return}
 if(cmd==='level'){db.level=+s;save();landing();return}
 if(cmd==='mode'){tone();return startGame(+s)}
 if(cmd==='browse'){close();free=1;topic=-1;landing();scrollTo(0,0);return action('topic')}
 if((cmd==='rest'||cmd==='resetDeck')&&pending){
  const {m,c,level,blocked}=pending
  return draw(m,c,level,cmd==='rest'?[]:blocked.map(b=>b.c),cmd==='rest')
 }
 if(cmd==='accept'&&opponent)return !opponent.d?draw(opponent.mode,-1,opponent.level,[],false,opponent):start(opponent.mode,opponent.d,opponent.ids,opponent.vs,opponent.level)
 if(!g)return
 if(cmd==='again')return draw(g.mode,g.ids.length<7?bank[g.ids[0]].col:-1,g.level)
 if(cmd==='reverse')return start(1-g.mode,0,g.ids,undefined,g.level)
 if(cmd==='drill')return draw(+s,+h,g.level)
 if(cmd==='report')return report(s)
 if(cmd==='share'){
  const grid=g.rows.map(r=>['⬛','🟥','🟧','🟨','🟩','🟪'][r.p/20]).join('')
  return copy('Siege Krillion · '+mode(g.mode)+' · '+score()+'/700\n'+grid+'\n'+location.origin+'/#vs='+shareKey(g))
 }
 if(cmd==='next')return next()
 if(Date.now()>=g.deadline)return tick()
 if(cmd==='skip')return lock(null,'skip')
 if(cmd==='confirm')return submit(false,check(current(),g.draft).suggest?.name)
 if(g.phase==='offer'){
  if(cmd==='keep')return lock(null,'keep')
  if(cmd==='clutch'){g.phase='input';g.extra=g.used=true;persist();render()}
 }
}
document.addEventListener('keydown',e=>{
 if(!g||e.isComposing||composing||panel.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Enter'&&e.repeat){e.preventDefault();return}
 if(e.key!=='Enter'||e.target.closest('button,a,input,textarea,select,summary'))return
 if(g.phase==='locked'){e.preventDefault();next()}
 else if(g.phase==='offer'){e.preventDefault();action('keep')}
})
document.addEventListener('click',e=>{if(e.detail>1&&e.target.closest('.card button[data-a="next"],.card button[data-a="keep"],.card button[data-a="skip"]'))return;const a=e.target.closest('[data-a]');if(a)action(a.dataset.a)})
document.addEventListener('submit',e=>{if(e.target.id==='guess'){e.preventDefault();if(!composing){
 const suggestion=$('[data-a="confirm"]')
 if(suggestion)action('confirm')
 else submit()
}}})
panel.addEventListener('click',e=>{if(e.target===panel){
 const r=panel.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
}})
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e})
if(!document.body.hasAttribute('data-partner') && 'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
if(game){
 if(document.body.hasAttribute('data-partner'))l=0
 updateAddress();landing()
 window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#vs=')){updateAddress();landing();scrollTo(0,0)}})
 window.addEventListener('pagehide',()=>{if(g)persist()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&g)persist();tick()})
 setInterval(()=>{if(!g&&day()!==calendarDay){calendarDay=day();landing()}},2000)
 window.visualViewport?.addEventListener('resize',()=>document.body.classList.toggle('keyboard',visualViewport.height<innerHeight*.78))
}
if($('#lookup'))$('#lookup').onsubmit=async e=>{
 e.preventDefault()
 const out=$('output')
 try{const r=await fetch('/api/feedback/'+encodeURIComponent($('#lookup input').value.trim()))
 out.textContent=r.ok?'Received on '+(await r.json()).received:r.status===404?'Receipt not found.':'Lookup unavailable.'}catch{out.textContent='Please try again when online.'}
}

const gamesMenu=document.querySelector('.music-more')
if(gamesMenu){
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&gamesMenu.open){gamesMenu.open=false;gamesMenu.querySelector('summary').focus()}})
 document.addEventListener('click',ev=>{if(!gamesMenu.contains(ev.target))gamesMenu.open=false})
}
const bulletin=document.querySelector('.music-news')
if(bulletin){
 const toggle=bulletin.querySelector('button')
 toggle.onclick=()=>{
  const paused=bulletin.classList.toggle('paused')
  toggle.setAttribute('aria-pressed',String(paused))
  toggle.setAttribute('aria-label',paused?'Resume updates':'Pause updates')
  toggle.textContent=paused?'▶':'Ⅱ'
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)toggle.click()
}
