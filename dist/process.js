(() => {
  const comparison = document.querySelector('.design-study')
  const slider = document.getElementById('compare')
  const paint = () => {
    comparison.style.setProperty('--cut', slider.value + '%')
    slider.setAttribute('aria-valuetext', slider.value + '% sketch, ' + (100 - slider.value) + '% finished room')
  }
  slider.addEventListener('input',paint)
  // Keep the divider under the pointer, even if the drag starts off the handle.
  const setFromPointer = event => {
    const rect = slider.getBoundingClientRect()
    slider.value = Math.round(100 * (event.clientX - rect.left) / rect.width)
    paint()
  }
  slider.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    event.preventDefault()
    slider.focus({preventScroll:true})
    slider.setPointerCapture(event.pointerId)
    setFromPointer(event)
  })
  slider.addEventListener('pointermove', event => {
    if (event.isPrimary && slider.hasPointerCapture(event.pointerId)) setFromPointer(event)
  })
  paint()

  const container = document.querySelector('.steps')
  const menu = document.querySelector('.stage-menu')
  const visual = document.querySelector('.stage-visual')
  const links = Array.from(menu.querySelectorAll('a'))
  const steps = links.map(link => document.getElementById(link.hash.slice(1)))
  const wide = window.matchMedia('(min-width:901px) and (min-height:641px)')
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  let selected = -1
  let frame = 0
  function highlight(index) {
    if(index === selected) return
    selected = index
    steps.forEach((step,i) => {
      const on = i === selected
      step.classList.toggle('current',on)
      if(on) links[i].setAttribute('aria-current','step')
      else links[i].removeAttribute('aria-current')
      const photo = visual.children[i]
      if(photo) photo.classList.toggle('active',on)
    })
  }

  function track() {
    frame = 0
    const marker = menu.offsetHeight + Math.min(440, (window.innerHeight - menu.offsetHeight) * .36)
    let index = 0
    for(let i=1;i<steps.length;i++){
      if(steps[i].querySelector('.label').getBoundingClientRect().top<=marker) index=i
    }
    highlight(index)
  }
  function schedule() {
    if(!frame) frame = window.requestAnimationFrame(track)
  }
  function layout() {
    visual.replaceChildren()
    if(wide.matches) {
      for(const step of steps){
        const img=step.querySelector('img').cloneNode()
        img.alt=''
        visual.append(img)
      }
    }
    selected=-1
    track()
  }
  container.classList.add('enhanced')
  layout()
  wide.addEventListener('change', layout)
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  window.addEventListener('load',schedule)
  if(document.fonts) document.fonts.ready.then(schedule)
  if(!still.matches && window.IntersectionObserver){
    const reveal = new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting) continue
        entry.target.classList.add('reveal')
        reveal.unobserve(entry.target)
      }
    },{threshold:.08})
    for(const step of steps) reveal.observe(step)
  }
})()
