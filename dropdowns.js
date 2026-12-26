(() => {
  // The existing controls remain the form data source and the no-script fallback.
  let active
  function enhance(source, name, placeholder) {
    if (!source) return
    const native = source.tagName === 'SELECT'
    const multi = !!source.querySelector('input[type=checkbox]')
    const items = () => Array.from(native ? source.options : source.querySelectorAll('input'))
    const label = item => native ? item.text : item.nextElementSibling.textContent
    const selected = item => native ? item.selected : item.checked
    const id = 'choices-' + (source.id || source.name || items()[0].name)
    const root = document.createElement('div')
    root.className = 'picker'
    const field = document.createElement('button')
    field.type = 'button'
    field.className = 'pick-field'
    field.setAttribute('role','combobox')
    field.setAttribute('aria-expanded','false')
    field.setAttribute('aria-controls',id)
    field.setAttribute('aria-haspopup','listbox')
    field.append(document.createElement('span'))
    const menu = document.createElement('div')
    menu.className = 'pick-menu'
    menu.id = id
    menu.hidden = true
    menu.setAttribute('role','listbox')
    root.append(field,menu)
    menu.setAttribute('aria-label', name)
    if (multi) menu.setAttribute('aria-multiselectable','true')
    source.after(root)
    source.hidden = true
    let history = [], cursor = 0

    function refresh() {
      const chosen = items().filter(selected)
      history = history.filter(item=>chosen.includes(item))
      for (const item of chosen) if (!history.includes(item)) history.push(item)
      const value = history.map(label).join(', ') || placeholder
      field.firstElementChild.textContent = value
      field.setAttribute('aria-label',name + ': ' + value)
      if (!menu.hidden) {
        for (const [i,item] of items().entries()) {
          menu.children[i].setAttribute('aria-selected',selected(item))
        }
      }
    }

    function close() {
      menu.hidden = true
      field.setAttribute('aria-expanded','false')
      field.removeAttribute('aria-activedescendant')
      if (active === close) active = null
    }

    function highlight(index) {
      const rows = menu.children
      if (!rows.length) return
      cursor = (index + rows.length) % rows.length
      for (const row of rows) row.classList.toggle('highlight',row===rows[cursor])
      const row = rows[cursor]
      field.setAttribute('aria-activedescendant',row.id)
      if (row.offsetTop < menu.scrollTop) menu.scrollTop = row.offsetTop
      else if (row.offsetTop+row.offsetHeight > menu.scrollTop+menu.clientHeight)
        menu.scrollTop = row.offsetTop+row.offsetHeight-menu.clientHeight
    }

    function position() {
      const rect = field.getBoundingClientRect()
      const above = rect.top - 18, below = innerHeight - rect.bottom - 18
      const up = below < Math.min(320,menu.scrollHeight) && above > below
      menu.classList.toggle('above',up)
      menu.style.maxHeight = Math.max(60,Math.min(320,up ? above : below)) + 'px'
    }

    function open() {
      active?.()
      field.focus({preventScroll:true})
      prefix = ''
      active = close
      menu.replaceChildren()
      items().forEach((item,i)=>{
        const row = document.createElement('div')
        row.id = id + '-' + i
        row.setAttribute('role','option')
        row.textContent = label(item)
        row.onmousedown = e=>e.preventDefault()
        row.onclick = ()=>{choose(item); if(multi) highlight(i)}
        menu.append(row)
      })
      menu.hidden = false
      field.setAttribute('aria-expanded','true')
      refresh()
      position()
      highlight(Math.max(0,items().findIndex(selected)))
    }

    function choose(item,clear=false) {
      if (!multi) close()
      if (native) {
        source.selectedIndex = clear || item.selected ? 0 : item.index
        source.dispatchEvent(new Event('change',{bubbles:true}))
      } else {
        item.checked = !clear && !item.checked
        item.dispatchEvent(new Event('change',{bubbles:true}))
      }
      refresh()
    }

    field.onclick = ()=>menu.hidden ? open() : close()
    let prefix = '', lastKey = 0
    field.onkeydown = e=>{
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const key = e.key
      if (key==='Tab') { close(); return }
      if (key==='Escape' && menu.hidden) return
      if (key==='Escape') close()
      else if (key==='Backspace' || key==='Delete') {
        if (history.length) choose(history.at(-1),true)
      } else if (key==='Enter' || key===' ') {
        if (menu.hidden) open()
        else choose(items()[cursor])
      } else if (key==='ArrowUp' || key==='ArrowDown') {
        if (menu.hidden) open()
        else highlight(cursor+(key==='ArrowDown'?1:-1))
      } else if (key==='Home' || key==='End') {
        if (menu.hidden) open()
        highlight(key==='Home'?0:items().length-1)
      } else if (key.length===1) {
        if (menu.hidden) open()
        prefix = (Date.now()-lastKey<650 ? prefix : '') + key.toLowerCase()
        lastKey = Date.now()
        const index = items().findIndex(item=>label(item).toLowerCase().startsWith(prefix))
        if (index>=0) highlight(index)
      } else return
      e.preventDefault()
      e.stopPropagation()
    }
    document.addEventListener('pointerdown',e=>{if(!root.contains(e.target)) close()})
    document.addEventListener('focusin',e=>{if(!root.contains(e.target)) close()})
    window.addEventListener('resize',()=>{if(!menu.hidden) position()})
    source.addEventListener('change',refresh)
    source.closest('form')?.addEventListener('choicesync',refresh)
    source.closest('dialog')?.addEventListener('close',close)
    if (native) new MutationObserver(()=>{close();refresh()}).observe(source,{childList:true})
    refresh()
  }

  enhance(document.querySelector('#rooms'),'Filter by room','All photos')
  enhance(document.querySelector('.space-list'),'Your space','Select space')
  enhance(document.querySelector('.scope-list'),'Services needed','Select services')
})()
