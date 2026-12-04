// GLOBAL PACKAGE DATA STORAGE
let packagesSent = [];

// SCREEN SWITCHER
function nextScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
}

// ==========================================
// GAME 1: COOKING LOGIC (WITH IMPOSTORS)
// ==========================================
let addedIngredients = [];

function addIngredient(name, isAuthentic, btn) {
  const feedback = document.getElementById('cook-feedback');
  const potBox = document.getElementById('pot-box');

  if (!isAuthentic) {
    // Impostor clicked! Shake pot and reset progress
    potBox.classList.remove('shake');
    void potBox.offsetWidth; // Trigger reflow to restart animation
    potBox.classList.add('shake');

    feedback.classList.add('feedback-error');
    feedback.innerText = `❌ ${name} isn't in authentic Camalig Pinangat! Pot reset.`;

    addedIngredients = [];
    document.getElementById('pot-contents').innerHTML = '';
    document.getElementById('btn-cook-next').classList.add('hidden');
    document.querySelectorAll('.ing-card').forEach(b => b.disabled = false);
    return;
  }

  if (!addedIngredients.includes(name)) {
    addedIngredients.push(name);
    btn.disabled = true;

    feedback.classList.remove('feedback-error');
    feedback.innerText = `✓ Added ${name} (${addedIngredients.length} / 4)`;

    const badge = document.createElement('span');
    badge.className = 'tag-badge';
    badge.innerText = `✓ ${name}`;
    document.getElementById('pot-contents').appendChild(badge);
  }

  if (addedIngredients.length >= 4) {
    feedback.innerText = '🔥 All 4 authentic ingredients packed!';
    document.getElementById('btn-cook-next').classList.remove('hidden');
  }
}

// ==========================================
// GAME 2: FARMING LOGIC (3x3 GRID + TIMER)
// ==========================================
let harvestedCount = 0;
let farmTimeLeft = 15;
let farmTimerInterval = null;
let farmGameActive = false;

function startFarmGame() {
  clearInterval(farmTimerInterval);
  harvestedCount = 0;
  farmTimeLeft = 15;
  farmGameActive = true;

  document.getElementById('btn-farm-next').classList.add('hidden');
  document.getElementById('btn-farm-retry').classList.add('hidden');
  document.getElementById('farm-feedback').innerText = '';
  document.getElementById('farm-feedback').classList.remove('feedback-error');
  document.getElementById('farm-status').innerText = '🌱 0 / 5';

  const timerEl = document.getElementById('farm-timer');
  timerEl.innerText = `⏱️ ${farmTimeLeft}s`;
  timerEl.classList.remove('timer-danger');

  // Create 5 Linsa (true) and 4 Opon wild boars (false), shuffled
  const plots = [true, true, true, true, true, false, false, false, false]
    .sort(() => Math.random() - 0.5);

  const grid = document.getElementById('farm-grid');
  grid.innerHTML = '';

  plots.forEach(isLinsa => {
    const btn = document.createElement('button');
    btn.className = 'crop-btn';
    btn.innerHTML = `<span class="crop-emoji">${isLinsa ? '🌱' : '🐗'}</span>`;
    btn.onclick = () => harvestCrop(btn, isLinsa);
    grid.appendChild(btn);
  });

  nextScreen('screen-game2');

  farmTimerInterval = setInterval(() => {
    farmTimeLeft--;
    updateTimerDisplay();

    if (farmTimeLeft <= 0) {
      endFarmGame(false);
    }
  }, 1000);
}

function updateTimerDisplay() {
  const timerEl = document.getElementById('farm-timer');
  const displayTime = Math.max(0, farmTimeLeft);
  timerEl.innerText = `⏱️ ${displayTime}s`;
  if (displayTime <= 5) {
    timerEl.classList.add('timer-danger');
  }
}

function harvestCrop(btn, isLinsa) {
  if (!farmGameActive) return;

  const feedback = document.getElementById('farm-feedback');

  if (isLinsa) {
    btn.style.opacity = '0.25';
    btn.disabled = true;
    harvestedCount++;
    document.getElementById('farm-status').innerText = `🌱 ${harvestedCount} / 5`;

    if (harvestedCount >= 5) {
      endFarmGame(true);
    }
  } else {
    // Wild boar penalty: -3 seconds
    farmTimeLeft -= 3;
    updateTimerDisplay();
    btn.classList.remove('shake');
    void btn.offsetWidth;
    btn.classList.add('shake');

    feedback.classList.add('feedback-error');
    feedback.innerText = '🐗 Wild Opon! -3 seconds penalty!';

    if (farmTimeLeft <= 0) {
      endFarmGame(false);
    }
  }
}

function endFarmGame(won) {
  farmGameActive = false;
  clearInterval(farmTimerInterval);
  document.querySelectorAll('#farm-grid .crop-btn').forEach(b => b.disabled = true);

  const feedback = document.getElementById('farm-feedback');
  if (won) {
    feedback.classList.remove('feedback-error');
    feedback.innerText = `🎉 Harvested all 5 Linsa with ${farmTimeLeft}s to spare!`;
    document.getElementById('btn-farm-next').classList.remove('hidden');
  } else {
    feedback.classList.add('feedback-error');
    feedback.innerText = '⌛ Time ran out before the harvest finished!';
    document.getElementById('btn-farm-retry').classList.remove('hidden');
  }
}

// ==========================================
// GAME 3: CHRONOLOGICAL ARCHIVE SORTING
// ==========================================
let expectedOrder = 1;

