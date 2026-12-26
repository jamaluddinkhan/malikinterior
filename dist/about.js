(() => {
  const story = document.querySelector('.studio-story')
  const line = story.querySelector('.drawing-line')
  const controls = [...story.querySelectorAll('.expert-item button')]
  const grid = story.querySelector('.expert-grid')
  const view = grid.querySelector('.expert-view')
  const image = view.querySelector('img')
  const narrow = matchMedia('(max-width: 760px)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let selected = controls[0]

  function preview(button) {
    if (image.getAttribute('src') === button.dataset.src) return
    image.alt = button.dataset.alt
    image.src = button.dataset.src
    if (!reduced.matches && image.animate) {
      image.animate([{opacity: .35, transform: 'scale(1.025)'}, {opacity: 1, transform: 'scale(1)'}], 350)
    }
  }

  function placeImage() {
    const container = narrow.matches ? selected.closest('.expert-item') : grid
    if (view.parentNode !== container) container.append(view)
    preview(selected)
  }

  function select(button) {
    selected = button
    for (const item of controls) {
      item.setAttribute('aria-expanded', String(item === selected))
      document.getElementById(item.getAttribute('aria-controls')).hidden = item !== selected
    }
    placeImage()
    if (narrow.matches && button.getBoundingClientRect().top < 0) {
      button.scrollIntoView({block: 'start'})
    }
    scheduleDrawing()
  }

  for (const button of controls) {
    button.addEventListener('click', () => select(button))
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !narrow.matches) preview(button)
    })
    button.addEventListener('pointerleave', () => preview(selected))
  }
  narrow.addEventListener('change', placeImage)
  placeImage()

  // Let the vertical stroke follow the viewport and finish the roof near the last section.
  let frame = 0
  const clamp = value => Math.max(0, Math.min(1, value))
  function draw() {
    frame = 0
    if (reduced.matches) return
    const bounds = line.getBoundingClientRect()
    const end = window.innerHeight * .88
    const length = Math.max(0, end - bounds.top)
    line.style.setProperty('--ink-height', clamp(length / Math.max(1, bounds.height)))
    line.style.setProperty('--remaining', 1 - clamp((length - bounds.height) / Math.min(200, innerHeight * .34)))
  }
  function scheduleDrawing() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(draw)
  }
  window.addEventListener('scroll', scheduleDrawing, {passive:true})
  window.addEventListener('resize', scheduleDrawing)
  window.addEventListener('load', scheduleDrawing)
  reduced.addEventListener('change', scheduleDrawing)
  if (window.ResizeObserver) new ResizeObserver(scheduleDrawing).observe(story)
  scheduleDrawing()

  if (!reduced.matches && window.IntersectionObserver) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('reveal')
        reveal.unobserve(entry.target)
      }
    }, {threshold: .08})
    story.querySelectorAll('.studio-pair,.studio-copy,.purpose article>div,.value-grid article,.checks article,.studio-end .studio-block').forEach(el => reveal.observe(el))
  }
})()
