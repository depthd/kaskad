import {enablePreview,stopPreview} from './preview.js?v=look2'
import {faces,labels,picker} from './emotes.js?v=smiles1'
import {symbol,arenaInfo,arenaSwitch,legend,names,hints} from './arena.js?v=rift1'
import {feature,N,area,team,power,newGame,score,play,botMove} from './game.js?v=rift1'
import {randomId,roomChannel} from './relay.js'
import {avatar,colors,logo,scenery,island} from './art.js'

const $=s=>document.querySelector(s)
const root=$('#root'),modal=$('#modal'),nav=$('#nav')
const symbols={
  audio:'M1 6h3l4-4v12l-4-4H1z M10 5h2v6h-2z M12 2h2v2h-2z M14 4h2v8h-2z M12 12h2v2h-2z',
  mute:'M1 6h3l4-4v12l-4-4H1z M10 5h2v2h-2z M14 5h2v2h-2z M12 7h2v2h-2z M10 9h2v2h-2z M14 9h2v2h-2z',
  full:'M1 1h6v2H3v4H1z M9 1h6v6h-2V3H9z M1 9h2v4h4v2H1z M9 13h4V9h2v6H9z',
  people:'M4 2h4v1h1v4H8v1H4V7H3V3h1z M2 9h8v1h1v1h1v3H0v-3h1v-1h1z M10 3h3v1h1v3h-1v1h-3z M12 9h2v1h1v1h1v3h-3v-4h-1z',
  pad:'M3 3h10v1h1v2h1v3h1v4h-1v1h-2v-1h-1v-2H4v2H3v1H1v-1H0V9h1V6h1V4h1z M4 5v2H2v1h2v2h1V8h2V7H5V5z M10 7v2h2V7z M12 5v2h2V5z',
  book:'M0 2h6v1h4V2h6v11h-6v1H6v-1H0zM2 4v7h4v1h1V5H6V4zM14 4h-4v1H9v7h1v-1h4z',
  back:'M7 2v3L4 7h11v2H4l3 2v3L0 8z',
  copy:'M5 1h9v10h-2V3H5z M2 5h9v10H2z M4 7v6h5V7z'
}
const icon=id=>'<svg viewBox="0 0 16 16" aria-hidden="true" fill-rule="evenodd"><path d="'+symbols[id]+'"/></svg>'
const esc=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const clean=s=>String(s||'').trim().replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'').slice(0,16)
const btn=(id,text,kind='')=>'<button class="btn '+kind+'" id="'+id+'">'+text+'</button>'
const set=(q,fn)=>{const el=$(q);if(el)el.onclick=fn}
const delay=ms=>new Promise(r=>setTimeout(r,ms))
let toastTimer
function toast(text,duration=2900){
  $('#toast').textContent=text
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>$('#toast').textContent='',duration)
}
function popup(html){
  modal.innerHTML=html
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  set('#close',()=>modal.close())
}
function aboutArena(){
  popup('<h2>Разлом</h2>'+arenaInfo()+'<p>В «Классике» обычное поле без лавы, порталов и бонусов.</p>'+btn('close','Понятно','primary'))
}
let arena='rift'
function bindArena(){
  set('#info',aboutArena)
  document.querySelectorAll('[data-arena]').forEach(b=>b.onclick=()=>{
    arena=b.dataset.arena
    if(state&&role==='host'){
      state.arena=arena
      publish()
    }
    document.querySelectorAll('[data-arena]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.arena===arena)))
  })
}
function comboDemo(){
  // Step through an actual move using the same rules as the live board.
  const g=newGame(2)
  g.tiles.fill(0)
  g.tiles[23]=3
  g.tiles[24]=7
  g.tiles[25]=7
  const frames=[{tiles:g.tiles,bursts:[]},...play(g,23).frames]
  const text=[
    'Ты за голубых. У трёх фишек по три точки. Нажми на голубую, чтобы дать ей четвёртую.',
    'Голубая взорвалась. По одному заряду летит вверх, вниз, влево и вправо.',
    'Первая красная получила четвёртую точку и тут же взорвалась за тебя. Теперь заряд летит ко второй красной.',
    'Вторая красная тоже взорвалась за тебя. Три взрыва за один ход!',
    'Все фишки теперь твои. Последняя красная взорвалась и оставила пустую клетку. Для нового комбо ищи рядом фишки с тремя точками.'
  ]
  const buttons=['Взорвать голубую','Куда попадут заряды?','Следующий взрыв','Показать результат','Ещё раз']
  popup('<h2>Как собрать комбо</h2><div id="sample"></div><p id="step" aria-live="polite"></p>'+btn('advance','','primary')+'<div class="actions"><button class="link" id="rulesBack">К правилам</button><button class="link" id="close">Закрыть</button></div>')
  let page=0
  function drawStep(){
    const f=frames[page]
    $('#sample').innerHTML=Array.from({length:15},(_,j)=>{
      const i=15+Math.floor(j/5)*7+j%5,v=f.tiles[i]
      const burst=f.bursts.includes(i)
      const content=burst?'<span class="bang"></span>':v?'<img alt="" src="'+avatar(team(v))+'"><span class="pips">'+'<i></i>'.repeat(power(v))+'</span>':''
      const tag=!page&&i===23?'button':'div'
      return '<'+tag+' class="tile '+(v?'owned ':'')+(burst?'flare':'')+'" style="--color:'+colors[team(v)]+'">'+content+'</'+tag+'>'
    }).join('')
    $('#step').textContent=text[page]
    $('#advance').textContent=buttons[page]
    set('#sample button',next)
  }
  function next(){page=(page+1)%frames.length;drawStep()}
  set('#advance',next)
  set('#rulesBack',help)
  drawStep()
}
function help(){
  popup(`<h2>Как играть</h2>
  <div class="row rule"><img src="${avatar(0)}" alt=""><p><b>Ходи по своим.</b> Нажми на свою фишку, чтобы добавить одну точку. У стартовой фишки уже три.</p></div>
  <div class="row rule"><img src="${avatar(1)}" alt=""><p><b>Устрой каскад.</b> На четвёртой точке фишка взорвётся. Она добавит по точке соседям сверху, снизу, слева и справа и перекрасит их в твой цвет.</p></div>
  <p><b>Прогноз хода.</b> Наведи мышь на любую фишку или удерживай её пальцем. Увидишь, что произойдёт, если её владелец сходит сейчас. Цифры показывают волны взрывов, полупрозрачные фишки — результат. Ходить можно только своими фишками в свою очередь.</p>
  ${btn('combo','Как сделать комбо?','primary')}
  <div class="row rule"><img src="${avatar(2)}" alt=""><p><b>Захвати поле.</b> Соседи тоже могут взорваться. Заряды за краем поля пропадают. Побеждает тот, у кого остались фишки, когда у остальных их нет.</p></div>
  ${state?.game?.arena==='classic'?'':arenaInfo()}
  ${btn('close','Понятно','primary')}`)
  set('#combo',comboDemo)
}
let sound=localStorage.kaskadSound!=='off',audio
function beep(freq=420,length=.065){
  if(!sound||!window.AudioContext)return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
    const o=audio.createOscillator(),v=audio.createGain()
    o.type='triangle';o.frequency.value=freq
    v.gain.setValueAtTime(.08,audio.currentTime)
    v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+length)
    o.connect(v);v.connect(audio.destination)
    o.start();o.stop(audio.currentTime+length)
  }catch{}
}
function audioIcon(){
  $('#audio').innerHTML=icon(sound?'audio':'mute')
  $('#audio').setAttribute('aria-pressed',String(sound))
}
audioIcon()
set('#audio',()=>{sound=!sound;localStorage.kaskadSound=sound?'on':'off';audioIcon();beep()})
document.addEventListener('click',e=>{if(e.target.closest('button:not(.tile):not(#audio)'))beep(540)})
$('#full').innerHTML=icon('full')
if(!document.fullscreenEnabled)$('#full').hidden=true
if(!document.fullscreenEnabled)$('#full').style.display='none'
set('#full',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>toast('Полный экран недоступен')))
set('#help',help)
scenery($('#sky'))
let resizeTimer
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>scenery($('#sky')),120)})
document.querySelectorAll('#lands canvas').forEach((el,i)=>{
  island(el,i)
  setInterval(()=>{if(!document.hidden&&document.body.classList.contains('home')){island(el,i,true);setTimeout(()=>island(el,i),160)}},3000+751*i)
})

