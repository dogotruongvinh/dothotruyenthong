import { callApi } from './api.js';
import { WORKSHOP } from '../config/workshop.js';

let compareList = [];

export function addOptionToCompare(state) {
  if (compareList.length >= 3) return alert('Chỉ nên chọn tối đa 3 phương án để gia đình dễ chọn.');
  const wood = WORKSHOP.woods.find(w => w.id === state.woodId).name;
  const text = WORKSHOP.texts.find(t => t.id === state.textId).main;
  const fin = WORKSHOP.finishes.find(f => f.id === state.finishId).name;
  const label = `${wood} • ${fin} • ${text} (ĐT ${state.dtW}×${state.dtH} | CĐ ${state.cdH}×${state.cdW}cm)`;
  compareList.push({ ...state, label });
  renderCompareTray();
}

export function renderCompareTray() {
  const el = document.getElementById('compareTray');
  if (!el) return;
  if (!compareList.length) {
    el.innerHTML = '<p class="text-sm text-amber-200/70">Chưa có phương án nào. Hãy phối mẫu và bấm "+ Thêm vào Bình chọn".</p>';
    return;
  }
  el.innerHTML = compareList.map((item, idx) => `
    <div class="flex justify-between items-center bg-stone-800 p-2 rounded border border-amber-700/40 text-xs">
      <span><strong>PA ${idx + 1}:</strong> ${item.label}</span>
      <button onclick="window.removeCompare(${idx})" class="text-red-400 hover:underline ml-2">Xóa</button>
    </div>
  `).join('');
}

window.removeCompare = (idx) => { compareList.splice(idx, 1); renderCompareTray(); };

export async function createFamilyPoll(creatorName, creatorPhone) {
  if (compareList.length < 2) return alert('Hãy thêm ít nhất 2 phương án để tạo bình chọn.');
  const res = await callApi('create_poll', { creatorName, creatorPhone, options: compareList });
  if (res.ok) {
    const url = `${location.origin}${location.pathname}?poll=${res.pollId}&ref=${encodeURIComponent(creatorPhone || '')}`;
    document.getElementById('pollShareBox').innerHTML = `
      <div class="p-3 bg-emerald-950/60 border border-emerald-600 rounded mt-3">
        <p class="text-sm text-emerald-300 font-semibold mb-1">Đã tạo Phòng Bình Chọn Gia Đình!</p>
        <input readonly value="${url}" class="w-full bg-stone-900 text-xs p-2 rounded border border-stone-700 mb-2"/>
        <button onclick="navigator.clipboard.writeText('${url}');alert('Đã sao chép link gửi Zalo dòng họ!')"
          class="bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded text-sm font-medium">
          Sao chép Link gửi Zalo Gia Đình
        </button>
      </div>`;
  }
}

export async function loadPollView(pollId) {
  const box = document.getElementById('activePollView');
  const res = await callApi('get_poll', { pollId });
  if (!res.ok) { box.innerHTML = `<p class="text-red-400">${res.error}</p>`; return; }

  const { poll } = res;
  const counts = poll.options.map((_, i) => poll.votes.filter(v => v.optionIndex === i).length);

  box.innerHTML = `
    <div class="bg-stone-900 border border-amber-600/50 rounded-xl p-5 mb-6">
      <h2 class="text-xl font-bold text-amber-400 mb-1">Xin Ý Kiến Gia Đình — ${poll.creatorName}</h2>
      <p class="text-sm text-stone-300 mb-4">Mời người thân chọn phương án gian thờ đẹp nhất bên dưới:</p>
      <div class="space-y-3 mb-4">
        ${poll.options.map((opt, i) => `
          <label class="flex items-center justify-between p-3 bg-stone-800 rounded border border-stone-700 cursor-pointer hover:border-amber-500">
            <div class="flex items-center gap-3">
              <input type="radio" name="voteOpt" value="${i}" class="accent-amber-500">
              <span class="text-sm font-medium">Phương án ${i + 1}: ${opt.label}</span>
            </div>
            <span class="text-xs bg-amber-900/60 text-amber-300 px-2 py-1 rounded whitespace-nowrap ml-2">${counts[i]} phiếu</span>
          </label>
        `).join('')}
      </div>
      <div class="grid sm:grid-cols-2 gap-2 mb-3">
        <input id="voterName" placeholder="Tên / Vai vế (VD: Chú Hùng, Anh Hải)" class="bg-stone-800 p-2 rounded text-sm border border-stone-700">
        <input id="voterComment" placeholder="Góp ý thêm (tùy chọn)..." class="bg-stone-800 p-2 rounded text-sm border border-stone-700">
      </div>
      <button id="btnSubmitVote" class="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded font-semibold text-sm">
        Gửi Phiếu Bình Chọn
      </button>
    </div>`;

  document.getElementById('btnSubmitVote').onclick = async () => {
    const sel = document.querySelector('input[name="voteOpt"]:checked');
    if (!sel) return alert('Vui lòng chọn 1 phương án.');
    const r = await callApi('vote_poll', {
      pollId,
      optionIndex: Number(sel.value),
      voterName: document.getElementById('voterName').value.trim(),
      comment: document.getElementById('voterComment').value.trim()
    });
    if (r.ok) { alert('Cảm ơn bạn đã góp ý!'); loadPollView(pollId); }
  };
}
