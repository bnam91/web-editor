# FLAKY.md — 흔들리는 DOM 검사 명부

> ⛔**이 파일은 2026-10-06 에 ★새로 만들었다** — 레포에 흔들림 명부가 «없었다»(`grep -rl 흔들리 --include='*.md'` 0건).
> 지디가 「흔들림 명부에 이름으로 올려라」고 했을 때 올릴 자리가 없어서 `EXPECT_N.md` 옆에 둔다(둘 다 머지 게이트 문서).
> ★자리를 옮기고 싶으면 옮겨라 — ★값과 규약이 여기 있다는 것만 지키면 된다.

## 왜 있나

전수가 빨강일 때 **「내 변경 탓인가 · 부하 탓인가 · 그 검사가 원래 흔들리나」** 를 가르는 데 쓴다.
레인이 여럿이면 같은 빨강을 여러 사람이 각자 조사하게 되는데, 그게 오늘(2026-10-06) 실제로 두 번 났다.

## ⚠️★★2026-10-13 — ★`retries: 0 → 1` 로 ★바꿨다 (★★기준선이 ★한 칸 ★낮아졌다)

```
★자리: tests/dom/playwright.dom.config.js  ·  ★바꾼 커밋: ★이 파일의 머지(v0.9.7 · main 40d5cd75)
★바꾼 사람: server-manager (★지디 금지선인 파일이라 ★지디가 ★안 고쳤다) · ★현빈 GO 2026-10-13
```
★★왜 — ★CI(GitHub 러너)가 ★이 맥보다 ★느려 ★★timeout 셋이 ★터졌다(★v0.9.7 CI run 38287769902)
```
① tests/dom/fx-glow-sticker.dom.spec.js:297      F13   ★Test timeout ★30s
② tests/dom/thumb-canvas-parity.dom.spec.js:296  C2-a  ★Test timeout ★120s (★그 벌은 ★2.8분 걸린다)
③ tests/dom/tpl-browser-close.dom.spec.js:100    B6    ★`page.goto` timeout ★30s (★칸 이름이 「1회 초록은 운」)
★같은 판을 ★이 맥에서 ★단독(workers 1 · load 3.7) ★×2 ⇒ ★★43 passed · 43 passed · ✘ ★0 ⇒ ★★0/2
⇒ ★★부하·환경 의존이고 ★내용 결함이 ★아니다
```
★★⛔그래서 ★무엇을 ★잃었나 — ★★«참 빨강»도 ★한 번 ★가려 ★`flaky` 로 ★찍힌다
```
⇒ ★★★전수 판정에 ★`failed` ★하나만 보면 ★★안 된다. ★★셋을 ★같이 읽어라:
   ⒜ `failed` = 0        ★필요조건일 뿐
   ⒝ `flaky`  = ★그 수를 ★★«이름과 함께» ★읽는다 — ⛔0 이 아니면 ★그냥 ★넘기지 ★않는다
       ⇒ ★그 이름을 ★이 명부에 ★올리고(⛔원인 라벨 없이 ★수만),
         ★★«그 변경이 ★건드린 파일»과 ★닿는지 ★교차한 ★뒤에 ★게시로 ★간다
   ⒞ `Running` = ★분모(★`--list` 로 ★그 판에서 센 수) — ★`retries` 는 ★분모를 ★안 바꾼다
```
★★되돌릴 ★조건(⛔「원래 1이었다」로 ★읽히지 ★않게 ★적는다)
```
⒜ ★위 셋이 ★고쳐지면(★고정 대기·부팅을 ★조건 대기로) ⇒ ★`retries: 0` ★복귀 ★검토
⒝ ★또는 ★CI 러너가 ★빨라져 ★그 셋이 ★여러 회차 ★안 터지면 ⇒ ★같이 ★검토
⒞ ★검토할 때 ★★물을 것: ★「★이 사이 ★`flaky` 로 ★찍힌 것 중 ★★«참 빨강»이 ★있었나」
   ⇒ ★★있었으면 ★retries 가 ★★그걸 ★가린 것이다 — ★그 수를 ★이 명부에서 ★세라
★★★이 줄이 ★없으면 ★다음 사람은 ★「원래 1이었다」로 ★읽는다(★막아둔 ★까닭이 ★먼저 죽고 ★문만 ★남는다).
```

## 2026-10-13 · 코인 스티커(1012t1I1) 전수에서 — ★이름 ＋ 수 (⛔원인 라벨 ★없이)
★판 = `7f772fd5` (코인 게이트 · 바닥 `b6e85227` = 0.9.8 통합 dev)
★전수: Running **3748** · 1 failed · 2 flaky · 8 skipped · 3737 passed (28.6m) · `run-complete.gate` **rc 0**

