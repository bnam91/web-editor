/* png-export-srgb-profile-338-f8.dom.spec.js — #338 PNG-EXPORT-NO-SRGB-PROFILE-01 · 빨 = imac-탑-f8 · 고침 = imac-탑-f7 · 바탕 train aefbd420d
 *   원문: PNG 내보내기 파일에 색 프로필 이름(sRGB) 없음 — 색값은 맞음(#298 재검증 60,255,1) · JPG 는 sRGB 붙음
 *   근거 = hub-0915/298-recheck-실앱채점2/QA-298-recheck-실앱채점2.md (Pillow im.info['icc_profile'] · sips) PNG «없음(<nil>)» · JPG «sRGB»
 *   자: 진짜 exportSection(sec,'png'|'jpg',860) → triggerDownload 가 만든 Blob 을 createObjectURL 가로채 바이트로 받음
 *       캡처 = main.js capture-section-cdp 흉내(export-width-1000-upscale installCdpCapture 와 같은 손)
 *       ⛔sRGB 판 헤드리스라 CDP 원본엔 iCCP 가 없음(T5-12 C4) = 지금 실앱 sRGB 화면 판과 같은 꼴
 *   P1 ★PNG 파일 = IDAT 앞에 iCCP 청크 · 풀어 낸 ICC 안에 «sRGB» 이름 (지금 빨: iCCP 0)
 *   P2 [대조 · 자 확인] JPG 파일 = APP2 ICC_PROFILE 있음 · 안에 «sRGB» (원문 «JPG 는 sRGB 붙음» 이 이 자로 잡히나)
 *   P3 [대조 · 색값 그대로] PNG 픽셀 가운데 = 860 dataURL(returnDataUrl) 같은 자리 ±0 — 꼬리표 붙이다 색 숫자 안 바뀜
 *   P4 ★(덧 · 탑 261217 · 실앱 ✘ 2/2 미카사 CDP c2 train db305b57f · 근거 hub-0915/mikasa/QA-u338-미카사.md d0b17622)
 *      실앱(일렉트론 43.8.6) 빈 1×1 캔버스 toBlob jpeg 엔 APP2 가 없다(헤드리스 크로미움엔 있음 → P1 만 초).
 *      스텁 = 1×1 캔버스의 toBlob jpeg 결과에서 APP2 조각만 뺌(그 밖 캔버스·꼴은 손 0) → 그래도 PNG 파일 = iCCP(sRGB)
 *      [전제] 스텁이 정말 APP2 0 인 1×1 JPG 를 낸다(스텁 자 확인) · 프로필을 어디서 얻을지는 고칠 손 몫(1×1 JPG 를 안 써도 초)
 *   P5 ★(지디 261217) 조용히 빈손 0 — P4 꼴에서 PNG 에 iCCP 가 없으면 콘솔 경고(sRGB·iCCP·ICC·꼬리표 낱말) 한 줄은 있어야
 *   P5b [지킴] CompressionStream 없음 = 파일은 원본으로 나감 + (꼬리표 없으면) 경고 한 줄 · 지금도 초(catch 경고) — 고침이 이 길을 조용히 만들지 않게
 *   실행: npx playwright test --config=tests/dom/playwright.dom.config.js png-export-srgb-profile-338 */
const { test, expect } = require('@playwright/test');
const zlib = require('zlib');
const { bootApp } = require('./_root-harness.js');

async function installCdpCapture(page) {
  const cdp = await page.context().newCDPSession(page);
  await page.exposeFunction('__cdpShot', async ({ x = 0, y = 0, width, height, scale = 1 }) => {
    const s = Number(scale); const clipScale = (s > 0 && s <= 4) ? s : 1;
    const r = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.round(x), y: Math.round(y), width: Math.ceil(width), height: Math.ceil(height), scale: clipScale }, captureBeyondViewport: true, fromSurface: true });
    return r.data;
  });
  await page.evaluate(() => {
    const old = window.electronAPI;
    window.electronAPI = new Proxy({}, { get: (t, k) => (k === 'captureSectionCdp' ? (o) => window.__cdpShot(o) : old && old[k]) });
    window.__blobs = [];
    const orig = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (b) => { window.__blobs.push(b); return orig(b); };
  });
}
async function buildFixture(page) {
  await page.evaluate(() => {
    document.getElementById('canvas').innerHTML = `
      <div class="section-block" id="x338" data-section="1" data-name="S338" style="background-color:#ffffff">
        <div class="section-inner" style="padding-left:32px;padding-right:32px">
          <div class="row"><div style="width:796px;height:300px;background:#3DFE04"></div></div>
        </div>
      </div>`;
  });
}
/* 섹션 하나를 진짜 내보내기 → 떨어진 파일 바이트(배열) · 와 dataURL 가운데 픽셀 */
async function exportBytes(page, fmt) {
  return page.evaluate(async (fmt) => {
    window.__blobs.length = 0;
    await window.exportSection(document.getElementById('x338'), fmt, 860, { gate: false });
    const b = window.__blobs.find((x) => x instanceof Blob);
    if (!b) return { err: 'blob 0', n: window.__blobs.length };
    return { type: b.type, bytes: [...new Uint8Array(await b.arrayBuffer())] };
  }, fmt);
}
const pngChunks = (u) => { const out = []; for (let o = 8; o + 8 <= u.length;) { const n = u.readUInt32BE(o), t = u.toString('latin1', o + 4, o + 8); out.push({ t, o, n }); if (t === 'IEND') break; o += 12 + n; } return out; };
const iccOfPng = (u) => {
  const c = pngChunks(u).find((x) => x.t === 'iCCP');
  if (!c) return null;
  const d = u.subarray(c.o + 8, c.o + 8 + c.n), z = d.indexOf(0);   // 이름\0 · 압축법 1B · zlib
  return { name: d.toString('latin1', 0, z), icc: zlib.inflateSync(d.subarray(z + 2)) };
};
const iccOfJpg = (u) => {   // APP2 'ICC_PROFILE\0' 조각들 이음
  const parts = [];
  for (let o = 2; o + 4 <= u.length && u[o] === 0xFF;) {
    const m = u[o + 1], len = u.readUInt16BE(o + 2);
    if (m === 0xDA) break;
    if (m === 0xE2 && u.toString('latin1', o + 4, o + 16) === 'ICC_PROFILE\0') parts.push(u.subarray(o + 18, o + 2 + len));
    o += 2 + len;
  }
  return parts.length ? Buffer.concat(parts) : null;
};
const saysSrgb = (icc) => /sRGB/.test(icc.toString('latin1')) || /s\0R\0G\0B/.test(icc.toString('latin1'));

