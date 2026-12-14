# 바람목장 유지보수 안내

기본 화면과 동물은 ES 모듈 기반 Canvas 게임이며, 양 축사·목동 집·닭장 외관과 양 축사·목동 집·닭장·창고 실내는 Three.js로 그립니다. 브라우저는 프로젝트에 포함한 Three.js 파일을 불러오므로 외부 CDN이나 실행 전 빌드는 필요 없습니다.
기존 일러스트풍, 360도 카메라, 모바일 메뉴와 아바타 방향 전환을 유지합니다.

새 기능을 추가하거나 플레이 중 발견한 버그를 수정할 때는 [버그 기록과 재발 검사](REGRESSIONS.md)에서 같은 동작의 기존 사례를 먼저 확인합니다.

## 수정 위치

| 변경할 내용 | 담당 파일 |
| --- | --- |
| 동물 수, 활동 시간, 연못·창고 위치, 건초 수량 | `dist/game/config.js` |
| 양 생성, 이동·졸기·먹기·젖먹기·물 마시기, 어미와 새끼 연결 | `dist/game/flock.js` |
| 쓰다듬기·우유주기·옷 당기기, 카메라 저장·복귀, 건초 운반 | `dist/game/interactions.js` |
| 닭·양치기개 이동과 역할 | `dist/game/companions.js` |
| 울음소리, 거리·좌우 음량 | `dist/game/audio.js` |
| 양의 외형, 감은 눈, 접은 다리, 어미젖 표현 | `dist/render/sheep.js` |
| 닭과 개 외형 | `dist/render/companions.js` |
| 손·젖병·옷자락·들고 있는 건초 연출 | `dist/render/interactions.js` |
| 풀·들꽃·바닥 건초·물결 | `dist/render/details.js` |
| 시점 투영과 지면 클릭 역변환 | `dist/orbit.js` |
| 아바타 네 방향과 해먹 | `dist/visitor.js` |
| 메뉴로 기존 버튼을 이동하고 복귀 | `dist/mobile-ui.js` |
| 입력 이벤트와 서비스 연결, 화면 순서 | `dist/app.js` |

## 지켜야 하는 규칙

- 양의 행동은 `Flock.tick()`이 관리합니다. 다른 파일에서 별도의 AI 타이머를 만들지 않습니다.
- 교감 중에는 `Interactions`가 `Flock.lock()`으로 해당 양을 예약합니다. 모든 종료·취소 경로에서 `unlock()`합니다.
- 어미젖 먹기는 어미의 `nursingWith`로 한 쌍만 예약합니다. 먹이·교감으로 중단할 때 `releasePair()`로 양쪽을 해제합니다.
- 새끼의 `mother`와 1/3 크기 관계는 생성 시 고정합니다. 화면 크기에 따라 새끼 크기 자체를 바꾸지 않습니다.
- 우유는 새끼에게만, 완료 시 한 번만 반영합니다. 잠깐 중단해도 휴식 시간이 적용됩니다.
- 건초는 실제로 창고에 도착한 뒤에 들 수 있습니다. 내려놓으면 들고 있는 상태가 해제되고, 먹는 수량은 0보다 작아질 수 없습니다.
- 카메라 확대는 교감 시작 전 값을 저장합니다. 완료·중단·드래그·핀치·키보드·앉기·해먹 전환 시 복귀합니다.
- 모바일 버튼을 복제하지 않습니다. 같은 DOM 노드를 이동시켜 이벤트와 상태가 한 벌만 존재하게 합니다.
- 폰 기본 화면에는 메뉴와 먹이주기만 표시합니다. 교감/우유/창고 이동 중에만 작은 취소 버튼이 나타납니다.
- 브라우저 프레임마다 새 interval이나 requestAnimationFrame을 만들지 않습니다. 앱의 단일 프레임 루프가 모든 모듈을 갱신합니다.
- 동물·식물·건초·물결은 모두 같은 `project()` 함수를 사용하며, 화면의 가짜 좌표를 저장해 이동시키지 않습니다.

## 검증

프로젝트 루트에서 `npm test`를 실행합니다. 의존성 설치는 필요 없습니다.

검증 범위: 360도 지면 클릭, 확대와 드래그 오작동, 아바타 방향, 고정 먹이 자리,
어미/새끼 연결, 교감 후 카메라 복귀, 우유 제한, 창고 도착/건초 중복 소비,
단일 옷 당기기 예약, 다양한 프레임 시간의 장시간 동물 시뮬레이션.

UI 수정 시에는 390×760과 320×568의 실제 iframe viewport 또는 휴대폰에서
입장·메뉴·해먹·우유 모드·양 클릭·교감 취소를 확인합니다.
배포 전에 QA 전용 HTML이 dist에 남지 않았는지 확인합니다.

## 구현 범위

양 울음은 목장의 녹음 파일 세 가지를 사용하며, 가까운 양의 위치와 거리에 맞춰 재생한다.
물고기나 젖소는 추가하지 않았습니다. 양 50마리와 새끼 12마리, 닭 10마리, 개 2마리입니다.
양 축사·목동 집·닭장 외관과 출입 가능한 실내는 Three.js 입체 모델입니다. 동물과 배경은 기존 일러스트 표현을 유지합니다.
배경음악은 사용자가 제공한 Pastoral Loop.mp3를 사용합니다.

옷 당기기는 교감 확대를 사용하지 않습니다. 양이 옷 끝까지 접근한 뒤 짧은 옷 주름만 그립니다. 입과 옷자락 간격은 `tests/tug.mjs`가 여러 카메라 각도에서 검증합니다. 긴 연결선이나 팔 올리기 동작을 추가하지 마세요.

우유주기는 `render/milk-pose.js`의 고정 길이 팔과 무릎 굽힌 전용 자세를 사용합니다. 서 있는 어깨에서 새끼 입까지 연결선을 그리지 않습니다. 양 옆 0.82 거리의 마른 지점에 도착한 뒤 시작하며 `tests/milk-pose.mjs`가 자세와 거리를 검증합니다.

보행 관절은 `game/gait.js`에서 계산합니다. 무릎은 진행 방향의 수직 평면에서만 굽히고, 정면/뒷모습의 다리 가로 위치는 고정합니다. `tests/gait.mjs`는 뼈 길이, 무릎 굽힘 방향, 발 교대, 디딤발과 발 들기를 검증합니다. 우유 주기의 무릎 굽힌 자세는 별도 모듈이라 영향을 받지 않습니다.

교감 예약과 실제 접촉은 다릅니다. `careContact`는 다가가기를 완료하고 손길/젖병 동작이 시작될 때만 true로 설정합니다. 눈 감기·볼 표현은 이 값에 따르고, 취소와 완료는 unlock에서 해제합니다. `tests/contact-eyes.mjs`가 실제 양 렌더러의 접근/접촉/종료 표현을 검증합니다.

배경음악은 사용자가 제공한 MP3를 반복 재생한다.

배경음악은 dist/assets/sounds/pastoral-loop.mp3이며 한 개의 오디오 요소로 스트리밍한다. 게임 내 배경음악의 기본 음량은 100%이며 양 울음의 기준 게인은 0.84이다.

간소한 UI는 너비 700px 이하 **또는 높이 540px 이하**에서 사용합니다. `game/layout.js`의 COMPACT_UI_QUERY와 style.css의 미디어 쿼리를 함께 유지하세요. 폰 가로 회전은 너비가 커져도 높이가 낮으므로 PC 메뉴로 바뀌지 않습니다. tests/layout.mjs가 양쪽 기준과 대표 가로/세로 크기를 검증합니다.

안내문을 띄울 때 배경음악과 양 울음 재생을 시도한다. 자동재생이 제한된 기기는 안내문에서 첫 터치로 소리를 켜고 계속 안내를 읽을 수 있다. 안내 생략으로 입장할 때도 같은 순서를 사용한다.

해먹: CONFIG.hammock을 일반 player.tx/tz 보행 목표로 사용합니다. 도착 거리 .08 이내에서만 눕고, 일어날 때도 현재 위치를 유지합니다. 다른 이동·돌봄 명령이나 취소 버튼은 cancelHammockWalk로 예약된 눕기를 해제합니다.


## Living meadow (12–16)
- `game/weather.js`: opt-in approximate location (rounded to .02°) or city lookup via Open-Meteo. Restores only chosen region; refreshes every 15 minutes, retries offline after 2 minutes, marks data older than 1 hour unavailable. Generation tokens reject older location responses. Actual region timezone and day/night; no fake live weather. Preview weather is explicit and never persisted.
- `game/bond.js`: per-browser `meadow.bond.v1` stores stable adult IDs, names and care points. Care contact earns points; feeding earns points; no absence penalty. At 6 points, a regular sheep recognizes the visitor and alternates following with grazing. Naming can choose the regular sheep before familiarity. No shared world, account, cross-device sync or cloud persistence is claimed. Save throttled to 2 seconds, on panel close and pagehide; blocked storage falls back to current visit.
- `game/shelter.js`: rain/snow 3-second entry and 20-second clearing debounce. Existing care cancelled on entry; sheep stop normal feeding/play/follow logic, walk via dry routes to barn entrance, become hidden only on arrival. Occupancy count is visible; exit is staggered with continuous movement. `companions.js` assigns dogs outside sheep to herd; one dog herds while the other escorts the boy when the NPC is present.
- `game/navigation.js`: dry-route visibility graph around pond for shelter trips. Future construction/pathfinding should extend this module, not put new movement rules in renderers.
- `game/lamb-play.js`: max two pairs, bounded hops with ground shadow, lock/feed/weather interrupts end both partners cleanly. Flock skips externally coordinated states to prevent double movement.
- `meadow-panel.js`: weather and naming UI in one native modal; mobile reuses actual buttons in existing drawer. `render/weather.js`, `render/shelter.js` own visuals only. Cached dependencies use living-meadow query tag.
- Weather data: Open-Meteo attribution in panel. Public API is used for this noncommercial prototype; before paid or large-scale launch, select a suitable service plan and add regional response caching. No per-user API secrets shipped in static client.
- Tests: `tests/living-meadow.mjs` covers network/time/storage failures and races, independent visitors, all 62 sheep taking shelter then leaving, dog movement, play interruption. Existing movement and audio regression suite remains required.

## 소년 목동
`game/shepherd.js` owns exactly one NPC and only changes its own state. `render/shepherd.js` draws the boy with camera-relative four-way facing and the shared tested gait. He greets at entry, walks dry routes to inspect sheep and barn, and watches the entrance in wet weather. Tapping him opens `shepherd-chat.js`; AI responses are served separately by `server/shepherd-api.js`. Movement and sheep care remain owned by their original controllers.

목동 지팡이/동행견: render/shepherd.js의 왼손 gripX에 짧은 나무 지팡이를 고정합니다. 오른손 인사와 보행에도 손과 지팡이가 분리되지 않도록 합니다. Companions의 escort 한 마리는 player가 아니라 shepherd를 따르며, 이 분기를 날씨 몰이보다 먼저 적용합니다. 목동을 먼저 갱신하고 개가 최신 위치를 따라가게 합니다. 연못을 피하는 경로, 정지/출발 거리 차이로 제자리 떨림을 막고 이동은 기존 속도 제한을 유지합니다.

## Recorded sheep calls
`game/audio.js` replaces the synthetic baa with the three original uploaded `assets/sheep-voice1/2/3.mp3` recordings. Decode each once after entry (music playback does not wait for downloads); per-clip gains [.72, .5, 1] balance measured levels. Existing flock timing selects the animal; audio randomly selects a recording, excludes immediate repeats, attenuates by distance and pans with camera yaw. One active source and a 2.5-second minimum interval prevent overlap. Missing/undecodable calls are omitted; no synthetic fallback. Sources disconnect on end/stop, and calls never resume after pausing. Background MP3 loop and automatic entry playback are unchanged. Hidden audio data attributes expose ready count/last call for browser playback verification.

## Side-on petting
`game/petting.js` chooses a dry left/right standing point from sheep size and the shortest camera rotation that places the pair horizontally side by side. Camera aligns during approach, eyes close only after arrival AND alignment. Pet zoom fits short screens; original camera restores exactly. `render/pet-pose.js` owns the bounded two-joint arm contacting the near fleece edge. The visitor omits its ordinary near arm during petting so there is no duplicate arm; lamb petting uses the existing kneeling body without a bottle. Milk and tug keep their own poses and approach rules.

Pet closeup composition: the chosen sheep and visitor render as one foreground pair among animals, with the same building-surface occlusion as other world sprites. Surrounding sheep, dogs, chickens and the shepherd render at full opacity during petting. Their world positions and behavior continue normally.

## 양치기 개와 닭장

`CONFIG.coop`은 양 축사 오른쪽에 있는 별도 닭장이다. 비·눈·밤 또는 목동의 모으기 명령으로 `WeatherShelter.active`가 되면 `Companions`가 닭을 `dryRoute()`로 닭장 입구까지 걷게 한다. 한 개는 양을, 다른 개는 닭을 우선 몰고, 한 무리가 먼저 들어가면 남은 무리를 돕는다. 닭은 입구에 도착한 뒤에만 `hiddenInCoop`이 되며, 날씨가 개면 순서대로 걸어 나온다. 동행견은 몰이가 끝나면 목동 곁으로 돌아간다.

닭장 외관과 쉬는 닭 수는 `render/shelter.js`의 `drawCoop()`이 그린다. 방문자는 닭장을 누르거나 닭장 둘러보기 버튼으로 문까지 걸어 들어가 내부를 둘러볼 수 있다. 양 축사 실내에는 양만 표시한다. `tests/coop.mjs`가 건물 간격, 개의 몰이, 닭의 연속 이동과 순차 출입을 확인한다.

## 목동과 강아지의 2층 숙소

`CONFIG.lodge`는 축사 뒤편에 간격을 두고 놓인 2층 집이다. 이전 버전 31의 평면 숙소 팝업은 방문자가 실제 방에 들어가 걸을 수 없어서 폐기했다. `game/lodge.js`의 `LodgeVisit`는 축사의 `BarnVisit`처럼 방문자를 문까지 걷게 하고, 실내 좌표로 전환한다. 1층에서 바닥을 눌러 이동하거나 WASD로 걸으며 침대, 식탁, 난로, 세면대, 책장과 두 개의 강아지 자리를 볼 수 있다. 계단을 누르거나 계단 버튼을 누르면 그곳까지 걸어간 뒤 2층으로 올라간다. 2층에서도 발코니를 걷고 같은 계단으로 내려오며, 퇴장하면 원래 목장 문 앞에 나온다.

`render/lodge-room-model.js`는 두 층의 실제 바닥·벽·천장·창문·가구·난간을 Three.js 메시로 만든다. 예전 `render/lodge.js`의 축소 모형 같은 실내 화면은 게임에서 사용하지 않는다. 2층 뒤편에는 `lookoutView`를 실제 숙소 위치에 고정해 기존 목장의 지형·축사·닭장·동물을 실시간으로 렌더링한다. 방문자가 카메라를 돌리면 전망 방향도 함께 변한다. 목동과 개가 쉬는 중이면 1층에서 그 캐릭터를 볼 수 있다. 모바일 메뉴도 동일한 숙소 진입 버튼을 사용한다.

비·눈·밤 또는 모으기 명령으로 모든 양이 축사에 들어가면 목동은 `dryRoute()`를 따라 숙소로 이동한다. 개들은 양과 닭의 몰이를 끝낸 다음 숙소로 걸어가 쉰다. 이때에만 목장 화면에서 숨기고 실내에 표시한다. 피신이 끝나면 모두 문 앞에서 다시 밖으로 나온다. `tests/lodge.mjs`는 건물 간격, 목동·개 이동, 방문자의 1층 진입·보행·계단·2층 보행·퇴장과 전망 시점의 숙소 위치를 검사한다.

## 목동과 대면 대화

목동 클릭과 대화 버튼은 `ShepherdBoy.requestTalk()`로 접근을 시작한다. 플레이어는 기존 이동 속도로 `dryRoute()`를 따라 걸으며 목동은 기다린다. `updateTalk()`가 약 1.8 거리 도착과 상호 방향을 정한 뒤에만 대화창을 연다. 숙소 대화는 1층의 실제 표시 위치를 사용한다. 다른 공간에 있으면 축사 출구·숙소·계단을 먼저 지나가며, 이동 취소 시 예약도 해제한다. 대화창 열기와 전송은 `canTalk()`로 거리를 검사하고, 대화 종료 후 목동은 순찰·날씨 피신 동작으로 돌아간다. 이동 입력과 다른 행동은 `cancelShepherdTalk()`로 대화를 끝낸다. `tests/shepherd.mjs`와 `tests/shepherd-chat.mjs`가 접근·대면·공간 분리·취소·대화창 조건을 검사한다.
## 손그림 새끼양

`asset/Ship-baby.psd`의 body, Lag, head 레이어를 `scripts/export-lamb-layers.py`로 내보낸다. 원본 PSD는 수정하지 않는다. 내보내기 도구에는 psd-tools, Pillow, numpy가 필요하며 게임 실행에는 Python이 필요 없다. `dist/assets/sheep/lamb/`에는 투명 몸통·머리·네 다리와 공통 좌표 정보만 저장한다. 그림 여백은 잘라 저장하고 렌더러에서 원래 위치에 조립한다. `render/lamb.js`는 이미지를 공유하며 다리 교대, 머리 움직임과 교감 중 눈 감기를 그린다. 모든 isLamb 개체가 이 그림을 사용하고, 어미/새끼의 크기 1/3 관계와 기존 행동은 Flock이 관리한다. 현재 화면 구성은 성체 45마리와 CONFIG.lambs의 새끼 12마리로 총 57마리다. `tests/lamb-sprite.mjs`가 자산 크기·정렬, 레이어 연결과 돌봄 동작을 검사한다.
## 확장한 연못

목장의 이동 경계를 가로·세로 각각 2배로 확대했다. 사람은 CONFIG.playerBounds의 220×400, 양의 기본 배회는 CONFIG.bounds의 300×450 좌표 범위를 사용한다. 실제 미터 단위로 지정한 값은 아니다. 울타리와 산책로는 새 경계를 따라 표시하며 동물·나무·풀의 전체 수를 늘리지 않고 일부 외곽 식생을 재배치했다.

호수는 중심 (-25,-9), 윤곽 기준 반경 (19×√2)×(11×√2)의 비대칭 곡선이다. 직전 호수와 모양을 유지하며 수면 면적을 정확히 2배로 늘렸다. CONFIG의 pondEdge, pondPoint, pondLevel을 수면 렌더링·충돌·우회 경로·식생 배제·물 마시는 자리에서 함께 쓴다. 내보인 물가와 실제 물 판정이 일치해야 한다. game/navigation.js는 호수 둘레 선분으로 경로 교차를 검사한다. 수면 다각형은 카메라의 가까운 면에서 잘라 가까이 가도 사라지지 않도록 한다.

