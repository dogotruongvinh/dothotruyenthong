/**
 * ĐỒ GỖ TRƯỜNG VINH - BACKEND BẢO MẬT GOOGLE SHEETS
 * Chạy hàm setupDatabase() 1 lần duy nhất để khởi tạo 5 tab và mật khẩu SHA-256.
 */

const TOKEN_TTL = 3600; // Phiên đăng nhập Admin tồn tại 1 giờ (3600 giây)
const MAX_LOGIN_FAILS = 5; // Khóa tạm 10 phút nếu nhập sai quá 5 lần

function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = {
    'CONFIG': ['Key', 'Value', 'Note'],
    'LEADS': ['Timestamp', 'LeadID', 'Name', 'Phone', 'Width_cm', 'Wood', 'Text', 'RefBy', 'CTV', 'Status'],
    'POLLS': ['PollID', 'CreatedAt', 'CreatorName', 'CreatorPhone', 'OptionsJSON', 'VotesJSON'],
    'CTV_PARTNERS': ['CTV_Code', 'Name', 'Phone', 'TotalLeads', 'Note'],
    'SECURITY_LOGS': ['Timestamp', 'Action', 'Status', 'Detail']
  };

  for (const [name, headers] of Object.entries(sheets)) {
    let sh = ss.getSheetByName(name);
    if (!sh) {
      sh = ss.insertSheet(name);
      sh.appendRow(headers);
      sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    }
  }

  // Khởi tạo Salt & Mật khẩu Admin mặc định: truongvinh2026
  const cfg = ss.getSheetByName('CONFIG');
  if (cfg.getLastRow() <= 1) {
    const salt = Utilities.getUuid().slice(0, 12);
    const defaultPass = 'truongvinh2026';
    const hash = sha256(defaultPass + salt);
    cfg.appendRow(['ADMIN_SALT', salt, 'Chuỗi muối bảo mật, không chia sẻ']);
    cfg.appendRow(['ADMIN_PASS_HASH', hash, 'SHA-256 của (Mật khẩu + Salt)']);
  }
  Logger.log('Khởi tạo thành công! Mật khẩu mặc định: truongvinh2026');
}

// Hàm hỗ trợ tạo mã băm khi bạn muốn đổi mật khẩu mới
function generateNewPasswordHash(newPass) {
  const cfg = getConfigMap();
  const hash = sha256(newPass + cfg.ADMIN_SALT);
  Logger.log('Dán chuỗi này vào ô ADMIN_PASS_HASH: ' + hash);
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const action = req.action;

    if (action === 'save_lead') return jsonRes(handleSaveLead(req));
    if (action === 'create_poll') return jsonRes(handleCreatePoll(req));
    if (action === 'get_poll') return jsonRes(handleGetPoll(req.pollId));
    if (action === 'vote_poll') return jsonRes(handleVotePoll(req));
    if (action === 'admin_login') return jsonRes(handleAdminLogin(req.password));
    if (action === 'admin_get_data') return jsonRes(handleAdminGetData(req.token));
    if (action === 'admin_update_status') return jsonRes(handleAdminUpdateStatus(req.token, req.leadId, req.status));

    return jsonRes({ ok: false, error: 'Action không hợp lệ' });
  } catch (err) {
    return jsonRes({ ok: false, error: err.toString() });
  }
}

function handleSaveLead(d) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('LEADS');
  const leadId = 'LD' + Date.now().toString().slice(-6);
  sh.appendRow([
    new Date().toLocaleString('vi-VN'),
    leadId, d.name || '', d.phone || '', d.width || '',
    d.wood || '', d.text || '', d.ref || '', d.ctv || '', 'Mới'
  ]);
  return { ok: true, leadId };
}

function handleCreatePoll(d) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('POLLS');
  const pollId = 'P' + Math.random().toString(36).substring(2, 8).toUpperCase();
  sh.appendRow([
    pollId, new Date().toLocaleString('vi-VN'),
    d.creatorName || 'Gia chủ', d.creatorPhone || '',
    JSON.stringify(d.options || []), JSON.stringify([])
  ]);
  return { ok: true, pollId };
}

