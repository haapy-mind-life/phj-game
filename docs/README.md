# 박현준 게임 문서 안내

이 폴더는 실제 코드에 대한 기록과 미래 요구사항을 **별도의 상태**로 관리한다.
새 에이전트는 루트 [MEMORY.md](../MEMORY.md) → 이 문서 → 아래 "최신" 항목 순으로 읽는다.

## 표기 규칙

- 문서는 **FACT(코드/CI 증거) / REQUEST(사용자 요구) / PROPOSED(설계안) / UNKNOWN(미결정) / NOT_RUN(실행 못 한 검증)** 을 구분한다.
- 요구사항 변경은 번호가 있는 등록부와 결정 장부에 반영한다.
- 아동 게임의 안전, 개인정보 보호, 실제 결제 배제, 조작 접근성을 우선한다.
- 스크린샷은 문서가 링크하는 것만 커밋한다(AGENTS.md 참고).

## 최신 (새 것이 위)

| 날짜 | 상태 | 문서 | 내용 |
|---|---|---|---|
| 2026-12-23 | 구현 (PR 리뷰 대기) | [트리니X 경찰 3단 합체](robot-fusion/2026-12-23-police-trinix/README.md) | 블루카비·경찰 버스·경찰 트럭이 한 몸으로, 안테나 경찰 모자. 새 로봇 2대, 하트 3개 맞춰 누르기(실패하면 분리), 시도마다 에너지 바닥·30초 충전, 힘 +5. 화면·실기기 NOT_RUN |
| 2026-12-22 | 구현 (PR #79, 리뷰 대기) | [4단 전설 합체](robot-fusion/2026-12-22-legend-quad/README.md) | 엠블러스·로켓·로켓 X·티라 네 대가 한 몸으로. 하나씩 고르기 + 한 번에 고르기 버튼, 약 4초 「1단! 2단! 3단! 4단 합체!」, 멈추기·이동 시 안전 취소. 임시 이름, 저장 v3. 화면·실기기 NOT_RUN |
| 2026-12-13 | 작업 지시서 (구현 전) | [기차·자동차 변신·티라·트럭·탱크 작업 지시서](robot-fusion/2026-12-13-trax-ktx-train/README.md) | 메인 세계·시계에 KTX가 없던 원인(PR #77은 러너 탭만 바꿈)과 휴대폰 캡처. 기관 트랙스를 로봇 모습 없는 빨간 긴 기차로, 진짜 KTX 모양, 레일, 기차 합체·분리. 경찰·소방 로봇 자동차 변신, 빨간 티라, 트럭·탱크(미정). 보호자 질문 8개 |
| 2026-12-12 | 기획 (PR #74 · #75) | [요구사항·작업 계획서](requirements/2026-12-12-hyunjun-game-plan.md) | 현준이 소원 17가지(로봇 R1~R5, 러너 N1~N5, 우리 집 H1~H7)와 안전 조건, 검토 체크리스트. Claude Doc을 Markdown으로 옮긴 것 |
| 2026-11-15 | 구현 | [경찰 롤러코스터](verification/2026-11-15-coaster/README.md) | 큰 게임 `lg-21`. 레일을 달리며 점프·에너지 발사, 코인으로 날개. 월드의 준비 중 장소가 이 게임을 연다. 카트 목록 41개(큰 21 + 미니 20) |
| 2026-11-12 | 구현 (PR #58) | [카트 큰 게임](verification/2026-11-12-large-games/README.md) | 같은 공통 화면에 3단계 큰 게임. 자동차 챔피언·하늘 러너·바다 러너·로봇 러너·로봇 대결·전설 합체·우주 대전쟁·땅콩까기·지구 탐험·태국 여행·보물섬·황금 코인왕·밤 게임·먹방 대모험·공룡 월드. 큰 게임 19/20 플레이 가능 + 하우스 연결(목록 40개 중 준비 중 0) |
| 2026-11-11 | 계획 (2026-11-12 갱신) | [다음 작업 계획과 액션 아이템](superpowers/plans/2026-11-11-next-actions.md) | 카트 40개 완료(PR #57·#58) 뒤 남은 일: 보호자 결정 B1~B7(실기기 놀이·난이도·로봇 결정), 에이전트 A4~A6, 정리 C1~C6(PR #59 `.env`, PR #60 로봇 설계 문서) |
| 2026-11-10 | 구현 (PR #57) | [카트 미니게임 (아케이드)](verification/2026-11-10-arcade/README.md) | 공통 화면 `/mini/$game`. 풍선 터뜨리기·코인 톡톡·빠른 점프·장애물 피하기·구름 뛰기·파도타기·물주기·로봇 사격장·음식 만들기·방 정리·박스 열기·로봇 조립·숨은 로봇 찾기·전설 힌트 찾기·친구 구하기·자동차 주차·별빛 모으기·낚시왕·보물찾기(미니게임 20개 모두). 저장 v3에 `arcadeBest` 추가. 실기기 NOT_RUN |
| 2026-11-08 | 구현 (PR #54 · #56) | [로켓 · 로켓 X · 듀얼 로켓](robot-fusion/2026-11-08-rocket-dual-v1/README.md) | 새 로봇 2종과 각자의 자동차, 10초 4단계 합체로 듀얼 로켓 → 듀얼 로켓 카, 분리, 멈추기·이동 시 안전 취소. 군단 미포함, 저장 v3. 실기기 NOT_RUN |
| 2026-11-07 | 구현 (PR #53) | [시작 화면·월드 진입](world-expansion/2026-11-07-world-entry/README.md) · [검증](verification/2026-11-07-world-entry/README.md) | 첫 접속 시작 화면 → 실제 로딩 → 기존 월드. 준비 중 장소 6곳, 새 게임 요구·보호자 결정 D-1~D-8. 실기기 NOT_RUN |
| 2026-11-02 | 구현 (PR #51) | [로봇 100대·주요 6종·전설 6종](robot-fusion/2026-11-02-roster-100/README.md) | 티라·엠블러스를 군단 슬롯 2개에 배치(100대 유지), 변신, 미스트 해독, 특수 합체, 주요·전설 그림 교체. 실기기 NOT_RUN |
| 2026-11-01 | 구현 (PR #47) | [검사 스크립트](../scripts/verify-robot-army.cjs) | 시계 ⭐ 전설 탭에 못 찾은 전설 로봇의 위치 힌트 표시 |
| 2026-11-01 | 구현 (PR #46) | [걸어 다니는 온실 검증](verification/2026-11-01-greenhouse/README.md) | 온실을 걸어 다니며 돌봄. 저장 형식 변경 없음. 이후 목록 40개 중 플레이 가능 5, 기존 연결 1, 준비 중 34 |
| 2026-11-01 | 구현 (PR #45) | [방 깨기 검증](verification/2026-11-01-rooms/README.md) | 큰 게임 `lg-11`. 걸어서 푸는 방 3개, 완료 시 40별코인 1회 정산 |
| 2026-11-01 | 구현 (PR #44) | [땅콩 톡톡 검증](verification/2026-11-01-peanuts/README.md) | 카트 허브 첫 신규 미니게임 `mn-08`. 정산 1회·중도 이탈 무보상. |
| 2026-11-01 | 구현 (PR #43) | [카트 허브 검증](verification/2026-11-01-kart-hub/README.md) | `/kart` 게임 목록 40개(당시 플레이 가능 2: 월드·러너, 기존 연결 2, 준비 중 36) |
| 2026-11-01 | 구현 (PR #42) | [로봇 군단 v3](robot-fusion/2026-11-01-robot-army-v3/README.md) | 100대 군단, 전설 6종, 100대 합체, 거대 로봇 전투 |
| 2026-11-01 | 구현 (PR #41) | (MEMORY.md 기록) | 소환한 로봇은 탄 상태로 시작 |
| 2026-11-01 | 구현 (PR #37·#40) | [로봇 소환 시계 통합](robot-fusion/2026-11-01-watch-integration/README.md) | 시계 소환, 한 몸 2·3단 합체, 무기, 임무, 7회 강화. 실기기 NOT_RUN |
| 2026-10-31 | 기획 (PR #36) | [슈퍼 로봇 합체 월드 v1.0](robot-fusion/2026-10-31-v1.0/README.md) | 현준이 구술 요구 원문, 요구사항 ID, 구현 설계 |
| 2026-10-31 | 구현 (PR #35) | [17 문서 후속 절](world-expansion/2026-10-11-v0.1.0/17_KID_REQUESTS_ISLANDS_TOWN.md) | 마을 건물·이웃집 안으로 걸어 들어가기 |
| 2026-10-25 | 구현 (PR #32~#34) | [17 섬·바닷속 비행기·마을 건물](world-expansion/2026-10-11-v0.1.0/17_KID_REQUESTS_ISLANDS_TOWN.md) | 섬 6곳, 맥도날드 3곳, 집 5단계, 이사 |
| 2026-10-20 | 구현 | [가족방 Supabase 계획](multiplayer/PLAN_SUPABASE_2026-10-20.md) · [설정](multiplayer/SUPABASE_SETUP.md) | 기기 간 가족방(인증·멤버십 RLS) |
| 2026-10-18 | 구현 | [15 순환형 생활 월드](world-expansion/2026-10-11-v0.1.0/15_LIVING_WORLD.md) · [16 아이 놀이](world-expansion/2026-10-11-v0.1.0/16_CHILD_PLAY.md) | 30마을, 식당, 가족 동행, 축제 |

## 생활형 오픈월드 확장 v0.1.0 (2026-10-11~)

[패키지 안내](world-expansion/2026-10-11-v0.1.0/README.md). 번호 순서가 작업 순서다. 앞 번호 문서의 '미구현' 표시는 **작성 당시 상태**다.

- 01~08: 요구사항, 코드 조사, 경험·경제 설계, 엔지니어링 검토, 수락 기준, 인계, 결정
- [09 구현 기록](world-expansion/2026-10-11-v0.1.0/09_IMPLEMENTATION_REPORT.md) (PR #15)
- [10 통합 월드 재구성](world-expansion/2026-10-11-v0.1.0/10_UNIFIED_WORLD_REBUILD.md): 분리된 바다를 하나의 월드로 정정. 09의 별도 해변 주장은 폐기
- [11 월드 다듬기·비행기](world-expansion/2026-10-11-v0.1.0/11_WORLD_POLISH_AND_AIRPLANE.md) · [12 할로윈·집 꾸미기](world-expansion/2026-10-11-v0.1.0/12_HALLOWEEN_AND_HOUSE_DECOR.md) · [13 실내 수정](world-expansion/2026-10-11-v0.1.0/13_INTERIOR_FIX.md) · [14 캐릭터 동작](world-expansion/2026-10-11-v0.1.0/14_CHARACTER_ANIMATION.md)

## 기반 문서

- [배포 운영](DEPLOY_GITHUB_PAGES.md): GitHub Pages Actions 실행과 문제 해결
- [초기 통합 제품 설계](superpowers/specs/2026-09-15-hyunjun-integrated-game-design.md): 러너/농장/집 저장·이동·조작 기준. 계획 문서는 [superpowers/plans](superpowers/plans/)
- [통합 요구사항 정의서 v1.0 (2026-10-18)](requirements/2026-10-18-integrated-requirements-v1.0.md): 옛 루트 `note.md`. 15·16 문서의 기준 요구사항
- [2026-10-11 당시 상태](archive/PROJECT_STATUS_2026-10-11.md): 과거 스냅샷. 현재 상태로 오해하지 않는다
- [가족방 초기 계획 (Cloudflare안, 2026-10-19)](archive/multiplayer-PLAN_2026-10-19-cloudflare.md): 채택하지 않음. 실제 구현은 Supabase
- 링크 검사: `node scripts/check-doc-links.mjs` (문서를 옮기거나 이름을 바꾼 뒤 실행)
- 시험 기록: [터치 월드](verification/2026-10-04-touch-world.md) · [조이스틱](verification/2026-10-11-joystick.md)