연잎·연꽃·수초와 돌은 가장자리 무리로 배치한다. CONFIG.pond.openWater는 나중에 오리나 기러기가 머물 넓은 가운데 수면이며, 현재 물새 개체는 추가하지 않았다. tests/pond.mjs는 확장 경계·곡선 물가·우회 동선·수면 여유와 네 방향 렌더링을 확인한다. 설정 변경 시 의존 모듈 URL 버전도 갱신해 옛 물가 판정이 섞이지 않게 한다.

## 산자락 물길과 아치형 나무다리

`game/waterways.js`가 산자락 (-80,250)부터 호수 북쪽으로 들어오는 하천과 동쪽에서 남쪽 외곽으로 나가는 하천의 공통 곡선·폭을 관리한다. `render/waterways.js`는 먼 산, 둑, 수면과 흐르는 잔물결을 그린다. 호수와 하천 사이에는 수면 연결 패치를 그려 물가 테두리가 물길을 가로막아 보이지 않게 한다. `keepDry`, 식생 생성과 `navigation.js`도 같은 하천 좌표를 사용한다. 물가 나무는 기존 105그루 중 일부를 재배치했으며 동물 수는 늘리지 않았다.

`BRIDGE`는 유출 하천 (7,-24)에 놓인 길이 10.4, 폭 2.7, 중앙 높이 .95의 나무다리다. `render/bridge.js`가 판자·아치·양쪽 난간을 그린다. 방문자와 동물의 기본 발 위치에는 `bridgeHeight`를 사용하고, 다리 판자 클릭은 원근을 보정해 실제 판자 위의 좌표로 바꾼다. 실내 시점에는 이 높이를 적용하지 않는다. 긴 옆 난간을 가로질러 올라타는 경로는 거부하고 양쪽 끝으로만 진입한다.

풀밭 클릭과 해먹 이동은 `walkToOutdoor`의 `dryRoute`를 따라가며 다른 행동과 직접 이동 입력이 경로를 취소한다. `navigation.js`는 정적인 물가 우회 그래프를 한 번 만들고, 각 보행자의 시작·끝만 연결해 사용한다. 경로가 없으면 물을 가로지르는 직선을 반환하지 않는다. `tests/waterways.mjs`와 `tests/camera.cjs`가 실제 앱의 다리 보행 속도·높이·물 진입 방지·목적지 도착·취소, 물길 연결, 식생, 판자 클릭과 사방 렌더링을 확인한다.

2026-11-18: 로컬 구현과 전체 자동 검사 통과. 브라우저 확인은 Windows 화면 도구가 현재 주소를 확신할 수 없어 중단되어 실제 플레이 화면의 최종 육안 검토는 미완료다. GitHub/Pages에는 아직 게시하지 않았다. 기존 음악과 양 울음은 유지했다.


## Three.js 건물과 네 건물 출입 (2026-11-18)

`render/building-models.js`가 목동 집과 닭장의 실제 Three.js 메시를 생성한다. 집은 2층 발코니·굴뚝·창틀·덧문·화분, 닭장은 열린 문·판벽·환기구·뒤쪽 둥지 상자를 갖는다. 정적인 부품을 재질별로 합쳐 외관당 11~12개의 메시로 그린다. Three.js 0.180.0과 MIT 라이선스는 `dist/vendor/three/`에 포함한다. 버전 갱신 시 `npm ci` 후 `npm run vendor:three`로 다시 복사한다.

`render/buildings-three.js`는 WebGL 문맥 하나를 공유하고 기존 카메라의 위치·회전·초점·화면 중심을 그대로 Three.js 카메라에 옮긴다. 각 건물을 투명 캔버스에 그려 기존 깊이 정렬 순서에 합성하므로 가까운 동물을 건물이 무조건 덮지 않는다. 화면에 보이는 영역만 그리고, 정지한 시점의 그림을 재사용한다. 해상도 비율은 최대 1.5, 렌더링 면적은 약 180만 픽셀로 제한한다. WebGL을 사용할 수 없으면 동일한 Three.js 메시를 Canvas로 투영해 표시한다. 별도 프레임 루프는 만들지 않는다.

현재 출입 가능한 건물은 양 축사, 목동 집(1·2층), 닭장, 창고다. 닭장과 창고는 `game/farm-room.js`의 `FarmRoomVisit`가 맡는다. 건물 클릭과 둘러보기 버튼은 `dryRoute`로 문까지 걷게 하고, 도착한 뒤에만 실내 좌표로 전환한다. 실내는 `BarnInteriorView`를 사용하는 눈높이 시점이며 벽·천장이 닫혀 있다. 닭장에는 둥지·횃대·먹이통과 실제로 안에서 쉬는 닭을, 창고에는 건초·상자·도구 선반을 표시한다. 바닥 클릭·방향키로 걸을 수 있고, 나가기 버튼은 문까지 걷게 한 후 같은 건물 밖으로 돌려보낸다. 진행 중인 출입은 다른 이동·돌봄으로 취소된다. 창고 출입 위치는 원래 화면의 문 (24,48)에 맞췄으며 건초 가져오기도 같은 위치를 사용한다.

PC는 건물 자체나 각 둘러보기 버튼을 누르고, 휴대폰은 메뉴의 양 축사·목동 숙소·닭장·창고 버튼을 사용한다. 기존 모바일 버튼 이동 방식을 그대로 확장하며 버튼을 복제하지 않는다. 실내에서는 다른 건물이나 야외 돌봄을 시작할 수 없고, 목동 대화는 먼저 밖으로 나와 접근하게 한다. 목동 집의 기존 1·2층 이동과 숙소 내 대화는 유지한다.

`npm test`에는 `tests/buildings-three.mjs`의 메시·카메라 일치·사방 클릭 영역·WebGL 대체 표시·그림 재사용·해상도 제한·실내 벽·연속 출입 검사가 포함된다. 실제 브라우저 검사는 로컬 미리보기를 실행한 뒤 `npm run test:buildings:browser`로 수행한다. Playwright Core는 검사 전용 의존성이며 별도 검사 브라우저만 연다. 설치된 Chrome을 찾지 못하면 `BROWSER_EXECUTABLE`로 실행 파일을 지정한다. PC 1440×900, 휴대폰 390×844에서 Three.js GPU 표시, 건물 클릭/메뉴, 닭장·창고 입장·실내 보행·퇴장과 기존 축사·숙소 출입을 검증한다. 검사 화면은 게시 대상이 아닌 `.sites-runtime/buildings-qa/`에 저장한다. 게임 파일에는 검사 전용 상태 접근 코드를 넣지 않는다.

이번 변경은 로컬에 적용했으며 GitHub/Pages에는 아직 게시하지 않았다.


## 목동 집 눈높이 체험 (2026-11-18)

목동 집 내부의 위에서 내려다보는 시점을 폐기했다. `game/lodge-camera.js`의 `LodgeInteriorView`는 방문자의 현재 발 위치에 카메라를 두고 눈높이를 1.65로 고정한다. 확대해도 시야각만 바뀌며 카메라가 집 밖으로 물러나지 않는다. 드래그는 제자리에서 고개를 돌리고 위아래를 보는 동작이다. 실내에서는 자기 아바타를 그리지 않는다. 바닥 클릭은 눈높이 카메라와 같은 역투영을 쓰고, 방향키를 놓으면 바로 멈춘다.

`render/lodge-room-model.js`가 따뜻한 벽과 닫힌 천장, 들보, 침대·매트리스·베개·담요, 식탁·찻잔·책, 세면대, 책장, 난로·연통, 강아지 침구, 조명, 계단을 그린다. 2층에는 독서 벤치·작은 탁자·목장 일지·수납장과 발코니 망원경이 있다. 벽을 칸으로 나눠 실제 창문 구멍을 만들고 창틀·커튼을 별도로 배치한다. 창문 뒤로는 기존 목장 장면을 같은 눈 위치·방향·시야각으로 그리므로 실제 풍경이 보인다. 2층 창밖 시점은 4.2 높이를 더하며, 발코니 문을 지나 난간 앞까지 걸어갈 수 있다.

`game/lodge-layout.js`가 가구 자리와 보행 여유, 계단 구멍, 발코니 난간과 중앙 출입구를 관리한다. 클릭 이동은 가구를 피하는 경로를 쓰고, 직접 이동은 가구와 벽을 통과하지 않고 옆으로 미끄러질 수 있다. 계단 버튼은 기존처럼 계단 앞까지 걸어간 후 층을 바꾼다. 난간을 넘어 땅으로 내려가지는 않는다. 실내 목동 대화는 이전 이동 경로를 끝내고 가까이 접근한 뒤 눈길을 목동에게 맞춘다. 외관·양 축사·닭장·창고와 기존 돌봄은 보존했다.

`tests/lodge-immersive.mjs`는 실제 메시로 천장·벽·바닥을 쏘아 확인하고 열린 창문, 침대 충돌, 계단·발코니 경로, 눈높이와 바닥 역투영, 2층 높이를 검사한다. `tests/buildings-browser.cjs`는 PC 1440×900과 휴대폰 390×844에서 집 내부 입장·실제 드래그·보행·키 해제 정지·천장 보기·발코니·퇴장과 실내 대화를 확인하며 `.sites-runtime/buildings-qa/*-lodge-*.png`에 실제 화면을 저장한다. 현재 변경은 로컬에 반영했으며 온라인에는 아직 게시하지 않았다.


## 건물 뒤 동물의 가림 (2026-11-18)

기존에는 건물 입구의 한 점과 동물 발 위치로 전체 그림의 앞뒤를 정했다. 긴 벽의 옆·뒤쪽에서 보면 이 순서가 틀릴 수 있어 건물 뒤의 양이 벽 위에 보였다. `render/occlusion.js`의 `BuildingOcclusion`이 실제 벽·지붕 면을 카메라에 투영하고 픽셀별 가장 가까운 표면 거리를 저장한다. 역거리로 보간해 원근이 맞으며, 동물 그림은 해당 거리보다 뒤에 있는 픽셀만 잘라낸다. 양 전체의 투명도를 바꾸거나 사각형 범위 전체를 숨기지 않는다. 모서리 밖으로 나온 부분과 열린 출입문으로 실제 보이는 부분은 남는다.

`render/buildings-three.js`는 양 축사·목동 집·닭장의 실제 메시 면을 제공한다. 외관 카메라가 벽 안쪽에 잠시 놓이더라도 불투명 벽이 사라지지 않게 Three.js 외관 재질은 양면으로 그린다. `app.js`의 `paintWorldLayers`는 단단한 건물을 먼저 그리고, 양·방문자·목동·개·닭과 다른 세계 그림에 같은 가림을 적용한다. 교감 중 마지막에 그리는 양·방문자와 손도 벽의 가림을 우회하지 않는다. 벽에 완전히 가려진 위치의 동물 클릭과 교감 표시는 막는다.

건물 레이어의 building 값은 barn/coop/lodge/shed 식별자다. 해당 장면에 실제로 그리는 건물만 거리 계산에 넣는다. 특히 집 창밖 풍경에서는 자기 집 외관을 다시 그리지 않으므로 자기 집 외관으로 창밖 양·나무를 가리지 않는다. 실제 창문 구멍의 풍경은 기존 실내 메시와 합성한다.

거리 지도는 카메라·화면 크기·건물 메시가 바뀔 때만 다시 만든다. 고정 시점에서 동물이 움직여도 건물 면 전체를 매번 계산하지 않는다. 최대 약 150만 셀의 Float32 버퍼를 쓰며, 동물 그림과 겹치는 구역만 검사한다. 검사 결과는 겹치지 않는 가림 영역으로 합쳐 Canvas clip에 적용하므로 겹친 벽 면 때문에 구멍이 생기지 않는다.

`tests/occlusion.mjs`가 앞·뒤·부분 가림, 겹친 면의 합집합, 기울어진 벽의 원근, 실제 개구부, 가까운 면 잘라내기, 캐시와 메모리 한도를 검사한다. `npm run test:occlusion:browser`는 별도 브라우저에서 PC 1280×800·휴대폰 390×844의 실제 화면 PNG를 비교해 네 건물의 사방, 건물 앞·벽 뒤·모서리 양과 열린 축사 문을 확인한다. 교감처럼 마지막에 그리는 양도 동일하게 확인한다. 이 선택 검사는 Playwright Core와 Python Pillow를 사용하고 `.sites-runtime/occlusion-qa/`에 화면을 저장한다. 게임에는 검사 전용 접근 코드를 넣지 않는다. 기존 건물·실내·돌봄 브라우저 검사와 전체 자동 검사도 유지한다. 이번 변경은 로컬에 반영했다.


## 건물 사이 가림과 실제 벽 충돌 (2026-11-18)

`game/building-collision.js`는 축사·닭장·목동 집·창고의 지면 점유 범위를 관리한다. 성체·새끼 양은 실제 size에 따른 몸 반경을, 개·닭·사람은 각자의 여유 폭을 사용한다. `keepDry`가 물과 건물 양쪽을 피하게 하고, `navigation.js`는 같은 벽 모서리를 우회하는 경로를 보행자 반경별로 캐시한다. `Flock.move`와 반려동물 이동도 이 경로를 사용하므로 양의 발만 벽 밖에 남거나 양털이 벽에 들어가는 접근을 막는다. 초기 개체도 렌더링 전에 건물 밖에 배치한다.

평소 배회에는 건물 전체를 장애물로 취급한다. 비·밤의 축사/닭장 이동, 목동·개의 귀가, 방문자의 건물 입장은 해당 건물 정면 문까지만 허용한다. 출입 허가가 있어도 옆벽·뒷벽은 열리지 않는다. 문에 도착한 뒤 기존 실내 좌표로 전환하며, 퇴장 시에는 같은 문에서 걸어 나온다. 돌봄·건초 접근도 같은 우회 경로를 쓰고, 별도로 움직이는 옷자락 장난은 벽에 막힌 접촉을 취소한다. 기존 쓰다듬기 팔 동작·소리·다리·실내 시점은 보존한다.

`BuildingOcclusion`의 기존 역거리 지도에 가장 가까운 건물 ID도 저장한다. 건물을 그릴 때 다른 건물이 차지한 픽셀을 잘라 실제 표면 거리대로 합성한다. 긴 벽을 입구 한 점으로 정렬하는 순서가 틀려도 앞 건물이 뒤 건물에 덮이지 않는다. 메시 밖으로 나가는 뒤 건물의 그림자도 앞 지붕·벽에 덧그려지지 않게 한다. 동물의 불투명도는 유지하고 실제 열린 문·모서리의 부분 가림도 보존한다. 고정 카메라에서는 가림 영역을 재사용한다.

`tests/building-collision.mjs`는 네 건물, 성체·새끼 몸 크기, 안전한 초기 배치, 문 접근, 옆·뒷벽, 정상 속도 우회와 실제 Flock 이동을 확인한다. 기존 밤·비 입퇴장 검사도 유지한다. `tests/occlusion.mjs`는 서로 기울어진 두 벽의 앞뒤가 화면 위치에 따라 바뀌는 경우와 뒤 건물 그림자를 검사한다. 로컬 미리보기에서 `npm run test:walls:browser`는 PC·휴대폰 크기에서 실제 건물을 역순으로 그린 PNG를 비교하고, 실제 양이 닭장을 돌아가는 연속 위치·속도·도착을 검증한다. 화면은 `.sites-runtime/wall-qa/`에 저장하며 게임 코드에 검사 훅은 포함하지 않는다. 변경은 로컬 적용이다.

검증 결과: 전체 `npm test` 통과, PC 1440×900·휴대폰 390×844의 기존 건물 출입 브라우저 검사 통과, PC 1280×800·휴대폰 390×844의 건물 역순 합성 PNG 비교와 양의 닭장 우회 브라우저 검사 통과. 가장 큰 양이 축사·닭장 사이의 좁은 통로에 들어갈 수 없는 경우도 두 건물 밖의 유효한 위치로 처리하며 반복 밀어내기로 벽 안에 남지 않는다. 로컬 미리보기의 최신 index와 연결된 53개 JS 모듈 응답을 확인했다. 최종 캐시 버전은 solid-buildings-2다.


## 양·건물·빈 공간의 클릭 구분 (2026-11-18)

`tapWorld`가 건물 전체를 감싸는 사각형을 양보다 먼저 검사하던 부분을 수정했다. 야외에서는 화면에 보이고 벽에 가려지지 않은 양·목동을 먼저 선택한다. 양 선택은 기존 쓰다듬기·우유 접근으로 이어지고, 건물 뒤 양은 기존 픽셀 거리 판정으로 선택을 막는다. 실내 클릭·입장 버튼·모바일 메뉴 동작은 유지한다.

동물 선택이 없는 경우 `BuildingOcclusion.buildingAt(x,y)`가 합성에 쓰는 가장 가까운 건물 ID를 그대로 조회한다. 실제 벽·지붕·문짝·바닥이 있는 픽셀만 해당 건물 입장을 시작한다. 건물 사각형 안에 있더라도 빈 하늘·풀밭·출입문 너머의 빈 공간은 건물로 선택되지 않는다. 열린 구멍 뒤 다른 건물이 실제로 보이면 그 건물이 선택된다. 별도의 Raycaster나 매 프레임 이미지 읽기는 추가하지 않고 기존 거리·ID 버퍼를 재사용한다.

`tests/camera.cjs`는 실제 pointerdown/up 처리에 벽 앞 양·벽 뒤 양·기존 사각형 안의 풀밭을 넣어 교감·입장·걷기 우선순위를 확인한다. `tests/occlusion.mjs`는 표면·개구부·하늘·풀밭과 큰 화면의 CSS 좌표를 검사한다. `npm run test:picking:browser`는 실제 Blender 축사가 로딩된 PC 1280×800·휴대폰 390×844(2배 픽셀 비율)에서 340% 확대 마우스/터치 선택, 실제 쓰다듬기 시작, 건물에서 바깥을 바라보는 빈 풀밭 이동, 벽 뒤 양의 선택 차단과 네 건물의 보이는 표면 입장을 검사한다. 확인 화면은 `.sites-runtime/picking-qa/`에 저장하고 테스트 상태 접근은 브라우저의 검사 전용 소스에만 넣는다. 게임 코드에 검사 훅은 포함하지 않는다. 로컬 수정이며 공개 배포는 하지 않았다.

검증 결과: 전체 `npm test`, PC·휴대폰의 `npm run test:picking:browser` 모두 통과. 340% 상태의 앞 양 선택→쓰다듬기, 빈 풀밭 보행, 바깥을 바라본 시점의 오입장 방지, 벽 뒤 양 차단, 네 건물의 표면 클릭 입장을 확인했다. 로컬 최신 index와 연결된 53개 JS 모듈의 정상 응답도 확인했다. 캐시 버전은 visible-picking-1이다.

