/* SKIP — members page */
(function () {
  'use strict';
  const members = window.SKIP_MEMBERS || [];
  const grid = document.getElementById('grid');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const key = (tag) => tag.toLowerCase();
  const SHOW = window.matchMedia('(max-width: 480px)').matches ? 3 : 4; // tags shown before "+N"

  function meta(m) {
    const ja = [m.role && m.role.ja, m.faculty && m.faculty.ja, m.year && `${m.year}年`].filter(Boolean).join('・');
    const en = [m.role && m.role.en, m.faculty && m.faculty.en, m.year && `Year ${m.year}`].filter(Boolean).join(' · ');
    if (!ja && !en) return '';
    return `<p class="member-meta"><span class="ja">${esc(ja)}</span><span class="en">${esc(en || ja)}</span></p>`;
  }
  function tags(m) {
    const fold = m.tags.length > SHOW + 1; // never hide just one tag behind "+1"
    const items = m.tags.map((tag, i) => `<li${fold && i >= SHOW ? ' class="extra"' : ''}><button type="button" data-tag="${esc(key(tag))}">#${esc(tag)}</button></li>`);
    const rest = m.tags.length - SHOW;
    if (fold) items.push(`<li class="more-li"><button type="button" class="more" aria-expanded="false" aria-label="${rest} more ${rest === 1 ? 'tag' : 'tags'} / 残り${rest}件のタグ">+${rest}</button></li>`);
    return `<ul class="tags">${items.join('')}</ul>`;
  }

  grid.innerHTML = members.map((m, i) => `
    <li class="member" data-tags="${esc(m.tags.map(key).join('|'))}">
      <div class="member-photo"><img src="assets/members/${esc(m.photo)}" alt="${esc(m.name)}" loading="${i < 10 ? 'eager' : 'lazy'}" width="576" height="720"></div>
      <h2>${esc(m.name)}</h2>
      ${meta(m)}
      ${tags(m)}
    </li>`).join('');

  const metaLine = document.getElementById('teamMeta');
  if (metaLine) metaLine.innerHTML = `<span class="ja">${members.length}人 · ハッシュタグで絞り込めます</span><span class="en">${members.length} members · Tap a hashtag to filter</span>`;

  const cards = [...grid.children];
  const bar = document.getElementById('filter');
  let active = null;
  let lastTag = null; // where focus returns after clearing

  function apply(tag, label) {
    active = tag;
    let n = 0;
    for (const c of cards) {
      const hit = !tag || c.dataset.tags.split('|').includes(tag);
      c.classList.toggle('dim', !hit);
      if (hit) {
        n++;
        // show the matching tag even if it sits behind "+N"
        if (tag && c.querySelector(`.extra button[data-tag="${CSS.escape(tag)}"]`)) c.classList.add('expanded');
      }
    }
    grid.querySelectorAll('button[data-tag]').forEach((b) => b.classList.toggle('on', !!tag && b.dataset.tag === tag));
    bar.classList.toggle('on', !!tag);
    bar.setAttribute('aria-hidden', String(!tag));
    if (tag) {
      document.getElementById('filterTag').textContent = `#${label}`;
      document.getElementById('filterCount').innerHTML = `· <span class="ja">${n}人</span><span class="en">${n} ${n === 1 ? 'member' : 'members'}</span>`;
    }
  }
  grid.addEventListener('click', (e) => {
    const more = e.target.closest('.more');
    if (more) {
      const card = more.closest('.member');
      card.classList.add('expanded');
      more.setAttribute('aria-expanded', 'true');
      const first = card.querySelector('.extra button');
      if (first) first.focus();
      return;
    }
    const b = e.target.closest('button[data-tag]');
    if (!b) return;
    lastTag = b;
    if (active === b.dataset.tag) apply(null);
    else apply(b.dataset.tag, b.textContent.slice(1));
  });
  document.getElementById('filterClear').addEventListener('click', () => {
    apply(null);
    if (lastTag && lastTag.isConnected) lastTag.focus({ preventScroll: true });
  });
})();
