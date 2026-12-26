/* 절 하나 → 뽑기(브라우저 안 · eval 로 씀) · side = 'cat' | 'app' · 보임 = 그려진 상자 있고 visibility 안 숨김 */
((root, side) => {
  const vis = (e) => { if (!e || getComputedStyle(e).visibility === 'hidden') return false; if (side === 'old') return e.getClientRects().length > 0; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };   /* old = 옛 덤프 오프라인 그림(넓이 0 으로 잼) → 상자 있음만 */
  const sig = (b) => { const d = [...b.querySelectorAll('svg path, svg rect, svg circle, svg line, svg polyline')].map((e) => e.getAttribute('d') || e.tagName + (e.getAttribute('x') || '') + (e.getAttribute('cx') || '') + (e.getAttribute('points') || '')).join('|');
    return { id: b.id || '', cls: String(b.className?.baseVal ?? b.className ?? ''), aria: b.getAttribute('aria-label') || '', title: b.getAttribute('title') || '', text: d ? '' : b.textContent.trim().slice(0, 20), d: d.slice(0, 160) }; };
  let head;
  if (side === 'cat') head = root.querySelector('.lrow.issec');
  else if (root.classList.contains('prop-sec-part')) head = root.closest('.prop-sec-group')?.querySelector(':scope > .prop-sec-head, :scope > .prop-section-title-row');
  else if (root.classList.contains('prop-kind-band')) head = root.querySelector(':scope > .prop-kind-band-tools');
  else head = root.querySelector(':scope > .prop-sec-head, :scope > .prop-section-title-row');
  const ends = head ? [...head.querySelectorAll(side === 'cat' ? '.eb.secb button, .eb.secb [data-part]' : 'button, [data-part="end-slot"]')].filter((b, i, a) => !a.some((x) => x !== b && x.contains(b))).filter(vis).map(sig) : [];
  const rows = [...root.querySelectorAll('[data-rid]')].filter((r) => r.dataset.rid !== 'head').map((r) => {
    const look = r.querySelector(':scope > .look') || r.querySelector('.look');
    const grids = look ? [...look.children].filter((c) => !c.classList.contains('idline') && vis(c)).map((c) => ({ col: c.style.gridColumn || '', tpl: c.style.gridTemplateColumns || '', cls: String(c.className || ''), ks: [...c.querySelectorAll('.slot[data-k]')].map((s) => s.dataset.k.split(':').pop()) })) : [];
    const slots = [...r.querySelectorAll('.slot[data-k]')].filter((s) => s.closest('[data-rid]') === r).map((s) => ({ k: s.dataset.k.split(':').pop(), vis: vis(s), empty: 'stdEmpty' in s.dataset, dim: s.dataset.stdDim || '', skel: 'stdSkel' in s.dataset, kids: s.children.length, ctl: [...s.querySelectorAll('input,select,button,textarea')].filter(vis).length, ids: [...s.querySelectorAll('[id]')].slice(0, 3).map((e) => e.id) }));
    const first = look?.firstElementChild;
    return { rid: r.dataset.rid, vis: vis(r), mod: r.dataset.mod || '', parent: r.parentElement?.closest('[data-rid]')?.dataset.rid || '', keepOld: 'stdKeepOld' in r.dataset, whole: 'stdWhole' in r.dataset, empty: 'stdEmpty' in r.dataset, dim: r.dataset.stdDim || '',
      grids, slots, wholeFirst: first ? (first.id || String(first.className || '') || first.tagName) : '', labs: [...r.querySelectorAll('.labtxt, .prop-label, .prop-field-label')].filter((e) => e.closest('[data-rid]') === r && vis(e) && e.textContent.trim()).map((e) => { const bx = e.closest('.toplab') || e; return { text: e.textContent.trim(), sw: e.scrollWidth, cw: e.clientWidth, trunc: e.scrollWidth > e.clientWidth + 1 || bx.scrollWidth > bx.clientWidth + 1 }; }),
      btns: [...r.querySelectorAll('button, option:checked')].filter((e) => e.closest('[data-rid]') === r && (e.tagName === 'OPTION' || vis(e)) && e.textContent.trim() && !/^[+−\-×✕↺#⋯…]$/.test(e.textContent.trim())).map((e) => ({ id: e.id || e.closest('[id]')?.id || '', tag: e.tagName, text: e.textContent.trim().replace(/\s+/g, ' ').slice(0, 60), sw: e.scrollWidth, cw: e.clientWidth, trunc: e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 1 })),
      ctls: [...r.querySelectorAll('input,select,button,textarea')].slice(0, 3).map((c) => ({ id: c.id, aria: c.getAttribute('aria-label') || '', title: c.getAttribute('title') || '' })) };
  });
  const rest = [...root.querySelectorAll('.prop-std-rest')].flatMap((x) => [...x.children]).filter(vis).map((c) => ({ id: c.id || '', cls: String(c.className || '').slice(0, 60), ctl: [...c.querySelectorAll('input,select,button,textarea')].filter(vis).length, txt: c.textContent.trim().replace(/\s+/g, ' ').slice(0, 50) }));
  const hasStd = !!root.querySelector('.prop-std');
  return { ends, rows, rest, hasStd, ctl: [...root.querySelectorAll('input,select,button,textarea')].filter(vis).length, doc: root.dataset?.stdDoc || '', form: root.dataset?.stdForm || '', comp: 'stdCompSec' in (root.dataset || {}),
    oldLabels: hasStd ? [] : [...root.querySelectorAll('.prop-label, .prop-field-label, .labtxt')].filter(vis).map((e) => e.textContent.trim()).filter(Boolean).slice(0, 20) };
})