let role='',secret='',id='',name='',wire,connected=false,lastHost=0,waitingSince=0
let state,seq=0,accepted=false,alive=new Map(),pending=null,anim=0,busy=false,botTimer
const isHost=()=>role==='host'||role==='local'
const self=()=>state?.players.findIndex(p=>p.id===id)??-1
const joinURL=()=>location.origin+location.pathname+'#join='+secret
const persist=()=>{
  if(role==='host')sessionStorage['host-'+secret]=JSON.stringify({id,state,seq})
  if(role==='guest')sessionStorage['guest-'+secret]=JSON.stringify({id,name})
}
// Reactions are temporary UI events. They never enter a save or a turn.
const moods=new Map()
const menu=$('#moods')
menu.innerHTML=picker()
function openMoods(on){
  $('#reactions').hidden=!on
  $('#smile').setAttribute('aria-expanded',String(on))
}
set('#smile',()=>openMoods($('#reactions').hidden))
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))openMoods(false)})
document.addEventListener('keydown',e=>{
  if(menu.hidden||modal.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
  if(e.key==='Escape')openMoods(false)
  if(/^[1-8]$/.test(e.key))sendMood(+e.key-1)
})
menu.querySelectorAll('[data-emo]').forEach(el=>el.onclick=()=>sendMood(+el.dataset.emo))
function paintMoods(){
  if(!state)return
  document.querySelectorAll('.player img').forEach((img,i)=>{
    const mood=moods.get(state.players[i]?.id)
    const src=mood?faces[mood.kind]:avatar(i)
    if(img.src!==src)img.src=src
    img.classList.toggle('emoting',!!mood)
    img.alt=mood?labels[mood.kind]:''
  })
}
function showMood(who,kind){
  if(!state||!Number.isInteger(kind)||kind<0||kind>=faces.length)return false
  const p=state.players.find(pl=>pl.id===who&&!pl.bot)
  if(!p)return false
  const now=Date.now(),prev=moods.get(who)
  if(prev&&prev.round===state.round&&now-prev.start<650)return false
  clearTimeout(prev?.timer)
  const timer=setTimeout(()=>{moods.delete(who);paintMoods()},2800)
  moods.set(who,{kind,start:now,timer,round:state.round})
  paintMoods()
  $('#announce').textContent=p.name+' — '+labels[kind]
  return true
}
function sendMood(kind){
  openMoods(false)
  if(!state)return
  if(role!=='local'&&!connected)return toast('Ждём соединения…')
  const g=state.game
  let who=id
  if(role==='local'){
    const player=state.players[g.winner>=0?g.winner:g.turn]
    if(!player.bot)who=player.id
  }
  if(showMood(who,kind))wire?.send({type:role==='guest'?'emote':'reaction',id,kind,round:state.round})
}
function screen(html,back=quit){
  stopPreview()
  menu.hidden=!state
  if(!state)openMoods(false)
  document.body.className=back?'':'home'
  nav.innerHTML=back?'<button class="back" id="back">'+icon('back')+(state?'Выйти':'Назад')+'</button>':''
  set('#back',back)
  root.innerHTML=html
}
function reset(){
  for(const mood of moods.values())clearTimeout(mood.timer)
  moods.clear()
  wire?.close();wire=null;clearTimeout(botTimer)
  role=secret=id=name='';connected=accepted=busy=false;state=null;pending=null;lastHost=seq=0;alive.clear();anim++
  modal.close()
  history.replaceState(null,'',location.pathname)
}
function home(){
  reset()
  screen(`<section class="hero">
  <h1 class="logo" aria-label="Каскад"><canvas></canvas></h1>
  <p class="tagline">Цепная реакция для 2–4 игроков</p>
  <div class="menu">
  ${btn('create',icon('people')+'Играть с друзьями','primary')}
  ${btn('local',icon('pad')+'На одном экране')}
  <button class="rules" id="rules">${icon('book')} Как играть</button>
  </div></section>`,null)
  logo($('.logo canvas'))
  set('#rules',help);set('#local',()=>localSetup())
  set('#create',()=>onlineForm('host'))
}
function quit(){
  if(!state)return home()
  const msg=role==='host'?'Комната закроется для всех игроков.':role==='guest'?'В партии твоё место займёт бот.':'Текущая партия закончится.'
  popup('<h2>Выйти из игры?</h2><p class="center">'+(role==='guest'&&!state.game?'Ты покинешь комнату.':msg)+'</p><div class="actions">'+btn('close','Остаться','primary')+btn('leave','Выйти')+'</div>')
  set('#leave',async()=>{
    $('#leave').disabled=true
    if(wire){
      await wire.send({type:role==='host'?'closed':'leave',id})
      await delay(120)
      sessionStorage.removeItem(role+'-'+secret)
    }
    home()
  })
}
const defaultPlayers=['Лёд','Искра','Луч','Гроза']
function person(i,bot=false){return {id:randomId(8),name:defaultPlayers[i],bot}}
function localSetup(players=[person(0),person(1,true)]){
  screen(`<section class="panel"><h2>На одном экране</h2>
    ${arenaSwitch(arena)}
    <div class="stack">${players.map((p,i)=>playerRow(p,i,i===0?'Ты':'',i?`<button data-toggle="${i}" class="switch">${p.bot?'Бот':'Человек'}</button>`:'')).join('')}</div>
    <div class="actions">${players.length<4?'<button class="link" id="add">+ Игрок</button>':''}${players.length>2?'<button class="link" id="del">− Игрок</button>':''}</div>
    ${btn('start','Начать игру','primary')}</section>`,home)
  bindArena()
  document.querySelectorAll('[data-toggle]').forEach(el=>el.onclick=()=>{
    const p=players[+el.dataset.toggle]
    p.bot=!p.bot;localSetup(players)
  })
  set('#add',()=>localSetup([...players,person(players.length,true)]))
  set('#del',()=>localSetup(players.slice(0,-1)))
  set('#start',()=>{
    role='local';id=players[0].id
    state={players,arena,game:null,round:0}
    startGame()
  })
}
function onlineForm(side,key=''){
  role=side;secret=key
  const host=role==='host'
  screen(`<form class="panel" id="enter">
    <h2>${host?'Игра с друзьями':'Тебя пригласили!'}</h2>
    <p class="center">${host?'Создай комнату и отправь ссылку друзьям. Держи эту вкладку открытой до конца игры.':'Укажи имя, которое увидят друзья за игровым столом.'}</p>
    <label>Твоё имя<input id="name" autocomplete="nickname" placeholder="Например, Сокол" maxlength="16" value="${esc(clean(localStorage.kaskadName))}"></label>
    ${btn('submit',host?'Создать комнату':'Войти в комнату','primary')}
    <small class="center">Войти может любой, у кого есть ссылка.</small>
    </form>`,home)
  $('#enter').onsubmit=e=>{
    e.preventDefault()
    name=clean($('#name').value)||defaultPlayers[Math.floor(Math.random()*4)]+(10+Math.floor(Math.random()*90))
    localStorage.kaskadName=name
    id=randomId(10)
    if(host){
      secret=randomId()
      state={players:[{id,name}],arena,game:null,round:0}
      history.replaceState(null,'','#room='+secret)
    }
    persist()
    connect()
  }
}
function playerRow(p,i,desc,end='',extra=''){
  return `<div class="player ${extra}" style="--color:${colors[i]}">
    <img alt="" src="${avatar(i)}"><span class="name"><b>${esc(p.name)}</b>${desc?'<small>'+esc(desc)+'</small>':''}</span>${end}</div>`
}
function lobby(){
  const host=isHost(),list=state.players
  screen(`<section class="panel">
    <h2>Комната</h2>
    <div class="stack">${btn('invite',icon('copy')+'Скопировать ссылку')}
    </div>${arenaSwitch(state.arena||'rift',host)}
    <div class="stack">
    <div class="row"><b class="truncate">Игроки</b><span>${list.length} / 4</span></div>
    ${list.map((p,i)=>playerRow(p,i,[p.id===id?'Это ты':'',i===0?'Ведущий':'',p.bot?'Бот':''].filter(Boolean).join(' · '),
      host&&i?'<button class="remove" data-kick="'+i+'" title="Убрать игрока">×</button>':'')).join('')}
    ${host&&list.length<4?'<button class="link" id="addbot">+ Добавить бота</button>':''}</div>
    ${host?btn('start','Начать игру','primary'):'<p class="center">Ждём, пока ведущий начнёт игру</p>'}
    <div id="connection"></div>
  </section>`)
  paintMoods()
  bindArena()
  set('#invite',copyLink)
  if(host){
    set('#start',()=>{if(state.players.length>=2)startGame()})
    set('#addbot',()=>{if(list.length<4){list.push(person(list.length,true));publish();lobby()}})
    document.querySelectorAll('[data-kick]').forEach(b=>b.onclick=()=>drop(+b.dataset.kick))
  }
  connectionStatus()
}
async function copyLink(){
  try{
    await navigator.clipboard.writeText(joinURL())
    toast('Ссылка скопирована')
  }catch{
    popup('<h3>Ссылка для друзей</h3><input readonly id="url" value="'+esc(joinURL())+'">'+btn('close','Готово','primary'))
    $('#url').select()
  }
}
function drop(i){
  const list=state.players,p=list[i]
  if(!p||!i)return
  if(!p.bot)wire?.send({type:'reject',to:p.id,reason:'removed'})
  if(state.game){
    list[i]={...person(i,true),name:p.name}
    publish();sidebar();scheduleBot()
  }else{
    list.splice(i,1)
    publish();lobby()
  }
}
function errorScreen(message){
  if(role==='guest')sessionStorage.removeItem('guest-'+secret)
  reset()
  screen('<section class="panel"><h2>Комната недоступна</h2><p class="center">'+esc(message)+'</p>'+btn('return','В меню','primary')+'</section>',home)
  set('#return',home)
}
async function connect(){
  const current=secret
  waitingSince=Date.now()
  if(state){
    for(const p of state.players)alive.set(p.id,Date.now())
    render()
  }else screen('<section class="panel"><h2>Входим в комнату</h2><p class="center" id="connection">Соединяемся…</p>'+btn('cancel','Отмена')+'</section>',home)
  set('#cancel',home)
  try{
    const ch=await roomChannel(secret,receive,ok=>{
      connected=ok
      if(ok)sync()
      connectionStatus()
    })
    if(current!==secret)ch.close()
    else wire=ch
  }catch{errorScreen('Браузер не смог открыть соединение. Попробуй свежую версию Chrome или Safari.')}
}
function publish(event){
  if(role!=='host')return
  seq++
  persist()
  wire?.send({type:'state',seq,state,event})
}
function sync(){
  if(role==='host')publish()
  else if(role==='guest'){
    wire?.send({type:accepted?'ping':'join',id,name})
    if(pending)wire?.send(pending)
  }
}
function receive(m){
  if(m.type==='emote'||m.type==='reaction'){
    if(!state||m.round!==state.round||m.id===id)return
    if(role==='host'&&m.type==='emote'&&showMood(m.id,m.kind))
      wire.send({type:'reaction',id:m.id,kind:m.kind,round:state.round})
    else if(role==='guest'&&m.type==='reaction')showMood(m.id,m.kind)
    return
  }
  if(role==='host'){
    if(typeof m.id!=='string'||!/^[a-f0-9]{20}$/.test(m.id)||m.id===id)return
    const list=state.players,i=list.findIndex(p=>p.id===m.id)
    if(i>0)alive.set(m.id,Date.now())
    if(m.type==='join'||m.type==='ping'){
      if(i===-1){
        if(state.game||list.length>=4||m.type==='ping'){
          wire.send({type:'reject',to:m.id,reason:state.game?'started':list.length>=4?'full':'removed'})
          return
        }
        alive.set(m.id,Date.now())
        list.push({id:m.id,name:clean(m.name)||'Гость'})
        lobby()
      }
      if(m.type==='join')publish()
    }else if(i>0&&m.type==='leave')drop(i)
    else if(i>0&&m.type==='move'&&state.game?.turn===i&&m.round===state.round&&m.move===state.game.move&&!busy)makeMove(m.index)
    else if(i>0&&m.type==='move')publish()
    connectionStatus()
    return
  }
  if(role!=='guest')return
  if(m.type==='closed')return errorScreen('Ведущий закрыл комнату.')
  if(m.type==='reject'&&m.to===id)return errorScreen(({full:'В комнате уже четверо игроков.',started:'Игра уже началась. Попроси друзей позвать тебя в следующую партию.',removed:'Твоё место в комнате освободили.'})[m.reason]||'Вход закрыт.')
  if(m.type!=='state'||!Number.isSafeInteger(m.seq)||m.seq<=seq||!Array.isArray(m.state?.players))return
  if(!m.state.players.some(p=>p.id===id)){
    if(accepted)errorScreen('Твоё место в комнате освободили.')
    return
  }
  const prev=state
  state=m.state;seq=m.seq;accepted=true;lastHost=Date.now()
  const same=prev?.round===state.round
  if(!same||state.game?.move!==prev?.game?.move)pending=null
  if(same&&prev?.game&&state.game&&$('#field')){
    if(state.game.move===prev.game.move){
      if(JSON.stringify(prev.players)!==JSON.stringify(state.players))sidebar()
    }else{
      const motion=state.game.move===prev.game.move+1&&m.event?play(prev.game,m.event.index):null
      if(motion)animate(motion.frames,prev.game.turn)
      else render()
    }
  }else if(!prev||JSON.stringify(prev)!==JSON.stringify(state))render()
  connectionStatus()
}
function connectionStatus(){
  const out=$('#connection')
  if(!out)return
  const now=Date.now(),late=role==='guest'&&now-(lastHost||waitingSince)>19000
  const offline=role==='host'?state.players.findIndex((p,i)=>i&&!p.bot&&now-alive.get(p.id)>35000):-1
  out.classList.toggle('wait',!connected||late||offline!==-1)
  if(!connected)out.textContent=now-waitingSince>12000?'Нет соединения. Пробуем снова…':'Подключение…'
  else if(late)out.textContent='Ведущий не отвечает. Проверь ссылку и попроси его открыть вкладку игры.'
  else if(offline!==-1){
    out.textContent=state.players[offline].name+' не на связи'
    if(state.game){
      const b=document.createElement('button')
      b.className='link';b.textContent='Заменить ботом'
      b.onclick=()=>drop(offline)
      out.append(document.createElement('br'),b)
    }
  }else out.textContent=state?'На связи':'Ждём ответа ведущего…'
  if($('#start'))$('#start').disabled=!connected||state.players.length<2
}
setInterval(()=>{
  if(!wire)return
  connectionStatus()
  if(!accepted&&role==='guest'||pending)sync()
},2600)
setInterval(()=>{if(wire&&(role==='host'||accepted))sync()},9000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&wire)sync()})
window.addEventListener('hashchange',()=>location.reload())

