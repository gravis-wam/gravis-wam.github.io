(() => {
  'use strict';
  const data = window.GRAVIS_DATA;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Both cases share baseline choices, with independent synchronized playback.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const baselineModels = data.comparison.models.filter(model => model.id !== 'gravis');
  const selectedBaselines = ['kling', 'wan3'];
  const modelName = id => data.comparison.models.find(model => model.id === id).name;
  const defaultPlayback = () => !reducedMotion.matches && !navigator.connection?.saveData;
  $('#comparison-examples').innerHTML = Object.entries(data.comparison.cases).map(([caseId, task]) => `
    <article class="comparison-example" data-case="${caseId}" aria-labelledby="comparison-${caseId}-title">
      <div class="comparison-case-heading">
        <h3 id="comparison-${caseId}-title">${escape(task.title)}</h3>
      </div>
      <div class="comparison-grid">${['gravis', ...selectedBaselines].map((id, slot) => `
        <article class="comparison-card${slot === 0 ? ' comparison-ours' : ''}">
          <div class="comparison-model"><strong>${escape(modelName(id))}</strong>${slot === 0 ? '<span>Ours</span>' : ''}</div>
          <video class="comparison-video" muted playsinline preload="none" poster="assets/images/robot-${caseId}-${id}.webp" data-src="assets/media/robot-${caseId}-${id}.mp4" aria-label="${escape(task.title)} — ${escape(modelName(id))}"></video>
        </article>`).join('')}</div>
      <div class="comparison-controls">
        <button class="comparison-control comparison-play" type="button"><svg viewBox="0 0 16 16" aria-hidden="true"></svg><span>Play</span></button>
        <button class="comparison-control comparison-restart" type="button" aria-label="Restart ${escape(task.title)} comparison"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8a6.5 6.5 0 1 1 0 5M4 3v5h5"/></svg></button>
        <label for="comparison-${caseId}-seek" class="sr-only">${escape(task.title)} playback position</label><input id="comparison-${caseId}-seek" class="comparison-seek" type="range" min="0" max="1000" value="0" aria-valuetext="0 seconds">
        <span class="comparison-time">0.0 / ${task.horizon.toFixed(1)} s</span><span class="comparison-rate">1×</span>
      </div>
      <p class="comparison-status" role="status"></p>
    </article>`).join('');

  function createComparisonPlayer(section) {
    const caseId = section.dataset.case;
    const task = data.comparison.cases[caseId];
    const videos = [...section.querySelectorAll('video')];
    const names = [...section.querySelectorAll('.comparison-model strong')];
    const playButton = section.querySelector('.comparison-play');
    const seekControl = section.querySelector('.comparison-seek');
    const timeLabel = section.querySelector('.comparison-time');
    const status = section.querySelector('.comparison-status');
    let enabled = defaultPlayback();
    let visible = false;
    let frame = 0;
    let version = 0;
    let startingVersion = null;
    function displayTime(time) {
      seekControl.value = Math.round(time / task.horizon * 1000);
      seekControl.setAttribute('aria-valuetext', `${time.toFixed(1)} of ${task.horizon.toFixed(1)} seconds`);
      timeLabel.textContent = `${time.toFixed(1)} / ${task.horizon.toFixed(1)} s`;
    }
    function updateControls() {
      const label = enabled ? 'Pause' : 'Play';
      playButton.setAttribute('aria-label', `${label} ${task.title} comparison`);
      playButton.setAttribute('aria-pressed', String(enabled));
      playButton.querySelector('span').textContent = label;
      playButton.querySelector('svg').innerHTML = enabled ? '<path d="M5 3v10M11 3v10"/>' : '<path d="m5 3 8 5-8 5z"/>';
    }
    function pause() {
      cancelAnimationFrame(frame); frame = 0;
      videos.forEach(video => video.pause());
    }
    function seek(time) {
      videos.forEach(video => { if (video.readyState >= 1) video.currentTime = time; });
      displayTime(time);
    }
    function tick() {
      if (!enabled || !visible || document.hidden) { pause(); return; }
      let time = videos[0].currentTime;
      if (time >= task.horizon - 0.03) { seek(0); time = 0; }
      videos.slice(1).forEach(video => {
        if (!video.seeking && video.readyState >= 2 && Math.abs(video.currentTime - time) > 0.12) video.currentTime = time;
      });
      displayTime(time);
      frame = requestAnimationFrame(tick);
    }
    async function updatePlayback() {
      updateControls();
      if (!visible || document.hidden) { pause(); return; }
      // Load visible cases even when paused, keeping scrubbing available.
      videos.forEach(video => {
        if (video.getAttribute('src') !== video.dataset.src) { video.src = video.dataset.src; video.load(); }
      });
      if (!enabled) { pause(); return; }
      if (startingVersion === version || !videos.every(video => video.readyState >= 2)) return;
      const currentVersion = version;
      startingVersion = currentVersion;
      const outcomes = await Promise.allSettled(videos.map(video => video.play()));
      if (currentVersion !== version) return;
      startingVersion = null;
      if (!enabled || !visible || document.hidden) { pause(); return; }
      if (outcomes.some(result => result.status === 'rejected')) {
        pause(); enabled = false; updateControls();
        status.textContent = 'Press Play to start the comparison.';
        return;
      }
      status.textContent = '';
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function refreshModels() {
      version += 1;
      pause();
      ['gravis', ...selectedBaselines].forEach((modelId, slot) => {
        const video = videos[slot];
        const file = `robot-${caseId}-${modelId}`;
        names[slot].textContent = modelName(modelId);
        video.poster = `assets/images/${file}.webp`;
        video.dataset.src = `assets/media/${file}.mp4`;
        video.setAttribute('aria-label', `${task.title} — ${modelName(modelId)}`);
        if (video.getAttribute('src') && video.getAttribute('src') !== video.dataset.src) {
          video.src = video.dataset.src; video.load();
        }
      });
      status.textContent = '';
      seek(0);
      updatePlayback();
    }
    videos.forEach(video => {
      video.addEventListener('canplay', updatePlayback);
      video.addEventListener('error', () => {
        pause(); enabled = false; updateControls();
        status.textContent = 'A video could not be loaded. Select another model to compare.';
      });
    });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting; updatePlayback();
    }, { threshold: 0.01 }).observe(section);
    playButton.addEventListener('click', () => { enabled = !enabled; updatePlayback(); });
    section.querySelector('.comparison-restart').addEventListener('click', () => { seek(0); updatePlayback(); });
    seekControl.addEventListener('input', () => seek(Number(seekControl.value) / 1000 * (task.horizon - 0.04)));
    document.addEventListener('visibilitychange', updatePlayback);
    reducedMotion.addEventListener('change', () => { enabled = defaultPlayback(); updatePlayback(); });
    updateControls();
    return { refreshModels };
  }
  const comparisonPlayers = $$('.comparison-example').map(createComparisonPlayer);
  function updateModelChoices() {
    $$('[data-model-slot]').forEach(group => {
      const selected = selectedBaselines[Number(group.dataset.modelSlot)];
      group.querySelectorAll('button').forEach(button => {
        const checked = button.dataset.model === selected;
        button.setAttribute('aria-checked', String(checked));
        button.tabIndex = checked ? 0 : -1;
      });
    });
  }
  function selectBaseline(slot, modelId) {
    if (selectedBaselines[slot] === modelId) return;
    const otherSlot = 1 - slot;
    // Keep two distinct comparisons by swapping when the other choice is selected.
    if (selectedBaselines[otherSlot] === modelId) selectedBaselines[otherSlot] = selectedBaselines[slot];
    selectedBaselines[slot] = modelId;
    updateModelChoices();
    comparisonPlayers.forEach(player => player.refreshModels());
  }
  $$('[data-model-slot]').forEach(group => {
    const slot = Number(group.dataset.modelSlot);
    group.innerHTML = baselineModels.map(model => `<button type="button" class="model-choice" role="radio" data-model="${model.id}" aria-checked="false" tabindex="-1"><span class="model-choice-indicator" aria-hidden="true"></span>${escape(model.name)}</button>`).join('');
    const buttons = [...group.querySelectorAll('button')];
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => selectBaseline(slot, button.dataset.model));
      button.addEventListener('keydown', event => {
        let target;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = (index + 1) % buttons.length;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = (index - 1 + buttons.length) % buttons.length;
        if (event.key === 'Home') target = 0;
        if (event.key === 'End') target = buttons.length - 1;
        if (target !== undefined) { event.preventDefault(); buttons[target].focus(); selectBaseline(slot, buttons[target].dataset.model); }
      });
    });
  });
  updateModelChoices();

  // Shared accessible tab keyboard behavior.
  function setupTabs(selector, onSelect) {
    const buttons = $$(selector);
    function activate(button) {
      buttons.forEach((item) => { const active = item === button; item.setAttribute('aria-selected', String(active)); item.tabIndex = active ? 0 : -1; });
      onSelect(button);
    }
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => activate(button));
      button.addEventListener('keydown', (event) => {
        let target;
        if (event.key === 'ArrowRight') target = (index + 1) % buttons.length;
        if (event.key === 'ArrowLeft') target = (index - 1 + buttons.length) % buttons.length;
        if (event.key === 'Home') target = 0;
        if (event.key === 'End') target = buttons.length - 1;
        if (target !== undefined) { event.preventDefault(); buttons[target].focus(); activate(buttons[target]); }
      });
    });
  }

  // Both real-world protocols remain visible; every task has its own player.
  $$('[data-demo-group]').forEach((section) => {
    const group = data.demos[section.dataset.demoGroup];
    const grid = section.querySelector('.real-demo-grid');
    const speed = section.querySelector('select');
    const renderCard = (item, heading = 'h3') => {
      const instructions = item.instructions
        ? `<p class="instruction-sequence-label">Sequential instructions</p><ol>${item.instructions.map(text => `<li>${escape(text)}</li>`).join('')}</ol>`
        : `<p>“${escape(item.instruction)}”</p>`;
      return `<article class="real-demo-card"><video controls autoplay loop playsinline muted preload="none" poster="assets/images/${item.id}.webp" data-src="assets/media/${item.id}.mp4" aria-label="${escape(item.title)} demonstration"></video><div class="real-demo-caption"><${heading}>${escape(item.title)}</${heading}>${instructions}</div></article>`;
    };
    if (group.groups) {
      grid.classList.add('is-grouped');
      grid.innerHTML = group.groups.map(task => {
        const items = group.items.filter(item => item.group === task.id);
        const headingId = `${section.dataset.demoGroup}-${task.id}-heading`;
        return `<section class="direct-task-section" aria-labelledby="${headingId}"><h3 id="${headingId}" class="direct-task-heading">${escape(task.title)}</h3><div class="direct-task-grid${items.length === 1 ? ' single-demo' : items.length === 2 ? ' two-demos' : ''}">${items.map(item => renderCard(item, 'h4')).join('')}</div></section>`;
      }).join('');
    } else {
      grid.innerHTML = group.items.map(item => renderCard(item)).join('');
    }
    const videos = [...grid.querySelectorAll('video')];
    const applySpeed = () => videos.forEach((video) => { video.defaultPlaybackRate = video.playbackRate = Number(speed.value); });
    speed.value = String(group.speed);
    speed.addEventListener('change', applySpeed);
    videos.forEach((video) => video.addEventListener('loadedmetadata', applySpeed));
    applySpeed();
  });

  // Start demos as they enter view; avoid decoding all long recordings at once.
  const visibleDemos = new Set();
  function updateDemoPlayback(video) {
    const visible = visibleDemos.has(video) && !document.hidden;
    video.autoplay = visible && defaultPlayback();
    if (visible && !video.getAttribute('src')) video.src = video.dataset.src;
    if (!video.autoplay) { video.pause(); return; }
    video.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
  }
  const demoObserver = new IntersectionObserver(entries => {
    entries.forEach(({ target: video, isIntersecting }) => {
      if (isIntersecting) visibleDemos.add(video);
      else visibleDemos.delete(video);
      updateDemoPlayback(video);
    });
  }, { threshold: 0.05 });
  $$('.real-demo-card video').forEach(video => demoObserver.observe(video));
  document.addEventListener('visibilitychange', () => visibleDemos.forEach(updateDemoPlayback));
  reducedMotion.addEventListener('change', () => visibleDemos.forEach(updateDemoPlayback));

  function renderResults(group, key) {
    const result = data.results[key];
    const field = selector => group.querySelector(selector);
    const max = result.columns.map((_, column) => Math.max(...result.rows.map((row) => row[column + 1])));
    field('[data-result-title]').textContent = result.title;
    field('[data-result-description]').textContent = result.description;
    field('[data-insight-number]').innerHTML = `${escape(result.number)}<span>${escape(result.unit)}</span>`;
    field('[data-insight-heading]').textContent = result.heading;
    field('[data-insight-copy]').textContent = result.insight;
    field('[data-results-table]').innerHTML = `<caption class="sr-only">${escape(result.title)} results</caption><thead><tr><th scope="col">Method</th>${result.columns.map((column) => `<th scope="col">${escape(column)}</th>`).join('')}</tr></thead><tbody>${result.rows.map((row) => `<tr${row[0] === 'Gravis-WAM' ? ' class="ours"' : ''}><th scope="row">${escape(row[0])}${row[0] === 'Gravis-WAM' ? ' <span>Ours</span>' : ''}</th>${row.slice(1).map((value, column) => `<td${value === max[column] ? ' class="best"' : ''}>${value.toFixed(key === 'ebench' ? 1 : 2)}</td>`).join('')}</tr>`).join('')}</tbody>`;
  }
  $$('[data-result-group]').forEach(group => {
    const panel = group.querySelector('[role="tabpanel"]');
    setupTabs(`[data-result-group="${group.dataset.resultGroup}"] [data-result]`, button => {
      panel.setAttribute('aria-labelledby', button.id);
      renderResults(group, button.dataset.result);
    });
    renderResults(group, group.querySelector('[data-result][aria-selected="true"]').dataset.result);
  });

  function renderVideoScores(metric) {
    const result = data.videoMetrics[metric];
    $('#video-chart-title').textContent = result.title;
    $('#video-bars').innerHTML = result.rows.map(([name, value]) => `<div class="score-row"><div class="score-label"><span${name === 'Gravis-Video' ? ' class="ours-label"' : ''}>${escape(name)}</span><b>${value.toFixed(2)}</b></div><div class="score-track" aria-hidden="true"><i${name === 'Gravis-Video' ? ' class="ours-score"' : ''} style="--bar:${value / 5 * 100}%"></i></div></div>`).join('');
    $$('[data-video-metric]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.videoMetric === metric)));
  }
  $$('[data-video-metric]').forEach((button) => button.addEventListener('click', () => renderVideoScores(button.dataset.videoMetric)));
  renderVideoScores('EC');

  const dialog = $('#figure-dialog');
  $$('[data-figure]').forEach((button) => button.addEventListener('click', () => {
    $('#expanded-figure').src = button.dataset.figure;
    $('#expanded-figure').alt = button.querySelector('img').alt;
    $('#figure-dialog-title').textContent = button.dataset.figureTitle;
    dialog.showModal(); document.body.classList.add('scroll-locked');
  }));
  $('#close-figure').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => document.body.classList.remove('scroll-locked'));
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

  $('#copy-citation').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#bibtex').textContent);
      $('#copy-citation span').textContent = 'Copied';
      $('#copy-status').textContent = 'BibTeX copied to clipboard.';
      setTimeout(() => { $('#copy-citation span').textContent = 'Copy BibTeX'; }, 2200);
    } catch {
      const range = document.createRange(); range.selectNodeContents($('#bibtex'));
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      $('#copy-status').textContent = 'Citation selected. Use your browser’s Copy command.';
    }
  });
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) $$('.nav-shell nav a').forEach((link) => link.classList.toggle('active', link.hash === `#${target.id}`));
    });
  }, { rootMargin: '-15% 0px -65% 0px' });
  ['method','demonstrations','results','citation'].forEach((id) => navObserver.observe(document.getElementById(id)));
})();
