(() => {
  const nav = document.querySelector('.service-choice')
  const links = Array.from(nav.querySelectorAll('a'))
  const panels = links.map(link => document.getElementById(link.hash.slice(1)))
  const section = document.getElementById('scope')
  const prefersStill = matchMedia('(prefers-reduced-motion: reduce)')
  const behavior = () => prefersStill.matches ? 'instant' : 'smooth'
  const keys = panels.map(panel => panel.id)

  // Keep the individual services linkable even when JavaScript is unavailable.
  nav.setAttribute('role', 'tablist')
  links.forEach((link,index) => {
    link.setAttribute('role','tab')
    link.setAttribute('aria-controls',keys[index])
    panels[index].setAttribute('role','tabpanel')
    panels[index].setAttribute('aria-labelledby',link.id)
    panels[index].tabIndex = 0
  })

  function showService(index) {
    links.forEach((link,i) => {
      link.setAttribute('aria-selected', String(i===index))
      link.tabIndex = i===index ? 0 : -1
      panels[i].hidden = i!==index
    })
  }
  function select(index, scroll) {
    showService(index)
    const hash = links[index].hash
    if (location.hash!==hash) history.replaceState(null,'',hash)
    links[index].focus({preventScroll:true})
    if (scroll) section.scrollIntoView({block:'start',behavior:behavior()})
  }

  function readHash() {
    const index = keys.indexOf(location.hash.slice(1))
    if(index<0) return
    showService(index)
    section.scrollIntoView({block:'start',behavior:'instant'})
  }
  showService(0)
  if (keys.includes(location.hash.slice(1))) {
    readHash()
    window.addEventListener('load',readHash,{once:true})
  }
  window.addEventListener('hashchange',readHash)

  for (const link of document.querySelectorAll('.point,.service-choice a')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button!==0) return
      event.preventDefault()
      select(keys.indexOf(link.hash.slice(1)),true)
    })
  }
  nav.addEventListener('keydown', event => {
    const index=links.indexOf(event.target)
    if(index<0) return
    const step = matchMedia('(max-width:800px)').matches ? 2 : 1
    const targets={ArrowLeft:index-1,ArrowRight:index+1,ArrowUp:index-step,ArrowDown:index+step,Home:0,End:links.length-1,' ':index}
    if(!Object.hasOwn(targets,event.key)) return
    event.preventDefault()
    select((targets[event.key]+links.length)%links.length,false)
    links.find(link=>link.tabIndex===0).scrollIntoView({block:'nearest',behavior:'instant'})
  })

  const scene = document.querySelector('.room-map')
  const roomImage = scene.querySelector('img')
  const chooser = scene.querySelector('.scene-switch')
  const spaces = Array.from(chooser.querySelectorAll('button'))
  const property = Array.from(document.querySelectorAll('#scope-form [name="property"]'))
  const previews = []
  const viewer = document.getElementById('photo-view')
  const viewerPhoto = viewer.querySelector('img')
  let movePhoto
  let changeId = 0

  function chooseSpace(index){
    const option = spaces[index]
    property[index].checked = true
    update()
    spaces.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
    previews.forEach(goTo=>goTo(index))
    scene.dataset.space=option.dataset.image
    const request = ++changeId
    roomImage.alt=option.dataset.alt
    roomImage.src = option.dataset.image === 'home'
      ? 'assets/inspiration/home.jpg'
      : 'assets/web/'+option.dataset.image+'.webp'
    if(!prefersStill.matches && roomImage.decode && roomImage.animate){
      roomImage.decode().then(()=>{
        if(request===changeId) roomImage.animate([{opacity:.5,transform:'scale(1.035)'},{opacity:1,transform:'scale(1)'}],{duration:440,easing:'ease-out'})
      }).catch(()=>{})
    }
  }
  spaces.forEach((button,index)=>{
    button.onclick=()=>chooseSpace(index)
    property[index].onchange=()=>property[index].checked ? chooseSpace(index) : update()
  })

  function swipe(viewport,step){
    let start=null
    viewport.addEventListener('touchstart',event=>{
      start=event.touches.length===1 ? event.touches[0] : null
    },{passive:true})
    viewport.addEventListener('touchcancel',()=>{start=null})
    viewport.addEventListener('touchend',event=>{
      if(!start) return
      const dx=event.changedTouches[0].clientX-start.clientX
      const dy=event.changedTouches[0].clientY-start.clientY
      start=null
      if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5) step(dx<0?1:-1)
    },{passive:true})
  }
  viewer.querySelector('.prev').onclick=()=>movePhoto(-1)
  viewer.querySelector('.next').onclick=()=>movePhoto(1)
  viewer.querySelector('.close').onclick=()=>viewer.close()
  viewer.onkeydown=event=>{
    if(event.key==='ArrowLeft')movePhoto(-1)
    if(event.key==='ArrowRight')movePhoto(1)
  }
  swipe(viewer.querySelector('.full-photo'),delta=>movePhoto(delta))
  for(const gallery of document.querySelectorAll('.scope-gallery')){
    const slides=Array.from(gallery.querySelectorAll('.service-photo'))
    const tools=gallery.querySelector('.gallery-tools')
    const viewport=gallery.querySelector('.service-slides')
    let at=0
    function showPhoto(index){
      at=index
      slides.forEach((el,i)=>el.hidden=i!==at)
      tools.querySelector('span').textContent=(at+1)+' / '+slides.length
      if(viewer.open && movePhoto===step){
        const source=slides[at].querySelector('img')
        viewerPhoto.src=source.src
        viewerPhoto.alt=source.alt
        viewer.querySelector('p').textContent=source.alt+' · '+slides[at].querySelector('small').textContent+' · '+(at+1)+' / '+slides.length
      }
    }
    function step(delta){showPhoto((at+delta+slides.length)%slides.length)}
    previews.push(showPhoto)
    tools.hidden=false
    tools.querySelector('.previous-shot').onclick=()=>step(-1)
    tools.querySelector('.next-shot').onclick=()=>step(1)
    swipe(viewport,step)
    const expand=gallery.querySelector('.expand-example')
    if(viewer.showModal){
      expand.hidden=false
      expand.onclick=()=>{
        movePhoto=step
        viewer.showModal()
        showPhoto(at)
      }
    }
  }
  chooser.hidden=false

  const form=document.getElementById('scope-form')
  const boxes=Array.from(form.querySelectorAll('[name="work"]'))
  const submit=form.querySelector('button')
  const status=document.getElementById('brief-status')
  const selected=()=>boxes.filter(box=>box.checked).map(box=>box.nextElementSibling.textContent)
  let customised=false
  function update(){
    const names=selected()
    form.dispatchEvent(new Event('choicesync'))
    submit.disabled=!names.length
    status.textContent=names.length===0?'Select at least one service.':
      names.length===boxes.length?'All services selected for a turnkey project.':names.join(' · ')
  }
  for(const box of boxes)box.onchange=()=>{customised=true;update()}
  for(const panel of panels){
    panel.querySelector('.include-service').addEventListener('click',()=>{
      if(!customised) boxes.forEach(box=>box.checked=false)
      boxes.find(box=>box.value===panel.id).checked=true
      customised=true
      update()
    })
  }
  form.onsubmit=event=>{
    event.preventDefault()
    if(!selected().length) return
    const space=form.querySelector('[name="property"]:checked')?.value || 'Not specified'
    const message=['Hello Malik Interior, I would like to discuss an interior project.','Space: '+space,'Services: '+selected().join(', '),'Could we arrange a call to discuss the site?'].join('\n')
    location.href='https://wa.me/918692935290?text='+encodeURIComponent(message)
  }
  form.hidden=false
  update()
})()
