/* 생성 = tools/dstd-gen.mjs(조사 g1~g8.json) · 손으로 고치지 마 · 꼴 = js/dstd/bridge.js · exceptions.js 머리말 */
export default {
 "p": "shape",
 "blocks": [
  "25",
  "33",
  "26",
  "34",
  "27",
  "44",
  "45",
  "22",
  "46",
  "23",
  "24"
 ],
 "sec": {
  "position": {
   "position:0-0": "{p}-x-number",
   "position:0-1": "{p}-y-number",
   "rotation:0-0": "{p}-rot-num",
   "rotation:0-1": "{p}-rot-90",
   "rotation:0-2": "{p}-flip-h",
   "rotation:0-3": "{p}-flip-v",
   "head:end-1": "{p}-overlay-toggle"
  },
  "layout": {
   "dimensions:0-0": "{p}-w-num",
   "dimensions:0-1": "{p}-h-num",
   "dimensions:end": "{p}-ratio",
   "exclude-padding:0-0": "lrl-fullbleed-toggle",
   "clip-content:0-0": "rdl-clip-toggle"
  },
  "fill": {
   "head:end-1": "{p}-fill-toggle",
   "color:0-0": "{p}-color"
  },
  "template": {
   "template-name:0-0": "blk-tpl-name",
   "folder:0-0": "blk-tpl-folder",
   "tags-comma:0-0": "blk-tpl-tags",
   "save:0-0": "blk-tpl-save",
   "head:end-0": "blk-tpl-toggle"
  },
  "typography": {
   "weight-size:0-0": "rdl-typo-font-weight",
   "weight-size:0-1": "rdl-typo-size-number"
  }
 }
};
