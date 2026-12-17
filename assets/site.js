// Theme toggle (initial theme is set by the inline script in <head>)
(function () {
  var btn = document.getElementById('theme-toggle');
  if (!btn) return;
  var root = document.documentElement;
  function sync() {
    var dark = root.getAttribute('data-theme') === 'dark';
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    var meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta) meta.setAttribute('content', dark ? '#0d1117' : '#fafaf8');
  }
  btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    sync();
  });
  sync();
})();

// Open-source cards, rendered from data/open-source.json
(function () {
  var mount = document.getElementById('oss-list');
  if (!mount || !window.fetch) return;

  var ICON_GH = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function safeUrl(u) {
    return typeof u === 'string' && /^(https:\/\/|assets\/)/.test(u) ? u : null;
  }

  function media(p) {
    var d = p.demo;
    var box = el('div', 'oss__media');
    var url = d && safeUrl(d.url);
    if (url && (d.type === 'gif' || d.type === 'image')) {
      var img = el('img');
      img.src = url; img.alt = d.alt || (p.title + ' demo'); img.loading = 'lazy'; img.decoding = 'async';
      if (d.width && d.height) { img.width = d.width; img.height = d.height; }
      box.classList.add('oss__media--filled');
      box.appendChild(img);
    } else if (url && d.type === 'video' && /\.(mp4|webm)$/i.test(url)) {
      var v = el('video');
      v.src = url; v.controls = true; v.playsInline = true; v.preload = 'none';
      var poster = safeUrl(d.poster); if (poster) v.poster = poster;
      if (d.width && d.height) { v.width = d.width; v.height = d.height; }
      v.setAttribute('aria-label', d.alt || (p.title + ' demo video'));
      box.classList.add('oss__media--filled');
      box.appendChild(v);
    } else {
      box.textContent = 'Demo coming soon';
    }
    return box;
  }

  function card(p) {
    var c = el('article', 'card');
    var top = el('div', 'card__top');
    top.appendChild(el('h3', 'card__title', p.title));
    top.appendChild(el('span', 'badge', p.published ? 'Public' : 'In progress'));
    c.appendChild(top);
    var m = media(p);
    if (p.demo && p.demo.caption && m.classList.contains('oss__media--filled')) {
      var fig = el('figure', 'oss__figure');
      fig.appendChild(m);
      fig.appendChild(el('figcaption', 'oss__caption', p.demo.caption));
      c.appendChild(fig);
    } else {
      c.appendChild(m);
    }
    c.appendChild(el('p', 'card__summary', p.summary));

    var tags = el('ul', 'tags');
    (p.stack || []).forEach(function (s) { var li = el('li', 'tag', s); tags.appendChild(li); });
    c.appendChild(tags);

    var foot = el('div', 'card__footer oss__links');
    var repo = safeUrl(p.repo);
    if (repo && p.published) {
      var a = el('a'); a.href = repo; a.innerHTML = ICON_GH; a.appendChild(document.createTextNode(' Repository'));
      a.setAttribute('aria-label', p.title + ' repository on GitHub');
      foot.appendChild(a);
    } else {
      var s = el('span', 'oss__pending'); s.innerHTML = ICON_GH;
      s.appendChild(document.createTextNode(' ' + p.name + ' · repo opening soon'));
      foot.appendChild(s);
    }
    var demoUrl = p.demo && safeUrl(p.demo.url);
    if (demoUrl && (p.demo.type === 'link' || p.demo.type === 'video')) {
      var d = el('a'); d.href = demoUrl; d.innerHTML = ICON_PLAY; d.appendChild(document.createTextNode(' Watch demo'));
      d.setAttribute('aria-label', 'Watch the ' + p.title + ' demo');
      foot.appendChild(d);
    }
    c.appendChild(foot);
    return c;
  }

  fetch('data/open-source.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var frag = document.createDocumentFragment();
      (data.projects || []).forEach(function (p) { frag.appendChild(card(p)); });
      mount.replaceChildren(frag);
      mount.setAttribute('aria-busy', 'false');
    })
    .catch(function () { mount.setAttribute('aria-busy', 'false'); });
})();
