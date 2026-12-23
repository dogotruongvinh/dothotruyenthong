import { WORKSHOP } from '../config/workshop.js';
import { checkLoBan388 } from './loban.js';

export function renderAltarCanvas(canvas, state) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width = 960;
  const h = canvas.height = 660;

  const wood = WORKSHOP.woods.find(x => x.id === state.woodId) || WORKSHOP.woods[0];
  const txt = WORKSHOP.texts.find(x => x.id === state.textId) || WORKSHOP.texts[0];
  const fin = WORKSHOP.finishes.find(x => x.id === state.finishId) || WORKSHOP.finishes[0];

  const lbDtW = checkLoBan388(state.dtW);
  const lbCdH = checkLoBan388(state.cdH);

  // Nền tường phòng thờ
  ctx.fillStyle = '#1C1410';
  ctx.fillRect(0, 0, w, h);

  // Tính tỷ lệ vẽ trực quan theo kích thước nhập
  const dtWpx = Math.min(540, Math.max(360, state.dtW * 2.5));
  const dtHpx = Math.min(210, Math.max(130, state.dtH * 2.5));
  const dtX = (w - dtWpx) / 2;
  const dtY = 55;

  // Vẽ Đại Tự
  drawWoodBoard(ctx, dtX, dtY, dtWpx, dtHpx, wood, fin.textColor);
  ctx.fillStyle = fin.textColor;
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(txt.main, w / 2, dtY + dtHpx * 0.48);
  ctx.font = '24px serif';
  ctx.fillText(txt.sub, w / 2, dtY + dtHpx * 0.78);

  // Nhãn kích thước Đại Tự
  ctx.fillStyle = '#A8A29E';
  ctx.font = '14px sans-serif';
  ctx.fillText(`Đại tự: ${state.dtW} × ${state.dtH} cm`, w / 2, dtY - 14);

  // Vẽ 2 Câu Đối hai bên
  const cdWpx = Math.min(125, Math.max(88, state.cdW * 3.8));
  const cdHpx = Math.min(410, Math.max(300, state.cdH * 1.9));
  const cdY = 115;

  drawWoodBoard(ctx, 42, cdY, cdWpx, cdHpx, wood, fin.textColor);
  drawWoodBoard(ctx, w - 42 - cdWpx, cdY, cdWpx, cdHpx, wood, fin.textColor);

  drawVerticalText(ctx, txt.left, 42 + cdWpx / 2, cdY + 42, cdHpx - 60, fin.textColor);
  drawVerticalText(ctx, txt.right, w - 42 - cdWpx / 2, cdY + 42, cdHpx - 60, fin.textColor);

  // Nhãn kích thước Câu Đối
  ctx.fillStyle = '#A8A29E';
  ctx.font = '13px sans-serif';
  ctx.fillText(`CĐ: ${state.cdH}×${state.cdW}cm`, 42 + cdWpx / 2, cdY - 12);
  ctx.fillText(`CĐ: ${state.cdH}×${state.cdW}cm`, w - 42 - cdWpx / 2, cdY - 12);

  // Thanh thông số chân ảnh (Watermark thương hiệu)
  ctx.fillStyle = '#2B1D14';
  ctx.fillRect(0, h - 100, w, 100);
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, h - 100); ctx.lineTo(w, h - 100); ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FDE68A';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText(`${WORKSHOP.name.toUpperCase()} — ZALO: ${WORKSHOP.zaloDisplay}`, 28, h - 62);

  ctx.fillStyle = '#E5E7EB';
  ctx.font = '16px sans-serif';
  ctx.fillText(`Đại tự: ${state.dtW}×${state.dtH}cm (${lbDtW.good ? 'Cung Đỏ ' + lbDtW.name : 'Cung ' + lbDtW.name}) | Câu đối: ${state.cdH}×${state.cdW}cm (${lbCdH.good ? 'Cung Đỏ ' + lbCdH.name : 'Cung ' + lbCdH.name})`, 28, h - 35);

  ctx.fillStyle = '#FCD34D';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Chất liệu: ${wood.name} • Hoàn thiện: ${fin.name} • Chữ: ${txt.main}`, 28, h - 12);
}

function drawWoodBoard(ctx, x, y, w, h, wood, borderCol) {
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, wood.color);
  grad.addColorStop(1, wood.grain);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
}

function drawVerticalText(ctx, sentence, cx, startY, availH, color) {
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px serif';
  const words = sentence.split(' ');
  const step = Math.min(44, availH / Math.max(1, words.length - 1));
  words.forEach((word, i) => ctx.fillText(word, cx, startY + i * step));
}

export function downloadCanvasPNG(canvas, state) {
  const link = document.createElement('a');
  link.download = `DoGoTruongVinh_DT${state.dtW}x${state.dtH}_CD${state.cdH}x${state.cdW}_${state.woodId}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
