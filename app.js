const data=[
{w:'Ат',type:'Омоним',j:'- Атың кім?\n- Менің атым жоқ, бірақ велосипедім бар!',m:'Ат - адамның есімі немесе жылқы. Әзілде есім сұрағын жылқы туралы сұрақ деп түсінеді.',ex:'Менің атым - Айдос.',q:'«Атың кім?» деген сұрақта «ат» қандай мағынада?',o:['Жылқы','Есім','Велосипед'],a:1},
{w:'Бас',type:'Көпмағыналылық',j:'- Таудың басына шықтық!\n- Енді таудың шашын тараймыз ба?',m:'Бас адамның дене мүшесін білдіреді. «Таудың басы» тіркесінде ол таудың ең жоғарғы бөлігін білдіреді. Әзілде тау адамға ұқсатылады.',ex:'Таңертең таудың басын бұлт басты.',q:'«Таудың басында қар жатыр» деген сөйлемде «бас» нені білдіреді?',o:['Таудың етегін','Таудың ең жоғарғы бөлігін','Адамның басын'],a:1},
{w:'Құлақ асу',type:'Фразеологизм',j:'- Балам, сөзіме құлақ ас!\n- Қайда асайын? Ілгішке ме?',m:'Құлақ асу - біреудің сөзін тыңдау, назар аудару. Құлақты шын мәнінде бір жерге ілу емес.',ex:'Ата-ананың кеңесіне құлақ ас.',q:'«Құлақ асу» нені білдіреді?',o:['Назар аударып тыңдау','Құлақты ілу','Сөйлемеу'],a:0},
{w:'Ит өлген жер',type:'Фразеологизм',j:'- Үйің қайда?\n- Ит өлген жерде.\n- Ой, итке не болған?',m:'Ит өлген жер - өте алыс жер. Бұл тіркесте нақты ит туралы айтылып тұрған жоқ.',ex:'Дүкен ит өлген жерде екен.',q:'«Ит өлген жер» деген не?',o:['Жануарлар ауруханасы','Өте алыс жер','Үйдің ауласы'],a:1},
{w:'Жүз жыл күту',type:'Гипербола',j:'- Сені жүз жыл күттім!\n- Сонда мен келесі ғасырда келдім бе?',m:'Күту уақытын шектен тыс үлкейтіп айту - гипербола. Бұл жерде адам ұзақ күткенін білдіреді.',ex:'Мен сені жүз рет шақырдым!',q:'Неліктен «жүз жыл күттім» деген сөз әзіл тудырады?',o:['Күнтізбе ауысты','Нақты жүз жыл өтті','Уақыт әсіреленіп айтылды'],a:2},
{w:'Неткен ерте!',type:'Ирония',j:'Досым сабаққа жарты сағат кешікті.\n- Неткен ерте келдің! - дедім.',m:'Сөйлеуші «ерте» дегенімен, досының кешіккенін меңзейді. Бұл - ирония.',ex:'Кешіккен адамға: «Уақытында келдің ғой!»',q:'Бұл жағдайда «Неткен ерте!» деген сөздің астары қандай?',o:['Сен кешіктің','Сен бірінші келдің','Сабақ басталмады'],a:0},
{w:'Төбе шашы тік тұру',type:'Фразеологизм',j:'- Бағаларды көргенде төбе шашым тік тұрды!\n- Шашқа арналған гель жақтың ба?',m:'Төбе шашы тік тұру - қатты қорқу, шошу. Әзіл тіркесті тура мағынада түсінуден туады.',ex:'Қатты дыбыстан төбе шашым тік тұрды.',q:'«Төбе шашы тік тұрды» деген не?',o:['Шашын қиды','Қатты шошыды','Шашын тарады'],a:1},
{w:'Алтын адам',type:'Ауыспалы мағына',j:'- Әжем: «Сен алтын адамсың», - деді.\n- Онда мені неге банкке салмайды?',m:'Алтын адам - осы мәнмәтінде өте жақсы, қадірлі адам. Алтын сөзі бейнелі мағынада қолданылған.',ex:'Анамның жүрегі алтын.',q:'Әжесі баланы неге «алтын адам» деді?',o:['Ол металдан жасалған','Ол бай','Ол жақсы, қадірлі адам'],a:2}
];

