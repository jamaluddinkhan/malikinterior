(() => {
  const $ = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]

  // Each group keeps the original folder's photo numbers. First photo is the cover.
  const albums = [
    ['premier-exotica','Premier Exotica','Residential',{
      'Living room':[1,2,4,5,7],Details:[3,6,10],Kitchen:[9,11,14,8],Bedroom:[15,12,13,16,17,19],Bathroom:[18]
    }],
    ['intento-associates','Intento Associates','Commercial',{
      Office:[24,3,4,5,10,11,14,15,17,18,19,20,21,22,23,26,27],Entrance:[2,1],Details:[12,13,16,25],Pantry:[6,9],Washroom:[7,8]
    }],
    ['kohinoor-city-kurla','Kohinoor City Kurla','Residential',{
      'Living room':[21,20,17,18,13],Kitchen:[1,2,3,5],Bedroom:[19,4,12,15,16,23],Details:[6,7,9,10,11,22],Balcony:[14],Bathroom:[8]
    }],
    ['millennium-business-park','Millennium Business Park','Commercial',{
      'Meeting room':[11,10,14,8],Office:[6,7,9,12,13,17,20,22],Details:[1,2,3,4,5,15,16,18,19,21,23,24]
    }],
    ['fs-law-chambers','F and S Law Chambers','Commercial',{Office:[2,1,4],Entrance:[3]}],
    ['gulistan','Gulistan','Residential',{'Living room':[10,7,12,14],Kitchen:[18,19],Bedroom:[13,20,21,8,9,28],Furniture:[6,11,15,24,29],Details:[16,17,22,23,25,26,27]},'Dahisar'],
    ['neelkanth-palms','Neelkanth Palms','Residential',{'Living room':[38],Bedroom:[34,32],Kitchen:[33,37],Bathroom:[35],Study:[36],Entrance:[31]},'Thane'],
    ['garnet','Garnet','Residential',{Bedroom:[1,2,3],Bathroom:[4]},'Mulund'],
    ['vivache-cafe','Vivache Cafe','Commercial',{Counter:[44,42],Seating:[41],Kitchen:[43]},'Kharghar']
  ].map(([slug,name,type,rooms,area])=>({
    slug,name,type,rooms,area,base:area ? 'assets/' : 'assets/projects/'+slug+'/'
  }))

  const grid = $('.portfolio-grid')
  const dialog = $('.album')
  const strip = $('.filmstrip')
  const large = $('.viewer img')
  let album, photos, index
  const url = (item,id) => item.base + id + '.jpg'
  const pad = n => String(n).padStart(2,'0')

  albums.forEach((item,i)=>{
    const link = $('#project-card').content.firstElementChild.cloneNode(true)
    link.href = '#' + item.slug
    const cover = link.querySelector('img')
    cover.loading = i < 2 ? 'eager' : 'lazy'
    cover.src = url(item,Object.values(item.rooms)[0][0])
    link.querySelector('small').textContent = [item.area,item.type].filter(Boolean).join(' · ')
    link.querySelector('h2').textContent = item.name
    grid.append(link)
  })

  function filter(button) {
    all('#categories button').forEach(b=>b.setAttribute('aria-pressed',b===button))
    albums.forEach((item,i)=>{
      const visible = button.textContent==='All' || item.type===button.textContent
      grid.children[i].hidden = !visible
    })
  }
  all('#categories button').forEach(b=>b.onclick=()=>filter(b))
  filter($('#categories button'))

  function move(delta) {
    index = (index + delta + photos.length) % photos.length
    const {room,id} = photos[index]
    large.src = url(album,id)
    large.alt = album.name + ' · ' + room + ' · Photo ' + (index+1)
    $('.album p').textContent = pad(index+1)+' / '+pad(photos.length)
    const current = strip.children[index]
    for (const thumb of strip.children) thumb.setAttribute('aria-pressed',thumb===current)
    strip.scrollLeft = current.offsetLeft - (strip.clientWidth-current.offsetWidth)/2
    $('.prev').hidden = $('.next').hidden = photos.length===1
  }

  function buildStrip() {
    photos = Object.entries(album.rooms)
      .flatMap(([room,ids])=>ids.map(id=>({room,id})))
    strip.replaceChildren()
    photos.forEach(({room,id},i)=>{
      const button = document.createElement('button')
      button.setAttribute('aria-label',room+', photo '+(i+1))
      const image = document.createElement('img')
      image.alt = ''
      image.loading = 'lazy'
      image.srcset = 'assets/web/thumb-' + (album.area ? '' : album.slug+'-') + id + '.webp 1x'
      image.src = url(album,id)
      button.append(image)
      button.onclick = ()=>move(i-index)
      strip.append(button)
    })
    index = 0
    move(0)
  }

  function route() {
    album = albums.find(a=>'#'+a.slug===location.hash)
    if (!album) {
      if (dialog.open) dialog.close()
      return
    }
    $('#album-title').textContent = album.name
    $('#album-type').textContent = [album.type,album.area].filter(Boolean).join(' · ')
    if (!dialog.open) dialog.showModal()
    buildStrip()
  }

  const viewer = $('.viewer')
  $('.prev').onclick = () => move(-1)
  $('.next').onclick = () => move(1)
  let start
  viewer.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null
  }, {passive:true})
  viewer.addEventListener('touchend', e => {
    if (!start) return
    const end = e.changedTouches[0]
    const dx = end.clientX - start.clientX
    if (Math.abs(dx)>60 && Math.abs(end.clientY-start.clientY)<50) move(dx>0 ? -1 : 1)
    start = null
  })
  dialog.onkeydown = e=>{
    if (e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault()
      move(e.key==='ArrowRight'?1:-1)
      if (strip.contains(e.target)) strip.children[index].focus({preventScroll:true})
    }
  }
  $('.close').onclick = ()=>dialog.close()
  dialog.onclose = ()=>{
    if (dialog.open || !album) return
    history.replaceState(null,'',location.pathname+location.search)
    album = null
  }
  window.addEventListener('hashchange',route)
  route()
})()
