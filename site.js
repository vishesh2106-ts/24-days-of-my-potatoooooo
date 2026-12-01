(() => {
  const FALLBACK = {
    title: '24 days of my potato',
    subtitle: '24 little surprises, one for every day.',
    startDate: '2026-12-01',
    timezone: 'Asia/Kolkata',
    days: []
  };
  const defaultTitles = [
    'A tiny hello','A little gallery','A pocket cinema','Press play','Tiny scavenger hunt','A potato coupon',
    'A secret to unwrap','A favourite memory','A voice from me','Three little things','The tiny quiz','A song for today',
    'A secret doorway','A small pause','A little milestone','One more memory','An official award','For a busy day',
    'Pick your path','A rewind button','One more song','A pocket-sized surprise','Almost at the end','The big potato finale'
  ];
  const starterTexts = [
    'Hello, potato. This is your first tiny parcel of December. No big speech today — just a reminder that you deserve a little bit of lovely in the middle of an ordinary day. ✦',
    'A tiny gallery is waiting here. The best kind of memories are often the ones that look ordinary until you remember how they felt. Add your favourite photos in the creator editor.',
    'Tonight’s tiny cinema is yours. Add a short video in the creator editor, then come back here with your comfiest blanket and your best popcorn imagination.',
    'A soundtrack-sized surprise. Add a playlist link or a little note about the song that belongs to this day. Every good December needs a theme song.',
    'Your mission, should you choose to accept it: find one lovely thing today that you would normally walk straight past. A colour, a cloud, a kind gesture — report back to the universe.',
    'Good for one (1) guilt-free cosy break. Redeem whenever the day feels too loud. No expiry date, no complicated terms, absolutely no paperwork.',
    'There is a little secret tucked in this parcel. Tap the reveal button below when you are ready. It is small, but it has excellent intentions.',
    'Some moments do not need to be grand to be worth keeping. This one is a bookmark for a day that deserves to stay on the shelf.',
    'A voice note makes a small screen feel a little less screen-shaped. Add an audio message in the creator editor to complete this parcel.',
    'Three things worth keeping close: curiosity, a sense of humour, and the ability to start again tomorrow. You already have all three.',
    'A tiny quiz break! Pick an answer, trust your instincts, and remember: this is the only exam where being delightfully incorrect is also a win.',
    'Some days need words; some days need a song. Add a track or playlist link and let this little square set the mood.',
    'A secret doorway to something outside this calendar. Add a special link in the creator editor — a video, a page, a playlist, or a place to revisit.',
    'Pause for one slow breath. Unclench your shoulders. Drink a little water. The world can wait for this very small moment.',
    'A small milestone deserves a small celebration. This parcel is a reminder that progress counts even when it arrives quietly.',
    'A memory is a tiny time machine with no batteries required. Add a photo or a few lines about a moment you want to keep.',
    'Official notice: you have been awarded the Golden Potato for excellent commitment to being yourself. This award is extremely prestigious and slightly lumpy.',
    'For the days that feel full: you do not have to solve everything at once. Just choose the next small thing, and let that be enough for now.',
    'Choose your adventure: take the scenic route, pick the silly option, or do absolutely nothing for five minutes. All routes are valid.',
    'Press rewind in your mind and revisit one moment from this year that made you smile. Keep it. It belongs to you.',
    'One more little soundtrack for the collection. Add a song that feels like a warm light in a winter window.',
    'A pocket-sized surprise is hiding here. Tap to reveal it when you want a small dose of unexpected joy.',
    'Look how far you have travelled through these tiny doors. Tomorrow is the final parcel, but today gets to be its own lovely thing.',
    'Final parcel, enormous potato energy. Thank you for opening these little doors one by one. May your days be full of warm lights, good music, gentle surprises, and people who make ordinary moments feel golden. ✦'
  ];
  const defaultTypes = ['letter','gallery','video','playlist','challenge','voucher','hidden','memory','audio','letter','quiz','music','link','challenge','memory','gallery','voucher','letter','quiz','memory','music','hidden','letter','letter'];
  function dateOffset(date, days) { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate()+days); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
  function makeFallback() {
    FALLBACK.days = defaultTitles.map((title,i) => ({
      id:i+1, title, revealDate:dateOffset(FALLBACK.startDate,i), type:defaultTypes[i], text:starterTexts[i],
      caption:'', link:'', linkLabel:'Open the surprise', voucherCode:'POTATO-'+String(i+1).padStart(2,'0'),
      quizQuestion:'Which tiny winter companion is most qualified to lead a gift parade?', quizOptions:['A very serious potato','A sleepy penguin','A festive turnip'], quizAnswer:0, hiddenMessage:'Surprise! You found the tiny secret. ✦', media:[], music:null
    }));
    return FALLBACK;
  }
  let calendar = makeFallback();
  let opened = new Set();
  let currentDay = null;
  let lastFocus = null;
  const $ = id => document.getElementById(id);
  const wall = $('gift-wall');
  const modal = $('surprise-modal');
  const audio = $('day-music');
  let isMuted = false;
  let currentTrack = null;

  function todayInZone(zone) {
    try {
      const parts = new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
      const p = Object.fromEntries(parts.map(x=>[x.type,x.value]));
      return `${p.year}-${p.month}-${p.day}`;
    } catch(e) { return new Date().toISOString().slice(0,10); }
  }
  function dayIsUnlocked(day) { return todayInZone(calendar.timezone || 'Asia/Kolkata') >= (day.revealDate || dateOffset(calendar.startDate || '2026-12-01',day.id-1)); }
  function escapeHTML(v='') { return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function assetUrl(path) { return path ? path.replace(/^\/+/, '') : ''; }
  function safeExternalUrl(raw) { try { const url=new URL(String(raw||'').trim()); return ['http:','https:','mailto:'].includes(url.protocol)?url.href:''; } catch(e) { return ''; } }
  function renderWall() {
    wall.innerHTML = '';
    calendar.days.forEach((day,i) => {
      const unlocked = dayIsUnlocked(day), seen = opened.has(day.id);
      const b = document.createElement('button');
      const size = ['feature','small','wide','tall','medium','small','tall','medium','small','wide','feature','small','medium','tall','small','wide','medium','small','feature','tall','wide','small','medium','feature'][i] || 'small';
      const palette = ['red','wine','cream','green','red','wine','green','cream','wine','red','green','wine','cream','red','green','wine','cream','red','wine','green','red','cream','green','wine'][i];
      b.type='button'; b.className=`gift ${size} ${palette}${unlocked?'':' locked'}${seen?' opened':''}`;
      b.disabled=!unlocked; b.dataset.day=day.id;
      b.setAttribute('aria-label',`Day ${day.id}: ${day.title || 'Surprise'}${unlocked?'':' (locked until '+(day.revealDate||'later')+')'}`);
      const number=String(day.id).padStart(2,'0');
      b.innerHTML=`<span class="gift-bow" aria-hidden="true">${seen?'✧':'❀'}</span><span class="gift-number">${number}</span><span class="gift-caption">${escapeHTML(day.title || 'A surprise')}</span><span class="gift-seal" aria-hidden="true">${seen?'✦':'✧'}</span>${unlocked?'':'<span class="lock-mark" aria-hidden="true">⌑</span>'}`;
      b.addEventListener('click',()=>openDay(day.id,b));
      wall.appendChild(b);
    });
    updateProgress(); updateUnlockMessage();
  }
  function updateProgress() {
    const count=opened.size; $('progress-copy').textContent=`${count} / 24 discovered`; $('progress-fill').style.width=`${count/24*100}%`;
  }
  function updateUnlockMessage() {
    const locked=calendar.days.filter(d=>!dayIsUnlocked(d)).sort((a,b)=>a.revealDate.localeCompare(b.revealDate));
    const next=locked[0];
    if(next) {
      const dt=new Date(`${next.revealDate}T12:00:00Z`);
      const label=new Intl.DateTimeFormat('en',{month:'long',day:'numeric',timeZone:'UTC'}).format(dt);
      $('unlock-message').textContent=`The next little door opens on ${label}. Keep a bit of wonder saved for then.`;
    } else $('unlock-message').textContent='All 24 little doors are ready. Take your time and revisit any favourite.';
  }
  function renderGallery(media) {
    const imgs=(media||[]).filter(x=>/^image\//.test(x.mime||''));
    if(!imgs.length) return `<div class="soft-card"><div class="big-symbol">❀</div><p>This little gallery is waiting for its photos.</p><p class="memory-caption">Add pictures with the creator editor before sharing the calendar.</p></div>`;
    return `<div class="gallery-grid">${imgs.map(x=>`<img src="${escapeHTML(assetUrl(x.path))}" alt="${escapeHTML(x.name||'A little memory')}" loading="lazy">`).join('')}</div>${media.caption?`<p class="memory-caption">${escapeHTML(media.caption)}</p>`:''}`;
  }
  function contentHTML(day) {
    const text=escapeHTML(day.text||'').replace(/\n/g,'<br>');
    switch(day.type) {
      case 'gallery': return `${renderGallery(day.media)}${text?`<p>${text}</p>`:''}`;
      case 'video': { const file=(day.media||[]).find(x=>/^video\//.test(x.mime||'')); return file?`<video controls playsinline preload="metadata" src="${escapeHTML(assetUrl(file.path))}"></video>${text?`<p>${text}</p>`:''}`:`<div class="soft-card"><div class="big-symbol">▶</div><p>${text||'A little cinema moment is saved for this day.'}</p><p class="memory-caption">Add a video with the creator editor.</p></div>`; }
      case 'audio': { const file=(day.media||[]).find(x=>/^audio\//.test(x.mime||'')); return `${text?`<p>${text}</p>`:''}${file?`<audio controls preload="metadata" src="${escapeHTML(assetUrl(file.path))}"></audio>`:`<div class="soft-card"><div class="big-symbol">♫</div><p>Add a voice note with the creator editor.</p></div>`}`; }
      case 'playlist': case 'music': { const url=safeExternalUrl(day.link); return `<div class="soft-card"><div class="big-symbol">♫</div><p>${text}</p>${url?`<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(day.linkLabel||'Listen to the playlist')} ↗</a>`:''}</div>`; }
      case 'link': { const url=safeExternalUrl(day.link); return `<p>${text}</p>${url?`<div class="content-center"><a class="content-action" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(day.linkLabel||'Open the surprise')} ↗</a></div>`:'<p class="memory-caption">Add a valid http(s) or mailto link in the creator editor.</p>'}`; }
      case 'voucher': return `<p>${text}</p><div class="voucher-code" id="voucher-code">${escapeHTML(day.voucherCode||'A LITTLE TREAT')}</div><div class="content-center"><button class="copy-voucher" type="button" id="copy-voucher">Copy little code</button></div>`;
      case 'quiz': case 'challenge': return `<p>${text}</p>${day.type==='quiz'?`<div class="soft-card"><strong>${escapeHTML(day.quizQuestion||'Choose your answer')}</strong><div class="quiz-options">${(day.quizOptions||[]).map((o,i)=>`<button type="button" class="quiz-option" data-answer="${i}">${escapeHTML(o)}</button>`).join('')}</div><div class="quiz-feedback" id="quiz-feedback" aria-live="polite"></div></div>`:''}`;
      case 'hidden': return `<div class="soft-card"><div class="big-symbol">✧</div><p>There is something tucked away in here.</p><button class="content-action" type="button" id="reveal-hidden">Unwrap the secret</button><p id="hidden-message" hidden>${escapeHTML(day.hiddenMessage||day.text||'Surprise!')}</p></div>`;
      case 'memory': return `<div class="soft-card"><div class="big-symbol">❧</div><p>${text}</p>${renderGallery(day.media)}</div>`;
      default: return `<div class="letter-text">${text}</div>`;
    }
  }
  function bindContentActions(day) {
    const copy=$('copy-voucher'); if(copy) copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(day.voucherCode||'');copy.textContent='Copied ✓';}catch(e){copy.textContent='Code: '+(day.voucherCode||'');}});
    const reveal=$('reveal-hidden'); if(reveal) reveal.addEventListener('click',()=>{$('hidden-message').hidden=false;reveal.remove();});
    document.querySelectorAll('.quiz-option').forEach(btn=>btn.addEventListener('click',()=>{
      const correct=Number(btn.dataset.answer)===Number(day.quizAnswer||0);
      document.querySelectorAll('.quiz-option').forEach(x=>x.disabled=true);
      btn.classList.toggle('correct',correct); $('quiz-feedback').textContent=correct?'Perfect answer. The tiny quiz approves. ✦':'A very respectable guess. The correct answer was hiding in the potato all along.';
    }));
  }
  function stopMusic() {
    audio.pause(); audio.currentTime=0; audio.removeAttribute('src');
    currentTrack=null; $('music-player').hidden=true;
  }
  async function startMusic(day) {
    stopMusic();
    if(!day.music || !day.music.path) return;
    currentTrack=day.music.path; audio.src=assetUrl(day.music.path); audio.volume=Number($('music-volume').value||.72); audio.muted=isMuted;
    $('music-name').textContent=day.music.name||'Today’s little soundtrack'; $('music-status').textContent='Starting…'; $('music-player').hidden=false;
    try { await audio.play(); $('music-status').textContent='Now playing'; }
    catch(e) { $('music-status').textContent='Tap replay to play'; }
  }
  async function openDay(id,button) {
    const day=calendar.days.find(d=>d.id===id); if(!day||!dayIsUnlocked(day)) return;
    lastFocus=document.activeElement;
    // Start the assigned track directly within the tap gesture so mobile browsers allow playback.
    const musicPromise=startMusic(day);
    button?.classList.add('is-opening');
    await new Promise(r=>setTimeout(r,240));
    button?.classList.remove('is-opening');
    currentDay=day; opened.add(id);
    try { localStorage.setItem('potato-opened-'+(calendar.startDate||'2026-12-01'),JSON.stringify([...opened])); } catch(e) {}
    $('modal-day').textContent=`DAY ${String(id).padStart(2,'0')}`;
    $('modal-title').textContent=day.title||'A little surprise';
    $('modal-content').innerHTML=contentHTML(day);
    bindContentActions(day);
    $('modal-content').querySelectorAll('audio').forEach(player=>player.addEventListener('play',()=>audio.pause()));
    modal.hidden=false; document.body.style.overflow='hidden'; $('close-modal').focus();
    renderWall();
    lastFocus=wall.querySelector(`[data-day="${id}"]`) || lastFocus;
    await musicPromise;
  }
  function closeModal() {
    modal.hidden=true; document.body.style.overflow=''; stopMusic();
    const media=$('modal-content'); media.querySelectorAll('video,audio').forEach(x=>{x.pause();x.currentTime=0;});
    currentDay=null; if(lastFocus?.focus) lastFocus.focus();
  }
  $('close-modal').addEventListener('click',closeModal);
  modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});
  document.addEventListener('keydown',e=>{
    if(modal.hidden)return;
    if(e.key==='Escape'){closeModal();return;}
    if(e.key==='Tab'){
      const focusable=[...modal.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),audio[controls],video[controls],[tabindex]:not([tabindex="-1"])')].filter(el=>!el.hidden);
      if(!focusable.length){e.preventDefault();$('close-modal').focus();return;}
      const first=focusable[0],last=focusable[focusable.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    }
  });
  $('replay-music').addEventListener('click',async()=>{if(!currentTrack)return;$('modal-content').querySelectorAll('audio').forEach(player=>player.pause());audio.currentTime=0;audio.volume=Number($('music-volume').value||.72);audio.muted=isMuted;try{await audio.play();$('music-status').textContent='Now playing';}catch(e){$('music-status').textContent='Playback is unavailable for this file';}});
  $('mute-music').addEventListener('click',()=>{isMuted=!isMuted;audio.muted=isMuted;$('mute-music').textContent=isMuted?'⊘':'♫';$('mute-music').setAttribute('aria-label',isMuted?'Unmute music':'Mute music');});
  $('music-volume').addEventListener('input',e=>{audio.volume=Number(e.target.value);});
  audio.addEventListener('ended',()=>{$('music-status').textContent='Finished — replay anytime';});
  async function loadCalendar() {
    try {
      const response=await fetch('calendar.json',{cache:'no-store'});
      if(response.ok) {
        const incoming=await response.json();
        if(Array.isArray(incoming.days)&&incoming.days.length===24) calendar=incoming;
      }
    } catch(e) { /* file preview uses the built-in starter calendar */ }
    document.title=calendar.title||'24 days of my potato';
    $('calendar-title').innerHTML=escapeHTML(calendar.title||'24 days of my potato').replace(/\bpotato\b/gi,'<em>$&</em>');
    $('calendar-subtitle').textContent=calendar.subtitle||'24 little surprises, one for every day.';
    try { opened=new Set(JSON.parse(localStorage.getItem('potato-opened-'+(calendar.startDate||'2026-12-01'))||'[]')); } catch(e) { opened=new Set(); }
    // Persist discovery only; all actual calendar content and media live in the published files.
    const originalRender=renderWall;
    renderWall();
    wall.addEventListener('click',()=>{try{localStorage.setItem('potato-opened-'+(calendar.startDate||'2026-12-01'),JSON.stringify([...opened]));}catch(e){}});
    window.addEventListener('beforeunload',()=>{try{localStorage.setItem('potato-opened-'+(calendar.startDate||'2026-12-01'),JSON.stringify([...opened]));}catch(e){}});
  }
  loadCalendar();
})();
