/* 한 브라우저 판: (1) 카탈로그 section-view 로 @main 절 전부 그려 줄·머리 끝 뽑기 (2) 앱 덤프 절 HTML 을 setContent 로 올려 같은 뽑기 → feat.json · node extract.cjs <port> */
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.APP_ROOT+'/node_modules/playwright');
const SP = process.env.SKEL_SP+'', CAT = process.env.SKEL_CAT;
const ids = fs.readdirSync(path.join(CAT, 'sections')).filter((f) => f.endsWith('@main.json')).map((f) => f.slice(0, -5)).sort();
const FEAT = fs.readFileSync(path.join(SP, 'feat.js'), 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 600, height: 1200 } });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 200)));
  await p.goto(`http://127.0.0.1:${process.argv[2]}/section-view.html?w=240&ids=${ids.join(',')}`);
  await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 180000 });
  const cat = await p.evaluate(([f]) => { const F = (0, eval)(f); return { result: document.body.dataset.result, err: document.getElementById('err').textContent,
    secs: [...document.querySelectorAll('#v > .sv')].map((el) => ({ id: el.dataset.sectionId, ...F(el, 'cat'), html: el.innerHTML })) }; }, [FEAT]);
  console.log(`cat ${cat.secs.length}/${ids.length} · err ${cat.err.trim().slice(0, 200)} · pageerror ${errs.length}`);
  const app = {};
  const hidOf = require('./hidlive.cjs');
  for (const f of fs.readdirSync(path.join(SP, 'dump')).filter((x) => x.endsWith('.json')).sort()) {
    const o = JSON.parse(fs.readFileSync(path.join(SP, 'dump', f), 'utf8'));
    app[o.block] = { sha: o.sha, label: o.label, alias: o.alias || '', secs: [...o.design.map((s) => ({ tab: 'design', sec: s.sec, ...s.feat, ...hidOf(s) })), ...o.component.map((s) => ({ tab: 'component', sec: s.sec, ...s.feat, ...hidOf(s) }))] };
  }
  /* 옛 덤프(카탈로그 app-dump · 60b03c5eb) = 읽기만 · 제 css 를 얹어 240 폭 패널 안에 올려 같은 뽑기 */
  const old = {}; const OD = path.join(CAT, 'app-dump'); const pg = await b.newPage({ viewport: { width: 600, height: 1200 } });
  const baseCss = fs.readFileSync(path.join(OD, 'app.css'), 'utf8');
  for (const f of fs.readdirSync(OD).filter((x) => x.endsWith('.json') && x !== 'index.json').sort()) {
    const o = JSON.parse(fs.readFileSync(path.join(OD, f), 'utf8'));
    const all = [...o.design.map((s) => ({ ...s, tab: 'design' })), ...o.component.map((s) => ({ ...s, tab: 'component' }))];
    await pg.setContent(`<style>${o.css || baseCss}</style><div id="panel-right" style="width:240px"><div class="panel-body">${all.map((s, i) => `<div class="w1" data-i="${i}">${s.html}</div>`).join('')}</div></div>`);
    const secs = await pg.evaluate(([f]) => { const F = (0, eval)(f); return [...document.querySelectorAll('.w1')].map((w) => { const s = w.firstElementChild; return { sec: s?.dataset.sec, ...F(s, 'old') }; }); }, [FEAT]);
    old[o.block] = { sha: o.sha, secs: secs.map((s, i) => ({ tab: all[i].tab, ...s })) };
  }
  console.log(`old ${Object.keys(old).length} 블럭`);
  /* 라벨 = 새 덤프 산 앱에서 잰 줄 라벨(글·잘림 · feat.js labs) */
  const LAB = {}; const page240 = (css, html) => `<style>${css}</style><style>html,body{margin:0}#panel-right{position:static;width:240px;height:auto}</style><div id="panel-right" class="panel"><div class="panel-body">${html}</div></div>`;
  for (const [blk, A] of Object.entries(app)) LAB[blk] = A.secs.filter((x) => x.doc).flatMap((x) => x.rows.filter((r) => r.vis).flatMap((r) => (r.labs || []).map((l) => ({ doc: x.doc, sec: x.sec, rid: r.rid, ...l, ctl: r.ctls || [] }))));
  /* 옛 패널 라벨 = 옛 덤프(60b03c5eb · 다섯 묶음 깃발 끔 = 옛 손코드) 에서 같은 조작 id 의 줄 라벨 */
  const OLDLAB = {};
  for (const f of fs.readdirSync(OD).filter((x) => x.endsWith('.json') && x !== 'index.json').sort()) {
    const o = JSON.parse(fs.readFileSync(path.join(OD, f), 'utf8')); const blk = o.block; if (!LAB[blk]) continue;
    const ids = [...new Set(LAB[blk].flatMap((l) => l.ctl.map((c) => c.id)).filter(Boolean))];
    await pg.setContent(page240(o.css || baseCss, [...o.design, ...o.component].map((s) => s.html).join('')));
    OLDLAB[blk] = await pg.evaluate((ids) => Object.fromEntries(ids.map((id) => { const e = document.getElementById(id); if (!e) return [id, null];
      const row = e.closest('.prop-row, .lrow, .prop-field, .ui-s2-cell, .prop-color-row, .prop-icon-input') || e.parentElement;
      const lab = row?.querySelector('.prop-label, .prop-field-label, .labtxt, .prop-xy-label')?.textContent.trim() || '';
      return [id, { lab, aria: e.getAttribute('aria-label') || '', title: e.getAttribute('title') || '', std: !!e.closest('.prop-std') }]; }).filter(([, v]) => v)), ids);
  }
  fs.writeFileSync(path.join(SP, 'labels.json'), JSON.stringify({ LAB, OLDLAB }));
  console.log(`라벨 ${Object.values(LAB).reduce((n, x) => n + x.length, 0)} · 옛 라벨 블럭 ${Object.keys(OLDLAB).length}`);
  fs.writeFileSync(path.join(SP, 'feat.json'), JSON.stringify({ ids, cat, app, old, pageerrors: errs }));
  console.log(`app ${Object.keys(app).length} 블럭 뽑음`);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
