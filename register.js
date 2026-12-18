// Page logic for register.html (kept in its own file so the page can block inline scripts).
(async function () {
  var C = window.HM_CONFIG, $ = function (id) { return document.getElementById(id); };
  var FIELDS = ['first_name', 'last_name', 'phone', 'email', 'birthday', 'product_model', 'serial_no', 'purchase_date', 'receipt_no', 'branch', 'referred_by'];
  function fill(sel, list) { sel.innerHTML = '<option value="">— เลือก —</option>' + list.map(function (v) { return '<option>' + HM.esc(v) + '</option>'; }).join(''); }
  fill($('product_model'), C.PRODUCTS); fill($('branch'), C.BRANCHES);
  var today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  $('purchase_date').max = today; $('birthday').max = today;
  $('privacyClose').onclick = function () { $('privacy').hidden = true; };
  $('privacyLink').onclick = function (e) { e.preventDefault(); $('privacy').hidden = false; };
  $('purchase_date').oninput = function () {
    var v = this.value; if (!v) { $('warrantyHint').textContent = ''; return; }
    var p = v.split('-').map(Number);
    $('warrantyHint').textContent = 'รับประกันถึงประมาณ ' + HM.thaiDate((p[0] + C.WARRANTY_YEARS) + v.slice(4)) + ' (' + C.WARRANTY_YEARS + ' ปี)';
  };

  try {
    await HM.init(C.LIFF_ID_REGISTER);
    // read ?ref= only after init: LIFF restores the query string during init
    var ref = new URLSearchParams(location.search).get('ref'); if (ref) $('referred_by').value = ref.toUpperCase();
    var out = await HM.call('getMemberForEdit');
    if (out.member) {
      FIELDS.forEach(function (k) { if (out.member[k] != null && $(k)) $(k).value = out.member[k]; });
      $('consent_warranty').checked = true;
      $('consent_marketing').checked = !!out.member.consent_marketing;
      $('referred_by').disabled = true;
      $('formMsg').innerHTML = '<div class="msg ok">คุณเป็นสมาชิกแล้ว แก้ไขข้อมูลแล้วกดบันทึกได้</div>';
      $('submit').textContent = 'บันทึกการแก้ไข';
      $('purchase_date').oninput();
    }
    HM.show('form');
  } catch (err) { $('fatalMsg').textContent = err.message; HM.show('fatal'); return; }

  $('form').onsubmit = async function (e) {
    e.preventDefault();
    $('consentErr').hidden = $('consent_warranty').checked;
    var bad = FIELDS.filter(function (k) { return $(k).required && !$(k).value.trim(); });
    var phone = $('phone').value.replace(/\D/g, '');
    if (phone && !/^0[689]\d{8}$/.test(phone)) bad.push('phone');
    document.querySelectorAll('input,select').forEach(function (el) { el.style.borderColor = bad.indexOf(el.id) >= 0 ? 'var(--red)' : ''; el.style.borderWidth = bad.indexOf(el.id) >= 0 ? '2px' : ''; });
    if (bad.length || !$('consent_warranty').checked) {
      $('formMsg').innerHTML = '<div class="msg bad">กรุณาตรวจช่องที่เป็นสีแดง' + (bad.indexOf('phone') >= 0 ? ' (เบอร์มือถือ 10 หลัก ขึ้นต้น 06/08/09)' : '') + '</div>';
      window.scrollTo(0, 0); return;
    }
    var data = {}; FIELDS.forEach(function (k) { data[k] = $(k).value.trim(); });
    data.consent_warranty = true; data.consent_marketing = $('consent_marketing').checked;
    $('submit').disabled = true; $('submit').textContent = 'กำลังบันทึก…';
    try {
      var res = await HM.call('register', data);
      $('doneText').innerHTML = 'รับประกันถึง <b>' + HM.thaiDate(res.member.warranty_end) + '</b><br>รหัสสมาชิกของคุณ <b>' + HM.esc(res.member.referral_code) + '</b>';
      HM.show('done');
    } catch (err) {
      $('formMsg').innerHTML = '<div class="msg bad">' + HM.esc(err.message) + '</div>'; window.scrollTo(0, 0);
      $('submit').disabled = false; $('submit').textContent = 'ลองอีกครั้ง';
    }
  };
  $('toCard').onclick = function () { liff.openWindow({ url: 'https://liff.line.me/' + C.LIFF_ID_CARD }); };
  $('close').onclick = function () { liff.isInClient() ? liff.closeWindow() : window.close(); };
})();
