// Original 18 × 18 pixel reactions.
export const labels=['Ха-ха','Ого!','Грусть','Злюсь','Сердце','Круто','Огонь','GG']
function sprite(i){
  const c=document.createElement('canvas')
  c.width=c.height=18
  const ctx=c.getContext('2d')
  const ink='#291532',white='#fffee1',blue='#59e8ff',red='#ff3e63'
  function box(x,y,w,h,t=ink){ctx.fillStyle=t;ctx.fillRect(x,y,w,h)}
  function rows(lines,palette){
    lines.forEach((line,y)=>[...line].forEach((a,x)=>{if(palette[a])box(x,y,1,1,palette[a])}))
  }
  if(i===4){
    rows([
    '','', '  ######  ######  ',' #pppppp##pppppp# ',
    '#pwwppppppppppppp#','#pwrppppppppppppp#','#prrrrrrrrrrrrrrr#','#prrrrrrrrrrrrrrd#',
    '#rrrrrrrrrrrrrrrd#',' #rrrrrrrrrrrrrd# ','  #rrrrrrrrrrrd#  ','   #rrrrrrrrrd#   ',
    '    #rrrrrrrd#    ','     #rrrrrd#     ','      #rrrd#      ','       #rd#       ','        ##        '],
    {'#':ink,p:'#ff8298',r:red,w:white,d:'#b41d59'})
  }else if(i===6){
    rows(['        ##','        #r#','       #ro#','       #roo#','      #rooo#  #',
    '   #  #roooy##r#','  #r##roooyyor#','  #rorroooyyoo#','  #roooooyyyoo#',
    ' #roooooyyyyyoor#',' #roooyyyyyyyyor#',' #rooyyyywwyyyor#',' #rooyyywwwyyyor#',
    '  #royywwwwyyor#','  #royywwwwyyor#','   #royywwyyor#','    #rroooorr#','      ######'],
    {'#':ink,r:'#fa3641',o:'#ff8224',y:'#ffdb34',w:white})
  }else if(i===7){
    box(0,3,18,12);box(1,2,16,14)
    box(1,4,16,9,'#6948b6');box(2,3,14,11,'#6948b6')
    for(const x of [2,10]){
      box(x,6,2,6);box(x+1,5,5,2);box(x+1,11,5,2);box(x+4,9,2,3);box(x+3,9,3,1)
      box(x,5,2,6,white);box(x+1,4,5,2,white);box(x+1,10,5,2,'#ffe45e')
      box(x+4,8,2,3,'#ffe45e');box(x+3,8,3,1,white)
    }
  }else{
    const fills=i===3?['#ffad72','#ff624d','#be2f47']:['#fff29a','#ffda44','#e98a2e']
    const widths=[8,12,14,16,16,18,18,18,18,18,18,18,18,16,16,14,12,8]
    for(const [y,w] of widths.entries())box(9-w/2,y,w,1)
    for(let y=1;y<17;y++){
      const w=Math.min(widths[y]-2,widths[y-1],widths[y+1])
      box(9-w/2,y,w,1,fills[y<3?0:y<13?1:2])
    }
    for(const x of [3,11]){
      if(i===0||i===2){box(x,6,4,2);box(x+1,5,2,1)}
      if(i===1){box(x,5,4,5,white);box(x+1,6,2,3)}
      if(i===2){box(x,8,3,7,blue);box(x,9,1,4,white)}
      if(i===3){box(x+1,7,2,3);box(x,x===3?5:7,2,2);box(x+2,x===3?7:5,2,2)}
      if(i===5){box(x-1,5,6,4);box(x,9,4,1);box(x,6,2,1,white);box(x,7,1,1,white)}
    }
    if(i===0){box(4,9,10,3);box(5,12,8,2);box(6,14,6,1);box(5,9,8,1,white);box(7,12,4,2,red);box(2,9,2,2,blue);box(14,9,2,2,blue)}
    if(i===1){box(7,11,4,4);box(8,10,2,1);box(8,14,2,1,red)}
    if(i===2||i===3){box(7,11,4,2);box(6,12,1,2);box(11,12,1,2)}
    if(i===5){box(1,5,16,1);box(6,12,5,1);box(11,11,2,1)}
  }
  return c.toDataURL()
}
export const faces=labels.map((_,i)=>sprite(i))
export function picker(){
  return '<button id="smile" class="square" aria-label="Эмоции" title="Эмоции" aria-expanded="false" aria-controls="reactions"><img src="'+faces[0]+'" alt=""><span>Эмоции</span></button>'+
    '<div id="reactions" role="group" aria-label="Отправить эмоцию" hidden>'+
    labels.map((text,i)=>'<button data-emo="'+i+'" title="'+text+' ('+(i+1)+')"><img src="'+faces[i]+'" alt="">'+text+'</button>').join('')+'</div>'
}
