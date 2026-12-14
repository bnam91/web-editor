/* export-p3-icc-t5-12-f4.dom.spec.js — T5-12(#298 · 지디 판 · 탑 261215) 섹션 내보내기 초록 칙칙 · 빨 먼저 · f4 · 앱 0 · 바탕 train cb4db3942
 *   근거 = srv goditor-0915-comp/CAUSE-T5-12-s0pos.md(b4c359ea): 화면 배율 2 에서 찍은 원본 PNG 가로·세로 하나라도 홀수면 ICC(iCCP) 꼬리표 빠짐 → P3 화면 숫자가 그대로 캔버스로(배율 1 홀수는 안 빠짐)
 *   자: 헤드리스 Chromium 을 --force-device-scale-factor=2 + --force-color-profile=display-p3-d65 + viewport null 로 띄움(컨텍스트 deviceScaleFactor 2 는 이 찍기에서 1배로 찍혀 안 남 · f4 실측)
 *       main.js 의 _captureSectionCdp 를 글 그대로 꺼내 mainWindow.webContents.debugger.sendCommand 자리에 이 CDP 세션을 물림(앱 고침이 그 함수 안이면 시험이 따라감)
 *       찍은 PNG → 캔버스 drawImage(export-image.js:543 과 같은 꼴) → 가운데 픽셀 · 합성 픽스처 = 단색 #3DFE04 상자(top -99999 · 앱 클론 자리와 같은 꼴)
 *   ★자 = «꼬리표 있는 짝수 찍기 값» REF(같은 브라우저 · 860×484 scale 1 = 1720×968 · iCCP 있음) — 이 헤드리스는 꼬리표 있어도 63,254,7(앱 860 = 62,254,5 · 지디 수 61,254,4 와 파랑 3 차)이라
 *      절대 61,254,4 ±2 는 꼬리표 있는 판도 못 넘음(f4 실측) → 지디 수는 글로 남기고 단언은 REF ±2(앞 판 대비 느슨 0 · 지금 128 vs 63 빨)
 *   절대값은 아이맥 실내보내기로 봄 · 헤드리스 꼬리표 판도 63,254,7(지디 판 · 탑 261215 · 상대 단언 OK)
 *   C1 860×484 · scale 1280/860(배율 2 → 원본 2560×1441 홀수) = REF ±2 (지금 128,250,77 빨)
 *   C2 [대조] 같은 상자 scale 1(원본 짝수) = 꼬리표 있음 · 초록 쪽(G ≥ 250 · R ≤ 70 · B ≤ 12)
 *   C3 [대조] 짝수 크기 860×485 · scale 1280/860(원본 짝수) = REF ±2
 *   C4 [양성 · 핀] 깃발 없는 sRGB 판(색 깃발 0 · 배율 2) · C1 과 같은 찍기 = 고치기 앞 값 그대로(cb4db3942 실측) */
const { test, expect, chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const GREEN = [61, 254, 4];
const SRGB_PIN = [61, 254, 4];   // C4 핀 — cb4db3942 아이맥 x64 실측(원본 2560×1441 · iCCP 없음 · sRGB 판이라 숫자 그대로 맞음)
const K = 1280 / 860;

/* main.js 의 _captureSectionCdp 를 글 그대로 꺼냄(괄호 짝으로 몸통 끝) */
function captureFnFromMain() {
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'main.js'), 'utf8');
  const at = src.indexOf('async function _captureSectionCdp(');
  if (at < 0) throw new Error('main.js 에 _captureSectionCdp 없음');
  let i = src.indexOf('{', src.indexOf(')', at)), d = 0;
  for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}' && --d === 0) break; }
  return { body: src.slice(at, i + 1) };
}
async function openBrowser(colorArgs) {
  const browser = await chromium.launch({ args: [...colorArgs, '--force-device-scale-factor=2', '--window-size=1440,900'] });
  const ctx = await browser.newContext({ viewport: null }), page = await ctx.newPage();
  await page.setContent('<body style="margin:0"><div id="g" style="position:fixed;top:-99999px;left:0;width:1000px;height:600px;background:#3DFE04"></div></body>');
  const cdp = await ctx.newCDPSession(page);
  const mainWindow = { webContents: { debugger: { isAttached: () => true, attach() {}, sendCommand: (m, p) => cdp.send(m, p) } } };
  const cap = new Function('mainWindow', `${captureFnFromMain().body}\nreturn _captureSectionCdp;`)(mainWindow);
  return { browser, page, cap };
}
const hasIccp = (u) => { for (let o = 8; o < u.length;) { const n = u.readUInt32BE(o), t = u.toString('latin1', o + 4, o + 8); if (t === 'iCCP') return true; if (t === 'IDAT') return false; o += 12 + n; } return false; };
/* 양성대조 손(시험 안 · 앱 0): T512_MUT=borrow 면 꼬리표 없는 원본에 2×2 조각의 iCCP 를 IHDR 뒤에 끼움(안 A 흉내) → C1 초 · C4 그대로여야 */
const iccpChunk = (u) => { for (let o = 8; o < u.length;) { const n = u.readUInt32BE(o), t = u.toString('latin1', o + 4, o + 8); if (t === 'iCCP') return u.subarray(o, o + 12 + n); if (t === 'IDAT') return null; o += 12 + n; } return null; };
async function shot(b, w, h, scale) {
  let data = await b.cap({ x: 0, y: -99999, width: w, height: h, scale });
  if (process.env.T512_MUT === 'borrow' && !hasIccp(Buffer.from(data, 'base64'))) {
    const t = iccpChunk(Buffer.from(await b.cap({ x: 0, y: -99999, width: 2, height: 2, scale: 1 }), 'base64'));
    if (t) { const u0 = Buffer.from(data, 'base64'); data = Buffer.concat([u0.subarray(0, 33), t, u0.subarray(33)]).toString('base64'); }
  }
  const u = Buffer.from(data, 'base64');
  const px = await b.page.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
    return [...g.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data].slice(0, 3); }, data);
  return { px, raw: [u.readUInt32BE(16), u.readUInt32BE(20)], iccp: hasIccp(u) };
}
const near = (a, b, t = 2) => a.every((v, i) => Math.abs(v - b[i]) <= t);
const isGreen = (p) => p[0] <= 70 && p[1] >= 250 && p[2] <= 12;   // P3 날 숫자(128,250,77)는 R·B 에서 걸림

