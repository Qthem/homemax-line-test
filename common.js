// Shared helpers for both LIFF pages. No need to edit.
(function () {
  var C = window.HM_CONFIG;
  window.HM = {
    init: async function (liffId) {
      if (!liffId || liffId.indexOf('PASTE_') === 0) throw new Error('ยังไม่ได้ใส่ LIFF ID ใน config.js');
      await liff.init({ liffId: liffId });
      if (!liff.isLoggedIn()) { liff.login({ redirectUri: location.href }); return new Promise(function () {}); }
      return liff.getDecodedIDToken();
    },
    call: async function (action, data) {
      if (C.GAS_URL.indexOf('PASTE_') === 0) throw new Error('ยังไม่ได้ใส่ GAS_URL ใน config.js');
      var idToken = liff.getIDToken();
      if (!idToken) throw new Error('ไม่พบ ID token: ตรวจว่าเปิด scope "openid" ใน LIFF แล้ว');
      // Plain-text body keeps this a "simple" request so Apps Script accepts it without CORS preflight.
      var res = await fetch(C.GAS_URL, { method: 'POST', body: JSON.stringify({ action: action, idToken: idToken, data: data || {} }) });
      var out = await res.json();
      if (!out.ok) throw new Error(out.error || 'ระบบขัดข้อง');
      return out;
    },
    thaiDate: function (iso) {
      if (!iso) return '-';
      var m = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      var p = iso.split('-').map(Number);
      return p[2] + ' ' + m[p[1] - 1] + ' ' + (p[0] + 543);
    },
    esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
    show: function (id) { document.querySelectorAll('[data-view]').forEach(function (el) { el.hidden = el.id !== id; }); }
  };
})();
