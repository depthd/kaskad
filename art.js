// The scenery, lettering and creatures are drawn on a small pixel grid.
export const colors=['#4ce9ff','#ff747d','#ffcd48','#bb8aff']
const palettes=[
  ['#104176','#0871af','#13b5e3','#4ce9ff','#bbffff'],
  ['#681f57','#b73059','#ed4f65','#ff837d','#ffd6ab'],
  ['#713050','#c15032','#f49129','#ffcf43','#fff8ae'],
  ['#402067','#6633b8','#9456ed','#bd8bff','#ffccff']
]
const silhouettes=[
  ['  ##      ##  ','  ###    ###  ','  ####  ####  ','  ##########  ',' ############ ',' ############ ','##############','##############','##############','##############',' ############ ',' ## ###### ## '],
  ['      ##      ','     ####     ','   ########   ','  ##########  ',' ############ ',' ############ ','##############','##############','##############','##############',' ############ ','  ###    ###  '],
  [' #    ##    # ',' ##  ####  ## ',' ############ ','  ##########  ',' ############ ',' ############ ','##############','##############','##############','##############',' ############ ','  ###    ###  '],
  ['      ##      ','     ####     ','      ##      ','  ##########  ',' ############ ',' ############ ','##############','##############','##############','##############',' ############ ',' ## ###### ## ']
]
export function creature(c,i,x,y,s=1,flip=false,blink=false){
  const map=silhouettes[i],p=palettes[i]
  c.save();c.translate(x,y);c.scale(flip?-s:s,s)
  if(flip)c.translate(-14,0)
  const dot=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const solid=(x,y)=>map[y]?.[x]==='#'
  for(let y=-1;y<13;y++)for(let x=-1;x<15;x++){
    if(!solid(x,y)){
      if(solid(x+1,y)||solid(x-1,y)||solid(x,y+1)||solid(x,y-1))dot(x,y,1,1,'#180f38')
      continue
    }
    const a=(!solid(x,y+1)||!solid(x+1,y)&&y>5)?0:
      !solid(x,y+2)||!solid(x+2,y)&&y>6?1:
      !solid(x,y-1)?4:y>8||x>10||x===0?2:3
    dot(x,y,1,1,p[a])
  }
  dot(2,5,1,1,p[4]);dot(3,4,2,1,p[4])
  for(const a of [5,10]){
    dot(a,blink?7:6,2,blink?1:3,'#211635')
    if(!blink)dot(a,6,1,1,'#fff')
  }
  dot(3,8,2,1,p[1]);dot(12,8,1,1,p[1])
  c.restore()
}
const icons=new Map()
export function avatar(i){
  if(!icons.has(i)){
    const cvs=document.createElement('canvas')
    cvs.width=16;cvs.height=14
    creature(cvs.getContext('2d'),i,1,1,1,i%2===1)
    icons.set(i,cvs.toDataURL())
  }
  return icons.get(i)
}
export function logo(el){
  const letters={
    'К':['1100011','1100110','1101100','1111000','1111100','1101110','1100111'],
    'А':['0111110','1110111','1100011','1111111','1111111','1100011','1100011'],
    'С':['0111110','1110111','1100000','1100000','1100000','1110111','0111110'],
    'Д':['00111110','00110110','00110110','00110110','01100110','11111111','11000011']
  }
  el.width=108;el.height=25
  const c=el.getContext('2d')
  for(const [dy,w,col] of [[4,2,'#190e3d'],[3,1,'#47226f'],[2,1,'#9b56c1'],[1,1,'#22133e'],[0,1,'#22133e'],[1,0,'#cb9ce8'],[0,0,'#fffbd9']]){
    let start=7
    for(const ch of 'КАСКАД'){
      const rows=letters[ch]
      rows.forEach((line,y)=>[...line].forEach((v,x)=>{
        if(v==='1'){
          c.fillStyle=w===0&&dy===0&&y>=5?'#ffdfb6':col
          c.fillRect(start+x*2-w,3+dy+y*2-w,2+2*w,2+2*w)
        }
      }))
      start+=2*rows[0].length+2
    }
  }
}
export function scenery(canvas){
  let seed=127
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const ratio=innerWidth/innerHeight
  const H=canvas.height=Math.round(Math.max(260,Math.min(390,innerHeight/2.7)))
  const W=canvas.width=Math.round(H*ratio)
  const c=canvas.getContext('2d'),h=Math.floor(.69*H),sx=Math.floor(W*(W>H?.765:.85)),sy=h-37
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
  function gradient(y,end,colors){
    const g=c.createLinearGradient(0,y,0,end)
    colors.forEach(([at,col])=>g.addColorStop(at,col))
    rect(0,y,W,end-y,g)
  }
  gradient(0,h,[[0,'#130f39'],[.25,'#32206b'],[.47,'#6540a2'],[.68,'#b558a6'],[.87,'#ff8480'],[1,'#ffd181']])
  for(let i=0;i<W*H/850;i++){
    const x=rnd()*W,y=rnd()*.54*H
    c.globalAlpha=rnd()*.7+.25
    rect(x,y,1,1,'#fff9de')
    if(i%11===0){rect(x-1,y,3,1,'#ffe7bb');rect(x,y-2,1,5,'#fff8df')}
  }
  c.globalAlpha=1
  const glow=c.createRadialGradient(sx,sy,8,sx,sy,86)
  glow.addColorStop(0,'#ffb457a8');glow.addColorStop(1,'#ff9b4600')
  rect(sx-86,sy-86,172,172,glow)
  const r=Math.min(25,Math.round(W*.106))
  for(let y=-r;y<=r;y++){
    const l=Math.round(Math.sqrt(r*r-y*y))
    if(y>6&&y%5===0)continue
    rect(sx-l,sy+y,2*l+1,1,y<-4?'#fff5b4':y<8?'#ffdc87':'#ffb071')
  }
  function clouds(y,main,edge){
    for(let i=0;i<W/70;i++){
      const a=rnd()*W-50,b=y+rnd()*22
      for(let j=0;j<7;j++){
        const w=rnd()*48+7,u=a+rnd()*41,v=b+Math.floor(rnd()*6)*2
        rect(u,v,w,2,main);rect(u+4,v+2,w*.68,1,edge)
      }
    }
  }
  clouds(h-96,'#9954b178','#de6dad80')
  clouds(h-50,'#ea7092','#ffad8b')
  function ridge(y,amp,span,dark,lit,sharp=1){
    const pts=[]
    for(let x=-span;x<=W+span;x+=span){
      const offset=1-Math.max(0,1-Math.abs(x-sx)/70)*.58
      pts.push([x,Math.round(y-amp*(.3+.7*rnd())*offset)])
    }
    let noise=0,streak=0
    for(let j=1;j<pts.length;j++){
      const [from,a]=pts[j-1],[to,b]=pts[j]
      for(let x=from;x<to;x++){
        noise=noise*.91+(rnd()-.5)*sharp*2
        const z=Math.floor(a+(b-a)*(x-from)/span+noise)
        rect(x,z,1,h-z+1,dark)
        const light=(a>b)===(x>sx)
        streak=Math.max(0,streak*.88+rnd()*4-1.6)
        if(light)rect(x,z,1,streak+1,lit)
      }
    }
  }
  ridge(h-6,43,23,'#a04f96','#fa858b',1.3)
  ridge(h-1,36,32,'#633b87','#b55793',1.35)
  function tree(x,b,s,col){
    x=Math.round(x);b=Math.round(b);s=Math.round(s)
    rect(x,b-s,1,s,col)
    for(let j=2;j<s*.9;j++){
      const w=Math.max(0,Math.round((j*.23)*(1-(j%Math.max(3,Math.floor(s/6)))*-.048)*(.58+rnd()*.42)))
      rect(x-w,b-s+j,w*2+1,1,col)
    }
  }
  for(let x=0;x<W;x++){
    const top=h-3-Math.round(10*Math.sin(x/47)**2+5*Math.sin(x/24)**2)
    rect(x,top,1,h-top,'#382962')
    if(rnd()<.48)tree(x,top+2,3+rnd()*8,'#382962')
  }
  gradient(h,H,[[0,'#e5759b'],[.19,'#9a4f9d'],[.5,'#4e3683'],[1,'#17173f']])
  for(let y=h;y<H;y++){
    const d=(y-h)/(H-h)
    for(let i=0;i<W/20;i++){
      const x=rnd()*W
      rect(x,y,2+rnd()*17,1,rnd()<.5?'#ffb2b02b':'#260f5730')
    }
    if(rnd()<.84)rect(sx+(rnd()-.5)*(35+d*80)-10,y,rnd()*24+3,1,d<.4?'#ffc089':'#ec81a69c')
  }
  for(let layer=0;layer<3;layer++){
    const col=['#282052','#181638','#0f0f29'][layer]
    for(const side of [0,1]){
      const len=Math.floor(W*[.24,.19,.15][layer])
      for(let n=0;n<len;n++){
        const x=side?W-n-1:n,y=h+(H-h)*(.11+layer*.26)-Math.pow((len-n)/len,1.3)*(26+layer*7)
        rect(x,y,1,h+(H-h)*(.14+layer*.26)-y+1,col)
        if(rnd()<.36)tree(x,y+1,5+(1-n/len)*(10+rnd()*28)*(layer+1),col)
      }
    }
  }
  for(let x=0;x<W;x++){
    const y=H-4-(Math.cos(x*7/W)*.5+.5)*9-rnd()*3
    rect(x,y,1,H-y,'#0c0c22')
    if(rnd()<.18)rect(x,y-2,1,4,'#0c0c22')
    if(rnd()<.05)rect(x,y-2,1,1,'#ffb477')
  }
  // Flock over the lake.
  for(const [dx,dy] of [[-36,-9],[-46,-16],[-50,-6],[-29,-15]]){
    const x=sx+dx,y=sy+dy
    rect(x,y,2,1,'#492560');rect(x+2,y+1,1,1,'#492560');rect(x+3,y,2,1,'#492560')
  }
}
export function island(canvas,i,blink=false){
  const c=canvas.getContext('2d')
  canvas.width=42;canvas.height=41
  let seed=220+i*531
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  function block(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  for(let x=2;x<40;x++){
    const ht=4+Math.floor((1-Math.abs(x-21)/20)*(7+rand()*9))
    const y=20+Math.floor(Math.abs(x-21)/12)
    block(x,y,1,ht,'#140f33')
    block(x,y,1,ht-2,x<17&&x%7<3?'#4a2d70':'#2b1d56')
    block(x,y,1,5+Math.floor(rand()*3),'#582c7a')
    block(x,y,1,3+Math.floor(rand()*3),'#117482')
    block(x,y,1,2+Math.floor(rand()*2),'#1eb48e')
    block(x,y,1,1,'#99ed87')
    if((x<12||x>29)&&rand()<.52)block(x,y-2,1,3,'#56e791')
  }
  block(5,17,1,4,'#60dc83');block(4,16,3,2,'#ffd151');block(5,15,1,1,'#fff4b1')
  block(35,18,1,3,'#59cf80');block(34,17,3,2,'#ff7779')
  block(11,20,20,1,'#12757b')
  creature(c,i,14,8,1,i%2===1,blink)
}