## 양 축사 Three.js 전환 (2026-11-19)

`render/building-models.js`의 `createBarnModel()`이 양 축사 외관을 목동 집·닭장과 같은 재질, 조명, 지붕 눈 표현을 쓰는 Three.js 메시로 만든다. 앞문은 기존 출입 좌표를 중심으로 폭 6.2를 열어 두고, 양쪽 벽은 `game/building-collision.js`의 축사 영역(좌우 9.65, 앞 0, 뒤 18)에 맞춘다. `createBarnRoomModel()`은 닫힌 바닥·벽·천장과 양 울타리·창문·보를 실내 눈높이 시점에 그린다. 기존 Blender 메시 파일과 렌더러는 남아 있지만 현재 게임에서 사용하지 않는다.

`render/buildings-three.js`가 축사·집·닭장 외관과 축사 실내를 한 WebGL 문맥에서 그린다. WebGL을 사용할 수 없으면 같은 메시를 Canvas에 투영한다. 외관의 실제 메시 면을 화면 가림과 클릭 판정에도 사용한다. 겹친 건물의 표지판은 건물 메시를 모두 그린 후 고정된 순서로 그려 모바일에서도 그리기 순서에 따라 달라지지 않는다. 기존 문 출입, 양의 축사 이동, 몸 크기별 벽 충돌과 실내 이동 범위는 유지한다. 캐시 버전은 `barn-three-2`이다.


## 이용자가 고르는 목장 시간 (2026-11-19)

`game/meadow-time.js`의 MeadowTime이 실제 접속 시각과 독립된 개인 시간을 관리한다. 새 방문자는 낮 12:00으로 시작하고, 메뉴의 시간·날씨에서 아침 07:00·낮 12:00·노을 18:00·밤 22:00을 고르거나 00:00~23:59의 원하는 시각을 직접 적용한다. 선택한 시각에 머물며 자동으로 밤으로 넘어가지 않는다. `meadow.time.v1`의 분 단위 값을 각 이용자의 브라우저에 저장하고, 저장 제한·잘못된 데이터가 있어도 기본 낮으로 플레이할 수 있다.

실제 지역 날씨와 시간 선택을 분리했다. 날씨의 종류·강수·연결 상태는 기존대로 유지하고, 시간·밤·노을만 개인 선택으로 덮어쓴다. 지역 변경·해제나 감상용 날씨 변경도 선택한 시각을 지우지 않는다. 날씨 API의 일출·일몰이나 기기의 밤 시간이 개인 목장 시간을 바꾸지 않는다. 임시 testDay 고정과 '(테스트)' 표시는 제거했다.

선택한 밤에는 기존 개의 몰이·축사와 닭장 입장·목동과 개의 귀가가 동작한다. 이용자가 낮으로 바꾸면 맑은 날의 자동 귀가는 20초 대기 없이 해제되어 동물들이 원래의 문과 실내 동선을 따라 차례로 나온다. 비·눈이나 이용자의 직접 동물 모으기는 우선한다. 동물을 순간 이동시키거나 축사의 벽 충돌을 우회하지 않는다.

시간 선택은 기존 목장 설정 패널의 첫 섹션이며 PC는 시간·날씨 버튼, 휴대폰은 메뉴 → 시간·날씨로 접근한다. 선택된 버튼의 aria-pressed와 배경 대비, 직접 시각 입력과 적용 버튼, 저장 안내를 제공한다. UI의 날씨 안내와 조작 도움말도 개인 시간 선택에 맞췄다.

검증: `tests/meadow-time.mjs`의 새벽 방문·분 단위 선택·시간대 경계·저장 복원·독립된 이용자·손상/제한 저장·날씨 분리, `tests/camera.cjs`의 실제 앱 밤→낮·강수·직접 모으기 우선순위와 전체 `npm test` 통과. PC와 390×844 휴대폰 크기의 실제 브라우저에서 밤/노을 표시, 문을 통한 귀가·외출, 09:35 직접 입력, 새로고침 후 시간 유지, 메뉴 접근과 선택 표시를 확인했다. 확인 화면은 별도 작업 공간에 저장했고 게임에는 검사 훅을 넣지 않았다. 공개 반영은 GitHub Pages 배포 기록을 따른다. 캐시 버전은 chosen-time-2다.

## P09 풍차 전망대와 완공 안내 (2026-11-19)

기준 커밋은 main의 45fbaa2다. X -57.3, Z -41에서 Three.js 풍차를 실제 시간으로 열흘 동안 짓는다. 한국 시간 2026년 11월 29일 오후 7시 33분 49초에 날개가 돌기 시작하며 전망 발코니가 열린다. 축사 높이의 세 배인 지붕과 높이 15.8의 발코니를 사용한다.

게임의 풍차 전망대 버튼이나 현장을 누르면 현재 공정, 완공 예정일과 남은 기간이 보인다. 하루 미만이면 시간과 분을 표시한다. 공정과 카운트다운은 같은 완공 시각을 사용한다. 검사 명령은 `npm test`와 `node tests/windmill-browser.cjs`이며 브라우저 검사는 PREVIEW_URL로 지정한 미리보기에서 실행한다.

## 공개 게임의 AI 목동 (2026-11-19)

원격 main의 c45e78b를 기준으로 GitHub Pages의 대화창을 기존 공개 목동 서버에 연결했다. 로컬과 Sites에서는 같은 출처의 API를 사용한다. Sites 서버는 GitHub Pages 출처의 상태 조회, 대화 전송과 브라우저 사전 요청을 지원한다. 기존 서버 비밀 설정과 요청 횟수 제한을 사용한다. 변경 파일은 dist/shepherd-chat.js, 앱과 페이지의 모듈 버전, server/shepherd-api.js, tests/shepherd-chat.mjs 및 README.md다.

전체 npm test를 통과했다. 배포된 Sites 서버에서 GitHub 출처로 상태 조회 200, AI 활성 표시, 사전 요청 204를 확인했다.

## 연못가 풀숲과 계절 둥지 (2026-11-19)

GitHub main의 풍차 커밋 c45e78b를 기준으로 연못가 세 곳에 풀숲을 넓히고 새 둥지를 배치했다. dist/render/pond.js에서 풀과 둥지를 그리고, dist/pasture.js에서 달을 전달해 3월부터 6월까지 알 세 개가 보이도록 했다. 전체 npm test 통과. PC 1280×800과 휴대폰 390×844에서 목장 입장 후 연못 장면 렌더링을 확인했다. 공개 반영은 해당 커밋의 GitHub Pages 배포 기록을 따른다.

공개 게임에서 `?start=lakeshore`로 입장하면 새 둥지가 있는 연못가에서 시작한다. 기존 방문자도 새 풀숲을 볼 수 있게 관련 게임 파일의 캐시 버전을 갱신했다.

## 연못과 개울 합류부 물색 (2026-11-19)

main 43c32b9에서 연못 위로 튀어나오던 사각형 물 조각을 제거했다. 양쪽 둑과 얕은 물부터 그린 뒤 개울과 연못의 깊은 물을 이어 그리고 낮·노을·밤에 두 물길이 같은 물색을 사용한다. 관련 파일은 render/pond.js, render/waterways.js, pasture.js, 앱·페이지 모듈 버전과 waterways 검사다.

전체 npm test 통과. Chrome 940×755 및 390×844에서 두 물길과 연못이 이어지고 사각형 조각이 사라진 것을 확인했다.

## 2026-11-19 — 목장을 가로지르는 연두색 띠 제거

main 7325ead 기준. `dist/pasture.js`에서 지형을 무시하고 목장 끝까지 이어지던 장식용 사각형을 삭제하고 앱과 입장 페이지의 캐시 버전을 갱신했다. 전체 npm test 통과. 연못가 시점에서 PC·휴대폰 크기 각각 72개 회전 각도를 비교해 수정 전 21개 각도에서 그려지던 띠가 수정 후 0개임을 확인했다.

## 하루의 입장 안내와 질문 수첩 (2026-11-19)

원격 main 7325ead 기준. 기존 시작 화면을 반투명 안내 하나로 통합했다. 브라우저별 안내 설정은 도움말에서 변경한다. 방문자 화면은 GitHub Pages, 목동 대화와 운영자 수첩은 기존 Sites 서버를 사용한다. 운영자는 Sites의 /notebook.html 에서 본인 계정으로 로그인해 질문에 답하거나 목장 일지를 예정·관찰로 구분해 작성한다. HARU_OPERATOR_EMAIL은 서버에서만 설정한다. 질문 ID별 중복 제출을 방지하고 수첩에는 요지와 횟수를 남긴다. 풍차 공정, 계절 둥지, 개인 시간과 양은 질문 시점에 계산한다.

로컬 전체 npm test와 Chrome 320·390·1280px에서 안내 선택 저장·다시 켜기를 확인했다. 독립 브라우저 두 개와 운영자 화면을 사용해 미확인 질문 저장, 답 등록, 바꿔 묻기에 대한 실제 AI 매칭을 확인했다. 브라우저 시험은 별도 미리보기 DB를 사용하며 공개 수첩에 예시 질문을 추가하지 않는다.

## 2026-11-19 — 풍차 옆 P10으로 해먹 이동

main 74fb5e1 기준. 해먹의 중심과 휴식 목적지를 공통 설정 `dist/game/config.js`의 X -46.7, Z -46.9로 옮겼다. `dist/app.js`, `dist/index.html`에서 새 설정을 불러오도록 버전을 갱신하고 `tests/camera.cjs`에서 길어진 보행 시간을 반영했다. 전체 npm test 통과. Chrome 940×755 및 390×844에서 풍차 앞에서 휴식 버튼을 눌러 새 좌표까지 걸어가 눕고 다시 일어나는 동작을 확인했다.

## 2026-11-19 — 목동 하루의 대화 말투

3585939 기준. 첫 만남과 잡담, 날씨와 동물 안내, 풍차와 계절 둥지, 모르는 질문과 오프라인 응답에 하루의 편안한 해요체를 적용했다. 잡담에서는 직전 답변을 참고해 같은 인사를 반복하지 않는다. 수첩에 운영자가 가르친 답과 공사 일정·실제 마릿수는 기존 자료에서 읽는다.

## 2026-11-20 — 여러 창의 공통 지침 동기화

`main` 기준 `dc65202`. 루트 `AGENTS.md`에 버그 기록 사전 검토와 지침 변경 담당자의 GitHub 반영·재확인 절차를 추가했다. 동시에 수정된 지침은 최신 원격 내용과 합치고 커밋을 확인한다. 대상은 공통 지침과 이 기록이다.

## 2026-11-20 — 닫힌 문을 열고 입장

요청은 방문자가 닫힌 문을 통과해 보이던 문제다. 기준은 main f4f0832다. 숙소 외관의 막힌 벽에 입구 깊이를 만들고 문짝·손잡이·빗장을 같은 경첩으로 회전시켰다. 창고는 벽을 따라 문짝을 민다. 출입 시 이동은 열린 문턱을 통과하고, 방문자가 나와 입구에서 멀어진 뒤 문이 닫힌다. 축사와 닭장은 평소부터 열린 출입구를 쓴다. 풍차는 별도의 전망 화면이다.

앱과 외관 모델·렌더러, 출입·모델 검사, 재발 기록을 갱신했다. 실제 브라우저의 1000×700, 390×760에서 두 문의 닫힘·중간·열림 영상 프레임 차이를 확인했다. 800×500에서는 WebGL을 끄고 같은 검사를 통과했다. 출입 검사는 방문자가 문 앞에서 기다리고 열린 뒤 입장하는 순서, 퇴장 후 거리별 닫힘을 검증한다.

## 2026-11-20 — 목동 숙소 계단 앞 난로 이전

기준은 main 235f5e8이다. 1층 계단 정면의 난로를 입구에서 오른쪽 벽 쪽으로 옮기고 불창을 방 안으로 돌렸다. lodge-layout과 lodge-room-model이 하나의 난로 위치와 받침대 크기를 사용하도록 바꾸고 앱에서 새 모듈을 불러오도록 했다. 계단 앞 직선 보행, 받침대의 실제 크기와 충돌 범위 일치, 왕복 중 카메라와 캐릭터 사이의 난로 간섭을 lodge-immersive 검사에 추가했다. Chromium 1280×720과 390×760에서 왕복하며 진입·중간 단·도착 장면이 그려지는 것을 확인했다.

## 2026-11-21 — 방문자 아바타 ‘내 모습’
- 기준은 GitHub `main`의 `54dc221`이다. 기본 밀짚모자 차림으로 입장하고 PC 상단 또는 휴대폰 메뉴에서 네 차림과 머리색·옷 색을 고른다. 적용한 차림은 같은 브라우저에 저장한다.
- 외형 데이터는 `dist/game/visitor-appearance.js`, 화면은 `dist/avatar-panel.js`, 공통 그림은 `dist/render/visitor-look.js`에서 관리한다. 실내외 방문자·무릎 꿇기·양과의 교감·해먹에서 같은 선택을 쓴다.
- 게임 회귀 검사와 네 방향 렌더링을 확인했다. 브라우저에서 차림과 색을 바꾼 후 다시 입장해 선택이 유지되는 것을 확인했다. 390×760 화면에서는 메뉴를 통해 열고, 미리 본 변경을 취소하면 기존 차림이 유지되는 것도 확인했다.

## 2026-11-21 — 입장 안내에서 목장 소리 시작
- 기준은 main의 fc877fa다. dist/app.js의 안내 표시와 소리 시작을 연결하고 dist/game/audio.js에서 대기 중인 자동재생을 첫 조작으로 다시 시작하도록 했다. dist/index.html과 스타일에 안내를 닫지 않는 소리 버튼을 추가했다.
- tests/audio.mjs에서 지연된 자동재생과 터치 재시도의 경합을 검사한다. 390×760 브라우저에서 안내가 열린 채 MP3 재생 시간이 증가하고 양 울음이 재생됐으며, 산책을 시작한 뒤에도 음악이 이어졌다.

## 2026-11-21 — 입장 안내에서 목장 소리 시작
- 기준은 main의 fc877fa다. dist/app.js의 안내 표시와 소리 시작을 연결하고 dist/game/audio.js에서 대기 중인 자동재생을 첫 조작으로 다시 시작하도록 했다. dist/index.html과 스타일에 안내를 닫지 않는 소리 버튼을 추가했다.
- tests/audio.mjs에서 지연된 자동재생과 터치 재시도의 경합을 검사한다. 390×760 브라우저에서 안내가 열린 채 MP3 재생 시간이 증가하고 양 울음이 재생됐으며, 산책을 시작한 뒤에도 음악이 이어졌다.

## 2026-11-21 — 첫 안내문 배경음악 기본 음량 50%
- main의 e1944ad 기준. 11월 20일에 22%에서 45%로 올린 배경음악을 50%로 조정했다. 첫 안내문에서 곧바로 재생을 시도하고, 브라우저가 차단하면 첫 터치에서 이어지는 기존 동작을 유지한다. tests/audio.mjs에서 음량과 재생 시작 조건을 검사한다.

## 2026-11-21 — 안내문에서 배경음악과 양 울음을 독립적으로 시작
- 기준은 main의 00f3fc1이다. dist/game/audio.js에서 두 소리가 서로의 재생 허가를 기다리지 않게 하고, 첫 시도부터 울음 파일을 준비한다. 음악은 50%로 재생한다.
- dist/app.js는 울음이 준비되는 즉시 가까운 양에게 첫 울음을 맡긴다. 첫 터치로 소리를 켜도 안내문은 열린 상태를 유지한다. tests/audio.mjs에 음악만 허용되는 경우와 양 울음만 허용되는 경우를 추가했다.

## 2026-11-21 — 닭장 회전 중 캐릭터 상하 흔들림 수정
- main 85113ca 기준. 닭장에서는 문과 통로 모서리까지 확보한 거리로 회전 반경을 정해 제자리에서 방향을 돌려도 캐릭터 크기와 화면 높이가 일정하다. 앱과 카메라 모듈의 캐시 버전을 갱신했다.
- tests/buildings-three.mjs에서 모바일 세로·PC 크기로 네 위치에서 360도를 검사하고 tests/doorway-walk.mjs로 실내 문과 이동을 확인했다. 카카오톡 실기기 확인은 남아 있다.

## 2026-11-21 — 닭장 문 앞에서 발이 잔디 위로 이동해 보이던 현상
- main 3246750에서 재현. 실내 발 위치를 화면 아래로 제한하면서 문턱 밖에 그려졌다. 닭장에서는 바닥 윗면과 같은 위치에 발과 그림자를 투영하고, 좁은 곳에서는 카메라의 거리·기울기·초점거리로 인물을 담는다. 문밖 풍경에도 같은 렌즈를 쓴다.
- 검사는 tests/buildings-three.mjs의 회전·접지·확대 검사와 tests/doorway-walk.mjs의 출입 검사로 유지한다.

## 2026-11-21 — 닭장 안의 과도한 광각 원근 수정
- dabb522 기준. 입구에서 짧은 회전 반경에 초점거리를 맞추면서 수평 화각이 140도를 넘었다. 닭장 렌즈를 회전 반경과 분리하고 문틀·창틀의 원근과 문밖 지평선을 맞췄다. 카메라 거리와 높이로 발의 접지점을 유지한다.
- tests/buildings-three.mjs에서 휴대폰 세로·가로와 PC의 화각, 문틀 위·아래 배율, 360도 회전 시 발 위치를 함께 검사한다. tests/doorway-walk.mjs로 실내 바닥 클릭과 문 통과를 확인한다.

## 2026-11-21 — 닭장에서 제자리 회전할 때 배경이 당겨지는 현상
- main 37326f8에서 입구의 카메라 반경이 회전 방향에 따라 약 0.65~4.67로 변했다. 닭장 바닥에서 한 바퀴 전체에 필요한 여유 거리로 원형 궤도를 정한다. 제자리 수평 회전은 반경·눈높이·렌즈 배율에 영향을 주지 않는다.
- tests/buildings-three.mjs에서 입구·통로·벽 가까이에서 양방향으로 돌아 반경과 눈높이, 같은 거리에 놓인 기준 물체의 배율을 검사한다. 화각·두 발 접지·건물 출입 검사도 함께 실행한다.

## 2026-11-21 — 아바타 양손과 팔다리 음영
- main 2005bae 기준. 한쪽 소매에 빠졌던 손을 그렸다. 각 소매와 바짓단을 같은 옷감으로 표현하고 화면 왼쪽 위 빛을 기준으로 관절마다 둥근 음영을 준다.
- 미리보기와 목장, 무릎 꿇기·먹이 주기·쓰다듬기·해먹 포즈에 공유한다. tests/visitor-appearance.mjs에서 앞·뒤 양손과 양쪽 다리의 명암을 검사한다.

