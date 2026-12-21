# 4단 전설 합체 (2026-12-22)

> 표기: FACT · REQUEST · PROPOSED · UNKNOWN · NOT_RUN.
> 기준: `origin/main` `9629e65`, 브랜치 `feat/legend-quad-20261222`. PR #79. PR #78(기차 작업)과는 따로, 이 작은 PR을 먼저 올린다.

## 1. 요구 (REQUEST, 현준이 구술, 2026-12-22 보호자가 음성으로 전함)

> 티라랑 로켓X랑 앰뷸런스랑 4단 합체를 할게요. 4단 합체. 티라랑 로켓X랑 앰뷸런스랑 강철 앰뷸런스랑 로켓이랑 그리고 그 로켓X랑 그 티라랑 합체할 수 있게. 로켓X랑 티라랑 강철X랑
>
> (네 번째는) 로켓

정리: 티라, 로켓 X, 강철 앰뷸런스("강철X"), 로켓 **네 대가 하나로 합체**.

## 2. 결정 (보호자, 2026-12-22)

| ID | 결정 | 상태 |
|---|---|---|
| LQ-01 | "강철 앰뷸런스(강철X)"는 구급차로 변신하는 **엠블러스**(`rb-emblus`). 강철 등급 같은 조건 없이 네 카드가 있으면 합체 | 결정 |
| LQ-02 | 이름은 현준이가 지어 줌. 그 전까지 임시 이름 **「4단 전설 합체」**(`LEGEND_QUAD_NAME`) | 결정 (이름 UNKNOWN) |
| LQ-03 | 합체 탭에서 네 장을 하나씩 고르기(순서 무관) + **「⭐ 4단 합체」 한 번에 고르기 버튼** | 결정 |
| LQ-04 | 연출: 네 단계, **약 4초**(`LEGEND_QUAD_STEP_MS` 1000ms × 4): 「1단! 2단! 3단! 4단 합체!」 | 결정 |
| LQ-05 | 이 PR을 먼저, 그다음 PR #78 기차 작업(묶음 A) | 결정 |
| LQ-06 | 모습: 기존 3단 전설 합체(엠블러스 몸 · 로켓 빨간 팔과 금 날개 · 로켓 X 파란 팔과 지느러미)에 티라 머리를 가슴으로, 더 큰 왕관과 네 색 빛 | PROPOSED (계획서 그대로) |
| LQ-07 | 무기 「전설 해독 꼬리 로켓 칼」(해독 종류, 사거리 320, 쿨다운 800ms), 힘 = 네 로봇 + 4, 에너지 11(기존 공식) | PROPOSED (계획서 그대로) |

## 3. 지금 게임에서 되는 것 (FACT, 코드)

1. 시계 💥 합체 → 「💥 2·3단 합체」에서 티라 · 엠블러스 · 로켓 · 로켓 X를 아무 순서로 하나씩 누르면 네 장에 역할(몸 / 빨간 팔·날개 / 파란 팔·지느러미 / 가슴·꼬리 칼)이 붙고 「⭐ 4단 합체 준비 완료!」가 나온다. 이 넷을 고르는 동안 다른 카드는 쉰다.
2. 「⭐ 4단 합체」 버튼은 네 장을 한 번에 고른다(네 카드가 모두 시계에 있을 때만 켜짐).
3. 「💥 4단 합체 시작!」 → 월드에서 큰 글자와 함께 1초씩 네 단계: 1단 엠블러스 몸(친구들이 모여 옴) → 2단 로켓 빨간 팔 → 3단 로켓 X 파란 팔 → 4단 티라 가슴·왕관·칼. 끝나면 「4단 합체 완성!」과 함께 합체 기록이 한 번 올라간다.
4. 합체 중에는 「✋ 합체 멈추기」가 나온다. 멈추기나 지도 이동을 하면 엠블러스만 남고 기록·카드·부품은 그대로다.
5. 세 장만 고르면 예전처럼 전설 특수 합체(엠블러스+로켓 둘), 티라+엠블러스는 특수 합체, 로켓 둘은 듀얼 로켓이다. 👑 대왕 로봇 모드에서 같은 네 대를 고르면 예전처럼 대왕 로봇이 된다.

## 4. 설계 (FACT, 코드)

