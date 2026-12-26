(() => {
  const header = document.querySelector('.home header')
  const mobile = matchMedia('(max-width:1040px)')
  const lightStart = document.querySelector('#journey')
  const lightEnd = document.querySelector('.home-finish')
  const tour = document.querySelector('.room-tour')
  const cover = tour.querySelector('.home-cover')
  const panels = [...tour.querySelectorAll('.room-panel')]
  const captions = tour.querySelectorAll('.cover-copy')
  const buttons = tour.querySelectorAll('.room-list button')
  const pinned = matchMedia('(min-height:580px) and (prefers-reduced-motion:no-preference)')
  let current = 0
  let pending = false

  function show(index) {
    if (index === current) return
    panels.forEach((panel, i) => {
      panel.classList.toggle('shown', i <= index)
      captions[i].hidden = i !== index
      buttons[i].setAttribute('aria-pressed', String(i === index))
    })
    current = index
  }

  // Use the actual sticky travel so mobile browser bars do not shift the stops.
  function travel() {
    return tour.offsetHeight - cover.offsetHeight
  }

  function sync() {
    pending = false
    const midpoint = header.offsetHeight / 2
    header.classList.toggle('over-light', mobile.matches &&
      lightStart.getBoundingClientRect().top <= midpoint &&
      lightEnd.getBoundingClientRect().top > midpoint)
    if (!pinned.matches) return
    const progress = -tour.getBoundingClientRect().top / Math.max(1, travel())
    show(Math.min(panels.length - 1, Math.max(0, Math.floor(progress * panels.length))))
  }

  function schedule() {
    if (pending) return
    pending = true
    requestAnimationFrame(sync)
  }

  buttons.forEach((button, i) => {
    button.addEventListener('click', () => {
      if (!pinned.matches || travel() <= 0) return show(i)
      const start = window.scrollY + tour.getBoundingClientRect().top
      const fraction = i === 0 ? 0 : (i + 0.3) / panels.length
      window.scrollTo({top: start + travel() * fraction, behavior: 'instant'})
      sync()
    })
  })
  tour.querySelector('.room-list').hidden = false
  tour.classList.add('ready')
  window.addEventListener('scroll', schedule, {passive:true})
  window.addEventListener('resize', schedule)
  window.addEventListener('pageshow', schedule)
  sync()
})()
