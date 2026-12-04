// ==========================================
// GAME 4: WORLD MAP & SHIPPING CUTSCENE
// ==========================================
const ORIGIN_X = 487;
const ORIGIN_Y = 134;

function buildArcPath(destX, destY) {
  const midX = (ORIGIN_X + destX) / 2;
  const dist = Math.hypot(destX - ORIGIN_X, destY - ORIGIN_Y);
  const midY = Math.min(ORIGIN_Y, destY) - Math.max(22, dist * 0.24);
  return `M${ORIGIN_X} ${ORIGIN_Y} Q${midX} ${midY} ${destX} ${destY}`;
}

function updateMapPreview() {
  const select = document.getElementById('dest-city');
  const option = select.options[select.selectedIndex];
  const destX = parseFloat(option.getAttribute('data-x'));
  const destY = parseFloat(option.getAttribute('data-y'));

  document.getElementById('dest-pin-group').setAttribute('transform', `translate(${destX}, ${destY})`);

  // Keep label badge inside map bounds
  const clampedX = Math.max(42, Math.min(554, destX));
  const labelY = destY < 35 ? destY + 18 : destY - 14;
  document.getElementById('dest-label-group').setAttribute('transform', `translate(${clampedX}, ${labelY})`);
  document.getElementById('dest-pin-label').textContent = option.value;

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

  const arcPath = buildArcPath(destX, destY);
  document.getElementById('cutscene-flight-arc').setAttribute('d', arcPath);
  const destDot = document.getElementById('cutscene-dest-dot');
  destDot.setAttribute('cx', destX);
  destDot.setAttribute('cy', destY);

  document.getElementById('cutscene-title').innerText = `Flying to ${city}`;
  document.getElementById('cutscene-text').innerText = `"${note}"`;

  nextScreen('screen-cutscene');

  const plane = document.getElementById('cutscene-plane');
  const midX = (ORIGIN_X + destX) / 2;
  const dist = Math.hypot(destX - ORIGIN_X, destY - ORIGIN_Y);
  const midY = Math.min(ORIGIN_Y, destY) - Math.max(22, dist * 0.24);

  const duration = 2600;
  const startTime = performance.now();

  function animatePlane(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const invT = 1 - t;
    const x = invT * invT * ORIGIN_X + 2 * invT * t * midX + t * t * destX;
    const y = invT * invT * ORIGIN_Y + 2 * invT * t * midY + t * t * destY;

    const dx = 2 * invT * (midX - ORIGIN_X) + 2 * t * (destX - midX);
    const dy = 2 * invT * (midY - ORIGIN_Y) + 2 * t * (destY - midY);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

    plane.setAttribute('transform', `translate(${x}, ${y}) rotate(${angle})`);

    if (t < 1) {
      requestAnimationFrame(animatePlane);
    }
  }
  requestAnimationFrame(animatePlane);

  setTimeout(() => {
    renderSummary();
    nextScreen('screen-summary');
  }, 3200);
}