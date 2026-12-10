"""Render the V4 edition from the preserved V2 content and public link map."""
from html import escape as esc
from pathlib import Path
import json

DIST = Path(__file__).resolve().parents[1] / "dist"
DATA = json.loads((DIST / "data/content.json").read_text())
LINKS = json.loads((DIST / "data/v4-links.json").read_text())
ESSAYS = json.loads((DIST / "data/v41-essays.json").read_text())
STICKERS = {"who": "hotel", "cats": "cats", "dawn": "dawn", "tarot": "tarot",
            "bot": "bot", "story": "creative"}
TITLES = {key: DATA["creative" if key == "story" else key]["title"] for key in STICKERS}
CHAPTERS = dict(zip(("identity", "philosophy", "works", "creative", "professional", "player", "archive"),
                    DATA["global"]["chapters"]))


def img(path, alt="", cls="", eager=False):
    return f'<img src="{esc(path)}" alt="{esc(alt)}" class="{cls}" decoding="async" loading="{"eager" if eager else "lazy"}">'


def text(value, tag="p"):
    return f"<{tag}>{esc(value)}</{tag}>"


def link(label, href):
    external = ' target="_blank" rel="noopener noreferrer"' if href.startswith("https://") else ""
    return f'<a href="{esc(href)}"{external}>{esc(label)}</a>'


def docs(key):
    return '<div class="sources">' + "".join(link(*row) for row in LINKS[key]) + "</div>"


def sticker(name, eager=False):
    return img(f"assets/v4/{name}.png", "", "sticker", eager)


CHAPTER_MARKS = dict(zip(CHAPTERS, ("identity", "perspective", "hotel", "creative", "work", "game", "archive")))


def chapter(key, title, lead, body):
    locations = {"map": "월드맵", **CHAPTERS}
    stops = list(locations)
    position = stops.index(key)
    prior = stops[position - 1]
    previous = link("← " + locations[prior], "#" + prior)
    forward = stops[position + 1] if position + 1 < len(stops) else "map"
    following = link(locations[forward] + " →", "#" + forward)
    mark = img(f"assets/v4/{CHAPTER_MARKS[key]}.png", "", "chapter-mark")
    return f'''<section class="chapter" id="{key}" aria-labelledby="{key}-title">
      <header class="chapter-header"><div class="chapter-opening">
      <p class="eyebrow chapter-ribbon">{position:02d} / 07 · {CHAPTERS[key]}</p>
      <h2 id="{key}-title" tabindex="-1">{esc(title)}</h2><p>{esc(lead)}</p></div>
      {mark}</header>
      <div class="chapter-content">{body}</div>
      <nav class="journey-nav" aria-label="{CHAPTERS[key]} 이전과 다음">
        {previous}<span>{position:02d} / 07</span>{following}
      </nav></section>'''


def essay_library():
    readings = []
    for idx, essay in enumerate(ESSAYS, 1):
        prose = "".join(text(paragraph) for paragraph in essay["paragraphs"])
        readings.append(f'''<details class="essay" id="essay-{idx}">
          <summary><span><strong>{esc(essay["title"])}</strong><small>{esc(essay["summary"])}</small></span>
          <span class="essay-action" aria-hidden="true"></span></summary>
          <div class="essay-reader">{prose}<button type="button" data-close-essay hidden>원문 접기</button></div>
        </details>''')
    return '<section class="essay-library" aria-labelledby="essays-title"><h3 id="essays-title">나의 기획 이야기</h3><div class="essay-grid">' + "".join(readings) + "</div>"


def work(key, body):
    original = DATA["creative" if key == "story" else key]
    return f'''<article id="{key}" class="exhibit exhibit-{key}" aria-labelledby="{key}-title">
     <header class="exhibit-header">{sticker(STICKERS[key])}<div>
     <p class="eyebrow">{esc(original["type"])}</p><h3 id="{key}-title" tabindex="-1">{esc(TITLES[key])}</h3>
     <p>{esc(original["summary"])}</p></div></header>{body}{docs(key)}</article>'''