## 2026-11-21 — 동쪽 전나무 숲과 야생동물
- main ac2280e에서 분리한 작업 사본 기준. 지도에 표시된 P14→P12→P11→P13 위치를 기존 P09와 경계에 맞춰 근사했다. 숲과 흙길은 외부 목장과 같은 좌표계에 있고 카메라 회전·이동을 공유한다.
- 창고 동쪽을 걸어서 방문하거나 `?start=forest`로 시작한다. 침엽수 줄기와 바늘잎, 고사리, 얼룩 햇빛을 그린다. 산토끼 두 마리와 고라니 한 마리가 지면에서 움직인다. 젖은 날과 밤에는 바닥의 햇빛을 줄인다.
- tests/fir-grove.mjs가 네 지점, 물을 피하는 접근, 나무줄기 우회 및 야생동물 통과 폭을 검사한다. 숲 안 시야는 PC와 모바일 세로 해상도, 회전한 방향으로 렌더링해 확인했다.

## 2026-11-21 — 현재 위치를 보는 목장 지도와 도보 길 찾기
- main 1d39aff에서 분리해 작업. PC·휴대폰의 ‘지도 보기’에서 땅이나 장소 이름을 누르면 기존 물가·다리·건물·숲 경로를 따라 걷는다. 실내는 먼저 문으로 나오고 숙소 2층은 계단을 이용한다.
- 지도 지형은 공통 목장 좌표에서 생성한다. 이동 중 지도를 다시 열면 현재 위치와 남은 도보 경로를 표시한다. 건물 선택은 문 앞, 물 선택은 가까운 물가를 목적지로 삼는다.
- tests/ranch-map.mjs는 추천 목적지와 다리 경유, tests/doorway-walk.mjs는 네 건물에서 지도 목적지까지 실제 이동을 검사한다.

## 2026-11-21 — 연못 나무다리의 꽃길
- GitHub main 9502b22 기준. dist/render/pond-garden.js에서 통나무다리 동쪽 끝과 초지를 굽은 흙길로 연결했다. 꽃 무리와 물가 돌·부들은 실제 지면 좌표에 배치하며 기존 물 마시는 자리와 건너편 둥지를 보존한다. 꽃과 돌 그림은 한 번 그려 재사용한다.
- dist/app.js에 지면·깊이순 장식과 정원 시작 위치를 연결했다. dist/index.html이 새 앱을 불러온다. 공개판에서 `?start=garden`으로 방문할 수 있다.
- tests/pond.mjs에서 다리 끝과 길의 연결 및 흙길 양쪽 가장자리의 연못·하천 침범을 검사한다. 전체 npm test 통과.

## 2026-11-21 — 연못 흙길을 잔디로 복원
- GitHub main 14ab122 기준. dist/render/pond-garden.js의 흙길과 자갈 무늬를 제거하고 들꽃을 물가 네 곳에 모았다. 돌과 부들은 이전 배치와 위치·크기가 같다. dist/app.js와 dist/index.html에 적용했으며 정원 바로가기는 같은 자리에서 시작한다.
- tests/pond.mjs는 물가 장식과 양들의 물 마시는 자리를 검사한다. 이전 버전과 돌·부들 좌표를 대조했다.

## 2026-11-21 — 연못 전체와 산자락 개울
- GitHub main fdc643c 기준. pond-garden.js에서 기존 돌·부들·들꽃을 살려 나머지 연안에 무리를 배치했다. 물 마시는 곳·새 둥지와 다리 양 끝에 여유를 남긴다. 유입 하천은 양쪽 강안에 간격을 둔 작은 무리를 둔다.
- game/waterways.js에서 기존 중심선과 다리 주변을 유지하고 상류 폭을 위치별로 부드럽게 바꾼다. 게임 화면·지도·물 충돌·도보 경로가 같은 하천 자료를 쓴다. 지도에서 ‘상류 물가’를 고르거나 `?start=upstream`으로 방문한다.
- tests/pond.mjs는 네 방향 장식과 개울의 상·중·하부 장식을, tests/waterways.mjs는 폭의 변화와 한쪽 강안을 따라 걷는 경로 및 다리 횡단을 검사한다.

## 2026-11-21 — 전나무 숲의 손그림 여우
- main 2936750 기준. 숲 바로가기 입구 앞에 김감독이 그린 여우 한 마리가 작은 타원을 따라 걷는다. dist/assets/forest-fox.webp에 배경을 투명하게 처리한 36개 동작을 담아 머리·네 다리·꼬리의 움직임과 색연필 선을 살렸다.
- game/fir-grove.js에서 마른 숲길 위 위치를 정하고 render/fir-grove.js에서 숲의 깊이 순서와 화면 기준 이동 방향에 맞춰 그린다. tests/fir-grove.mjs에서 여우 수, 활동 범위와 애니메이션을 확인한다. 전체 게임 검사 및 PC·휴대폰 크기에서 숲 입장 위치의 36프레임 투영 검사 통과.

## 2026-11-21 — 상류 자작나무숲
main 2111c50 기준. game/fir-grove.js에 전나무숲의 두 배 면적과 231개 줄기 충돌을 정의하고 render/fir-grove.js, app.js, ranch-map.js에 수피·들꽃 렌더링과 지도 목적지를 연결했다. 숲·지도 검사와 수면 배치를 확인했다. 로컬 브라우저의 소켓 제한으로 화면 검증은 대기 중이다.

## 2026-11-21 — 자작나무숲 하층 식생과 전나무 높이
main 16e55a6 기준. game/fir-grove.js와 render/fir-grove.js에서 전나무 높이를 기존의 1.5배로 늘리고 수관 가시 범위를 조정했다. 자작나무숲에는 기존 고사리와 새 관목·들꽃을 군락으로 배치했다. 나무별 높이 배율, 줄기 충돌, 두 화면 크기의 식생 투영과 마른 땅 배치 검사를 통과했다.

## 2026-11-21 — 자작나무숲 바닥 잡풀
main 934bfc5 기준. dist/render/fir-grove.js에 서로 겹치는 낮은 풀 포기를 추가했다. PC와 휴대폰 크기의 투영에서 풀 생성·그리기 및 물과 숲 경계를 검사했다.

## 2026-11-21 — 자작나무 흰 줄기 연장
main e9b4490 기준. dist/render/fir-grove.js에서 각 그림의 가장 낮은 가지와 뿌리 사이를 1.5배 연장하고 수관 높이에 맞춰 가림 범위를 조정했다. 화면 폭 390·1280에서 231그루의 줄기 배율과 뿌리 접지, 그림 경계의 연속성을 검사했다.

## 2026-11-21 — 두 숲의 언덕과 여우굴 파기
main 5f85d11 기준. 숲마다 완만한 언덕 세 개를 배치하고 야외 투영·카메라 높이·바닥 터치를 같은 지형에 연결했다. 비탈의 흙자리에서 여우굴 파기를 누르면 굴 입구가 생기고 브라우저에 저장된다. dist/game/forest-hills.js, dist/render/forest-hills.js, app.js, orbit.js와 숲 식생 및 안내를 수정했다. 96개 시점·화면 조합의 지형 터치 검사와 여우굴 생성·저장 검사를 수행했다.

## 2026-11-21 — 언덕 그리기 오류로 비어 보인 공개 목장 복구
main 98cb7bc. 공개 브라우저에서 drawHills의 faces 참조 오류 재현. 언덕별 mesh.faces를 사용하고 앱과 언덕 모듈의 캐시 주소를 갱신했다. 기본·전나무·자작나무 시작 좌표에서 두 화면 크기로 실제 지형 그리기 함수를 실행하는 회귀 검사를 추가했다.

## 2026-11-21 — 자연스럽게 흩어지는 자작나무 숲 가장자리
main 775212b 기준. 숲 네 방향의 윤곽과 밀도를 다르게 하고 물가를 피해 어린 나무 무리와 독립된 들꽃·고사리 군락을 배치했다. 잡풀은 나무와 다른 경계에서 서서히 작아지고 드물어진다. 모든 줄기의 접촉 판정과 두 화면 폭의 식생 그리기를 검사했다.

## 2026-11-23 — 배포 전 별도 조작 검수
- GitHub `main` 703f19d 기준. `AGENTS.md`에 플레이에 영향을 주는 변경의 공개 배포 전 별도 서브에이전트 검수 절차를 추가했다. 미리보기에서 직접 조작하고, 문제가 발견되면 수정한 뒤 같은 조건에서 다시 검수한다.
- 로컬 지침과 GitHub `main`의 68f5333에서 문구를 확인했다. 반영 범위는 문서다.

## 2026-11-23 — 목장역과 빨간 트램 시안

- GitHub main a0c3002 기준의 별도 작업 사본. 목장역 중심 X 66, Z 50에 목조 역과 서쪽 출입구를 두고, 나무 승강장과 빨간 트램을 추가했다. 선로는 P01인 X 89.3, Z 47.6부터 북쪽으로 휜다.
- dist/render/tram-station.js와 기존 Three.js 건물 렌더러가 지붕, 창틀, 행선판, 차륜, 레일을 그린다. 게임 지도에서 목장역을 골라 서쪽 출입구까지 걸어 접근한다. 역과 트램은 외부 충돌에 포함한다. 로컬 시작 옵션은 ?start=station이다.
- 전체 npm test 통과. 새 검사는 P01 통과, 차륜과 레일의 높이, 마른 도보 경로, PC와 휴대폰 세로·가로 좌표에서의 메쉬 투영을 확인한다. 모델로 별도 배치 이미지를 렌더링했다. 이번 작업은 로컬 외관과 정차 배치 시안이며 주행과 북극 노선은 후속 기능이다.


## 2026-11-23 — 리스본 트램 외관 보정

- GitHub main a0c3002 기준의 별도 작업 사본. 김감독이 보여준 리스본 트램 사진을 기준으로 dist/render/tram-station.js의 전면을 각진 곡면으로 바꾸고 키 큰 나무 창틀, 크림색 상부, 빨간 몸체, 금색 선, 둥근 전조등, 앞쪽 난간과 집전봉을 구현했다.
- 정차 차량은 외관 모델 단계다. 객실과 탑승은 구현 전이다. 전체 npm test 및 마지막 창틀 수정 후 트램의 PC·휴대폰 투영 검사를 통과했으며, Three.js 모델로 외관 비교용 이미지를 렌더링했다. 상태는 별도 로컬 시안이다.


## 2026-11-23 — 앞이 열린 간이역과 트램 객실

- GitHub main a0c3002 기준의 기존 별도 작업 사본. 참고 사진을 바탕으로 dist/render/tram-station.js에 깊은 골판 지붕, 삼면 판자 벽, 실내 벤치, 양 표지 그림과 둥근 바람목장역 간판을 구현했다.
- dist/game/tram-station.js, building-collision.js, app.js, ranch-map.js에서 서쪽 개구부와 지붕 아래 도보 목적지를 연결했다. 판자 벽과 벤치는 충돌을 유지한다.
- 정차 트램의 Three.js 외관 껍데기를 비우고 양옆 긴 나무 벤치, 마룻바닥, 가운데 통로, 곡면 천장과 전구, 황동 선반, 운전석 칸막이를 추가했다. buildings-three.js의 2D 렌더러도 창 유리의 투명도를 쓴다. 탑승과 운행은 구현 전이다.
- 전체 npm test 통과. 자동 검사에서 쉼터 진입·벽 충돌·객실 창 시야·통로·PC와 휴대폰 모델 투영을 확인했다. 별도 로컬 시안의 실제 Three.js 모델로 외부와 내부 이미지를 각각 렌더링했다. 브라우저 조작 검증과 공개 배포는 진행하지 않았다.


### 트램 객실의 오래된 참나무 마감

- main a0c3002 기반의 별도 로컬 시안. tram-oak.js에서 판재별 결, 옹이, 바랜 마감, 긁힌 흔적을 생성하고 tram-station.js의 좌석과 바닥 및 객실 창틀과 칸막이에 입혔다. 좌석은 반광, 발길이 닿는 바닥은 무광으로 표현했다.
- building-models.js는 재질별 메시를 합칠 때 UV를 보존하고 buildings-three.js는 Canvas 경로에서도 같은 무늬를 사용한다. tests/tram-station.mjs에 목재 UV와 마감 검사를 추가했다.
- 전체 npm test 및 마지막 창틀 보정 뒤 트램 검사 통과. 객실 미리보기는 실제 Three.js 메시와 질감으로 Blender에서 별도 조명을 사용해 렌더링했다. 로컬 적용 상태다.

### 철길을 바라보는 간이역

- 간이역 중심(X 66, Z 50)을 유지하고 입구와 벤치를 철길 쪽으로 90도 돌렸다. 역 안쪽에서 정차한 트램이 보이고, 승강장(X 66, Z 47.98)과 대기 위치를 오갈 수 있다. 모델, 벽 충돌, 보행 경로를 함께 수정하고 시야와 동선을 검사했다. 로컬 시안에 반영했다.
- 트램 양쪽 행선판의 ‘북’에서 ㅜ의 세로획을 아래로 고쳤다. 트램 검사 통과 후 로컬 시안을 다시 렌더링해 표기를 확대 확인했다.

### 바람목장역 행선지 선택

역에 도착하면 북극·사막·정글을 고를 수 있게 했다. 행선판은 처음에 양쪽 모두 비어 있고 선택 후에만 목적지가 뜬다. 취소는 기존 선택을 유지한다. GitHub main a0c3002 기준으로 전체 테스트와 독립 Chromium 검수(PC WebGL 지도 이동, 휴대폰 크기 터치 및 Canvas 역 입장, 세 행선지 교체)를 통과했다.

### 2026-11-23 — 승객 키에 맞춘 트램과 간이역

- main 2b1e0189 기준. 트램 바닥 위 최저 조명 2.47, 운전실 문틀 2.30, 간이역 입구 2.52. 승강장과 역 판자 높이를 캐릭터의 발 위치 및 깊이 판정에 반영했다.
- 전체 npm test 통과. PC WebGL 및 휴대폰 크기 Canvas에서 역 방문, 승강장 보행과 행선지 표시를 독립 검수했다.

### 2026-11-23 — 건물 지붕 문구 제거와 고정 나무간판

- main 50e5be6 기준. 건물 모델을 그린 뒤 배경 위에 이름과 상태를 다시 쓰던 app.js의 별도 단계와 buildings-three.js의 기본 라벨을 제거했다. 축사·닭장·숙소·풍차에는 나무 글자 메시를 붙이고 창고는 기존 판벽에 이름을 그린다. 닭장 이름은 ‘닭들의 집’이다.
- 전체 npm test 통과. 독립 검수에서 PC 및 휴대폰 크기의 다섯 건물을 세 각도로 확인하고 클릭·터치 10회가 모두 입장·공사 안내로 이어지는지 확인했다.

### 2026-11-23 — 바람목장역 트램 탑승

- main 8300fff 기준. 행선지를 고르고 ‘열차 타기’나 트램을 누르면 승강장까지 걸어간 뒤 탑승한다. 도중에 다른 곳을 선택하면 탑승 예약이 취소된다.
- 게임과 같은 트램 메시를 객실 안에서 그린다. 창밖은 약 16초에 걸쳐 목장에서 북극·사막·정글 풍경으로 바뀌며 도착 후에도 감상할 수 있다. ‘목장역으로 돌아가기’로 승강장에 복귀한다. 도착지 도보 탐험은 이번 범위에 포함되지 않는다.
- dist/app.js, dist/index.html, dist/style.css, dist/render/buildings-three.js, dist/render/tram-ride.js에서 연결했다. tests/camera.cjs에 승강장 접근·취소·도착·복귀·재탑승을 추가했고 전체 npm test를 통과했다.
- 독립 브라우저 검수에서 PC 크기의 북극행 승차·창밖 빙산·도착, 휴대폰 크기의 정글행 승차·도착·목장 복귀·사막행 재탑승을 확인했다. 두 화면은 Canvas 경로에서 조작했다.

### 2026-11-23 — 트램 객실에서 좌우·상하 둘러보기

- main 56632ae 기준. 승차 당시의 창가 시선을 기준으로 좌우 360도와 상하 회전을 지원한다. 손가락·마우스로 밀거나 PC 방향키로 조작한다. 운행과 도착 후 감상에 같은 조작을 사용하며 재승차하면 초기 시점으로 돌아간다.
- dist/app.js, dist/render/tram-ride.js, dist/index.html, dist/style.css에 승차별 시점과 입력 처리, 카메라 방향에 따라 다시 그리는 객실과 연결된 창밖 풍경을 반영했다. tests/camera.cjs와 docs/REGRESSIONS.md에 확인 절차를 추가했다.
- 전체 npm test 통과. 휴대폰 크기 390×760의 Canvas 미리보기에서 검수 담당자가 북극행 반대편 창과 도착 후 천장으로 시선을 바꾸는 동작을 직접 확인했다. 공개 파일의 캐시 키도 갱신했다.

### 2026-11-23 — 트램 벤치에 앉은 내 모습

- main aee7042 기준. dist/render/tram-ride.js에서 목장과 같은 drawVisitor와 currentAppearance를 사용한다. 나무 벤치의 윗면에 앉은 자세의 골반을 맞췄다. 타면 맞은편에서 내 모습과 창밖이 함께 보이고, 눈을 돌려도 캐릭터는 같은 좌석에 머문다. 다른 차림으로 다시 타면 새 모습을 그린다.
- dist/index.html과 dist/app.js에서 해당 버전의 모듈을 불러오도록 변경했다. tests/visitor-appearance.mjs와 docs/REGRESSIONS.md에 네 차림, 재탑승, 시야를 돌렸다 되돌리는 검사를 추가했다.
- 전체 npm test 통과. 독립 검수에서 밀짚모자·적갈색 머리·벽돌색 외투를 선택한 뒤 목장과 객실의 차림을 비교했다. 벤치에 앉은 자세와 신발이 보이고, 운전실을 보고 돌아와도 같은 좌석에 있는지 확인했다.

### 2026-11-23 — 트램 창밖 시야 개선

