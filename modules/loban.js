const CUNGS = [
  { name: 'Đinh', good: true, desc: 'Phúc tinh, Đỗ đạt, Tài vượng' },
  { name: 'Hại', good: false, desc: 'Khẩu thiệt, Bệnh lâm' },
  { name: 'Vượng', good: true, desc: 'Thiên đức, Hỷ sự, Tiến bảo' },
  { name: 'Khổ', good: false, desc: 'Thất thoát, Quan quỷ' },
  { name: 'Nghĩa', good: true, desc: 'Đại cát, Tài vượng, Ích lợi' },
  { name: 'Quan', good: true, desc: 'Thuận khoa, Hoành tài, Tiến ích' },
  { name: 'Tử', good: false, desc: 'Ly hương, Tử biệt' },
  { name: 'Hưng', good: true, desc: 'Đăng khoa, Quý tử, Thêm đinh' },
  { name: 'Thất', good: false, desc: 'Cô quả, Lao chấp' },
  { name: 'Tài', good: true, desc: 'Nghinh phúc, Lục hợp, Tiến bảo' }
];

export function checkLoBan388(cm) {
  const mod = ((cm % 38.8) + 38.8) % 38.8;
  const idx = Math.min(9, Math.floor(mod / 3.88));
  return { cm, ...CUNGS[idx] };
}

export function findNearestGoodSize(cm) {
  for (let delta = 0; delta <= 15; delta++) {
    if (checkLoBan388(cm + delta).good) return cm + delta;
    if (cm - delta > 60 && checkLoBan388(cm - delta).good) return cm - delta;
  }
  return cm;
}