def choices(key, label, items, *, preview=False, default="", output_cls=""):
    """All states have semantic markup. The browser upgrades it to a single active panel."""
    options = []
    panels = []
    for i, (trigger, content) in enumerate(items):
        panel_id = f"{key}-info-{i}"
        options.append(f'<button type="button" aria-controls="{panel_id}" data-choice>{trigger}</button>')
        panels.append(f'<section id="{panel_id}" data-panel>{content}</section>')
    hint = f'<div data-default>{default}</div>' if preview else ""
    return (f'<div class="choices {"preview" if preview else "select"} {output_cls}" data-choices '
            f'data-preview="{str(preview).lower()}"><div class="options" role="group" aria-label="{esc(label)}">'
            + "".join(options) + '</div><div class="answers">' + hint + "".join(panels) + "</div></div>")


def disclosure(title, body):
    return f"<details><summary>{esc(title)}</summary><div>{body}</div></details>"


def row(label, sub="", visual=""):
    return visual + f"<strong>{esc(label)}</strong>" + (f"<small>{esc(sub)}</small>" if sub else "")


def metric(items):
    return '<dl class="metrics">' + "".join(f"<div><dt>{esc(b)}</dt><dd>{esc(a)}</dd></div>" for a,b in items) + "</dl>"


def definition(items):
    return '<dl class="definitions">' + "".join(f"<div><dt>{esc(a)}</dt><dd>{esc(b)}</dd></div>" for a,b in items) + "</dl>"


def steps(items):
    return '<ol class="flow">' + "".join(text(v,"li") for v in items) + "</ol>"


def timeline(entries):
    return '<ol class="timeline">' + "".join(f'<li>{text(x["date"],"strong")}{text(x["text"],"span")}</li>' for x in entries) + "</ol>"


def hero():
    regions = [
        ("identity", "identity", [], (3,6,23,39), (4,1,43,14)),
        ("philosophy", "perspective", [], (28,8,22,37), (52,5,44,14)),
        ("works", "", ["who","cats","dawn"], (53,3,44,46), (3,21,94,19)),
        ("creative", "", ["tarot","bot","story"], (53,53,44,44), (3,43,94,19)),
        ("professional","work",[],(35,56,17,40),(4,66,44,14)),
        ("player","game",[],(18,55,17,40),(52,70,44,14)),
        ("archive","archive",[],(1,54,17,41),(26,85,48,14))]
    nodes = []
    short = {"tarot":"타로 창작","bot":"콘셉트 봇"}
    for i,(key,icon,works,wide,tall) in enumerate(regions,1):
        style = ";".join(f"--{n}:{v}%" for n,v in zip(("x","y","w","h","mx","my","mw","mh"),wide+tall))
        label = f"{i:02d} · {CHAPTERS[key]}"
        if works:
            items = "".join(f'<a href="#{k}">{sticker(STICKERS[k],True)}<span>{esc(short.get(k,TITLES[k]))}</span></a>' for k in works)
            node = f'<a class="ribbon" href="#{key}">{label}</a><div class="map-items">{items}</div>'
        else:
            node = f'<a class="map-single" href="#{key}"><span class="ribbon">{label}</span>{sticker(icon,True)}</a>'
        nodes.append(f'<div class="region" style="{style}">{node}</div>')
    return f'''<section id="map" class="hero">
      <div class="hero-top"><div><p class="eyebrow">조소연 · 내러티브 기획자</p>
      <h1 tabindex="-1">세계를 탐사하는 즐거움에서 출발해,<br><span>플레이어가 머물고 싶은 세계를 만듭니다.</span></h1>
      <p>세계관 · 시나리오 · 캐릭터 · 퀘스트</p></div>
      <p>지도에서 관심 있는 작업을 고르거나, 아래로 스크롤해 전체 이야기를 살펴보세요.</p></div>
      <nav class="atlas" aria-label="월드맵">{"".join(nodes)}</nav>
      <a class="start" href="#identity">탐사 시작 ↓</a></section>'''


