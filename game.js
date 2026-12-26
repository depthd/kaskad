// A tile stores its team in the high bits and 1–3 charges in the low bits.
export const N=7, area=N*N
export const team=value=>value>>2
export const power=value=>value&3
export function neighbours(i){
  const cells=[]
  if(i>=N) cells.push(i-N)
  if(i%N<N-1) cells.push(i+1)
  if(i<area-N) cells.push(i+N)
  if(i%N) cells.push(i-1)
  return cells
}
export const lava=[2,4,14,20,28,34,44,46]
export const gates=[22,26]
export function feature(g,i){
  if(g.arena!=='rift')return ''
  return lava.includes(i)?'lava':gates.includes(i)?'portal':g.bonuses[i]||''
}
function ring(i){
  const cells=neighbours(i)
  for(const d of [-N-1,-N+1,N-1,N+1]){
    const j=i+d
    if(j>=0&&j<area&&Math.abs(j%N-i%N)===1)cells.push(j)
  }
  return cells
}
function respawn(g){
  // Deterministic across the host, guests and bot simulations.
  if(g.move%(2*g.count)||Object.keys(g.bonuses).length>=5)return
  const spots=g.tiles.map((_,i)=>i).filter(i=>!g.tiles[i]&&!feature(g,i)&&
    neighbours(i).some(k=>g.tiles[k])&&i%N>0&&i%N<N-1&&i>=N&&i<area-N)
  if(!spots.length)return
  const cycle=g.move/(2*g.count)
  const pos=spots[(cycle*17+g.tiles.reduce((sum,v,i)=>sum+v*(i+1),0))%spots.length]
  g.bonuses[pos]=cycle%3===0?'star':'bolt'
}
export function newGame(count, first=0,arena='classic'){
  const tiles=Array(area).fill(0)
  const starts=count===3?[10,36,40]:[8,40,12,36]
  for(let i=0;i<count;i++)tiles[starts[i]]=4*i+3
  const bonuses={}
  if(arena==='rift'){
    bonuses[24]='star'
    for(const i of count===3?[3,17,29,33]:[15,19,29,33])bonuses[i]='bolt'
  }
  return {tiles,count,turn:first,move:0,winner:-1,arena,bonuses}
}
export const score=({tiles,count})=>Array.from({length:count},(_,i)=>tiles.filter(v=>v&&team(v)===i).length)
export function play(game,index){
  const {tiles,turn,count}=game
  if(game.winner!==-1||!Number.isInteger(index)||!tiles[index]||team(tiles[index])!==turn)return null
  let next=tiles.slice(), targets=[index]
  const frames=[],rift=game.arena==='rift',bonuses={...game.bonuses}
  let linked=false
  // All changes in a wave belong to the moving team. Edge charges escape the board.
  while(targets.length){
    const hits=targets.filter(i=>!rift||!lava.includes(i)),bursts=[],effects=[]
    targets=[]
    for(const i of hits){
      const bonus=bonuses[i]
      if(bonus){
        delete bonuses[i]
        effects.push({i,kind:bonus})
        if(bonus==='star')targets.push(...ring(i))
      }
      if(rift&&!linked&&gates.includes(i)){
        linked=true
        targets.push(gates[0]+gates[1]-i)
        effects.push({i,kind:'portal'})
      }
      const size=bonus==='bolt'?3:power(next[i])+1
      next[i]=size===4?0:4*turn+size
      if(size===4){
        targets.push(...neighbours(i))
        bursts.push(i)
      }
    }
    if(hits.length)frames.push({hits,bursts,tiles:next.slice(),bonuses:{...bonuses},effects})
  }
  const state={...game,bonuses,tiles:next,move:game.move+1}
  const sizes=score(state)
  if(sizes.filter(Boolean).length===1)state.winner=sizes.findIndex(Boolean)
  else {
    if(rift)respawn(state)
    do {state.turn=(state.turn+1)%count} while(!sizes[state.turn])
  }
  return {state,frames}
}
export function botMove(game){
  let pick, best=-Infinity
  game.tiles.forEach((v,i)=>{
    const result=play(game,i)
    if(!result)return
    const {state}=result
    const sizes=score(state)
    let weight=state.winner!==-1?1000:sizes[game.turn]*3+power(v)+Math.random()*1.8
    if(game.arena==='rift'){
      for(const frame of result.frames)weight+=frame.effects.length*2
      for(const k of neighbours(i))if(game.bonuses[k])weight+=power(v)
    }
    for(const k of neighbours(i)){
      const u=game.tiles[k]
      if(u&&team(u)!==game.turn)weight+=power(u)+(power(v)===3?4:-1)
    }
    if(weight>best){best=weight;pick=i}
  })
  return pick
}
