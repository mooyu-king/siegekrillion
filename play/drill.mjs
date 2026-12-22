import {bank, check, points, practiceDecks, total} from '../rules.mjs'

const host='https://fortillion.app'
const el=s=>document.querySelector(s)
const form=el('form'), input=el('input'), choices=el('#choices')
let started=false, mode=0, ids=[31,97,232], rows=[]
const modes=['Rare','Crowd']
function show(step,title,note,actions=[],typing=false){
 el('#progress').textContent=step
 el('h1').textContent=title
 el('#note').textContent=note
 form.hidden=!typing
 choices.replaceChildren()
 for(const [label,run] of actions){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=run
  choices.append(b)
 }
 if(typing){input.value='';input.focus()}
 else if(step!=='Practice')el('h1').focus({preventScroll:true})
}
function select(){
 rows=[]
 show('Practice','Three picks, two ways to score','Name an attacker, a gadget and a map. Choose unusual answers in Rare or familiar ones in Crowd.',
 [['◆ Rare',()=>begin(0)],['◉ Crowd',()=>begin(1)]])
}
function begin(m){
 mode=m
 ask()
}
function ask(){
 const q=bank[ids[rows.length]]
 show(modes[mode]+' · '+(rows.length+1)+' / 3',q.prompt(0),q.note(0)+' · No clock. One try per clue.',[],true)
}
form.onsubmit=e=>{
 e.preventDefault()
 if(form.hidden||!input.value.trim())return
 form.hidden=true
 const q=bank[ids[rows.length]], {a}=check(q,input.value,false)
 const score=points(a?.t,mode)
 rows.push(score)
 const other=points(a?.t,1-mode)
 const example=q.entries.find(x=>points(x.t,mode)===100)
 show(modes[mode]+' · '+total(rows)+' / 300',a?a.name+'  +'+score:'No match  +0',
  (a?'Tier '+a.t+' earns '+other+' in '+modes[1-mode]+'. ':'Check the clue and spelling. ')+
  'A 100-point pick here is '+example.name+'.',
  [[rows.length===3?'See score →':'Next clue →',rows.length===3?finish:ask]])
}
function finish(){
 show(modes[mode],total(rows)+' / 300',rows.join(' + ')+' points. Switch the scoring rule on these same clues or draw a fresh set.',
 [['↻ Same clues',select],['⤨ New clues',()=>{
  ids=[0,2,6].map((c,i)=>{
   const deck=practiceDecks[c].filter(id=>id!==ids[i])
   return deck[Math.floor(Math.random()*deck.length)]
  })
  select()
 }]])
}
function start(){
 if(started)return
 started=true
 el('#brief').hidden=true
 el('section').hidden=false
 select()
}
if(parent===window)start()
else{
 el('#brief').textContent='Waiting for the authorized game page.'
 window.addEventListener('message',e=>{
  if(e.source!==parent||e.origin!==host||e.data!=='check-game')return
  start()
  parent.postMessage('game-ready',host)
 })
}