def identity():
    education = definition([
        ("계명대학교","2016.03–2023.08 · 디지펜 게임공학(프로그래밍)에서 게임모바일전공(기획)으로 전과. 자체 엔진 기반 C 프로젝트."),
        ("Unity 졸업과제","3인 팀장 및 기획. 개발·아트 소통 중재, 방향성과 일정 관리."),
        ("디벨로켓 게임 에듀","Unity 기반 스타트업 게임 개발자 양성 과정 · 2026.12 수료.")])
    career = timeline([
        {"date":"2023.04–2025.12","text":"엔가든 · 2년 9개월 소프트웨어 기획"},
        {"date":"2026.04","text":"Who Am I · 스크립터에서 메인 시나리오 라이터로 전환"},
        {"date":"2026.09–12","text":"야옹이는 못말려! · 팀장 및 메인 콘셉트 기획"}]) + link("실무와 개발 협업","#professional")
    skills = definition([("세계관 분석 및 확장","황금의 유산 · 콘셉트 봇"),("캐릭터 및 관계 설계","황금의 유산 · 자모타로"),
                         ("시나리오 설계 및 집필","Who Am I"),("퀘스트·유저 경험 설계","황금의 유산 · Who Am I"),
                         ("캐릭터 라이팅","Who Am I · 콘셉트 봇"),("게임 제작 및 개발 협업","Who Am I · 야옹이는 못말려!")])
    tools = definition([("문서","Word · Excel · PowerPoint · Google Docs"),("엔진","Unity · 개발 기획"),
                        ("설계","Figma · draw.io"),("데이터","Excel · Google Sheets"),("협업","GitHub"),
                        ("AI 활용","ChatGPT · Claude · 문서 작성과 양식 정리, 기획 내용 도식화, 바이브 코딩")])
    profile = '<div class="profile">' + img("assets/profile-cho-soyeon.jpg","조소연 프로필 사진") + '<div><h3>조소연</h3><p>게임 제작 · 콘텐츠 기획 · 라이팅</p></div></div>'
    facts = metric([("2개","팀 게임 제작"),("2년 9개월","기획 실무"),("약 3만 자","Who Am I 시나리오 집필")])
    panes = choices("profile","이력과 역량",[(row("학력·교육","계명대학교 · Unity 기반 교육"),education),
       (row("경력","엔가든 · 팀 게임 제작"),career),(row("핵심 역량","세계·인물 / 이야기·경험 / 구현·협업"),skills),
       (row("사용 도구","문서 · 엔진 · 설계 · 협업"),tools)],preview=True,
       default="<h3>이력과 역량</h3><p>항목을 가리키거나 선택하면 같은 자리에서 근거를 확인할 수 있어요.</p>")
    return chapter("identity","나는 어떤 기획자인가?","세계의 구조와 캐릭터의 욕망을 유저의 감정과 선택으로 연결하는 내러티브 기획자입니다.",
          '<div class="split identity-grid"><div>'+profile+facts+"<p>세계·인물, 이야기·경험, 구현·협업.</p>"+docs("identity")+"</div>"+panes+"</div>")


