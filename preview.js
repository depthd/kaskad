import {play,team,power,score,feature} from './game.js?v=rift1'
import {avatar,colors} from './art.js'
import {symbol} from './arena.js?v=rift1'

// Forecast with the live rules on a copy. Nothing here commits a move.
export function forecast(game,index){
  if(!Number.isInteger(index)||!game.tiles[index]||game.winner!==-1)return null
  const own=team(game.tiles[index])
  const result=play({...game,turn:own},index)
  if(!result)return null
  const {frames,state}=result,marks=new Map()
  let chain=0
  for(const [wave,frame] of frames.entries()){
    for(const i of frame.hits){
      if(!marks.has(i))marks.set(i,{wave,blasts:[]})
    }
    for(const i of frame.bursts){
      marks.get(i).blasts.push(wave+1)
      chain++
    }
  }
  const taken=game.tiles.filter((v,i)=>v&&team(v)!==own&&state.tiles[i]&&team(state.tiles[i])===own).length
  const before=score(game)[own],after=score(state)[own]
  const normal=!chain&&marks.size===1
  const title=chain>1?'Комбо ×'+chain:chain?'Взрыв':normal?'Заряд '+power(game.tiles[index])+' → '+power(state.tiles[index]):'Портал'
  const detail=state.winner===own?'Победный ход!':normal?(power(state.tiles[index])===3?'Следом взрыв':'Без взрыва'):
    'Клетки '+before+' → '+after+' · Захват '+taken
  return {state,marks,title,detail,chain,taken,owner:own}
}
let current=null,press=null,blocked=false
function clear(){
  if(!current)return
  const {field}=current
  for(const el of field.querySelectorAll('.projected'))el.remove()
  field.classList.remove('looking')
  document.querySelector('.preview-owner')?.classList.remove('preview-owner')
  document.querySelector('.forecast')?.remove()
  current=null
}
export function stopPreview(){
  if(press){
    clearTimeout(press.timer)
    press=null
    blocked=true
  }
  clear()
}
function project(field,tile,game){
  if(current&&current.tile===tile)return
  clear()
  if(!tile||!game||!tile.classList.contains('owned'))return
  const index=Number(tile.dataset.tile)
  const prediction=forecast(game,index)
  if(!prediction)return
  current={field,tile}
  field.classList.add('looking')
  const owner=prediction.owner
  field.style.setProperty('--mine',colors[owner])
  const player=document.querySelectorAll('.side .player')[owner]
  player?.classList.add('preview-owner')
  const {state,marks,title,detail}=prediction
  for(const [i,{wave,blasts}] of marks){
    const value=state.tiles[i],el=field.children[i]
    const part=document.createElement('span')
    part.className='projected'+(i===index?' origin':'')+(blasts.length?' detonates':'')
    part.dataset.after=value
    part.setAttribute('aria-hidden','true')
    part.style.setProperty('--delay',Math.min(wave*65,380)+'ms')
    const kind=feature(game,i)
    if(value){
      part.innerHTML='<img alt="" src="'+avatar(team(value))+'"><span class="pips">'+'<i></i>'.repeat(power(value))+'</span>'
    }else{
      part.innerHTML='<span class="bang"></span>'
    }
    if(kind)part.innerHTML+='<span class="trigger">'+symbol(kind)+'</span>'
    if(blasts.length)part.innerHTML+='<b class="wave">'+blasts.join('·')+'</b>'
    el.append(part)
  }
  const label=document.createElement('div')
  label.className='forecast'
  label.setAttribute('role','status')
  label.innerHTML='<strong>'+title+'</strong><span>'+detail+'</span>'
  const icon=document.createElement('img')
  icon.src=avatar(owner)
  icon.alt=player?.querySelector('.name b')?.textContent||''
  label.querySelector('strong').prepend(icon)
  label.style.setProperty('--owner',colors[owner])
  document.querySelector('.status').append(label)
}
function endHold(e){
  if(press?.id!==e.pointerId)return
  if(e.type==='pointercancel')blocked=true
  clearTimeout(press.timer)
  press=null
  clear()
}
export function enablePreview(field,readGame){
  const show=el=>project(field,el?.closest('.tile'),readGame())
  field.addEventListener('pointerover',e=>{
    if(e.pointerType==='mouse'&&!press)show(e.target)
  })
  field.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')clear()})
  field.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')&&!press)show(e.target)})
  field.addEventListener('focusout',clear)
  field.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    blocked=false
    const tile=e.target.closest('.owned')
    if(!tile||e.pointerType==='mouse'||!readGame())return
    const hold={id:e.pointerId,x:e.clientX,y:e.clientY}
    press=hold
    tile.setPointerCapture(e.pointerId)
    hold.timer=setTimeout(()=>{
      if(hold!==press)return
      blocked=true
      show(tile)
    },330)
  })
  field.addEventListener('pointermove',e=>{
    if(press?.id!==e.pointerId)return
    if(!blocked&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12){
      clearTimeout(press.timer)
      blocked=true
    }
    if(blocked)show(document.elementFromPoint(e.clientX,e.clientY))
  })
  field.addEventListener('pointerup',endHold)
  field.addEventListener('pointercancel',endHold)
  field.addEventListener('lostpointercapture',endHold)
  field.addEventListener('contextmenu',e=>{if(e.target.closest('.owned'))e.preventDefault()})
  field.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')blocked=false})
  field.addEventListener('click',e=>{
    clear()
    if(blocked){e.preventDefault();e.stopImmediatePropagation()}
  },true)
}
window.addEventListener('blur',stopPreview)
document.addEventListener('visibilitychange',stopPreview)
document.addEventListener('keydown',e=>{if(e.key==='Escape')stopPreview()})
