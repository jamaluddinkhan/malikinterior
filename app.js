(() => {
  const menu = document.querySelector('.menu')
  const isOpen = () => menu.getAttribute('aria-expanded') === 'true'
  const setOpen = open => menu.setAttribute('aria-expanded', String(open))

  menu.addEventListener('click', () => setOpen(!isOpen()))
  document.addEventListener('click', event => {
    if (isOpen() && !menu.contains(event.target)) setOpen(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false)
      menu.focus()
    }
  })
})()