def philosophy():
    entries = [
        ("세계관","탐사와 선택으로 세계를 경험하게 합니다.","월드 오브 워크래프트에서 탐사한 낯선 장소가 살아 있는 공간처럼 느껴졌습니다. 플레이어가 행동할 이유를 만들고 관심과 애착이 이어지도록 설계합니다.","wow-reference.jpg","player",["세계관","인물·사건","행동·선택","플레이어 경험"]),
        ("시나리오","언제 무엇을 알게 할지 설계합니다.","《Who Am I》의 여섯 조사 공간에 단서를 나누고, NPC의 반응도 추론의 근거가 되도록 배치했습니다.","who-am-i-investigation.jpg","who",["정보 공개","NPC 반응","추론·공감","최종 판단"]),
        ("캐릭터","사회적 환경에서 결핍과 관계를 끌어냅니다.","『황금의 유산』 기획에서 펠루펠루족 인물이 지도자에게 약자의 관점을 전하게 해, 기존 역사를 유지하면서 공존의 개연성을 보강했습니다.","ff14-npc-study.png","dawn",["사회적 환경","결핍과 역할","행동·관계","인물의 선택"]),
        ("실무 기획","업무를 구현 가능한 구조로 정리합니다.","급식 물류에서 학교 공급가와 업체 간 유통가의 관계를 분석했습니다. 업체별 코드 통일을 제안했고 실제 개발에 반영됐습니다.",None,"professional",["문제 분석","요구 정의","명세·협업","검수·반영"])]
    example = [(row(label,summary),text(label,"h3")+text(body)+steps(flow)+(img("assets/"+im, label+" 근거 이미지","evidence") if im else "")+link("관련 사례 보기","#"+ref))
               for label,summary,body,im,ref,flow in entries]
    return chapter("philosophy","왜 게임 기획자인가","이야기를 전달하는 것을 넘어, 이야기를 경험하게 하는 일.",
      choices("view","네 가지 기획 관점",example,preview=True,output_cls="answer-split",
              default="<h3>플레이어 경험</h3>"+steps(entries[0][-1])+"<p>네 가지 관점은 실제 기획 경험으로 이어집니다.</p>")+essay_library())


def who():
    d=DATA["who"]; s=d["steps"]
    lines=choices("speaker","화자명과 정보 공개",[(row(x["speaker"]),text(x["speaker"],"strong")+text(x["text"])) for x in s[3]["dialogue"]],output_cls="speech")
    stage=img(s[3]["image"],"Who Am I 실제 호텔 객실 장면","exhibit-image")+lines+text(s[3]["source_locator"],"small")
    prose=text("언제 무엇을 알게 할 것인가","h4")+text(s[0]["body"])+text("실제 담당 업무","h4")+text(s[1]["body"])+text(s[4]["headline"],"h4")+text(s[4]["body"])
    more=disclosure(s[2]["headline"],timeline(s[2]["timeline"])+img(s[1]["image"],"시나리오 대본 제작 근거","evidence"))
    return work("who",metric([(d["period"],"제작 기간"),(d["team"],"제작 팀"),("메인 라이터","04.23 담당 전환")])+text(d["role"],"small")+f'<div class="split"><div>{stage}</div><div class="editorial">{prose}{more}</div></div>')


def cats():
    d=DATA["cats"]; s=d["steps"]
    image=img(d["hero"],"야옹이는 못말려 실제 타이틀","exhibit-image")
    lanes="".join(text(x["actor"],"h4")+steps(x["steps"]) for x in s[3]["lanes"])
    modes=choices("modes","실제 모드별 HUD",[(row(m["label"],m["desc"]),img(m["image"],m["label"]+" 실제 플레이 HUD","exhibit-image")+text(m["desc"])) for m in s[4]["modes"]])
    left=image+lanes+text(s[3]["headline"],"h4")+text(s[3]["body"])
    right=text("실제 담당 업무","h4")+text(s[1]["headline"])+text(s[1]["body"])+text(s[4]["headline"],"h4")+modes+disclosure(s[2]["headline"],timeline(s[2]["timeline"]))
    return work("cats",metric([(d["period"],"제작 기간"),(d["team"],"제작 팀"),("팀장","메인 콘셉트 기획")])+f'<div class="split"><div>{left}</div><div>{right}</div></div>')


