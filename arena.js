// Pixel symbols use the same grid in the field, help and map selector.
const path=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const art={
 bolt:path('#783143','M9 0H15V3H13V5H11V6H15V9H13V11H11V13H9V15H7V16H3V13H4V10H1V7H3V5H5V3H7V1H9Z')+
   path('#ff9b23','M9 1H14V2H12V4H10V6H9V7H14V8H12V10H10V12H8V14H6V15H4V14H5V11H6V9H2V8H4V6H6V4H8V2H9Z')+
   path('#ffdf37','M9 1H13V2H11V4H9V6H8V7H13V8H11V10H9V12H7V14H5V13H6V10H7V8H3V7H5V5H7V3H9Z')+
   path('#ffffc9','M9 1H12V2H10V3H9V4H7V3H9ZM5 5H7V6H5ZM8 7H12V8H8Z'),
 star:path('#a62f74','M7 0H9V2H10V4H11V5H16V8H15V9H14V10H13V13H14V16H11V15H9V14H7V15H5V16H2V13H3V10H2V9H1V8H0V5H5V4H6V2H7Z')+
   path('#ff6293','M7 1H9V3H10V5H11V6H15V8H13V9H12V12H13V15H11V14H9V13H7V14H5V15H3V12H4V9H3V8H1V6H5V5H6V3H7Z')+
   path('#ffb6b5','M7 1H9V4H10V6H14V7H12V8H11V10H12V12H10V11H9V10H7V11H6V12H4V10H5V8H4V7H2V6H6V4H7Z')+
   path('#fffbd4','M7 3H9V6H10V7H12V8H9V9H7V8H4V7H6V6H7Z'),
 portal:path('#194198','M5 0H11V1H13V2H14V3H15V5H16V11H15V13H14V14H13V15H11V16H5V15H3V14H2V13H1V11H0V5H1V3H2V2H3V1H5Z')+
   path('#150f46','M5 2H11V3H13V5H14V11H13V13H11V14H5V13H3V11H2V5H3V3H5Z')+
   path('#1bbcca','M5 0H11V1H13V2H14V3H11V2H5V3H3V5H2V9H1V11H0V5H1V3H2V2H3V1H5ZM16 5V11H15V13H14V14H13V15H11V16H5V15H3V14H2V13H5V14H11V13H13V11H14V7H15V5Z')+
   path('#91ffef','M5 0H9V1H6V2H4V3H3V5H2V7H1V4H2V2H3V1H5ZM11 16H7V15H10V14H12V13H13V11H14V9H15V12H14V14H13V15H11ZM6 4H10V5H7V6H6V7H5V9H4V6H5V5H6ZM12 7V10H11V11H10V12H6V11H9V10H10V9H11V7Z'),
 lava:path('#6e2640','M0 0H16V16H0Z')+path('#c23c32','M0 4H3V2H8V3H14V1H16V12H13V15H9V13H3V14H0Z')+
   path('#fb5a24','M0 5H5V3H8V5H13V4H16V10H13V12H10V11H7V13H5V11H2V12H0Z')+
   path('#ffb431','M0 7H4V6H6V5H8V6H7V7H5V8H0ZM9 8H12V7H14V6H16V8H14V9H9ZM3 10H7V11H3Z')+
   path('#fff399','M0 7H3V8H0ZM12 7H14V8H12ZM6 5H7V6H6Z')+
   path('#321831','M0 0H5V1H2V3H0ZM10 0H16V1H13V2H10ZM0 13H2V12H4V16H0ZM7 16V14H10V16ZM11 16V15H14V13H16V16Z')
}
export const names={bolt:'Молния',star:'Звезда',portal:'Портал',lava:'Лава'}
export const hints={
  bolt:'Заряжает фишку до трёх точек. Ещё один ход, и она взорвётся.',
  star:'Отправляет заряд во все восемь соседних клеток, даже по диагонали.',
  portal:'Дублирует заряд во втором портале один раз за ход.',
  lava:'Поглощает заряды. На лаве нельзя поставить фишку.'
}
export const symbol=kind=>'<svg class="rune '+kind+'" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">'+art[kind]+'</svg>'
export function arenaInfo(){
  return '<div class="explain">'+Object.keys(names).map(k=>'<div class="row rule">'+symbol(k)+'<p><b>'+names[k]+'.</b> '+hints[k]+'</p></div>').join('')+
    '<p>Забирай бонусы волной взрыва. Раз в два круга на свободной клетке может появиться новый бонус.</p></div>'
}
export function arenaSwitch(mode,editable=true){
  return '<div class="arenas">'+(editable?
    '<button data-arena="rift" aria-pressed="'+(mode==='rift')+'">'+symbol('bolt')+'Разлом</button>'+
    '<button data-arena="classic" aria-pressed="'+(mode==='classic')+'">Классика</button>':
    '<span>Арена · '+(mode==='rift'?'Разлом':'Классика')+'</span>')+
    '<button id="info" aria-label="Об аренах">?</button></div>'
}
export function legend(){
  return '<button class="legend" id="info">'+symbol('bolt')+symbol('star')+symbol('portal')+'<span>Разлом · Бонусы</span></button>'
}
