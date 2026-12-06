# MEMORY.md — 박현준 게임 공용 작업 기억

> 상태: repository handoff / 2026-11-12. 개인적인 장기 기억이 아니라 **이 저장소 작업을 이어가기 위한 버전 관리 문서**다.
> 마지막 코드 조사 기준: `main` `0a94cf3` (2026-11-14, PR #64 병합). 해당 SHA 이후 변경은 반드시 다시 확인한다. 아래 과거 절은 당시 기록이며, 최신 상태와 할 일은 맨 아래 2026-11-12 절과 [다음 작업 계획](docs/superpowers/plans/2026-11-11-next-actions.md)이 우선한다.
> 요구사항 자료는 현준이와 보호자의 대화에 근거한다. 미확정 해석은 결정하지 않는다.

## 반드시 기억할 제품 방향

1. 주인공이 넓은 세계를 **직접 걸어 다니고**, 터치 조이스틱·화면 버튼으로 친구·탈것·사물과 상호작용한다. 카드 메뉴 중심으로 되돌리지 않는다.
2. 현준이가 특별히 강조한 구조: **신고·구조·장사·잠수·집 생활은 별도 미니게임 선택 화면이 아니라 월드 안에서 실제 장소를 찾아 직접 행동**한다. 기존 러너/농장/집 페이지의 호환성은 유지해야 한다.
3. 친구는 주인공의 단순 복제가 아니라 외형이 분명히 달라야 한다. 캐릭터·친구는 충분히 커야 하며, 어린이용 손가락/터치펜 조작을 최우선으로 검증한다.
4. 자동차 100종은 현재 **10개 차체 계열 × 10가지 색상/이름**이다. 100개의 독립 차체로 표현하지 않는다. 추가 자동차 종류·규모는 미정이다.
5. 신규 요청: **아빠 로봇, 훨씬 큰 집과 음식 들기/먹기, 큰 바다 월드, 잠수함/해저 탐험, 푸드트럭 영업 및 별코인 획득**, 메뉴(돈까스·김치·피자·콜라·대왕 피자·엄청 큰 황금 피자·추가 거대 메뉴).
6. "비상도 만들어줘", "자동차보다 더", 로봇의 구체적 동작/외형 등은 음성 전사만으로 뜻을 확정하지 않는다. 원문 보존 + OPEN 결정으로 관리.
7. 긴급 구조는 어린이용 상상 놀이로 표현한다. 실제 응급처치 지침, 선정적인 상해 묘사, 실제 신고 연결, 실금전 결제는 금지한다.

## 검증된 현재 시스템 (코드 기준, 실제 기기 UAT 별개) — 2026-11-01

- 저장소: https://github.com/haapy-mind-life/phj-game (옛 이름 `carrot-racer-farm`) ; 게임: https://haapy-mind-life.github.io/phj-game/
- 월드: 20400×10800 순환(가장자리가 이어짐) 월드(`src/game/world-space.ts`), 30개 마을, 해안·큰 바다·섬, 비행장. 화면은 `Village.tsx`(현재 약 1750줄).
- 탈것: 자동차(`cars.ts`, `Garage.tsx`), 비행기, 잠수함. 집은 `houseTier` 1~5와 집터 이사, 저택 실내.
- 실내: 식당 8곳(맥도날드 3곳 포함), 생활 건물 6곳 + 이웃집 35곳(`building-interiors.ts`).
- 가족방: Supabase Auth/Realtime, PIN 로그인. 위치·지역만 주고받고 게임 진행은 각 기기에 저장한다(`AGENTS.md` 우선).
- **로봇 소환 시계**(PR #37·#38·#40): 시계 카드로 로봇 소환(따라오기/타기), 한 몸 2·3단 합체, 무기, 악당·친구 구조·도둑 임무, 7번째 유효 사용에 강화, 정비소 강철 강화. 엔진은 `src/game/robot-{catalog,engine,missions}.ts`, 화면은 `src/components/hyunjun/{useRobotWorld,RobotWatch,RobotWorld,RobotActorView,FusedRobotArt,MissionArt}`.
- 저장: `src/lib/world-model.ts` `GameState.version = 3`, 키 `hyunjun-game-v2`. **버전 숫자만 올리지 말 것**(225·235·307행 근처가 `version === 3`일 때만 구매 차량을 그대로 읽음). 로봇은 `robots` 칸.
- 배포: `.github/workflows/pages.yml`이 PR에서 빌드 검증, `main` push 후 배포. 최근 배포 성공 run `41263091874`(PR #40).
- **CI 및 Pages 배포 성공은 실제 삼성 브라우저/S Pen/화면 사용성 검증을 의미하지 않는다.**

## 문서 SSOT와 읽기 순서

1. `docs/README.md` — 문서 길잡이.
2. `docs/world-expansion/2026-10-11-v0.1.0/README.md` — 이 확장 작업 패키지의 범위/상태.
3. `01_REQUIREMENTS.md` — 현준이 원문 취지, 기능별 ID/수락 조건/불확실성.
4. `02_AS_IS_CODE_AUDIT.md` — 실제 코드 근거와 위험.
5. `03_OPEN_WORLD_EXPERIENCE.md` — 원활한 월드 경험/대안/제약.
6. `04_FOOD_TRUCK_AND_ECONOMY.md` — 메뉴, 경제, 저장 계약 초안.
7. `05_ENGINEERING_REVIEW.md` — 구현 승인 게이트/실패/보안/선택.
8. `06_ACCEPTANCE_AND_UAT.md` — 테스트와 실기기 검증.
9. `07_AGENT_HANDOFF.md` — 다음 GPT/Claude/Codex 세션 인수인계.
10. `08_DECISIONS.md` — LOCKED / OPEN / DEFERRED 의사결정.

## 작업·승인 규칙

- 현재 허가: **문서 패키지 생성/유지**. 이번 승인으로 게임 코드·에셋 구현이 자동 승인된 것이 아니다.
- 다음 구현 전: 변경 시점의 `main` 재조사 → 결정 미정 항목 확인 → 작은 월드 통합 시나리오 설계 → PR CI/Pages 검증 → 모바일 실기기 UAT.
- 코드 변경 시 별도 브랜치/PR, 기존 세이브 `hyunjun-game-v2` 및 `hyunjun-selected-car-v1` 보존, 안전한 마이그레이션. 배포 상태를 '코드', 'CI', '배포', '실기기'로 분리해 보고한다.
- `AGENTS.md`의 Git 기록 안전 규칙(푸시된 이력 재작성 금지) 준수. 공개 저장소에 비밀키·실명 닮은꼴 사진·연락처 등 개인정보를 추가하지 않는다.
- 현재 결정 책임자: 요구사항·놀이 방식은 현준이/보호자, 기술 구현안 및 검증은 담당 에이전트, 최종 승인 및 UAT는 보호자.


## 2026-10-11 후속 구현 업데이트 — PR #15 (새 구현 기록)

이 문서의 상단 초기 '미구현' 설명은 작성 당시 **기준 SHA `7fd147a`의 과거 스냅샷**이다. 이후 사용자 명시 승인으로 생활형 월드 확장 구현을 시작했다. 최신 증거는 `docs/world-expansion/2026-10-11-v0.1.0/09_IMPLEMENTATION_REPORT.md`와 PR #15에서 재검증한다.

- 구현 브랜치: `feat/hyunjun-open-world-life-ocean-foodtruck-20261011`.
- 기존 10개 마을을 유지하며 동쪽 이동 입구에서 새 해변/대왕집/해저 지역으로 연결. 같은 Shell 및 조이스틱; 별도 미니게임 페이지 추가 없음.
- 새 요소: 아빠 로봇 NPC와 동행 토글, 큰 집/부엌 음식 집기/식탁에서 먹기, 푸드트럭 메뉴 8종/손님에게 전달/공용 별코인 정산, 항구 잠수함과 바닷속 3개 발견 장소.
- 자동차 100종 유지 + 푸드트럭 10종/리무진 10종 추가 = **총 120종 (12계열×10색)**. 실제 차체 120개가 각각 독립적인 것은 아님.
- v2 세이브를 유지하고 `settledFoodSales`, `visitedSeaTreasures` 두 선택적 필드를 방어적으로 마이그레이션. 거래/보물 중복 보상 방지.
- 아직 결정하지 않은 것: 음성 전사의 '비상도' 의미, 아빠 로봇의 최종 설정·AI 수준, 추가 메뉴·차량 개수 등. 확정으로 오해하지 않는다.
- 결과는 PR CI / main 배포 / 실기기 UAT로 각각 확인해야 한다. 실제 삼성 브라우저와 S Pen 검증은 별도 필요하다.

## 릴리스 확정 기록 (2026-10-11, 후속 문서 PR)

- 생활형 오픈월드 구현: [PR #15](https://github.com/haapy-mind-life/carrot-racer-farm/pull/15) **main 병합 완료**.
- 배포 커밋: `f468b6fa6818da1c0215e0094d97f10b1f883a4f`.
- 게임 테스트/타입/ESLint/정적 빌드/Pages deploy: [GitHub Actions run 38107630812](https://github.com/haapy-mind-life/carrot-racer-farm/actions/runs/38107630812) **success**.
- 신규 기능: 해변·대왕집·부엌 음식 집어 먹기·아빠 로봇 동행·푸드트럭 8메뉴와 별코인·잠수함 해저 3곳·자동차 120종.
- `09_IMPLEMENTATION_REPORT.md`와 원본 v0.1.0 요구사항 문서를 함께 읽는다. 초기 문서의 '미구현' 표시는 과거 시점 기준.
- **중요: 실제 삼성 브라우저/태블릿/S Pen 현장 플레이 UAT는 아직 NOT RUN.** CI 성공을 현준이 직접 플레이 합격으로 표현하지 않는다.

## 2026-10-11 월드 구조 정정 — 사용자 직접 피드백 / PR #17

이 저장소의 과거 PR #15, 문서 `09_IMPLEMENTATION_REPORT.md`가 '대왕집·큰 바다 구현 완료'라고 표시한 부분은 **사용자 기대에 부합하지 않았음**이 이후 확인되었다. 별도 `coast/deep-sea` 장면은 실제로 이어진 큰 바다 월드가 아니었고 대왕집도 기존 우리 집의 증축이 아니었다.

사용자 확정 의도는 **원래 10개 마을을 유지·확장한 하나의 큰 지도에 바다·푸드트럭이 자연스럽게 이어지고, 기존 현준이 집을 번 별코인으로 성장시키는 것**이다. 이에 PR #17에서 다음처럼 정정한다.

- 공통 외부 월드 `10200×1800`; 기존 마을 x=0..5600, 연속 해안 x=5600..7380, 실제 큰 바다 x=7380..10200.
- 해안의 푸드트럭·손님·아빠 로봇·잠수함 항구는 더 이상 별도 `coast` 화면을 요구하지 않는다. 같은 카메라와 조이스틱으로 직접 이동한다.
- 잠수함은 물에서 직접 움직이고 수면/해저 장면·해양 생물·보물 발견을 표현한다. 실내(우리 집 문 안)만 그에 맞는 별도 장면을 사용한다.
- **원래 우리 집 x≈480에 `houseTier` 1~4 적용**. 별코인으로 레벨2=100, 레벨3=350, 레벨4=850을 지불, 기존 v2 세이브 유지.
- 최신 근거: `docs/world-expansion/2026-10-11-v0.1.0/10_UNIFIED_WORLD_REBUILD.md`; 코드/CI/배포/실기기 단계를 구분한다.
- 기존 120종 차고, 구조 신고, 러너·농장, 푸드트럭 주문/별코인, 기존 가구 꾸미기는 보존 대상이다.
- **삼성 브라우저/S Pen/현준이 직접 플레이 UAT는 계속 NOT RUN**. Pages 성공은 시각·조작의 실기기 통과 증거가 아니다.

## 통합 월드 정정 작업 최종 릴리스 기록 — 2026-10-11

- 사용자 지적에 따른 **원래 지도 + 해안/바다 하나의 월드** 구현: [PR #17](https://github.com/haapy-mind-life/carrot-racer-farm/pull/17) `main` 병합 완료.
- 확정된 게임 배포 SHA: `a57bc204eeac6a5295f612733a9df235b8b5ca72`.
- [Direct Game Play (GitHub Pages) 38108912871](https://github.com/haapy-mind-life/carrot-racer-farm/actions/runs/38108912871): **빌드 검증 및 Pages deploy SUCCESS**.
- 기존 마을 x0..5600과 새 해안 x5600..7380, 큰 바다 x7380..10200이 동일한 외부 월드 좌표. 해변 푸드트럭·로봇·항구 및 수중 탐험 포함.
- **기존 우리 집 x≈480**을 `houseTier=1..4`로 별코인 증축; 기존 v2 세이브와 가구 꾸미기 유지.
- 본 건의 상세 변경·수락 기준·미확인 실기기 검증: `docs/world-expansion/2026-10-11-v0.1.0/10_UNIFIED_WORLD_REBUILD.md`.
- **실제 삼성 브라우저/S Pen·현준이 플레이·FPS UAT는 NOT RUN**. 이전 별도 해변/해저 화면을 최신 제품 구조로 다시 설명하지 말 것.

## 후속 점검: 월드 어색함 + 비행기 (브랜치 `fix/world-polish-airplane-20261011`, 미푸시)

- 사용자가 PR #17 이후에도 새 월드가 어색하다고 피드백. 이번엔 헤드리스 스크린샷(키보드 보행)을 수락 근거로 사용: `docs/.../11_WORLD_POLISH_AND_AIRPLANE.md`.
- 해안선/모래/파도, 지역명, 스폰 겹침, 로봇 크기 정리. **비행기 추가**(활주로 x5780..6980,y1500; 땅/활주로만 착륙). HWQ-03 '비상도'는 비행기일 수 있으나 미확정.
- 남은 문제: 수중 119 팝업, 지도 모달 문구/내용, `life-world.ts` 잔재, 항구 아트. 실기기 UAT NOT RUN.
- 검증 방법: `bun run build:pages` → `bun run preview:pages` → playwright-core + `~/.cache/ms-playwright/chromium_headless_shell-1234`.

## 2026-10-25 ~ 11-01 기록 (PR #32 ~ #40)

- PR #32~#34: 섬 6곳·바닷속 비행기·맥도날드 3곳·아빠 회사·집 5단계·이사, 실내에서 가족 보이기, 집 메뉴 정리.
- PR #35: 생활 건물·이웃집 41곳 실내. 따라온 아빠가 회사에서 두 명으로 보이던 문제 수정.
- PR #36: 로봇 합체 월드 v1.0 기획(`docs/robot-fusion/2026-10-31-v1.0/`). 원문 보존, RBQ 질문, RB 요구사항 ID, 합체 진행표.
- PR #37 → #38 → #40: 로봇 만나기·카드 7회 → 악당 전투·합체·정비소 → **요구사항 v2.0 로봇 소환 시계 통합**. #40이 #38과 #39(GitHub 커넥터로 만든 시안, 닫음)를 대신했다.
  - 요구사항 v2.0 원문과 수락 기준 AT-01~18: `docs/robot-fusion/2026-11-01-watch-integration/`. 11월 1일 정정(카드는 시계에 이미 저장, 7회 = 지금 로봇이 강해짐, 진짜 한 몸 합체)이 10월 31일 문서보다 우선한다.
  - AT-01~15는 headless 브라우저(390×844 터치, 1280×900)로 게임 상태(`data-*`)와 저장값까지 PASS. AT-16 일부, AT-17·18은 P1/P2.
  - **결정:** 소환하면 처음에는 로봇에 탄다(2026-11-01 현준이 선택). 따라오기는 시계에서 고른다.
  - 아직 임시안(현준이 확인 전): 악당 이름 "녹슨 톱니 로봇", 무기 모양, 화면 이름(경찰 로봇 등, 상표 검색 전 설명형), 로봇이 나와 있을 때 `차 타기` 자리에 `합체`·`무기`가 나오는 배치.
- 검증 방법: `bun run build:pages` → `bun run preview:pages --port 4173` → `PLAYWRIGHT_CORE_PATH`, `CHROMIUM_EXECUTABLE`을 지정하고 `node --experimental-strip-types scripts/verify-<이름>.cjs`. 로봇은 `verify-robot-world.cjs`, 회귀는 `verify-building-interiors.cjs`(빠른 실행 `PHJ_BUILDING_SMOKE=1`), `verify-child-play.cjs`, `verify-living-world.cjs`.
- 작업 방식: 기능 브랜치 → 로컬 커밋 → 보호자 승인 후 push·PR → CI 통과 → 보호자 승인 후 병합. Codex 독립 리뷰가 두 번 다 실제 버그를 찾았다. 큰 기능은 병합 전에 리뷰를 받는다.

## 2026-11-01 ~ 11-12 기록 (PR #41 ~ #58)

- PR #41·#42: 소환하면 로봇에 타기, 로봇 군단 100대와 전설 6종. PR #51: 티라·엠블러스(특수합체).
- PR #43~#46: 카트 허브 `/kart`(큰 게임 20 + 미니게임 20), 땅콩 톡톡, 방 깨기, 걸어 다니는 온실. PR #47: 전설 힌트.
- PR #48~#50·#52: 문서 목록 `docs/README.md`, 링크 검사 `npm run check:docs`, `src/game` 폴더 재구성.
- PR #53: 시작 화면 → 로딩 → 월드. PR #54·#56: 로켓·로켓 X 자동차 변신, 10초 합체 듀얼 로켓(카)과 분리. PR #55: park-runner-game 이력 흡수.
- PR #57·#58: 공통 아케이드 화면 `/mini/$game`(표 `src/game/play/arcade.ts`)으로 미니게임 20개와 큰 게임 15개(3단계) 구현. **카트 목록 40개 중 준비 중 0**(하우스는 기존 연결). 한 판 보상 최대 42 별코인, 저장 v3에 `arcadeBest`. 로봇이 나오는 게임은 별코인만 준다.
- 검증: 단위 테스트 310, `verify-arcade` 205/205(로컬·공개 Pages), 회귀 7종은 하나씩 순서대로(동시 실행 시 시간 검사가 흔들림). Codex 독립 리뷰는 계정 오류(402)로 NOT_RUN, 실기기 NOT_RUN.
- 승인 규칙: 병합은 보호자가 "<번호> 머지"라고 한 PR만. 병합 뒤 배포·공개 주소 검사·병합된 브랜치 정리.

## 다음 작업 (2026-11-14 기준)

정본은 [다음 작업 계획과 액션 아이템](docs/superpowers/plans/2026-11-11-next-actions.md) §3이다. 요약:

1. **현준이 실기기 놀이 (보호자, B1)**: 삼성 브라우저·S Pen으로 시작 화면, 로켓 합체·자동차, 미니게임·큰 게임. 같이 볼 것: 듀얼 로켓 합체 10초(B2), 로켓 카드 위치(B3).
2. **난이도 조정 (A5)**: 잠정 규칙은 승인(B4, 2026-11-14). 놀아 본 결과로 게임별 목표 수·시간·단계만 고친다.
3. **로봇 결정 (B6, PR #60 R-01~R-08)**: 티라 외형, 레인보우 삼총사, 황금 전기·성장, 블루카비·황금 칼드케이트. 정해지면 로봇 계획 v0.2 구현(A6).
4. **병합됨**: #59 `.env` 추적 해제, #60 블루카비·황금 칼드케이트 설계 문서(2026-11-12), #62·#63 Lovable 제거(2026-11-13, 이제 Lovable은 쓰지 않는다).
5. **결정됨 (2026-11-14)**: 합체 10초 유지(B2), 로켓 카드 위치 유지(B3), 롤러코스터를 큰 게임 `lg-21`로 추가·카트 목록 41개(B5, 2026-11-15), 기존 「박현준 게임」 브랜드 유지(B7), `legacy/park-runner-game` 삭제(C7). 이전 OPEN 요청은 `17_KID_REQUESTS_ISLANDS_TOWN.md`와 `08_DECISIONS.md`.
6. **정리**: C3(PR #39 브랜치 삭제)·C5(가족 성능 검사 기준: 감속 없음, 이동 30fps 이상, 혼자 실행) 완료. 독립 리뷰(A4)는 Codex 402라 Claude `/code-review`로 대신해 6건을 고쳤다(PR #64, 계획 문서 A4). 남은 정리 거리(시간 코드 중복, `seeded()`)도 정리했다(D2).

## 로컬 전용 에이전트 키트 (2026-10-11, 푸시 금지)

- `.local-toolkits/`(git 제외)에 P61/P65의 prompt·ux·arch 키트 전체 복사. 설명은 `.local-toolkits/README.local.md`, 에이전트 지침은 `CLAUDE.local.md`·`AGENTS.override.md`(둘 다 git 제외).
- public 저장소이므로 키트 내용을 커밋/PR에 넣지 않는다. 이 MEMORY.md 변경은 **로컬 미커밋 상태로 유지**하고 push하지 않는다.


## 2026-11-01 카트 허브 M1 — 로컬 구현·검증, 미커밋

- 작업 방식: 사용자 요청에 따라 서브 에이전트 없이 순차 진행. 토큰 절약을 위해 관련 파일/검사 위주로 확인하고 마감 시 이 문서를 갱신한다.
- 기준: 로컬 HEAD 및 조회한 원격 main `e965bbb040427fec78fd68cec111716444562e82`. 기능 브랜치 `feat/phj-kart-hub-20261101`. 기존 MEMORY 수정·미추적 자료는 보존했다. commit/push/PR/merge/배포는 하지 않았다.
- 새 `/kart` 허브: 월드·러너 큰 시작 버튼 2개, 큰 게임 20+미니게임 20 기획 목록, 필터·가로 스와이프·화살표. 기존 `/` 진입은 유지. 일반 앱 파일 라우터와 `src/pages-entry.tsx`의 Pages 라우터 모두 등록했으며 Pages 주소는 `#/kart`다.
- 실제 실행 구분: 월드·러너 2개는 플레이 가능, 집·농장 2개는 기존 기능 연결, 나머지 36개는 준비 중(실행 라우트 없음). 로봇·기존 미니게임의 월드 기능을 신규 독립 게임 완료로 표시하지 않는다. 일반 합체 최대 3대 등 기존 엔진은 유지한다.
- 구조: `src/game/kart-catalog.ts`, `KartHub.tsx`, `kart.css`, `src/routes/kart.tsx`, 양쪽 라우터, 공통 Shell의 카트 링크. 기존 저장 키·version:3·지갑·정산 엔진을 변경하지 않았다. 복귀는 기존 안전 위치 기억을 사용하며, 호수 잠수 중 카트 링크를 누르면 기본 시작 위치로 돌아오도록 한다. 탑승·실내·전투 임시 상태를 완전히 복원하는 기능은 추가하지 않았다.
- 검증 PASS: `npm test` 156/156, `npx tsc --noEmit`, 변경 파일 ESLint, 일반 build, build:pages. Pages 번들 크기 경고는 남아 있다. 전체 lint는 착수 당시 기존 미추적 `scripts/capture-concept-audit.cjs` 포맷 오류 14건/경고 8건으로 FAIL이었으며 해당 파일은 수정하지 않았다.
- 새 `scripts/verify-kart-hub.cjs`: headless Chromium 360/390/1280 폭에서 40개 목록·필터·터치 스와이프·44px 주요 터치 목표·준비 중 카드 무동작·집/농장 왕복·월드 직접 이동/위치 복귀·러너 실행/중단·보상 재정산 방지·뒤로가기/앞으로가기/새로고침·가로 화면 전환·저장 자산 보존·runtime 오류 없음 PASS. 카드 보조 텍스트의 페이지 가로 넘침과 필터 변경 시 목록 위치 문제를 수정했다.
- 기존 `scripts/verify-robot-world.cjs`: 폰/태블릿 소환·따라오기/탑승·2/3단 합체·무기/악당·구조/체포·7회 강화·저장 복구·지도/건물/자동차 전환 PASS. 이번 슬라이스의 군단 전용·가족방 브라우저 검사와 삼성 브라우저/S Pen/현준이 실기기 UAT는 NOT_RUN이다.
- 증거: `docs/verification/2026-11-01-kart-hub/`의 results.json, hub-360/390/1280.png, world-360.png, robot-regression.log. 허브 3개 폭과 360px 월드 스크린샷을 직접 확인했다. 검증은 Node v24.16.0 및 기존 설치 의존성으로 수행했다.
- 다음 단계: 보호자가 실제 기기에서 허브 진입·선택·복귀를 확인하고 결과에 따라 조정한다. 루트 첫 화면 변경, 신작·12대 합체·전설 증원/재소환·이동형 온실·입장료·공개 대전은 이번 범위에 포함하지 않았다.


## 2026-11-01 마감 — 카트 허브 main 반영 + 땅콩 톡톡 후속 슬라이스

- 사용자 지시: 메인 반영(commit/push/merge), 다음 작업 진행, 마감 시 MEMORY.md 갱신. 서브 에이전트 없이 순차 진행했다. 기존 미커밋 자료는 보존했으며 로컬 전용 내용을 포함한 이 문서는 공개 커밋에서 제외했다.
- M1: `5221b3c` → [PR #43](https://github.com/haapy-mind-life/phj-game/pull/43), 두 PR CI 성공 후 병합 SHA `c687bf92c2fdbbd67f9bf32e7518fc4be0817da7`. Pages 배포 run `41285896830` 성공.
- 후속 M2 일부: `6cc8acd` → [PR #44](https://github.com/haapy-mind-life/phj-game/pull/44), 두 PR CI 성공 후 병합 SHA `20e26427041bb69a5bcdccc06150e03d0dd7358e`. PR CI runs `41286470836` / `41286470833` 성공. [main Pages run 41286541555](https://github.com/haapy-mind-life/phj-game/actions/runs/41286541555) 빌드·배포 성공. 로컬 main과 origin/main 모두 `20e2642`다. main 직접 push·이력 재작성은 하지 않았다.
- 새 실제 놀이: `박현준 땅콩 톡톡`(`mn-08`), 앱 `/peanuts`, [공개 게임](https://haapy-mind-life.github.io/phj-game/#/peanuts). 2/3/4조각의 서로 다른 순서를 입력해 60초 안에 땅콩 8개를 꺼낸다. 3회 오입력/시간 초과 종료, 일시정지·탭 숨김/blur 시 시간 정지, 성공/실패·재도전·카트 복귀가 있다. 큰 게임 `lg-10`과 구분한다.
- 저장: 기존 `settle-mini`와 세션 장부를 재사용한다. `miniBest.peanuts`만 기본값 0으로 추가하고 키 `hyunjun-game-v2`와 version:3, 기존 차량·집·로봇·농장·러너/미니 기록을 보존한다. 끝난 세션은 점수당 4별코인/완료 보너스를 1회 정산한다. 미완료 이탈·새로고침에는 이번 보상을 주지 않으며 기존 자산을 차감하지 않는다.
- 구현 핵심: `peanut-engine.ts` / `PeanutGame.tsx` / `peanuts.css` / 양쪽 라우터. 프레임 시간 계산에서 React 지연 갱신 함수가 변경된 변수를 읽는 문제를 발견해 경과 시간을 먼저 고정했다. 2초 진행 시 실제 남은 시간이 약 2초 줄어드는 브라우저 검사로 확인했다. 미니 화면은 자체 카트 복귀를 사용해 하단 고정 월드 복귀와 겹치지 않게 했다.
- 카탈로그 최종 상태: 총 40(큰 20+미니 20), 플레이 가능 3(월드·러너·땅콩), 기존 기능 연결 2(집·농장), 준비 중 35. 기존 월드 로봇/미니 기능과 신작 독립 게임 완료를 혼동하지 않는다.
- 검증 PASS: 단위 테스트 161/161, 최종 TypeScript/변경 파일 lint/일반 build/Pages build. PR 원격 전체 lint도 통과했다. 기존 미추적 capture-concept-audit.cjs는 건드리지 않아 로컬 전체 lint의 기존 포맷 오류는 그대로다. 번들 크기 경고도 남아 있다.
- 브라우저 PASS: `scripts/verify-peanuts.cjs` 360/390/1280에서 실제 터치/클릭, 성공·실패·시간 초과·카운트다운 속도·정지/재개·blur·재도전·정산 1회·중도 이탈·새로고침·최고기록·기존 자산 보존. `verify-kart-hub.cjs`도 세 폭에서 월드 직접 이동/위치 복귀·러너 실행/중단·집/농장 연결·스와이프·역사/새로고침 회귀 PASS.
- 라이브 확인 PASS: Pages 배포 성공 후 공개 URL에서 위 두 스크립트를 다시 실행했고 모두 360/390/1280 PASS. 실제 공개 카탈로그에서 땅콩이 플레이 가능인 것과 신규 게임·기존 월드/러너 동작을 확인했다. 결과/스크린샷은 `/tmp/phj-peanuts-live`, `/tmp/phj-kart-live`; 커밋된 로컬 화면 증거는 `docs/verification/2026-11-01-peanuts/`와 `docs/verification/2026-11-01-kart-hub/`다.
- NOT_RUN: 삼성 브라우저·S Pen·현준이 실기기 UAT. 이번 후속 슬라이스에서 가족방/군단 전용 브라우저 검사는 재실행하지 않았다. 앞선 M1의 기존 로봇 시계 회귀 PASS 기록은 별도다.
- 다음 한 단계(제안): M2의 신규 큰 게임 1개를 완결한다(예: 방 깨기, 서로 다른 3개 방의 조작·목표·재도전·귀환). 이번에는 M2 전체나 큰 게임을 완료했다고 주장하지 않는다. 12대 합체·전설 증원/재소환·이동형 온실·입장료/공개 대결은 후속 범위다.


## 2026-11-01 마감 — M2 큰 게임: 박현준 방 깨기

- 사용자 '다음 단계'에 따라 신규 큰 게임 lg-11을 완성했다. 서브 에이전트 없이 순차 진행했으며 기존 미커밋 자료와 로컬 전용 MEMORY 내용은 보존했다. 이 문서는 공개 커밋에서 제외했다.
- 구현 커밋 `fd9aed92a82e6e279a14378b70f10c3696b7ee9c`, [PR #45](https://github.com/haapy-mind-life/phj-game/pull/45). PR CI `41287784292` / Pages PR CI `41287784310` 모두 성공 후 merge. 최종 main SHA `6bc756fc1ad9b7d710c669c94f82b42692ecd36f`; 로컬 main과 origin/main 동기화 완료. [Pages run 41287880751](https://github.com/haapy-mind-life/phj-game/actions/runs/41287880751) 빌드·배포 성공. main 직접 push·이력 재작성 없음.
- [공개 게임](https://haapy-mind-life.github.io/phj-game/#/rooms): /rooms를 일반 앱/Pages 라우터에 모두 등록했다. 열쇠를 직접 주워 문 열기 → 상자를 밀어 발판에 놓기 → 3초 빨강/4초 초록 신호에 맞춰 다리 건너기의 서로 다른 3개 방이다. 벽/잠긴 문/상자 충돌을 판정하며 키보드와 큰 방향 버튼으로 실제 격자 이동한다.
- 실패·복구: 빨간불에 다리 진입 또는 다리 위에서 빨강으로 전환되면 실패. 현재 방만 재도전하며 앞선 방을 다시 요구하지 않는다. 정지/탭 숨김/blur는 신호도 정지한다. 새로고침·중도 이탈은 첫 방부터, 미완주 보상 없음. 다시 완주할 때는 새 세션을 생성한다.
- 저장·보상: 기존 키 hyunjun-game-v2와 version:3 유지. roomEscapeBest를 기본값0으로 추가하고 기존 settledActivities 장부에서 세 방 완주만 40별코인을 1회 정산한다. 기존 차량·집·로봇·농장·러너·땅콩/미니 기록 보존. 기존 엔진/가족방 서비스 변경 없음.
- UX: 모바일 설명과 지도 크기를 조정해 360/390/1280 첫 화면에 이동 버튼이 들어오도록 했다. 주요 조작 44px 이상. 스크린샷 검증 중 시간 경과로 신호가 바뀌는 테스트 변동은 브라우저 시계를 고정하고 명시적으로 전진시켜 해결했다. 실제 게임의 신호는 실시간이다.
- 검증 PASS: 단위 테스트 167/167, 최종 TypeScript, 변경 파일 lint, 일반 build, Pages build, 원격 PR CI의 전체 lint. 로컬 전체 lint는 이전 미추적 capture-concept-audit.cjs 포맷 오류가 남아 있으며 해당 파일은 수정하지 않았다. 기존 번들 크기 경고도 남아 있다.
- 브라우저 PASS: verify-room-escape.cjs에서 360/390 터치 및 1280 키보드로 잠긴 문·키 수집·실제 상자 밀기·현재 방 리셋·빨강 진입/전환 실패·신호 정지/blur·재도전·세 방 완주·정산1회·중도 이탈/새로고침/역사 이동·기존 자산 보존·화면 폭/버튼 크기·runtime 오류 없음 확인. 기존 verify-kart-hub.cjs와 verify-peanuts.cjs도 세 폭 회귀 PASS.
- 라이브 PASS: 배포 성공 후 공개 URL에서 verify-room-escape.cjs를 재실행해 360/390/1280 모두 PASS. 결과/화면은 /tmp/phj-rooms-live. 커밋된 로컬 증거는 docs/verification/2026-11-01-rooms/의 results.json, key-360.png, crate-390.png, bridge-390.png, won-1280.png. 휴대폰과 태블릿 화면을 직접 확인했다.
- 카탈로그: 큰20+미니20 총40 유지. 플레이 가능4(월드·러너·방 깨기·땅콩), 기존 기능 연결2(집·농장), 준비 중34. 신규 큰 게임1개와 미니1개가 각기 다른 규칙의 실제 루프를 가진 M2 구현 범위를 충족한다. 40개 완성은 아니다.
- NOT_RUN: 삼성 브라우저·S Pen·현준이 실기기 UAT, 이번 변경의 가족방/로봇 군단 전용 브라우저 재검사. 기존 허브·땅콩 회귀와 단위 시험 결과와 구분한다.
- 다음 한 단계(제안): M3 이동형 온실 농장. 기존 /greenhouse·plots·작물·지갑을 유지하면서 캐릭터가 밭까지 직접 걸어가 심기/물주기/수확하도록 확장한다. 12대 합체·전설 증원/재소환·유료 입장·공개 대전은 여전히 후속/미결정 범위다.


## 2026-11-01 마감 — M3 이동형 온실 농장

- 사용자 '다음 단계 진행'에 따라 온실 슬라이스를 완성했다. 서브 에이전트 없이 순차 작업했다. 기존 미커밋 자료와 로컬 전용 MEMORY 내용은 보존했으며 이 문서는 공개 커밋에서 제외했다.
- 구현 커밋 `d2f7b77d354896d71408997026defe9e3be9e40f`, [PR #46](https://github.com/haapy-mind-life/phj-game/pull/46). PR CI `41289840267` / Pages PR CI `41289840143` 모두 성공 후 병합. 최종 main SHA `38b87371ef566730b6cbe45f0f46bafc9552bd34`; 로컬 main과 origin/main 동기화. [Pages run 41289935062](https://github.com/haapy-mind-life/phj-game/actions/runs/41289935062) 빌드·배포 성공. main 직접 push/이력 재작성 없음.
- [공개 온실](https://haapy-mind-life.github.io/phj-game/#/greenhouse): 기존 Farm 화면을 여섯 밭·통로·입구가 있는 온실로 확장했다. 기존 /greenhouse와 월드 포털/Pages 경로를 유지한다. 기존 캐릭터/의상과 Joystick/useMovement를 사용해 손가락·키보드로 실제 이동한다. 밭은 장애물이므로 통로로 다닌다.
- 상호작용: 밭 그림은 선택만 한다. 선택 밭의 82단위 안, 통로 위에서 행동 버튼/E로 심기·물주기·수확한다. 멀리선 안내만, 돈 부족이면 무료 무를 안내한다. 도구/물방울/수확 연출과 500ms 중복 입력 방지를 추가했다. 입구 근처에서는 온실 밖으로 나가며 카트 복귀도 가능하다.
- 터치 검증 중 조이스틱 드래그 후 호환 click이 생략되는 사례를 발견했다. 밭 선택은 touch/pen pointerup에도 반영하도록 수정했다. 선택만 하므로 중복 선택은 저장을 바꾸지 않는다. 작물 그림은 버튼 터치를 가리지 않게 하고 기존 큰 작물 글꼴을 밭 크기에 맞췄다. 캐릭터 발 위치와 이름 배치도 조정했다.
- 저장/경제: 기존 6 plots, crop/water/gold, 씨앗 가격, 수확 횟수, 5번째/황금 작물 보너스와 수확 배율1.5를 그대로 재사용한다. WorldAction/reducer/저장 스키마는 변경하지 않았다. 키 hyunjun-game-v2와 version:3 유지. 위치·선택·연출은 임시 상태이며 이동은 저장을 쓰지 않고 새로고침/재입장 때 입구에서 시작한다. 기존 차량·집·로봇·러너·미니/방 깨기 기록 보존.
- 검증 PASS: 단위 테스트170/170(6밭 접근성, 통로/충돌, 긴 프레임 제한, 거리 게이트, 기존 작물/황금 수확/중복 지급/새로고침 호환), 최종 TypeScript/변경 파일 lint/일반 build/Pages build, 원격 PR CI의 전체 lint. 로컬 전체 lint의 기존 미추적 capture-concept-audit.cjs 오류와 기존 번들 크기 경고는 그대로다.
- 브라우저 PASS: verify-greenhouse.cjs의 360/390 실제 CDP 터치 조이스틱, 1280 키보드로 먼 거리 무변경·유료 씨앗 부족/무료 작물·통로/밭 충돌·물주기 연출·일반/5번째/기존 황금 수확·유료 씨앗 차감·연속 입력·손 떼기/cancel/blur 정지·출입/카트/역사/새로고침·기존 자산 보존을 확인했다. verify-kart-hub.cjs 세 폭 왕복/저장 회귀도 PASS.
- 라이브 PASS: 배포 성공 후 공개 URL에서 verify-greenhouse.cjs를 재실행해 세 폭 모두 PASS. 라이브 결과/화면 /tmp/phj-greenhouse-live. 커밋된 화면 증거 docs/verification/2026-11-01-greenhouse/의 results.json, arrival-360.png, watering-390.png, arrival-1280.png. 휴대폰/태블릿 화면을 직접 확인했다.
- 카탈로그: lg-08을 기존 연결에서 플레이 가능으로 승격했다. 총40(큰20+미니20), 플레이 가능5(월드·러너·온실·방 깨기·땅콩), 기존 연결1(집), 준비 중34. 새 게임 수를 늘린 것으로 중복 계산하지 않는다. M3 전체의 집/러너 확장을 완료한 것은 아니다.
- NOT_RUN: 삼성 브라우저·S Pen·현준이 실기기 UAT. 이번 변경에서 가족방/로봇 군단/방 깨기/땅콩 전용 브라우저 검사는 재실행하지 않았다. 서버/가족방/로봇 엔진은 변경하지 않았다.
- 다음 한 단계(제안): P0 요구인 전설 로봇 위치 힌트부터 추가한다. 기존 6종·해금 기록·월드 위치 계산을 보존하면서 실제 방향/거리를 보여 주는 좁은 M4 선행 슬라이스다. M3 하우스/러너 변종과 6~12대 합체, 전설 증원·거대 재소환 조건, 입장료/공개 대결은 후속/미결정 범위로 유지한다.


## 2026-11-01 저녁 — 문서·저장소 정리와 src/game 폴더 재구성 병합

- [PR #48](https://github.com/haapy-mind-life/phj-game/pull/48) 병합 `4171228`, Pages run `41297519869` 성공. 문서 목록은 `docs/README.md`, 옮긴 문서는 `docs/archive/`·`docs/requirements/`(옛 `note.md`), 링크 검사는 `npm run check:docs`. 위 "다음 작업" 6번(문서 정리)은 완료. 사용하지 않는 `HomeButton`·`MovePad` 삭제, 중복 워크플로 `hyunjun-ci.yml` 삭제.
- [PR #50](https://github.com/haapy-mind-life/phj-game/pull/50) 병합 `37199ae`, Pages run `41306377144` 성공: `src/game`을 `world`·`robot`·`play`·`economy`·`family`로 묶음. 테스트 수 동일(파일 41, `family-permissions` 제외 170 통과), 브라우저 `verify-robot-army`·`kart-hub`·`peanuts`·`room-escape`·`greenhouse` PASS. 이 절 위의 `src/game/<파일>` 경로는 하위 폴더 경로로 읽는다.
- `src/lib/family-permissions.test.ts`는 이 PC에서 멈춰 실패한다(건드리지 않은 main에서도 멈추거나 실패). CI에서는 통과. 원인은 미확정이며, 이 테스트 외 170개는 통과.
- [PR #47](https://github.com/haapy-mind-life/phj-game/pull/47) 전설 로봇 힌트 병합 `97cc3dc`, Pages run `41303900884` 성공, 공개 URL에서 힌트 6개 확인(390px). 시계 ⭐ 전설 탭에 못 찾은 로봇만 표시. PR #49로 문서 목록의 #47 상태 수정(`46a134e`).
- 로컬 worktree `phj-game-cleanup`·`phj-game-hints`·`phj-game-tidy`·`phj-game-src-folders`와 해당 브랜치는 삭제함. NOT_RUN: 삼성 브라우저·S Pen·현준이 실기기.