def dawn():
    d=DATA["dawn"]
    people=[]
    for c in d["characters"]:
        name=c["name"]
        lines="".join(text(line["text"],"blockquote")+text(line["scene"],"small") for line in c["lines"])
        people.append((row(name,c["role"],img("assets/v4/"+Path(c["image"]).name,"","standing")),text(c["function"],"h4")+text(c["trait"])+lines))
    stage=choices("cast","챠이챠와 칼라",people,output_cls="dawn-stage")
    quests=[]
    for q in d["quest"]:
        quests.append(text(q["n"]+" · "+q["action"],"h4")+definition([(label,q.get(key,"") or "기록 없음") for label,key in
                    [("해금","unlock"),("관계 변화","relationship"),("호칭","greeting"),("보상","reward")]]))
    copy=text(d["headline"],"h4")+definition([(a["issue"],a["scope"]) for a in d["analysis"]])
    copy+=text("세 차례의 연계 퀘스트","h4")+steps([q["action"] for q in d["quest"]])
    copy+=disclosure("퀘스트 수락 · 관계 변화와 보상",''.join(quests))
    return work("dawn",f'<div class="split"><div>{stage}<p class="credit">기획서의 GPT 생성 외형 예시를 투명화한 이미지 · 원문 13·17쪽.</p></div><div>{copy}</div></div>')


def tarot():
    d=DATA["tarot"]
    items=[]
    for c in d["cards"]:
        question=next(q["question"] for q in d["questions"] if q["label"]==c["position"])
        art=img("assets/v4/"+Path(c["image"]).name,"","tarot-art")
        items.append((row(c["title"],c["position"],art),text(question,"h4")+definition([("키워드",c["keyword"]),("창작 판단",c["result"])])))
    cards=choices("cards","가상 리딩 카드",items,output_cls="tarot-table")
    copy=text("캐릭터를 읽는 일곱 관점","h4")+definition([(q["label"],q["question"]) for q in d["questions"]])
    copy+=img("assets/tarot-site-spreads.jpg","자모타로 실제 작업 화면","evidence")+steps(d["flow"])
    return work("tarot",metric([(x["value"],x["label"]) for x in d["stats"]])+f'<div class="split"><div>{cards}<p class="credit">{esc(d["example_label"])}</p></div><div>{copy}</div></div>')


def bot():
    d=DATA["bot"]; items=[]
    av={"researcher":"avatar-wckd","griever":"avatar-griever"}
    for s in d["scenes"]:
        messages=[]
        for m in s["messages"]:
            if m["kind"]=="tweet":
                continue
            avatar=av.get(m["avatar_key"])
            icon=img(f"assets/v4/{avatar}.png","") if avatar else ""
            messages.append(f'<li class="chat-{esc(m["kind"])}">{icon}<div>{text(m["speaker"],"strong")}{text(m["text"])}</div></li>')
        items.append((row(s["title"]),'<ol class="chat">'+"".join(messages)+"</ol>"))
    timeline_ui=choices("bot-scene","콘셉트 봇의 두 장면",items,output_cls="bot-stage")
    proof=img(d["background"],"미로 배경 · 포트폴리오 수록 이미지","exhibit-image")+text("하나의 계정, 서로 다른 목소리","h4")
    proof+=text("한 조직의 확신, 피로와 윤리적 갈등을 익명 연구원들의 서로 다른 대사로 표현했습니다.")
    actual_post=next(m["text"] for scene in d["scenes"] for m in scene["messages"] if m["kind"]=="tweet")
    proof+=f'<aside class="sns">{img("assets/v4/avatar-wckd.png","W.C.K.D. 공통 인장")}{text("SNS 피드","strong")}{text(actual_post)}</aside>'
    proof+=disclosure("등장 인물과 관점",definition([(c["name"]+" · "+c["role"],c["stance"]) for c in d["cast"]]))
    return work("bot",f'<div class="split"><div>{timeline_ui}<p class="credit">사람이 집필한 연재 기록의 서로 다른 게시 시점과 사용자 지정 대사를 재구성한 장면입니다. 연구원은 같은 W.C.K.D. 인장을 사용합니다.</p></div><div>{proof}</div></div>')