| 파일 | 역할 |
|---|---|
| `src/game/robot/robot-catalog.ts` | `LEGEND_QUAD`(몸 → 빨간 팔 → 파란 팔 → 가슴 순서), `LEGEND_QUAD_NAME`, `LEGEND_QUAD_STEPS`, `LEGEND_QUAD_STEP_MS`, `LEGEND_QUAD_SWORD`, `isLegendQuad` |
| `src/game/robot/robot-engine.ts` | `isQuadFusion`, `fusionOrder`, `FIXED_TEAMS`에 4단 합체, `canPickForFusion`(네 대의 부분 집합일 때만 4장째 허락), `validFusion`(정확히 네 대면 통과), `isGiantTeam`(4단 합체는 대왕 아님), `teamWeapon`, `teamPower`(+4). `MAX_FUSION = 3`은 그대로 |
| `src/game/robot/legend-quad.test.ts` | 순서 무관·거부·기존 합체 회귀·대왕 모드·무기·힘·저장 형식·단계 수와 시간 |
| `src/components/hyunjun/RobotRosterArt.tsx` | `LegendQuadFusionArt`: `data-fusion="4"`, `data-fusion-kind="legend-quad"`, `data-quad-step="1~4"`(그 단계까지 붙은 부분만 그림), 몸·팔·가슴 `data-part-*` |
| `FusedRobotArt.tsx` · `RobotActorView.tsx` · `robot-fusion.css` | 4단 합체면 새 그림(전설 판정보다 먼저), 단계 큰 글자(`.hj-quad-count`, 움직임 줄이기면 튀어나오는 효과 없음) |
| `useRobotWorld.ts` | `fuseQuad`: 단계마다 `quadStep`을 바꾸고 마지막에만 `robot-fuse` 저장. `cancelQuad`: 타이머 정리, 엠블러스만 남김. 지도 이동(`arrive`)도 멈춤 |
| `RobotWatch.tsx` · `Village.tsx` · `RobotWorld.tsx` | 합체 탭 안내·역할·버튼, 「✋ 합체 멈추기」 연결 |

저장: 키 `hyunjun-game-v2`, version 3 그대로. 최고 합체 기록(`fusionBest`)은 지금처럼 3에서 멈춘다. 합체 중간 단계는 저장하지 않는다.

티라 그림 색(`T`)을 가슴 판이 그대로 쓰므로, PR #78 묶음 C에서 티라를 빨갛게 바꾸면 4단 합체 가슴도 같이 바뀐다.

## 5. 검증

| 항목 | 결과 | 근거 |
|---|---|---|
| 로봇 단위 테스트 (`src/game/robot/*.test.ts`) | PASS 99/99 | 새 `legend-quad.test.ts` 9개 포함. `legend-giant-trax.test.ts`의 고르기 규칙 두 줄은 4단 합체에 맞게 바꿈(티라+로켓 고르기 허용, 둘만으로는 여전히 합체 안 됨) |
| 타입·린트·문서 링크·빌드 | PR CI에서 확인 | 작업 환경에 의존성을 설치하지 않아 로컬에서는 NOT_RUN |
| `scripts/verify-legend-quad.cjs` (390×844 터치 · 1280×800) | NOT_RUN | 계획서 S04 항목(Q1~Q7)을 담아 작성. 로컬에서 `npm run build:pages && npm run preview:pages` 뒤 실행 |
| 실기기·삼성 브라우저·S Pen | NOT_RUN | |

## 6. 다 됐다고 볼 기준 (계획서 8장)

| ID | 기준 | 상태 |
|---|---|---|
| Q1 | 네 장을 고르면 순서 무관 4단 합체 | 단위 테스트 PASS, 화면 NOT_RUN |
| Q2 | 한 번에 고르기 버튼이 같은 결과 | 화면 NOT_RUN |
| Q3 | 네 단계 뒤 완성 그림(엠블러스 몸, 빨간 팔, 파란 팔, 티라 가슴, 왕관) | 화면 NOT_RUN |
| Q4 | 해독 무기, 힘 +4 | 단위 테스트 PASS |
| Q5 | 멈추기·지도 이동·분리 때 안전, 잃는 것 없음 | 저장 쪽 단위 테스트 PASS, 화면 NOT_RUN |
| Q6 | 기존 특수·듀얼·전설 3단·대왕 로봇 그대로 | 단위 테스트 PASS, 화면 NOT_RUN |
| Q7 | 저장 변경 없음, `npm run check` 통과, 390×844에서 버튼 안 가림 | 저장 PASS, check는 CI, 화면 NOT_RUN |

## 7. 남은 것

- 현준이가 지을 이름 → `LEGEND_QUAD_NAME` 한 곳만 바꾸면 된다.
- 보호자와 현준이의 실제 휴대폰 놀이 확인(단계 속도, 큰 글자, 그림이 마음에 드는지).
