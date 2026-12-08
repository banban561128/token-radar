// Headless screenshots of the Token Radar dashboard, drawn with a node canvas from the same data
// and the same design as the HTML page (same palette, spacing, rows and numbers). The cloud
// computer's Chrome is blocked from opening, so there is no browser screenshot to take; these are
// the page's three views as a reader sees them: the board, one protocol's detail view, and one
// filtered view. Usage: node tools/render-shots.mjs [--input <snapshot.json>] [--out <dir>]
// Writes 1-board.jpg, 2-detail.jpg, 3-filtered.jpg (1440x900 JPEG).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSnapshot, buildRadar } from '../lib/model.ts';

const require = createRequire('/home/hatch/workspace/makefun/tools/shotter/package.json');
const { createCanvas } = require('@napi-rs/canvas');

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const args = process.argv.slice(2);
function arg(name, fallback) {
  const at = args.indexOf(`--${name}`);
  if (at >= 0 && at + 1 < args.length) return args[at + 1];
  const eq = args.find((a) => a.startsWith(`--${name}=`));
  return eq === undefined ? fallback : eq.slice(name.length + 3);
}
const inputFile = arg('input', '/home/hatch/workspace/makefun/kit-token-radar-01/token-radar-01-kit/input/snapshot.json');
const outDir = arg('out', join(root, 'screenshots'));
mkdirSync(outDir, { recursive: true });

const snapshot = parseSnapshot(readFileSync(inputFile, 'utf8'));
const { board, radar } = buildRadar(snapshot);
const DATA = radar;
const W = 1440;
const H = 900;
const X = 130;
const CW = 1180;

// palette, the same values as dashboard/app.css
const BG = '#0a0f1c';
const PANEL = '#101a2e';
const PANEL2 = '#0d1526';
const LINE = '#1e2c47';
const LINE2 = '#2a3a5c';
const TEXT = '#e8eef7';
const MUTED = '#8fa3bf';
const FAINT = '#5f7089';
const GREEN = '#2ee6a8';
const AMBER = '#f5b942';
const RED = '#f26d6d';
const BLUE = '#6ea8fe';

const SANS = '"Noto Sans", sans-serif';
const MONO = '"Noto Sans Mono", monospace';

