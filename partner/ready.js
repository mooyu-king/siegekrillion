// The full games use the same handshake as the existing dedicated players.
(() => {
  const origins = ["https://noillirk.co","https://farflungnoillirk.com","https://kegillion.games","https://kabloom.cc","https://gdkrillion.online","https://xmasillion.com","https://marvelillion.com","https://gymkrillion.online"]
  const siege = location.pathname === '/partner/'
  const name = siege ? 'Siege Krillion' : document.body.dataset.game === 'lift' ? 'Liftillion' : 'Gym Krillion'
  const url = location.origin + '/'
  function announce() {
    if (document.getElementById('partner-info')) return
    const bar = document.createElement('aside')
    bar.id = 'partner-info'
    bar.setAttribute('aria-label', 'Official game website')
    const link = '<a href="' + url + '" target="_blank" rel="noopener noreferrer" title="Open in a new tab">Official site · ' + location.host + ' ↗</a>'
    const group = link + '<a href="' + url + '" target="_blank" rel="noopener noreferrer" title="Open in a new tab">Play ' + name + ' on ' + location.host + ' ↗</a>' + link
    bar.innerHTML = '<div><div class="partner-belt"><div>' + group + '</div><div inert aria-hidden="true">' + group + '</div></div></div><button type="button" aria-label="Pause updates" title="Pause updates">Ⅱ</button>'
    const btn = bar.querySelector('button')
    btn.onclick = () => {
      const paused = bar.classList.toggle('stopped')
      btn.textContent = paused ? '▶' : 'Ⅱ'
      btn.title = paused ? 'Resume updates' : 'Pause updates'
      btn.setAttribute('aria-label', btn.title)
    }
    document.body.prepend(bar)
  }
  window.addEventListener('message', e => {
    if (parent === window || e.source !== parent || !origins.includes(e.origin) || e.data !== 'check-game') return
    if (!document.querySelector(siege ? '#game button, #game input' : '#view button')) return
    announce()
    parent.postMessage('game-ready', e.origin)
  })
})()
