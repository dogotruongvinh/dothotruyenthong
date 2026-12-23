import { callApi } from './api.js';

export function initAdminModule() {
  const btnLogin = document.getElementById('btnAdminLogin');
  const btnExport = document.getElementById('btnExportCSV');
  let cachedLeads = [];

  btnLogin.onclick = async () => {
    const pass = document.getElementById('adminPassInput').value;
    const res = await callApi('admin_login', { password: pass });
    if (!res.ok) return alert(res.error);
    sessionStorage.setItem('tv_admin_token', res.token);
    loadAdminDashboard();
  };

  async function loadAdminDashboard() {
    const token = sessionStorage.getItem('tv_admin_token');
    if (!token) return;
    const res = await callApi('admin_get_data', { token });
    if (!res.ok) {
      sessionStorage.removeItem('tv_admin_token');
      return;
    }
    cachedLeads = res.leads || [];
    document.getElementById('adminLoginBox').classList.add('hidden');
    document.getElementById('adminDashboard').classList.remove('hidden');

    const tbody = document.getElementById('leadsTableBody');
    tbody.innerHTML = cachedLeads.map(l => `
      <tr class="border-b border-stone-800 text-xs">
        <td class="p-2">${l.Timestamp}</td>
        <td class="p-2 font-semibold text-amber-300">${l.Name}<br>${l.Phone}</td>
        <td class="p-2">${l.Width_cm}cm | ${l.Wood} | ${l.Text}</td>
        <td class="p-2">${l.RefBy || l.CTV || 'Trực tiếp'}</td>
        <td class="p-2">
          <a target="_blank" href="https://zalo.me/${l.Phone}" class="bg-blue-600 px-2 py-1 rounded text-white">Zalo</a>
        </td>
      </tr>
    `).join('');
  }

  btnExport.onclick = () => {
    if (!cachedLeads.length) return alert('Chưa có dữ liệu');
    const headers = Object.keys(cachedLeads[0]);
    const csv = '\uFEFF' + [headers.join(','), ...cachedLeads.map(r => headers.map(h => `"${r[h] || ''}"`).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = 'KhachHang_DoGoTruongVinh.csv';
    a.click();
  };

  if (sessionStorage.getItem('tv_admin_token')) loadAdminDashboard();
}
