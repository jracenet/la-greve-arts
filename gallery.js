const $ = s=>document.querySelector(s)
const viewer=$('dialog'), stage=$('#stage'), full=$('#stage img'), hero=$('#hero')
const highlights=art.filter(a=>!['tour','loutre','stephane'].includes(a[0]))
let featured=0, selection=art, current=0, timer
const count=(n,total)=>[n+1,total].map(x=>String(x).padStart(2,'0')).join(' / ')
function picture(el,item,mini=false){
 el.src='images/'+item[0]+(mini?'-mini':'')+'.webp'
 el.alt=item[4]
}
function controls(el,move){
 el.querySelector('.prev').onclick=()=>move(-1)
 el.querySelector('.next').onclick=()=>move(1)
}
function feature(step){
 featured=(featured+step+highlights.length)%highlights.length
 const item=highlights[featured]
 picture($('#feature img'),item)
 $('.caption .label').textContent=[item[2],item[3]].filter(Boolean).join('   ·   ')
 $('.caption h2').textContent=item[1]
 $('#hero .controls span').textContent=count(featured,highlights.length)
}
controls(hero,feature)
feature(0)
const buttons=$('.controls').cloneNode(true)
$('footer').append(buttons)
function display(step){
 current=(current+step+selection.length)%selection.length
 const item=selection[current]
 full.classList.remove('zoom')
 picture(full,item)
 $('footer h2').textContent=item[1]
 $('footer div span').textContent=item.slice(2,4).filter(Boolean).join(' · ')
 buttons.querySelector('span').textContent=count(current,selection.length)
}
function play(on){
 clearInterval(timer)
 timer=on?setInterval(()=>display(1),6000):null
 $('#auto').innerHTML='<svg><use href="#'+(on?'pause':'play')+'"/></svg>'
 $('#auto').ariaLabel=on?'Pause':'Démarrer le diaporama'
}
function openArt(item,list,auto=false){
 selection=list
 current=list.indexOf(item)
 display(0)
 viewer.showModal()
 play(auto)
}
function move(step){play(false);display(step)}
controls(buttons,move)
$('#auto').onclick=()=>play(!timer)
$('#quit').onclick=()=>viewer.close()
viewer.onclose=()=>play(false)
full.onclick=()=>{play(false);full.classList.toggle('zoom')}
$('#feature').onclick=()=>openArt(highlights[featured],art)
document.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  const step=e.key==='ArrowRight'?1:-1
  if(viewer.open) move(step)
  else feature(step)
 }
})
function swipe(el,change){
 let start
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null})
 el.addEventListener('touchend',e=>{
  if(!start||full.classList.contains('zoom')&&viewer.open)return
  const dx=e.changedTouches[0].clientX-start.clientX
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))change(dx<0?1:-1)
 })
}
swipe(stage,move)
swipe(hero,feature)
for(const name of ['Tout',...new Set(art.map(a=>a[2]))]){
 const tab=document.createElement('button')
 tab.textContent=name
 $('nav').append(tab)
 tab.onclick=()=>{
  for(const t of $('nav').children)t.setAttribute('aria-pressed',String(t===tab))
  const list=art.filter(a=>name==='Tout'||a[2]===name)
  $('sup').textContent=list.length
  $('#show').onclick=()=>openArt(list[0],list,true)
  $('#grid').replaceChildren(...list.map(item=>{
   const card=document.createElement('button')
   card.innerHTML='<figure><img loading="lazy" alt=""></figure><h3><small></small></h3>'
   const img=card.querySelector('img')
   picture(img,item,true)
   if(item[2]==='Personnages')img.style.objectFit='contain'
   card.querySelector('small').textContent=item[3]
   card.querySelector('h3').append(item[1])
   card.onclick=()=>openArt(item,list)
   return card
  }))
 }
}
$('nav button').click()