- main 59581599 기준. 객실 입장 시 눈높이를 올리고 맞은편 옆창을 향해 구도를 잡았다. 앉은 캐릭터가 화면 한쪽에 남는다. ‘창밖 크게 보기’는 창유리 가까이에서 풍경을 보여주며 ‘좌석 보기’로 복귀할 수 있다. 두 시점 모두 기존 드래그 조작을 쓰고 이동 시간과 행선지를 공유한다.
- dist/render/tram-ride.js, dist/app.js, dist/index.html, dist/style.css에서 시점과 버튼을 연결했다. tests/camera.cjs와 tests/visitor-appearance.mjs에 시점 전환, 시간 유지, 좌석 구도와 도착 후 복귀 검사를 추가했다.
- 휴대폰 크기에서 북극 바다와 빙산이 보이는 창가 시점을 독립 검수했다. 좌석의 신발이 하단 버튼과 겹쳤던 세로 구도는 카메라 기울기를 조정하고 신발 아래 공간을 검사하도록 보완했다. 전체 npm test 통과.

### 2026-11-23 — 승강장에서 보는 트램 탑승

- main cde8b7e 기준, tram-boarding-shot 브랜치. 행선지를 고르고 승강장에 도착하면 같은 차림의 캐릭터가 열린 트램 측면 문을 통해 발판과 객실 바닥으로 올라간다. 발이 안에 닿은 뒤 외부 시점을 1초 유지하고 객실로 전환하면서 운행을 시작한다.
- dist/game/tram-station.js, dist/render/tram-station.js, dist/render/buildings-three.js에 동선과 열린 문을 연결했다. dist/app.js, dist/index.html, dist/style.css에서 승강장 구도, 탑승 단계와 객실 전환을 처리한다.
- tests/camera.cjs와 tests/tram-station.mjs에서 탑승 시각, 운행 시작, 취소·재탑승, 실제 출입구 폭을 확인했다. 별도 검수에서 휴대폰과 PC 크기로 북극·사막행에 탑승해 기둥이 캐릭터나 문을 가리지 않고 같은 차림으로 객실에 들어가는 모습을 확인했다.

### 2026-11-23 — 북극 트램 승강장과 얼음 해안

- main c0c8e80, arctic-landing 브랜치. 북극행 마지막 3초에는 물결을 남기는 트램이 나무 승강장에 정차한다. 객실에 남거나 ‘내리기’로 열린 문에서 발판을 밟고 얼음까지 내려간다. 얼음을 누르면 걷고 화면을 밀면 제자리에서 주변과 트램을 돌아본다. 목장역으로 돌아가 재탑승할 수 있다.
- dist/game/arctic-landing.js, dist/render/arctic-landing.js에서 카메라와 보행 경계, 해안과 트램을 구현했다. dist/app.js, dist/index.html, dist/style.css에서 기존 승차 흐름에 연결하고 dist/render/buildings-three.js의 폴리곤 클리핑을 재사용했다. tests/camera.cjs에 도착 전후와 귀환 검사를 추가했다.
- PC와 휴대폰 크기 미리보기에서 북극행, 하차, 같은 차림으로 얼음 위를 걷는 모습을 독립 검수했다. 휴대폰에서 물결이 희미해 객차 앞뒤에 짧고 밝은 호를 넣고 정차 후 잦아들게 조정했다. 전체 npm test 통과.

### 2026-11-23 — 목장역행 트램과 왕복 하차

- tram-round-trip 브랜치, main adc9b39 기준. 북극 해안에서 ‘목장역행 열차 타기’를 누르면 현재 위치에서 얼음과 승강장을 걸어 실제 문으로 올라간다. 두 발이 객차에 닿으면 1초 후 같은 차림으로 객실에 앉는다. 돌아오는 길에는 창밖 풍경이 출발지에서 목장으로 역순으로 이어진다.
- 목장역 도착 뒤 ‘내리기’를 누르면 승차 장면의 동선을 거꾸로 걸어 실제 목장 승강장으로 내려온다. 하차 시설이 없는 사막·정글과 운행 도중에는 탑승해 있는 객차에서 귀환한다. 첫 목장 탑승 장면에서는 승차를 취소할 수 있다.
- dist/app.js, dist/game/arctic-landing.js, dist/render/arctic-landing.js, dist/render/buildings-three.js, dist/index.html에 적용했다. tests/camera.cjs와 tests/tram-station.mjs에서 얼음 모서리 귀환, 보행 경계, 1초 대기, 창가에서 좌석 복귀, 중복 클릭, 왕복 운행, 실제 목장 하차, 양쪽 목장역행 표지를 확인한다.
- 전체 npm test 통과. 독립 검수에서 휴대폰과 PC 크기로 얼음에서 열차까지 걷기, 문 안 대기, 같은 옷차림으로 좌석에 앉기, 빙산에서 목장 능선으로 바뀌는 창밖 풍경, 목장역 하차와 재탑승 버튼을 확인했다.

### 2026-11-24 — 북극행 출발 때 목장 풍경 연장

- arctic-departure-view 브랜치, main 77caefd 기준. 객실 운행의 첫 6초는 목장만 보여 주고, 6~10초 사이에 북극 풍경이 서서히 나타난다. 13초의 승강장 진입과 16초의 도착 시간은 그대로다. 귀환은 같은 경로를 역순으로 지난다.
- dist/render/tram-ride.js의 북극 노선 풍경 혼합과 dist/index.html의 모듈 버전을 변경했다. tests/visitor-appearance.mjs에서 왕복 지점별 실제 렌더링 색을 검사한다.
- 전체 npm test 통과. 독립 검수에서 Chrome 휴대폰·PC 크기로 실제 북극행에 탑승해 6초까지 목장, 8초대 혼합, 10초 이후 북극, 13초 승강장 진입과 16초 도착을 확인했다. 창밖 크게 보기로 바꿔도 재생 시각이 유지됐다.

### 2026-11-24 — 북극 해안의 새끼 하프물범

- arctic-harp-seal 브랜치, main 323ff5f 기준. 북극 노선마다 하프물범 한 마리가 승강장 옆 얼음에서 기다린다. 하차 때부터 방문자를 바라보고 빙판 위에서 가까운 거리까지 따라간다. 걸을 때 앞지느러미와 몸통이 움직이고, 서면 옆에서 쉰다. 돌아가는 방문자를 얼음 가장자리까지 배웅한다.
- dist/game/arctic-landing.js에 방문별 위치와 추적 상태를 두고 dist/render/harp-seal.js와 dist/render/arctic-landing.js에서 시점에 따른 얼굴, 지느러미, 원근과 가림을 그린다. dist/index.html에서 새 버전을 연결했다. tests/arctic-seal.mjs는 출발 대기, 방향 전환, 정지 거리, 빙판 경계, 귀환 및 재방문 초기화를 검사한다.
- 전체 npm test 통과. 별도 담당자가 휴대폰과 PC 크기 Chrome에서 북극에 도착해 하차한 뒤 물범 한 마리의 등장, 따라오기와 멈추기를 확인했다.

### 2026-11-24 — 민트 원피스 3D 비교

- mint-3d-play, main cddae43 기준. 내 모습에서 손그림과 블렌더 모델을 선택하고 같은 플레이어 위치·카메라·상호작용으로 비교한다. 기본은 손그림이다.
- dist/assets/mint-girl.glb에 22개 관절과 걷기·앉기·쓰다듬기 클립을 포함했다. dist/render/mint-model-scene.js는 선택한 경우에만 로드되어 게임의 인물 그리기 순서에 맞춰 렌더링한다. 모자와 손가방도 함께 전환한다.
- 독립 브라우저 검수에서 발견한 소품 위치를 고쳤다. tests/mint-model.mjs에서 GLB, 모션, 착용 기준점과 저장값을 검사한다.

### 2026-11-24 — 손그림 캐릭터와 흰 양의 볼 접촉

- white-pet, main 4d01c5d 기준. 갈색 얼굴을 가진 두 흰 성체의 원화에서 볼 좌표를 잡아 머리 회전, 좌우 반전과 쓰다듬기 동작을 반영한다. 민트 손그림으로 얼굴 쪽에서 접근할 때 그 위치에서 팔 한 뼘 거리에 선다.
- dist/game/painted-sheep-contact.js, dist/game/interactions.js, dist/render/mint-visitor.js, dist/render/sheep.js 및 로딩 버전을 갱신했다. tests/mint-visitor.mjs에 두 얼굴, 양방향과 성체 크기별 접촉 검사를 추가했다.

### 2026-11-25 — 시작 배경음악과 양 울음 음량

- startup-volume, main e196dcf 기준. 첫 안내부터 재생하는 음악의 기본 음량을 50%에서 70%로, 양 울음의 기준 게인을 0.42에서 0.588로 높였다. 기존 거리 감쇠와 녹음별 보정은 유지한다.
- dist/game/audio.js 및 dist/index.html 로딩 버전 갱신. tests/audio.mjs에서 시작 음량과 기준 거리에서의 울음 게인, 자동 재생 차단 뒤 첫 터치 재시도 및 거리 감쇠를 검사한다.

### 2026-11-25 — 휴대폰 시작 팝업 음량 보완

- main 1157bbd 기준. 안내가 처음 보일 때 소리 버튼을 표시하고 재생 성공 시 숨긴다. 게임 음악은 100%, 양 울음 게인은 0.84로 같은 비율로 조정했다.
- 오디오 단위 검사 통과. 휴대폰 화면 미리보기 검수는 Chromium 소켓 제한으로 보류했다.

### 2026-11-25 — 야외 방문자의 양·나무 우회

- 기준 main f89ab61. dist/app.js의 야외 보행에 visitor-avoidance.js를 연결해 목적지로 이동하는 동안 양과 나무의 위치를 확인한다. 교감 중인 대상은 접근할 수 있게 유지했다.
- 이동 단위 검사, 다리·해먹·기차역 이동 검사, PC 및 휴대폰 터치 화면 모의 Chromium에서 양·전나무 뒤의 풀밭 이동과 양 선택·쓰다듬기를 확인했다. 실물 휴대폰은 미검수.

- 후속 수정 (main 15b76f2): 초지의 둥근 나무는 가는 줄기 폭만 피하던 범위를 그림에 표시된 둥근 잎 폭과 방문자 여유 폭으로 조정했다. tests/camera.cjs에서 초지 나무 전체의 반경을 확인한다.
- 같은 야외 보행 검사에 물가 바위, 건초 더미, 소형 풍차 기둥, 목동, 닭, 개를 추가했다. 신규 고형물과 외형 변경 시 보행 검수를 공통 지침에 명시했다.

### 2026-11-25 — 사람이 몰린 다리 건너기
- 기준 main ec06963. 다리 위 양·개·목동이 통행 방향의 출구까지 걸어서 길을 열고 방문자는 앞쪽 여유 거리에 맞춰 보폭을 조절한다. 목표를 다시 누를 필요가 없도록 기존 경로를 이어간다.

### 2026-11-25 — 좁은 길에서 반복되는 좌우 움직임
- 기준 main 0eebc7f. 일반 장애물이 모이면 주변의 통과 가능한 경로를 골라 경유점을 유지하고, 다리에서 앞서 양보하는 대상은 현재 보폭에 맞춰 따라간다. 출구에서도 충분한 간격이 생길 때까지 양보를 이어간다.
- PC와 모바일 터치 모의, 1/60초 간격 검사에서 다리 양방향과 초지 군집 모두 도착. 다리 중앙의 좌우 전환 39회에서 0회, 초지 군집의 60도 초과 급회전 95회에서 0회. 실제 휴대폰 프레임 속도는 미측정.

### 2026-11-26 — 좁은 길에서 마주 오는 동물의 양보
- main 670714a 기준. 야외 일반 통로에서도 양방향 우회가 막히면 동물이 보폭에 맞춰 길을 열고 방문자는 간격을 유지한다. 연달아 서 있는 동물에도 양보를 전달한다.
- tests/visitor-avoidance.mjs에서 닭·개·양 반경, 15/30/60fps 및 세 마리 연속 통행을 검사했다. 미리보기 브랜치 작업. 휴대폰 직접 플레이 미검수.

### 2026-11-26 — 숲길 사슴의 발굽 접지
- main cbd8c0b 기준. 숲 언덕을 걷는 사슴의 네 발굽을 각 발 위치의 지면에 맞추고 몸 전체가 들썩이는 높이 이동을 제거했다. 접촉 그림자와 터치 영역도 같은 지면 기준을 쓴다.

2026-11-26 — 사슴 발굽 수정 후에도 트램 위에 떠 보인다는 제보. 기준 8254aeed. 전나무 숲 가운데 언덕 정상에서 평탄한 숲길로 순찰 위치를 옮기고 한 바퀴 동안 발 주변 지면 높이를 검사한다.

2026-11-26 — 여우의 새 집을 마련하기 전까지 두 숲의 기존 굴을 제거했다. 기준 8f144190. 굴 입구와 흙 표시, 파기 동작과 안내를 없애고 굴 자리에 식생이 자라도록 했다. 기존 굴 저장값을 더 이상 사용하지 않는다.

2026-11-26 — 기준 1fb31378. 작가의 손그림 여우 4×5 시트를 발 기준으로 정렬한 WebP로 추가했다. 숲의 여우는 카메라에 대한 이동 방향에 따라 앞·대각·옆·뒤를 선택해 4컷으로 걷는다.

2026-11-26 — b22a196b 기준. 자작나무숲으로 자동 이동할 때 닭장과 나무 사이에서 막힌다는 제보. 기존 경유 구간을 지형·건물·수목·고정 장애물과 함께 검사하고 통로가 막히면 우회 경로를 계산한다.

2026-11-26 — 기준 80127093. 쓰다듬기 중 양과 방문자를 맨 앞에 다시 그리던 처리를 제거했다. 접촉하는 손도 두 몸을 그린 뒤 같은 깊이 순서로 그려 가까운 숲 나무가 가릴 수 있다.

2026-11-26 — 기준 0d5b520. 흰 양의 볼을 만질 때 방문자 얼굴과 손이 겹친다는 제보. 민트 손그림 캐릭터가 양의 머리 쪽에서 반 걸음 더 떨어져 서도록 조정했다. 손은 기존 양 볼의 움직임을 따라간다.
닭 또는 다른 동물이 발밑 충돌 범위로 쓰다듬기 위치를 막으면 회전한 접근 후보에서 빈 자리를 골라 경로를 다시 계산한다.

### 2026-11-26 — 목장 나무와 숲 동물의 바닥 그림자
- 기준 main b073afd. 둥근 초지 나무, 전나무·자작나무 숲, 토끼·사슴·여우와 건초 더미, 작은 풍차 등에 바닥 음영을 추가했다. 수풀에는 작은 접지 음영을, 울타리와 다리에는 구조에 맞춘 그림자를 그린다.
- dist/render/ground-shadow.js에서 캐시한 그림자를 지면에 투영한다. dist/app.js와 dist/render/fir-grove.js는 땅의 풀과 그림자를 건물·캐릭터보다 먼저 그린다. 토끼가 뛰면 그림자만 옅어지고 위치는 지면에 남는다.
- 전체 자동 검사 38개 통과. tests/fir-grove.mjs에서 숲 동물 세 종류의 그림자 위치와 토끼의 점프를 확인한다.

### 2026-11-27 — 숲 여우 채도 25% 감소
- 기준 main b94489f. dist/render/fir-grove.js에서 원래 밝기를 기준으로 여우의 색 차이를 75%로 줄여 4×5 그림 시트를 한 번만 만든다. dist/index.html과 dist/app.js에서 새 렌더러를 불러온다.
- 8방향 걷기의 20개 원화 프레임에서 색 차이가 기존의 74.98~75.01%이고 모든 픽셀의 투명도가 그대로인 것을 검사했다.
- 추가 조정. 공개 버전 6672d9f의 주황색이 여전히 강해 fox-muted-45 브랜치에서 여우 채도를 원화의 45%로 낮췄다. 걷기 20프레임의 색 차이는 원화의 44.99~45.02%이고 투명도는 일치했다. 전체 자동 검사 통과. PC 미리보기에서 전나무 숲길을 190%와 297%로 확대해 적갈색 털과 흰 무늬를 확인했다. 비교한 두 장면의 게임 날씨는 조금 달랐다.
- 공개 버전 88757f4 기준. 60% 미리보기와 비교 후 사용자가 75%를 선택해 이전에 숲길에서 검수한 6672d9f 버전의 여우 색상을 복원했다. dist/app.js, dist/index.html, dist/render/fir-grove.js 변경 후 dist 전체가 해당 검수본과 일치하는지 확인했다.

2026-11-27 — f346196 기준. 야외에서 가까운 닭 또는 닭장 안에 보이는 닭 반경 6 이내에서 원본 chekin_voice1/2가 번갈아 재생된다. 한 번에 한 닭 소리만 재생하며 멀어지면 멈춘다.
2026-11-27 — chicken-calls-3x. 0a90bcc 기준으로 두 닭 녹음의 공통 재생 게인을 0.78에서 2.34로 올렸다. 거리 0·1·3·5·6에서 모두 이전의 3배이고 범위 이탈 시 중지되는 것을 검사했다. dist/game/audio.js와 이를 불러오는 app.js, index.html을 갱신했다.

### 2026-12-08 — 북극 하프물범 8방향 이동 시트 연결

- origin/main 802a74e 기준, feature/harp-seal-sprites-20261208 별도 작업 공간. 사용자가 검토한 하프물범 이동 시트 8장(방향별 6컷)을 dist/assets/harp-seal/에 넣고 북극 렌더러가 이동 방향과 보폭에 맞춰 컷을 선택하도록 했다. 로딩 중에는 기존 벡터 물범을 표시한다. 사람을 따라가는 기존 속도·거리·빙판 경계는 유지했다.
- tests/arctic-seal-sprite.mjs에서 8방향, 6컷 반복, 투명 PNG, 로딩 대체 그림을 검사했다. Windows CRLF에서도 전체 검사가 실행되도록 tests/camera.cjs, tests/flock.cjs, tests/visitor.cjs의 import 제거 정규식을 보정했다. 전체 npm test 통과.
- 로컬 PC 브라우저 1671×804에서 목장역 → 북극행 승차 → 하차 → 빙판 보행을 직접 확인했다. 물범이 방문자 뒤를 따라오고 멈춘 모습을 확인했다. 실제 휴대폰과 8방향 모두의 장시간 눈검사는 미완료. 현재는 로컬 미리보기이며 공개 게임에는 미배포. 커밋 고정 미리보기 링크는 아직 없다.

### 2026-12-08 — 북극 하프물범 자율 놀이와 뒹굴기

