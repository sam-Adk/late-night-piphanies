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