function handleGetPoll(pollId) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('POLLS');
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === pollId) {
      return {
        ok: true,
        poll: {
          pollId: rows[i][0],
          creatorName: rows[i][2],
          options: JSON.parse(rows[i][4] || '[]'),
          votes: JSON.parse(rows[i][5] || '[]')
        }
      };
    }
  }
  return { ok: false, error: 'Không tìm thấy phiên bình chọn' };
}

function handleVotePoll(d) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('POLLS');
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === d.pollId) {
      const votes = JSON.parse(rows[i][5] || '[]');
      votes.push({
        voter: d.voterName || 'Người thân',
        optionIndex: d.optionIndex,
        comment: d.comment || '',
        time: new Date().toLocaleString('vi-VN')
      });
      sh.getRange(i + 1, 6).setValue(JSON.stringify(votes));
      return { ok: true, totalVotes: votes.length };
    }
  }
  return { ok: false, error: 'Không tìm thấy phiên bình chọn' };
}

function handleAdminLogin(password) {
  const cache = CacheService.getScriptCache();
  const failCount = Number(cache.get('ADMIN_FAILS') || 0);
  if (failCount >= MAX_LOGIN_FAILS) {
    logSecurity('LOGIN', 'BLOCKED', 'Vượt quá 5 lần nhập sai');
    return { ok: false, error: 'Tạm khóa đăng nhập 10 phút do nhập sai nhiều lần.' };
  }

  const cfg = getConfigMap();
  const inputHash = sha256((password || '') + cfg.ADMIN_SALT);

  if (inputHash === cfg.ADMIN_PASS_HASH) {
    const token = Utilities.getUuid();
    cache.put('TOKEN_' + token, 'VALID', TOKEN_TTL);
    cache.remove('ADMIN_FAILS');
    logSecurity('LOGIN', 'SUCCESS', 'Cấp token thành công');
    return { ok: true, token };
  } else {
    cache.put('ADMIN_FAILS', String(failCount + 1), 600);
    logSecurity('LOGIN', 'FAILED', 'Sai mật khẩu lần ' + (failCount + 1));
    return { ok: false, error: 'Mật khẩu không chính xác.' };
  }
}

function handleAdminGetData(token) {
  if (!verifyToken(token)) return { ok: false, error: 'Phiên đăng nhập hết hạn', unauthorized: true };
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const leads = sheetToObjects(ss.getSheetByName('LEADS'));
  const polls = sheetToObjects(ss.getSheetByName('POLLS'));
  return { ok: true, leads: leads.reverse(), polls: polls.reverse() };
}

function handleAdminUpdateStatus(token, leadId, status) {
  if (!verifyToken(token)) return { ok: false, error: 'Hết phiên', unauthorized: true };
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('LEADS');
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][1] === leadId) {
      sh.getRange(i + 1, 10).setValue(status);
      return { ok: true };
    }
  }
  return { ok: false, error: 'Không tìm thấy LeadID' };
}

// --- Tiện ích nội bộ ---
function verifyToken(token) {
  if (!token) return false;
  return CacheService.getScriptCache().get('TOKEN_' + token) === 'VALID';
}

function getConfigMap() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('CONFIG').getDataRange().getValues();
  const map = {};
  for (let i = 1; i < rows.length; i++) map[rows[i][0]] = rows[i][1];
  return map;
}

function sha256(str) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, str, Utilities.Charset.UTF_8);
  return bytes.map(b => ('0' + (b & 0xFF).toString(16)).slice(-2)).join('');
}

function logSecurity(action, status, detail) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('SECURITY_LOGS');
  if (sh) sh.appendRow([new Date().toLocaleString('vi-VN'), action, status, detail]);
}

function sheetToObjects(sh) {
  const rows = sh.getDataRange().getValues();
  if (rows.length <= 1) return [];
  const headers = rows[0];
  return rows.slice(1).map(r => {
    const obj = {};
    headers.forEach((h, idx) => obj[h] = r[idx]);
    return obj;
  });
}

function jsonRes(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