const $ = id => document.getElementById(id);
const storagePrefix = 'qaljyn-v2-';
const store = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(storagePrefix + key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(storagePrefix + key, JSON.stringify(value));
      return true;
    } catch {
      // Keep the current session usable when browser storage is unavailable.
      return false;
    }
  }
};
const saved = store.get('learned', []);
const learned = new Set(Array.isArray(saved) ? saved.filter(isLessonIndex) : []);
const lastLesson = store.get('lesson', 0);
let best = readBest();
let i = isLessonIndex(lastLesson) ? lastLesson : 0;
let active = 'learn', toastTimer;
let quizRun = readQuizRun() ?? {choices: [], waiting: false};
let syncStoredQuiz = true;

function readQuizRun() {
  const savedRun = store.get('quiz-run', null);
  if (!Array.isArray(savedRun?.choices) || savedRun.choices.length > data.length) {
    return null;
  }

  const validChoices = savedRun.choices.every((choice, index) =>
    Number.isInteger(choice) && choice >= 0 && choice < data[index].o.length
  );
  if (!validChoices) return null;
  return {
    choices: savedRun.choices,
    waiting: savedRun.choices.length > 0 && savedRun.waiting === true
  };
}

function readBest() {
  const value = store.get('best', null);
  return Number.isInteger(value) && value >= 0 && value <= data.length ? value : null;
}

function syncQuizRun() {
  if (!syncStoredQuiz) return false;
  const savedRun = readQuizRun();
  if (!savedRun || (savedRun.waiting === quizRun.waiting &&
      savedRun.choices.join() === quizRun.choices.join())) return false;

  quizRun = savedRun;
  if (active === 'quiz') {
    const hadFocus = $('quiz').contains(document.activeElement);
    renderQuiz();
    if (hadFocus) focusPanel();
  }
  return true;
}

function quizScore() {
  return quizRun.choices.filter((choice, index) => choice === data[index].a).length;
}

function isLessonIndex(index) {
  return Number.isInteger(index) && index >= 0 && index < data.length;
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function animate(el){el.classList.remove('animate');void el.offsetWidth;el.classList.add('animate')}
function updateStats() {
  $('stat-learn').textContent = learned.size + '/' + data.length;
  $('stat-best').textContent = best === null ? '-' : best + '/' + data.length;
  $('side-count').textContent = data.length + ' сабақ';
  $('stat-progress').max = data.length;
  $('stat-progress').value = learned.size;
  $('start-label').textContent = i > 0 || learned.size > 0 ? 'Сабақты жалғастыру' : 'Сабақты бастау';
}

function renderSide() {
  $('lesson-list').innerHTML = data.map((lesson, index) => {
    const current = i === index && active === 'learn';
    const done = learned.has(index);
    return `<button class="lesson ${current ? 'current' : ''} ${done ? 'done' : ''}" ${current ? 'aria-current="step"' : ''} aria-label="${esc(lesson.w)}${done ? ' - меңгерілді' : ''}" onclick="goLesson(${index})">
      <span class="lesson-num" aria-hidden="true">${index + 1}</span>
      <span class="lesson-label">${esc(lesson.w)}</span>
      <span class="lesson-end" aria-hidden="true">${done ? '✓' : current ? '→' : ''}</span>
    </button>`;
  }).join('');
}

function focusPanel(scroll = false) {
  const panel = $(active);
  const heading = panel.querySelector('[data-panel-heading]');
  heading?.focus({preventScroll: true});
  if (scroll) {
    $('workspace').scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start'
    });
  }
}

function openTab(name, scroll = true) {
  active = name;
  for (const panel of ['learn', 'quiz', 'info']) {
    const current = panel === name;
    $(panel).hidden = !current;
    $('tab-' + panel).classList.toggle('active', current);
    $('tab-' + panel).setAttribute('aria-pressed', String(current));
  }
  const titles = {
    learn: ['Сабақтар', data.length + ' әзіл'],
    quiz: ['Біліміңді тексер', data.length + ' сұрақ'],
    info: ['Зерттеу', 'QALJYÑ жобасы']
  };
  $('section-title').textContent = titles[name][0];
  $('section-caption').textContent = titles[name][1];
  if (name === 'learn') renderLearn();
  if (name === 'quiz') renderQuiz();
  renderSide();
  if (scroll) focusPanel(true);
}

function goLesson(index) {
  i = index;
  store.set('lesson', i);
  updateStats();
  openTab('learn');
}

