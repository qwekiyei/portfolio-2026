const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const nav=$('nav'),menu=$('#menu'),lang=$('#lang'),dialog=$('#gallery-viewer')
nav.addEventListener('click',e=>{if(e.target===menu||e.target.closest('a'))menu.setAttribute('aria-expanded',nav.classList.toggle('open',e.target===menu&&!nav.classList.contains('open')))})
let en=false
lang.onclick=()=>{en=!en;document.documentElement.lang=en?'en':'ru';lang.textContent=en?'RU':'EN'
all('[data-en]').forEach(x=>{x.dataset.ru??=x.innerHTML;x.innerHTML=en?x.dataset.en.replaceAll('|','<br>'):x.dataset.ru});updateReelCounts();$('h1').setAttribute('aria-label',en?'Daniil, video editor and visual designer':'Даниил, видеомонтажёр и визуальный дизайнер')}
if(motion&&'IntersectionObserver' in window){
document.documentElement.classList.add('motion-ready')
const develop=new IntersectionObserver((items,io)=>items.forEach(i=>{
 if(!i.isIntersecting)return
 i.target.classList.add(i.target.matches('.window')?'booth-developed':'is-developed')
 io.unobserve(i.target)
}),{threshold:.14})
all('.portrait,.window,#work h2').forEach(x=>develop.observe(x))
const observer=new IntersectionObserver(items=>items.forEach(i=>{if(i.isIntersecting)i.target.classList.add('show')}))
all('article,.window,.gallery,.client,.caption,.decks button,.personal h3,.present h3,footer h2').forEach(x=>{x.classList.add('reveal');observer.observe(x)})
let x=0,y=0
function shift(){if(scrollY>innerHeight*1.3)return
$('.photo').style.transform='translate('+(-x*16)+'px,'+(-y*14)+'px)'
$('h1').style.transform='translate('+x*14+'px,'+(y*10+scrollY*.27)+'px) rotate('+x*1.8+'deg)'}
$('header').onpointermove=e=>{if(e.pointerType==='mouse'){x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5;shift()}}
$('header').onpointerleave=()=>{x=y=0;shift()}
addEventListener('scroll',shift,{passive:true})}
const booth=$('.window'),shutter=$('.booth-shutter')
shutter.onclick=()=>{
 booth.classList.remove('booth-capture')
 if(!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 requestAnimationFrame(()=>requestAnimationFrame(()=>booth.classList.add('booth-capture')))
}
booth.addEventListener('animationend',e=>{if(e.animationName==='booth-contact')booth.classList.remove('booth-capture')})
let current=0,startX,pages=[]
function show(i){
 const dir=i<current?-1:1
 current=(i+pages.length)%pages.length
 const img=dialog.querySelector('img'),page=pages[current]
 img.src=page.src
 img.alt=page.alt
 dialog.querySelector('span').textContent=(current+1)+' / '+pages.length
 if(motion)img.animate([{transform:'perspective(1000px) translateX('+dir*6+'%) rotateY('+dir*15+'deg)',opacity:.25},{transform:'none',opacity:1}],{duration:420,easing:'ease-out'})
 new Image().src=pages[(current+1)%pages.length].src
}
function openPages(list,i,label,deck=false,preview=false){
 pages=list;dialog.classList.toggle('deck',deck);dialog.setAttribute('aria-label',label)
 $('#full-deck').hidden=!preview
 show(i);if(!dialog.open)dialog.showModal()
}
all('.gallery').forEach(g=>g.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>openPages([...g.querySelectorAll('img')],i,g.parentElement.querySelector('h3').textContent)))
const slidePages=(key,nums,name)=>nums.map(i=>({src:key+i+'.webp',alt:name+' · '+i}))
const hilton=preview=>openPages(slidePages('hilton',preview?[1,2,6,9,12]:Array.from({length:15},(_,i)=>i+1),'Hilton'),0,'Hilton',true,preview)
$('#hilton-preview').onclick=$('#hilton-preview-text').onclick=()=>hilton(true)
$('#full-deck').onclick=()=>{hilton(false);$('#next').focus()}
all('.decks button').forEach(b=>b.onclick=()=>{
 const name=b.querySelector('span').textContent
 openPages(Array.from({length:+b.dataset.count},(_,i)=>({src:b.dataset.key+(i+1)+'.webp',alt:name+' '+(i+1)})),0,name,true)
})
dialog.ontouchstart=e=>{startX=e.touches[0].clientX}
dialog.ontouchend=e=>{let dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>50)show(current-Math.sign(dx))}
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}})
$('#prev').onclick=()=>show(current-1);$('#next').onclick=()=>show(current+1)
dialog.onkeydown=e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)}

const player=$('#player'),frame=player.querySelector('iframe'),poster=player.querySelector('.player-poster')
let opening=0,opener
function updateReelCounts(){
 all('[data-views-ru]').forEach(x=>{x.textContent=en?x.dataset.viewsEn+' views':x.dataset.viewsRu+' просм.';x.title=en?'Views reported by the portfolio owner':'Просмотры по данным автора портфолио'})
}
function reelCover(cover,cls){
 const img=new Image()
 img.src=cover
 img.alt=''
 img.className=cls
 img.loading='lazy'
 img.decoding='async'
 return img
}
all('.reels a, [data-reel]').forEach(a=>{
 const url=new URL(a.href)
 const key=url.pathname.split('/')[2]
 const data=reelData[key]||{}
 const caption=(a.getAttribute('aria-label')||'Reels').replace(/ · Instagram$/,'')
 if(a.matches('.reels a')){
  const star=a.querySelector('.instagram-star')
  const title=star ? a.textContent.replace(/\*$/,'').trimEnd() : a.textContent
  const label=document.createElement('span')
  label.textContent=title
  if(data.views_ru){
   const count=document.createElement('small')
   count.dataset.viewsRu=data.views_ru;count.dataset.viewsEn=data.views_en
   label.append(count)
  }
  const number=document.createElement('strong')
  number.textContent=title.slice(-2)
  const play=document.createElement('b')
  number.setAttribute('aria-hidden','true')
  play.setAttribute('aria-hidden','true')
  a.replaceChildren(number,play,label)
  if(star)a.append(star)
  if(data.cover)a.prepend(reelCover(data.cover,'reel-art'))
 }
 a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!player.showModal)return
  e.preventDefault()
  opener=a
  const turn=++opening
  player.querySelector('a').href=a.href
  $('#player-title').textContent=caption
  poster.hidden=!data.cover
  if(data.cover)poster.src=data.cover
  else poster.removeAttribute('src')
  player.showModal()
  frame.onload=()=>{
   if(opening!==turn||!player.open||poster.hidden)return
   if(motion&&poster.animate){
    const anim=poster.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.055)'}],{duration:380,easing:'ease-out'})
    anim.finished.then(()=>{if(opening===turn)poster.hidden=true}).catch(()=>{})
   }else poster.hidden=true
  }
  frame.src=a.href+'embed/'
 })
})
player.onclose=()=>{
 opening++;frame.onload=null;frame.removeAttribute('src');poster.hidden=true;poster.removeAttribute('src')
 opener?.focus({preventScroll:true})
}
updateReelCounts()

const nativeEdits=[...all('.edit-frame video')]
nativeEdits.forEach(video=>video.addEventListener('play',()=>{
 nativeEdits.forEach(other=>{if(other!==video&&!other.paused)other.pause()})
}))
