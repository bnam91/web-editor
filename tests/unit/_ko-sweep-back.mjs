/* 지디 261224 A 한글 · 0.9.16 · 되돌림 짝 151 · C7 블럭 짝 22
 * _ko-sweep-back.mjs — 0.9.16 A 한글→영어(현빈 GO 18940 · 지디 261224 A 한글 · 옛 핀 갈음) 낱말 되돌림
 *   _p13-back.mjs 와 같은 법: 바이트 시험이 옛 판(커밋·골든·해시)과 견줄 때 «A 판이 일부러 바꾼 낱말»만 옛 한글로 되돌린다 → 그 밖 바이트는 한 글자도 같아야(단언 약화 0)
 *   짝 = 짓는 쪽 판(7a62ef984) 산출과 옛 기대의 토큰 차에서 기계로 뽑은 것(옛 = 한글 · 새 = 한글 0 만) · 정확한 글 짝만 · 긴 것 먼저 */
export const KO_SWEEP_PAIRS = [
  ['Constrain proportions — W and H change together', '비율 사슬 — 켜면 W 를 바꿀 때 H 가 비율대로(H 도 같다)'],
  ['"Link left and right"', '"좌우 같이"'],
  ['Top and bottom share one value — separate editing comes in a later version', '위·아래는 같은 값 — 따로 고치기는 다음 판'],
  ['Tag padding', '태그 좌우'],   // 라벨 span · 끌기 title · aria 세 자리 같은 낱말
  ['"Horizontal position follows the flow order"', '"가로 자리는 흐름 차례가 정해요"'],
  ['"Drag left or right to change the angle"', '"좌우로 끌면 각도가 바뀐다"'],
  ['"Rotate 90° clockwise"', '"90° 시계 방향 회전"'],
  ['"Rotation angle"', '"회전 각도"'],
  ['"Flip horizontal"', '"좌우 반전"'],
  ['"Flip vertical"', '"상하 반전"'],
  /* ★짝 덧(f8 · 지디 261225 A 넓은 판 · 골든 바이트 되돌림 미리 GO): fill-std-366 G2 지금↔핀 글 토큰 차에서 기계로 뽑음(같은 줄 뼈대 · 속성값·글 마디만 · 겹침 없는 앞뒤 고정 글로 좁힘 · 다른 줄 깨뜨림 0 확인) */
  ["/span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-one\"><span class=\"prop-xy-label ui-app-scrub\" id=\"zm-size-num-scrub\" title=\"Size · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"zm-size-num\" min=\"20\" max=\"600\" step=\"1\" value=\"260\" ", "/span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-one\"><span class=\"prop-xy-label ui-app-scrub\" id=\"zm-size-num-scrub\" title=\"크기 · drag to change\"><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"zm-size-num\" min=\"20\" max=\"600\" step=\"1\" value=\"260\" "],
  ["><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"zm-size-num\" min=\"20\" max=\"600\" step=\"1\" value=\"260\" aria-label=\"Size\"></div></div><div class=\"ui-s2-cell\" aria-hidden=\"true\"></div><span class=\"ui-lay-spacer\" aria-hidden=\"true\"></span></div>", "><svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 4.5h8M2 7.5h8M4.5 2 3.5 10M8.5 2l-1 8\"></path></svg></span><input type=\"number\" class=\"prop-number\" id=\"zm-size-num\" min=\"20\" max=\"600\" step=\"1\" value=\"260\" aria-label=\"크기\"></div></div><div class=\"ui-s2-cell\" aria-hidden=\"true\"></div><span class=\"ui-lay-spacer\" aria-hidden=\"true\"></span></div>"],
  ["><svg width=\"14\" height=\"14\" viewBox=\"0 0 16 16\" fill=\"none\"><path fill=\"currentColor\" d=\"M7.25 2h1.5v2.5H13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5H8.75v1H12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5H8.75V14h-1.5v-2.5H4a.5.5 0 0 1-.5-.5V9a.5.5 0 0 1 .5-.5h3.25v-1H4a.5.5 0 0 1-.5-.5V5a.5.5 0 0 1 .5-.5h3.25z\"></path></svg></button><button class=\"prop-align-btn\" id=\"sec-align-right\" title=\"Align right\" ", "><svg width=\"14\" height=\"14\" viewBox=\"0 0 16 16\" fill=\"none\"><path fill=\"currentColor\" d=\"M7.25 2h1.5v2.5H13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5H8.75v1H12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5H8.75V14h-1.5v-2.5H4a.5.5 0 0 1-.5-.5V9a.5.5 0 0 1 .5-.5h3.25v-1H4a.5.5 0 0 1-.5-.5V5a.5.5 0 0 1 .5-.5h3.25z\"></path></svg></button><button class=\"prop-align-btn\" id=\"sec-align-right\" title=\"오른쪽 정렬\" "],
  ["><svg width=\"14\" height=\"14\" viewBox=\"0 0 16 16\" fill=\"none\"><path fill=\"currentColor\" d=\"M3 2h1.5v12H3zM6.5 4.5h6a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-6zm0 4h4a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-4z\"></path></svg></button><button class=\"prop-align-btn\" id=\"sec-align-center\" title=\"Align center\" ", "><svg width=\"14\" height=\"14\" viewBox=\"0 0 16 16\" fill=\"none\"><path fill=\"currentColor\" d=\"M3 2h1.5v12H3zM6.5 4.5h6a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-6zm0 4h4a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-4z\"></path></svg></button><button class=\"prop-align-btn\" id=\"sec-align-center\" title=\"가운데 정렬\" "],
  ["        <div class=\"ui-s2-main prop-row\"><div class=\"ui-s2-cell\"><span>Size</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-one\"><span class=\"prop-xy-label ui-app-scrub\" id=\"zm-size-num-scrub\" ", "        <div class=\"ui-s2-main prop-row\"><div class=\"ui-s2-cell\"><span>크기</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-one\"><span class=\"prop-xy-label ui-app-scrub\" id=\"zm-size-num-scrub\" "],
  ["        <div class=\"ui-s2-main prop-row\"><div class=\"prop-align-group\" id=\"sec-align-group\" style=\"flex:1 1 0;flex-wrap:nowrap;min-width:0\"><button class=\"prop-align-btn\" id=\"sec-align-left\" title=\"Align left\" ", "        <div class=\"ui-s2-main prop-row\"><div class=\"prop-align-group\" id=\"sec-align-group\" style=\"flex:1 1 0;flex-wrap:nowrap;min-width:0\"><button class=\"prop-align-btn\" id=\"sec-align-left\" title=\"왼쪽 정렬\" "],
  ["title=\"When on, parts outside the section edge are clipped on the canvas and in preview. When off, they show outside (working aid). Exported PNGs are always clipped to the section size.\"", "title=\"켜면 섹션 경계 밖으로 나간 부분을 캔버스·미리보기에서 자릅니다. 끄면 캔버스·미리보기에서 밖까지 보입니다(작업 보조). 내보내기 PNG는 항상 섹션 크기로 잘림.\""],
  ["        <label class=\"ui-check\" data-part=\"check\"><input type=\"checkbox\" class=\"ui-check-box\" id=\"icb-clip-toggle\" checked=\"\"><span class=\"ui-check-label\">Clip content</span></label>", "        <label class=\"ui-check\" data-part=\"check\"><input type=\"checkbox\" class=\"ui-check-box\" id=\"icb-clip-toggle\" checked=\"\"><span class=\"ui-check-label\">내용 자르기</span></label>"],
  ["title=\"Horizontal padding — Applies only when this row is laid out horizontally (cols) — in vertical layout the circle is centered, so side padding cancels out\"", "title=\"Horizontal padding — 이 행이 «가로 배치(cols)»일 때만 적용됩니다 — 세로 배치에서는 원이 가운데 정렬이라 좌우 패딩이 상쇄됩니다\""],
  ["<span>Size</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-one\"><span class=\"prop-xy-label ui-app-scrub\" id=\"zm-size-", "<span>크기</span><div class=\"prop-icon-input\" data-part=\"number\" data-field=\"layout-one\"><span class=\"prop-xy-label ui-app-scrub\" id=\"zm-size-"],
  ["title=\"Applies only when this row is laid out horizontally (cols) — in vertical layout the circle is centered, so side padding cancels out\"", "title=\"이 행이 «가로 배치(cols)»일 때만 적용됩니다 — 세로 배치에서는 원이 가운데 정렬이라 좌우 패딩이 상쇄됩니다\""],
  ["title=\"Ignore Auto Layout — Frame — take it out of auto layout and keep it in place (formerly «overlay»). Click again to put it back.\"", "title=\"Ignore Auto Layout — 프레임을 자동배치에서 빼서 그 자리에 둔다(옛 «오버레이»). 다시 누르면 원래 자리로 돌아간다.\""],
  ["title=\"Section width is fixed to the page width (it cannot change per section) — choose the export width in Export\"", "title=\"섹션 너비는 페이지 폭으로 고정이에요(섹션마다 못 바꿔요) — 내보낼 폭은 Export 에서 골라요\""],
  ["title=\"Vertical padding — The bubble tail is detached from the body, so top/bottom padding is locked\"", "title=\"Vertical padding — 말풍선 꼬리가 몸통에서 떨어져 상하 패딩은 막혀 있어요\""],
  ["title=\"Bottom padding — The bubble tail is detached from the body, so top/bottom padding is locked\"", "title=\"Bottom padding — 말풍선 꼬리가 몸통에서 떨어져 상하 패딩은 막혀 있어요\""],
  ["title=\"Opacity of the whole background (color and image) — the % in the color field is color only\"", "title=\"배경 전체(색·이미지)의 투명도 — 위 색 칸 % 는 색만\""],
  ["aria-label=\"Flip horizontal — Flip comes in a later version (after the new save key is reviewed)\"", "aria-label=\"좌우 반전 — 반전은 다음 판(새 저장 키 검토 뒤)\""],
  ["title=\"Top padding — The bubble tail is detached from the body, so top/bottom padding is locked\"", "title=\"Top padding — 말풍선 꼬리가 몸통에서 떨어져 상하 패딩은 막혀 있어요\""],
  ["aria-label=\"Flip vertical — Flip comes in a later version (after the new save key is reviewed)\"", "aria-label=\"상하 반전 — 반전은 다음 판(새 저장 키 검토 뒤)\""],
  ["title=\"Horizontal padding — Assets have no padding — the row width is set by «Exclude padding»\"", "title=\"Horizontal padding — 에셋은 패딩 칸이 없어요 — 줄 폭은 «패딩 제외»로 정해요\""],
  ["title=\"Vertical padding — Assets have no padding — the row width is set by «Exclude padding»\"", "title=\"Vertical padding — 에셋은 패딩 칸이 없어요 — 줄 폭은 «패딩 제외»로 정해요\""],
  ["title=\"Vertical padding — Sections have no top padding — set bottom in individual padding\"", "title=\"Vertical padding — 섹션은 위 패딩이 없어요 — 아래는 개별 패딩에서\""],
  ["title=\"Width follows the row (Fill) — switch Width sizing to Fixed to type a value\"", "title=\"너비는 줄 폭이 정해요(Fill) — Width sizing 을 Fixed 로 바꾸면 칠 수 있다\""],
  ["title=\"Top and bottom share one value — separate editing comes in a later version\"", "title=\"위·아래는 같은 값 — 따로 고치기는 다음 판\""],
  ["title=\"The bubble tail is detached from the body, so top/bottom padding is locked\"", "title=\"말풍선 꼬리가 몸통에서 떨어져 상하 패딩은 막혀 있어요\""],
  ["title=\"Horizontal padding — Shapes have no padding — set the size with W and H\"", "title=\"Horizontal padding — 도형은 패딩 칸이 없어요 — 크기는 W·H 로 정해요\""],
  ["title=\"Vertical padding — Shapes have no padding — set the size with W and H\"", "title=\"Vertical padding — 도형은 패딩 칸이 없어요 — 크기는 W·H 로 정해요\""],
  ["id=\"sec-bg-img-btn\" style=\"flex:1 1 0;min-width:0;margin-top:0\">Choose image<", "id=\"sec-bg-img-btn\" style=\"flex:1 1 0;min-width:0;margin-top:0\">이미지 선택<"],
  ["        <button class=\"prop-align-btn active\" data-tail=\"none\">None</button>", "        <button class=\"prop-align-btn active\" data-tail=\"none\">없음</button>"],
  ["        <button class=\"prop-align-btn active\" data-tape=\"none\">None</button>", "        <button class=\"prop-align-btn active\" data-tape=\"none\">없음</button>"],
  ["title=\"Flip comes in a later version (after the new save key is reviewed)\"", "title=\"반전은 다음 판(새 저장 키 검토 뒤)\""],
  ["title=\"Assets have no padding — the row width is set by «Exclude padding»\"", "title=\"에셋은 패딩 칸이 없어요 — 줄 폭은 «패딩 제외»로 정해요\""],
  ["title=\"Logo presets set the width — choose another preset to type a value\"", "title=\"로고 프리셋은 폭을 프리셋이 정한다 — 다른 프리셋을 고르면 칠 수 있다\""],
  ["title=\"Horizontal padding — Gaps have no padding — set the height instead\"", "title=\"Horizontal padding — 간격은 패딩 칸이 없어요 — 높이로 정해요\""],
  ["title=\"Horizontal padding — Icons have no padding — set the size in Size\"", "title=\"Horizontal padding — 아이콘은 패딩 칸이 없어요 — 크기는 Size 로 정해요\""],
  ["title=\"Reserve space before adding an image. The pattern is not exported\"", "title=\"이미지를 넣기 «전»에 자리만 잡아 둔다. 내보내기엔 무늬가 안 나간다\""],
  ["title=\"Quotes cannot set left, right, top and bottom padding separately\"", "title=\"인용구는 왼·오른·위·아래 패딩을 따로 못 정해요\""],
  ["title=\"Frames cannot set left, right, top and bottom padding separately\"", "title=\"프레임은 왼·오른·위·아래 패딩을 따로 못 정해요\""],
  ["title=\"Vertical padding — Gaps have no padding — set the height instead\"", "title=\"Vertical padding — 간격은 패딩 칸이 없어요 — 높이로 정해요\""],
  ["title=\"Move stickers by dragging on the canvas — X/Y fields coming soon\"", "title=\"스티커 자리는 캔버스에서 끌어 옮겨요 — X/Y 칸은 곧 지원\""],
  ["title=\"Vertical padding — Icons have no padding — set the size in Size\"", "title=\"Vertical padding — 아이콘은 패딩 칸이 없어요 — 크기는 Size 로 정해요\""],
  ["title=\"Sections have no top padding — set bottom in individual padding\"", "title=\"섹션은 위 패딩이 없어요 — 아래는 개별 패딩에서\""],
  ["title=\"Right padding — Section sides share one value — use the ↔ field\"", "title=\"Right padding — 섹션 좌우는 한 값 — ↔ 칸\""],
  ["/option><option value=\"circle\">Circle</option><option value=\"square\"", "/option><option value=\"circle\">원</option><option value=\"square\""],
  ["id=\"sec-align-center\" title=\"Align center\" aria-label=\"Align center\"", "id=\"sec-align-center\" title=\"가운데 정렬\" aria-label=\"가운데 정렬\""],
  ["aria-label=\"Width follows the row, so proportions can't be locked\"", "aria-label=\"너비가 줄 폭에 맞춰져 있어 비율을 묶을 수 없어요\""],
  ["id=\"sec-align-right\" title=\"Align right\" aria-label=\"Align right\"", "id=\"sec-align-right\" title=\"오른쪽 정렬\" aria-label=\"오른쪽 정렬\""],
  ["id=\"zm-img-btn\" style=\"width:100%;margin-top:6px;\">Choose image<", "id=\"zm-img-btn\" style=\"width:100%;margin-top:6px;\">이미지 선택...<"],
  ["aria-label=\"Corner radius — This block doesn't use this field\"", "aria-label=\"Corner radius — 이 블럭은 이 칸을 받지 않아요\""],
  ["title=\"Width — Gaps follow the row width — only height is set\"", "title=\"Width — 간격은 줄 폭을 따라요 — 높이만 정해요\""],
  ["aria-label=\"Rotate 90° clockwise — This block does not rotate\"", "aria-label=\"90° 시계 방향 회전 — 이 블럭은 회전이 없어요\""],
  ["id=\"sec-align-left\" title=\"Align left\" aria-label=\"Align left\"", "id=\"sec-align-left\" title=\"왼쪽 정렬\" aria-label=\"왼쪽 정렬\""],
  ["title=\"Width follows the row, so proportions can't be locked\"", "title=\"너비가 줄 폭에 맞춰져 있어 비율을 묶을 수 없어요\""],
  ["aria-label=\"Constrain proportions — W and H change together\"", "aria-label=\"비율 사슬 — 켜면 W 를 바꿀 때 H 가 비율대로(H 도 같다)\""],
  ["aria-label=\"Gaps follow the row width — only height is set\"", "aria-label=\"간격은 줄 폭을 따라요 — 높이만 정해요\""],
  ["title=\"Shapes have no padding — set the size with W and H\"", "title=\"도형은 패딩 칸이 없어요 — 크기는 W·H 로 정해요\""],
  ["aria-label=\"Flip horizontal — This block does not rotate\"", "aria-label=\"좌우 반전 — 이 블럭은 회전이 없어요\""],
  ["aria-label=\"Rotation angle — This block does not rotate\"", "aria-label=\"회전 각도 — 이 블럭은 회전이 없어요\""],
  ["id=\"icb-upload-btn\" title=\"또는 블록에 파일을 드래그\">Choose image<", "id=\"icb-upload-btn\" title=\"또는 블록에 파일을 드래그\">이미지 선택<"],
  ["title=\"Constrain proportions — W and H change together\"", "title=\"비율 사슬 — 켜면 W 를 바꿀 때 H 가 비율대로(H 도 같다)\""],
  ["aria-label=\"Flip vertical — This block does not rotate\"", "aria-label=\"상하 반전 — 이 블럭은 회전이 없어요\""],
  ["title=\"Section sides share one value — use the ↔ field\"", "title=\"섹션 좌우는 한 값 — ↔ 칸\""],
  ["title=\"Gaps follow the row width — only height is set\"", "title=\"간격은 줄 폭을 따라요 — 높이만 정해요\""],
  ["title=\"Gaps have no padding — set the height instead\"", "title=\"간격은 패딩 칸이 없어요 — 높이로 정해요\""],
  ["title=\"Icons have no padding — set the size in Size\"", "title=\"아이콘은 패딩 칸이 없어요 — 크기는 Size 로 정해요\""],
  ["title=\"Top padding — Sections have no top padding\"", "title=\"Top padding — 섹션은 위 패딩이 없어요\""],
  ["          <span class=\"prop-label\">Preset</span>", "          <span class=\"prop-label\">스타일</span>"],
  ["title=\"Vertical position follows the flow order\"", "title=\"세로 자리는 흐름 차례가 정해요\""],
  ["id=\"mdl-bg-img-btn\" style=\"flex:1\">Choose image<", "id=\"mdl-bg-img-btn\" style=\"flex:1\">이미지 선택<"],
  ["title=\"Drag left or right to change the angle\"", "title=\"좌우로 끌면 각도가 바뀐다\""],
  ["aria-label=\"This block doesn't use this field\"", "aria-label=\"이 블럭은 이 칸을 받지 않아요\""],
  ["title=\"Columns — drag left or right to change\"", "title=\"Columns — 좌우로 끌면 바뀐다\""],
  ["title=\"Stack — stack children top to bottom\"", "title=\"Stack — 자식을 위에서 아래로 쌓는다\""],
  ["title=\"Rows — drag left or right to change\"", "title=\"Rows — 좌우로 끌면 바뀐다\""],
  ["title=\"This block doesn't use this field\"", "title=\"이 블럭은 이 칸을 받지 않아요\""],
  ["title=\"Available for admin accounts only\"", "title=\"어드민 계정에서만 사용할 수 있습니다\""],
  ["title=\"Freeform — place children freely\"", "title=\"Freeform — 자식을 자유 자리에 둔다\""],
  ["title=\"Tag padding · drag to change\"", "title=\"태그 좌우 · drag to change\""],
  ["title=\"Sections have no top padding\"", "title=\"섹션은 위 패딩이 없어요\""],
  ["title=\"Mark size · drag to change\"", "title=\"부호 크기 · drag to change\""],
  ["title=\"Save as component — expand\"", "title=\"컴포넌트로 저장 — 펼치기\""],
  ["title=\"This block does not rotate\"", "title=\"이 블럭은 회전이 없어요\""],
  ["aria-label=\"Rotate 90° clockwise\"", "aria-label=\"90° 시계 방향 회전\""],
  ["id=\"mdl-pf-img-btn\">Choose image<", "id=\"mdl-pf-img-btn\">이미지 선택<"],
  ["title=\"Mark Y · drag to change\"", "title=\"부호 위치 · drag to change\""],
  ["aria-label=\"Individual corners\"", "aria-label=\"Individual corners — 모서리 따로\""],
  ["title=\"Fix at current height\"", "title=\"지금 높이로 고정\""],
  ["title=\"Rotate 90° clockwise\"", "title=\"90° 시계 방향 회전\""],
  ["aria-label=\"Flip horizontal\"", "aria-label=\"좌우 반전\""],
  ["aria-label=\"Rotation angle\"", "aria-label=\"회전 각도\""],
  ["aria-label=\"Flip vertical\"", "aria-label=\"상하 반전\""],
  ["title=\"Individual corners\"", "title=\"Individual corners — 모서리 따로\""],
  ["aria-label=\"Fixed height\"", "aria-label=\"높이 고정\""],
  ["aria-label=\"Tag padding\"", "aria-label=\"태그 좌우\""],
  ["title=\"Flip horizontal\"", "title=\"좌우 반전\""],
  ["aria-label=\"Mark size\"", "aria-label=\"부호 크기\""],
  ["data-tail=\"none\">None<", "data-tail=\"none\">없음<"],
  ["data-tape=\"none\">None<", "data-tape=\"none\">없음<"],
  ["title=\"Flip vertical\"", "title=\"상하 반전\""],
  ["aria-label=\"Collapse\"", "aria-label=\"접기\""],
  [">(Desktop app only)<", ">(앱에서만)<"],
  ["title=\"Height 120px\"", "title=\"높이 120px\""],
  ["title=\"Height 160px\"", "title=\"높이 160px\""],
  ["title=\"Height 200px\"", "title=\"높이 200px\""],
  ["title=\"Height 240px\"", "title=\"높이 240px\""],
  ["title=\"Height 280px\"", "title=\"높이 280px\""],
  ["aria-label=\"Mark Y\"", "aria-label=\"부호 위치\""],
  [">Save as component<", ">컴포넌트로 저장<"],
  ["title=\"Height 20px\"", "title=\"높이 20px\""],
  ["title=\"Height 40px\"", "title=\"높이 40px\""],
  ["title=\"Height 80px\"", "title=\"높이 80px\""],
  [">Show before mark<", ">앞<"],
  [">Save as template<", ">템플릿으로 저장<"],
  [">Show after mark<", ">뒤<"],
  [">Drop image here<", ">이미지 드래그앤드롭<"],
  [">Suggested tags<", ">추천 태그<"],
  [">Tag padding<", ">태그 좌우<"],
  [">Sender name<", ">발신자 이름<"],
  [">Add block…<", ">＋ 블럭 넣기…<"],
  [">Empty icon<", ">빈 아이콘<"],
  [">Mark size<", ">부호 크기<"],
  [">Tag fill<", ">배경색<"],
  [">Mark Y<", ">부호 위치<"],
  ["<span class=\"prop-label\">Shape</span>", "<span class=\"prop-label\">모양</span>"],   // 68 zoom 라벨만(>Shape< 맨 짝 = 리드 «Shape» 단추까지 덮음)
  [">Emoji<", ">이모지<"],
  ["title=\"Slider mode — show fields as sliders (click again for fields only)\"", "title=\"슬라이드 모드 — 숫자 칸을 슬라이더로(다시 누르면 숫자 칸만)\""],
  /* 뒤 손질 짝 — 긴 짝이 title 만 먼저 되돌린 뒤 남는 aria-label(섹션 정렬 단추 셋) */
  ["title=\"왼쪽 정렬\" aria-label=\"Align left\"", "title=\"왼쪽 정렬\" aria-label=\"왼쪽 정렬\""],
  ["title=\"가운데 정렬\" aria-label=\"Align center\"", "title=\"가운데 정렬\" aria-label=\"가운데 정렬\""],
  ["title=\"오른쪽 정렬\" aria-label=\"Align right\"", "title=\"오른쪽 정렬\" aria-label=\"오른쪽 정렬\""],
  ["aria-label=\"접기\" title=\"Collapse\"", "aria-label=\"접기\" title=\"접기\""],   // 31 카드 Grid 접기 단추(aria 먼저 되돌린 뒤 title)
  ["<span class=\"prop-field-label\">Shape</span>", "<span class=\"prop-field-label\">모양</span>"],   // 12 인용구 모양 머리
  ["title=\"Buzz runs in free layout — to stack, use Stack in the Buzz section\"", "title=\"버즈는 자유 배치로 돌아요 — 쌓기는 Buzz 절의 배치 «스택»\""],   // 39 버즈 배치 띠(fill-12777 R9)
  /* 짝 덧(f8 · bt2-safety T6 그리드 패널 골든 지금↔골든 글 토큰 차) */
  [">Inner padding<", ">안쪽 여백<"],
  ["aria-label=\"Inner padding\"", "aria-label=\"안쪽 여백\""],
  ["title=\"Set each side separately\"", "title=\"변마다 따로 정하기\""],
  ["title=\"Horizontal alignment of this cell (default = follow the column)\"", "title=\"이 칸의 가로 정렬(기본 = 열을 따른다)\""],
  ["title=\"Vertical alignment of this cell (default = follow the block)\"", "title=\"이 칸의 세로 정렬(기본 = 블록을 따른다)\""],
  ["title=\"Corners of this «cell». A different setting from the image row «Corner radius»\"", "title=\"이 «칸»의 모서리. 그림 줄의 「모서리 반경」과 다른 축이다\""],
  [">Cell corners<", ">칸 모서리<"],
  ["aria-label=\"Cell corners\"", "aria-label=\"칸 모서리\""],
  ["title=\"Before cropping, the image fits the frame exactly, so there is nothing to crop\"", "title=\"자르기 전에는 그림이 틀에 꼭 맞아 잘릴 것이 없습니다\""],
];
export function koSweepBack(h) { let s = String(h); for (const [n, o] of KO_SWEEP_PAIRS) s = s.split(n).join(o); return s; }

