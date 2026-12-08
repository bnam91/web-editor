<!-- 미카사 261123 실측 표 ① 사본 — 원본 ~/.claude/skills/지디/handoff/MIKASA-holo-noise-261123/notes.md 6~31줄(레포 밖이라 옮김 · 시트 TEST-READS-HANDOFF-OUTSIDE-REPO-GAZE-01) · 읽는 곳 tests/unit/gaze-conic.test.mjs C3 · ⛔손으로 값 고치지 마라 -->
## ① GradientGaze 프리셋 16종
방법: 120×120 사각형 16개(Rectangle 1~16)를 그려 고른 채로 플러그인 격자 칸을 하나씩 누름 → 누르면 **고른 도형의 Fill 을 그 그라데이션 1겹으로 바꿈**. 번호 = 플러그인 창 격자(4×4) 왼→오, 위→아래 = Rectangle 번호 = 캔버스 4×4 같은 자리.
- 16개 모두 **칠 1겹**(Fill 줄 하나, 겹 불투명도 100%). 정지점 불투명도는 **전부 100%**.
- 방향(캔버스 핸들, 03-handles-16.png):
  - 홀수(1,3,5,…,15) = **Linear** · 핸들이 왼쪽 변 가운데 → 오른쪽 변 가운데(수평, 0% 가 왼쪽). 패널에 각도 숫자칸 없음 — 핸들로만 봄.
  - 짝수(2,4,…,16) = **Angular** · 중심 = 사각형 가운데, 시작(0%) 핸들 = 오른쪽(3시) 방향, 원이 사각형에 꽉 참. 정지점이 시계 방향으로 놓임(예 #4: 0% 오른쪽 → 15% 오른쪽 아래 …).
- 홀/짝 짝지음: 1-2, 5-6, 9-10, 11-12, 13-14, 15-16 은 색 목록이 같거나 거의 같고 위치만 다름(아래 표 그대로).

| # | 종류 | 정지점 (위치 % · HEX · 불투명도) |
|---|---|---|
| 1 | Linear | 0 B6D0F7 · 14 EEF4E1 · 28 FAFCFE · 42 E2C1F9 · 57 BFD1F9 · 71 FAFCFE · 85 BAE4E2 · 100 8C6BE3 (전부 100) |
| 2 | Angular | 0 B6D0F7 · 15 EEF4E1 · 30 FAFCFE · 45 E2C1F9 · 58 BFD1F9 · 75 FAFCFE · 85 BAE4E2 · 100 B6D0F7 (전부 100) |
| 3 | Linear | 0 50E6C1 · 15 60ABED · 30 985BE7 · 45 F057A2 · 58 FBA2C6 · 75 FFFAEA · 100 FFC169 (전부 100) |
| 4 | Angular | 0 FFC169 · 15 50E6C1 · 30 E2F1FF · 45 985BE7 · 58 F057A2 · 75 FBA2C6 · 85 FFFAEA · 100 FFC169 (전부 100) |
| 5 | Linear | 0 FEC6B4 · 25 B6D0F7 · 50 E2C1F9 · 75 F1F9BF · 100 FAFCFE (전부 100) |
| 6 | Angular | 0 B6D0F7 · 15 F1F9BF · 30 E2C1F9 · 45 FEC6B4 · 58 FAFCFE · 100 B6D0F7 (전부 100) |
| 7 | Linear | 0 80B1A7 · 33 EEF4E1 · 66 FAFCFE · 100 FAE4FF (전부 100) |
| 8 | Angular | 0 EEF4E1 · 20 80B1A7 · 40 FAFCFE · 60 FAE4FF · 80 F0F8F6 · 100 EEF4E1 (전부 100) |
| 9 | Linear | 0 B6D0F7 · 20 C5C1F9 · 40 FAFCFE · 60 BFF6F9 · 80 CCBAE4 · 100 B6D0F7 (전부 100) |
| 10 | Angular | 0 B6D0F7 · 20 C5C1F9 · 40 FAFCFE · 60 BFF6F9 · 80 CCBAE4 · 100 B6D0F7 (전부 100) |
| 11 | Linear | 0 9156CA · 14 F8BDDA · 28 AFC8B9 · 42 3498BB · 57 10ECAF · 71 4441B3 · 85 FCB3F4 · 100 9156CA (전부 100) |
| 12 | Angular | 0 9156CA · 14 F8BDDA · 28 AFC8B9 · 42 3498BB · 57 10ECAF · 71 4441B3 · 85 FCB3F4 · 100 9156CA (전부 100) |
| 13 | Linear | 0 E2C1F9 · 33 FEBD8E · 66 FBFFE4 · 100 B6D0F7 (전부 100) |
| 14 | Angular | 0 E2C1F9 · 25 FEBD8E · 50 FBFFE4 · 75 B6D0F7 · 100 E2C1F9 (전부 100) |
| 15 | Linear | 0 E2C1F9 · 33 F0FFFA · 66 FBFFE4 · 100 FEDAFB (전부 100) |
| 16 | Angular | 0 E2C1F9 · 25 F0FFFA · 50 FBFFE4 · 75 FEDAFB · 100 E2C1F9 (전부 100) |
