const skillCases = [
  [['주어진 세계관을 분석하고 활용하는 힘', [['콘셉트 봇 연재 경험', '#bot']]],
   ['설득력 있는 캐릭터 설계와 관계 확장', [['사이퍼즈 신규 캐릭터 창작', '#proposal:jane']]]],
  [['개연성 있는 세계관 설계 및 시나리오 집필', [['Who Am I', '#who-design']]],
   ['캐릭터 대화와 퀘스트를 통한 유저 경험 설계', [['FF14 : 황금의 유산', '#dawn-quests'], ['Who Am I', '#who-design']]]],
  [['디자이너, 개발자가 활용할 수 있는 캐릭터 세부 설계', [['Who Am I', '#who'], ['콘셉트 봇', '#bot']]],
   ['다양한 프로그램 제작 및 개발 협업 경험', [['Who Am I', '#who'], ['야옹이는 못말려!', '#cats']]]]
];

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function icon(name) {
  const image = make('img', 'rev21-icon');
  image.src = `assets/editorial-rev21/icon-${name}.svg`;
  image.alt = '';
  return image;
}

const toolIcons = ['ai', 'document', 'engine', 'design', 'data', 'collab'];

function linkTo([text, href]) {
  const link = make('a', 'editorial-art editorial-document', text);
  link.href = href;
  return link;
}