function startGame(){
  const n=state.players.length
  state.game=newGame(n,state.round%n,state.arena||'rift');state.round++
  publish();render()
}
function render(){
  busy=false;anim++
  clearTimeout(botTimer)
  if(!state.game)return lobby()
  screen(`<div class="game">
    <div class="field ${state.game.arena==='rift'?'rift':''}" id="field" aria-label="Игровое поле">${Array.from({length:area},(_,i)=>'<button data-tile="'+i+'" class="tile"></button>').join('')}</div>
    <section class="side"></section></div>`)
  enablePreview($('#field'),()=>!busy&&!pending&&state?.game?.winner===-1?state.game:null)
  $('#field').onclick=e=>{
    const tile=e.target.closest('.tile')
    if(!tile||busy||pending||state.game.winner!==-1)return
    const index=Number(tile.dataset.tile),{turn,tiles,move}=state.game
    const kind=feature(state.game,index)
    if(kind&&!tiles[index])return aboutArena()
    if(!myTurn())return toast(state.players[turn].bot?'Бот думает…':'Сейчас ход другого игрока')
    if(!tiles[index]||team(tiles[index])!==turn)return toast('Нажми на свою фишку')
    if(isHost())makeMove(index)
    else{
      pending={type:'move',id,index,round:state.round,move}
      wire.send(pending)
      sidebar()
    }
  }
  finish()
}
function myTurn(){
  const p=state.players[state.game.turn]
  return !p.bot&&(role==='local'||p.id===id)
}
function sidebar(){
  stopPreview()
  const {game,players}=state
  const {turn,move,winner}=game
  const counts=score(game),done=winner>=0,who=done?winner:turn,p=players[who]
  const local=role==='local'
  let title=done?'Победа!':pending?'Отправляем…':busy?'Каскад!':myTurn()&&!local?'Твой ход':'Ходит '+esc(p.name)
  const rows=players.map((pl,i)=>playerRow(pl,i,pl.bot?'Бот':!local&&pl.id===id?'Это ты':'',
    '<b class="count">'+counts[i]+'</b>',who===i?'on':!counts[i]?'out':'')).join('')
  $('.side').innerHTML=`
    <div class="status" style="--color:${colors[who]}"><h3 class="truncate">${title}</h3>
    <p>${done?esc(p.name)+' · Ходов '+move:'Ход '+(move+1)+(myTurn()&&!busy&&!pending?(matchMedia('(hover: hover)').matches?' · Наведи для прогноза':' · Удержи для прогноза'):'')}</p></div>
    <div class="stack">${rows}</div>
    ${done?isHost()?btn('again','Ещё раз','primary')+(local?'':'<button class="link" id="room">В комнату</button>'):'<p class="center">Ждём решения ведущего</p>':''}
    ${!done&&game.arena==='rift'?legend():''}
    ${local?'':'<div id="connection"></div>'}`
  set('#info',aboutArena)
  paintMoods()
  set('#again',startGame)
  set('#room',()=>{state.game=null;publish();render()})
  connectionStatus()
}
function draw(tiles,hits=[],bursts=[],owner=-1,snapshot=state.game,effects=[]){
  const turn=state.game.turn,active=!busy&&myTurn()&&state.game.winner===-1
  const cells=$('#field').children
  for(let i=0;i<tiles.length;i++){
    const el=cells[i],v=tiles[i],t=team(v),k=power(v)
    const kind=feature(snapshot,i)
    el.className='tile '+kind+(v?' owned':'')+(v&&active&&t===turn?' usable':'')+(k===3?' hot':'')+(hits.includes(i)?' recent':'')
    el.style.setProperty('--color',colors[bursts.includes(i)?owner:t])
    el.setAttribute('aria-label',(v?state.players[t].name+', заряд '+k:kind?'':'Пустая клетка')+(kind?' '+names[kind]:''))
    el.title=kind&&!v?hints[kind]:''
    el.tabIndex=v&&state.game.winner===-1?0:-1
    const pic=v?'<img alt="" draggable="false" src="'+avatar(t)+'"><span class="pips">'+'<i></i>'.repeat(k)+'</span>':kind?symbol(kind):''
    if(el.dataset.tileValue!==String(v)||el.dataset.kind!==kind||el.querySelector('.shard,.pickup')){
      el.innerHTML=pic;el.dataset.tileValue=String(v);el.dataset.kind=kind
    }
    const effect=effects.find(e=>e.i===i)
    if(effect){
      const pop=document.createElement('span')
      pop.className='pickup'
      pop.innerHTML=symbol(effect.kind)
      el.append(pop)
    }
    if(bursts.includes(i)){
      for(const [x,y] of [[0,1],[1,0],[0,-1],[-1,0]]){
        const part=document.createElement('span')
        part.className='shard'
        part.style.cssText='--dx:'+x*590+'%;--dy:'+y*590+'%'
        el.append(part)
      }
    }
  }
}
function makeMove(index){
  if(busy||!isHost())return
  const {turn}=state.game,r=play(state.game,index)
  if(!r)return
  state.game=r.state
  publish({index})
  animate(r.frames,turn)
}
async function animate(frames,owner){
  stopPreview()
  const token=++anim
  busy=true
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  if(frames.length>1)sidebar()
  for(let i=0;i<frames.length;i++){
    if(token!==anim)return
    if(document.hidden||reduced)break
    const f=frames[i]
    draw(f.tiles,f.hits,f.bursts,owner,{...state.game,bonuses:f.bonuses},f.effects)
    beep(f.bursts.length?150+Math.min(i*45,480):590,.12)
    await delay(Math.min(f.effects.length?350:190,3000/frames.length))
  }
  if(token===anim){
    const events=[...new Set(frames.flatMap(f=>f.effects.map(e=>e.kind)))]
    const chain=frames.reduce((n,f)=>n+f.bursts.length,0)
    if(chain>1&&!document.hidden)toast('Комбо ×'+chain+' за один ход!',1650)
    else if(events.length&&!document.hidden)toast(events.map(k=>({bolt:'Молния · 3 заряда',star:'Звезда · Взрыв вокруг',portal:'Портал · Заряд передан'})[k]).join('  /  '),1350)
    finish()
  }
}
function finish(){
  busy=false
  draw(state.game.tiles);sidebar()
  if(state.game.winner>=0)beep(840,.45)
  else scheduleBot()
}
function scheduleBot(){
  clearTimeout(botTimer)
  if(!busy&&isHost()&&state.game.winner<0&&state.players[state.game.turn].bot)
    botTimer=setTimeout(()=>makeMove(botMove(state.game)),650)
}
function init(){
  const match=location.hash.match(/^#(join|room)=([0-9a-f]{32})$/)
  if(!match)return home()
  const key=match[2]
  role=match[1]==='room'?'host':'guest'
  secret=key
  const saved=sessionStorage[role+'-'+secret]
  if(!saved){
    if(role==='host')return errorScreen('Это адрес ведущего. Попроси его прислать приглашение кнопкой «Скопировать ссылку».')
    return onlineForm('guest',key)
  }
  const data=JSON.parse(saved)
  id=data.id
  if(role==='host'){state=data.state;seq=data.seq}
  else name=data.name
  connect()
}
init()