- 같은 feature/harp-seal-sprites-20261208 브랜치에서 물범의 고정 거리 추적을 자율 행동으로 바꿨다. 사람을 따라오는 위치와 속도에 차이를 주고, 가까이 있을 때 잠깐 쉬거나 눈밭을 짧게 돌아다니며 가끔 뒹군다. 사람이 멀어지거나 돌아가는 열차를 타면 다시 따라오는 상태로 전환한다. 빙판 경계와 사람과의 최소 간격은 유지한다.
- 원화의 눈 감는 대기 컷과 새로 만든 뒹굴기 6컷을 게임 화면에 연결했다. tests/arctic-seal.mjs에서 반복 행동, 간격 변화, 경계, 귀환을, tests/arctic-seal-sprite.mjs에서 컷과 투명 PNG를 검사했다. 전체 npm test 통과.
- 로컬 PC 브라우저에서 북극에 하차한 뒤 방문자가 서 있는 동안 물범이 혼자 떨어져 움직였다가 가까이 오는 장면을 확인했다. 짧은 뒹굴기 동작의 실시간 육안 포착과 실제 휴대폰 검수는 아직 미완료. 공개 게임에는 미배포.
- 후속 조정: 물범이 헤엄치듯 빨리 보인다는 의견에 따라 따라오기 속도를 0.9~1.65, 혼자 놀기 속도를 약 0.8 월드 단위/초로 낮추고 보폭당 컷 전환도 늦췄다. 탐색 거리를 줄이고 쉬는 시간을 늘렸다. 멈춰 있을 때 눈 깜빡임과 고개 기울임을 간헐적으로 재생하고, 쉬는 동안 사람 쪽으로 천천히 고개를 돌린다. tests/arctic-seal.mjs와 tests/arctic-seal-sprite.mjs에 속도·표정 검사를 추가했다.
- 전체 npm test 통과. 로컬 게임의 작은 화면에서 북극행 승차·하차 후 물범이 느리게 따라오고 멈추면 대기 자세로 전환하는 장면을 확인했다. 깜빡임의 짧은 순간과 실제 휴대폰 조작은 육안 미검수. 공개 게임에는 미배포.
- 크기 후속 조정: 앞·옆·뒤로 돌 때와 걷기에서 대기 컷으로 바뀔 때 크기가 튄다는 의견에 따라, 각 시트 첫 컷의 불투명한 윤곽을 감싸는 면적을 재서 같은 화면 면적으로 그리도록 했다. 컷별 발끝 위치도 투영된 빙판에 맞춰 정렬했다. tests/arctic-seal-sprite.mjs에 8방향 윤곽 면적과 접지점, 대기·뒹굴기 면적 검사를 추가했다. 로컬 미리보기의 작은 화면에서 옆으로 누운 컷과 정면 대기 컷의 전환을 확인했다. 실제 휴대폰 장시간 검수와 공개 배포는 미완료.

### 2026-12-08 — 북극 하프물범 본게임 공개 반영

- 기준 origin/main 802a74e, 공개 코드 커밋 28ad508. 별도 release/harp-seal-20261208 작업 공간에서 물범의 8방향 이동, 자율 놀이·뒹굴기, 느린 보폭·표정, 방향별 크기 보정 네 변경만 통합했다. 주인공 걷기 시트 변경은 포함하지 않았다.
- 전체 npm test 통과. 별도 검수자가 PC 1671×851 및 휴대폰 뷰포트 390×844에서 목장역 → 북극행 승차 → 하차 → 빙판의 좌우·앞뒤 이동 → 귀환을 플레이했다. 느린 추적과 간격 변화, 지면 접지, 사람과의 겹침을 확인했고 크기 급변이나 손 흔들기 동작은 보이지 않았다.
- GitHub main에 푸시했고 Pages 실행 48043870420의 빌드·배포가 성공했다. 공개 게임에서 물범 관련 코드 3개와 PNG 10개가 검수본과 일치하는 것을 확인했다.
- 눈 깜빡임·고개 기울임·뒹굴기의 짧은 순간은 실시간 육안 검수에서 포착하지 못했다. 휴대폰 검수는 실제 기기가 아닌 브라우저 뷰포트에서 수행했다.

### 2026-12-08 — 손그림 주인공 8방향 걷기 시트 적용

- 기준 origin/main 802a74e 위의 feature/harp-seal-sprites-20261208 / e271c1f. 사용자가 검토한 민트 원피스 주인공의 8방향, 방향별 6컷 투명 시트를 dist/assets/mint-walk/에 추가했다. 일반 보행 중에는 카메라에 대한 방향과 기존 보행 주기에 맞춰 컷을 바꾸고, 컷마다 부츠 접지점과 방향별 중심을 맞춘다. 이미지가 로딩 중이면 기존 조합 원화를 표시한다.
- 가만히 서 있을 때의 눈 깜빡임·고개 움직임, 쓰다듬기·우유주기·앉기 자세는 기존 원화를 유지한다. 민트 차림의 모자와 손가방은 새 보행 시트 위에 함께 그린다. 다른 차림과 3D 선택은 기존 경로를 사용한다.
- tests/mint-visitor.mjs에서 8방향 컷 선택, 6컷 반복, 투명 PNG 크기, 부츠 접지, 소품과 교감 자세를 확인했고 전체 npm test가 통과했다. 로컬 게임 PC 1671×804와 휴대폰 뷰포트 390×844에서 보행·정지·방향 전환, 모자·가방 착용을 확인했다. 실제 휴대폰 기기와 48컷 모두의 장시간 육안 검사는 미완료. 로컬 미리보기 적용이며 공개 게임에는 미배포.

### 2026-12-08 — 주인공 걷기와 정지의 색·크기 통일

- 사용자가 걷기와 정지 사이의 색감과 크기 차이를 지적했다. 기존 8방향 걷기 PNG는 정지 원화와 별도 그림이라 색·비율이 달랐고 일부 배경색도 남아 있었다. 최신 origin/main 7d52b37을 기준으로 별도 fix/mint-walk-match-20261208 작업 공간에 걷기 변경만 옮겨 수정했다.
- 걷기용 PNG 8장을 게임에서 제거하고 정지할 때와 같은 mint-avatar.webp의 방향별 머리·몸통·부츠·소매를 여섯 보행 자세로 합성한다. 동일한 배율과 바닥 기준을 사용하고 먼쪽 팔은 몸통 뒤, 가까운쪽 팔은 앞에 그려 교차선이 자연스럽게 이어지도록 했다. 모자·가방과 앉기·교감 자세는 기존 원화를 사용한다.
- tests/mint-visitor.mjs에서 8방향의 공통 원화·배율, 여섯 자세, 기존 소품과 교감 동작을 확인했고 전체 npm test가 통과했다. 로컬 미리보기 4178 포트의 확대 화면에서 앞·옆 방향의 걷기→정지 전환을 확인했다. 실제 휴대폰 기기와 여덟 방향 전체의 긴 육안 검수는 남아 있으며 공개 게임은 아직 이 수정이 배포되지 않았다.

### 2026-12-08 — 북극 물범이 멈춘 주인공 주위를 돌며 놀기
- 기준 main 7d469af. dist/game/arctic-landing.js에서 주인공이 5초간 정지하면 빙판 위에서 주변을 돌고, 짧게 멈춰 눈 깜빡이기·구르기·고개 갸웃하기를 번갈아 한다. 주인공이 다시 걸으면 기존 행동으로 복귀한다.
- tests/arctic-seal.mjs에서 중앙·모서리·부두 정지와 이동 재개를 검사했다. Chromium 900×680 미리보기에서 중앙과 모서리 각각 31초 확인, 최장 제자리 동작은 구르기 3.6초. 실제 휴대폰 미검수.

### 2026-12-09 북극행 물범 표시 순서

main ffd3c97 기준. dist/app.js에서 북극행 승차 시 미리 읽고 render/harp-seal-sprite.js에서 재사용한다. render/arctic-landing.js에서 옛 그림 대체 표시를 제거하고 index.html 캐시 버전을 변경했다. tests/camera.cjs, tests/arctic-seal-sprite.mjs 및 전체 자동 검사 통과. seal-preload-1 Chromium 640×480 미리보기에서 역으로 위치 지정 후 승차, 시간 가속, 내리기 클릭으로 확인. 승차 시 10장 요청, 첫 그림 right.png, 하차 후 보행 정상. 실제 휴대폰 미검수. 배포 상태는 작업 일지 참조.

### 2026-12-08 — 민트 주인공 전 방향 원화 재작화 연결

- 변경 전 커밋 `f574741f84113e6b8c7df70e83ecc672c436cc90`, 변경 후 게임 커밋 `518dd95fc19699127ba90782b8e7f2fc8f2b9ba0`, 브랜치 `fix/mint-walk-match-20261208`. 승인받은 정면 걷기 6컷과 정면 정지 원화를 게임에 연결한 뒤, 사용자가 옆·다른 방향이 여전히 어색하다고 확인했다.
- 새 정면 그림을 기준으로 앞대각·측면·뒤대각·뒷모습의 완성 그림 6컷씩을 다시 그려 `dist/assets/mint-walk/`에 넣었다. 반대편 대각·측면은 대응하는 시트를 좌우 반전한다. 방향별 머리부터 부츠까지의 높이와 컷별 발바닥 위치를 맞추고, 일반 보행·정지에 같은 계열의 그림을 사용한다. 로딩 중과 쓰다듬기·우유주기·앉기에는 기존 그림 경로를 유지한다.
- `npm test` 전체 통과. 로컬 PC 브라우저 769×769, 330% 확대에서 정면·측면·뒷모습·앞대각 걷기와 정지 전환을 직접 확인했다. 실제 휴대폰과 8방향 48컷의 장시간 육안 검수는 미완료다. 버전 고정 호스팅 미리보기는 제공되지 않아 변경 전·후 커밋 SHA로 재현한다. 현재 로컬 미리보기 `http://127.0.0.1:4180/?start=station`에 적용했고 공개 게임에는 아직 배포하지 않았다.
- 보행 후속 수정: 변경 전 `b2ae7900b6aae2cf2b46a67d0fea2f2235d3d93b`, 수정 `88b1d231c18caa5f855642b3b5826b0e7c0e107d`. 6컷 시트의 발을 모은 시작·끝 자세가 이동 중에도 재생되어 몸이 미끄러져 보였다. 이동 중에는 정면의 0·1·3·4컷, 나머지 방향의 1·2·3·4컷만 반복하고, 멈췄을 때만 정지 그림을 표시한다. 여덟 방향의 보행 중 컷 순서를 `tests/mint-visitor.mjs`에 고정했다. 전체 `npm test` 통과. 로컬 PC 769×769, 330% 확대에서 오른쪽·정면 키를 길게 눌러 여러 걸음을 본 뒤 키를 놓아 양발을 모은 정지 자세로 전환되는 것을 확인했다. 실제 휴대폰 미검수, 공개 게임 미배포. 커밋 고정 미리보기 링크는 없어 위 두 SHA와 로컬 미리보기 주소로 기록한다.
- 눈 깜빡임 후속 수정: 변경 전 `b4e29e21231f77f74a849eeaa67bc66ea51b8532`, 수정 `b6232f809e9f3026be2b3f67de4d8b0fb4a1363a`. 정면·측면 정지 원화의 눈동자 위에 작고 밝은 단색 타원을 올리던 방식이 하이라이트처럼 번쩍였다. 원화의 눈 아래 피부 질감을 눈 영역에 복사하고 감은 눈선을 그리며, 반투명 중간 덮개 없이 뜬 눈과 감은 눈을 전환한다. 원화 렌더러의 정면·측면 뜬 눈/감은 눈을 960×420 로컬 브라우저 비교 화면에서 확인한 뒤 임시 비교 파일을 제거했다. `tests/mint-visitor.mjs`가 완전히 감기 전 밝은 덮개가 나타나지 않는지 확인하며 전체 `npm test` 통과. 로컬 게임 주소는 위와 같고 공개 게임은 미배포다. 실제 휴대폰의 짧은 깜빡임 순간은 미검수. 버전 고정 미리보기 링크가 없어 두 커밋 SHA로 재현한다.

### 2026-12-09 — 손그림 주인공 8방향 걷기 본게임 통합

- main 364c4ab에 걷기 브랜치 261e73e를 통합했다. dist/index.html에서 물범 선로딩과 민트 보행 그림을 함께 연결했다. dist/render/mint-visitor.js와 mint-walk·mint-idle 원화를 적용했다.
- tests/mint-visitor.mjs에서 여덟 방향, 이동 컷, 돌봄과 액세서리 검사 통과. Chromium 390×844 터치 모의 화면에서 목초지를 눌러 뒤 대각선 걷기와 정지 전환을 확인했다. 실제 휴대폰 미검수. 배포 결과는 작업 일지 참조.

### 2026-12-09 — 쓰다듬기에도 새 민트 원화 적용

- main 8ad0640 기준. dist/render/mint-visitor.js에서 걷기 옆면 원화를 몸과 움직이는 팔에 함께 쓰고 작은 동물 앞에서는 부츠를 접는다. dist/index.html 캐시 버전 갱신.
- tests/mint-visitor.mjs에서 좌우·두 높이 원화와 양 볼 접촉을 확인했다. Chromium 390×844 터치 모의 화면에서 왼쪽 성체 콩이와 오른쪽 아기양을 직접 눌러 손과 몸, 부츠 접지를 확인했다. 실제 휴대폰 미검수.

### 2026-12-09 — 모바일 프레임 측정과 자동 해상도
- main 3b54bc6 기준 perf/mobile-frame-meter 작업 브랜치. 공개 배포 전. dist/app.js, index.html, game/frame-meter.js, render/buildings-three.js와 모의 환경 테스트 수정.
- ?perf=1로 입장하면 FPS, 60ms 초과, CPU 구간별 시간과 시작 후 5초 간격 표본을 표시한다. 외부 전송 없음. 터치 주 입력에서 27 FPS 미만 2구간 뒤 배율을 낮추고 48 FPS 초과 8구간 뒤 복원한다. 조작 좌표와 걷기 속도 유지. 같은 UI 값 재기록 방지.
- Chromium 390×844 DPR3 터치 모의에서 입장, 잔디 이동과 카메라 추적 확인. 1차 수정 전후 16초 124→166 프레임. 이동 중 건물 처리 지연 관측 후 건물 해상도도 연동. 배율·카메라·건물·문 통과 검사 통과. 실폰 이동과 화질 및 발열은 미검수.

### 2026-12-09 — 확장 설계와 모바일 성능 검수 지침
- main 45ecae2 기준. AGENTS.md에 공통 등록·자원 회수, 규모 확대 검토, 실폰 측정 조건과 이동 중 30 FPS 개선 목표를 추가했다. 기존 지침 원문 보존과 문서 차이를 확인했다.
- 문서만 변경했다. 게임 실행 코드와 에셋은 그대로이며 공간 분할·거리별 정밀도·동적 로딩의 실제 구현과 성능 개선은 별도 작업이다.

### 2026-12-09 — 이동 중 건물 WebGL 재할당 병목 조사와 로컬 개선
- 기준: origin/main a57b36a, 별도 codex/mobile-performance 작업 공간. 기본 폴더의 미완료 변경은 보존했다. 공개 배포 전 로컬 수정이다.
- 같은 카메라 이동을 PC Chromium의 390×844, DPR 3, 소프트웨어 GPU로 모의한 결과, 공방 근처 프레임에서 건물 그리기 평균 약 140~170ms 중 WebGLRenderer.setSize가 호출당 중앙값 약 295ms였다. 공방 GLB는 약 8.6MB, 54,988개 삼각형이다. 이 환경의 FPS 자체는 실제 휴대폰 수치가 아니다.
- render/buildings-three.js는 건물별 화면 자르기가 매번 달라져도 공유 WebGL 버퍼는 전체 화면 기준으로 유지하고 viewport와 scissor만 바꾼다. 기존 약 180만 픽셀 상한, 건물별 캐시, Canvas와 WebGL의 투영·깊이 정렬은 유지한다. 모의 이동 중 건물 처리 평균은 약 20~30ms로 줄었다. 정지 시 캐시 재사용과 이동·조명 변경 중 버퍼 재할당 방지를 검사한다.
- 전체 npm test 통과. 동일한 시점의 390×844 화면을 수정 전후로 비교해 건물 위치·가림과 실내외 합성에 큰 차이가 없음을 확인했다. 실제 휴대폰 FPS, 발열, 숲·실내·카메라 회전 화질은 아직 미검수다.
- 다음 성능 단계: 같은 휴대폰에서 ?perf=1로 첫 실행·재방문과 입장 30초, 정지, 건물 쪽 걷기·회전, 숲 이동을 분리해 FPS·긴 프레임·배율·갱신·그리기 시간을 기록한다. 30 FPS에 못 미치면 GPU 합성과 실내 그리기, 화면 밖 식생·동물의 공간 분할과 지역별 로딩을 계측해 가장 큰 비용부터 개선한다.
- 실제 휴대폰에서 제출된 공개 게임 화면: 입장 후 37초, 14.5 FPS, 배율 1.00, 60ms 초과 6/15프레임, 갱신 4.3ms, 그리기 50.6ms. 기존 분류는 건물 6.4ms·숲/나무 6.6ms·동물/인물 2.7ms·배경 10.1ms여서 약 24.8ms가 미분류였다. 기종과 브라우저는 확인되지 않았고, 화면은 목장 전경이다. 한 장의 표본이므로 구간 평균이나 실폰 개선 수치로 일반화하지 않는다.
- 목장 전경의 기찻길 WebGL 합성이 기존 패널에서 건물에 포함되지 않는 것을 확인했다. 동일한 390×844 DPR 3 소프트웨어 GPU 모의 카메라 이동에서 이 구간은 수정 전 약 175~222ms/프레임, 버퍼 크기 고정 후 안정 구간 약 0.4ms/프레임이었다. 자동 배율 변경 직후 일시적으로 다시 커질 수 있다. `app.js`가 기찻길을 별도로 측정하고 `frame-meter.js`가 기찻길과 기타 그리기를 표시한다. 실폰에서 수정 전후 FPS와 발열을 다시 확인해야 한다.

### 2026-12-10 — 모바일 건물 렌더링 수정 공개 반영
- 사용자 승인 후 PR #12의 검수된 커밋 213ffbf·a03f358을 GitHub main에 병합했다. 병합 커밋은 077082acdefd5e5a017bc2dbc7af551b2335d332이다. 기본 작업 폴더의 미완료 변경은 건드리지 않았다.
- 별도 검수 에이전트가 390×844 DPR 3 Chromium 터치 모의에서 목장 입장·풀밭 이동·카메라 회전·공방 출입·복귀를 직접 확인했다. WebGL 화면 가림과 성능 패널에 이상이 없고 JavaScript 오류는 없었다. 전체 npm test도 통과했다.
- GitHub Pages 실행 48488421784의 빌드와 배포가 성공했다. 공개 주소의 index.html, app.js, game/frame-meter.js, render/buildings-three.js가 병합한 파일과 일치하는 것을 줄바꿈 정규화 후 확인했다. 공개 게임에서 새 기찻길/기타 그리기 측정 항목을 제공한다.
- 실제 휴대폰에서 수정 후 FPS·배율·긴 프레임·발열은 아직 미측정이다. 같은 브라우저와 목장 전경 이동 경로로 기존 14.5 FPS 표본과 비교하고, 30 FPS 미달 시 새 기찻길/기타 항목에서 가장 큰 비용을 먼저 조사한다.