function sortArchive(btn, infoText) {
  const order = parseInt(btn.getAttribute('data-order'), 10);
  const feedback = document.getElementById('archive-feedback');

  if (order !== expectedOrder) {
    btn.classList.remove('shake');
    void btn.offsetWidth;
    btn.classList.add('shake');
    feedback.classList.add('feedback-error');
    feedback.innerText = `❌ Out of order! Find historical event #${expectedOrder} first.`;
    return;
  }

  btn.style.display = 'none';
  expectedOrder++;

  const item = document.createElement('div');
  item.style.fontSize = '12.5px';
  item.style.marginTop = '6px';
  item.style.textAlign = 'left';
  item.innerText = `📂 ${infoText}`;
  document.getElementById('sorted-list').appendChild(item);

  if (expectedOrder <= 4) {
    feedback.classList.remove('feedback-error');
    feedback.innerText = `✓ Saved! Next: Select historical event #${expectedOrder} of 4`;
  } else {
    feedback.classList.remove('feedback-error');
    feedback.innerText = '🏛️ All 4 eras preserved in exact chronological order!';
    document.getElementById('btn-archive-next').classList.remove('hidden');
  }
}

// ==========================================
// GAME 4: WORLD MAP & SHIPPING CUTSCENE
// ==========================================
const ORIGIN_X = 312;
const ORIGIN_Y = 96;

function buildArcPath(destX, destY) {
  const midX = (ORIGIN_X + destX) / 2;
  const dist = Math.hypot(destX - ORIGIN_X, destY - ORIGIN_Y);
  const midY = Math.min(ORIGIN_Y, destY) - Math.max(18, dist * 0.25);
  return `M${ORIGIN_X} ${ORIGIN_Y} Q${midX} ${midY} ${destX} ${destY}`;
}

function updateMapPreview() {
  const select = document.getElementById('dest-city');
  const option = select.options[select.selectedIndex];
  const destX = parseFloat(option.getAttribute('data-x'));
  const destY = parseFloat(option.getAttribute('data-y'));

  document.getElementById('dest-pin-group').setAttribute('transform', `translate(${destX}, ${destY})`);

  const label = document.getElementById('dest-pin-label');
  label.setAttribute('x', destX > 320 ? destX - 45 : destX - 18);
  label.setAttribute('y', destY - 11);
  label.textContent = option.value;

  document.getElementById('map-flight-arc').setAttribute('d', buildArcPath(destX, destY));
}

function triggerDelivery() {
  const select = document.getElementById('dest-city');
  const option = select.options[select.selectedIndex];
  const city = option.value;
  const destX = parseFloat(option.getAttribute('data-x'));
  const destY = parseFloat(option.getAttribute('data-y'));
  const note = document.getElementById('package-msg').value.trim() || 'Warm thoughts and home flavors from Camalig!';

  packagesSent.push({
    city: city,
    message: note,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  // Setup Cutscene Map Arc & Destination Dot
  const arcPath = buildArcPath(destX, destY);
  document.getElementById('cutscene-flight-arc').setAttribute('d', arcPath);
  const destDot = document.getElementById('cutscene-dest-dot');
  destDot.setAttribute('cx', destX);
  destDot.setAttribute('cy', destY);

  document.getElementById('cutscene-title').innerText = `Flying to ${city}`;
  document.getElementById('cutscene-text').innerText = `"${note}"`;

  nextScreen('screen-cutscene');

  // Animate plane along quadratic Bezier curve from Camalig to Destination
  const plane = document.getElementById('cutscene-plane');
  const midX = (ORIGIN_X + destX) / 2;
  const dist = Math.hypot(destX - ORIGIN_X, destY - ORIGIN_Y);
  const midY = Math.min(ORIGIN_Y, destY) - Math.max(18, dist * 0.25);

  const duration = 2600;
  const startTime = performance.now();

  function animatePlane(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const invT = 1 - t;
    const x = invT * invT * ORIGIN_X + 2 * invT * t * midX + t * t * destX;
    const y = invT * invT * ORIGIN_Y + 2 * invT * t * midY + t * t * destY;

    plane.setAttribute('x', x);
    plane.setAttribute('y', y);

    if (t < 1) {
      requestAnimationFrame(animatePlane);
    }
  }
  requestAnimationFrame(animatePlane);

  // Transition to Final Web Summary after flight completes
  setTimeout(() => {
    renderSummary();
    nextScreen('screen-summary');
  }, 3200);
}

// ==========================================
// RENDER SUMMARY & RESET
// ==========================================
function renderSummary() {
  const container = document.getElementById('summary-grid');
  container.innerHTML = '';

  packagesSent.forEach((pkg, index) => {
    const card = document.createElement('div');
    card.className = 'summary-card';
    card.innerHTML = `
      <strong>📦 Package #${index + 1} to ${pkg.city}</strong>
      <p>"${pkg.message}"</p>
      <small style="color:#a0aec0;">Sent at ${pkg.time}</small>
    `;
    container.appendChild(card);
  });
}

function resetApp() {
  addedIngredients = [];
  expectedOrder = 1;
  document.getElementById('pot-contents').innerHTML = '';
  document.getElementById('cook-feedback').innerText = 'Pot is empty (0 / 4)';
  document.getElementById('cook-feedback').classList.remove('feedback-error');
  document.querySelectorAll('.ing-card').forEach(b => b.disabled = false);

  document.getElementById('sorted-list').innerHTML = '';
  document.getElementById('archive-feedback').innerText = 'Step 1 of 4: Select the earliest event';
  document.getElementById('archive-feedback').classList.remove('feedback-error');
  document.querySelectorAll('.archive-btn').forEach(b => b.style.display = 'block');

  document.getElementById('package-msg').value = '';
  document.getElementById('btn-cook-next').classList.add('hidden');
  document.getElementById('btn-archive-next').classList.add('hidden');

  nextScreen('screen-title');
}