/* 실앱(일렉트론 43.8.6) 꼴 스텁 — «APP2 없는 jpeg 인코더»: 1×1 캔버스 toBlob jpeg 결과에서 APP2(e2) 세그먼트만 걷음(그 밖 캔버스·꼴 손 0) */
const stubNoApp2 = (page) => page.evaluate(() => {
    const orig = HTMLCanvasElement.prototype.toBlob;
    window.__stub338 = 0;
    HTMLCanvasElement.prototype.toBlob = function (cb, type, q) {
      if (!(this.width === 1 && this.height === 1 && /jpe?g/.test(String(type)))) return orig.call(this, cb, type, q);
      window.__stub338++;
      return orig.call(this, async (b) => {
        if (!b) return cb(b);
        const u = new Uint8Array(await b.arrayBuffer()), keep = [u.subarray(0, 2)];
        let o = 2;
        for (; o + 4 <= u.length && u[o] === 0xFF;) { const m = u[o + 1], len = (u[o + 2] << 8) | u[o + 3]; if (m === 0xDA) break; if (m !== 0xE2) keep.push(u.subarray(o, o + 2 + len)); o += 2 + len; }
        keep.push(u.subarray(o));
        cb(new Blob(keep, { type: b.type }));
      }, type, q);
    };
});
const warns338 = (page) => { const w = []; page.on('console', (m) => { if (m.type() === 'warning' && /sRGB|iCCP|ICC|꼬리표/.test(m.text())) w.push(m.text()); }); return w; };