def story():
    d=DATA["creative"]
    chars=choices("story-cast","인물별 기획 기여",[
        (row(c["name"],c["tag"],img("assets/v4/"+Path(c["image"]).name,"","standing")),text(c["name"]+" · "+c["tag"],"h4")+text(c["role"])) for c in d["characters"]],output_cls="story-stage")
    common='<div id="common-story">'+''.join(text(c["title"],"h4")+text(c["body"]) for c in d["cases"])
    common+=disclosure("공통 관계도와 사건 흐름",img(d["relationship"],"라다·아라트·파파리모의 공통 관계도","diagram")+img(d["events"],"동료 루트의 사건 흐름","diagram")+link("관계도·사건 원문 PDF",LINKS["story"][0][1]))+"</div>"
    return work("story",f'<div class="split"><div>{chars}<p class="credit">표시 이미지 · 기획자가 직접 그린 캐릭터 콘셉트 및 분위기 참고 이미지. PDF의 의뢰 작화와 별개입니다.</p></div>{common}</div>')


def gallery(keys, images=None):
    nodes=[]
    for i,key in enumerate(keys):
        original=DATA["creative" if key=="story" else key]
        art=img("assets/"+images[i],"","teaser-image") if images else sticker(STICKERS[key])
        nodes.append(f'<a href="#{key}">{art}<strong>{esc(TITLES[key])}</strong><small>{esc(original["type"])}</small></a>')
    return '<div class="gallery">'+"".join(nodes)+"</div>"


def professional():
    d=DATA["professional"]
    roles=["의료용 기능성 게임 및 앱 · 메인 기획","의료 관련 소프트웨어 · 메인 기획","의료용 기능성 게임 · 캐릭터 스크립트 및 빌딩 기획","업무 시스템 · 서브 기획 · 최종관리자·중간관리자·일반사용자별 앱 세부 콘텐츠 기획","사용자 콘텐츠 · 메인 기획","의료 관련 소프트웨어 · 메인 기획","업무 분석과 개선 제안"]
    case=text("대표 사례 · 급식 물류 시스템 역기획","h3")+steps(["학교 공급가","업체 간 유통가","업체별 코드 통일","가격 연동"])+definition([(label,d["case"][k]) for label,k in [("기존 업무","problem"),("분석 자료","evidence"),("개선 제안","decision"),("결과","result")]])
    focal="<h3>2년 9개월 · 7개 프로젝트</h3>"+choices("work-records","프로젝트 실제 담당",[(row(project,role),text(project,"h4")+text(role)+link("엔가든 상세 사례","study/professional.html")) for project,role in zip(d["projects"],roles)],preview=True,default="<p>프로젝트별 역할을 선택해 확인할 수 있습니다.</p>")
    return chapter("professional",d["headline"],d["title"]+" · "+d["period"]+" · 요구사항 분석, 기능 명세 및 개발 협업",f'<div class="split"><div>{focal}</div><div class="editorial">{case}{link("실무 기록","study/professional.html")}</div></div>')


def player():
    d=DATA["experience"]
    specifics={
      "게임 분석":("세계관과 공간 · 선택과 분기 · 시스템과 서사 · 비언어적 연출","study/game-log.html"),
      "TRPG":("Roll20 1,244시간 · 마스터링 74개. 1:1은 인물과 관계, 다인은 공동 사건을 중심으로 진행했습니다.","study/trpg.html"),
      "MMORPG":("고난도 전투, 제작과 채집, 특수 필드, 전 직업 육성, 커뮤니티와 세계관 분석.","study/game-experience.html#mmorpg"),
      "48인 레이드 운영":("2025.05 공대장. 공대원에게 통합관리 시트 제작을 요청하고, 최종 검수 후 실제 운영에 활용했습니다.","study/game-experience.html#raid")}
    records=[]
    for x in d["items"]:
        label=x["label"];desc,href=specifics[label]
        records.append((row(label,x["proof"]),img(x["image"],label+" 관련 기존 이미지","evidence")+text(desc)+link("관련 경험 상세",href)))
    raid=img("assets/raid-original.jpg","48인 레이드 기념 장면","evidence")+"<h3>48인 레이드 운영</h3>"+steps([f"{x} 파티 · 8명" for x in "ABCDEF"])+text(specifics["48인 레이드 운영"][0])
    return chapter("player",d["title"],"게임을 분석하고, TRPG를 진행하고, 여러 사람이 참여하는 플레이를 운영했습니다.",
       choices("game-records","플레이 경험과 기획 역량",records,preview=True,output_cls="answer-split",default=raid))


