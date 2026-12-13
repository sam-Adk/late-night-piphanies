// Gives headings the small underlined a, o, u and short dotted i
(() => {
  const word = w => {
    const s = document.createElement('span');
    s.className = 'qw';
    for (const c of w) {
      if ('aoui'.includes(c)) {
        const q = document.createElement('span');
        q.className = c === 'i' ? 'qi' : 'q';
        q.textContent = c;
        s.append(q);
      } else s.append(c);
    }
    return s;
  };
  const run = () => document.querySelectorAll('h1,h2,h3,h4').forEach(h => {
    [...h.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).forEach(n =>
      n.replaceWith(...n.textContent.split(/(\s+)/).map(w => /\S/.test(w) ? word(w) : w)));
  });
  run();
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
})();

// Top bar: search, light/dark and bag (shared by every page)
(() => {
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const root = document.documentElement, nav = document.querySelector('.nav');
  if (!nav) return;
  const num = typeof WHATSAPP === 'string' ? WHATSAPP : null;
  const list = typeof products === 'object' ? products : [];
  const icon = d => `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.5">${d}</svg>`;
  document.head.insertAdjacentHTML('beforeend', `<style>
  :root[data-theme=dark]{--bg:#121211;--ink:#f2f2ef;--muted:#9a9a93;--line:#3a3a36}
  body{font-size:16px}.nav{min-height:67px;padding:10px 2%;gap:10px 30px;background:var(--bg)}
  .logo{font-size:24px}.nav nav{font-size:17px;gap:18px}
  .tools{margin-left:auto;display:flex;gap:16px;align-items:center}
  .tools button,.tools>a{border:0;padding:0;font:17px Newsreader,serif;display:flex;gap:3px;align-items:center}
  .find{position:relative;display:flex;align-items:center;gap:8px;border:1px solid var(--muted);border-radius:30px;padding:3px 6px 3px 12px;color:var(--muted)}
  .find input{border:0;padding:0;width:105px;outline:0;color:var(--ink);font-size:15px}
  kbd{font:11px Newsreader,serif;border:1px solid var(--line);border-radius:10px;padding:0 7px}
  .drop{position:absolute;right:0;top:calc(100% + 8px);width:min(300px,90vw);max-height:60vh;overflow:auto;background:var(--bg);border:1px solid var(--line);padding:12px;color:var(--ink)}
  .drop a,.drop p{display:block;padding:7px 0}.drop button{font-size:16px;padding:2px 8px}
  h1{font-size:clamp(36px,4.5vw,64px)}h2{font-size:30px}h3{font-size:36px}h4{font-size:22px}.price,#qty{font-size:34px}
  button{font-size:18px;padding:9px 16px}.buy .order{min-height:66px;font-size:24px}summary{font-size:22px}
  @media(max-width:700px){kbd{display:none}}
  </style>`);
  nav.innerHTML = `<a class="logo" href="index.html">Late Night Epiphanies</a>
  <nav><a href="index.html">Index</a><a href="index.html#shop">Shop</a><a href="about.html">Info</a><a href="${num ? `https://wa.me/${num}` : 'about.html'}">Help</a></nav>
  <div class="tools"><label class="find">${icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>')}<input placeholder="Search" aria-label="Search"><kbd>Ctrl K</kbd><div class="drop" hidden></div></label>
  <button id="theme" aria-label="Light or dark">${icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>')}</button>
  <a href="auth.html" aria-label="Account">${icon('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-10 16-10 16 0"/>')}</a>
  <span style="position:relative"><button id="bag" aria-label="Bag">${icon('<path d="M2 3h3l3 12h11l2-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>')}<span></span></button><div class="drop" hidden></div></span></div>`;
  root.dataset.theme = read('lne_theme') || 'light';
  nav.querySelector('#theme').onclick = () => save('lne_theme', root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark');
  const find = nav.querySelector('.find'), input = find.querySelector('input'), results = find.querySelector('.drop');
  find.hidden = !list.length;
  input.oninput = () => {
    const q = input.value.trim().toLowerCase();
    results.hidden = !q;
    results.innerHTML = list.filter(p => p.title.toLowerCase().includes(q)).map(p => `<a href="product.html?id=${p.id}">${p.title}</a>`).join('') || '<p>No artwork by that name.</p>';
  };
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); input.focus(); } });
  let bag = [];
  try { bag = JSON.parse(read('lne_bag')) || []; } catch {}
  const button = nav.querySelector('#bag'), panel = button.nextElementSibling;
  const draw = () => {
    button.querySelector('span').textContent = `(${bag.reduce((t, x) => t + x.qty, 0)})`;
    const text = 'Hello Samuel, I would like to order:\n' + bag.map(x => `${x.qty} x ${x.name}, ${x.price}`).join('\n') + '\n(before delivery)';
    panel.innerHTML = bag.length ? bag.map((x, i) => `<p>${x.qty} × ${x.name}<br>${x.price} <button data-i="${i}">Remove</button></p>`).join('') + (num ? `<a href="https://wa.me/${num}?text=${encodeURIComponent(text)}"><u>Order on WhatsApp</u></a>` : '<a href="index.html">Go to the shop to order</a>') : '<p>Your bag is empty.</p>';
  };
  button.onclick = () => panel.hidden = !panel.hidden;
  panel.onclick = e => { const i = e.target.dataset.i; if (i === undefined) return; e.stopPropagation(); bag.splice(i, 1); save('lne_bag', JSON.stringify(bag)); draw(); };
  const order = document.getElementById('order');
  if (order && !order.disabled) {
    const add = document.createElement('button');
    add.className = 'order';
    add.textContent = 'Add to bag';
    order.before(add);
    add.onclick = () => {
      const get = id => document.getElementById(id).textContent;
      bag.push({ name: `${get('title')} (${get('sizeName')}, ${get('frameName')})`, qty: +get('qty'), price: get('price') });
      save('lne_bag', JSON.stringify(bag)); draw(); panel.hidden = false;
    };
  }
  draw();
  dispatchEvent(new Event('resize'));
})();