export function mountEditorialIdentity(scene, profile, openEssay) {
  const header = scene.querySelector('.scene-head');
  const intro = make('section', 'editorial-profile');
  const portrait = scene.querySelector('.portrait');
  const photo = portrait.querySelector('.photo');
  const name = make('div', 'editorial-profile-name');
  name.append(portrait.querySelector('h3'), portrait.querySelector('p'), portrait.querySelector('small'));
  // 연락처 (사용자 요청 2026-12-14). 전화번호는 사용자 제공, 이메일은 원본 자기소개서에 공개된 주소
  const contact = make('address', 'editorial-profile-contact');
  const mail = make('a', '', 'shyiperian@gmail.com');
  mail.href = 'mailto:shyiperian@gmail.com';
  const phone = make('a', '', '010-8466-5617');
  phone.href = 'tel:01084665617';
  const links = make('span', 'editorial-contact-links');
  links.append(phone, mail);
  contact.append(links);
  name.append(contact);
  portrait.className = 'editorial-portrait';
  portrait.replaceChildren(photo, name);
  const stats = scene.querySelector('.metrics');
  const originalStats = [...stats.children];
  const career = originalStats[1];
  career.className = 'editorial-metric editorial-metric-link';
  career.removeAttribute('data-info');

  function metric(label, value, summary, control = make('div', 'editorial-metric')) {
    const stamp = make('span', 'editorial-stat');
    stamp.append(make('small', '', label), value);
    control.append(stamp, summary);
    return control;
  }

  function roleList() {
    const list = make('span', 'editorial-roles');
    for (const [work, role] of [['Who Am I', '메인 시나리오 라이터'], ['야옹이는 못말려!', '메인 컨셉 디자이너']]) {
      const line = make('span', 'editorial-role');
      line.append(make('b', '', work), make('span', '', role));
      list.append(line);
    }
    return list;
  }

  const teamCount = originalStats[0].querySelector('strong');
  teamCount.textContent = '2건';
  const writing = originalStats[2].querySelector('strong').textContent;
  const summary = make('span', '', `비주얼 노벨 시나리오 집필(Who Am I ${writing}), 콘텐츠 봇 연재, 타로 등 다양한 창작 경험`);
  const careerLength = career.querySelector('strong');
  career.replaceChildren();
  const history = make('div', 'editorial-experience');
  history.append(
    metric('게임 프로젝트 경험', teamCount, roleList()),
    metric('실무 경력', careerLength, make('span', '', '(주) 엔가든 IT 기업 재직 · 소프트웨어 기획'), career),
    metric('창작 경험', make('strong', '', '10년 이상'), summary)
  );
  intro.append(header.querySelector('h2'), portrait, header.querySelector('p'), history);

  const right = make('div', 'editorial-chapter');
  const tabs = make('div', 'editorial-chapter-tabs');
  const paper = make('div', 'editorial-chapter-paper');
  const content = make('div', 'editorial-chapter-content');
  const skillPanel = make('section', 'editorial-skill-panel');
  const historyPanel = make('section', 'editorial-history-panel');
  const skillTitle = make('h3', 'editorial-panel-title', '세 가지 기획 강점');
  const historyTitle = make('h3', 'editorial-panel-title', '이력과 사용 도구');
  skillPanel.append(skillTitle);
  historyPanel.append(historyTitle);

  const tabButtons = ['기획 역량', '이력과 도구'].map((label, index) => {
    const tab = make('button', 'editorial-chapter-tab', label);
    tab.type = 'button';
    const panel = [skillPanel, historyPanel][index];
    panel.id = `identity-chapter-${index}`;
    tab.setAttribute('aria-controls', panel.id);
    tab.addEventListener('click', () => switchChapter(index));
    tabs.append(tab);
    return tab;
  });
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', '자기소개 챕터');

  function switchChapter(index) {
    tabButtons.forEach((button, n) => button.setAttribute('aria-pressed', String(n === index)));
    skillPanel.hidden = index !== 0;
    historyPanel.hidden = index !== 1;
  }

  const cards = make('div', 'editorial-skill-cards');
  const evidence = make('div', 'editorial-evidence');
  const originalRows = [...scene.querySelectorAll('.skill-row')];
  const skillStickers = [];
  const skillButtons = originalRows.map((row, index) => {
    const card = make('button', 'editorial-skill');
    card.type = 'button';
    const words = row.querySelector('div');
    const illustration = row.querySelector('img');
    illustration.classList.remove('skill-illustration');
    skillStickers.push(illustration);
    card.append(illustration, words, make('span', 'editorial-caret', '›'));
    card.lastElementChild.setAttribute('aria-hidden', 'true');
    card.addEventListener('click', () => chooseSkill(card.getAttribute('aria-pressed') === 'true' ? -1 : index));
    cards.append(card);
    return card;
  });
  skillPanel.append(cards, evidence);

  function appendDetails(container, rows) {
    for (const [heading, text] of rows) {
      const row = make('div', 'editorial-detail');
      row.append(make('b', '', heading), make('span', '', text));
      container.append(row);
    }
  }

  function chooseSkill(index) {
    skillButtons.forEach((button, n) => {
      button.setAttribute('aria-pressed', String(n === index));
      button.lastElementChild.textContent = n === index ? '−' : '›';
    });
    if (index < 0) {
      evidence.replaceChildren(make('h4', '', '강점을 증명하는 포트폴리오 사례'), make('p', '', '강점을 선택하면 관련 사례로 바로 이동할 수 있습니다.'));
      return;
    }
    evidence.replaceChildren(make('h4', '', '강점을 증명하는 포트폴리오 사례'));
    const list = make('div', 'editorial-cases');
    for (const [claim, cases] of skillCases[index]) {
      const row = make('div', 'editorial-case');
      const links = make('div', 'editorial-case-links');
      links.append(...cases.map(linkTo));
      row.append(make('p', 'editorial-case-claim', claim), links);
      list.append(row);
    }
    evidence.append(list);
  }

  const filterKeys = ['education', 'career', 'skills', 'tools'];
  const filters = make('div', 'editorial-detail-tabs rev21-filters');
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', '이력 상세 분류');
  const filterBody = make('div', 'editorial-filter-body');
  const filterButtons = filterKeys.map(key => {
    const source = scene.querySelector(`.identity-nav [data-info="${key}"]`);
    const button = make('button', 'editorial-detail-tab rev21-label');
    button.append(icon(key), make('span', '', profile[key][0]));
    button.type = 'button';
    button.dataset.info = key;
    button.title = source.querySelector('small').textContent;
    button.addEventListener('click', () => chooseDetail(key));
    filters.append(button);
    return button;
  });
  historyPanel.append(filters, filterBody);

  function chooseDetail(key) {
    filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.info === key)));
    const [name, rows] = profile[key];
    filterBody.replaceChildren();
    if (key === 'education' || key === 'career') {
      const timeline = make('ol', 'editorial-timeline');
      timeline.setAttribute('aria-label', `${name} 연표`);
      for (const [date, text] of rows) {
        const event = make('li', 'editorial-timeline-event');
        const note = make('div', 'editorial-timeline-note');
        note.append(make('h4', '', date));
        const [organization, ...roles] = text.split(' · ');
        if (key === 'career' && roles.length) {
          note.append(make('strong', 'rev21-organization', organization), make('p', '', roles.join(' · ')));
        } else {
          note.append(make('p', '', text));
        }
        event.append(note);
        timeline.append(event);
      }
      filterBody.append(timeline);
      if (key === 'career') {
        const actions = make('div', 'editorial-actions');
        actions.append(linkTo(['실무와 개발 협업', '#professional']));
        filterBody.append(actions);
      }
    } else if (key === 'skills') {
      const groups = make('div', 'rev21-proof-groups');
      skillButtons.forEach((card, index) => {
        const group = make('section', 'rev21-proof-group');
        const heading = make('div', 'rev21-group-heading');
        heading.append(skillStickers[index].cloneNode(), make('h4', '', card.querySelector('b').textContent));
        group.append(heading);
        appendDetails(group, rows.slice(index * 2, index * 2 + 2));
        groups.append(group);
      });
      filterBody.append(groups);
    } else {
      const tools = make('div', 'rev21-tools');
      rows.forEach(([label, text], index) => {
        const tool = make('section', 'rev21-tool');
        const heading = make('div', 'rev21-group-heading');
        heading.append(icon(toolIcons[index]), make('h4', '', label));
        const chips = make('div', 'rev21-tool-chips');
        const entries = text.split(' · ');
        // The operating AI and engine rows end with their usage description.
        const usage = index === 0 || index === 2 ? entries.pop() : null;
        chips.append(...entries.map(entry => { const chip = make('span', '', entry); chip.dataset.tool = entry.toLowerCase().replace(/[^a-z0-9]+/g, '-'); return chip; }));
        tool.append(heading, chips);
        if (usage) tool.append(make('p', '', usage));
        tools.append(tool);
      });
      filterBody.append(tools);
    }
  }

  career.addEventListener('click', () => {
    switchChapter(1);
    chooseDetail('career');
  });
  const essayArea = make('div', 'editorial-essay-area');
  const essayButton = make('button', 'rev21-label rev21-scroll-cta');
  essayButton.append(icon('scroll'), make('span', '', '자기소개서 펼쳐보기'));
  essayButton.type = 'button';
  essayButton.addEventListener('click', () => openEssay(essayButton));
  const originalPDF = scene.querySelector('.essay-edge');
  originalPDF.classList.add('editorial-original-pdf');
  const essayActions = make('div', 'editorial-actions');
  essayActions.append(essayButton, originalPDF);
  essayArea.append(make('p', '', '자기소개서 원문에서 더 자세한 이야기를 확인할 수 있습니다.'), essayActions);
  content.append(skillPanel, historyPanel);
  paper.append(content, essayArea);
  right.append(tabs, paper);

  const spread = make('div', 'editorial-identity-spread');
  spread.append(intro, right);
  scene.querySelector('.identity-layout').replaceWith(spread);
  scene.classList.add('editorial-ready');
  chooseSkill(0);
  chooseDetail('education');
  switchChapter(0);

  document.addEventListener('portfolio:opening-route', event => {
    const {key, index} = event.detail;
    if (key === 'identity' && filterKeys[index - 1]) {
      switchChapter(1);
      chooseDetail(filterKeys[index - 1]);
    }
  });
}