test.describe('#338 PNG 내보내기 sRGB 꼬리표', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 900 });
    page.__errs = await bootApp(page);
    await installCdpCapture(page);
    await buildFixture(page);
  });

  test('P1 ★PNG 파일 = IDAT 앞 iCCP · ICC 안에 sRGB', async ({ page }) => {
    const r = await exportBytes(page, 'png');
    expect(r.err, `[전제] 파일 blob 잡힘 ${JSON.stringify(r).slice(0, 200)}`).toBeUndefined();
    const u = Buffer.from(r.bytes);
    expect(u.toString('latin1', 1, 4), '[전제] PNG 파일').toBe('PNG');
    const ch = pngChunks(u).map((c) => c.t);
    const ii = ch.indexOf('iCCP'), di = ch.indexOf('IDAT');
    expect(ii >= 0 && ii < di, `★#338 PNG 에 iCCP 가 IDAT 앞에 있어야 · 실제 청크 ${ch.join(',')}`).toBe(true);
    const p = iccOfPng(u);
    expect(saysSrgb(p.icc), `★#338 iCCP 프로필이 sRGB · 이름 «${p.name}» · ICC ${p.icc.length}B`).toBe(true);
    expect(page.__errs, page.__errs.join('\n')).toEqual([]);
  });

  test('P4 ★실앱 꼴 — 1×1 JPG 에 APP2 없어도 PNG 파일 = iCCP(sRGB)', async ({ page }) => {
    await stubNoApp2(page);
    const pre = await page.evaluate(async () => {   // [전제] 스텁 자 확인 — 1×1 JPG 에 APP2 0 · 그래도 JPG 꼴
      const c = document.createElement('canvas'); c.width = c.height = 1;
      const u = new Uint8Array(await (await new Promise((r) => c.toBlob(r, 'image/jpeg'))).arrayBuffer()), segs = [];
      for (let o = 2; o + 4 <= u.length && u[o] === 0xFF;) { const m = u[o + 1]; segs.push(m.toString(16)); if (m === 0xDA) break; o += 2 + ((u[o + 2] << 8) | u[o + 3]); }
      return { soi: [u[0], u[1]], segs };
    });
    expect(pre.soi, `[전제] 스텁 1×1 = JPG ${JSON.stringify(pre)}`).toEqual([0xFF, 0xD8]);
    expect(pre.segs.includes('e2'), `[전제] 스텁 1×1 JPG = APP2 0(실앱 꼴) ${pre.segs.join(',')}`).toBe(false);
    const r = await exportBytes(page, 'png');
    expect(r.err, `[전제] 파일 blob 잡힘 ${JSON.stringify(r).slice(0, 200)}`).toBeUndefined();
    const u = Buffer.from(r.bytes);
    expect(u.toString('latin1', 1, 4), '[전제] PNG 파일').toBe('PNG');
    const ch = pngChunks(u).map((c) => c.t);
    const ii = ch.indexOf('iCCP'), di = ch.indexOf('IDAT');
    expect(ii >= 0 && ii < di, `★#338 실앱 꼴(1×1 JPG APP2 0)에서도 PNG iCCP 가 IDAT 앞 · 실제 청크 ${ch.join(',')} · 스텁 탄 수 ${await page.evaluate(() => window.__stub338)}`).toBe(true);
    const p = iccOfPng(u);
    expect(saysSrgb(p.icc), `★#338 iCCP 프로필이 sRGB · 이름 «${p.name}» · ICC ${p.icc.length}B`).toBe(true);
    expect(page.__errs, page.__errs.join('\n')).toEqual([]);
  });

  test('P5 ★조용히 빈손 0 — 실앱 꼴에서 PNG 에 iCCP 가 없으면 콘솔 경고 한 줄(지디 261217)', async ({ page }) => {
    const w = warns338(page);
    await stubNoApp2(page);
    const r = await exportBytes(page, 'png');
    expect(r.err, `[전제] 파일 blob 잡힘 ${JSON.stringify(r).slice(0, 200)}`).toBeUndefined();
    const has = pngChunks(Buffer.from(r.bytes)).some((c) => c.t === 'iCCP');
    expect(has || w.length > 0, `★#338 꼬리표 0 인데 경고도 0 = 조용히 빈손 · iCCP ${has} · 경고 ${JSON.stringify(w)}`).toBe(true);
  });

  test('P5b [지킴] 꼬리표 못 붙임(CompressionStream 없음) = 파일은 나감(원본) + 콘솔 경고 한 줄', async ({ page }) => {
    const w = warns338(page);
    await page.evaluate(() => { window.CompressionStream = undefined; });
    const r = await exportBytes(page, 'png');
    expect(r.err, `[지킴] 파일은 나감 ${JSON.stringify(r).slice(0, 200)}`).toBeUndefined();
    const u = Buffer.from(r.bytes);
    expect(u.toString('latin1', 1, 4), '[지킴] PNG 파일').toBe('PNG');
    const has = pngChunks(u).some((c) => c.t === 'iCCP');
    expect(has || w.length > 0, `[지킴] 꼬리표 없으면 경고 · iCCP ${has} · 경고 ${JSON.stringify(w)}`).toBe(true);
  });

  test('P2 [대조 · 자] JPG 파일 = APP2 ICC 에 sRGB (원문 «JPG 는 sRGB 붙음»)', async ({ page }) => {
    const r = await exportBytes(page, 'jpg');
    expect(r.err, `[전제] 파일 blob 잡힘 ${JSON.stringify(r).slice(0, 200)}`).toBeUndefined();
    const u = Buffer.from(r.bytes);
    expect([u[0], u[1]], '[전제] JPG 파일').toEqual([0xFF, 0xD8]);
    const icc = iccOfJpg(u);
    expect(!!icc && saysSrgb(icc), `[대조] JPG ICC sRGB · ICC ${icc ? icc.length : 0}B`).toBe(true);
  });

  test('P3 [대조 · 색값] PNG 파일 가운데 픽셀 = 860 dataURL 과 같음', async ({ page }) => {
    const px = await page.evaluate(async () => {
      const at = async (src) => { const im = new Image(); im.src = src; await im.decode();
        const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
        const g = c.getContext('2d'); g.drawImage(im, 0, 0); return { w: c.width, h: c.height, p: [...g.getImageData(c.width >> 1, c.height >> 1, 1, 1).data].slice(0, 3) }; };
      const ref = await at(await window.exportSection(document.getElementById('x338'), 'png', 860, { returnDataUrl: true }));
      window.__blobs.length = 0;
      await window.exportSection(document.getElementById('x338'), 'png', 860, { gate: false });
      const b = window.__blobs.find((x) => x instanceof Blob);
      return { ref, file: b ? await at(URL.createObjectURL(b)) : null };
    });
    expect(px.file, '[전제] 파일 blob 잡힘').not.toBeNull();
    expect(px.file, `[대조] 크기·색 그대로 ${JSON.stringify(px)}`).toEqual(px.ref);
  });
});
