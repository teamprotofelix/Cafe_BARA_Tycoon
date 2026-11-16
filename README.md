# ☕ Cafe BARA Tycoon — Transparent Sprite Edition v3

원본 [Cafe_BARA_Site](https://github.com/teamprotofelix/Cafe_BARA_Site)의 따뜻한 목재 카페 분위기와 카피바라 마스코트 스타일을 반영한 **별도 독립 게임**입니다. 사용자가 제공한 카피바라 12포즈, 칠판, 카페 UI 참고 이미지를 반영했습니다. 실서비스 소스/비밀키를 사용하지 않은 **순수 정적 HTML/CSS/JavaScript 브라우저 게임**입니다.

## 달라진 점 (v2 → v3)

- **투명 WebP 스프라이트 아틀라스 2개** (4열×3행): 바라 12프레임, 손님 12프레임. 알파 채널(RGBA)을 유지한 실제 투명 이미지입니다.
- **개별 투명 WebP 프레임 24개**도 함께 제공하여 게임 수정/확장 시 쉽게 재사용할 수 있습니다.
- 흰 사각형이 생기던 v2의 불투명 캐릭터 이미지를 게임 에셋에서 **제거**했습니다.
- **바라 모션:** 대기/호흡, 걷기, 재료 준비, 추출, 서빙, 기쁨, 놀람/걱정. 게임 상황에 따라 아틀라스 프레임 전환과 CSS 동작을 조합합니다.
- **손님 모션:** 토끼, 여우, 고양이, 너구리, 고슴도치, 펭귄 6종. 입장/대기/표정 변화/퇴장 애니메이션. 기존 v2 5종에서 6종으로 증가했습니다.
- 그림의 캐릭터를 통째로 포함하고 있던 v2 배경을 **캐릭터 없는 카페 배경**으로 교체. 카피바라와 손님은 장면 위에 실제 투명 프레임으로 합성됩니다.
- 기존 레시피 12종, 재료 구매, 업그레이드, 자동 저장, 갤러리 24컷, 반응형 모바일 UI, 효과음, PWA 캐시 로직은 그대로 보존했습니다.
- 모션은 `prefers-reduced-motion` 환경에서 비활성화됩니다.

> 이것은 아틀라스 이미지의 여러 포즈를 일정 간격으로 교체하는 **2D 프레임 애니메이션**입니다. 사실적인 전신 관절 애니메이션이나 물리 엔진은 아니며, 각 동작은 생성된 12포즈 내에서 구성했습니다.

## 배포 (GitHub Pages)

1. 이 ZIP을 압축 해제하고, `index.html`, `style.css`, `game.js`, `sw.js`, `manifest.webmanifest`, `assets/`를 **새 게임 저장소 루트**에 업로드합니다.
2. GitHub의 **Settings → Pages → Deploy from a branch → main → / (root) → Save**를 선택합니다.
3. GitHub Pages 주소로 접속하여 게임을 시작합니다. 빌드 도구, CDN, 서버, API 키가 필요하지 않습니다.
4. 이전 v2 게임을 같은 도메인에 덮어썼다면 강력 새로고침(Ctrl+Shift+R)을 수행하세요. v3 서비스워커는 기존 v2 캐시를 지웁니다.

**주의:** 카페 바라의 실제 업무 포털인 `Cafe_BARA_Site` 저장소에 이 게임을 덮어쓰지 마세요. 별도 저장소를 권장합니다.

## 플레이

- 주문 대기열의 손님 티켓 선택 → 요구 레시피 순서대로 재료 선택 → 만들기 → 제조 완료 → 서빙.
- 주문 성공 시 코인과 팁 획득, 재료는 발주로 보충, 카페 성장은 코인을 사용한 업그레이드로 관리합니다.
- 영업은 한 게임일당 150초이며, 손님을 기다리게 하면 평판 하락/페널티가 생깁니다.
- 누적 서빙 수에 따라 새로운 음료/디저트가 해금됩니다.
- 일차, 보유 코인, 재고, 업그레이드, 누적 서빙 기록은 **브라우저 localStorage**에 저장합니다. v2와 저장 키가 같으므로 같은 출처에 배포할 경우 진행 상태가 유지됩니다.
- `1–9`, `0`, `-`, `=`: 재료 선택 / `Enter`: 제조·서빙 / `Backspace`: 재료 비우기 / `Space`: 일시정지. 모바일 터치 가능.

## 소스 구조

```
index.html                # 카페 UI와 게임의 DOM
style.css                 # 반응형 UI, 투명 배우 합성과 이동 애니메이션
game.js                   # 경영 게임과 스프라이트 프레임 전환 로직
sw.js                     # v3 오프라인 정적 캐시
manifest.webmanifest      # PWA 정보
assets/backgrounds/      # 인물 없이 생성한 카페 배경 4종 WebP
assets/sprites/          # Bara/손님 투명 4×3 WebP 아틀라스
assets/sprites/*_frames/ # 수정 가능한 24개의 투명 WebP 프레임
assets/products/         # 실제 그림 메뉴 12종 WebP
assets/ingredients/      # 재료 12종 WebP
assets/gallery/          # 원본/추가 카피바라 이미지 24컷 WebP
assets/ui/               # 그림 UI·PWA PNG 아이콘
assets/source/           # 원본 및 편집용 고해상도 WebP 재료
 tools/build_sprite_frames.py # 아틀라스 개별 프레임 재추출(Pillow)
 tools/test_browser.py        # 로컬 Chrome/Playwright QA
```

## 검수 및 한계

`QA.md` 참고. 브라우저 실제 렌더링 검증은 로컬 테스트 라우트로 실행했으며, 운영 중인 GitHub Pages 배포·PWA 오프라인 재접속은 실제 도메인에서 추가 확인해야 합니다. 전체 파일이 공개 저장소에 올라가면 모든 에셋도 공개됩니다.