function renderLearn() {
  const lesson = data[i];
  const show = learned.has(i);
  $('learn').innerHTML = `
    <div class="meta"><span class="chip">${esc(lesson.type)}</span><span>Сабақ ${i + 1} / ${data.length}</span></div>
    <progress class="track" value="${i + 1}" max="${data.length}" aria-label="Сабақ реті"></progress>
    <div class="wordline">
      <h3 class="word" tabindex="-1" data-panel-heading>${esc(lesson.w)}</h3>
      <button class="speaker" onclick="speak()" aria-label="Сөзді тыңдау" title="Сөзді тыңдау"><span class="speaker-icon" aria-hidden="true"></span></button>
    </div>
    <div class="caption">Осы сөздің мағынасын болжа!</div>
    <blockquote class="joke${show ? ' is-revealed' : ''}">${esc(lesson.j)}</blockquote>
    <button class="btn primary wide" id="reveal" onclick="reveal()" aria-controls="meaning" ${show ? 'hidden' : ''}>Мағынасын ашу <span class="arrow" aria-hidden="true">↗</span></button>
    <div id="meaning" class="explain" tabindex="-1" aria-labelledby="meaning-label" ${show ? '' : 'hidden'}>
      <strong id="meaning-label">Неліктен күлкілі?</strong>
      <p>${esc(lesson.m)}</p><p><strong>Мысал.</strong> ${esc(lesson.ex)}</p>
    </div>
    <div class="actions">
      <button class="btn secondary" onclick="move(-1)" ${i === 0 ? 'disabled' : ''}>← Алдыңғы</button>
      <button class="btn primary" onclick="move(1)">${i === data.length - 1 ? 'Тестке өту' : 'Келесі сөз'} →</button>
    </div>`;
  animate($('learn'));
}

function markLearned(index) {
  const storedLessons = store.get('learned', []);
  if (Array.isArray(storedLessons)) {
    storedLessons.filter(isLessonIndex).forEach(lesson => learned.add(lesson));
  }
  learned.add(index);
  store.set('learned', [...learned]);
  updateStats();
  renderSide();
}

function reveal() {
  markLearned(i);
  $('learn').querySelector('.joke').classList.add('is-revealed');
  $('meaning').hidden = false;
  $('reveal').hidden = true;
  $('meaning').focus({preventScroll: true});
}

