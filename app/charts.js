// HomeBudget canvas charts. Plain 2D canvas, no libraries, no network.
// Two charts: horizontal bars per spending category, and grouped monthly
// bars (income vs expenses) for the six-month history.

const COLORS = ['#2563eb', '#0891b2', '#059669', '#d97706', '#dc2626', '#7c3aed', '#db2777', '#65a30d'];

export function drawCategoryBars(canvas, rows) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  if (!rows.length) return;
  const max = Math.max(...rows.map((r) => r.amount));
  const barH = 22;
  const gap = 14;
  const labelW = 110;
  ctx.font = '13px system-ui, sans-serif';
  rows.forEach((row, i) => {
    const y = 8 + i * (barH + gap);
    const barW = Math.max(4, ((width - labelW - 90) * row.amount) / max);
    ctx.fillStyle = '#334155';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.category, labelW - 8, y + barH / 2);
    ctx.fillStyle = COLORS[i % COLORS.length];
    ctx.fillRect(labelW, y, barW, barH);
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'left';
    ctx.fillText(`$${row.amount.toLocaleString('en-US')}`, labelW + barW + 8, y + barH / 2);
  });
  void height;
}

export function drawHistoryBars(canvas, months) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  if (!months.length) return;
  const max = Math.max(...months.flatMap((m) => [m.income, m.expenses]));
  const padBottom = 24;
  const padTop = 8;
  const slot = width / months.length;
  const barW = Math.min(26, (slot - 16) / 2);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  months.forEach((m, i) => {
    const cx = slot * i + slot / 2;
    const scale = (v) => ((height - padBottom - padTop) * v) / max;
    const incH = scale(m.income);
    const expH = scale(m.expenses);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(cx - barW - 2, height - padBottom - incH, barW, incH);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx + 2, height - padBottom - expH, barW, expH);
    ctx.fillStyle = '#334155';
    ctx.fillText(m.month.replace(' 2026', ''), cx, height - 8);
  });
  // Legend, top-left.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(8, 10, 12, 12);
  ctx.fillStyle = '#334155';
  ctx.fillText('Income', 24, 20);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(88, 10, 12, 12);
  ctx.fillStyle = '#334155';
  ctx.fillText('Expenses', 104, 20);
}
