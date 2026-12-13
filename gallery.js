// Clothesline gallery for the homepage. Swipe, drag, scroll or use arrow keys to move sideways.
(() => {
  const items = products.filter(p => !p.sold).slice(0, 15); // how many prints hang on the line
  const main = document.getElementById('shop'), grid = document.getElementById('grid');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.head.insertAdjacentHTML('beforeend', `<style>
  .stage{position:relative;overflow:hidden;cursor:grab;touch-action:pan-y;user-select:none}
  .stage>svg{position:absolute;left:0;top:150px;width:100%;height:80px;fill:none;stroke:var(--muted)}
  .hang{position:absolute;left:0;top:0;width:var(--w);padding:18px 0 0;border:0;border-radius:0;transform-origin:50% 0;will-change:transform;touch-action:pan-y}
  .hang::before{content:'';position:absolute;left:calc(50% - 1px);top:-4px;width:3px;height:22px;background:var(--ink)}
  .hang img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover}
  .mono,.intro p,.count,.hint,.sway,.switch button{font:11px/1.8 'Cascadia Mono',Consolas,monospace;letter-spacing:.14em;text-transform:uppercase}
  .intro{position:absolute;top:18px;left:0;right:0;text-align:center;color:var(--muted)}
  .intro h1{font-size:44px;color:var(--ink);margin:2px 0 8px}
  .intro p{text-transform:none;letter-spacing:0;max-width:540px;margin:auto;padding:0 16px}
  .intro u{color:var(--ink);cursor:pointer;margin-left:8px;white-space:nowrap}
  .caption{position:absolute;left:2%;bottom:52px}.caption h4{font-size:28px;margin:0}
  .count,.hint{position:absolute;right:2%;color:var(--muted)}.count{bottom:42px}.hint{bottom:14px}
  .sway{position:absolute;left:2%;bottom:14px;display:flex;gap:10px;align-items:center;color:var(--muted)}
  .sway input{width:70px;padding:0;border:0;accent-color:var(--ink)}
  .switch{position:absolute;right:2%;z-index:1;display:flex;border:1px solid var(--muted);border-radius:30px;padding:2px}
  .switch button{border:0;border-radius:30px;padding:5px 14px;color:var(--muted)}
  .switch button[aria-pressed=true]{background:var(--ink);color:var(--bg);border:0}
  #shop .top{display:none}@media(max-width:700px){.intro{top:56px}.intro p,.hint{display:none}}
  </style>`);
  main.insertAdjacentHTML('beforebegin', `<div class="switch"><button id="asLine" aria-pressed="true">Gallery</button><button id="asList" aria-pressed="false">List</button></div>
  <section class="line"><div class="stage"><div class="intro"><a class="mono" id="all">← All collections</a><h1>MY EPiPHANiES</h1><p>Pencil sketches and dreamy art, hand-drawn in the quiet of 3 AM<span id="extra" hidden>, capturing raw emotions, surreal thoughts and poetic stillness. Each print is signed and numbered</span>. <u id="read">Read more +</u></p></div>
  <svg viewBox="0 0 100 80" preserveAspectRatio="none"><path d="M0 8 Q50 72 100 8" vector-effect="non-scaling-stroke"></path></svg><div class="caption"><h4></h4></div><div class="count"></div><label class="sway"><input type="range" min="0" max="3" step=".1" value="1">Sway</label><div class="hint">Click any sheet to buy</div></div></section>`);
  document.getElementById('all').onclick = () => show(false);
  document.getElementById('read').onclick = e => { const x = document.getElementById('extra'); x.hidden = !x.hidden; e.target.textContent = x.hidden ? 'Read more +' : 'Read less −'; };
  const sway = document.querySelector('.sway input');
  const line = document.querySelector('.line'), stage = line.firstElementChild;
  const n = items.length, wrap = i => ((i % n) + n) % n;
  let W, H, w, gap, navH, current = -1, pos = 0, goal = 0, moved = false, swing = 0, on = true;
  const ropeY = x => 158 + 32 * Math.max(0, 1 - ((x - W / 2) / (W / 2)) ** 2);
  const hooks = items.map((p, i) => {
    const b = document.createElement('button');
    b.className = 'hang';
    b.innerHTML = `<img decoding="async" draggable="false" src="${p.img}" alt="${p.title}">`;
    b.onclick = () => { location.href = `product.html?id=${p.id}`; }; // one click opens the artwork
    stage.append(b);
    return b;
  });
  const move = x => goal = x; // the line loops forever
  // mouse wheel and trackpad move the prints; at either end the page scrolls normally
  stage.addEventListener('wheel', e => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    e.preventDefault();
    move(goal + d * (e.deltaMode ? 16 : 1) / 160);
  }, { passive: false });
  // finger swipe and mouse drag
  let startX = null, startGoal = 0;
  stage.addEventListener('pointerdown', e => { startX = e.clientX; startGoal = goal; moved = false; });
  addEventListener('pointermove', e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 8) moved = true;
    if (moved) move(startGoal - dx / gap);
  });
  const release = () => { startX = null; };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  stage.addEventListener('click', e => { if (moved && e.detail) { e.stopPropagation(); e.preventDefault(); } }, true);
  addEventListener('keydown', e => {
    if (on && e.key === 'ArrowRight') move(Math.round(goal) + 1);
    if (on && e.key === 'ArrowLeft') move(Math.round(goal) - 1);
  });
  const size = () => {
    navH = document.querySelector('.nav').offsetHeight;
    W = stage.clientWidth;
    H = Math.max(470, innerHeight - navH);
    w = Math.max(100, Math.min(200, (H - 320) * .75));
    gap = w * 1.3;
    stage.style.cssText = `height:${H}px;--w:${w}px`;
    document.querySelector('.switch').style.top = navH + 10 + 'px';
  };
  const frame = () => {
    if (on) {
      const target = startX === null ? Math.round(goal) : goal; // snaps when you let go
      const step = (target - pos) * (calm ? 1 : .2);
      pos += step;
      swing = swing * .94 + (calm ? 0 : step * 5 * sway.value);
      hooks.forEach((b, i) => {
        const x = W / 2 + (wrap(i - pos + n / 2) - n / 2) * gap;
        const tilt = calm ? 0 : Math.sin(performance.now() / 900 + i) * 1.2 * sway.value + Math.max(-12, Math.min(12, swing));
        b.style.transform = `translate(${x - w / 2}px,${ropeY(x)}px) rotate(${tilt}deg)`;
      });
      const now = wrap(Math.round(pos));
      if (now !== current) {
        current = now;
        stage.querySelector('h4').textContent = `${items[now].title} — ${ksh(items[now].priceBase)}`;
        stage.querySelector('.count').textContent = `${String(now + 1).padStart(2, '0')} —— ${n}`;
      }
    }
    requestAnimationFrame(frame);
  };
  const show = gallery => {
    on = gallery;
    line.hidden = !gallery;
    main.hidden = gallery;
    document.getElementById('asLine').setAttribute('aria-pressed', gallery);
    document.getElementById('asList').setAttribute('aria-pressed', !gallery);
    if (gallery) size();
  };
  document.getElementById('asLine').onclick = () => show(true);
  document.getElementById('asList').onclick = () => show(false);
  addEventListener('resize', size);
  // the Shop link (…#shop) opens the full grid of every artwork
  const openShop = () => { show(false); scrollTo(0, 0); };
  addEventListener('click', e => { if (e.target.closest('a[href$="#shop"]')) { e.preventDefault(); history.replaceState(null, '', '#shop'); openShop(); } });
  addEventListener('hashchange', () => show(location.hash !== '#shop'));
  if (location.hash === '#shop') openShop(); else show(true);
  frame();
})();
