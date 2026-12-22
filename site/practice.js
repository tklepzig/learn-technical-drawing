{
  const STORAGE_COMPLETED = 'ltd_completed';
  const STORAGE_CURRENT = 'ltd_current';
  const shades = { t: 'var(--f1)', f: 'var(--f2)', r: 'var(--f3)' };

  const read = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: progress stays in memory */ }
  };

  const round = value => Math.round(value * 10) / 10;

  function isoSvg({ faces, ellipses = [], front }) {
    const scale = 2.4;
    const project = ([x, y, z]) => [0.866 * scale * (x + y), 0.5 * scale * (x - y) - scale * z];
    const points = faces.flatMap(({ p }) => p.map(project));
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    const pad = 70;
    const minX = Math.min(...xs) - pad;
    const minY = Math.min(...ys) - 30;
    const width = Math.max(...xs) - minX + pad;
    const height = Math.max(...ys) - minY + 40;
    const facePaths = faces.map(({ p, s }) =>
      `<path d="M${p.map(project).map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z" fill="${shades[s]}"/>`).join('');
    const ellipsePaths = ellipses.map(({ c, r }) => {
      const [cx, cy] = project(c);
      return `<ellipse cx="${round(cx)}" cy="${round(cy)}" rx="${round(1.2247 * scale * r)}" ry="${round(0.7071 * scale * r)}" fill="var(--bg)"/>`;
    }).join('');
    const [tipX, tipY] = project(front);
    const arrow = `<path d="M${round(tipX - 52)} ${round(tipY + 30)}L${round(tipX - 6)} ${round(tipY + 3.5)}" stroke="var(--red)" stroke-width="1.6" marker-end="url(#ar)"/>
      <text x="${round(tipX - 56)}" y="${round(tipY + 46)}" text-anchor="middle" fill="var(--red)" font-size="14" font-weight="600" stroke="none">front</text>`;
    return `<svg viewBox="${round(minX)} ${round(minY)} ${round(width)} ${round(height)}" class="iso" role="img" aria-label="Pictorial view of the object">
      <g stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">${facePaths}${ellipsePaths}${arrow}</g></svg>`;
  }

  function orthoSvg(model) {
    const { w, d, h, views = ['top', 'front', 'side'], dims = [], construction = false } = model;
    const scale = 2;
    const gap = 50;
    const margin = 40;
    const topBottom = margin + d * scale;
    const frontBottom = topBottom + gap + h * scale;
    const sideLeft = margin + w * scale + gap;
    const width = sideLeft + d * scale + margin;
    const dimsBelow = view => dims.some(({ v, dir, at }) => v === view && dir === 'h' && at < 0);
    const labelOffset = view => (dimsBelow(view) ? 54 : 24);
    const height = frontBottom + margin + 16 + (dims.length ? 30 : 0);
    const map = {
      front: (a, b) => [margin + a * scale, frontBottom - b * scale],
      top: (a, b) => [margin + a * scale, topBottom - b * scale],
      side: (a, b) => [sideLeft + a * scale, frontBottom - b * scale],
    };
    const polyline = (view, coordinates) => {
      const pairs = [];
      for (let index = 0; index < coordinates.length; index += 2) pairs.push(map[view](coordinates[index], coordinates[index + 1]));
      return `M${pairs.map(([x, y]) => `${x} ${y}`).join('L')}`;
    };
    const drawView = view => {
      const { vis = [], hid = [], ctr = [], circ = [] } = model[view] || {};
      const paths = (list, attributes) => list.length ? `<path d="${list.map(line => polyline(view, line)).join('')}" ${attributes}/>` : '';
      const circles = circ.map(([a, b, r]) => {
        const [cx, cy] = map[view](a, b);
        return `<circle cx="${cx}" cy="${cy}" r="${r * scale}" stroke-width="2"/>`;
      }).join('');
      return paths(ctr, 'stroke-width="1" stroke-dasharray="12 3 3 3"')
        + paths(hid, 'stroke-width="1.3" stroke-dasharray="5 3"')
        + paths(vis, 'stroke-width="2" stroke-linejoin="round"') + circles;
    };
    // [position along axis, position across it] for every corner and circle edge of a view
    const edgePoints = (view, axis) => {
      const { vis = [], hid = [], circ = [] } = model[view];
      const corners = [...vis, ...hid].flatMap(line =>
        line.flatMap((value, index) => (index % 2 === 0 ? [[value, line[index + 1]]] : [])));
      return [
        ...corners.map(corner => [corner[axis], corner[1 - axis]]),
        ...circ.flatMap(circle => [-1, 1].map(sign => [circle[axis] + sign * circle[2], circle[1 - axis]])),
      ];
    };
    const sharedEdges = (from, to) => {
      const reach = ({ view, axis, pick }, position) =>
        pick(...edgePoints(view, axis).filter(([along]) => along === position).map(([, across]) => across));
      const targets = new Set(edgePoints(to.view, to.axis).map(([along]) => along));
      return [...new Set(edgePoints(from.view, from.axis).map(([along]) => along))]
        .filter(position => targets.has(position))
        .map(position => [position, reach(from, position), reach(to, position)]);
    };
    const drawConstruction = () => {
      const widths = sharedEdges({ view: 'top', axis: 0, pick: Math.min }, { view: 'front', axis: 0, pick: Math.max })
        .map(([across, topEnd, frontEnd]) => `M${map.top(across, topEnd).join(' ')}L${map.front(across, frontEnd).join(' ')}`);
      const heights = sharedEdges({ view: 'front', axis: 1, pick: Math.max }, { view: 'side', axis: 1, pick: Math.min })
        .map(([up, frontEnd, sideEnd]) => `M${map.front(frontEnd, up).join(' ')}L${map.side(sideEnd, up).join(' ')}`);
      const depths = sharedEdges({ view: 'top', axis: 1, pick: Math.max }, { view: 'side', axis: 0, pick: Math.max })
        .map(([depth, topEnd, sideEnd]) => {
          const [sideX, sideY] = map.side(depth, sideEnd);
          return `M${map.top(topEnd, depth).join(' ')}H${sideX}V${sideY}`;
        });
      const boxes = [['top', w, d], ['front', w, h], ['side', d, h]]
        .map(([view, right, top]) => `${polyline(view, [0, 0, right, 0, right, top, 0, top])}Z`);
      const mitreEnd = d * scale + 12;
      return `<path d="${[...boxes, ...widths, ...heights, ...depths].join('')}" stroke="var(--muted)" stroke-width=".8"/>
        <path d="M${sideLeft - gap} ${topBottom + gap}L${sideLeft + mitreEnd} ${topBottom - mitreEnd}" stroke="var(--red)" stroke-width="1.2" stroke-dasharray="6 3"/>
        <text x="${sideLeft + d * scale}" y="${margin - 10}" text-anchor="end" font-size="13" fill="var(--red)" stroke="none">45° mitre line</text>`;
    };
    const placeholder = view => {
      const sizes = { top: [w, d], front: [w, h], side: [d, h] }[view];
      const [x, y] = map[view](0, sizes[1]);
      return `<rect x="${x}" y="${y}" width="${sizes[0] * scale}" height="${sizes[1] * scale}" stroke="var(--muted)" stroke-dasharray="4 4"/>
        <text x="${x + sizes[0]}" y="${y + sizes[1] + 10}" font-size="30" text-anchor="middle" fill="var(--muted)" stroke="none">?</text>`;
    };
    const extension = ([fromX, fromY], [toX, toY]) => {
      const length = Math.hypot(toX - fromX, toY - fromY) || 1;
      const unitX = (toX - fromX) / length;
      const unitY = (toY - fromY) / length;
      return `M${round(fromX + unitX * 3)} ${round(fromY + unitY * 3)}L${round(toX + unitX * 5)} ${round(toY + unitY * 5)}`;
    };
    const drawDim = ({ v, p1, p2, dir, at, t }) => {
      const start = dir === 'h' ? map[v](p1[0], at) : map[v](at, p1[1]);
      const end = dir === 'h' ? map[v](p2[0], at) : map[v](at, p2[1]);
      const label = dir === 'h'
        ? `<text x="${(start[0] + end[0]) / 2}" y="${start[1] - 5}">${t}</text>`
        : `<text transform="translate(${start[0] - 5} ${(start[1] + end[1]) / 2}) rotate(-90)">${t}</text>`;
      return `<path d="${extension(map[v](...p1), start)}${extension(map[v](...p2), end)}"/>
        <path d="M${start[0]} ${start[1]}L${end[0]} ${end[1]}" marker-start="url(#ar)" marker-end="url(#ar)"/>
        <g fill="var(--red)" stroke="none" font-size="14" font-weight="500" text-anchor="middle">${label}</g>`;
    };
    const labels = { top: ['Top', map.top(0, d), -10], front: ['Front', map.front(0, 0), labelOffset('front')], side: ['Right side', map.side(0, 0), labelOffset('side')] };
    const viewLabels = ['top', 'front', 'side'].map(view => {
      const [text, [x, y], offset] = labels[view];
      return `<text x="${x}" y="${y + offset}">${text}</text>`;
    }).join('');
    const body = ['top', 'front', 'side'].map(view => views.includes(view) ? drawView(view) : placeholder(view)).join('');
    return `<svg viewBox="0 0 ${width} ${height}" class="ortho" role="img" aria-label="Orthographic views: top, front and right side${construction ? ', with projection lines and a 45-degree mitre line' : ''}">
      <g fill="none">${construction ? drawConstruction() : ''}</g>
      <g fill="none" stroke="currentColor">${body}</g>
      <g stroke="var(--red)" stroke-width="1" fill="none">${dims.map(drawDim).join('')}</g>
      <g fill="var(--muted)" font-size="13">${viewLabels}</g></svg>`;
  }

  function sheetSvg(boxes) {
    const scale = 1.3;
    const body = boxes.map(([x, y, width, height, label]) => `
      <rect x="${x * scale}" y="${y * scale}" width="${width * scale}" height="${height * scale}" rx="3" fill="var(--f1)" stroke="currentColor" stroke-dasharray="5 3"/>
      <text x="${(x + width / 2) * scale}" y="${(y + height / 2) * scale + 5}" text-anchor="middle" font-size="13" fill="currentColor">${label}</text>`).join('');
    return `<svg viewBox="-4 -4 ${210 * scale + 8} ${297 * scale + 8}" class="sheet" role="img" aria-label="Suggested layout of the A4 sheet">
      <rect x="0" y="0" width="${210 * scale}" height="${297 * scale}" fill="var(--bg)" stroke="currentColor" stroke-width="2"/>${body}
      <text x="${105 * scale}" y="${14 * scale}" text-anchor="middle" font-size="13" fill="var(--muted)">Suggested A4 layout</text></svg>`;
  }

  function figure(spec) {
    if (!spec) return '';
    if (spec.kind === 'svg') return spec.svg;
    if (spec.kind === 'iso') return isoSvg(spec.model);
    if (spec.kind === 'ortho') return orthoSvg(spec.model);
    if (spec.kind === 'sheet') return sheetSvg(spec.boxes);
    if (spec.kind === 'both') return `<div class="pair">${orthoSvg(spec.ortho)}${isoSvg(spec.iso)}</div>`;
    return '';
  }

  const state = {
    completed: new Set(read(STORAGE_COMPLETED, [])),
    current: 1,
    showSolution: false,
    remaining: 0,
    timerId: null,
    menuOpen: false,
  };

  const byId = id => exercises.find(exercise => exercise.id === id);
  const fromHash = () => {
    const match = location.hash.match(/^#exercise-(\d+)$/);
    return match && byId(Number(match[1])) ? Number(match[1]) : null;
  };
  state.current = fromHash() ?? (byId(read(STORAGE_CURRENT, 1)) ? read(STORAGE_CURRENT, 1) : 1);

  const sidebar = document.getElementById('sidebar');
  const content = document.getElementById('content');
  const progress = document.getElementById('progress');
  const formatTime = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  function stopTimer() {
    clearInterval(state.timerId);
    state.timerId = null;
  }

  function renderTimer() {
    const display = document.getElementById('timer');
    const toggle = document.getElementById('timer-toggle');
    if (!display) return;
    display.textContent = state.remaining > 0 ? formatTime(state.remaining) : 'Time’s up';
    display.classList.toggle('over', state.remaining === 0);
    toggle.textContent = state.timerId ? 'Pause' : 'Start';
    toggle.disabled = state.remaining === 0;
  }

  function tick() {
    state.remaining = Math.max(0, state.remaining - 1);
    if (state.remaining === 0) stopTimer();
    renderTimer();
  }

  function renderSidebar() {
    const done = state.completed.size;
    progress.innerHTML = `<span>${done} of ${exercises.length} done</span><span class="bar"><span style="width:${(done / exercises.length) * 100}%"></span></span>`;
    sidebar.innerHTML = levels.map((name, level) => `
      <div class="level"><div class="level-name">${name}</div>
      ${exercises.filter(exercise => exercise.level === level).map(({ id, title }) => `
        <a href="#exercise-${id}" class="item${id === state.current ? ' active' : ''}" ${id === state.current ? 'aria-current="page"' : ''}>
          <span class="number">${id}</span><span class="title">${title}</span><span class="tick" aria-label="${state.completed.has(id) ? 'done' : ''}">${state.completed.has(id) ? '✓' : ''}</span>
        </a>`).join('')}
      </div>`).join('');
    document.body.classList.toggle('menu-open', state.menuOpen);
  }

  function renderContent() {
    const exercise = byId(state.current);
    const done = state.completed.has(exercise.id);
    const list = (items, tag = 'ul') => `<${tag}>${items.map(item => `<li>${item}</li>`).join('')}</${tag}>`;
    content.innerHTML = `
      <div class="head">
        <div>
          <div class="crumb">${levels[exercise.level]} · exercise ${exercise.id} of ${exercises.length}</div>
          <h2>${exercise.title}</h2>
          <div class="meta">${exercise.meta} · about ${exercise.minutes} min</div>
        </div>
        <div class="controls noprint">
          <div class="timer"><span id="timer" aria-live="off">${formatTime(state.remaining)}</span>
            <button type="button" class="btn" id="timer-toggle">Start</button>
            <button type="button" class="btn" id="timer-reset" aria-label="Reset timer">Reset</button></div>
          ${exercise.solution ? `<button type="button" class="btn" id="solution-toggle" aria-expanded="${state.showSolution}">${state.showSolution ? 'Hide solution' : 'Show solution'}</button>` : ''}
          <button type="button" class="btn" id="print">Print sheet</button>
          <button type="button" class="btn ${done ? 'done' : 'primary'}" id="done">${done ? 'Done ✓' : 'Mark done'}</button>
        </div>
      </div>
      ${exercise.intro ? `<p class="intro">${exercise.intro}</p>` : ''}
      <div class="figures${state.showSolution ? ' with-solution' : ''}">
        ${exercise.task ? `<figure class="paper"><figcaption>Task</figcaption>${figure(exercise.task)}</figure>` : ''}
        ${exercise.solution && state.showSolution ? `<figure class="paper solution"><figcaption>Solution</figcaption>${figure(exercise.solution)}</figure>` : ''}
      </div>
      <div class="notes">
        <section><h3>Steps</h3>${list(exercise.steps, 'ol')}</section>
        <section><h3>Tips</h3>${list(exercise.tips)}</section>
        <section><h3>Check yourself</h3><ul class="check">${exercise.check.map(item => `<li>${item}</li>`).join('')}</ul></section>
      </div>
      <div class="pager noprint">
        <button type="button" class="btn" id="previous" ${exercise.id === 1 ? 'disabled' : ''}>← Previous</button>
        <button type="button" class="btn" id="next" ${exercise.id === exercises.length ? 'disabled' : ''}>Next →</button>
      </div>`;
    renderTimer();
  }

  function select(id, { scroll = true } = {}) {
    if (!byId(id)) return;
    stopTimer();
    state.current = id;
    state.showSolution = false;
    state.remaining = byId(id).minutes * 60;
    state.menuOpen = false;
    write(STORAGE_CURRENT, id);
    if (location.hash !== `#exercise-${id}`) history.replaceState(null, '', `#exercise-${id}`);
    renderSidebar();
    renderContent();
    if (scroll) content.scrollIntoView({ block: 'start' });
  }

  function toggleDone() {
    const id = state.current;
    if (state.completed.has(id)) {
      state.completed.delete(id);
      write(STORAGE_COMPLETED, [...state.completed]);
      renderSidebar();
      renderContent();
      return;
    }
    state.completed.add(id);
    write(STORAGE_COMPLETED, [...state.completed]);
    if (id < exercises.length) select(id + 1);
    else { renderSidebar(); renderContent(); }
  }

  content.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.id === 'timer-toggle') {
      if (state.timerId) stopTimer();
      else state.timerId = setInterval(tick, 1000);
      renderTimer();
    }
    if (button.id === 'timer-reset') { stopTimer(); state.remaining = byId(state.current).minutes * 60; renderTimer(); }
    if (button.id === 'solution-toggle') { state.showSolution = !state.showSolution; renderContent(); }
    if (button.id === 'print') window.print();
    if (button.id === 'done') toggleDone();
    if (button.id === 'previous') select(state.current - 1);
    if (button.id === 'next') select(state.current + 1);
  });

  document.getElementById('menu').addEventListener('click', () => {
    state.menuOpen = !state.menuOpen;
    document.getElementById('menu').setAttribute('aria-expanded', state.menuOpen);
    renderSidebar();
  });

  addEventListener('hashchange', () => {
    const id = fromHash();
    if (id && id !== state.current) select(id);
  });

  addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select')) return;
    if (event.key === 'ArrowLeft') select(state.current - 1);
    if (event.key === 'ArrowRight') select(state.current + 1);
  });

  select(state.current, { scroll: false });
}
