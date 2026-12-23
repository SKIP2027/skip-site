/* SKIP — members page */
(function () {
  'use strict';
  const members = window.SKIP_MEMBERS || [];
  const grid = document.getElementById('grid');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const key = (tag) => tag.toLowerCase();

  function meta(m) {
    const ja = [m.faculty && m.faculty.ja, m.year && `${m.year}年`, m.role && m.role.ja].filter(Boolean).join('・');
    const en = [m.faculty && m.faculty.en, m.year && `Year ${m.year}`, m.role && m.role.en].filter(Boolean).join(' · ');
    if (!ja && !en) return '';
    return `<p class="member-meta"><span class="ja">${esc(ja)}</span><span class="en">${esc(en || ja)}</span></p>`;
  }

  const CLOTH = ['red', 'gold', 'green', 'blue', 'pink', 'sky', 'navy'];
  grid.innerHTML = members.map((m, i) => `
    <li class="member" data-tags="${esc(m.tags.map(key).join('|'))}">
      <div class="member-photo field f-${CLOTH[(i * 3) % CLOTH.length]}"><span><img src="assets/members/${esc(m.photo)}" alt="${esc(m.name)}" loading="${i < 8 ? 'eager' : 'lazy'}" width="576" height="720"></span></div>
      <h2>${esc(m.name)}</h2>
      ${meta(m)}
      <ul class="tags">${m.tags.map((tag) => `<li><button type="button" aria-pressed="false" data-tag="${esc(key(tag))}">#${esc(tag)}</button></li>`).join('')}</ul>
    </li>`).join('');

  const cards = [...grid.children];
  window.SKIP_REVEAL(grid.querySelectorAll('.member-photo'));
  const bar = document.getElementById('filter');
  let active = null;
  let last = null; // focus goes back here after clearing

  function apply(tag, label) {
    active = tag;
    let n = 0;
    for (const c of cards) {
      const hit = !tag || c.dataset.tags.split('|').includes(tag);
      c.classList.toggle('dim', !hit);
      if (hit) n++;
    }
    grid.querySelectorAll('button[data-tag]').forEach((b) => {
      const on = !!tag && b.dataset.tag === tag;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    bar.classList.toggle('on', !!tag);
    bar.setAttribute('aria-hidden', String(!tag));
    if (tag) {
      document.getElementById('filterTag').textContent = `#${label}`;
      document.getElementById('filterCount').innerHTML = `<span class="ja">${n}人</span><span class="en">${n} ${n === 1 ? 'member' : 'members'}</span>`;
    }
  }
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tag]');
    if (!b) return;
    last = b;
    if (active === b.dataset.tag) apply(null);
    else apply(b.dataset.tag, b.textContent.slice(1));
  });
  document.getElementById('filterClear').addEventListener('click', () => { apply(null); if (last) last.focus({ preventScroll: true }); });
})();