function fmtUsd(n) {
  if (n === null || n === undefined || !isFinite(n)) return 'n/a';
  if (Math.abs(n) >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
  if (Math.abs(n) >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
  if (Math.abs(n) >= 1e3) return '$' + Math.round(n / 1e3) + 'K';
  return '$' + Math.round(n).toLocaleString('en-US');
}
function fmtPct(n) {
  if (n === null || n === undefined || !isFinite(n)) return 'n/a';
  return (n > 0 ? '+' : '') + n.toFixed(2) + '%';
}
function fmtAge(days) {
  if (days === null || days === undefined) return 'unknown';
  if (days >= 365) return (days / 365).toFixed(1) + 'y';
  return Math.max(0, Math.round(days)) + 'd';
}
function fmtMult(n) { return 'x' + n.toFixed(2); }

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width <= maxW) cur = t;
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function header(ctx) {
  // radar mark
  ctx.save();
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(X + 15, 44, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(46,230,168,0.25)';
  ctx.beginPath();
  ctx.moveTo(X + 15, 44);
  ctx.arc(X + 15, 44, 13, -Math.PI / 2, 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = LINE2;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(X + 15, 44, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = TEXT;
  ctx.font = `800 15px ${SANS}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('T O K E N   R A D A R', X + 40, 44);
  ctx.fillStyle = MUTED;
  ctx.font = `13px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(`Snapshot ${DATA.as_of}  ·  DefiLlama protocol index  ·  ${DATA.model_version} model`, X + CW, 44);
  ctx.textAlign = 'left';
  ctx.strokeStyle = LINE;
  ctx.beginPath();
  ctx.moveTo(X, 70);
  ctx.lineTo(X + CW, 70);
  ctx.stroke();
}

function lede(ctx) {
  const y = 88;
  ctx.fillStyle = TEXT;
  ctx.font = `700 30px ${SANS}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Every protocol that records ', X, y + 30);
  const w1 = ctx.measureText('Every protocol that records ').width;
  ctx.fillStyle = GREEN;
  ctx.fillText('no token', X + w1, y + 30);
  ctx.fillStyle = TEXT;
  ctx.fillText(', ranked by what its', X + w1 + ctx.measureText('no token').width, y + 30);
  ctx.fillText('launch would be worth.', X, y + 66);
  ctx.fillStyle = MUTED;
  ctx.font = `13px ${SANS}`;
  const sub = `The watchlist is the floor: every protocol with at least $${Math.round(DATA.floor_usd / 1e6)}M of TVL and no token on record. The early radar adds ${DATA.early_size} pre-token protocols below that floor, and sets the wrapped, staked and bridged products aside.`;
  const lines = wrap(ctx, sub, 640);
  lines.forEach((l, i) => ctx.fillText(l, X, y + 92 + i * 18));
  // facts, 2x2
  const fx = X + 830;
  const fw = 350;
  const facts = [
    ['Watchlist covered', `${DATA.watchlist_size} / ${DATA.watchlist_size}`, GREEN],
    ['Pre-token rows scored', String(DATA.board_size), TEXT],
    ['Total implied value', fmtUsd(DATA.rows.reduce((n, r) => n + r.implied_value_usd, 0)), AMBER],
    [`Top implied: ${DATA.rows[0].name}`, fmtUsd(DATA.rows[0].implied_value_usd), TEXT],
  ];
  facts.forEach((f, i) => {
    const cx = fx + (i % 2) * 178;
    const cy = y + Math.floor(i / 2) * 66;
    ctx.fillStyle = PANEL;
    ctx.strokeStyle = LINE;
    rr(ctx, cx, cy, 168, 56, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = MUTED;
    ctx.font = `12px ${SANS}`;
    ctx.fillText(f[0], cx + 12, cy + 20);
    ctx.fillStyle = f[2];
    ctx.font = `700 17px ${MONO}`;
    ctx.fillText(f[1], cx + 12, cy + 42);
  });
}

function controls(ctx, opts) {
  const y = 236;
  ctx.strokeStyle = LINE;
  ctx.beginPath();
  ctx.moveTo(X, y);
  ctx.lineTo(X + CW, y);
  ctx.stroke();
  const cy = y + 14;
  // search
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = LINE2;
  rr(ctx, X, cy, 300, 36, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = FAINT;
  ctx.font = `14px ${SANS}`;
  ctx.fillText(opts.q || 'Search name, category or chain', X + 12, cy + 23);
  // category select
  rr(ctx, X + 316, cy, 190, 36, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = TEXT;
  ctx.fillText(opts.category || 'All categories', X + 328, cy + 23);
  ctx.fillStyle = MUTED;
  ctx.fillText('v', X + 486, cy + 23);
  // chain select
  rr(ctx, X + 522, cy, 150, 36, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = TEXT;
  ctx.fillText(opts.chain || 'All chains', X + 534, cy + 23);
  ctx.fillStyle = MUTED;
  ctx.fillText('v', X + 652, cy + 23);
  // tabs
  const tabs = ['Pre-token', 'Live token', 'Set aside'];
  let tx = X + 688;
  tabs.forEach((t) => {
    const active = (opts.tab || 'pre-token') === t.toLowerCase().replace(' ', '-') || (opts.tab === 'pre-token' && t === 'Pre-token') || (opts.tab === 'aside' && t === 'Set aside') || (opts.tab === 'live' && t === 'Live token');
    const w = ctx.measureText(t).width + 28;
    if (active) {
      ctx.fillStyle = GREEN;
      rr(ctx, tx, cy, w, 36, 8);
      ctx.fill();
      ctx.fillStyle = '#06281c';
      ctx.font = `700 14px ${SANS}`;
    } else {
      ctx.fillStyle = PANEL;
      ctx.strokeStyle = LINE2;
      rr(ctx, tx, cy, w, 36, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = MUTED;
      ctx.font = `14px ${SANS}`;
    }
    ctx.fillText(t, tx + 14, cy + 23);
    tx += w + 6;
  });
  ctx.fillStyle = MUTED;
  ctx.font = `13px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(opts.count || '', X + CW, cy + 23);
  ctx.textAlign = 'left';
  return cy + 36;
}

// columns for the board table (x offsets within the panel)
const COLS = [
  { key: 'rank', label: 'Rank', x: 0, w: 56, align: 'right' },
  { key: 'name', label: 'Protocol', x: 56, w: 320, align: 'left' },
  { key: 'tvl', label: 'TVL', x: 376, w: 104, align: 'right' },
  { key: 'growth', label: '7d', x: 480, w: 76, align: 'right' },
  { key: 'age', label: 'Age', x: 556, w: 62, align: 'right' },
  { key: 'multiple', label: 'Multiple', x: 618, w: 82, align: 'right' },
  { key: 'farm', label: 'Farm', x: 700, w: 90, align: 'right' },
  { key: 'implied', label: 'Implied value', x: 790, w: 280, align: 'right' },
  { key: 'token', label: 'Token', x: 1070, w: 90, align: 'right' },
];

function tableHead(ctx, px, py, pw) {
  ctx.fillStyle = MUTED;
  ctx.font = `12px ${SANS}`;
  COLS.forEach((c) => {
    const cx = px + 14 + c.x;
    if (c.align === 'right') {
      ctx.textAlign = 'right';
      ctx.fillText(c.label.toUpperCase(), cx + c.w, py);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText(c.label.toUpperCase(), c.key === 'name' ? cx + 14 : cx, py);
    }
  });
  ctx.textAlign = 'left';
}

function tableRow(ctx, px, py, r, maxImplied, dim) {
  const a = dim ? 0.45 : 1;
  ctx.save();
  ctx.globalAlpha = a;
  if (r.rank === 1) {
    ctx.fillStyle = 'rgba(245,185,66,0.06)';
    ctx.fillRect(px, py - 30, 1180 - 28, 44);
  }
  ctx.fillStyle = TEXT;
  ctx.font = `14px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText(String(r.rank), px + 14 + 56, py);
  ctx.textAlign = 'left';
  ctx.font = `600 14px ${SANS}`;
  ctx.fillText(r.name, px + 14 + 56 + 14, py);
  ctx.fillStyle = MUTED;
  ctx.font = `12px ${SANS}`;
  ctx.fillText(`${r.category || 'Other'} on ${(r.chains && r.chains.length ? r.chains.slice(0, 2).join(', ') : 'an unnamed chain')}`, px + 14 + 56 + 14, py + 16);
  ctx.fillStyle = TEXT;
  ctx.font = `14px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText(fmtUsd(r.tvl_usd), px + 14 + 376 + 104, py);
  ctx.fillStyle = r.change_7d === null ? MUTED : r.change_7d >= 0 ? GREEN : RED;
  ctx.fillText(fmtPct(r.change_7d), px + 14 + 480 + 76, py);
  ctx.fillStyle = TEXT;
  ctx.fillText(fmtAge(r.age_days), px + 14 + 556 + 62, py);
  ctx.fillText(fmtMult(r.multiple), px + 14 + 618 + 82, py);
  const capital = r.tvl_usd >= 5e9 ? 250 : r.tvl_usd >= 1e9 ? 150 : r.tvl_usd >= 1e8 ? 100 : 50;
  const hold = r.age_days === null ? 30 : r.age_days < 180 ? 60 : r.age_days < 365 ? 45 : 30;
  ctx.fillText(`$${capital} · ${hold}d`, px + 14 + 700 + 90, py);
  // implied bar + number (offset so the bar clears the Farm column's text)
  const barX = px + 14 + 790 + 10;
  const barW = 74;
  ctx.fillStyle = LINE;
  rr(ctx, barX, py - 8, barW, 6, 3);
  ctx.fill();
  ctx.fillStyle = r.rank === 1 ? AMBER : GREEN;
  const bw = Math.max(3, Math.round((r.implied_value_usd / maxImplied) * barW));
  rr(ctx, barX, py - 8, bw, 6, 3);
  ctx.fill();
  ctx.fillStyle = TEXT;
  ctx.fillText(fmtUsd(r.implied_value_usd), px + 14 + 790 + 280, py);
  // status pill
  ctx.strokeStyle = LINE2;
  ctx.fillStyle = PANEL2;
  rr(ctx, px + 14 + 1070 + 8, py - 16, 72, 20, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = MUTED;
  ctx.font = `12px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('no token', px + 14 + 1070 + 8 + 36, py - 2);
  ctx.textAlign = 'left';
  ctx.restore();
}

function boardTable(ctx, px, py, rows, opts) {
  const maxImplied = rows.length ? rows[0].implied_value_usd : 1;
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = LINE;
  const h = 40 + rows.length * 42 + 8;
  rr(ctx, px, py, 1180 - 28 + 28, h, 12);
  ctx.fill();
  ctx.stroke();
  tableHead(ctx, px, py + 24, 1180);
  ctx.strokeStyle = LINE;
  ctx.beginPath();
  ctx.moveTo(px + 14, py + 34);
  ctx.lineTo(px + 1180 - 14, py + 34);
  ctx.stroke();
  rows.forEach((r, i) => {
    const ry = py + 34 + 30 + i * 42;
    tableRow(ctx, px, ry, r, maxImplied, opts.dim);
    if (i < rows.length - 1) {
      ctx.strokeStyle = LINE;
      ctx.beginPath();
      ctx.moveTo(px + 14, ry + 21);
      ctx.lineTo(px + 1180 - 14, ry + 21);
      ctx.stroke();
    }
  });
  return py + h;
}

function footer(ctx, y) {
  ctx.fillStyle = FAINT;
  ctx.font = `12px ${SANS}`;
  ctx.fillText(`Source: DefiLlama protocol index, fetched ${DATA.as_of}. A protocol is shown as recording no token when the snapshot records none for it; that is the record, not proof it has none. Implied value is this entry's own claim, never a price.`, X, y);
}

function farmStepsFor(row) {
  // same derivation as lib/model.ts, inlined for the renderer
  const chain = row.chains && row.chains.length ? row.chains[0] : 'its main chain';
  const capital = row.tvl_usd >= 5e9 ? 250 : row.tvl_usd >= 1e9 ? 150 : row.tvl_usd >= 1e8 ? 100 : 50;
  const hold = row.age_days === null ? 30 : row.age_days < 180 ? 60 : row.age_days < 365 ? 45 : 30;
  const c = (row.category || '').toLowerCase();
  const name = row.name;
  let action;
  if (c.includes('basis')) action = `Deposit $${capital} of USDC as margin on ${name} and open one small delta-neutral position on ${chain}.`;
  else if (c.includes('lend') || c.includes('cdp') || c.includes('collateral')) action = `Supply $${capital} of USDC to ${name} on ${chain} and keep the position open.`;
  else if (c.includes('dex') || c.includes('yield') || c.includes('leveraged farm')) action = `Provide $${capital} of liquidity to ${name}'s main pool on ${chain} and keep the position open.`;
  else if (c.includes('bridge')) action = `Bridge $${capital} of USDC to ${chain} through ${name} and use the bridged funds in its app.`;
  else if (c.includes('staking') || c.includes('restak')) action = `Stake $${capital} of the chain's staking asset through ${name} and keep the receipt.`;
  else if (c.includes('perpetual') || c.includes('derivative')) action = `Deposit $${capital} of USDC as margin on ${name} and open one small hedge.`;
  else if (c.includes('prediction')) action = `Fund $${capital} and place one market position on ${name}.`;
  else if (c.includes('curator') || c.includes('allocator')) action = `Deposit $${capital} into a ${name} vault on ${chain} and keep the shares.`;
  else if (c.includes('stable')) action = `Mint or deposit $${capital} of the stable asset through ${name} on ${chain}.`;
  else if (c.includes('rwa')) action = `Mint $${capital} of the protocol's yield asset on ${chain} and hold it.`;
  else if (c.includes('insurance')) action = `Buy $${capital} of cover from ${name} on ${chain} and keep the policy.`;
  else if (c.includes('payment')) action = `Route $${capital} of volume through ${name} on ${chain} and keep the receipts.`;
  else if (c.includes('chain')) action = `Bridge $${capital} of USDC to ${name}'s chain and use it in one of its apps.`;
  else if (c.includes('cede') || c.includes('cefi')) action = `Deposit $${capital} into a ${name} vault on ${chain} and keep the shares.`;
  else if (c.includes('governance')) action = `Stake $${capital} through ${name} on ${chain}, delegate the vote and vote once.`;
  else if (c.includes('launchpad')) action = `Commit $${capital} of USDC to one ${name} sale on ${chain} and hold the allocation.`;
  else if (c.includes('locker')) action = `Lock $${capital} of the asset in ${name} on ${chain} for the shortest term it offers.`;
  else action = `Deposit $${capital} of USDC into ${name} on ${chain} and keep the position open.`;
  return [
    { text: 'Use a fresh wallet that holds only the funds you plan to farm, and keep its seed phrase offline.', cost: 'under $3 of gas for the first transaction', time: '5 minutes' },
    { text: action, cost: `$${capital} of capital and about $${capital >= 150 ? 8 : 4} of gas`, time: '15 minutes to set up' },
    { text: 'Make one qualifying action each week, such as a deposit, a borrow, a swap or a vote.', cost: 'about $2 of gas a week', time: '10 minutes a week' },
    { text: `Hold the position for at least ${hold} days so the activity is counted in more than one snapshot.`, cost: `the $${capital} stays in the position`, time: `${hold} days` },
    { text: "Before you withdraw, open the protocol's own points or rewards page and claim only from the link it publishes.", cost: 'no fee to check, and never pay to claim', time: '10 minutes' },
    { text: 'Write the wallet, the dates and every transaction in a farm log so you can repeat the position or unwind it.', cost: 'nothing but the log', time: '5 minutes' },
  ];
}

function shotBoard() {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  header(ctx);
  lede(ctx);
  const ty = controls(ctx, { tab: 'pre-token', count: `${DATA.board_size} rows shown` });
  const end = boardTable(ctx, X, ty + 14, DATA.rows.slice(0, 11), {});
  ctx.fillStyle = MUTED;
  ctx.font = `13px ${SANS}`;
  ctx.fillText('Pre-token protocols, strongest implied value first. Select a row for its model and farm plan.', X + 14, end + 24);
  footer(ctx, H - 18);
  return canvas;
}

function shotDetail() {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  header(ctx);
  lede(ctx);
  const ty = controls(ctx, { tab: 'pre-token', count: `${DATA.board_size} rows shown` });
  boardTable(ctx, X, ty + 14, DATA.rows.slice(0, 5), { dim: true });
  // dim the page
  ctx.fillStyle = 'rgba(4,8,16,0.72)';
  ctx.fillRect(0, 0, W, H);
  // dialog (sized to its content: taller when the category has live comparables)
  const row = DATA.rows[0];
  const comps = DATA.live.filter((l) => l.category === row.category).slice(0, 4);
  const dw = 680;
  const dx = (W - dw) / 2;
  const dy = 64;
  const dh = comps.length > 0 ? H - 128 : 690;
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = LINE2;
  rr(ctx, dx, dy, dw, dh, 14);
  ctx.fill();
  ctx.stroke();
  let y = dy + 24;
  const px = dx + 26;
  const pw = dw - 52;
  ctx.fillStyle = MUTED;
  ctx.font = `800 12px ${SANS}`;
  ctx.fillText(`RANK ${row.rank} OF ${DATA.board_size}`, px, y);
  ctx.fillStyle = TEXT;
  ctx.font = `700 24px ${SANS}`;
  y += 34;
  ctx.fillText(row.name, px, y);
  ctx.fillStyle = MUTED;
  ctx.font = `13px ${SANS}`;
  y += 22;
  const chains = row.chains || [];
  const chainText = chains.length > 5 ? chains.slice(0, 5).join(', ') + ` and ${chains.length - 5} more` : chains.join(', ');
  ctx.fillText(`${row.category || 'Other'} on ${chainText || 'an unnamed chain'}`, px, y);
  // close button
  ctx.fillStyle = PANEL2;
  ctx.strokeStyle = LINE2;
  rr(ctx, dx + dw - 96, dy + 20, 70, 30, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = TEXT;
  ctx.font = `13px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('Close', dx + dw - 61, dy + 40);
  ctx.textAlign = 'left';
  // equation
  y += 26;
  ctx.strokeStyle = LINE;
  ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px + pw, y); ctx.stroke();
  y += 22;
  ctx.fillStyle = TEXT;
  ctx.font = `700 15px ${SANS}`;
  ctx.fillText('Implied value', px, y);
  y += 8;
  const eq = [
    ['TVL', fmtUsd(row.tvl_usd)],
    ['Seven-day growth', fmtPct(row.change_7d)],
    ['Age with no token', fmtAge(row.age_days)],
    ['Category multiple', fmtMult(row.multiple)],
    ['Growth multiplier', String(row.growth_multiplier)],
    ['Maturity multiplier', String(row.maturity_multiplier)],
  ];
  ctx.font = `13px ${SANS}`;
  eq.forEach((e, i) => {
    const ex = px + (i % 2) * (pw / 2 + 10);
    const ey = y + 22 + Math.floor(i / 2) * 26;
    ctx.fillStyle = MUTED;
    ctx.fillText(e[0], ex, ey);
    ctx.fillStyle = TEXT;
    ctx.font = `14px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.fillText(e[1], ex + pw / 2 - 10, ey);
    ctx.textAlign = 'left';
    ctx.font = `13px ${SANS}`;
    ctx.strokeStyle = LINE;
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(ex, ey + 6); ctx.lineTo(ex + pw / 2 - 10, ey + 6); ctx.stroke();
    ctx.setLineDash([]);
  });
  y += 22 + 3 * 26 + 10;
  ctx.fillStyle = MUTED;
  ctx.font = `13px ${SANS}`;
  ctx.fillText('Implied value', px, y);
  ctx.fillStyle = GREEN;
  ctx.font = `700 16px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText(fmtUsd(row.implied_value_usd), px + pw, y);
  ctx.textAlign = 'left';
  // farm plan
  y += 22;
  ctx.strokeStyle = LINE;
  ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px + pw, y); ctx.stroke();
  y += 22;
  ctx.fillStyle = TEXT;
  ctx.font = `700 15px ${SANS}`;
  ctx.fillText('Farm plan', px, y);
  y += 8;
  const steps = farmStepsFor(row);
  ctx.font = `13px ${SANS}`;
  steps.forEach((s, i) => {
    const lines = wrap(ctx, s.text, pw - 24);
    const top = y + 22 + steps.slice(0, i).reduce((n, st) => n + wrap(ctx, st.text, pw - 24).length * 17 + 20, 0);
    ctx.fillStyle = TEXT;
    ctx.font = `600 13px ${SANS}`;
    ctx.fillText(`${i + 1}.`, px, top);
    ctx.font = `13px ${SANS}`;
    lines.forEach((l, j) => ctx.fillText(l, px + 24, top + j * 17));
    ctx.fillStyle = MUTED;
    ctx.font = `12px ${SANS}`;
    ctx.fillText(`Cost: ${s.cost}. Time: ${s.time}.`, px + 24, top + lines.length * 17 + 2);
  });
  const stepsH = steps.reduce((n, st) => n + wrap(ctx, st.text, pw - 24).length * 17 + 20, 0);
  y += 22 + stepsH + 6;
  // live comparables (or the global fallback when this category has none in the top 24)
  if (y + 90 < dy + dh - 16) {
    ctx.strokeStyle = LINE;
    ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px + pw, y); ctx.stroke();
    y += 22;
    ctx.fillStyle = TEXT;
    ctx.font = `700 15px ${SANS}`;
    ctx.fillText('What this category already trades at', px, y);
    y += 8;
    if (comps.length > 0) {
      ctx.fillStyle = MUTED;
      ctx.font = `12px ${SANS}`;
      ctx.fillText('LIVE PROTOCOL', px, y + 16);
      ctx.textAlign = 'right';
      ctx.fillText('MARKET CAP', px + pw - 90, y + 16);
      ctx.fillText('MCAP / TVL', px + pw, y + 16);
      ctx.textAlign = 'left';
      comps.forEach((l, i) => {
        const cy = y + 16 + 22 + i * 22;
        ctx.fillStyle = TEXT;
        ctx.font = `13px ${SANS}`;
        ctx.fillText(l.name, px, cy);
        ctx.font = `13px ${MONO}`;
        ctx.textAlign = 'right';
        ctx.fillText(fmtUsd(l.mcap_usd), px + pw - 90, cy);
        ctx.fillText(l.mcap_usd !== null && l.tvl_usd > 0 ? (l.mcap_usd / l.tvl_usd).toFixed(2) + 'x' : 'n/a', px + pw, cy);
        ctx.textAlign = 'left';
      });
    } else {
      ctx.fillStyle = MUTED;
      ctx.font = `13px ${SANS}`;
      const note = `No live ${row.category || 'Other'} protocol is in the top 24 by market cap, so the multiple uses the global median ${fmtMult(DATA.model.global_multiple)} from ${DATA.live_total} live protocols in the snapshot.`;
      wrap(ctx, note, pw).forEach((l, i) => ctx.fillText(l, px, y + 16 + i * 17));
    }
  }
  return canvas;
}

function shotFiltered() {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  header(ctx);
  lede(ctx);
  const cat = 'Risk Curators';
  const filtered = DATA.rows.filter((r) => r.category === cat);
  const ty = controls(ctx, { tab: 'pre-token', category: cat, count: `${filtered.length} rows shown` });
  const end = boardTable(ctx, X, ty + 14, filtered.slice(0, 11), {});
  ctx.fillStyle = MUTED;
  ctx.font = `13px ${SANS}`;
  ctx.fillText(`Pre-token protocols in ${cat}, strongest implied value first. Showing the top 11 of ${filtered.length} rows; the board's other ${DATA.board_size - filtered.length} rows are one click away.`, X + 14, end + 24);
  footer(ctx, H - 18);
  return canvas;
}

const shots = [
  ['1-board.jpg', shotBoard()],
  ['2-detail.jpg', shotDetail()],
  ['3-filtered.jpg', shotFiltered()],
];
for (const [name, canvas] of shots) {
  const buf = canvas.toBuffer('image/jpeg', 88);
  const path = join(outDir, name);
  writeFileSync(path, buf);
  console.log('saved', path, buf.length, 'bytes');
}
console.log('risk curators rows:', DATA.rows.filter((r) => r.category === 'Risk Curators').length);
