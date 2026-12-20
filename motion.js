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

const mobileLayout=matchMedia('screen and (max-width:1000px)')
const panels=document.querySelector('#workspace .grid')
let endSlide,gesture
function switchPanel(on){
 endSlide?.()
 const moving=mobileLayout.matches && motionAllowed.matches &&
  on!==document.body.classList.contains('preview') && panels.offsetWidth>0 && panels.animate
 const editor=$('editor'),paper=panels.querySelector('aside')
 const [outgoing,incoming]=on?[editor,paper]:[paper,editor]
 if(moving){
  const rect=outgoing.getBoundingClientRect()
  panels.style.setProperty('--top',rect.top+'px')
  panels.style.setProperty('--left',rect.left+'px')
  panels.style.setProperty('--width',rect.width+'px')
  panels.classList.add('sliding','switched')
  outgoing.classList.add('departing')
  outgoing.inert=true
 }
 document.body.classList.toggle('preview',on)
 $('switcher').textContent=on?'← Editar':'Ver orçamento →'
 scrollTo(0,0)
 if(!moving){panels.classList.remove('switched');return}
 const distance=on?'100vw':'-100vw'
 const timing={duration:340,easing:'cubic-bezier(.22,.76,.25,1)',fill:'both'}
 const enter=incoming.animate([{transform:'translateX('+distance+')'},{transform:'translateX(0)'}],timing)
 const leave=outgoing.animate([{transform:'translateX(0)'},{transform:'translateX(calc(-1 * '+distance+'))'}],timing)
 endSlide=()=>{
  enter.onfinish=null
  outgoing.classList.remove('departing')
  outgoing.inert=false
  panels.classList.remove('sliding')
  enter.cancel()
  leave.cancel()
  endSlide=null
 }
 enter.onfinish=endSlide
}
mobileLayout.addEventListener('change',()=>endSlide?.())
panels.addEventListener('touchstart',e=>{
 const t=e.touches[0]
 gesture=null
 if(!mobileLayout.matches||e.touches.length!==1||endSlide||
    t.clientX<28||t.clientX>innerWidth-28||
    e.target.closest('input,button,select,textarea,a'))return
 gesture={x:t.clientX,y:t.clientY,time:e.timeStamp}
},{passive:true})
panels.addEventListener('touchcancel',()=>gesture=null)
panels.addEventListener('touchend',e=>{
 const start=gesture
 gesture=null
 if(!start||e.timeStamp-start.time>750||e.touches.length)return
 const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y
 if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.7)return
 if((dx>0)===document.body.classList.contains('preview'))switchPanel(dx<0)
},{passive:true})

