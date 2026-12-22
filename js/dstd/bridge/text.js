/* 생성 = tools/dstd-gen.mjs(조사 g1~g8.json) · 손으로 고치지 마 · 꼴 = js/dstd/bridge.js · exceptions.js 머리말 */
export default {
 "p": "txt",
 "blocks": [
  "01",
  "09",
  "10",
  "02",
  "11",
  "03",
  "12",
  "04",
  "13",
  "05",
  "06",
  "07",
  "08"
 ],
 "sec": {
  "position": {
   "position:0-0": "{p}-x-number",
   "position:0-1": "{p}-y-number",
   "rotation:0-0": "{p}-rot-number",
   "rotation:0-1": "{p}-rot-90",
   "rotation:0-2": "{p}-flip-h",
   "rotation:0-3": "{p}-flip-v",
   "head:end-1": "{p}-overlay-toggle",
   "alignment:0-0": "{p}-align"
  },
  "layout": {
   "dimensions:0-0": "{p}-width-number",
   "dimensions:0-1": "{p}-height-number",
   "dimensions:end": "{p}-ratio"
  },
  "typography": {
   "font:0-0": "{p}-font-picker",
   "weight-size:0-0": "{p}-font-weight",
   "weight-size:0-1": "{p}-size-number",
   "head:end-1": "{p}-hl-code",
   "line-height:0-0": "{p}-lh-number",
   "line-height:0-1": "{p}-ls-col",
   "text-alignment:0-0": "{p}-align-group",
   "head:end-2": "{p}-code-fold-toggle",
   "head:end-0": "{p}-lorem-toggle"
  },
  "fill": {
   "color:0-0": "{p}-color",
   "cvar:0-0": "{p}-color-chips",
   "head:end-1": "{p}-fill-toggle"
  },
  "gif": {
   "create-gif:0-0": "open-anim-btn"
  },
  "template": {
   "template-name:0-0": "blk-tpl-name",
   "folder:0-0": "blk-tpl-folder",
   "tags-comma:0-0": "blk-tpl-tags",
   "save:0-0": "blk-tpl-save",
   "head:end-0": "blk-tpl-toggle"
  }
 }
};