function move(direction) {
  const target = i + direction;
  if (target === data.length) {
    openTab('quiz');
  } else if (isLessonIndex(target)) {
    goLesson(target);
  }
}
function speak(){if(!('speechSynthesis'in window)){notify('Дыбыстау бұл браузерде қолжетімсіз.');return}const voices=speechSynthesis.getVoices();const voice=voices.find(v=>/^kk([-_]|$)/i.test(v.lang));if(!voice){notify('Қазақша дауыс құрылғыда орнатылмаған.');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(data[i].w);u.lang=voice.lang;u.voice=voice;u.rate=.85;speechSynthesis.speak(u)}
function renderQuiz() {
  const answered = quizRun.waiting;
  const index = quizRun.choices.length - Number(answered);
  if (index === data.length) {
    renderResult();
    return;
  }
  const selected = quizRun.choices[index];
  const lesson = data[index];
  const options = lesson.o.map((option, index) => {
    const correct = answered && index === lesson.a;
    const wrong = answered && index === selected && !correct;
    return `<button class="choice ${correct ? 'correct' : wrong ? 'wrong' : ''}" onclick="answer(${index})" ${answered ? 'disabled' : ''}>
      <span class="letter" aria-hidden="true">${'ABC'[index]}</span><span class="choice-text">${esc(option)}</span>
      <span aria-hidden="true">${correct ? '✓' : wrong ? '×' : ''}</span>
    </button>`;
  }).join('');

  $('quiz').innerHTML = `
    <div class="meta"><span class="chip">Сұрақ ${index + 1} / ${data.length}</span><span>Ұпай ${quizScore()}</span></div>
    <progress class="track" value="${quizRun.choices.length}" max="${data.length}" aria-label="Жауап берілген сұрақтар"></progress>
    <h3 class="question" tabindex="-1" data-panel-heading>${esc(lesson.q)}</h3>
    ${options}
    ${answered ? `<div class="explain" id="quiz-feedback" role="group" tabindex="-1" aria-labelledby="feedback-label">
      <strong id="feedback-label">${selected === lesson.a ? '✓ Дұрыс жауап!' : 'Дұрыс жауап - ' + esc(lesson.o[lesson.a])}</strong>
      <p>${esc(lesson.m)}</p>
    </div>
    <button class="btn primary wide" onclick="nextQuestion()">${index === data.length - 1 ? 'Нәтижені көру' : 'Келесі сұрақ'} →</button>` : ''}`;
  if (!answered) animate($('quiz'));
}

function renderResult() {
  const score = quizScore();
  const review = quizRun.choices.map((choice, index) => {
    const lesson = data[index];
    if (choice === lesson.a) return '';
    return `<details>
      <summary>${esc(lesson.w)}</summary>
      <dl>
        <div><dt>Сенің жауабың</dt><dd>${esc(lesson.o[choice])}</dd></div>
        <div><dt>Дұрыс жауап</dt><dd>${esc(lesson.o[lesson.a])}</dd></div>
      </dl>
      <p>${esc(lesson.m)}</p>
      <button class="btn secondary" onclick="goLesson(${index})">Сабақты қайталау →</button>
    </details>`;
  }).join('');
  const title = score === data.length ? 'Барлық жауап дұрыс!' : 'Тест аяқталды';
  $('quiz').innerHTML = `<div class="result">
    <h3 class="question" tabindex="-1" data-panel-heading>${title}</h3>
    <div class="score-display"><strong>${score}/${data.length}</strong><span>дұрыс жауап</span></div>
    ${review ? '<section class="review" aria-labelledby="review-title"><h3 id="review-title">Қателерді талдау</h3>' + review + '</section>' : ''}
    <div class="actions">
      <button class="btn secondary" onclick="openTab('learn')">Сөздерді қайталау</button>
      <button class="btn primary" onclick="restartQuiz()">Қайта бастау ↻</button>
    </div>
  </div>`;
  animate($('quiz'));
}

function answer(choice) {
  if (syncQuizRun()) return;
  const index = quizRun.choices.length;
  if (quizRun.waiting || index === data.length) return;
  quizRun.choices.push(choice);
  quizRun.waiting = true;
  syncStoredQuiz = store.set('quiz-run', quizRun);
  if (choice === data[index].a) markLearned(index);

  renderQuiz();
  $('quiz-feedback').focus({preventScroll: true});
}

function nextQuestion() {
  if (syncQuizRun() || !quizRun.waiting) return;
  quizRun.waiting = false;
  if (quizRun.choices.length === data.length) {
    const score = quizScore();
    best = readBest() ?? best;
    if (best === null || score > best) {
      best = score;
      store.set('best', best);
    }
    updateStats();
    if (score >= 5) confetti();
  }
  syncStoredQuiz = store.set('quiz-run', quizRun);
  renderQuiz();
  focusPanel(true);
}

function restartQuiz() {
  if (syncQuizRun()) return;
  quizRun.choices.length = 0;
  quizRun.waiting = false;
  syncStoredQuiz = store.set('quiz-run', quizRun);
  renderQuiz();
  focusPanel(true);
}

function notify(message){const t=$('toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2300)}
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let n=0;n<42;n++){const el=document.createElement('span');el.className='confetti';el.style.left=Math.random()*100+'vw';el.style.background=['#d7f66d','#56ad7a','#f8c456','#fff','#a8d6ba'][n%5];el.style.setProperty('--dx',(Math.random()*240-120)+'px');el.style.setProperty('--time',(1.4+Math.random()*1.8)+'s');el.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(el);setTimeout(()=>el.remove(),3800)}}
function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const label = dark ? 'Ашық түске ауысу' : 'Қараңғы түске ауысу';
  $('theme').setAttribute('aria-label', label);
  $('theme').title = label;
  document.querySelector('meta[name="theme-color"]').content = dark ? '#191b17' : '#f1eee8';
}

function toggleTheme() {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
  store.set('theme', nextTheme);
}

$('start-link').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  openTab('learn');
});

window.addEventListener('storage', event => {
  if (event.key === storagePrefix + 'quiz-run') syncQuizRun();
  if (event.key === storagePrefix + 'best') {
    best = readBest();
    updateStats();
  }
});

const systemTheme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
applyTheme(store.get('theme', systemTheme));
updateStats();
openTab('learn', false);

if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      entry.target.classList.add('entered');
    }
  }, {threshold: .18});
  document.querySelectorAll('.sampler-title, .sampler-body, .section-title, .sidecard, .footer-inner')
    .forEach(element => observer.observe(element));
}
