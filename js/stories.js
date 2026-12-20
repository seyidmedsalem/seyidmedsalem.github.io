/* Page « Comment je résous les problèmes » : sommaire + une étude en 10 parties par décision technique. */
(function () {
  const A = window.APP, K = window.CONTENT, box = document.getElementById('stories'), toc = document.getElementById('stToc');
  if (!A || !box || !K.stories) return;
  const { t, L, esc } = A;
  const GH = 'https://github.com/seyidmedsalem/';
  function proj(id) { return (K.projects || []).find(p => p.id === id); }
  function draw() {
    toc.innerHTML = '<ol>' + K.stories.map((s, i) => `<li><a href="#${s.id}"><b>${String(i + 1).padStart(2, '0')}</b> ${esc(L(s.t))}</a></li>`).join('') + '</ol>';
    box.innerHTML = K.stories.map((s, i) => {
      const p = proj(s.proj);
      const parts = K.storyParts.map(([k, lab], j) => {
        let body;
        if (k === 'code') body = `<pre class="code" dir="ltr" tabindex="0"><code>${esc(s.code)}</code></pre><p class="small">${esc(t('st.codeNote'))}</p>`;
        else if (k === 'check') body = `<p>${esc(t('st.files'))}</p><ul class="st-files" dir="ltr">${s.files.map(f => `<li><a href="${GH}${s.repo}/${f.endsWith('/') ? 'tree' : 'blob'}/main/${f}">${esc(s.repo + '/' + f)}</a></li>`).join('')}</ul>`;
        else body = `<p>${esc(L(s[k]))}</p>`;
        return `<section class="st-part st-${k}"><h3><span aria-hidden="true">${j + 1}</span>${esc(L(lab))}</h3>${body}</section>`;
      });
      return `<article class="story glass" id="${s.id}" aria-labelledby="${s.id}-h">
        <header class="st-head"><span class="small">${esc(L(s.tag))}</span><h2 id="${s.id}-h"><span class="st-n">${String(i + 1).padStart(2, '0')}</span>${esc(L(s.t))}</h2>
        <p class="st-meta"><span class="tag-real small">${esc(t('st.realShort'))}</span>${p ? `<a href="/projets/${p.slug}/">${esc(t('st.proj'))} : ${esc(L(p.t))}</a>` : ''}<a href="${GH}${s.repo}">${esc(t('m.codeBtn'))} ↗</a></p></header>
        <div class="st-parts">${parts.slice(0, 2).join('')}</div>
        <details class="st-more"><summary>${esc(t('st.more'))}</summary><div class="st-parts">${parts.slice(2).join('')}</div></details></article>`;
    }).join('');
    openHash();
  }
  function openHash() {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    if (!el || !el.classList.contains('story')) return;
    const d = el.querySelector('.st-more'); if (d) d.open = true;
    el.scrollIntoView();
  }
  window.addEventListener('hashchange', openHash);
  A.onLang(draw); draw();
})();
