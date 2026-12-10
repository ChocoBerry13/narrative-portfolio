"""Build V4.3 readers while keeping the original case pages addressable."""
from html import escape
from lxml import html


def reader(key, label, items, *, preview=False):
    controls, panels = [], []
    for index, (title, content) in enumerate(items):
        target = f"{key}-page-{index}"
        controls.append(
            f'<button type="button" data-read aria-controls="{target}">{escape(title)}</button>'
        )
        panels.append(f'<div id="{target}" data-reading-page>{content}</div>')
    motion = ' data-reader-preview' if preview else ''
    return (f'<div class="stage-reader" data-reader{motion}>'
            f'<div class="reading-options" role="group" aria-label="{escape(label)}">'
            + "".join(controls) + '</div><div class="reading-slot">' + "".join(panels)
            + '</div><div class="reading-nav" hidden>'
            '<button type="button" data-read-back>이전</button><span data-read-position aria-live="polite"></span>'
            '<button type="button" data-read-next>다음</button></div></div>')


def case_pages(dist, file, fragment=None):
    """Reuse the case article bodies, images, and references in the main-stage reader."""
    path = dist / 'study' / (file + '.html')
    main = html.parse(str(path)).xpath('//main')[0]
    articles = main.xpath('.//article[contains(concat(" ", normalize-space(@class), " "), " detail-panel ")]')
    if not articles:
        articles = [child for child in main if child.tag != 'header']
    if fragment:
        articles = [node for node in articles if node.get("id") == fragment]
    retained = html.Element('div', {'class': 'case-material'})
    for article in articles:
        article.attrib.pop('hidden', None)
        article.attrib.pop('data-panel', None)
        retained.append(article)
    for child in list(main):
        if not fragment and child.tag != 'header' and 'study-split' not in child.get('class', '') and child.getparent() is main:
            retained.append(child)
    for node in retained.iter():
        if node.get('id'):
            node.set('id', f"case-{file}-{node.get('id')}")
        for attr in ('src', 'href', 'poster', 'data-zoom'):
            url = node.get(attr, '')
            if url.startswith('../'):
                node.set(attr, url[3:])
            elif attr == 'href' and url.startswith('#'):
                node.set(attr, '#case-' + file + '-' + url[1:])
            elif attr == 'href' and url == 'perspectives.html#collaboration':
                node.set(attr, '#case-perspectives-collaboration')
    if file == 'game-log':
        table = retained.find('.//table')
        if table is not None:
            label = html.fromstring('<label class="game-filter">게임 제목·장르·키워드 검색 '
                                    '<input type="search" data-game-filter></label>')
            table.addprevious(label)
    return html.tostring(retained, encoding='unicode')
