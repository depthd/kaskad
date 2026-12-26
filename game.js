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
export function newGame(count, first=0){
  const tiles=Array(area).fill(0)
  const starts=count===3?[10,36,40]:[8,40,12,36]
  for(let i=0;i<count;i++)tiles[starts[i]]=4*i+3
  return {tiles,count,turn:first,move:0,winner:-1}
}
export const score=({tiles,count})=>Array.from({length:count},(_,i)=>tiles.filter(v=>v&&team(v)===i).length)
export function play(game,index){
  const {tiles,turn,count}=game
  if(game.winner!==-1||!Number.isInteger(index)||!tiles[index]||team(tiles[index])!==turn)return null
  let next=tiles.slice(), targets=[index]
  const frames=[]
  // All changes in a wave belong to the moving team. Edge charges escape the board.
  while(targets.length){
    const hits=targets, bursts=[]
    targets=[]
    for(const i of hits){
      const size=power(next[i])+1
      next[i]=size===4?0:4*turn+size
      if(size===4){
        targets.push(...neighbours(i))
        bursts.push(i)
      }
    }
    frames.push({hits,bursts,tiles:next.slice()})
  }
  const state={...game,tiles:next,move:game.move+1}
  const sizes=score(state)
  if(sizes.filter(Boolean).length===1)state.winner=sizes.findIndex(Boolean)
  else {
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
    for(const k of neighbours(i)){
      const u=game.tiles[k]
      if(u&&team(u)!==game.turn)weight+=power(u)+(power(v)===3?4:-1)
    }
    if(weight>best){best=weight;pick=i}
  })
  return pick
}

