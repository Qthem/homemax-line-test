// Page logic for card.html (kept in its own file so the page can block inline scripts).
(async function () {
  var C = window.HM_CONFIG, $ = function (id) { return document.getElementById(id); };
  var regUrl = 'https://liff.line.me/' + C.LIFF_ID_REGISTER, m;
  function goReg() { liff.openWindow({ url: regUrl }); }
  $('goRegister1').onclick = goReg; $('goRegister2').onclick = goReg;

  function render() {
    if (!m) { HM.show('notMember'); return; }
    $('name').textContent = m.first_name + ' ' + m.last_name;
    $('since').textContent = 'สมาชิกตั้งแต่ ' + HM.thaiDate(String(m.registered_at).slice(0, 10));
    $('code').textContent = m.referral_code;
    $('points').textContent = m.points; $('tier').textContent = m.tier;
    $('model').textContent = m.product_model; $('serial').textContent = m.serial_no;
    $('pdate').textContent = HM.thaiDate(m.purchase_date); $('branch').textContent = m.branch;
    var today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
    var left = Math.round((Date.parse(m.warranty_end) - Date.parse(today)) / 864e5);
    $('wend').innerHTML = HM.thaiDate(m.warranty_end) + ' ' + (left >= 0
      ? '<span class="badge ok">เหลือ ' + left + ' วัน</span>' : '<span class="badge bad">หมดประกันแล้ว</span>');
    $('maint').textContent = HM.thaiDate(m.next_maintenance_date);
    $('mkt').checked = !!m.consent_marketing;
    HM.show('card');
  }

  try {
    await HM.init(C.LIFF_ID_CARD);
    m = (await HM.call('getMember')).member;
    render();
    try {
      var f = await liff.getFriendship();
      if (!f.friendFlag) $('friendWarn').innerHTML = '<div class="msg bad">คุณยังไม่ได้เพิ่ม Homemax เป็นเพื่อน จึงจะไม่ได้รับการแจ้งเตือนการรับประกัน</div>';
    } catch (e) {}
  } catch (err) { $('fatalMsg').textContent = err.message; HM.show('fatal'); return; }

  $('mkt').onchange = async function () {
    var box = this; box.disabled = true; $('mktMsg').textContent = 'กำลังบันทึก…';
    try { m = (await HM.call('setMarketing', { value: box.checked })).member; $('mktMsg').textContent = 'บันทึกแล้ว'; }
    catch (err) { box.checked = !box.checked; $('mktMsg').textContent = err.message; }
    box.disabled = false;
  };
  $('del').onclick = async function () {
    // Two taps instead of a confirm() dialog, which LINE's in-app browser handles poorly.
    if (this.dataset.armed !== '1') { this.dataset.armed = '1'; this.textContent = 'แตะอีกครั้งเพื่อยืนยัน: ลบข้อมูลสมาชิกทั้งหมดถาวร'; return; }
    this.disabled = true;
    try { await HM.call('deleteMyData'); m = null; $('fatalMsg').textContent = 'ลบข้อมูลสมาชิกของคุณเรียบร้อยแล้ว หากต้องการเลิกรับข้อความ ให้บล็อกบัญชี LINE นี้ได้เลย'; HM.show('fatal'); }
    catch (err) { this.disabled = false; this.textContent = err.message; }
  };
  $('share').onclick = async function () {
    var link = regUrl + '?ref=' + encodeURIComponent(m.referral_code);
    var text = 'ลงทะเบียนรับประกันเก้าอี้นวด Homemax ด้วยรหัสแนะนำของฉัน ' + m.referral_code + '\n' + link;
    try {
      if (liff.isApiAvailable('shareTargetPicker')) await liff.shareTargetPicker([{ type: 'text', text: text }]);
      else { await navigator.clipboard.writeText(link); this.textContent = 'คัดลอกลิงก์แล้ว'; }
    } catch (e) { this.textContent = 'แชร์ไม่สำเร็จ: ' + e.message; }
  };
})();
