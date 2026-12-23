(() => {
  const search = document.querySelector('#plugin-search');
  const filters = [...document.querySelectorAll('.filter')];
  const grid = document.querySelector('#plugin-grid');
  const count = document.querySelector('#result-count');
  const stats = document.querySelector('.library-stats');
  const year = document.querySelector('#year');
  let plugins = [];
  let active = 'all';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const size = bytes => {
    if (!Number.isFinite(bytes) || bytes <= 0) return '';
    const units=['B','KB','MB','GB']; let n=bytes, i=0;
    while(n>=1024 && i<3){n/=1024;i++;}
    return (i ? n.toFixed(1) : n) + ' ' + units[i];
  };
  const coverArt = {
    'acheron-1-1': 'https://escape-velocity.games/icons/Acheron.png',
    'polycon-ev': 'https://escape-velocity.games/icons/Polycon.png',
    'the-frozen-heart': 'https://escape-velocity.games/icons/Frozen%20Heart.png',
    'femme-fatale': 'https://escape-velocity.games/icons/fficon-large.png',
    'pale': 'https://escape-velocity.games/icons/Pale.png',
    'colosseum': 'https://escape-velocity.games/icons/Colosseum.png',
    'ev-game-expander': 'https://escape-velocity.games/icons/EVGE.png',
    'ev-classic-for-nova': 'https://escape-velocity.games/icons/EVC.png',
    'ev-override-for-nova': 'https://escape-velocity.games/icons/EVO.png',
    'brave-new-void': 'https://staticdelivery.nexusmods.com/mods/3293/images/headers/9_1642532201.jpg',
    'ida-courier': 'https://staticdelivery.nexusmods.com/mods/3293/images/headers/3_1591748217.jpg',
    'association-prelude': 'https://staticdelivery.nexusmods.com/mods/3293/images/4/4-1598995583-1800250112.png',
    'evo-expanded': 'https://i.imgur.com/nax9CPo.png',
    'supernova-graphical-overhaul': 'https://staticdelivery.nexusmods.com/mods/3293/images/6/6-1715209884-168006961.png'
  };
  const coverCredit = {
    'acheron-1-1': 'Archive artwork · escape-velocity.games',
    'polycon-ev': 'Archive artwork · escape-velocity.games',
    'the-frozen-heart': 'Archive artwork · escape-velocity.games',
    'femme-fatale': 'Archive artwork · escape-velocity.games',
    'pale': 'Archive artwork · escape-velocity.games',
    'colosseum': 'Archive artwork · escape-velocity.games',
    'ev-game-expander': 'Archive artwork · escape-velocity.games',
    'ev-classic-for-nova': 'Classic title artwork · archive source',
    'ev-override-for-nova': 'Override title artwork · archive source',
    'brave-new-void': 'drfiveminusminus · Nexus Mods',
    'ida-courier': 'userexec · Nexus Mods',
    'association-prelude': 'LadyOfTheCosmonium · Nexus Mods',
    'evo-expanded': 'Chris Paff · Nexus Mods',
    'supernova-graphical-overhaul': 'SharkyNebula & Supernova Shipyards · CC BY-NC-SA 4.0'
  };
  function card(p, index) {
    const allowed = p.redistribution_permission === 'verified' &&
      p.publication_status === 'download-available' && /^https:\/\//i.test(p.download_url || '');
    const game = ({classic:'CLASSIC',override:'OVERRIDE',nova:'NOVA'})[p.game] || 'COMMUNITY';
    const compat = Array.isArray(p.compatibility) ? p.compatibility.join(', ') : 'Not yet confirmed';
    const source = /^https:\/\//i.test(p.source_url || '') ?
      '<a class="plugin-source" href="' + esc(p.source_url) + '" target="_blank" rel="noopener noreferrer">EXTERNAL ARCHIVE / SOURCE ↗</a>' : '';
    const download = allowed ?
      '<a class="plugin-download" href="' + esc(p.download_url) + '" target="_blank" rel="noopener noreferrer">DOWNLOAD ' + (p.version ? 'v'+esc(p.version) : 'PLUG-IN') + ' ↗</a>' :
      '<span class="listing-note">External source only. This file is not hosted by this project; check the original archive for its documentation and terms.</span>';
    const checksum = allowed && p.sha256 ? '<p class="plugin-checksum"><strong>SHA-256</strong><code>'+esc(p.sha256)+'</code></p>' : '';\n    const permissionLabels = {verified:'REHOSTING PERMISSION CONFIRMED',partial:'PARTIAL PERMISSION — ASSET CHECK NEEDED',restricted:'LICENCE RESTRICTIONS APPLY',prohibited:'REHOSTING PROHIBITED',unverified:'PERMISSION NOT VERIFIED'};\n    const permission = '<p class="plugin-permission"><strong>REDISTRIBUTION:</strong> '+esc(permissionLabels[p.redistribution_permission] || 'NOT VERIFIED')+(p.permission_note ? ' · '+esc(p.permission_note) : '')+'</p>';
    const file = allowed && p.file_name ? '<p class="plugin-file">'+esc(p.file_name)+(p.file_size_bytes ? ' · '+size(p.file_size_bytes) : '')+'</p>' : '';
    return '<article class="plugin-card" data-game="'+esc(p.game)+'" data-search="'+esc([p.name,p.description,p.author,p.version,compat].join(' '))+'">' +
      '<div class="plugin-art">'+(coverArt[p.id] ? '<img class="plugin-cover" src="'+coverArt[p.id]+'" alt="'+esc(p.name)+' original artwork" loading="lazy"><span class="plugin-art-credit">'+esc(coverCredit[p.id] || 'Original source artwork')+'</span>' : '<div class="plugin-art-missing"><span>ORIGINAL ARTWORK</span><small>Being sourced</small></div>')+'<span class="plugin-index">EVP / '+String(index+1).padStart(3,'0')+'</span><span class="plugin-art-label">'+game+' UNIVERSE</span></div>' +
      '<div class="plugin-details"><div class="plugin-meta"><span class="tag">'+game+' '+(p.kind==='utility'?'UTILITY':'PLUG-IN')+'</span><span class="availability">'+(allowed?'DOWNLOAD VERIFIED':'SOURCE LINK')+'</span></div>' +
      '<h3>'+esc(p.name)+'</h3><p>'+esc(p.description)+'</p><dl><div><dt>COMPATIBILITY</dt><dd>'+esc(compat)+'</dd></div></dl>' +
      (p.version ? '<p class="plugin-file">VERSION '+esc(p.version)+'</p>' : '') +
      (p.author ? '<p class="plugin-file">AUTHOR '+esc(p.author)+'</p>' : '') +
      download+file+checksum+permission+source+'</div></article>';
  }
  function render() {
    const q=(search?.value || '').trim().toLowerCase();
    const visible=plugins.filter(p => (active==='all'||p.game===active) &&
      [p.name,p.description,p.author,p.version,...(p.compatibility||[])].join(' ').toLowerCase().includes(q));
    grid.innerHTML=visible.map(p=>card(p,plugins.indexOf(p))).join('')+
      (visible.length ? '<div class="empty-card"><span class="empty-symbol">＋</span><h3>MORE FRONTIERS AWAIT</h3><p>More community plug-ins will appear as details and permissions are verified.</p></div>' :
      '<div class="empty-card"><h3>NO MATCHES FOUND</h3><p>Try another search or game filter.</p></div>');
    if(count) count.textContent=visible.length+' catalogue '+(visible.length===1?'entry':'entries');
    const total=stats?.querySelector('b');
    if(total) total.textContent=String(plugins.length).padStart(2,'0');
  }
  filters.forEach(button=>button.addEventListener('click',()=>{
    filters.forEach(item=>item.classList.remove('active'));
    button.classList.add('active'); active=button.dataset.filter; render();
  }));
  search?.addEventListener('input',render);
  if(year) year.textContent=new Date().getFullYear();
  fetch('data/plugins.json').then(r=>{if(!r.ok) throw new Error('Catalogue unavailable'); return r.json();})
    .then(data=>{
      if(!data || !Array.isArray(data.plugins)) throw new Error('Invalid catalogue');
      plugins=data.plugins.filter(p=>p && p.id && p.name && ['classic','override','nova'].includes(p.game));
      render();
    }).catch(()=>{
      grid.innerHTML='<div class="empty-card"><h3>CATALOGUE TEMPORARILY UNAVAILABLE</h3><p>Please try again later.</p></div>';
      if(count) count.textContent='Catalogue unavailable';
    });
})();