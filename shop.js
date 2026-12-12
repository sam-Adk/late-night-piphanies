const WHATSAPP = '254743355434'; // CHANGE THIS: your number, 254..., no + or spaces
const $ = id => document.getElementById(id);
const ksh = n => 'KSh ' + n.toLocaleString('en-KE');
const wa = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const card = p => `<a class="card" href="product.html?id=${p.id}"><img src="${p.img}" alt="${p.title}" loading="lazy"><h4>${p.title}</h4><span>${p.sold ? 'Sold out' : ksh(p.priceBase)}</span></a>`;

$('year').textContent = new Date().getFullYear();
$('help').href = wa('Hello Samuel, I have a question.');

if ($('search')) {
  const draw = () => {
    const q = $('search').value.toLowerCase();
    $('grid').innerHTML = products.filter(p => p.title.toLowerCase().includes(q)).map(card).join('') || '<p>No artwork by that name. Try another word.</p>';
  };
  $('search').oninput = draw;
  draw();
}

if ($('order')) {
  const id = new URLSearchParams(location.search).get('id');
  const p = products.find(x => x.id === id) || products[0];
  const extra = { A5: 0, A4: 0, A3: 1200, A2: 2900, Unframed: 0, Framed: 1800 };
  const pick = { size: 'A4', frame: 'Unframed' };
  let qty = 1;
  const total = () => (p.priceBase + extra[pick.size] + extra[pick.frame]) * qty;
  const update = () => {
    $('price').textContent = ksh(total());
    $('qty').textContent = qty;
    for (const key in pick) {
      $(key + 'Name').textContent = pick[key];
      [...$(key).children].forEach(b => b.setAttribute('aria-pressed', b.textContent === pick[key]));
    }
  };
  const chips = (key, values) => values.forEach(v => {
    const b = document.createElement('button');
    b.textContent = v;
    b.onclick = () => { pick[key] = v; update(); };
    $(key).append(b);
  });
  chips('size', ['A5', 'A4', 'A3', 'A2']);
  chips('frame', ['Unframed', 'Framed']);
  $('img').src = p.img;
  $('img').alt = $('title').textContent = p.title;
  $('desc').textContent = p.desc;
  $('minus').onclick = () => { qty = Math.max(1, qty - 1); update(); };
  $('plus').onclick = () => { qty = Math.min(10, qty + 1); update(); };
  if (p.sold) { $('order').disabled = true; $('order').textContent = 'Sold out'; }
  $('order').onclick = () => location.href = wa(
    `Hello Samuel, I would like to order:\n${p.title}\nSize: ${pick.size}\nFrame: ${pick.frame}\nQuantity: ${qty}\nTotal: ${ksh(total())} (before delivery)`);
  $('grid').innerHTML = products.filter(x => x !== p && !x.sold).sort(() => Math.random() - .5).slice(0, 4).map(card).join('');
  update();
}
if ($('commission')) $('commission').href = wa('Hello Samuel, I would like to commission a piece.');