### 2026-12-10 — 휴대폰용 거리별 렌더링 A/B 비교판
- 요청은 본 게임을 보존한 채 같은 장면에서 최적화 효과를 확인하는 것이다. origin/main cef2fd0e3c446b87e32142e1a3177bdb829c04a8 → codex/ranch-lod-comparison 5084800ab5aaaec6c63ecff9b360fc7ba1139e5a. 기존 dist 파일 변경 없이 dist/compare/만 추가했다. 공개 확인은 별도 작업 일지 참조.
- 수동 슬라이더와 A·B 모드, 자동 66초씩 목장 입장 30초·공방 접근 16초·360° 회전 10초·숲길 10초. 창 크기 변경·화면 이탈 시 비교를 중단한다. 초기 공방 준비가 끝난 뒤부터 측정하며 다운로드 시간은 제외한다. 실험판은 맑은 낮·배율 1, 무음, 임시 저장을 사용한다. 장면은 경로 재생 방식이며 숲길로 장면 전환한다. 기기 캐시와 발열 영향을 보려면 순서 바꿔 재검사한다.
- dist/compare/lod.js의 houses가 축사·닭장·숙소·공방을 등록한다. 중거리 간이 모델은 건물 규격을 이용하며 공방은 원본과 원본 그림을 사용한다. 먼 그림은 시점에 따라 갱신하고 가림용 모델은 단순화한다. 철도는 분할 경계로 화면 밖을 판별한다. 원본 자원의 지역별 해제는 포함하지 않는다. 간판·창틀 및 가림 경계는 원본과 차이가 있다. 실험을 새 버전에 맞출 때 node comparison/build.mjs로 scene.html, scene.js, buildings.js만 다시 만들고 차이와 해당 경로를 확인한다.
- npm test 통과. tests/ranch-comparison.mjs에서 경로·화면 경계·통계 검사. 별도 검수자 390×844 DPR 3 Chromium 모의에서 수동 전환·장면 이동·시작·중단·복귀 확인, 초기판 자동 완주 후 수정판 공방 화질 재검수. 수정판 132초 자동 완주·역순 시작·중단 직접 확인. SwiftShader 모의 1회 이동 FPS A 6.0 / B 7.1, 60ms 초과 95 / 93%, CPU 그리기 27.9 / 17.0ms, 건물·철도 제출 삼각형 64,839 / 32,247개. 다른 검사 동시 실행이 있어 성능 확정 자료로 사용하지 않는다. 목표 30 FPS·긴 프레임 5% 미만 미달. 실폰과 장시간 발열 미검수.
- 버전 고정 미리보기 후보(실행 미확인) https://raw.githack.com/kimsrain3-rgb/sheep-ranch/cef2fd0e3c446b87e32142e1a3177bdb829c04a8/dist/index.html 및 https://raw.githack.com/kimsrain3-rgb/sheep-ranch/5084800ab5aaaec6c63ecff9b360fc7ba1139e5a/dist/compare/index.html . 실제 테스트 주소는 GitHub Pages의 /sheep-ranch/compare/ 이다.

### 2026-12-10 — 동일 규모 A/B/C-1 야외 렌더링 비교
- 사용자 요청은 게임의 수량을 줄이지 않고 GPU 통합 효과를 확인하는 것이다. origin/main ab4db17ebca304e13c532b6f23ce4ab235742c02 기준, codex/ranch-c1-gpu. /c1/만 새로 공개하도록 승인받았다. 기존 본 게임과 /compare/ 파일은 유지한다. C-2~4 대량 확장 실험은 진행하지 않았다.
- 비교판은 dist/c1/index.html과 panel.js에서 수동 슬라이더, A 기존·B 거리별·C 통합 자동 측정, 역순 재검사를 제공한다. 각 66초(입장 30초, 공방 접근 16초, 회전 10초, 숲 10초). 맑은 낮, 배율 1, 무음, 임시 저장이다. 장면 준비 시간은 iframe이 준비될 때까지 별도 표시하며 모든 이미지의 디코딩 완료나 최초 네트워크 다운로드 시간을 의미하지 않는다. 입장 직후 프레임과 이동 평균, 60ms 초과 비율, 동기 그리기 시간, 캐시 재사용을 반영한 건물·철도의 제출 삼각형을 비교한다. 목표는 이동 30 FPS 이상 및 긴 프레임 5% 미만이다.
- 실게임 생성값은 양 57마리(성체 45, 새끼 12), 닭 10마리, 개 2마리, 자작나무 194, 전나무 105, 초원 나무 98, 풀꽃 2,229개다. 모드별 해당 수량을 검사한다. 화면 밖은 그리지 않아도 원본 시뮬레이션은 유지한다. 이동 타이밍과 날씨, 카메라는 동일하되 기존 dt 상한으로 FPS별 동물 상태의 진행에는 차이가 생길 수 있다. 세 모드 공통으로 motion.js의 실제 경로 길이에 보행 컷을 맞추고 공방 뒤에서 카메라가 지붕과 겹치지 않게 거리를 줄인다. 예전 /compare/ 결과와는 회전 조건이 다르다.
- comparison/build-c1.mjs는 /compare/에서 격리된 scene.js, scene.html, buildings.js를 생성한다. 기존 비교판이 변경되면 node comparison/build-c1.mjs 후 diff와 세 모드를 다시 확인한다. C는 outdoor.js에서 기존 건물과 동작하는 캐릭터 그림을 같은 깊이 버퍼에 배치한다. 캐릭터는 기존 그림 함수를 재사용해 매 프레임 작은 캔버스 묶음에 그린 뒤 GPU로 전달한다. 거리별 건물 선택은 기존 compare/lod.js를 공용으로 쓴다. 먼 건물 그림 교체 시 원본을 별도 렌더링한다. 바닥·하늘·일부 그림자 및 배경은 여전히 Canvas다.
- grove.js에서 원본 식생 등록 코드로 정적 식물 3,447개를 16단위 구역에 넣고, meadow.js에서 풀꽃을 12단위 구역으로 나눈다. batch.js는 같은 그림의 위치와 크기를 GPU 인스턴스로 처리한다. 새 식생을 추가할 때 해당 등록 경로 및 그림 범위와 검수용 수량도 확인한다. 동적 그림은 페이지를 재사용하며 장면을 교체할 때 자원을 해제한다. 지역별 원본 파일 로딩·회수와 동물 AI 공간 분할은 아직 없다. 10배 확장 전에 전체 구역 순회·동적 그림 업로드·장시간 메모리와 재방문 발열을 재검증한다.
- 검사는 npm test, node tests/ranch-c1.mjs, node tests/ranch-c1-panel.mjs로 실행한다. 별도 검수자 Chromium SwiftShader 360×643 DPR 3 터치 모의에서 모드 전환, 목장, 공방, 회전, 숲, 자동 시작과 중단을 확인했다. 지붕 가림 보정 후 A/B/C 20.95초와 인접 구간을 다시 확인했다. 먼 나무와 꽃은 약간 더 어둡고 부드럽게 보인다. 실제 휴대폰, 장시간 발열과 여러 기종 검수는 남아 있다.
- 코드 f27b606fbb1e8f533d219b034a187d0f1996f9a2. 198초 완주와 역순 재검사 시작 및 중단 확인. 360×643 DPR 3 PC SwiftShader A/B/C 순서 이동 평균 7.3/7.8/13.2 FPS, 60ms 초과 87.8/86.2/71.3%, CPU 그리기 21.1/14.7/6.3ms. 입장 5.0/5.0/9.8 FPS, 숲길 5.9/6.4/9.0 FPS로 모의 목표 미달. 공방 가림과 결과창 완료 판정 수정 후 재측정한 값이다. 배포 결과는 노션 작업 일지에서 확인한다.
- 고정 미리보기 후보(실행 미확인) https://raw.githack.com/kimsrain3-rgb/sheep-ranch/ab4db17ebca304e13c532b6f23ce4ab235742c02/dist/compare/index.html 및 https://raw.githack.com/kimsrain3-rgb/sheep-ranch/f27b606fbb1e8f533d219b034a187d0f1996f9a2/dist/c1/index.html .

### 2026-12-14 — 민트 Tripo 3D 보행 비교

- preview/mint-tripo-walk-1214에 로컬 구현과 GitHub 저장 완료. 공개 미배포. ?mint=tripo에서 78관절 민트의 정지·걷기와 기존 모습 전환. 앉기·돌봄은 기존 캐릭터. Chromium PC 키 이동과 전환, 8방향 렌더링, npm test 44개 및 별도 보행 검사 통과. 실폰·성능 비교·전체 상호작용 검수 전.
- main 87cb110 기준. dist/visitor.js, dist/render/tripo-preview.js 및 tripo-painter.js, dist/assets/mint-tripo.glb, tests/tripo-walk.mjs. Tripo 걷기의 전진값을 빼고 치맛단 관절 가중치와 발끝 잘림을 수정. 원래 의상 설정을 저장하거나 덮어쓰지 않는다.
- 로컬 Chromium 960×640 SwiftShader에서 오른쪽 방향키, 비교 버튼과 복귀 확인. 다운로드용 HTML은 목동 서버 API 미연결. 고정 링크의 실제 게임 실행과 실폰 FPS, 문·계단·동물 앞뒤 충돌, 별도 배포 검수는 남음. 노션 기록 확인 완료.
- 이전 87cb1107323853e13ec6e742540a8c83c68f3533 https://raw.githack.com/kimsrain3-rgb/sheep-ranch/87cb1107323853e13ec6e742540a8c83c68f3533/dist/index.html
- 이후 af67995ab69012bf3b1488949f2f3591a58dc759 https://raw.githack.com/kimsrain3-rgb/sheep-ranch/af67995ab69012bf3b1488949f2f3591a58dc759/dist/index.html?mint=tripo

### 2026-12-14 — 내 모습에서 민트 3D 선택 미리보기

- 최신 main 87cb110 기준. feature/mint-tripo-choice에 저장, 로컬 미리보기만 적용. 공개 배포 없음. ?mint=tripo 첫 입장 시 민트 3D. 본게임과 별도로 선택을 저장하고, 앉기·돌봄에는 손그림 사용. npm test 45개 통과.
- dist/avatar-panel.js, game/visitor-appearance.js, index.html, style.css, visitor.js, render/mint-visitor.js, render/tripo-model.js, render/tripo-painter.js와 tests/tripo-walk.mjs 변경. 기존 비교 버튼은 내 모습 메뉴로 통합. 로딩 시 대기 화면과 실패 시 손그림 대체.
- PC Chromium SwiftShader 960×640 및 별도 검수 680×460. 민트 자동 선택, D키 보행, 기존 2D 복귀, 본게임 밀짚모자 저장값 격리 확인. 실폰, 성능 전후 비교, 동물 밀집·출입·돌봄 실플레이 미검수. 다운로드본은 목동 서버 API 미연결.
- 외부 고정 링크는 브라우저 응답 오류로 실행 미확인. 로컬 HTML 검수 완료.
- 본게임 기준 87cb1107323853e13ec6e742540a8c83c68f3533 https://raw.githack.com/kimsrain3-rgb/sheep-ranch/87cb1107323853e13ec6e742540a8c83c68f3533/dist/index.html
- 이전 비교판 b57a7c399d757dee574625b494b69a1d92975179
- 적용 후 669da60bbc14b1ae69fb730bff8d701e6ef33e1d https://raw.githack.com/kimsrain3-rgb/sheep-ranch/669da60bbc14b1ae69fb730bff8d701e6ef33e1d/dist/index.html?mint=tripo

### 2026-12-14 — 민트 3D 소매·머리 색 보정과 눈 깜빡임·양 쓰다듬기

- 로컬 수정 및 GitHub preview/mint-pet-clean 저장. 비공개 민트 미리보기만 갱신, 본게임 미배포. GLB는 그대로 두고 게임 재질에서 갈색 소매 띠와 머리 명암을 완화. 눈 감기와 양 쓰다듬기를 3D로 구현. 앉기·먹이 주기는 손그림 유지.
- 기준 main 87cb110, 이전 1cb2f0a159c71b429202b7d26dd4cb58c97ad630 https://raw.githack.com/kimsrain3-rgb/sheep-ranch/1cb2f0a159c71b429202b7d26dd4cb58c97ad630/dist/index.html?mint=tripo
- 이후 837637f4049922d4e035c47184b2fc4dc184421c https://raw.githack.com/kimsrain3-rgb/sheep-ranch/837637f4049922d4e035c47184b2fc4dc184421c/dist/index.html?mint=tripo
- dist/app.js, index.html, avatar-panel.js, visitor.js, game/mint-contact.js, render/interactions.js와 tripo 관련 모듈, tests/tripo-walk.mjs. 양의 볼 위치에 맞춰 3D 팔과 손을 배치하고 양이 앞에 있으면 같은 프레임의 손을 다시 표시.
- npm test 45개 통과. 마지막 손 가림 보정 후 접촉·외형 관련 검사 재통과. Chromium 680×460 별도 검수에서 성체 두 마리 클릭 후 볼·엉덩이 접촉과 복귀 확인. 방향별 머리, 눈, 양쪽 새끼 양은 렌더링 검사. 실폰·장시간 성능·새끼 양 실제 클릭은 미검수. 외부 고정 링크 게임 실행 미확인. 비공개 미리보기 https://mint-ranch-preview.kimsrain3.chatgpt.site 버전 appgver_07c2b145b1c08191892c56f907e4a4ec.

### 2026-12-14 — 민트 3D 열차 객실 착석과 휴대폰 미리보기

- preview/mint-train-seat 로컬 수정·GitHub 푸시 및 비공개 미리보기 갱신. 공개 저장소 고정 링크와 QR 별도 제공. main·본게임 미배포.
- 기준 main 87cb110, preview/mint-pet-clean 51eeb321c3cdd5403eb74eaa8770c19ec2e15b03 https://raw.githack.com/kimsrain3-rgb/sheep-ranch/51eeb321c3cdd5403eb74eaa8770c19ec2e15b03/dist/index.html?mint=tripo
- 이후 addb37efa08d1e70f748728eb49f615204aa4fd7 https://raw.githack.com/kimsrain3-rgb/sheep-ranch/addb37efa08d1e70f748728eb49f615204aa4fd7/dist/index.html?mint=tripo
- dist/visitor.js, render/tram-ride.js, tripo-model.js, tripo-painter.js, tripo-seat.js, avatar-panel.js, index.html, tests/tripo-walk.mjs. 객실 전용 다리·팔 자세와 깜빡임, 하차 시 관절 복원. 목장 앉기·먹이 주기는 기존 방식 유지.
- npm test 및 자세 회귀 검사 통과. Chromium 800×540·360×643 모의 승차, 창밖 보기와 복귀, 회전, 정지 시 눈 깜빡임 확인. 무릎 관통 수정 후 재확인. 손에 치마가 다소 당겨짐. 실제 한국 휴대폰·실기 성능 및 하차 후 전체 여정 미검수.
- https://mint-ranch-preview.kimsrain3.chatgpt.site 버전 appgver_5538e6cb52488191a568cf4d56209c3c 비공개 유지, 익명 401 확인. 외부 고정 주소 전후 HTML과 수정본 모듈·GLB HTTP 200, 브라우저는 Open the page 안내 표시. 수정본은 모바일 모의 브라우저에서 이 안내를 누른 뒤 GLB 200과 시작 버튼 터치 확인. 이전 버전 브라우저 실행 미확인. 목동 상태 API 404.

### 2026-12-14 — PC 이동 지연 비교 측정

- preview/mint-train-seat 미리보기 진단만 수행. 게임 설정 변경 및 본게임 배포 없음.
- addb37efa08d1e70f748728eb49f615204aa4fd7 Chromium SwiftShader 960×640 배율 1, ?mint=tripo&perf=1. 같은 시작점에서 위 방향키. 1초 단위 표본 평균 정지 8.56 FPS, 보행 2D 4.74/4.52, 3D 4.34/4.28. 민트 WebGL 렌더·복사 구간 약 17~18ms. 전체 GPU 시간과 다름.
- 검사용 브라우저에서만 나무 레이어 생략 6.1 FPS, 건물 그리기 생략 6.83, 둘 다 생략 11.57. 이동 시 카메라 좌표로 건물 캐시 갱신. 60ms 이상의 프레임은 dt 상한으로 이동량도 감소. 사용자 PC GPU 및 실측은 미확인.

### 2026-12-14 — 숲을 향해 회전할 때 멈춤 수정과 뜨개공방 거리별 측정

- preview/mint-forest-turn 로컬 수정·GitHub 푸시 및 민트 비공개 미리보기 갱신. 본게임 미배포. 외부 여우 이미지 읽기 실패가 게임을 멈추지 않게 수정.
- main 87cb110, 작업 기준 ac3b2c990d4df951fa308d1650057c10cf15f2de (코드 addb37efa08d1e70f748728eb49f615204aa4fd7) https://raw.githack.com/kimsrain3-rgb/sheep-ranch/addb37efa08d1e70f748728eb49f615204aa4fd7/dist/index.html?mint=tripo
- 수정 10caf4e9875b95c6e442ae5333e96d0133a5aa7f https://raw.githack.com/kimsrain3-rgb/sheep-ranch/10caf4e9875b95c6e442ae5333e96d0133a5aa7f/dist/index.html?mint=tripo · 비공개 https://mint-ranch-preview.kimsrain3.chatgpt.site 버전 appgver_a8eb1b20930c819186b77c4e4975dc66.
- dist/render/fir-grove.js 여우 시트에 익명 CORS 적용, 허용 시 기존 채도 75%, 거부 시 원본 사용. dist/app.js 및 dist/index.html 캐시 갱신, tests/fir-grove.mjs에 정상·CORS 실패·픽셀 차단 검사. npm test 45개 통과.
- 모바일 Chromium 390×844 DPR2 이전 외부 이미지 301 모의 시 getImageData SecurityError 및 프레임 중단 재현. 별도 검수자가 수정본 301 허용·거부 모두 360도 터치 회전, 탭과 키 이동, 민트 표시 확인. 실제 휴대폰 미검수.
- 공방 진단은 이전 코드 SwiftShader, 배율 1, 줌 1.65, 피치 .18, x=8에서 프레임당 z +.12, 구간당 11개 간격. z=44에서 정면 11~11.2 FPS, 공방 레이어만 제외 21.3, 반대 방향 16.1. z=74 근접 9.4~10.3, 제외 18.9~23.6. 근접에서 회복되는 현상은 미재현. 공방 성능 변경 없음.
- 실제 외부 수정 주소 모바일 모의에서 여우 이미지 301→200, 터치 회전 5회 후 이동·민트 표시와 20초까지 프레임 갱신 확인. 마지막 이동 표본 7.6 FPS, 그리기 93.1ms 중 건물 57.4ms로 저속 구간 남음.

