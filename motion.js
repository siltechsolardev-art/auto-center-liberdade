const motionAllowed=matchMedia('screen and (prefers-reduced-motion:no-preference)')
function animateUI(el,frames,delay=0,duration=280){
 if(!motionAllowed.matches||!el?.animate)return
 el.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'})
}
function arrive(el,delay=0){
 animateUI(el,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],delay)
}
function highlight(el){
 animateUI(el,[{color:'#ad285f',transform:'translateY(3px)'},{transform:'translateY(0)'}])
}
function removeItem(i){
 const items=$('items')
 const before=Array.from(items.children,x=>x.offsetTop)
 q.items.splice(i,1)
 rows()
 update()
 for(let j=i;j<items.children.length;j++){
  const row=items.children[j]
  animateUI(row,[{transform:'translateY('+(before[j+1]-row.offsetTop)+'px)'},{transform:'none'}])
 }
 animateUI(items.nextElementSibling,[{opacity:.55},{opacity:1}])
}
function previewChange(previous){
 if(previous===total||!previous)return
 const bar=$('paper').querySelector('.total')
 animateUI(bar,[{backgroundColor:'#23557c'},{backgroundColor:'#102b4d'}],0,420)
 animateUI(bar.querySelector('strong'),[{transform:'translateY(3px)',color:'#ffbad5'},{transform:'translateY(0)',color:'#fff'}])
 highlight($('amount'))
}
function historyChange(previous){
 for(const [id,old] of Object.entries(previous)){
  const el=$(id)
  if(old&&old!==el.textContent)highlight(el)
 }
 if(document.activeElement!==$('search')){
  const rows=$('results').children
  for(let i=0;i<Math.min(10,rows.length);i++)arrive(rows[i],i*25)
 }
}
