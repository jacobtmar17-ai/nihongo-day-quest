/* game.js — game state, saving, scoring and screen drawing.
 *
 * Flow: title -> (scene intro -> turns) x 6 -> summary.
 * `state` is saved to localStorage after every change. Each render() call
 * redraws the screen from `state`, plus `view` (what is on screen right now).
 */
(function () {
  'use strict';
  const { SCENES, FAMILY, STAGES, MEANINGS } = window.Content;
  const { judge } = window.Matcher;
  const { dragon, scene: sceneArt } = window.Art;
  const annotate = window.Readings.annotate;
  const SAVE_KEY = 'nihongoDayQuest.v1';
  const POINTS_PER_LEVEL = 30;

  /* ---------- Saving ---------- */
  const freshDay = () => ({
    phase: 'title', scene: 0, turn: 0, attempts: 0, hintUsed: false,
    flags: {}, reveals: [], log: [], dayPoints: 0
  });
  const freshState = () => ({ version: 1, points: 0, days: 0, romaji: true, meanings: false, day: freshDay() });
  let storageWorks = true;

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      const d = saved && saved.day;
      const valid = saved && saved.version === 1 && Number.isFinite(saved.points) && d &&
        Array.isArray(d.log) && SCENES[d.scene] && SCENES[d.scene].turns[d.turn];
      if (valid) return saved;
    } catch (e) { /* no storage, or damaged save: start fresh */ }
    return freshState();
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
    catch (e) { storageWorks = false; }
  }

  let state = load();
  let view = 'title';      // 'title' | 'intro' | 'turn' | 'summary'
  let feedback = null;     // result of the last answer, shown under the question
  let done = null;         // the turn just finished (kept on screen until "Continue")
  let hintOpen = false;

  /* ---------- Small helpers ---------- */
  const $ = sel => document.querySelector(sel);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ruby = s => esc(s).replace(/\{([^|}]+)\|([^}]+)\}/g, '<ruby>$1<rp>(</rp><rt>$2</rt><rp>)</rp></ruby>');
  const plain = s => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
  const stageFor = pts => STAGES.reduce((best, s) => (pts >= s.at ? s : best), STAGES[0]);
  const levelFor = pts => Math.floor(pts / POINTS_PER_LEVEL) + 1;
  const phrase = (p, showEn = true) =>
    `<div class="jp" lang="ja">${ruby(p.jp)}</div><div class="romaji">${esc(p.romaji)}</div>` +
    (showEn ? `<div class="en">${esc(p.en)}</div>` : '');

  /* ---------- Dragon panel ---------- */
  function dragonPanel() {
    const stage = stageFor(state.points);
    const next = STAGES[STAGES.indexOf(stage) + 1];
    const pct = next ? Math.round(100 * (state.points - stage.at) / (next.at - stage.at)) : 100;
    const asleep = state.day.flags.sleep && view !== 'title';
    return `<div class="dragon-art">${dragon(stage.id, asleep)}</div>
      <div class="dragon-info">
        <h2>Mochi <span class="stage">${stage.name}</span></h2>
        <p class="stats">Level ${levelFor(state.points)} · ${state.points} points</p>
        <div class="bar" role="progressbar" aria-label="Progress to next stage" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
        <p class="next">${next ? `${next.at - state.points} points to ${next.name}` : 'Fully grown. Amazing!'}</p>
        ${storageWorks ? '' : '<p class="warn">This browser is blocking saving, so progress will be lost when you close the page.</p>'}
      </div>`;
  }

  /* ---------- Screens ---------- */
  function titleScreen() {
    const d = state.day;
    const midDay = d.phase !== 'title' && d.phase !== 'summary';
    return `<div class="card title-card">
      <div class="art">${sceneArt('morning', {})}</div>
      <div class="pad">
        <p class="kicker" lang="ja">にほんごの いちにち</p>
        <h2>A day in Japan, one phrase at a time</h2>
        <p>Spend a day speaking beginner Japanese. Every good answer helps your little dragon grow.</p>
        <ul class="how">
          <li>Tap a phrase, or type in kana, kanji or romaji.</li>
          <li>Typing earns 2 bonus points. Hints and retries earn a few less.</li>
          <li>Mistakes cost nothing but the bonus. Try as often as you like.</li>
        </ul>
        <div class="row">
          <button class="primary" data-act="${midDay ? 'continue' : 'start'}">${midDay ? 'Continue your day' : (state.days ? 'Start a new day' : 'Start the day')}</button>
          ${midDay ? '<button data-act="start">Restart the day</button>' : ''}
        </div>
      </div></div>`;
  }

  function introScreen() {
    const s = SCENES[state.day.scene];
    return `<div class="card">
      <div class="art">${sceneArt(s.id, state.day.flags)}</div>
      <div class="pad">
        <p class="kicker">Scene ${state.day.scene + 1} of ${SCENES.length}</p>
        <h2>${s.title}</h2>
        <p class="goal"><strong>Goal:</strong> ${s.goal}</p>
        <h3>Words for this scene</h3>
        <div class="words">${s.words.map(w => `<div class="word">${phrase(w)}</div>`).join('')}</div>
        ${s.note ? `<p class="note"><strong>Family words:</strong> ${annotate(s.note)}</p>` : ''}
        ${s.id === 'phone' ? familyChart() : ''}
        <button class="primary" data-act="play">Begin</button>
      </div></div>`;
  }

  function familyChart() {
    const you = FAMILY.you;
    const rows = FAMILY.hana.map(m => `<tr><th scope="row">${m.name}<small>${m.rel}</small></th>
      <td lang="ja">${ruby(m.hers)}</td><td lang="ja">${ruby(m.yours)}</td>
      <td>${state.day.reveals.includes(m.id) ? ruby(m.job) : '<span class="unknown">? ask her</span>'}</td></tr>`).join('');
    return `<div class="family">
      <h3>Hana’s family</h3>
      <table><thead><tr><th>Who</th><th>Hana says</th><th>You say</th><th>Job</th></tr></thead><tbody>${rows}</tbody></table>
      <h3>Your family card</h3>
      <table><thead><tr><th>Who</th><th>You say</th><th>Hana says</th><th>Job</th></tr></thead>
      <tbody><tr><th scope="row">${you.name}<small>${you.rel}</small></th><td lang="ja">${ruby(you.mine)}</td><td lang="ja">${ruby(you.theirs)}</td><td>${ruby(you.job)}</td></tr></tbody></table>
    </div>`;
  }

  function turnScreen() {
    const at = done || { scene: state.day.scene, turn: state.day.turn };
    const s = SCENES[at.scene];
    const t = s.turns[at.turn];
    const speaker = t.speaker === 'Mochi' && stageFor(state.points).id === 'egg' ? 'Mochi (inside the egg)' : t.speaker;
    const english = t.hideEnglish && !done
      ? `<details><summary>Show the English</summary><div class="en">${esc(t.line.en)}</div></details>`
      : `<div class="en">${esc(t.line.en)}</div>`;

    const choices = done ? '' : `
      <div class="choices">${done ? '' : order(t).map(i => {
        const c = t.choices[i];
        return `<button class="chip" data-act="choose" data-i="${i}">
          <span class="jp" lang="ja">${ruby(c.jp)}</span><span class="romaji">${c.romaji}</span>
          ${state.meanings ? `<span class="en">${MEANINGS[plain(c.jp)]}</span>` : ''}</button>`;
      }).join('')}</div>
      <form id="answer-form" autocomplete="off">
        <label for="answer">Or type your answer</label>
        <div class="row"><input id="answer" type="text" lang="ja" maxlength="120" autocapitalize="off" spellcheck="false" placeholder="日本語 or romaji"><button class="primary" type="submit">Say it</button></div>
      </form>
      <div class="row tools">
        <button data-act="hint" aria-expanded="${hintOpen}">${hintOpen ? 'Hint shown' : 'Hint'}</button>
        <button data-act="meanings" aria-pressed="${state.meanings}">${state.meanings ? 'Hide' : 'Show'} phrase meanings</button>
        ${state.day.attempts >= 2 ? '<button data-act="reveal">Show me the answer</button>' : ''}
      </div>
      ${hintOpen ? `<div class="hint"><p>${hintText(t.hint)}</p>${phrase(t.model)}</div>` : ''}`;

    return `<div class="card">
      <div class="art">${sceneArt(s.id, state.day.flags)}</div>
      <div class="pad">
        <p class="kicker">${s.title} · ${at.turn + 1} of ${s.turns.length}</p>
        <p class="goal"><strong>Your task:</strong> ${annotate(t.task)}</p>
        <div class="bubble"><p class="who">${speaker}</p>${phrase(t.line, false)}${english}</div>
        ${s.id === 'phone' ? `<details class="chart-toggle" ${at.turn > 0 && at.turn < 3 ? 'open' : ''}><summary>Family chart</summary>${familyChart()}<p class="note">${annotate(s.note)}</p></details>` : ''}
        <div id="feedback" aria-live="polite">${feedbackHtml()}</div>
        ${choices}
      </div></div>`;
  }

  // Hints contain "(romaji)" in brackets; wrap it so the romaji switch hides it.
  const hintText = h => esc(h).replace(/ \(([a-z][a-z -]*)\)/g, '<span class="romaji"> ($1)</span>');

  // A stable shuffle per turn, so buttons do not jump around between redraws.
  function order(t) {
    const seed = [...t.id].reduce((n, ch) => n * 31 + ch.charCodeAt(0), state.days + 7);
    const list = t.choices.map((_, i) => i);
    let x = seed;
    for (let i = list.length - 1; i > 0; i--) {
      x = (x * 9301 + 49297) % 233280;
      const j = Math.floor((x / 233280) * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function feedbackHtml() {
    if (!feedback) return '';
    const head = { correct: '✓ Well said!', partial: '△ Almost there', incorrect: '↻ Not quite, try again', empty: 'Your turn', revealed: 'Here is one good answer' }[feedback.verdict];
    let body = `<p class="fb-head">${head}</p>`;
    if (feedback.said) body += `<p class="said">You said: <span lang="ja">${feedback.said}</span></p>`;
    body += `<p>${annotate(feedback.message)}</p>`;
    if (feedback.verdict === 'correct' || feedback.verdict === 'revealed') {
      if (feedback.points) body += `<p class="points">+${feedback.points} points</p>`;
      if (feedback.reply) body += `<div class="bubble reply">${phrase(feedback.reply)}</div>`;
      body += `<button class="primary" data-act="next">Continue</button>`;
    }
    return `<div class="feedback ${feedback.verdict}">${body}</div>`;
  }

  function summaryScreen() {
    const d = state.day;
    const stage = stageFor(state.points);
    const next = STAGES[STAGES.indexOf(stage) + 1];
    const sections = SCENES.map((s, i) => {
      const said = d.log.filter(l => l.scene === i);
      return `<section><h3>${s.title}</h3>
        <div class="words">${s.words.map(w => `<div class="word">${phrase(w)}</div>`).join('')}</div>
        <ul class="said-list">${said.map(l => `<li><span lang="ja">${ruby(l.jp)}</span> <span class="romaji">${esc(l.romaji)}</span><span class="en">${esc(l.en)}</span>${l.clean ? '' : '<span class="tag">practise again</span>'}</li>`).join('')}</ul></section>`;
    }).join('');
    return `<div class="card"><div class="pad">
      <p class="kicker" lang="ja">おつかれさまでした！</p>
      <h2>Your day is complete</h2>
      <div class="finale">
        <div class="finale-dragon">${dragon(stage.id)}</div>
        <p><strong>Level ${levelFor(state.points)} · ${stage.name}</strong><br>
        ${d.dayPoints} points today, ${state.points} altogether.<br>
        ${next ? `${next.at - state.points} more to become a ${next.name}.` : 'Mochi is fully grown.'}</p>
      </div>
      <p>Below are the words from each scene, followed by what you said.</p>
      ${sections}
      <div class="row">
        <button class="primary" data-act="start">Start a new day (keep Mochi)</button>
        <button class="danger" data-act="reset">Reset all progress…</button>
      </div></div></div>`;
  }

  function render(focusSelector) {
    document.body.classList.toggle('hide-romaji', !state.romaji);
    $('#romaji-toggle').setAttribute('aria-pressed', state.romaji);
    $('#romaji-toggle').textContent = state.romaji ? 'Romaji: on' : 'Romaji: off';
    const screens = { title: titleScreen, intro: introScreen, turn: turnScreen, summary: summaryScreen };
    $('#stage-main').innerHTML = screens[view]();
    $('#dragon-panel').innerHTML = dragonPanel();
    $('#path').innerHTML = SCENES.map((s, i) => {
      const cur = view !== 'title' && view !== 'summary' && i === (done ? done.scene : state.day.scene);
      const passed = view === 'summary' || (view !== 'title' && i < state.day.scene && !cur);
      return `<li class="${cur ? 'current' : ''} ${passed ? 'passed' : ''}" ${cur ? 'aria-current="step"' : ''}><span>${passed ? '✓' : i + 1}</span><b>${s.title}</b></li>`;
    }).join('');
    const target = focusSelector && $(focusSelector);
    if (target) target.focus({ preventScroll: true });
  }

  /* ---------- Actions ---------- */
  function goTo(newView) {
    view = newView;
    feedback = null; done = null; hintOpen = false;
    render();
    window.scrollTo(0, 0);
    $('#stage-main').focus({ preventScroll: true });
  }

  function answer(input, choice) {
    if (done) return;
    const d = state.day;
    const t = SCENES[d.scene].turns[d.turn];
    const result = judge(input, t);
    const said = choice ? ruby(choice.jp) : esc(input.trim());

    if (result.verdict !== 'correct') {
      if (result.verdict !== 'empty') d.attempts++;
      feedback = { verdict: result.verdict, message: result.message, said: result.verdict === 'empty' ? '' : said };
      save();
      render(choice ? null : '#answer');
      const box = $('#answer');
      if (box && !choice) { box.value = input; box.select(); }
      showFeedback();
      return;
    }
    // Scoring: 10 (+2 if typed), -4 for a hint, -3 per retry, never below 3.
    const points = Math.max(3, 10 + (choice ? 0 : 2) - (d.hintUsed ? 4 : 0) - 3 * d.attempts);
    finishTurn(result.option, points, choice
      ? { jp: choice.jp, romaji: choice.romaji, en: MEANINGS[plain(choice.jp)] }
      : { jp: input.trim(), romaji: '', en: result.option.msg }, said);
  }

  function finishTurn(option, points, logged, said, revealed) {
    const d = state.day;
    const t = SCENES[d.scene].turns[d.turn];
    const before = stageFor(state.points);
    done = { scene: d.scene, turn: d.turn };

    state.points += points;
    d.dayPoints += points;
    d.log.push({ scene: d.scene, ...logged, clean: !revealed && d.attempts === 0 && !d.hintUsed });
    if (t.effect) d.flags[t.effect] = true;
    if (option.food) d.flags.food = option.food;
    if (option.drink) d.flags.drink = option.drink;
    if (option.reveal) d.reveals.push(option.reveal);

    feedback = { verdict: revealed ? 'revealed' : 'correct', said, message: option.msg, reply: option.reply, points };

    // Move the saved position forward now, so reloading never pays out twice.
    d.attempts = 0; d.hintUsed = false; hintOpen = false;
    if (d.turn + 1 < SCENES[d.scene].turns.length) d.turn++;
    else if (d.scene + 1 < SCENES.length) { d.scene++; d.turn = 0; d.phase = 'intro'; }
    else { d.phase = 'summary'; state.days++; }
    save();
    render('[data-act="next"]');
    showFeedback();

    const after = stageFor(state.points);
    if (after !== before) celebrate(after);
  }

  function reveal() {
    const t = SCENES[state.day.scene].turns[state.day.turn];
    const result = judge(t.model.jp.replace(/\{([^|}]+)\|([^}]+)\}/g, '$2'), t);
    const option = { ...result.option, msg: `${t.model.romaji} means “${t.model.en}”. No points this time, and you will get another chance.` };
    finishTurn(option, 0, { ...t.model }, ruby(t.model.jp), true);
    feedback.said = ruby(t.model.jp);
  }

  function showFeedback() {
    const box = $('#feedback');
    if (box) box.scrollIntoView({ block: 'nearest' });
  }

  function next() {
    const phase = state.day.phase;
    if (phase === 'intro') goTo('intro');
    else if (phase === 'summary') goTo('summary');
    else goTo('turn');
  }

  function startDay() {
    state.day = freshDay();
    state.day.phase = 'intro';
    save();
    goTo('intro');
  }

  /* ---------- Pop-ups ---------- */
  function openDialog(html) {
    const dlg = $('#dialog');
    dlg.innerHTML = html;
    if (!dlg.open) dlg.showModal();
  }
  function celebrate(stage) {
    openDialog(`<div class="evolve">${dragon(stage.id)}</div>
      <h2>${stage.id === 'hatchling' ? 'Mochi hatched!' : 'Mochi grew!'}</h2>
      <p>Your dragon is now a <strong>${stage.name}</strong>.</p>
      <button class="primary" data-act="close" autofocus>Hooray!</button>`);
  }
  function confirmRestart() {
    openDialog(`<h2>Restart today?</h2>
      <p>You will go back to the morning. <strong>Mochi keeps all ${state.points} points.</strong></p>
      <div class="row"><button class="primary" data-act="start">Restart the day</button><button data-act="close" autofocus>Cancel</button></div>`);
  }
  function confirmReset() {
    openDialog(`<h2>Erase saved progress?</h2>
      <p>This permanently deletes Mochi’s <strong>${state.points} points</strong>, growth stage and today’s progress. Mochi goes back to an egg. This cannot be undone.</p>
      <div class="row"><button class="danger" data-act="erase">Yes, erase everything</button><button class="primary" data-act="close" autofocus>Keep my dragon</button></div>`);
  }

  /* ---------- Events ---------- */
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (btn.closest('dialog')) $('#dialog').close();

    if (act === 'start') startDay();
    else if (act === 'continue') next();
    else if (act === 'play') { state.day.phase = 'turn'; save(); goTo('turn'); }
    else if (act === 'next') next();
    else if (act === 'choose') {
      const t = SCENES[state.day.scene].turns[state.day.turn];
      const c = t.choices[+btn.dataset.i];
      answer(c.jp.replace(/\{([^|}]+)\|([^}]+)\}/g, '$2'), c);
    }
    else if (act === 'hint') { hintOpen = true; state.day.hintUsed = true; save(); render('[data-act="hint"]'); }
    else if (act === 'meanings') { state.meanings = !state.meanings; save(); render('[data-act="meanings"]'); }
    else if (act === 'reveal') reveal();
    else if (act === 'romaji') {
      // Toggle with CSS only, so anything already typed stays in the box.
      state.romaji = !state.romaji; save();
      document.body.classList.toggle('hide-romaji', !state.romaji);
      btn.setAttribute('aria-pressed', state.romaji);
      btn.textContent = state.romaji ? 'Romaji: on' : 'Romaji: off';
    }
    else if (act === 'home') goTo('title');
    else if (act === 'restart') confirmRestart();
    else if (act === 'reset') confirmReset();
    else if (act === 'erase') {
      const { romaji, meanings } = state;
      state = { ...freshState(), romaji, meanings };
      try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* nothing saved */ }
      goTo('title');
    }
  });

  document.addEventListener('submit', e => {
    if (e.target.id !== 'answer-form') return;
    e.preventDefault();
    answer($('#answer').value);
  });
  // Pressing Enter to confirm a Japanese keyboard conversion must not submit.
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.isComposing || e.keyCode === 229)) e.preventDefault();
  });

  if (state.day.phase === 'summary') view = 'summary';
  render();
})();