test.describe('P3 화면 판(배율 2 · display-p3-d65)', () => {
  let b;
  test.beforeAll(async () => { b = await openBrowser(['--force-color-profile=display-p3-d65']); });
  test.afterAll(async () => { await b?.browser.close(); });
  const ref = async () => { const r = await shot(b, 860, 484, 1); expect(r.iccp && r.raw.every((n) => n % 2 === 0) && isGreen(r.px), `[전제] REF = 짝수 원본 · 꼬리표 있음 · 초록 쪽 ${JSON.stringify(r)}`).toBe(true); return r.px; };
  test('C1 860×484 · scale 1280/860 (원본 홀수) = 꼬리표 있는 판과 같은 초록(REF ±2 · 지디 수 61,254,4)', async () => {
    const R = await ref(), r = await shot(b, 860, 484, K);
    expect(r.raw.some((n) => n % 2), `[전제] 원본 가로·세로 중 홀수 ${JSON.stringify(r)}`).toBe(true);
    expect(near(r.px, R), `★T5-12 P3 화면 · 원본 홀수 초록 기대 ${R} ±2(REF · 지디 수 ${GREEN}) · 실제 ${r.px} · ${JSON.stringify(r)}`).toBe(true);
  });
  test('C2 [대조] 같은 상자 scale 1 (원본 짝수) = 꼬리표 있음 · 초록 쪽', async () => {
    const r = await shot(b, 860, 484, 1);
    expect(r.raw.every((n) => n % 2 === 0), `[전제] 원본 둘 다 짝수 ${JSON.stringify(r)}`).toBe(true);
    expect({ iccp: r.iccp, green: isGreen(r.px) }, `[대조] 꼬리표 있음 · 초록 쪽 · 실제 ${r.px} · ${JSON.stringify(r)}`).toEqual({ iccp: true, green: true });
  });
  test('C3 [대조] 짝수 크기 860×485 · scale 1280/860 (원본 짝수) = REF ±2', async () => {
    const R = await ref(), r = await shot(b, 860, 485, K);
    expect(r.raw.every((n) => n % 2 === 0), `[전제] 원본 둘 다 짝수 ${JSON.stringify(r)}`).toBe(true);
    expect(near(r.px, R), `[대조] 기대 ${R} ±2(REF) · 실제 ${r.px} · ${JSON.stringify(r)}`).toBe(true);
  });
});

test.describe('sRGB 판(색 깃발 0 · 배율 2)', () => {
  let b;
  test.beforeAll(async () => { b = await openBrowser([]); });
  test.afterAll(async () => { await b?.browser.close(); });
  test('C4 [양성 · 핀] C1 과 같은 찍기 = 고치기 앞 값 그대로', async () => {
    const r = await shot(b, 860, 484, K);
    expect(r.px, `★C4 sRGB 판 = 고치기 앞 값 ${SRGB_PIN} 그대로 · ${JSON.stringify(r)}`).toEqual(SRGB_PIN);
  });
});