/* ★C7 블럭 짝(f8 · 지디 261225 A 넓은 판) — c7-layout-rpqa · c7-typo-rpqa 판정 = «그 블럭 그 절»에만 거는 짝(짧은 글 Size·Radius 등은 다른 블럭엔 원래 영어라 겹 짝 불가)
 *   뽑기 = 같은 장면 바탕 판(5f22b66d7+시험) R 과 A 판 R 의 그 절 토큰 차 · 건 뒤 = 바탕 바이트·라벨과 같음 확인 */
export const KO_SWEEP_C7 = {
 "layout": {
  "31": [
   [
    "title=\"Columns — drag left or right to change\"",
    "title=\"Columns — 좌우로 끌면 바뀐다\""
   ],
   [
    "title=\"Rows — drag left or right to change\"",
    "title=\"Rows — 좌우로 끌면 바뀐다\""
   ],
   [
    "aria-label=\"Collapse\"",
    "aria-label=\"접기\""
   ],
   [
    "title=\"Collapse\"",
    "title=\"접기\""
   ]
  ],
  "32": [
   [
    "title=\"Wave the segment edges (the white gaps wave at the same thickness)\"",
    "title=\"마디 경계를 물결 모양으로(흰 틈이 같은 두께로 물결친다)\""
   ],
   [
    "title=\"Spacing · drag to change\"",
    "title=\"마디 간격 · drag to change\""
   ],
   [
    "aria-label=\"Spacing\"",
    "aria-label=\"마디 간격\""
   ],
   [
    ">Spacing<",
    ">마디 간격<"
   ]
  ],
  "35": [
   [
    ">Preset<",
    ">스타일<"
   ]
  ],
  "41": [
   [
    "title=\"Top/bottom of overlapping cells when the gap is negative\"",
    "title=\"간격이 음수일 때 겹친 칸의 위아래\""
   ],
   [
    "title=\"Sheet height · drag to change\"",
    "title=\"용지 높이 · drag to change\""
   ],
   [
    "aria-label=\"Sheet height\"",
    "aria-label=\"용지 높이\""
   ],
   [
    ">Sheet height<",
    ">용지 높이<"
   ]
  ],
  "44": [
   [
    "title=\"Leaf gap · all cells (bulk)\"",
    "title=\"잎 간격 · 모든 칸(일괄)\""
   ]
  ],
  "46": [
   [
    "title=\"Start angle · drag to change\"",
    "title=\"시작 각도 · drag to change\""
   ],
   [
    "title=\"Radius · drag to change\"",
    "title=\"반지름 · drag to change\""
   ],
   [
    "aria-label=\"Start angle\"",
    "aria-label=\"시작 각도\""
   ],
   [
    "aria-label=\"Radius\"",
    "aria-label=\"반지름\""
   ],
   [
    ">Start angle<",
    ">시작 각도<"
   ],
   [
    ">Radius<",
    ">반지름<"
   ]
  ]
 },
 "typography": {
  "49": [
   [
    ">Size<",
    ">크기<"
   ]
  ],
  "53": [
   [
    ">Size<",
    ">크기<"
   ]
  ]
 }
};
export function koSweepBackC7(sec, n, h) { let s = String(h); for (const [e, k] of ((KO_SWEEP_C7[sec] || {})[n] || [])) s = s.split(e).join(k); return s; }
