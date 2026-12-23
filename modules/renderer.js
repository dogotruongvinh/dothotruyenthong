import { WORKSHOP } from '../config/workshop.js';
import { checkLoBan388 } from './loban.js';

export function renderAltarCanvas(canvas, state) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width = 960;
  const h = canvas.height = 640;

  const wood = WORKSHOP.woods.find(x => x.id === state.woodId) || WORKSHOP.woods[0];
  const txt = WORKSHOP.texts.find(x => x.id === state.textId) || WORKSHOP.texts[0];
  const fin = WORKSHOP.finishes.find(x => x.id === state.finishId) || WORKSHOP.finishes[0];
  const loban = checkLoBan388(state.width);

  // Nền tường phòng thờ ấm áp
  ctx.fillStyle = '#1C1410';
  ctx.fillRect(0, 0, w, h);

  // Khung Đại Tự ở giữa phía trên
  const dtW = 540, dtH = 190, dtX = (w - dtW) / 2, dtY = 55;
  drawWoodBoard(ctx, dtX, dtY, dtW, dtH, wood, fin.textColor);

  // Chữ Đại Tự
  ctx.fillStyle = fin.textColor;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(txt.main, w / 2, dtY + 95);
  ctx.font = '24px serif';
  ctx.fillText(txt.sub, w / 2, dtY + 145);

  // 2 Câu Đối hai bên
  const cdW = 115, cdH = 390, cdY = 120;
  drawWoodBoard(ctx, 50, cdY, cdW, cdH, wood, fin.textColor);
  drawWoodBoard(ctx, w - 50 - cdW, cdY, cdW, cdH, wood, fin.textColor);

  drawVerticalText(ctx, txt.left, 50 + cdW / 2, cdY + 45, fin.textColor);
  drawVerticalText(ctx, txt.right, w - 50 - cdW / 2, cdY + 45, fin.textColor);

  // Thanh thông số chân ảnh (Watermark thương hiệu)
  ctx.fillStyle = '#2B1D14';
  ctx.fillRect(0, h - 92, w, 92);
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, h - 92); ctx.lineTo(w, h - 92); ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FDE68A';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`${WORKSHOP.name.toUpperCase()} — ZALO: ${WORKSHOP.zaloDisplay}`, 28, h - 52);

  ctx.fillStyle = '#E5E7EB';
  ctx.font = '17px sans-serif';
  const lobanTag = loban.good ? `Cung Đỏ: ${loban.name} (${loban.desc})` : `Cung Đen: ${loban.name}`;
  ctx.fillText(`Rộng ${state.width}cm (${lobanTag}) | ${wood.name} | ${fin.name}`, 28, h - 20);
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

function drawVerticalText(ctx, sentence, cx, startY, color) {
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px serif';
  const words = sentence.split(' ');
  words.forEach((word, i) => ctx.fillText(word, cx, startY + i * 44));
}

export function downloadCanvasPNG(canvas, width, woodId) {
  const link = document.createElement('a');
  link.download = `DoGoTruongVinh_${width}cm_${woodId}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