def archive():
    boxes=[]
    thumbs={"who":("v4/who-0-pdf-first-page.png","Who Am I 시나리오 기획서 표지"),"cats":("cats.jpg","야옹이는 못말려 실제 타이틀"),"dawn":("v4/dawn-0-pdf-first-page.png","황금의 유산 기획서 표지")}
    for k in STICKERS:
        art=img("assets/"+thumbs[k][0],thumbs[k][1],"archive-image") if k in thumbs else sticker(STICKERS[k])
        badge = img(f"assets/v4/{STICKERS[k]}.png", "", "archive-badge") if k in thumbs else ""
        boxes.append(f'<article class="{"featured" if k in thumbs else ""}">{art}{badge}<h3>{esc(TITLES[k])}</h3>'+docs(k)+"</article>")
    for label,ref in [("엔가든 7개 프로젝트","study/professional.html"),("TRPG 세션과 진행","study/trpg.html"),("게임 경험·레이드","study/game-experience.html")]:
        boxes.append(f"<article>{text(label,'h3')}{link('기록 열기',ref)}</article>")
    return chapter("archive","포트폴리오 모아보기","대표 작업을 먼저 확인하고, 관심 있는 원본 자료를 바로 열 수 있습니다.",
           '<div class="archive-grid">'+"".join(boxes)+"</div>"+docs("identity")+docs("archive"))


def render():
    representative = chapter("works","게임을 만들고, 경험을 설계하다","팀 제작 두 편과 개인 콘텐츠 기획안입니다. 각 작업에서 어떤 결정을 내렸는지 살펴보세요.",
        gallery(["who","cats","dawn"],["who-am-i.jpg","cats.jpg","ff14-npc-study.png"])+who()+cats()+dawn())
    creative = chapter("creative","이야기를 만드는 서로 다른 방식","인물의 관계와 욕망에서 출발해 의뢰용 서사와 연재 콘텐츠를 만들었습니다.",
        gallery(["tarot","bot","story"])+tarot()+bot()+story())
    nav="".join(link(label,"#"+key) for key,label in CHAPTERS.items())
    body="\n".join([hero(),identity(),philosophy(),representative,creative,professional(),player(),archive()])
    return f'''<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>조소연 · 내러티브 기획자 포트폴리오</title>
<meta name="description" content="조소연의 게임 기획, 시나리오, 캐릭터와 퀘스트 포트폴리오">
<link rel="stylesheet" href="v4.css"><link rel="stylesheet" href="v41.css">
<script type="module" src="v4.js"></script><script type="module" src="v41.js"></script></head>
<body><a class="skip" href="#main">본문으로 이동</a>
<header class="site-head"><div><a class="brand" href="#map">조소연 <span>내러티브 기획자</span></a>
<nav class="chapter-links" aria-label="주제 이동">{nav}</nav>
<nav class="utility" aria-label="빠른 이동"><a href="#map">월드맵</a><a href="#archive">모아보기</a></nav></div></header>
<main id="main">{body}</main>
<a class="map-return" href="#map" aria-label="월드맵으로 돌아가기"><img src="assets/v4/compass.svg" alt=""><span>월드맵</span></a>
<footer><a href="#map">월드맵으로 돌아가기 ↑</a></footer>
</body></html>
'''


if __name__ == "__main__":
    (DIST / "index.html").write_text(render(), encoding="utf-8")
