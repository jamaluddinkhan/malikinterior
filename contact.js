(() => {
  const planner = document.querySelector('#planner')
  const form = planner.querySelector('form')
  const stages = [...form.querySelectorAll('.stage')]
  const field = name => form.elements.namedItem(name)
  const work = [...field('work')]
  const next = form.querySelector('#next-step')
  const back = form.querySelector('#back-step')
  const error = form.querySelector('#planner-error')
  const summary = planner.querySelector('details')
  const mobile = matchMedia('(max-width:800px)')
  const siteOptions = {
    Residential: ['New bare-shell home','Builder-finished home','Existing home to renovate'],
    Commercial: ['Bare-shell office','Partly fitted workspace','Existing office to renovate'],
    'Cafe or restaurant': ['Empty premises','Partly fitted kitchen and dining area','Existing outlet to renovate'],
    Retail: ['Empty shop','Partly fitted showroom','Existing store to renovate'],
    Other: ['Bare shell','Partly fitted space','Existing space to renovate']
  }
  let step = 0
  let lastKind = ''
  const val = key => field(key)?.value?.trim() || ''
  const scope = () => work.filter(box=>box.checked).map(box=>box.value)

  function configure() {
    const kind = val('kind')
    if (!kind || kind === lastKind) return
    lastKind = kind
    const group = form.querySelector('.config-group')
    group.replaceChildren()
    for (const text of [...siteOptions[kind],'Work already in progress','Not sure yet']) {
      const label = document.createElement('label')
      const input = document.createElement('input')
      input.type = 'radio'
      input.name = 'condition'
      input.value = text
      const span = document.createElement('span')
      span.textContent = text
      label.append(input,span)
      group.append(label)
    }
    planner.querySelector('#plan-image').src = form.querySelector('[name=kind]:checked + img')?.getAttribute('src') || 'assets/inspiration/samples.jpg'
  }

  function rows() {
    return [
      ['Space',val('kind')],['Site condition',val('condition')],['Location',val('place')],
      ['Services',scope().join(', ')],
      ['Notes',val('brief')],['Name',val('client')],['Mobile',val('phone')],['Email',val('email')]
    ]
  }

  function refresh() {
    const list = planner.querySelector('#summary-lines')
    list.replaceChildren()
    for (const [title,value] of rows().slice(0,4)) {
      const dt = document.createElement('dt')
      dt.textContent = title
      const dd = document.createElement('dd')
      dd.textContent = value || '—'
      list.append(dt,dd)
    }
  }

  function draft() {
    const body = ['New project enquiry — Malik Interior','',
      ...rows().filter(([,value])=>value).map(([key,value])=>key+': '+value),
      '', 'Please contact me to discuss this project.'].join('\n')
    form.querySelector('#enquiry-text').textContent = body
    form.querySelector('#send-wa').href = 'https://wa.me/918692935290?text='+encodeURIComponent(body)
    form.querySelector('#send-mail').href = 'mailto:project@malikinterior.in?subject='+
      encodeURIComponent('Project enquiry — '+val('kind'))+
      '&body='+encodeURIComponent(body.replaceAll('\n','\r\n'))
    form.querySelector('#copy-status').textContent = ''
  }

  function show(index,scroll=true) {
    step = index
    const review = step===5
    stages.forEach((stage,i)=>stage.hidden = i!==step)
    form.querySelector('#step-name').textContent = review ? 'Review' : 'Step '+(step+1)+' of 5'
    form.querySelector('progress').value = Math.min(5,step+1)
    back.hidden = !step
    next.hidden = review
    next.textContent = step===4 ? 'Review enquiry →' : 'Continue →'
    error.hidden = true
    if (review) draft()
    else {
      // Discard stale personal details when returning to edit.
      form.querySelector('#send-wa').removeAttribute('href')
      form.querySelector('#send-mail').removeAttribute('href')
      form.querySelector('#enquiry-text').textContent = ''
    }
    refresh()
    if (scroll) {
      if (mobile.matches) summary.open = false
      stages[step].querySelector('h2').focus({preventScroll:true})
      ;(mobile.matches ? planner : form).scrollIntoView({block:'start'})
    }
  }

  function invalid() {
    if (step===0 && !val('kind')) return 'Choose a space to continue.'
    if (step===1 && !val('condition')) return 'Choose a site condition or select “Not sure yet”.'
    if (step===1 && !val('place')) return 'Enter your project location.'
    if (step===2 && !scope().length) return 'Choose at least one service.'
    if (step===4 && !val('client')) return 'Enter your name.'
    if (step===4 && !/^\+?[\d ()-]+$/.test(val('phone'))) return 'Enter a valid mobile number.'
    if (step===4 && !/^\d{10,15}$/.test(val('phone').replace(/\D/g,''))) return 'Enter a mobile number with 10 to 15 digits.'
    return ''
  }

  form.addEventListener('input',event=>{
    error.hidden = true
    const input=event.target
    if (input.name==='kind') configure()
    if (input.name==='work' && input.checked) {
      if (input===work[0]) work.slice(1).forEach(box=>box.checked=false)
      else work[0].checked=false
    }
    refresh()
  })
  form.onsubmit = event=>{
    event.preventDefault()
    if (step===5) return
    const message = invalid()
    if (message) {
      error.textContent = message
      error.hidden = false
      error.scrollIntoView({block:'nearest'})
      return
    }
    for (const input of stages[step].querySelectorAll('input,textarea')) {
      if (!input.reportValidity()) return
    }
    show(step+1)
  }
  back.onclick = ()=>show(Math.max(0,step-1))
  form.querySelector('#copy-enquiry').onclick = async ()=>{
    const text = form.querySelector('#enquiry-text')
    const status = form.querySelector('#copy-status')
    try {
      await navigator.clipboard.writeText(text.textContent)
      status.textContent = 'Copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(text)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      status.textContent = 'Text selected. Choose Copy on your device.'
    }
  }
  summary.open = !mobile.matches
  mobile.addEventListener('change',()=>summary.open=!mobile.matches)
  configure()
  show(0,false)
  planner.hidden = false
})()