| spec · 칸 | ★전수에서 | ★단독 ×6 | ★대조군(origin/dev) 단독 |
|---|---|---|---|
| `bubble-line-plus.dom.spec.js:133` LP2 | 흔들림(retry #1 로 통과) | ⛔**1 failed / 47 passed** = **1/48** | 8 passed |
| `cmp-cell-rclick.dom.spec.js:86` R1 | 빨강 | ★**60 passed**(⛔안 흔들림) | 10 passed |
| `tpl-pagepad-e81.dom.spec.js:214` T6 | 흔들림 | **1 flaky / 65 passed** = 1/66 | 1 flaky / 10 passed |

★★무엇을 ★알았나 (⛔원인은 ★안 적는다 — ★수만):
· ★셋 다 ★**단독으로는 ★대조군(dev)에서도 ★코인 판에서도 ★초록**이다 ⇒ ★★**코인이 ★넣은 빨강이 ★아니다.**
· ★차이는 ★「coin ↔ dev」가 ★아니라 ★★**「전수(4워커) ↔ 단독」**이다.
· ★`tpl-pagepad-e81` 은 ★★**대조군(dev)에서도 ★흔들렸다**(1 flaky) ⇒ ★코인 전 부터 있던 것이다.
· ★`cmp-cell-rclick` 은 ★단독 ★60/60 ⇒ ★★**전수에서만** 빨개졌다. ⇒ ★★⛔「1회 빨강」으로 ★제품을 ★의심하지 ★마라.

⛔**내 흠을 ★여기 적어 둔다**(2026-10-13 · 지디): ★처음에 ★`tpl-pagepad-e81` 이 ★dev 에서 ★11 passed 인 것 ★하나만 보고
  ★★「★코인이 ★넣은 빨강」이라 ★적었다. ⇒ ★★**coin 에서도 ★11 passed 였다.** ⇒ ★★한 판으로 ★판정에 ★뛰어들었다.
  ⇒ ★교훈: 「★1회로는 ★안 선다」·「★양성대조의 판을 ★HEAD 로 두지 마라」 — ★대조는 ★같은 자로 ★양쪽을 ★재야 한다.

★★되돌릴 조건: ★그 셋 중 ★하나가 ★단독 ×6 에서 ★★2회 이상 ★빨개지면 ⇒ ★그건 ★「전수 흔들림」이 ★아니라 ★★그 칸의 ★결함이다.
  ⇒ ★그때 ★이 표의 ★수를 ★갱신하고 ★원인을 ★따로 재라.

## ⛔적는 규약

```
★«수»만 적는다 — 몇 번 중 몇 번 빨강인가 · 어느 판에서 쟀나 · 누가 봤나
⛔«원인 라벨»을 붙이지 마라 (「순서 의존」·「타이밍」 따위)
   까닭: 원인 라벨은 ★다음 사람의 조사를 닫는다. 틀린 라벨이면 처방까지 틀린다.
   원인은 ★조사한 사람이 ★근거와 함께 적는다. 그때까지는 ⛔「원인 미조사」로 둔다.
★«기준판»과 «내 판»을 ★같은 자로 재서 ★둘 다 적는다
   ⛔「내가 안 건드렸다」는 측정이 아니다. ★「양쪽이 같은 비율로 흔들린다」가 잰 것이다.
★1회로는 안 선다 — ★×5 이상.
★«부하»를 같이 적는다(load) — 부하 구간의 빨강은 여기 올리기 «전»에 단독으로 다시 재라.
```

## 명부

| 검사 | 흔들리는 단언 | 기준판 | 내 판 | 관측 | 원인 |
|---|---|---|---|---|---|
| `s3v-icon-text.dom.spec.js` | ⒤⒦ 가로 «right» → 세로 → 가로 되돌리기 좌표 | **1/5 빨강** (`e7444dd3`) | **1/5 빨강** (`3ceb7c3d`) | ★**두 레인 독립** — fx-small4(단독 ×5 양쪽) · 태양(협업 묶음 전수에서 같은 파일 ⒤⒦ 좌표 1건 → 단독 ×3 15/15) | ⛔**미조사** |
| `modal-frameify.dom.spec.js` M1 | `ident`(프레임 안 «모달 흔적 수») 가 0 이어야 하는데 1 | — | **전수 2회 중 1 빨강** (`8a2e6f74` 빨강 · `b61c422c` 초록) | 단독 **0/20** (그 spec ×10 · 격리 ①dev혼자 ②parity혼자 각 1 · ×5 워커1·워커3) · load 5.5(부하 아님) · fx-parity | **원인 찾음·닫음(2026-11-03 워커1)** 낱말 자가 무작위 id 를 읽었다: 전수 빨강 id `ss_992b0_mdldzyj`. Math.random 고정 `mdldzyj` M1 4/4 빨강 · `abcdzyj` 0/4. 낱말 자를 클래스·속성 이름 자로 바꾸고 M1c 대조 두 칸. 옛 `8a2e6f74` 빨강(합친 자)이 이것이었는지는 값이 없어 못 가린다 |
| `grid-block-outline.dom.spec.js` G18-1 | 정렬 단추 두 줄 «픽셀 0 차이 · 마크업 동일» 골든 — 마크업이 핀과 달랐다 | — | **전수 1회 중 1 빨강** (`ceed9697` · `--retries=1` 재시도에서 **초록** ⇒ `flaky` 로 찍힘) | 1회 · load 9.7→14.5 · 지디 ⑤ ＋ **2026-10-12 · 고침 판(`9ce081f0`＋미커밋 5파일): 1 빨강(27.2s · load 24.8) / 1 초록(5.5s · load 25) · 관측 지디·quote1011** | ⛔**미조사** |
| `tpl-pagepad-e81.dom.spec.js` T6 | «남 무변» — 블럭 길로 넣어도 다른 섹션(S3)은 한 바이트도 안 바뀐다. 다른 섹션의 높이 배지가 `40px` → `130px` 로 갈린다 | — | **같은 판 ×8 중 2 빨강** (`d09e17d7` 1/5 빨강 · `9ce081f0` 1/3 빨강 · 둘 다 workers=1 · load 2.4~3.5) | 2026-10-12 · 관측 quote1011 · 전수(`9ce081f0`＋고침)에서는 **초록** ⇒ 3번째 판에서 0/1 | — |

**읽는 법** — 기준판과 내 판의 비율이 **같다**. 그래서 이 빨강은 그 두 레인의 변경 탓이 아니다.
그리고 **두 레인이 독립으로 같은 파일을 짚었다** ⇒ **부하 탓도 아니다**(부하면 매번 다른 파일이 걸린다).
⇒ 남는 것은 **그 검사가 흔들린다**는 것뿐이고, **왜인지는 아직 아무도 안 쟀다.**

### 올리지 «않은» 것 — 부하 구간이라 단독으로 다시 재서 닫힌 건

| 검사 | 무엇이 | 어떻게 닫았나 |
|---|---|---|
| `asset-drop-position.dom.spec.js` D2@200 | 영향 묶음(33 spec·294 테스트·workers=2)에서 1건 빨강 | 그때 **load 18 → 28**. **단독 ×3 → 9/9 ×3**(load 9~11) ⇒ 부하 구간 산물. 명부에 안 올린다 |
| `grid-cell-panel-handles` E5·E7·E9 ＋ `scratch-drop-grid-image` G5 | 영향 묶음(35 spec·302 테스트·workers=2)에서 4건 빨강 | 그때 **load 87.8**. 두 파일만 떼어 **기준판 `199426f6` 과 내 판을 번갈아 ×3씩**, `--workers=1` — **37/37 × 6회 전부 초록**(load 13~32) ⇒ **두 판이 같다**. 부하 구간 산물. 명부에 안 올린다 |

⇒ **부하 구간의 빨강을 바로 명부에 올리지 마라** — 명부가 커지면 진짜 흔들림이 묻힌다.

### M1 에 붙는 ★약점 (⛔지우지 마라)

```
★빨강 판(`8a2e6f74`)과 ★초록 판(`b61c422c`)이 ★다른 판이다.
   그 사이 커밋(`b61c422c`)은 ★그 spec 의 ★단언을 ★두 항으로 가른 것뿐이고 ★제품 코드 0줄이다.
⇒ ★그래도 ★「같은 판에서 2회」는 ★아직 ★한 번도 ★안 했다. ★그걸 ★알고 읽어라.
★★남은 것 — 그 검사는 이제 ★두 항(요소 자 · 낱말 자)을 ★갈라 ★잰 값을 찍는다.
   ⇒ ★다음 빨강은 ★「정체성이 남았다」인지 ★「어떤 글자에 mdl 이 섞였다」인지 ★그 자리에서 읽힌다.
```

### ⑤ 전수에서 ★같이 잰 것 — 「일부러 빨강」과 ★진짜 빨강 가르기

```
★`✘` 는 ★2건 찍혔는데 ★failed 는 ★0 이다. ★둘을 갈라 세면:
   ⑴ `grid-block-outline` G18-1  — ★흔들림(재시도 초록) ⇒ ★위 명부에
   ⑵ `grid-save-export-axes` E4  — ★`test.fail()` 로 ★«일부러» 빨강 (알려진 결함 B8)
      ⇒ ★playwright 는 ★이걸 ★`passed` 로 센다. ★`✘` 수와 `failed` 수가 ★어긋나는 자리다
★가르는 자 — `grep -c "Expected to fail, but passed"` = ★0건
   (★그 문장은 playwright `lib/runner/index.js:1372` ★한 자리뿐 — 지디 전수 grep)
   ⇒ ★「예상 밖 통과」 0 ⇒ ★`test.fail()` 자리들은 ★여전히 빨갛다 = ★아직 안 고쳐졌다
★`test.fail()` 실자리 = ★19건 / 5파일 (★17건이 ★조건부 `if (FIX)`·`if (FEATURE)`·`KNOWN_RACE`)
   ⇒ ★플래그가 바뀌면 ★아무 변경 없이도 `passed` 수가 ★움직인다
```

| `grid-nested-ratio.dom.spec.js:242` S4 | ⛔미조사 | 전수(판 `5a13da90` · 워커4 · 1/1 빨강) / dev 단독(판 `9ce081f0` · 워커2 · 0/1 = 6/6 초록) / 재전수(판 `c4e11717` · 워커4 · 0/1) / 단독 ×5(판 `c4e11717` · 워커1 · load1 11.95 · **0/5**) ⇒ 두 전수 중 1 빨강 · 단독 0/6 | 증상 = 「[전제] 끌어서 실제로 바뀌어야 한다」가 거짓(끌기가 안 먹었다). ⛔원인 라벨 안 붙인다 |
| `effects-reflection.dom.spec.js:164` R2 | ⛔미조사 | 재전수(판 `c4e11717` · 워커4 · 1/1 빨강) / 단독(워커1 · 0/2) / 19:28 전수(워커4 · 0/1 초록) | 증상 = `page.goto` 30s 타임아웃(`bootApp` · `_root-harness.js:58`) — 비교를 시작조차 못 한다. 그 벌은 앱을 두 번 띄운다. ⛔원인 라벨 안 붙인다 |

## 2026-10-14 · `bubble-line-plus.dom.spec.js` LP2 — ★이름 ＋ 수 ＋ (조사한 사람이 근거와 함께) 원인

| 검사 | 흔들리는 단언 | 기준판 | 내 판 | 관측 | 원인 |
|---|---|---|---|---|---|
| `bubble-line-plus.dom.spec.js:144` LP2 (옛 :133) | `전제 미달 — 줄 0 이 안 골라졌다` (15s · 줄 0 진짜 클릭 뒤 `grdGetActiveLine().li === 0` 대기) | 지디＋태양 합본(모두 workers=1 ×2 · retries 0) **3/12 칸 빨강(25%)** — ✘ annotation `ce1770c4` · stylecode `af9a7ada` · integ `30abbf61` / ✓ dev `366fd826` · laurel `5d18f1b1` · (지디 dev 한 번 더) ⇒ 판과 무관 | dev `366fd826` 단독(인텔 · workers=1 · retries 0): **고치기 전 ×8 = 5/8 빨강** · **고친 뒤 ×8 = 0/8** · 고침만 뺀 음성대조 ×8 = **4/8 빨강**(같은 문장) | 2026-10-14 · 인텔 load1 5~13 · 관측 S1-LP1 | ★조사됨(S1-LP1 · 아래 근거) |

★근거 (⛔추정 아님 — 잰 것만):
```
⑴ 같은 spec 의 LP1(＋ 클릭)에서 클릭 순간을 계측했다(dev 366fd826 · w1 · 임시 spec · 커밋 0):
   빨강 4/4 — 좌표를 잰 순간 #canvas-scaler 계산 배율 0.746(getAnimations 1) → mousedown 순간 0.845·0.911
            ⇒ ＋ 화면 자리가 (526,565) → (511,580) 로 옮겨 가 mousedown 대상 = tb-bubble / 말풍선 블럭
   초록 2/6 — 잰 순간과 mousedown 순간의 배율이 같았다(그 사이 프레임이 안 돌았다)
   ＋ 버튼 remove·append = 잰 뒤 0 (같은 요소 #1) ⇒ «＋ 교체» 가설은 이 판에서 아니다
⑵ 원천: setup 의 applyZoom(40→100) · css/editor-canvas.css:260 `#canvas-scaler { transition: transform 0.15s ease }`
   ⇒ 보간 중에 잰 좌표를 보간이 더 간 뒤에 눌렀다. LP2 의 «줄 0 진짜 클릭»도 같은 setup 뒤 첫 진짜 클릭이다.
⑶ 한 손잡이로 둘 다 뒤집힌다(같은 판 · 같은 자): setup 에 «스케일러 배율 = zoom/100 · 도는 전환 0» 대기를 넣으면
   LP1·LP2·LP3·LP4 ×8 전부 초록(64/64) · 그 대기만 빼면 16/64 빨강(LP1 6 · LP2 4 · LP3 1 · LP4 5)
⚠️LP2 의 클릭 대상(mousedown target)은 ★직접 찍지 않았다 — LP2 는 ⑶ 의 켜고 끔 쌍으로만 묶였다.
```
★지키는 자가 «묶나» (⒤⒥ · 2026-10-14 · 인텔 dev 366fd826 · w1):
```
⒤ 전제 두 개를 단언으로 박았다 — 「＋ 직전 고른 줄 = 0」(waitFor 에 더해 expect) · 「＋ 직전 dataset.lines = 3」(전엔 DOM .ln-row 3 만 봤다)
⒥ 음성대조 = ★제품 쪽 «자리 계산»을 일부러 틀렸다: js/blocks/line-host.js _lnPlusAdd 의 `after = act.li` → `after = null`(끝에 붙음)
   ⇒ LP2 ×3 = ★3/3 빨강 — 전제 두 단언은 통과하고 내용 단언에서 ["A","B","C",""] ≠ ["A","","B","C"]
   ★왜 기대값이 아니라 제품을 틀렸나: 기대값을 틀리면 «expect 가 돈다»만 잰다. 제품 계산을 틀려야 «이 칸이 그 계산을 잡는다»를 잰다.
⇒ LP2 는 «약한 지킴이»가 아니라 ★«묶는 지킴이»다 — 흔들림은 단언이 아니라 그 앞 «클릭 좌표의 시점»에서 났다.
```
★★되돌릴 조건: setup 의 배율 대기를 둔 판에서 LP2 가 단독(workers=1) ×8 중 ★1회라도 「줄 0 이 안 골라졌다」로 빨개지면
   ⇒ ⑶ 의 묶음이 틀린 것이다 — 이 칸의 「원인」을 ⛔미조사로 되돌리고 LP2 클릭 순간의 mousedown 대상을 직접 찍어라.

## ★★2026-10-17~18 — 1017t1 전수 ★두 판에서 나온 명부 밖 ★10건

★이 명부의 규약대로 ★★«원인 라벨 없이 ★수만» 적는다. ⛔「부하 탓」으로 ★닫지 않는다.
```
★판 A : be2d2602 (1017t1 1파도) · 미카사(Intel) · Running 4034 · 450/450 · did not run 0 · gate rc 1
★판 B : a60d0c05 (1017t1 2파도) · 아이맥(Intel) · Running 4044 · 451/451 · did not run 0 · gate rc 1
★★두 판은 ★서로 다른 sha 를 ★각각 ★448벌 전부 돌렸다(⛔한 판을 쪼갠 샤드가 ★아니다).
```

| 이름 | 집(spec) | 판 A | 판 B | 재측정(저부하·같은 판) | 전 회차 |
|---|---|---|---|---|---|
| `D5` | ⚠️`tests/dom/bt2-lines.dom.spec.js` **＋** `tests/dom/grid-img-circle-outline.dom.spec.js` | ✘ | ✘ | — | ★1013t1 전수(9a5e50e6)에도 명부 밖 · ★★261018 정정: 실제 빨간 것은 **grid-img-circle-outline** 쪽이다(이름 충돌 — 두 파일에 같은 `D5` 가 있다) |
| `G1` ×2 | ⚠️`tests/dom/canvas-ui-under-panels.dom.spec.js` **＋** `tests/dom/modal-frameify-pixel.dom.spec.js` | ✘✘ | ✘✘ | — | ★같음 · ★★261018 정정: 실제 빨간 것은 **modal-frameify-pixel** 의 `G1 section`·`G1 grid` 다(이름 충돌) |
| `G18-1` | `tests/dom/grid-block-outline.dom.spec.js` | — | ✘ | — | ★위 1픽셀 항목과 ★같은 이름 |
| `P13` | `tests/dom/grid-ifg-preset-lines.dom.spec.js` | — | ✘ | ★`a60d0c05`·workers 1 ★×3 ⇒ ★3/3 초록 | — |
| `LR12`·`HB4`·`HC3`·`HM3` | `tests/dom/laurel-rich-text.dom.spec.js` | — | ✘×4 | ★같은 런 ★×3 ⇒ ★3/3 초록(74 passed) | — |
| `LPD1`/`LPD2` | `tests/dom/lp-diag.dom.spec.js` | ✘ | ★통과 | — | ★★지디가 ★`1b844fbb` 에서 ★`.txt` 로 되돌려 ★제거 |

★★재측정 조건 — ⛔「저부하에서 초록」을 ★1회로 닫지 않았다
```
★판 : a60d0c05 (★판 B 와 ★같은 sha — ★처음엔 d4dff1e6 에서 재다 ★판이 달라 ★무효, 다시 깔았다)
★부하: load 3.8~4.5 · 메모리 여유 41% · workers ★1 · retries ★0
★횟수: ★3회 — ★3회 다 ★74 passed · rc 0
★대조: 판 B 는 ★load 최고 ★10.43 에서 ✘ ⇒ ★★부하 상관이 ★선다
```

★★1회차(무효 회차)와의 대조 — ★★증거를 뜬 까닭이 ★여기다
```
★판 A 1회차는 ★2346/4034 에서 ★멈췄다(★기계가 ★잤다 — Maintenance Sleep ×3)
★그때 ✘ ★68 의 ★이름 명부를 ★떠 뒀다(인텔 ~/taeyang-098/reports/QA-W1-be2d2602/evidence-2114/fail-list.txt)
⇒ ★2회차에서 ★재발 ★4 · ★그중 3 은 ★일부러 빨강(C-EXPORT·C-P7·E4)
⇒ ★★명부 밖 68 중 ★재발은 ★`D5` ★하나. ★나머지 ★64 는 ★2회차에서 ★초록
⚠️★단 1회차가 ★중간에 끊겨 ★★「1회차에 ★안 돈 칸」은 ★이 대조로 ★못 가른다(`G1`×2·`LPD1` 이 그 꼴)
```

## ★★2026-10-18 — 유닛 쪽 흔들림 ★1건

```
★tests/unit/template-id-collision.test.mjs  ★C1
★증상: ★200회 중 ★1회 id 충돌 (★199/200 을 요구한다)
★수  : ★전수 1회에서 ★1 fail · ★단독 실행 ★3/3 초록
★판  : 96aca958 (1017t1 4파도) — ★그 변경 ★15파일에 ★이 파일은 ★없다
⇒ ★★타임스탬프 기반 ★확률적이고 ★선재다. ⛔「원인」으로 적지 말고 ★「수」로 둔다
★올린 사람: 4파도 w4m Evaluator (★자기 손으로 전수를 다시 돌려 찾았다)
```

## ★★2026-10-18 r2 전수 — ★★«두 명부»를 ★갈라 적는다 (지디)

### ⛔⛔먼저 ★용어 — ★「명부」가 ★★두 자를 가리킨다
```
★㉠ ★「게이트 명부 밖 N」  = `run-complete.gate.js` 가 재는 것.
      ★그 「명부」는 ★★`test.fail()` 줄에서 ★파생한 ★★«일부러 빨강» 명부다(:126 「일부러 빨강 명부 : N칸」).
      ⇒ ★★뜻은 ★«일부러가 아닌 빨강 전부» = ★★«조사해야 하는 것 전부».
★㉡ ★「FLAKY.md 밖」       = ★★이 파일 밖. ⇒ ★★뜻은 ★«처음 보는 이름».
★★㉠ ⊇ ㉡ 다 — ★㉠ 안에 ★이 파일에 ★이미 있는 이름이 ★들어 있다(★그래야 정상이다).
⛔★그래서 ★「명부 밖 9」와 ★「새 이름 5」를 ★한 이름으로 ★섞어 묻지 마라.
   ★2026-10-18 에 ★★지디가 ★그렇게 발주했다 — 「명부 밖 N 을 ★FLAKY 10건과 견줘라」.
   ★태양이 ★둘 다 재서 ★답을 줬지만, ★그 답 두 줄이 ★★서로 모순처럼 보였다
   (「겹침 4 = D5·P13·G1×2」 ↔ 「명부 밖 9 에 ★그 넷이 들어 있다」).
   ★★모순이 아니었다 — ★★자가 ★둘이었다. ⇒ ★★이제부터 ★㉠/㉡ 로 ★이름을 갈라 쓴다.
```

### ★회차 — ⛔수만 적는다(원인 라벨 없이)
```
★판     : 02ff4c7d  (= dev 96aca958 ＋ E1 4ab8b990 ＋ 코인 190668ff · 미커밋 0)
★기계   : 인텔(미카사) · workers 4 · retries 1
★분모   : 「Running 4170 tests using 4 workers」 ★원문 (gate 선언 4170) · ★spec ★466/466 «전수» · ★did not run ★0
★결과   : passed 4152 · ★failed 9 · flaky 0 · skipped 9 · ★gate rc ★1
★자원   : PreventSystemSleep≠1 표본 ★0 · 메모리 최저 67% · swap 1729M→2304.5M(+33%) · ★★load 최고 ★23.78
★✘ 줄 합 12 = ★일부러 빨강 3(C-P7 :378 · C-EXPORT :627 · E4 :663) ＋ ★㉠ 9
★★그 9 와 게이트의 「㉠ 9」는 ★★이름째 같다(태양이 ★이름으로 대조 — ⛔수가 같다고 같은 것이라 읽지 않았다)
```

| ㉠ 9 건 | 집(spec) | 이 파일에 있나 |
|---|---|---|
| `D5` | `bt2-lines.dom.spec.js` | ★있다(:170) ⇒ ★★재발 |
| `P13` | `grid-ifg-preset-lines.dom.spec.js` | ★있다(:173) ⇒ ★★재발 |
| `G1` section · `G1` grid | `canvas-ui-under-panels.dom.spec.js` | ★있다(:171, ×2) ⇒ ★★재발 |
| `J1-a` `J1-b` `J2-b` `J2-d` | `highlight-line-j1j2.dom.spec.js` | ⛔★★없다 — ★처음 |
| `S1` | `resize-undo-history.dom.spec.js` | ⛔★★없다 — ★처음 |

### ⛔★처음 보는 5 를 ★★«아직 이 명부에 올리지 않는다»
```
★까닭: ★이 파일에 올리면 ★★그게 ★«허용»이 되어 ★진짜 결함이 ★숨는다(이 파일을 만든 ★그 까닭).
★★가름 런이 ★돌고 있다 — 2026-10-18 06:31 · 태양 `iso-r2.sh`(인텔):
   ★두 spec × ★3 회차 · ★★dev96(96aca958)와 r2(02ff4c7d)를 ★회차마다 ★«번갈아»(★같은 창) · w1 · retries 0
   ★회차 앞뒤 load1 찍음 · caffeinate -w · 시작 load1 2.23 · 메모리 73%
★★판정 꼴은 ★«돌리기 전»에 ★스크립트 머리에 박았다 — ⛔결과 보고 고르지 않는다:
   dev 0/3 ＋ r2 ≥1/3   ⇒ ★이 묶음(E1 또는 코인)이 만든 것 ⇒ ★★여기 아니라 ★그 레인으로
   두 판 ★다 빨강        ⇒ ★dev 96aca958 에 ★이미 있던 것 ⇒ ★★그때 ★이 명부에 올린다
   두 판 ★다 초록        ⇒ ★★부하 탓(전수 load 23.78) ⇒ ★「그 부하에서만 빨강」을 ★그 자리에 적는다
★⒟ J1-a·J1-b·J2-b·J2-d 는 ★★한 spec 넷이다 ⇒ ★하나의 원인일 수 있다
   ⇒ ⛔수만 세지 말고 ★★«이름 집합»을 견주고, 「★그 뿌리를 무력화하면 ★넷이 ★전부 빨강인가」를 ★한 쌍으로
★원자료: 인텔 `~/taeyang-098/reports/QA-R2-02ff4c7d/` · 가름분 `.../iso/`
```

### ★★가름 결과 — ★★«처음 보는 5» 의 임자가 ★갈렸다 (2026-10-18 · 태양 iso-r2.sh · 지디 판정)
```
★조건: 인텔 · 두 spec × ★3 회차 · ★dev96(96aca958) ↔ r2(02ff4c7d) 를 ★회차마다 ★«번갈아»(같은 창)
      w1 · retries 0 · load1 ★2.23~3.74(★여섯 회차 ★전부 15 아래) · caffeinate -w
★★판정 꼴은 ★«돌리기 전»에 ★스크립트 머리에 ★박았다 — ⛔결과 보고 고르지 않았다
```
| | 결과 | ⒞ 갈래 | 임자 |
|---|---|---|---|
| `J1-a` `J1-b` `J2-b` `J2-d` | dev96 ★3/3 빨강 · r2 ★3/3 빨강 · ★이름 집합 ★6회차 모두 같다 | ★★«두 판 다 빨강» | ★★1017t1e1(`1d99a386`) — ★지디 |
| `S1`(resize-undo-history) | dev96 ★0/3 · r2 ★3/3 | ★★«이 묶음 탓» | ★★코인 S7 |

### ⛔⛔★★그래서 ★이 넷은 ★★«흔들림»이 ★아니다 — ★이 명부에 ★올리지 ★않는다
```
★까닭: ★load 2~3 대 · w1 · ★6/6 ⇒ ★★흔들림이 아니라 ★★«고정 빨강»이다.
★★이 파일은 ★«흔들리는» 검사의 명부다 — ★고정 빨강을 여기 올리면 ★그게 ★«허용»이 되어
★고쳐야 할 것이 ★영영 안 고쳐진다. ⇒ ★★고쳤다(아래).
```

### ★★원인과 고침 — ★★지디 흠이다 (`gd/jfix`)
```
★원인: ★1017t1e1(`1d99a386`)이 ★두께 손잡이를 ★★«같은 클래스» `.hlb-handle` 로 붙였다
       (`data-endpoint="thick"` · ★sticker-select.js `:385` 양보 가드를 ★그대로 쓰려고 ★일부러)
   ⇒ ★`.hlb-handle` 을 ★★«맨 수»로 세던 ★J spec ★네 곳이 ★2 대신 ★★3 을 보고 빨개졌다
   ★실측 본문: `J1-a`·`J2-b` → `Expected: 2 / Received: 3` · `J1-b`·`J2-d` → `…length === 2` 대기 ★타임아웃
   ★★엿새간(10-12 → 10-18) ★dev 에 ★살아 있었다. ★내 e1 spec 만 ★3개로 ★맞춰 적혀 있었다.
★★내가 ★안 한 것 = ★★«소비자(읽는 코드) 전수». ⇒ ★★그 규율을 ★내가 ★가지고 있었는데 ★안 썼다.
★★＋ 내가 ★두 번 더 틀렸다: 「dev 에 이미 있으니 ★내 탓 아니다」로 ★두 번 넘겼고,
   태양의 ★단서(`1d99a386`)를 ★「약하다」고 ★깎았다(근거 = 「spec 이 sticker-select 를 0건 쓴다」 —
   ★그 spec 은 ★`bootApp` 으로 ★★«앱 전체»를 띄운다. ★`sliceBlock` 하네스와 ★섞어 읽었다).
★고침(`gd/jfix` · `a28b8474`):
   ・J spec ★네 곳 ＋ 자리 map 하나 → ★`[data-endpoint="start"],[data-endpoint="end"]`(★«더하기»로 명시)
     ⛔`:not([data-endpoint="thick"])`(빼기)로 ★하지 않았다 — ★빼기는 ★새 endpoint 가 생기면 ★또 샌다
   ・`sticker-block.js:792` 주석 ＋ `handle-token-parity` OUT_OF_SCOPE 설명 — ★둘 다 ★옛 사실이었다
   ・★★재는 자 신설 `tests/unit/hlb-handle-endpoint-census.test.mjs` — 「★«맨 수»로 세는 자리가 ★명부 밖 0건」
     ★그 자가 ★처음 돌 때 ★`tests/e2e/99-merge-integration.spec.js:361` 을 ★잡았다(★E2E 는 ★별도 명령으로만 돈다)
     ⇒ ★그 자리는 ★deselectAll 뒤 ★0 을 기대하므로 ★★«전체를 세는 것이 맞다» ⇒ ★까닭 적어 ALLOWED
★측정: highlight-line-j1j2 ★10 ＋ hlb-thickness-handle ★4 = ★★14/14(w1·retries 0) · ⒜ 핵심파일 ★0건
★★무력화 대조 ★셋 — ★전부 빨강(⛔커밋 뒤에 했다 · 복원은 `git show` · 미커밋 0):
   ① 끝점 하나 지움      → ★4 failed
   ② 두께 핸들 지움      → ★rc 1 「E1-n 변환이 늙었다」 ★★«수집 단계»에서 죽는다 ⇒ ★「N failed」가 ★안 찍힌다
                           ⇒ ★★★「failed 줄이 없다」를 ★「빨강 아님」으로 ★읽지 마라 — ★★rc 를 봐라
   ③ 재는 자에 맨 수 심음 → ★fail 1
★not_done: ★그 e2e ★한 벌을 ★돌리지 ★못했다 — ★CDP ★9334(★지디 금지 포트)에 ★앱이 떠 있어야 한다
   (★rc 1 · `connectOverCDP: connect ECONNREFUSED ::1:9334`). ⛔「무해하다」로 ★닫지 않는다.
   ★단 ★내 diff 가 ★`tests/e2e/` 를 ★★0줄 건드렸다(확정) ⇒ ★그 자리 ★동작은 ★안 바뀐다.
```

## ★★★261018 정정 — ⛔«이름»만으로 명부를 맞추면 ★거짓 「명부 안」이 된다

★261018 릴리스 런(판 212cf369)에서 ★태양이 ★★파일까지 대조해 ★잡았다:
```
★이 표의 :170 `D5` 칸은 ★`bt2-lines.dom.spec.js` 로,  :171 `G1`×2 칸은 ★`canvas-ui-under-panels.dom.spec.js` 로
  적혀 있었다. ★★그런데 ★실제로 빨간 것은
    ・`D5`  → ★`grid-img-circle-outline.dom.spec.js`
    ・`G1` section · `G1` grid → ★`modal-frameify-pixel.dom.spec.js`
⇒ ★★★«시험 이름»이 ★두 파일에 ★같이 있다(이름 충돌).
⇒ ★★그래서 ★9a5e50e6 · r2 · r3 · r4 · 최종 전수 · 릴리스 런 ★★매 회차에서
   ★「FLAKY 안 = ★알려진 흔들림」으로 ★넘겼던 것이 ★★«이름만 맞춘 판정»이었다.
   ★★★파일까지 대조하면 ★그 셋은 ★★«명부 밖»이다 — ★조사해야 할 빨강이었다.
```
★★★규율: ★흔들림 명부 대조는 ★★«이름 ＋ ★파일» ★둘로 한다. ⛔이름 하나로 ★맞추지 마라.
  ★내 교훈 「★대조는 ★«정체»로 재라 — ★표시로 재면 ★죽는다」 · 「★1차출처 대조에서 틀리는 건 ★«이름»이다」 그 자리.
★★그리고 ★이 셋(D5 · G1×2)은 ★★여전히 ★«라벨 없음» — ★까닭을 ★안 지었다. ★다음 사람이 ★재라.

## 2026-10-29 · 레인 보고에서 «우리가 실제로 흔들림을 본» 이름 ★셋 (지디 발주 · flaky-roster-gate 미등재 64 줄 중 · ⛔한꺼번에 아님)

★출처 = 레인 보고의 실측 줄 원문(★이름 ＋ ★파일 · 수만) · ★원인 라벨 ★없음(⛔「타이밍」 따위 안 붙임) · 정리 = S7(taeyang/flaky-roster-261029-s7 · 판 b267c6f2)

| 검사 | 흔들리는 단언 | 기준판 | 내 판 | 관측 | 원인 |
|---|---|---|---|---|---|
| `ft3-left-drag-and-pullin.dom.spec.js` R | 「밖 모서리 데려오기」 뒤 그 점의 임자 = ne · :118 `Math.abs(nw1.x − nw0.x) ≤ 1` (빨강 때 35.21px) | 핀 `8608bb13` **0/13 빨강** | `5f7b4d70` **3/59 빨강**(앞 21 판 중 3 · 뒤 38 연속 초록) · `77f57d60` 사본 `--repeat-each=10` ×2 = **1/20**(r1 49번째 칸) · R 만 ×40 ×2 = **0/80** | [잰 이] S5 · 인텔 · 시작 load 5.8~7.5 · 보고 `~/taeyang-098/reports/S5-INTELFIX.md`(144 ① · t118 ⑸) | 원인 미조사 |
| `dimension-sticker-t3-01.dom.spec.js` T3 · T4 | t3-01 사이즈 스티커 — 사람 손 순서 › T3 «손잡이 넷» · T4 «a 를 끌면 두 보조선 길이가 갈리고 치수선이 기운다» | `336bb4af` ×2 **2/4 빨강**(T3·T4) | 고친 판(같은 보고) **3/4** · `eac99ecd` 원/사본 번갈아 네 런(workers 1) T3 **1/4** · T4 **3/4** · `77f57d60` 사본 T4 **1/15** | [잰 이] S3(`S3-GO-261026.md` · 164) · S7(`S7-FIX-T0.md` 175⒝ · 로그 `~/taeyang-098/S7-FIX/ba/out/r175b-{o1,c1,o2,c2}.log`) · S5(`S5-INTELFIX.md` 144 덧) | 원인 미조사 |
| `laurel-lines.dom.spec.js:525` LL13 | laurel 줄 — C4 그림(에셋) 줄 › LL13 «C4 K = 아이콘 그림 줄 · 높이 바꾸면 따라감 · ⌘Z 한 걸음» | `7f3c6de2` 사본 **1/3 빨강**(retries 0) | `3223b32e` **0/3**(retries 0) · `8608bb13` 전수(S7 런) 에서 **flaky 1**(retry 로 통과) | [잰 이] S3(`S3-GO-261026.md` 197 ⑵ · 8608 기준선 flaky 명부) | 원인 미조사 |

★안 올린 이름(이 발주의 «먼저» 열하나 중 여덟)은 ★이 표에 ★안 적는다 — ★흔들림 실측이 없거나(결정적 빨강 · 하네스) ★이미 이 파일에 «안 올림» 으로 닫힌 칸이다. ★까닭은 ★정리한 레인 보고(`S7-FIX-T0.md` 261029 FLAKY 칸)에 이름째.

## 261029 · ⛔«흔들림»으로 세웠다가 «늘 빨강»으로 판명된 것 — ⛔이 명부에 올리지 마라

★왜 이 절이 있나 — «레인이 여럿이면 같은 빨강을 여러 사람이 각자 조사 — 2026-10-06 에 실제로 두 번». «올릴 것»만 적으면 «안 올림»과 «아직 안 봤다»가 구분이 안 된다(지디 209 · 261029 17:2x).
★이 절은 «명부»가 아니다 — tests/dom/flaky-roster.gate.js 는 이 절의 이름을 명부로 세지 않는다(«측정 가지 전용» 절과 같은 길). 늘 빨강은 흔들림이 아니라 그 칸의 빨강이다 ⇒ 게이트가 계속 짚어야 맞다.
★수만 적는다(⛔원인 라벨 없음 · 「까닭」은 잰 이가 그때 적은 말 그대로). ★«실측»은 그 판의 것이다 — ⛔이 판(dev 14712a2f)에서 다시 잰 것 아님.

| spec | «흔들림»이라 세운 자리(시트 행) | 실측(몇 판 중 몇 번 빨강) | 잰 이 · 판 |
|---|---|---|---|
| `bt2-safety.dom.spec.js` T6 | 행 170 | **5/5** 빨강(o1·c1·o2·c2·전수) · 따로 **4/4** 빨강(①del ②add ③update ④일반 · retries 0) — 그때 적은 말 «골든 갱신 거절(가드가 속성 바뀜을 지움으로 읽음 = 224)» | S7 175⒝② · 2026-10-27 · o `eac99ecd` / c t175c(`eac99ecd` + editor.js 3 줄) · workers 1 · retries 0 (`S7-FIX-T0.md` · 회신 S7-172129) ／ S3 170 · 판 `7f3c6de2` (`S3-GO-261026.md` :1436~) |
| `overlay-extend-asset.dom.spec.js` A0~A9 (15 이름) | 행 137 | 이름마다 **5/5** 빨강 · 따로 1 판 **15 빨강** — 그때 적은 말 «하네스 서빙 목록에 export-formats.js 없음 → 장면 대기 30s 시간초과» | S7 175⒝② (위와 같은 다섯 런) ／ S6 (`S6-FIX5.md` :97 · «바닥 대조 안 함») · ⚠️그 하네스 길은 198 ⒣(`ffe5f920`·`9abc026a`·`b1fab51e`)로 바뀌어 이 판에 들어 있다 ⇒ 지금 판은 안 잼 |
| `section-variation-bind.dom.spec.js` V1[create]·V1[add]·V2·V3·V4 (5 이름) | 행 137 | 이름마다 **5/5** 빨강 — 그때 적은 말 «CLONE-RERENDER-01(window.rerenderTree 없음)» | S7 175⒝② (위와 같은 다섯 런) |
| `dim-label-radius-t5.dom.spec.js` G1·R1·R2·G2·R3 (5 이름) | 행 137 · 169 | 이름마다 **5/5** 빨강 · 따로 두 판 네 런(F1 B1 F2 B2) 모두 «늘 빨강 13» 안 — 그때 적은 말 «EXPECT_SHA 없음 · 장면 미성립(169 env)» | S7 175⒝② ／ S6 (`S6-FIX5.md` :776 · t50 ↔ t46 `eac99ecd`) |

`coin-sticker.dom.spec.js` (행 203) — ⛔**위 표에 안 넣었다: «늘 빨강»으로 잰 적이 없다.** S7 의 «실측 0» = 그 런 명부(41 파일)에 이 파일이 없어 **0 회 잼**이지 «0 빨강»이 아니다(S7 회신 S7-172129).
  위 «2026-10-13 · 코인 스티커(1012t1I1)» 절은 이 파일 이름을 적지 않는다(그 절의 셋 = bubble-line-plus · cmp-cell-rclick · tpl-pagepad-e81) ⇒ 그 절과 어긋나지는 않는다.
  ⇒ 흔들림도 늘 빨강도 수가 없다 = ⬜ **안 잰 것.** 올리지도 «늘 빨강»으로 닫지도 않는다 — 재는 이가 ×5 를 대면 그때 이 절이나 명부로.

## 2026-10-31 · 212 런에서 흔들린 이름 셋 (이름 ＋ 수 ＋ 분모 · ⛔까닭 안 붙임 · ×N 별도 · imac-gd-L1)

분모 = 그 판에서 그 spec 을 실은 playwright 호출 수 · 아이맥 · w1 · retries 0.

```
grid-cellpady.dom.spec.js:93 Y2         7/11 (판 6b239a24 · 5 spec 묶음) · 4/11 (판 d163b6ce · 4 spec 묶음)
grid-cellpady.dom.spec.js:83 Y1-3행     1/11 (판 6b239a24) · 1/11 (판 d163b6ce)
tpl-pagepad-e81.dom.spec.js:215 T6      1/11 (판 6b239a24) · 0/11 (판 d163b6ce)
같은 파일 앞 기록: grid-cellpady:83 Y1-2행 1/3 (판 c3ed7da8 · 2026-10-29 평소)
⛔«머지 판이 초록이다» 로 읽지 마라 — 아직 세는 중이다
```

## 2026-11-14 · u6m 전수에서 빨강 → workers 1 단독에선 초록 (이름 ＋ 수 ＋ 분모 · ⛔까닭 안 붙임 · 인텔)

```
ft-restore-remeasures-at-other-width.dom.spec.js:112 X0   빨강 1/1 (u6m 전수 · 판 f1bc677d1)
                                                          빨강 0/5 (r0914meas · workers 1 · 판 2852c9f44 · aded4a28a · 9e64f9f56 · bc69ffa72 · f1bc677d1 각 1회 · 같은 파일 X1·X2 도 0/5)
```

## ⛔측정 가지 전용 — 이 절의 이름은 레포 바닥에 없다 · 게이트 분모에서 뺀다
★이 절은 «명부» 가 아니다. 측정 가지(레포 dev 에 안 들어간 spec)에서 본 흔들림을 ★이름 ＋ 수로만 남긴다(⛔원인 라벨 없이).
★tests/dom/flaky-roster.gate.js 의 rosterSpecs 는 이 절 «안» 의 이름을 명부로 세지 않는다 — 레포에 없는 spec 이 «명부 안» 으로 읽혀 거짓 초록이 되지 않게(지디 261029 14:5x ⒞).

| 검사·갈래 | 가지(측정 전용) | 관측 |
|---|---|---|
| `q2274-handle-leak-userpath.dom.spec.js` U3(밖 클릭 → 블럭 클릭 → Delete) | `taeyang/q2274-handle-size-s3` | `28aee7d9` 판 a 에서 Delete 안 먹음 **1/3** · 원본 판 `74388784` main-a·b·c **0/3**(안 나옴) |

## 2026-11-14 · DEV-BASELINE-RED-4-01 (시트 99행) — 기존 빨강 4칸, 차단 사유 아님 (매니저 판정)
- 판 = `293833ec7` (origin/dev `2852c9f44` + 보안 20) · 전수 7857건/879파일 → 7799 passed · 54 skipped · **4 failed**
- 대조 = `3c2a3e708` (옛 로컬 dev + 같은 보안 20) 전수에서는 **0 failed** → 보안 20 이 만든 빨강 아님. 원인은 적지 않는다.

| spec · 칸 | 293833ec7 전수 |
|---|---|
| `frame-stack-to-free-296.dom.spec.js:200` N5 | 빨강 |
| `icontext-icon-size-valign.dom.spec.js:179` I6 horizontal | 빨강 |
| `icontext-icon-size-valign.dom.spec.js:179` I6 vertical | 빨강 |
| `migrate-stack-col-removed.dom.spec.js:134` M3 | 빨강 |

- ★게이트(`run-complete.gate.js`)는 **이 파일을 읽지 않는다.** 게이트가 아는 «일부러 빨강» 목록은 spec 안의 `test.fail(` 에서 뽑는다. 그래서 네 칸에 `test.fail(true, 'DEV-BASELINE-RED-4-01 …')` 를 달았다. 고치면 «예상 밖 통과»로 빨개지니, 그때 떼라.
- I6 은 루프 안 `test(\`… ${dir} …\`)` 라 정의 자리 이름이 로그 이름과 안 맞았다. 그래서 게이트가 위쪽 `for (const dir of ['horizontal', 'vertical'])` 의 값으로 **전체 이름 2개**를 펼쳐 명부에 넣게 했다(`expandLoopName`).
  - 접두로 넓히지 않는다. 못 펼치면 아무것도 넣지 않아, 그 빨강은 명부 밖으로 드러난다.
- 재평가(같은 로그를 다시 돌리지 않고 갱신된 자로만):
  - 새 자 + 새 spec → **명부 밖 빨강 0 · rc 0**
  - 새 자 + 옛 spec → 4건 · rc 1 (양성)
  - 옛 자 + 새 spec → I6 2건 · rc 1
  - 넓힘 닫힘: 가짜 `I6 … — diagonal …` 빨강 1줄을 얹은 로그 → 명부 밖 1건 · rc 1
- 261117 (워커1 · wk1/0912-dev-red4) — 넷 다 «가벼움» · 검사 쪽만 고치고 `test.fail` 뗌(제품 0줄): N5 = 경고가 90f24acfd 부터 네이티브 alert → 토스트(#editor-toast)라 토스트로 잰다 · I6 ×2 = 빈 아이콘 칸은 650a62f64 부터 내보내기에서 가시성 끔(의도)이라 진짜 빨강 아이콘 그림(imgSrc)으로 잰다(문턱 1.5 그대로) · M3 = 늘어난 호출 둘(484220824 단추 걷기 · 1a9504810 인증서 다시 그리기)을 «새 구조 오인» 아님으로 보고 29→31 · 151→160.

## 2026-11-17 · W06D O4 (0.9.12 마지막 관문) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `w2d06d-line-sticker-pos.dom.spec.js:251` O4 Highlight 두께 손잡이 끌기 — 아이맥 workers1 spec 통째 ×3: final7 1/3 · final9 1/3 · final10 1/3 · final11 3/3 · final12 2/3 빨강 · O4 단독 ×15: final10 2/15 · final11 1/15 · 인텔 전수 final12(9cda110c3) 빨강 · srv(M) 단독 ×30 + 통째 ×14 + CPU 6배 ×15 = 0 빨강.

## 2026-11-17 · t403a E1 (0.9.12 마지막 관문 둘째) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `section-mesh-corners-t403a.dom.spec.js:260` E1 더블클릭 뒤 고른 점 «tr» ← null — 인텔 전수 final13(bdb4171f1) 빨강 · final7·final12 전수 초록 · 아이맥 workers1 spec 통째 ×3: final13 0/3 · final12 1/3 빨강.
- 진단 기록(단언 무변): 실패 메시지·`[E1-DIAG]` 로그에 창 capture 사건(대상·defaultPrevented·그때 rAF 수) · is-sel(rAF 로 그림) ↔ 패널 줄 is-mesh-active(동기) · 오버레이 갈림 · 섹션 선택 · raf2 뒤 같은 값.
- 판정(아이맥 2b6165a53 E1 단독 ×20 = 1 빨강 · 통째 ×10 = 0): s0.sel=null · 패널 표 tr(동기) · rAF 0 · 사건 전부 점[tr] · 3프레임 뒤 tr · 오버레이 같음 ⇒ 검사가 is-sel(rAF 로 그림)을 그리기 전에 읽음. 고침 = 상태는 패널 표로 그 자리 단언 + 그림은 expect.poll 조건 대기(값 그대로).

## 2026-11-17 · grid-drag-cheap-render-132 G3 (0.9.12 마지막 관문 셋째) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `grid-drag-cheap-render-132.dom.spec.js:75` G3 배경 그림 칸 끌기 — 인텔 전수 final15(c1482ef1f · workers 3) ✘ 30.1s(시간 초과) · final12·final13 전수 ✓ · 아이맥 workers1 통째 ×3: final15 3/3·final13 3/3 초록(10.5s) · 아이맥 단독 0/6.
- 진단 기록(단언·대기·timeout 무변): 단계 표(booted·scene·cells·pick-click·gutters·stable·tick1~3·up·up-raf) + 실패/시간 초과 때 afterEach `[G3-DIAG]`(지금 단계·경과·.grd-inner 교체 누계·대기 중 비율 디코드·고른 상태·거터 수·칸 상자·누름 대상 · 페이지 3초 무응답 표시) · 부하 재현 = 환경 `G3_CPU=N`(CDP CPU 스로틀).
- r2(지디 인텔 별도 워크트리 grid-* workers 3 ×6): G3 6/6 초록 · 6판째 **G1-col**(:102) `page.waitForFunction` 30s 시간 초과 ⇒ 진단을 이 파일 전 칸으로(`[DRAG132-DIAG]`) · 상한 없던 공용 대기 셋에 제 이름 상한 `WAIT-cells 8s · WAIT-gutters 8s · WAIT-upRaf 5s` + 그때 값(시험 상한·retries 무변).

## 2026-11-18 · vector-svg-import V13 · group-scale-vector V2 (ty/lib-figma-admin-local) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `vector-svg-import.dom.spec.js:216` V13 섹션 밖 드랍 뒤 ⌘Z 한 번 = 넣기 전 — 지혜맥 workers1 retries0 V13·V2 만 ×3: 94d584807 2/3 빨강 · e5625ae91 2/3 빨강 · 그 전 지혜맥 e5625ae91 표적(retries 1) 재시도까지 빨강 · 94d584807 표적 회귀 DOM 초록.
- `group-scale-vector.dom.spec.js:67` V2 nw 손잡이 -100,-60 강제 다시 그린 뒤에도 — 지혜맥 workers1 retries0 ×3: 94d584807 0/3 · e5625ae91 1/3 빨강 · e5625ae91 표적(retries 1) flaky 1 · ⚠️표본 작음(통과 근거 아님).
- 교차: 94d584807→e5625ae91 diff(js/blocks/vector-block.js rebuildPenSvg · js/overlay-handles.js _onVectorResizeHandleMouseDown · js/pen-tool.js _commitEdit)는 두 칸의 장면(.svg 파일 놓기→⌘Z · ⌘G 묶음 손잡이 · 펜 아닌 circle)이 지나는 함수가 아니다(태양 코드 대조) — 최종 판정은 cand 전수.
## 2026-11-19 · cand12 전수(4cc0b8fa7) — 이름 ＋ 수 (⛔원인 라벨 없이)
- 판: 지혜맥 DOM 전수 8413(N=1) failed 8 → 인텔 fe-c 해당 6 spec ×3 재실행(402) failed 1.
- `cert-block.dom.spec.js` RH1 — 지혜맥 전수 1/1 빨강 · 인텔 ×3 0/3.
- `frame-see-through-hover-t207.dom.spec.js` T1 · T3 — 지혜맥 전수 각 1/1 빨강 · 인텔 ×3 각 0/3.
- `grid-cell-panel-handles.dom.spec.js` G1 — 지혜맥 전수 1/1 빨강 · 인텔 ×3 0/3.
- `grid-plus-g15.dom.spec.js` P1 — 지혜맥 전수 1/1 빨강 · 인텔 ×3 0/3.
- `scratch-x-flush-now.dom.spec.js` X1 · X6 — 지혜맥 전수 각 1/1 빨강 · 인텔 ×3 각 0/3.
- (고침 별도) `vector-svg-import.dom.spec.js:222` V13 — 지혜맥 전수 1/1 · 인텔 ×3 1/3 빨강 → ty/flaky-vector-v13 에서 시험 고침(조건 대기).
## 2026-11-19 · cand13 전수(fb18de9e8 · 샤딩) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `frame-align-other-inserts.dom.spec.js:140` N0 — cand13 전수 1/1 빨강 · 인텔 ×3 0/3.
- `table-col-ratio-notice-239.dom.spec.js:27` (1e999 거절) — cand13 전수 1/1 빨강 · 지혜맥 ×3 0/3.
- (고침 별도) `scratch-x-flush-now.dom.spec.js:64` X1 · X6 — cand12·cand13 전수 각 1/1 빨강(지혜맥) · 지혜맥 ×3 X6 1/3 · 인텔 ×3 0/3 → ty/flaky-x6-o 에서 시험 고침(조건 대기).
- (고침 별도) `ft-overlay-corner-123.dom.spec.js:111` O — 인텔 cand13 전수 1/1 · 인텔 ×3 1/3 빨강 → ty/flaky-x6-o 에서 시험 고침(조건 대기).
- 덧(cand14 · 40d59ea22): `scratch-x-flush-now.dom.spec.js:69` 새 [전제](✕ 가 그 좌표의 주인) — 지혜맥 workers4 ×10 9 빨강(X2 4 · X6 4 · X7 1) → 장면 전제(장 그림 다 뜸) 더함.
## 2026-11-19 · cand14 전수(e94a22d7f · 인텔·지혜맥 2분할) — 이름 ＋ 수 (⛔원인 라벨 없이)
- (고침 별도) `legacy-tpl-empty-rows-0912.dom.spec.js:149` dblPick «[전제] 더블클릭으로 그 글이 골라졌다» — 지혜맥 전수 E8 1/1 · 지혜맥 ×3 3/105(E4·E6·E8 각 1) → ty/flaky-x6-o 에서 시험 고침(조건 대기).
## 2026-11-19 · cand15 전수(933ccec3f) — 이름 ＋ 수 (⛔원인 라벨 없이)
- (고침 별도) `t13a-01-grid-img-paste.dom.spec.js:96` I3 — 지혜맥 전수 1/1 · ×3(workers2) 0/3 · 919fb30cb workers1 연기 1/1 · CTL 판 1/1 빨강 → ty/flaky-c15 에서 시험 고침(조건 대기).
- (고침 별도) `scratch-undo-linkdy-190.dom.spec.js:85` L4 — 지혜맥 전수 1/1 · ×3 3/3 빨강(차 0.052·0.086·0.240 · 전수 0.195) · 인텔 전수 초록 → ty/flaky-c15 에서 시험 고침.
- (고침 별도) `itb-icon-popover.dom.spec.js` K:70(전수) · O:61 · S:84(×3 각 1) — 지혜맥 → ty/flaky-c15 에서 시험 고침(조건 대기).

## 2026-11-21 · t13d-02 A1 (0.9.13 t13d 가지) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `t13d-02-grid-handles-on-create.dom.spec.js:13` A1 «★생성 직후 = 클릭 뒤와 같은 손잡이»(:36) — 인텔 t13d-04 CTL-elastic 판에서 빨강 1/1(생성 직후 «e,n,ne,nw,s,se,sw,w» ↔ 클릭 뒤 «n,nw,sw,w») · 지혜맥 같은 판 ×8(workers 4) 0/8.
- 그 뒤 spec 의 읽는 시점을 고침(태양 · 이 가지 다음 커밋 · 단언 그대로): 지혜맥 ×24(workers 6 · retries 0) 0/24 · 양성대조 t13d-02-CTL 1/1 빨강(«★생성 직후 손잡이 8개»).

## 2026-11-21 · scratch-layer-order L3 (t13d 가지 회귀 확인 런) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `scratch-layer-order.dom.spec.js:229` L3 — 지혜맥 16 spec 묶음 workers 1 · retries 0 (판 7a07060b2 + 시험 고침) 빨강 1/1(`page.goto` 30s) · 같은 spec 통째 ×5 0/5 · 대조 9a724fb78 같은 묶음 0/1.
- `text-dot-over.dom.spec.js:689` D14 — 지혜맥 13 spec 묶음 workers 1 · retries 0 (판 1c80b2477) 빨강 1/1 · 같은 판 16 spec 묶음(같은 시험 고침 · 주석 자리만 다름) 0/1 · D14 단독 ×10 0/10 · spec 통째 ×3 0/3.
- `grid-step.dom.spec.js:118` G4 «[전제] 효과 고른 그리드에 올리면 ▶» — 지혜맥 그리드 묶음 workers 4 · retries 0 (판 4d4e9a438 + t13D-02 옵션①) 빨강 1/1 · 같은 판 단독 ×6 0/6 · 고치기 전 판 단독 ×3 0/3.

## 2026-11-21 · dev16 전수 — 이름 ＋ 수 (⛔원인 라벨 없이)
- `ft-restore-remeasures-at-other-width` X0 — 인텔 dev16 전수(e648a47b2) 1/1 빨강 · 같은 sha 아이맥 재기 0/1.

## 2026-11-24 · 그리드=프레임모드 트랙(ds/grid-frame-mode) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `frame-resize-panel-width.dom.spec.js:71` FP2 — srv 프레임 손잡이 이웃 12 spec 묶음 workers 1 · retries 0 (판 9a3c1cfd3 직전 작업트리) 빨강 1/1 · 같은 판 단독 ×2 0/2 · B3 뺀 판(HEAD 8 파일 되돌림) 단독 ×2 0/2.
- `frame-grid-p1.dom.spec.js:124` G4 — srv frame-grid-p2a·p1·이웃 4 spec 묶음 workers 1 · retries 0 (판 455d0daf4 직전 작업트리) 빨강 1/1 · 같은 판 단독 ×4 0/4.
- `grid-row-gutter-longtask-207-208.dom.spec.js:101` N1 — 인텔 표적 253 spec workers 4 · retries 1 (판 a0a174ec2) flaky 1 · 같은 판 단독 workers 1 ×3(retries 0) 0/3.

## 2026-11-24 · cert-block RH1 (tp/0914-position-std) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `cert-block.dom.spec.js:688` RH1 «모서리 손잡이로 폭 조절 · ⌘Z» — srv 표적 1 워커 flaky 1/1 · 머리 144117799 workers 1 ×8: 3/8 · 0/8 · 1/8 빨강 · 제품 파일을 ed5971b62(Position 앞)로 바꾼 판 ×8: 5/8 · 2/8 빨강.

## 2026-11-24 · Position frame·zoom 표적 (tp/0914-position-std 4e1e23489) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `t13d-02-grid-handles-on-create.dom.spec.js:17` A1 — srv 표적 1 워커 flaky 1/1 · 머리 ×5 0/5 · 제품 파일 c04fbfb8b 판 ×5 0/5 빨강.
- `u3-purple-outline-geometry.dom.spec.js:131` U2 — srv 표적 1 워커 flaky 1/1 · 머리 ×5 0/5 · 제품 파일 c04fbfb8b 판 ×5 0/5 빨강.
- `slide-frame-cells.dom.spec.js:408` R3 — srv 공유 DOM 10 파일 1 워커(94) 빨강 1/1(놓기 = insert, 기대 slidecell) · 단독 ×3 0/3(통합 9b7820839+)
- `iconify-bundle-preview.dom.spec.js:59 B2` — 수지 합친 판 표적 651abaee6(5443 · 1 워커) 빨강 1/1 · 단독 ×3 0/3(651abaee6)
- `itb-photo-upload-door.dom.spec.js:121 U1` — 수지 합친 판 표적 651abaee6(5443 · 1 워커) 빨강 1/1 · 단독 ×3 0/3(651abaee6)
- `sec-asset-url-card-noop.dom.spec.js:89 U3` — 수지 합친 판 표적 651abaee6(5443 · 1 워커) 빨강 1/1 · 단독 ×3 0/3(651abaee6)
- `slide-fb.dom.spec.js:57 F1b` — 수지 합친 판 표적 651abaee6(5443 · 1 워커) 빨강 1/1 · 단독 ×3 0/3(651abaee6)
- `ial-0913b.dom.spec.js:54 I2` — 수지 2차 합친 판 표적 7250496e2 빨강 1/1 · srv 단독 ×3 0/3(2aec0dbe9)
- `t13d-02-grid-handles-on-create.dom.spec.js:17 A1(수지 두 번 빨강 · srv 늘 초록 — 기계 몫 의심)` — 수지 2차 합친 판 표적 7250496e2 빨강 1/1 · srv 단독 ×3 0/3(2aec0dbe9)
- `w2c-1020t2.dom.spec.js:306 F4b` — srv 꼬리 빨강 1/1 · 다시 0/1(2aec0dbe9)
## 2026-11-23 · 통일판 2맥(아이맥·수지) 전수 — 이름 ＋ 수 (⛔원인 라벨 없이)
- `t13d-02-grid-handles-on-create.dom.spec.js:17` A1 — 2맥(아이맥·수지) 전수(f7bda8bd8) 1/1 빨강 · 앞 판 7b69bcbd5 전수(수지 샤드) 1/1 빨강 · f7bda8bd8 수지 단독 workers 1 ×3 0/3.

## 2026-11-23 · tp/0913-check 묶음 2(srv 좁게) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `cert-block.dom.spec.js:646` IE1 — srv 6 spec 묶음 workers 1 · retries 1(판 3bd41ee18 작업트리) 첫 시도 빨강 1/1 · 재시도 초록.
- `cert-block.dom.spec.js:688` RH1 — 같은 판 · 같은 묶음 첫 시도 빨강 1/1 · 재시도 초록.

## 2026-11-23 · tp/0913-check 050b801e8(수지맥 70벌 + census) — ★흔들림 아님 · 조사 중 → 갈림(아래)
- `cert-block.dom.spec.js:646` IE1 — 수지맥 050b801e8 전수 · w1 재실행에서 RH1 과 번갈아 빨강 1 · tp/front f27025897 판 같은 범위 39/39 초록.
- `cert-block.dom.spec.js:688` RH1 — 같은 판 · 같은 재실행에서 IE1 과 번갈아 빨강 1.

## 2026-11-24 · ★위 cert-block IE1 · RH1 = «흔들림 아님» 정정(지디 261123 — 4번 중 3번 빨강 · w1 단독도 빨강)
- srv 1 워커 ×5: tp/front f27025897 = 10/10 초록 · check 50020b0c5 = RH1 3/5 빨강 ⇒ check 가지 탓.
- 파일 갈라 보기(복사로 끼움): prop-cert.js 옛 판 = 여전히 빨강 · CSS 옛 판 = 빨강 · 섹션 두 파일 옛 판 = 5/5 초록(하나씩은 2/5 빨강).
- 실측: 블럭이 두 자리 중 하나에 선다(se 손잡이 906,621 / 1257,1096 = 화면 밖) — 부트 뒤 배율 맞추기와 재는 때가 겹침(하네스 waitStableRect 머리말의 그 병).
- 고침 = 시험(제품 아님): IE1 틀 · RH1 블럭·손잡이를 waitStableRect 로 멈춘 뒤 잼 → srv 1 워커 ×5 10/10 · ×10 20/20.

## 2026-11-24 · tp/0913-grid-paste 30bcb7f38(수지맥 관련 89벌) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `t902-copy4.dom.spec.js:71` C3 ⌘D(CELLS 표 C3 줄) — 수지맥 89벌 1/1 빨강 · workers 1 재실행 5/5 초록 · 인텔 열차 전수에서도 같은 파일 빨강 기록(지디).

## 2026-11-24 · slide-frame-cells U1 (ty/0913b-sbar) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `slide-frame-cells.dom.spec.js:570` U1 «한 번 = 슬라이드만 · 두 번 = 펼침 · 덮개 배율 10 에서도» — srv 단발(safe-run · workers 1 · retries 0 · 판 b41407a81 = 219b40101 + 시험 글자만) 빨강 1/1(«★두 번 = 펼침») · 같은 판 바로 다시 0/1(40/40).

## 2026-11-24 · 열차 train/0913-c 재전수(5d4338419 · 인텔 workers 2) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `iconify-bundle-preview.dom.spec.js:59` B2 — 인텔 전수 1/1 빨강 · 인텔 workers 1 ×3 0/3 · srv workers 1 ×5 0/5 · srv workers 2 ×3 0/3.
- `s3v-icon-text.dom.spec.js:122` ⒤⒦ — 인텔 전수 1/1 빨강 · 인텔 workers 1 ×3 0/3.
- `ft-restore-remeasures-at-other-width.dom.spec.js:112` X0 — 인텔 전수 1/1 빨강 · 인텔 workers 1 ×3 0/3(앞 2026-11-21 dev16 줄과 같은 칸).

## 2026-11-24 · ds/0914-table-unify S2 이웃 묶음(srv workers 1 · 3파일씩) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `asset-imgedit-copy-scratch-1116.dom.spec.js:88` S3 — srv 묶음 1/1 빨강(재시도 초록) · srv workers 1 단독 ×3 0/3.

## 2026-11-24 · train/0913-d 표적 438(e301ce57f) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `text-dot-anchor-clip.dom.spec.js:118` S2 — srv 표적 1 워커 flaky 1/1 · 머리 ×6 0/6 · dev bb85e952f 제품 판 ×6 0/6 빨강.

## 2026-11-24 · tp/0914-applayout-std 표적 621(A2 e106672c7) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `grid-bg-radius-handle.dom.spec.js:123` H4 — srv 표적 1 워커 빨강 1/1 · 단독 ×3 0/3.
- `slide-frame-cells.dom.spec.js:571` U1 — srv 표적 1 워커 빨강 1/1 · 단독 ×3 0/3.

## 2026-11-25 · tp/0914-applayout-std 통합 표적(C3 a5d39dac4) — 이름 ＋ 수
- `u3-purple-outline-geometry.dom.spec.js:131` U2 — 수지 표적 1 워커 빨강 1/1 · 단독 ×3 0/3(C3 머리) · P 머리 ×3 0/3.

## 2026-11-24 · tp/0913-ifg-edit 표적 — 이름 ＋ 수 (⛔원인 라벨 없이)
- `itb-photo-upload-door.dom.spec.js:165` U2 — 파일 통째 srv workers 1 ×5: tp/front(f27025897 파일) 2/5 흔들림 · 가지(c033b6ba1) 3/5 흔들림 · U2 단독 ×5 둘 다 0/5.
- `itb-photo-upload-door.dom.spec.js:146` U3 — 표적(가지 a~g 고침 · 파일 통째 · srv workers 1) 1/1 빨강 · 같은 판 ×3 0/3. 같은 파일 `:121` U1 — 922cd91ae ×3 1/3.

## 2026-11-28 · 아이맥 전수 t0913k24(train 48ed1c272) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `ft-restore-remeasures-at-other-width.dom.spec.js:112` X0 — 아이맥 전수 1/1 빨강(«폭이 같다 169 vs 169») · 앞 전수 t0913k22(4689b2140) 초록 · 인텔 workers 1 ×3 = 4689b2140 0/3 · 48ed1c272 0/3 · c30194832 0/3(앞 2026-11-21 dev16 · 2026-11-24 train/0913-c 줄과 같은 칸 · 세 번째).

## 2026-11-28 · 유닛 tests/unit/minify-dist.test.mjs M6(ty/bgremove-free 판 · 인텔 esbuild) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `minify-dist.test.mjs` M6 «asar 검증 — 스테이징 asar 통과…» — 인텔 유닛 전수(판 dd593a376 + 29행 패치) 1/1 빨강(«스테이징 사본과 다름: js/io/c.js · main.js · 고지 사라짐 main.js») · 같은 패치 앞 전수 0/1 · 그 파일 단독 ×5 0/5 · 다시 전수 0/1. ★DOM 이 아니라 유닛 칸 — 이 명부(DOM)에 «유닛 흔들림»도 같이 적음(유닛 명부 없음).

## 2026-12-12 · 유닛 tests/unit/figma-fill-hidden-f7.test.mjs R2·R5(srv 부하 판) — 이름 ＋ 수 ＋ 근거(부하 · 지디 판정)
- `figma-fill-hidden-f7.test.mjs:118` R2 · `:393` R5 — srv 유닛 판(load 5~6)에서 한 칸 45~100 s(시간 한도 가까이) · 같은 파일 홀로 44/44 초 · 19 s ⇒ 부하 의존 · 내용 결함 아님. 시험 손 0(단언·시간 한도 그대로 · 이 줄만). 근거 출처 = 탑 261212(지디 판정) · 판 시각은 그 보고.

## 2026-12-13 · 유닛 tests/unit/sec-figma-relay-origin.test.js WP — 이름 ＋ 수 (⛔원인 라벨 없이)
- `sec-figma-relay-origin.test.js:112` WP «[양성대조] 검사 줄만 뺀 사본 중계엔 W1~W3 Origin 이 붙는다» — 아이맥 유닛 전수(npm test · 정답지 가지 tp/0915-golden-f3-trunc-32a0 · 시험 파일만 바뀐 판) 1/4 빨강(«W1 검사 없이도 막혔다 … {"ok":false,"status":404}») · 같은 판 그 파일 홀로 ×2 0/2(9/9 초). 시험 손 0(이 줄만 · imac-탑-f3 · 탑 261213 04:2x).

## 2026-12-15 · DOM comp-tab-scope S-10(73 sticker-count-marking) — 이름 ＋ 수 (⛔원인 라벨 없이)
- `comp-tab-scope.dom.spec.js:164` S-10 «탭 줄 범위 — 상태 73~75» — 아이맥 9파일 표적 한 판(dbc37ab12) 1/1 빨강(«못 연 상태 — 장면 문제» · «73 sticker-count-marking: page.waitForFunction: Timeout 30000ms exceeded.») · 파일 통째 ×5 99ee2459f 0/5 · dbc37ab12 0/5 · S-10 홀로 0/2(99ee · dbc 하나씩). 근거 srv goditor-0915-comp/FLAKE-comp-tab-S10-99ee-vs-dbc-f4.md · 시험 손 0(이 줄만 · imac-탑-f4 · 탑 261215).

## 2026-12-15 · DOM slide-cell-first-text-drag-t6-08-f4 E3 — 이름 ＋ 수 (⛔원인 라벨 없이)
- `slide-cell-first-text-drag-t6-08-f4.dom.spec.js:71` E3 «[대조] 슬라이드 통째 끌기(진입 안 함) = 아래 섹션으로 옮겨짐» — s0pos ×30 에서 1/30 빨(«s1» = 슬라이드가 아래 섹션으로 안 옮겨짐) · 고침 2ace36f93 앞뒤 같음 · 까닭 짐작 모름 · f4 ×3 판은 3/3 초. 시험 손 0(단언 그대로 · 탑·지디 판 261215).

## 2026-12-15 · DOM table-bs-scope ④ — 이름 ＋ 수 (⛔원인 라벨 없이)
- `table-bs-scope.dom.spec.js:61` ④ «모달(role=dialog · aria-modal) 안 포커스 ⌫ = 행·표 지움 0» — 아이맥 표적 판(train 1dbe105b3) 1/23 빨 · TimeoutError page.waitForFunction 3000ms(장면 기다림) · 같은 판 ×20 = 20/20 초 · 바탕 8e79f0b3d 1/1 초. 시험 손 0.

## 2026-12-16 · 유닛 tests/unit/mcp-health-origin.test.js — 이름 ＋ 수 (⛔원인 라벨 없이)
- `mcp-health-origin.test.js` — srv 유닛 판 1/1 빨 «[mcp-harness] 테스트 서버가 OWN_FORBID(tests/e2e/run-app.sh)의 포트 9381 를 잡았다. 중단한다.» · 아이맥 홀로(node --test 그 파일 · ng 8f521ecea) ×20 = 0/20 빨 · 합 1/21. 시험 손 0.

## 2026-12-17 · DOM tests/dom/rp-301-drag-no-text-select-f5.dom.spec.js — 이름 ＋ 수 (⛔원인 라벨 없이)
- `rp-301-drag-no-text-select-f5.dom.spec.js` [지킴] «편집 안 드래그 = 글 선택» — 아이맥 ×20: 바탕 5d61296fe 11/20 빨 · 고침 2decbfce8 8/20 빨 · 주 단언(끌기 뒤 글 선택 0)은 바탕에서도 초(헤드리스 재현 0) → 지디 261217 ⓐ: train 에 안 들임 · #301 지킴 = 실앱 대본(허브 mikasa/t301-t311-fix2/ + t311-tinystep/instrument-301.js) + #320 spec(편집 중 글 고름 · ng) · 빚 = 대성 새 줄(헤드리스 지킴 세우기)

## 2026-12-19 · DOM tests/dom/rp-246-frame-corner-drag-f5.dom.spec.js — 이름 ＋ 수 (⛔원인 라벨 없이)
- `rp-246-frame-corner-drag-f5.dom.spec.js:52` [대조] «모서리 따로 끔 = nw 손잡이 끌기 → 넷 같이» — train 88e9ab515: f8 ×20 w1 6/20 빨 · w2 13/20 빨 · 인텔 ×20 w1 20/20 빨 · 시험 고침 457aa03b8(시험만) 인텔 ×20 w1 0/20 빨 · 파일 ×3 9/9 초

## 2026-12-19 · DOM tests/dom/pen-outside-section.dom.spec.js — 이름 ＋ 수 (⛔원인 라벨 없이)
- `pen-outside-section.dom.spec.js` S2·S4·S6 [전제] «놓을 자리 안내(아밍)» · «그림 갈래(grdAssetSrcOf)를 탔다» 5초 넘김 — 아이맥 ×1 w2: #336 고침 b29d4e38f 두 줄 동시 3/6 빨(S2·S4·S6) · 홀로(두 자리 쥠) 고침 b29d4e38f 1/6 빨(S4) · 바탕 train aece5f46a(#336 고침 0) 1/6 빨(S6) · 본 단언 전 전제 단계만 · ×20 아직 0

## 2026-12-21 · DOM tests/dom/train-382-drag-no-text-selection-b.dom.spec.js — 이름 ＋ 수 (⛔원인 라벨 없이)
- `train-382-drag-no-text-selection-b.dom.spec.js:71` K1 «안 고른 채 자유배치 프레임 안 글 끌어 아래로 = 글 선택 0 · 지나간 블럭 고름 0» — 앞 ×5 3~4/5 빨(train·ng·rc 어디나 · [전제] 누름 점 임자 null/topbar = 장면 짜임 · f8 RUN-qrc5-imac-f8-261221.log) → 갈래 B ng 563bebd0b 장면 고침 뒤 ×20 20/20 초

## 2026-12-21 · DOM tests/dom/rp-secclip-float-move-paths-f4.dom.spec.js — 이름 ＋ 수 (⛔원인 라벨 없이)
- `rp-secclip-float-move-paths-f4.dom.spec.js:90` R5 «⌘Z → 넘친 자리로 돌아옴 = --sec-clip 그 자리 값» — ×20 머리 e2c1d8fb8 19/20 초 · 바탕 41f2bde97 19/20 초 = 옛 흔들 1/20(머리 탓 아님)

## 2026-12-21 · DOM tests/dom/ng-110-cell-clip-toggle-red.dom.spec.js — 이름 ＋ 수 (⛔원인 라벨 없이)
- `ng-110-cell-clip-toggle-red.dom.spec.js:147` K2 «[대조] 일반 프레임 Clip content = 누름 값 뒤집힘 · ⌘Z 한 번 = 앞 값» — rc 0a0eac611 인텔 표적 1/1 빨(짐 많은 자리) · ng eff1226bd 짐 ×20 20/20 초(탑-b · workers 4) · 시험 고칠 것 0

## 2026-12-21 · unit tests/unit/crash-record.test.mjs — 이름 ＋ 수 (⛔원인 라벨 없이)
- `crash-record.test.mjs:110` U-H2-1 «렌더러가 죽으면 crash-*.json 이 남는다 — 판정기가 PRESENT 라고 말한다» — CI t452b 1/1 빨(2ms) · 혼자 ×20 20/20 초(아이맥 · s0pos 4a5a38cf8 · f8 RUN-u452-crash-record-imac-f8-261221.log) · 시험 굳힘(시험만 · 단언 무변) 뒤 짐 ×20 초

## 정리 메모(흔들림 아님) · 2026-12-27 · tests/dom/fixtures/bt2-grid-panel-golden.json — 읽는 spec 0
- U403 라벨 L4/L5 근거 판(인텔 · 바탕 107a61bcf vs l5 3e1a1a5f4 둘 다 74/7/1 · 실패 글 같음)에서 이 골든을 읽는 자가 없음 확인(panel-frame.test · sz27 은 주석만) · 손 0(지디 261227) · 지울지·다시 이을지는 정리 때

## 2026-12-29 · DOM tests/dom/ng-13249-46.dom.spec.js — 이름 ＋ 수 (⛔원인 라벨 없이)
- `ng-13249-46.dom.spec.js:65` L3 «⌥L = 고른 것(새 그리드) 아래 전부 접기» — 1/20 · 8896091fe · s0pos ×20(grade-in/flaky4-8896.md 7d84191b) · 첫 오류 «[전제] 진짜 클릭 = 그리드 고름» :70 · 원인 라벨 0
- 8896 0/20: `ng-381-fill-width-handle-to-fixed-red-b.dom.spec.js` R1 · `newgrid-36-component-reinsert-drag-red-f4.dom.spec.js` RC · `newgrid-cell-select-lines.dom.spec.js` N1 (00d62 빨과 견준 판정 아님)

## 2026-12-29 · DOM tests/dom/pen-outside-section.dom.spec.js · rp-secclip-float-move-paths-f4.dom.spec.js — 이름 ＋ 수 (⛔원인 라벨 없이)
- `pen-outside-section.dom.spec.js:164` S4 «[음성] 조작된 펜 속성 SVG → 검증 null · 섹션에 놓으면 그림 길(벡터 0)» — 5/20 · 8896091fe · s0pos ×20(grade-in/flaky4b-8896.md d33382a5) · 첫 오류 «[전제] 놓을 자리 안내(아밍)» :67 (5번 다 같음) · 원인 라벨 0
- `rp-secclip-float-move-paths-f4.dom.spec.js:83` R4 «정렬 단추 Top(섹션) → --sec-clip 새 자리 값» — 1/20 · 8896091fe · 같은 판 · 첫 오류 «[전제] 떠 있는 글 Position Y 칸» element(s) not found :45 · 원인 라벨 0
- 8896 0/20: `rp-197-export-page-pady-f5.dom.spec.js:12` #197 · `shape-quad-export-331-r2-f4.dom.spec.js:86` E asset

## 2026-12-29 · DOM tests/dom/cardlist-label-eye-red-f4.dom.spec.js — 이름 ＋ 수 (⛔원인 라벨 없이)
- `cardlist-label-eye-red-f4.dom.spec.js:200` E6p separate «친 글 HELLO · 숨김 뒤 PNG = 라벨 바탕 #0068ff 없음 · 글 남음» — 19/20 빨 · 8896091fe · s0pos ×20(grade-in/flaky4c-8896.md 274325a2) · 첫 오류 18번 «TimeoutError: page.waitForFunction: Timeout 6000ms exceeded.» :115(섹션 히트존 클릭 뒤 섹션 고름 · Export 단추 기다림) · 1번 «[전제] 누를 점 = 카드 목록 안» :47 · 원인 라벨 0
