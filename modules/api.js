import { WORKSHOP } from '../config/workshop.js';

export async function callApi(action, payload = {}) {
  // Nếu chưa dán URL Apps Script, chạy chế độ Demo bằng localStorage
  if (!WORKSHOP.apiUrl) return mockApi(action, payload);

  const res = await fetch(WORKSHOP.apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, ...payload })
  });
  return res.json();
}

// Giả lập backend để test ngay khi chưa gắn Google Sheet
function mockApi(action, p) {
  const db = JSON.parse(localStorage.getItem('tv_mock_db') || '{"leads":[],"polls":[]}');
  const save = () => localStorage.setItem('tv_mock_db', JSON.stringify(db));

  if (action === 'save_lead') {
    const lead = { Timestamp: new Date().toLocaleString('vi-VN'), LeadID: 'DEMO' + Date.now().toString().slice(-4), Name: p.name, Phone: p.phone, Width_cm: p.width, Wood: p.wood, Text: p.text, RefBy: p.ref, CTV: p.ctv, Status: 'Mới' };
    db.leads.unshift(lead); save();
    return { ok: true, leadId: lead.LeadID };
  }
  if (action === 'create_poll') {
    const poll = { pollId: 'P' + Date.now().toString().slice(-5), creatorName: p.creatorName, options: p.options, votes: [] };
    db.polls.unshift(poll); save();
    return { ok: true, pollId: poll.pollId };
  }
  if (action === 'get_poll') {
    const poll = db.polls.find(x => x.pollId === p.pollId);
    return poll ? { ok: true, poll } : { ok: false, error: 'Không tìm thấy phiên (Demo)' };
  }
  if (action === 'vote_poll') {
    const poll = db.polls.find(x => x.pollId === p.pollId);
    if (!poll) return { ok: false, error: 'Không tìm thấy' };
    poll.votes.push({ voter: p.voterName, optionIndex: p.optionIndex, comment: p.comment, time: new Date().toLocaleString('vi-VN') });
    save();
    return { ok: true, totalVotes: poll.votes.length };
  }
  if (action === 'admin_login') {
    if (p.password === 'truongvinh2026') return { ok: true, token: 'DEMO_TOKEN' };
    return { ok: false, error: 'Sai mật khẩu (Mặc định Demo: truongvinh2026)' };
  }
  if (action === 'admin_get_data') {
    if (p.token !== 'DEMO_TOKEN') return { ok: false, unauthorized: true };
    return { ok: true, leads: db.leads, polls: db.polls };
  }
  return { ok: false, error: 'Unknown action' };
}
