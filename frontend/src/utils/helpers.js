export function cardLevelLabel(level) {
  const labels = { 0: 'ว่าง', 1: 'ธรรมดา', 2: 'สำรวจ', 3: 'แรร์', 4: 'ลึกลับ' };
  return labels[level] ?? 'ว่าง';
}

export function cardLevelBadgeClass(level) {
  const classes = { 1: 'badge-common', 2: 'badge-explore', 3: 'badge-rare', 4: 'badge-mystery' };
  return classes[level] ?? '';
}

export function starsToEmoji(stars, max = 3) {
  return Array.from({ length: max }, (_, i) => (i < stars ? '★' : '☆')).join('');
}

export function calcStarsGame1(correct) {
  if (correct === 4) return 3;
  if (correct === 3) return 2;
  if (correct >= 1) return 1;
  return 0;
}

export function calcStarsGame2(correct, timedOut) {
  if (correct === 6 && !timedOut) return 3;
  if (correct >= 4) return 2;
  if (correct >= 2) return 1;
  return 0;
}

export function calcStarsGame3(mistakes) {
  if (mistakes === 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}
