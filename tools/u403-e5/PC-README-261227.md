# 재대조 도구 두 고침 · 양성대조 (대성 261227)
① app-dump.cjs unfold: 절 머리의 접기 단추(aria-expanded=false · #blk-tpl-toggle 포함)를 눌러 편 뒤 덤프 · 편 절 = 덤프 json 의 unfolded:true
   양성대조(DOM 필요 · 인텔): 블럭 29 덤프 둘 — 그냥 / UNFOLD=0 — 를 같은 compare 로.
   카탈로그 사본에서 section-gif@main 의 create-gif 줄을 지운 뒤: 그냥 덤프 = 29 «줄 더함 create-gif» 빨강 · UNFOLD=0 = 안 나옴(접혀 안 보임) → 두 결과가 갈려야 PASS.
②b compare.cjs 줄 not(카탈로그 1b9ce2a): 문서 not 블럭 = 그 줄 기대 0(앱이 그리면 «줄 더함») — onlyOk 한 곳
② compare.cjs endNot: 문서 endNot 블럭 = 줄 끝 칸 기대 0(산 끝 칸이면 «칸 더함(endNot)») · 그 밖 블럭 = 앱 줄에 끝 칸 자리 없으면 «칸 빠짐»
   양성대조(덤프만 · srv 에서 돌림 PASS): endNot 지운 사본 = 39·47 dimensions:end «칸 빠짐» 새로 나옴(1983→1985) · endNot 있는 원본 = 안 나옴.
상수: app-dump.cjs OUT·FEATSRC · extract/compare SP·CAT·APP 는 사본에서 고칠 것.
