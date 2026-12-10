"""The Cats exhibit uses team presentation excerpts and a redacted personal work index."""
from html import escape
import json
from pathlib import Path

MEDIA = "assets/cats-exhibit/"
ROOT = Path(__file__).resolve().parents[1]
RECORDS = json.loads((ROOT / "dist/data/cats-contributions.json").read_text())


def render_cats(data, *, img, text, work, metric, steps, choices, row, timeline, reader, details):
    d = data["cats"]
    source = "최종 발표용 편집 시연 v0.4 발췌 · 무음 · 참가자 표시 가림"
    def clip(key, poster, caption, timing):
        return (f'<figure class="cats-clip"><video controls playsinline muted preload="none" '
                f'aria-label="{escape(caption)}" poster="{MEDIA}{poster}.webp" src="{MEDIA}{key}.mp4"></video>'
                f'<img class="cats-video-fallback" src="{MEDIA}{poster}.webp" alt="{escape(caption)}" loading="lazy" hidden>'
                f'<p class="cats-video-error" role="status" hidden>시연 영상을 재생할 수 없어 대표 화면을 표시합니다.</p>'
                f'<figcaption>{escape(caption)} · {escape(source)} · {escape(timing)}</figcaption></figure>')

    def image(key, alt, caption):
        return '<figure class="cats-image">'+img(MEDIA+key+".webp",alt)+text(caption,"figcaption")+"</figure>"

    def section(title, body, css=""):
        return f'<section class="cats-section {css}"><h4>{escape(title)}</h4>{body}</section>'

    hero = ('<div class="cats-hero"><div>'
            + img(MEDIA+"logo.webp","야옹이는 못말려! 최종 발표 타이틀 로고","cats-logo")
            + '<h4>캐릭터의 역할을 플레이어의 행동으로</h4>'
            + '<p>간식과 장난감을 찾는 고양이, 이들을 내보내려는 수위. 캐릭터의 입장이 탐색과 추격의 리듬으로 드러나는 캐주얼 추격 게임입니다.</p>'
            + metric([(d["period"],"공식 팀 일정"),("Unity PC","최대 4인"),("팀장","메인 콘셉트·시나리오 기획")])
            + text(d["steps"][1]["body"]) + '</div>'
            + clip("intro","title","팀 완성작 20초 시연","00:08–00:22.5 발췌 + 타이틀 일러스트") + '</div>')

    origin = (image("dwarves","초기 티플링의 난쟁이 콘셉트","초기 티플링 · 발표 10쪽 콘셉트 일러스트")
              + '<h5>전문 역할과 개인 목표</h5><p>보석·화폐·소품·수집가 네 역할이 목표 전리품을 다르게 고릅니다. 다른 플레이어와 협력하거나 경쟁하며, AI 수위를 피해 탈출하는 상황을 설계했습니다.</p>'
              + steps(["역할별 진입","탐색·잠입","협력·경쟁","탈출"])
              + '<p class="credit">초기 시나리오 정의서 v0.7 · 역할·목표 설계서 v0.7 · 전체 기획서 v1.5.</p>')
    final = (image("cats-concept","최종 고양이와 간식의 콘셉트","최종 콘셉트 · 발표 19쪽 일러스트")
             + '<h5>간식을 찾는 고양이와 알레르기가 있는 수위</h5><p>도망치기 바쁜 고양이도 간식을 발견하면 선점할지 피할지 판단합니다. 수위는 순찰 경로에서 이들을 찾습니다. 발표에서 설명한 알레르기와 기침은 캐릭터 설정을 수위의 위치 정보로 연결하려는 기획 의도입니다.</p>'
             + steps(["욕망과 역할","탐색·순찰","선점·회피","추격의 긴장"]))
    concept = section("난쟁이의 탈출에서 고양이의 소동으로",
                      '<div class="cats-comparison"><div>'+origin+'</div><div>'+final+'</div></div>')

    milestones = [
        ("9/22–10/2","구상 · 콘셉트, 초기 시나리오와 역할·목표 설계"),
        ("10/6–10/23","M1 · AI 수위 정지와 탈출 도구 UI 부재로 탈출까지 검증하지 못함"),
        ("10/24–25","팀 4인 → 3인 재편. 서버·이동 동기화·맵 제작 기반 재사용"),
        ("10/26–11/6","M2 · 사람 수위, 필드 전리품, 추격·탐색 중심으로 클래식과 술래잡기 제작"),
        ("11/9–12/3","M3·폴리싱·발표 · 아이템전과 튜토리얼 추가, 테스트 피드백 반영")]
    production = section("팀이 재편된 뒤에도 추격과 탐색을 유지",
        '<div class="cats-production"><div>'+timeline([{"date":a,"text":b} for a,b in milestones])+'</div>'
        '<div class="editorial"><h5>무엇을 덜고 남겼는가</h5><p>AI 감시, 은닉과 퍼즐, 여러 조건을 잇는 탈출·정산을 줄였습니다. 사람이 수위를 맡고 전리품을 필드에 드러내, 발견 즉시 선점 또는 회피를 판단하게 했습니다.</p>'
        '<p><strong>조소연</strong> · 초기 콘셉트·시나리오·역할과 규칙을 설계하고, 팀장으로 전체 기획 검수와 일정·범위를 관리했습니다.</p>'
        '<p><strong>팀</strong> · 전환 결정과 서버·맵·게임 기능 구현, 최종 세 모드 완성은 공동 성과입니다.</p>'
        + image("guard","레이더를 든 최종 수위 콘셉트","플레이어 수위 · 발표 25쪽 콘셉트 일러스트")
        + '</div></div>')

    modes = [
        ("클래식","탐색 + 추격","classic","01:43–01:59","고양이는 탐색 → 획득 → 회피, 수위는 레이더 → 순찰 → 검거. 고양이 한 명이라도 개인 목표 점수를 채우면 고양이 팀이 승리합니다."),
        ("술래잡기","검거 + 역할 교대","tag","02:35–02:54","검거 → 교대 → 재추격. 잡힌 고양이가 다음 수위가 되며, 종료 시 수위로 보낸 시간이 가장 짧은 플레이어가 이깁니다."),
        ("아이템전","랜덤 상자 + 황금 캔 경쟁","item","03:38–03:58","모두 고양이로 참가합니다. 랜덤 상자와 맵 이벤트 속에서 아이템으로 상대를 견제하거나 득점을 이어가며 황금 캔 목표에 먼저 도달합니다.")
    ]
    selector = choices("modes","발표 시연의 세 가지 실제 게임 모드",[
        (row(label,goal),'<div class="cats-mode"><div><h5>'+label+'</h5>'+text(description)
         +text("팀 완성작 · 실제 플레이 화면이며, 발표 자막이 포함된 편집본입니다.","small")+'</div>'
         +clip(key,key,label+" 플레이",timing)+'</div>') for label,goal,key,timing,description in modes])
    play = section("한 화면에서 비교하는 세 가지 놀이",selector+
                   '<p class="credit">아이템전 기획은 메인 프로그래머의 기여입니다. 조소연의 범위는 전체 기획 검수·관리와 UI/UX 작업입니다.</p>',"cats-play")

    research = section("추격의 재미와 일방적인 도주를 구분",
         '<p>M2 설문 전체 응답은 18건입니다. 아래 분모는 각 문항에 답한 인원입니다.</p>'
         + metric([("14/15","발각 후 도주가 어려움"),("10/15","회피 성공 경험 0회"),("10/13","복귀 직후 재추격·재검거 경험")])
         +'<div class="cats-comparison"><p><strong>조소연</strong> · 설문을 설계하고 정량·서술 응답을 분석해 대응 기회와 정보 전달의 개선 지점을 정리했습니다.</p>'
         '<p><strong>팀</strong> · F키 회피, 컵 조작과 HUD 알림·점수·순위 피드백을 보완했습니다. M3에서 같은 지적이 반복되지 않았다는 것은 발표의 정성 관찰입니다.</p></div>')

    interface = section("HUD와 튜토리얼로 다음 행동을 전달",
       '<div class="cats-comparison"><div>'
       + image("event","최종 시연의 이벤트 HUD","시연 04:15 · 이벤트 HUD 화면")
       + '<h5>이벤트와 가독성</h5><p>이벤트 카드·행동 게이지·지속시간 태그 구현에 참여했습니다. HUD 불투명도 80%, 텍스트 100%, 레이더 1.5배, 점수 아이템 외곽선 1.5px·색상 50% 기준을 적용하고 아이템 가이드를 검수했습니다.</p></div><div>'
       + image("tutorial","최종 시연의 튜토리얼 연습 공간","시연 04:45 · 튜토리얼 화면")
       + '<h5>학습과 영어 현지화</h5><p>역할 선택, 연습 HUD, 체험과 도전 안내를 기획·인계했습니다. 11/16 튜토리얼 3종 진입의 Unity QA는 당시 미실행이며 이후 병합과 별개입니다. 영어 타이틀·번역 시스템·문자열을 검수했고, 당시 1,241개 한글 문자열 검사 범위에서 잔여 한글 0건을 기록했습니다.</p></div></div>'
       '<p class="credit">이미지는 최종 발표용 팀 시연입니다. 전후 비교나 단독 구현 증빙으로 사용하지 않습니다.</p>'
       )
    optional_modes = [
        ("이벤트 시연", clip("event","event","이벤트 HUD","04:05–04:24")),
        ("튜토리얼 시연", clip("tutorial","tutorial","튜토리얼 연습 장면","04:33–04:55")),
        ("설정 화면", image("settings","세부 경기 설정 화면","발표용 시연 01:03 · 커스텀 설정"))
    ]

    logs = []
    for group in RECORDS:
        entries = "".join(f'<li value="{i["order"]}"><span>{escape(i["period"])}</span><strong>{escape(i["title"])}</strong>'
                          f'<p>{escape(i["summary"])}</p></li>' for i in group["items"])
        logs.append((f'{group["category"]} · {len(group["items"])}개',f'<ol class="cats-log">{entries}</ol>'))
    history = section("개인 기여 전체 기록 · 33개 작업 묶음",
         '<p>팀 기간표의 11/21까지 병합 집계는 PR 105건(76+29), PR을 거치지 않은 직접 병합 6건은 별도입니다. '
         '11/18–20의 PR 6건·직접 병합 6건·커밋 20건은 별도 기록 범위이며 합산하지 않습니다. 병합은 실행 QA와 별개입니다.</p>'
         +reader("contribution","개인 기여 분야",logs),"cats-records")
    mode_panel = reader("cats-modes","게임 모드와 시연",[("게임 모드",play),*optional_modes])
    return work("cats",reader("cats","야옹이는 못말려! 열람",[
        ("개요",hero),("콘셉트 전환",concept),("제작 판단",production),("게임 모드",mode_panel),
        ("경험 개선",reader("cats-ux","플레이 경험 개선",[("플레이테스트 분석",research),("HUD·튜토리얼·현지화",interface)])),
        ("개인 기여",history),("게임 제작 및 모드 상세",details)
    ]))