### 2026-12-14 — 시작 준비 화면 통합과 화면 밖 선로 그리기 생략

- preview/mint-start-rail 로컬 수정, GitHub 푸시 및 비공개 미리보기 갱신. main·본게임 미배포.
- main 87cb110, 기준 b851b6ae4a9326abc04ddfda4ef050721c648273 (게임 10caf4e9875b95c6e442ae5333e96d0133a5aa7f). 수정 0dac6fd2bdd9d3c10f5a4c1f376924277d5615b8 https://raw.githack.com/kimsrain3-rgb/sheep-ranch/0dac6fd2bdd9d3c10f5a4c1f376924277d5615b8/dist/index.html?mint=tripo&perf=1 · 비공개 https://mint-ranch-preview.kimsrain3.chatgpt.site appgver_c71796a58ecc81918c4ec7a51e2f9506.
- dist/index.html, avatar-panel.js, app.js에서 개별 준비창을 하나로 통합. 공방 12초·민트 15초 대기 한도 유지. dist/render/buildings-three.js에서 선로 삼각형을 구간별로 묶어 시야 밖이면 그리기 생략. tests/tram-station.mjs에 세로·가로 회전 검사 추가.
- npm test 45개 통과. 별도 검수 Chromium 390×844 DPR2 첫 방문·재입장 및 터치 시작 정상. 환영창이 떠 있으면 준비 문구가 가려짐. 역 터치 회전 8시점 선로 잘림 없음.
- 사용자 폰 기존 캡처 50초 6.8 FPS, 기찻길 59.8ms, 건물 37.8ms. 별도 SwiftShader 모의 360×593, 배율 1, 줌 1.65, x=0 z=8부터 공방 방향 36프레임 2회. 기찻길 4.8/4.2→0.1/0.1ms, FPS 5.80/6.94→6.34/5.67. 갱신 2.5/3.0→3.5/5.7, 그리기 128.3/101.9→123.8/140.2, 기타 33.3/26.5→32.9/35.0ms. 모두 60ms 초과. CPU 구간이며 전체 GPU 시간과 다름. 병행 작업 영향 가능. 30FPS 미달, 건물 비용과 실폰 재검수 남음.
- 외부 고정 링크 시작 터치 및 준비창 1개 숨김 확인. 8초 시점 3.8 FPS, 건물 147.5ms. 목동 상태 API 404.

### 2026-12-14 — 새 채팅과 미리보기의 야외 성능 인수인계

- 기준 `main@87cb110`. C-1은 `dist/c1/scene.js`의 C 모드에서 `dist/c1/outdoor.js`를 호출한다. 일반 플레이는 `dist/index.html` → `dist/app.js` → `paintWorldLayers()` 경로다. 민트 미리보기 `10caf4e`에서도 일반 플레이의 C-1 미연결을 확인했다. 새 브랜치에서는 이 기록의 커밋과 실제 실행 경로를 다시 대조한다.
- 사용자가 제공한 같은 휴대폰의 기존 2D C-1 비교 결과(정순/역순): Chrome 이동 47.0/46.6 FPS, 60ms 초과 0.2/0.2%. Edge 이동 56.7/53.4 FPS, 60ms 초과 0.0/0.2%. 일반 자유 플레이나 3D 주인공의 휴대폰 측정값은 별도다.
- 다음 통합 작업은 실제 자유 플레이에 공통 야외 렌더러를 연결하고 동일한 야외에서 2D·3D 전환, 공방 접근, 회전, 숲길, 실내 복귀를 확인하는 것이다. 이번 변경은 공통 지침과 기록에만 적용했다.

### 2026-12-14 — 민트 자유 플레이 C-1 통합과 양 쓰다듬기 팔 연결

- preview/mint-c1-play 로컬 수정·GitHub 푸시 및 민트 비공개 미리보기 갱신. main·본게임 미배포.
- 기준 main 505171b3b806ff7894d617f8a3e70c083baa8f21 및 preview/mint-start-rail 53cbcea6031c40954a8f8cc4eaf7cf9b0cfaf207. 작업 공간 /workspace/scratch/0eb315f595db/ranch.
- 이전 게임 0dac6fd2bdd9d3c10f5a4c1f376924277d5615b8 [이전 미리보기](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/0dac6fd2bdd9d3c10f5a4c1f376924277d5615b8/dist/index.html?mint=tripo&perf=1) 및 변경 후 2c72fcc75c485172dd1468ef522467d99fa89c32 [수정 미리보기](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/2c72fcc75c485172dd1468ef522467d99fa89c32/dist/index.html?mint=tripo&perf=1). 이전 게임은 로컬 비교, 새 링크는 모바일 모의 브라우저에서 걷기·360도 이상 회전 확인. 정적 링크의 /api/shepherd/status는 404. 비공개 사이트 appgver_159688c2370081918f1b4ccb46027ab2.
- dist/index.html, app.js, c1/outdoor.js 등에서 2D·3D 민트 미리보기 야외에 C-1 연결. 건물 공통 렌더러와 거리별 정밀도 사용, 실내와 WebGL 불가 시 기존 경로 유지. 성능판에 C-1 야외 통합 CPU 시간 표시. tripo-pet.js와 tripo-painter.js에서 양털 위 손목 주변만 덧그리던 처리를 소매 전체와 손의 3D 위치에 맞춰 수정. 얼굴·등 쪽 확인.
- npm test 45건, ranch-c1, ranch-c1-panel, tripo-walk, fir-grove 통과. 별도 Chromium 390×844 DPR2 터치 검수에서 메뉴 2D·3D 전환, 공방 출입, 열차 북극 왕복 후 야외 복귀·회전·보행 확인. 입구·역 위치와 승차 시작은 테스트로 설정. 하차 직후 각도에 따라 열차가 민트를 가림.
- Chromium SwiftShader 360×593 DPR2, mint=tripo&perf=1 동일 모의 경로 1회씩. 첫 30초 15.12→13.26 FPS, 60ms 초과 43.9→93.5%, 배율 1.75→1 양쪽 동일. 이후 배율 1 공방 방향 16초 7.68→10.30, 회전 10초 12.18→16.66, 숲 10초 7.23→11.73 FPS. 이동·회전 전체 8.80→12.47 FPS, 60ms 초과 91.5→77.3%. 마지막 30개 계측판 평균 CPU 갱신 2.3→2.5, 그리기 88.5→28.9, 기타 20.6→4.6ms. GPU 총시간과 다름. 초기 성능 악화 조사 필요. 30 FPS 미달, 실폰·재방문 반복·장시간 메모리 검수 남음.

### 2026-12-14 — 뜨개공방 중거리 흔들림 수정

- preview/mint-steady-workshop 로컬 수정 및 GitHub 푸시. 커밋 고정 미리보기만 갱신, main·본게임 미배포.
- /workspace/scratch/0eb315f595db/ranch 기준 preview/mint-c1-play e5e8598f83c0de416e8a4c6a1d17357a1f418c09. [이전 게임](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/2c72fcc75c485172dd1468ef522467d99fa89c32/dist/index.html?mint=tripo&perf=1) 2c72fcc75c485172dd1468ef522467d99fa89c32, [수정 게임](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/435a7e12a61922dcd9bd9ed48628574955362e63/dist/index.html?mint=tripo&perf=1) 435a7e12a61922dcd9bd9ed48628574955362e63.
- dist/compare/lod.js 및 dist/c1/outdoor.js에서 공방 이미지 원본과 화면 좌표 분리. 문 앞 지면을 기준으로 GPU에서 소수점 위치와 크기를 유지. 민트 자유 플레이 및 C-1 비교판 공통 경로, main 일반 플레이 변경 없음. docs/REGRESSIONS.md 및 tests/workshop-anchor.mjs 추가.
- npm test 46건, C-1 및 패널 검사 통과. 601개 왕복 좌표 검사. 360×593 동일 접근 경로 165프레임에서 문 앞 최대 투영 오차 계산값 1.38→0.01px 미만. 이전판 로컬 재생, 새 고정 주소 Chromium 390×844 DPR2 터치 회전 5회·걷기 C-1 확인. 정적 링크 목동 상태 API 기존 404.
- Chromium SwiftShader 360×593 DPR2 동일 경로 각 1회. 첫 30초 16.39→15.54 FPS, 60ms 초과 37.7→50%, 배율 둘 다 1.75→1. 이후 배율 1 공방 접근 12.72→13.09, 회전 20.50→20.83, 숲 10.86→9.29 FPS. 이동 평균 14.35→14.19 FPS, 60ms 초과 60→59.9%. 최근 30개 패널 평균 CPU 갱신 2.5→2.5, 그리기 24.5→25.7, 기타 3.4→3.8ms. 다른 검사 동시 실행 영향 가능. 30 FPS 미달, 실폰 체감과 재방문 반복은 미검수.

### 2026-12-14 — 뜨개공방 중거리 전환 보완

- 실폰에서 한 차례 튐 재보고. /workspace/scratch/0eb315f595db/ranch preview/mint-continuous-workshop 기준 1eb9567d33bf63b5697bcd7ef533cbde8411602c. [이전](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/435a7e12a61922dcd9bd9ed48628574955362e63/dist/index.html?mint=tripo&perf=1) 435a7e12a61922dcd9bd9ed48628574955362e63 → [수정](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/6723a68a54c33d2fab1a925335dacf3db36e5cb4/dist/index.html?mint=tripo&perf=1) 6723a68a54c33d2fab1a925335dacf3db36e5cb4. 로컬 수정·GitHub 푸시, main 및 본게임 미배포.
- dist/c1/outdoor.js 및 dist/compare/lod.js에서 C-1 야외 공방 사진 교체와 3D 전환을 제거하고 보이는 동안 동일 모델 사용. 민트 자유 플레이와 비교판 C 공통, 화면 밖 제외 유지. docs/REGRESSIONS.md와 tests/workshop-anchor.mjs 보강. npm test 46건과 C-1 검사 통과.
- 로컬 Chromium 488×668 접근 133프레임 전부 같은 3D 모델, 사진 0회. 새 고정 링크 390×844 DPR2 회전·이동 C-1 확인. 목동 상태 API 기존 404. 실폰 재검수 필요.
- SwiftShader 360×593 DPR2 기존 및 수정 각 1회. 첫 30초 15.65→11.77 FPS, 60ms 초과 49.5→98.9%, 배율 1.75→1. 이후 배율 1 공방 접근 15.18→10.32, 회전 18.80→18.33, 숲 11.55→7.28, 이동 평균 15.19→11.69 FPS, 60ms 초과 60.3→70.6%. 마지막 30개 패널 CPU 갱신 2.3→2.8, 그리기 22.5→27.0, 기타 3.3→4.1ms. 동시 검사 영향 가능. 30 FPS 미달, 원거리 3D 비용 및 실폰 반복 속도 확인 필요.

### 2026-12-14 — 바람목장 중간 준비 화면 제거

- preview/mint-direct-start 로컬 수정 및 GitHub 푸시. 본게임·main 미배포. 이전 공방 흔들림 해소 사용자 확인.
- /workspace/scratch/0eb315f595db/ranch 기준 preview/mint-continuous-workshop a832eaed14800efcaeb25e16905bb53196d5014d. [이전](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/6723a68a54c33d2fab1a925335dacf3db36e5cb4/dist/index.html?mint=tripo&perf=1) 6723a68a54c33d2fab1a925335dacf3db36e5cb4 → [수정](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/9f9dd3a53d67e6875e1e874d0d500e9a5e1fa2cc/dist/index.html?mint=tripo&perf=1) 9f9dd3a53d67e6875e1e874d0d500e9a5e1fa2cc.
- dist/index.html, dist/app.js에서 베이지색 준비 화면과 화면 해제 대기를 제거. 공방과 민트는 뒤에서 로드. 기존 환영 안내 및 다시 보지 않기 유지. 민트 C-1 야외 공방 연속 3D 유지. 본게임·자동 비교판 변경 없음.
- tests/direct-start.mjs 추가, npm test 47건 및 tripo-walk, ranch-c1 통과. 로컬 Chromium 390×844 DPR2 터치 모의에서 두 모델 요청을 지연시킨 채 환영 안내와 산책 시작, 준비 화면 부재 확인. 로딩 완료 후 C-1, 재방문 안내 생략 확인. 새 버전 실폰 미검수. 새 고정 주소에서 준비 화면 0개, 회전·보행 C-1 확인. 정적 링크 목동 상태 API 기존 404.

### 2026-12-14 — 민트 3D 대기 자세와 시선

- preview/mint-breathing 로컬 수정·GitHub 푸시. 준비 화면 제거 포함. main과 본게임 미배포.
- /workspace/scratch/0eb315f595db/ranch preview/mint-direct-start [이전](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/9f9dd3a53d67e6875e1e874d0d500e9a5e1fa2cc/dist/index.html?mint=tripo&perf=1) 9f9dd3a53d67e6875e1e874d0d500e9a5e1fa2cc → [수정](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/6a945913b153818f858ab76faaaedaaac7f29259/dist/index.html?mint=tripo&perf=1) 6a945913b153818f858ab76faaaedaaac7f29259.
- dist/render/tripo-idle.js 및 tripo-painter.js에서 서 있을 때만 허리·머리·양팔 관절을 움직여 호흡, 체중 이동, 좌우 시선과 눈 깜빡임을 표현. 12Hz 샘플 재사용 및 동작 전환 시 기본 자세 복구. 공방과 야외 C-1 유지. 일반 게임과 비교판 변경 없음.
- tests/tripo-idle.mjs 추가. npm test 48건 및 tripo-walk, ranch-c1 통과. 앞·뒤 모습과 15초 실제 모델 대기 애니메이션 확인. 새 고정 링크 Chromium 터치 모의 390×844 DPR2 준비 화면 없음, 카메라 회전·걷기 C-1 확인. 정적 사이트 목동 상태 404 기존. 실폰 미검수.
- SwiftShader 360×593 DPR2 동일 경로 각 1회. C-1 활성화 뒤 첫 30초 정지 10.87→9.59 FPS, 60ms 초과 모두 100%, 배율 1.75→1. 배율 1 공방 접근 10.45→11.83, 회전 19.44→19.38, 숲 9.84→9.74 FPS. 이동 평균 12.79→13.32 FPS, 60ms 초과 68.5→67.1%. 마지막 30개 패널 평균 CPU 갱신 2.3→2.3, 그리기 24.7→25.5, 기타 3.5→3.8ms. 동시 검사 영향 가능. 정지 속도 저하, 30 FPS 미달. 실폰 반복 측정 필요.

### 2026-12-14 — 민트 3D 및 C-1 본게임 통합

- 작업 경로 /workspace/scratch/0eb315f595db/ranch. 요청은 민트 대기 동작까지 확인한 미리보기의 본게임 반영. [배포 전](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/505171b3b806ff7894d617f8a3e70c083baa8f21/dist/index.html) 505171b3b806ff7894d617f8a3e70c083baa8f21 → [배포 버전](https://raw.githack.com/kimsrain3-rgb/sheep-ranch/4ff4832e91df210826af01a11332146d4958001e/dist/index.html) 4ff4832e91df210826af01a11332146d4958001e. [본게임](https://kimsrain3-rgb.github.io/sheep-ranch/?v=4ff4832e).
- 승인한 미리보기 6a945913b153818f858ab76faaaedaaac7f29259 및 작업 기록 4ac179d0610b2262564f229b4e39870e44b0630b 기반. release/mint-dec14에서 dist/game/visitor-appearance.js 기본값만 변경, 기존 외형 저장값 보존. dist/index.html 모듈 캐시 갱신 및 tests/tripo-walk.mjs 재방문 검사. C-1 자유 플레이와 비교판 C, 공방 연속 3D, 민트 걷기·대기·열차·쓰다듬기, 준비 화면 제거 포함.
- npm test 48건과 tripo-walk, ranch-c1, ranch-c1-panel 통과. 별도 검수 Chromium 390×844 DPR2 및 680×460에서 쿼리 없는 첫 실행, 2D·3D 저장 후 재방문, 정지·걷기·회전·양 교감·공방 출입·열차 복귀 확인. 입구·승차 위치 및 승차 시작은 테스트 설정. 하차 직후 시점에 따라 열차가 민트를 가리는 기존 현상 남음. 승인된 미리보기와 같은 렌더링 경로. 최종판 실제 휴대폰 성능 미검수.
- main 4ff4832e91df210826af01a11332146d4958001e 첫 Pages 빌드가 tests/tripo-walk.mjs의 외부 three 모듈 참조로 중단. 게임에 동봉한 Three.js로 검사하도록 수정 후 재배포. 공개 결과는 작업 일지에서 확인.

### 2026-12-14 — 블렌더 3D 민트 선택지 제거

- /workspace/scratch/0eb315f595db/ranch release/mint-two-options 기준 main dad9a5d1045110b169bc6fe38308dd00694eb7a0. 본게임과 비교판에서 손그림 2D·민트 3D만 제공. 기존 블렌더 저장값은 모자·가방을 유지해 민트 3D로 해석. 이전 모델은 archive/blender-mint에 보존.
- index.html, 두 scene.html, avatar-panel, visitor-appearance, visitor, interactions, tram-ride 변경. 이전 모델 로더 제거. tests/mint-model.mjs와 tripo-walk.mjs에서 메뉴·이전 설정 변환 검사 통과. C-1 야외 변경 없음. 공개 검수 및 배포 결과는 작업 일지에 기록.

### 2026-12-14 — 매번 민트 3D로 시작

- /workspace/scratch/0eb315f595db/ranch release/mint-on-entry 기준 main a7b6684e974db62b4633dbf5a954f06809c954bc. 요청에 따라 기존 설정이 손그림이거나 다른 차림이어도 새로 열면 민트 3D로 시작한다. 플레이 중 외형 선택은 유지하고 소품 설정은 별도 보존한다.
- dist/game/visitor-appearance.js 및 index.html 모듈 갱신. tests/visitor-appearance.mjs, tripo-walk.mjs, mint-model.mjs 재방문 검사 통과. 야외 C-1 및 모델 파일 그대로. 배포 상태는 작업 일지에 기록.
- 후속 검수에서 느린 미리보기 연결로 15초 뒤 모델이 도착하면 계속 손그림으로 남는 현상 재현. release/mint-late-load 기준 a57d10622e3317658bd92abb1ed9d98f76d822c2. dist/render/tripo-model.js의 시간 제한 제거 및 dist/index.html 캐시 갱신. 실제 로드 오류 시 손그림 대체 유지.
