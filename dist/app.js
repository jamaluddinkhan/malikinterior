const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const menu=$('.menu')
const toggle=open=>menu.setAttribute('aria-expanded',open)
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
$('main').addEventListener('click',()=>toggle(false))
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('reveal');observer.unobserve(e.target)}
}))
all('.frame,.timeline article,.duo article,#studio .split>div:first-child').forEach(el=>observer.observe(el))
function carousel(el,move){
 el.querySelector('.prev').onclick=()=>move(-1)
 el.querySelector('.next').onclick=()=>move(1)
 let x,y
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
 el.addEventListener('touchend',e=>{
 const t=e.changedTouches[0],dx=t.clientX-x
 if(Math.abs(dx)>60&&Math.abs(t.clientY-y)<50)move(dx>0?-1:1)
 })
}
if($('.hero')){
 let i=0
 const rooms=[[0,'Sunlit lounge with leather seating'],[1,'Dining area with a floating staircase'],[6,'Bedroom with natural textures']]
 carousel($('.hero'),delta=>{
 i=(i+delta+rooms.length)%rooms.length
 const img=$('.scene')
 img.src='assets/room'+rooms[i][0]+'.jpg'
 img.alt=rooms[i][1]
 if(motion)img.animate([{opacity:.45,transform:'scale(1.04)'},{opacity:1,transform:'scale(1)'}],700)
 $('.counter b').textContent='0'+(i+1)
 $('.counter i').style.width=(i+1)*100/3+'%'
 })
 $('#mood').onclick=e=>{
 const night=$('.ideas').classList.toggle('night')
 e.target.textContent=night?'Return to daylight':'Try evening light'
 e.target.setAttribute('aria-pressed',night)
 }
 if(motion)document.addEventListener('scroll',()=>{
 if(scrollY<innerHeight) $('.scene').style.translate='0 '+scrollY*.15+'px'
 },{passive:true})
}
all('details').forEach(d=>{
 const show=()=>{const img=$('.frame img');img.src='assets/room'+d.dataset.photo+'.jpg';if(motion)img.animate([{opacity:.6},{opacity:1}],400)}
 d.ontoggle=()=>{if(d.open)show()}
 d.onmouseenter=show
 d.onmouseleave=()=>{const active=$('details[open]');if(active)$('.frame img').src='assets/room'+active.dataset.photo+'.jpg'}
})
if($('.plan')){
 const progress=()=>$('.plan').style.setProperty('--progress',Math.min(1,.28+scrollY/Math.max(1,document.body.scrollHeight-innerHeight)*1.15))
 progress();document.addEventListener('scroll',progress,{passive:true})
}
if($('form'))$('form').onsubmit=e=>{
 e.preventDefault()
 const data=new FormData(e.target)
 const msg='Hello Malik Interior, I’m '+data.get('client')+'. I would like to discuss a project.\nLocation: '+data.get('location')+'\nSpace: '+data.get('space')+'\n'+data.get('brief')
 location.href='https://wa.me/918692935290?text='+encodeURIComponent(msg)
}
const projects=[
 ['Gulistan','Dahisar','3 BHK',{'Living room':[10,7,12,14],Kitchen:[18,19],Bedroom:[13,20,21,8,9,28],Furniture:[6,11,15,24,29],Details:[16,17,22,23,25,26,27]}],
 ['Neelkanth Palms','Thane','3 BHK',{'Living room':[38],Bedroom:[34,32],Kitchen:[33,37],Bathroom:[35],Study:[36],Entrance:[31]}],
 ['Garnet','Mulund','Residential',{Bedroom:[1,2,3],Bathroom:[4]}],
 ['Vivache Café','Kharghar','Commercial',{Counter:[44,42],Seating:[41],Kitchen:[43]}]
]
if($('.cards')){
 const dialog=$('dialog')
 let photos=[],index=0
 function filters(container,labels,run){
 container.replaceChildren()
 labels.forEach((s,i)=>{
 const b=document.createElement('button');b.textContent=s
 b.setAttribute('aria-pressed',i===0)
 b.onclick=()=>{for(const item of container.children)item.setAttribute('aria-pressed',item===b);run(s)}
 container.append(b)
 })
 run(labels[0])
 }
 function display(delta){
 index=(index+delta+photos.length)%photos.length
 const [room,id]=photos[index]
 $('.viewer img').src='assets/'+id+'.jpg'
 $('.viewer img').alt=$('dialog h2').textContent+' — '+room
 $('dialog p').textContent=room+'   ·   '+(index+1)+' / '+photos.length
 }
 function gallery(name,rooms){
 $('dialog h2').textContent=name
 filters($('#rooms'),['All',...Object.keys(rooms)],s=>{
 photos=Object.entries(rooms).filter(([r])=>s==='All'||r===s).flatMap(([r,ids])=>ids.map(id=>[r,id]))
 index=0;display(0)
 })
 dialog.showModal()
 }
 $('.close').onclick=()=>dialog.close()
 carousel($('.viewer'),display)
 dialog.onkeydown=e=>{if(e.key==='ArrowRight')display(1);if(e.key==='ArrowLeft')display(-1)}
 filters($('#categories'),['All','Residential','Commercial'],s=>{
 $('.cards').replaceChildren()
 for(const [title,area,type,rooms] of projects){
 if(s!=='All'&&s!==(type==='Commercial'?'Commercial':'Residential'))continue
 const item=document.createElement('button')
 item.innerHTML='<div class="frameCard"><img alt="" src="assets/'+Object.values(rooms)[0][0]+'.jpg"></div><h2>'+title+'</h2><div class="project-info"><span>'+area+' &nbsp; · &nbsp; '+type+'</span><strong>View gallery</strong></div>'
 item.onclick=()=>gallery(title,rooms)
 $('.cards').append(item)
 }
 })
}
if(motion&&matchMedia('(pointer:fine)').matches){
 all('.btn,.touch').forEach(b=>{
 b.onpointermove=e=>{const box=b.getBoundingClientRect();b.style.translate=((e.clientX-box.left-box.width/2)*.06)+'px '+((e.clientY-box.top-box.height/2)*.12)+'px'}
 b.onpointerleave=()=>b.style.translate=''
 })
}
