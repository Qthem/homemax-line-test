// Member app for card.html: one page, hash routes, bottom tab bar.
// All text from the server goes through esc(). No inline handlers: clicks are routed by data-act.
(function () {
  var C = window.HM_CONFIG, esc = HM.esc, $ = function (id) { return document.getElementById(id); };
  var regUrl = 'https://liff.line.me/' + C.LIFF_ID_REGISTER;
  var cacheKey = '', B = null, ui = { cat: 'ทั้งหมด', ctab: 'ready', notFriend: false };
  var view = $('view');

  // Last data is kept on this phone so the app opens instantly, then refreshes from the server.
  function setB(x) { B = x; try { if (cacheKey) localStorage.setItem(cacheKey, JSON.stringify(x)); } catch (e) {} }

  // ------------------------------------------------------------ icons (stroke style, 24px)
  var I = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    ticket: '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5V14a2 2 0 0 0 0-4z"/>',
    box: '<path d="M4 7.5L12 4l8 3.5v9L12 20l-8-3.5z"/><path d="M4 7.5L12 11l8-3.5M12 11v9"/>',
    gift: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M2.5 9h19M12 9v11M12 9c-1.5-3-5-4.5-6-2.5S8.5 9 12 9zM12 9c1.5-3 5-4.5 6-2.5S15.5 9 12 9z"/>',
    cake: '<path d="M4 20h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 15c2 1.5 4 1.5 5.3 0 1.4 1.5 4 1.5 5.4 0 1.3 1.5 3.3 1.5 5.3 0M12 11V8M12 5.5v.01"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.01"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
    shield: '<path d="M12 3.5l7 2.5v5.5c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="1.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z"/>',
    qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"/>',
    check: '<circle cx="12" cy="12" r="8"/><path d="M8.5 12.2l2.3 2.3 4.7-4.8"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8.5 14.5l2.2 2 4.8-4.5"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10.5c0-1 1-1.6 2.5-1.6s2.5.6 2.5 1.6-1 1.4-2.5 1.5-2.5.6-2.5 1.6 1 1.6 2.5 1.6 2.5-.6 2.5-1.6"/>',
    pin: '<path d="M12 20.5s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="9.5" r="2.3"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>'; }

  // ------------------------------------------------------------ helpers
  function n(x) { return Number(x || 0).toLocaleString('en-US'); }
  function d(iso) { return iso ? HM.thaiDate(String(iso).slice(0, 10)) : '-'; }
  function today() { return new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); }
  function monthName(iso) {
    var m = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
    var p = String(iso).slice(0, 7).split('-').map(Number);
    return m[p[1] - 1] + ' ' + (p[0] + 543);
  }
  function safeColor(c) { return /^#[0-9a-fA-F]{3,6}$/.test(c || '') ? c : '#7A6F66'; }
  function head(title, back) {
    return '<div class="page-h">' + (back ? '<button class="back" type="button" data-act="back" aria-label="ย้อนกลับ">' + ic('back') + '</button>' : '') +
      '<h1>' + esc(title) + '</h1></div>';
  }
  function empty(icon, text) { return '<div class="empty">' + ic(icon) + esc(text) + '</div>'; }
  function qrSvg(text) {
    var q = qrcode(0, 'M'); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }
  var toastT;
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function openSheet(html) { $('sheetBody').innerHTML = html; $('sheet').hidden = false; document.body.style.overflow = 'hidden'; }
  function closeSheet() { $('sheet').hidden = true; $('sheetBody').innerHTML = ''; document.body.style.overflow = ''; }

  // ------------------------------------------------------------ screens
  function scrHome() {
    var m = B.member, lv = B.level, nx = B.next_level, h = '';
    h += '<p class="hello">สวัสดี <b>คุณ' + esc(m.first_name) + '</b></p>';
    h += '<section class="pcard" aria-label="คะแนนของฉัน"><div class="top"><span>HOMEMAX MEMBER</span>' +
      '<a class="chip" href="#levels"><i style="background:' + safeColor(lv.color) + '"></i>' + esc(lv.level) + '</a></div>' +
      '<div class="pts"><b>' + n(B.points) + '</b><span>คะแนน</span></div>' +
      '<div class="sub">ทุก ฿' + n(B.baht_per_point) + ' = 1 คะแนน' + (lv.earn_multiplier > 1 ? ' · ระดับ ' + esc(lv.level) + ' ได้ x' + esc(lv.earn_multiplier) : '') + '</div>';
    if (nx) {
      var span = nx.min_spend - lv.min_spend, pct = span > 0 ? Math.min(100, Math.round((B.lifetime_spend - lv.min_spend) / span * 100)) : 100;
      h += '<div class="progress" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pct + '%"></span></div>' +
        '<div class="prow"><span>ยอดซื้อสะสม ฿' + n(B.lifetime_spend) + '</span><span>อีก ฿' + n(B.to_next) + ' เป็น ' + esc(nx.level) + '</span></div>';
    } else {
      h += '<div class="progress"><span style="width:100%"></span></div><div class="prow"><span>ยอดซื้อสะสม ฿' + n(B.lifetime_spend) + '</span><span>ระดับสูงสุดแล้ว</span></div>';
    }
    h += levelArt(lv.color, 'pc-art') + '</section>';
    if (B.expiring) h += '<a class="expline" href="#rewards">' + ic('clock') + n(B.expiring.points) + ' คะแนนจะหมดอายุ ' + d(B.expiring.date) + '</a>';
    if (B.birthday_month) h += '<div class="banner">' + ic('cake') + '<div><b>สุขสันต์เดือนเกิด</b>เดือนนี้ซื้อสินค้า รับคะแนน x' + esc(B.birthday_multiplier) + '</div></div>';
    var ci = B.checkin;
    if (ci && ci.enabled) h += '<a class="cicard" href="#checkin"><span class="ic">' + ic('cal') + (ci.done_today ? '' : '<i class="reddot"></i>') + '</span><span class="mid"><b>เช็คอินรายวัน</b><br><span class="t2">' +
      (ci.done_today ? 'วันนี้เช็คอินแล้ว · ต่อเนื่อง ' + n(ci.streak) + ' วัน' : 'วันที่ ' + (ci.day + 1) + ' รับ +' + n(ci.next_points) + ' คะแนน') + '</span></span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true">' + I.chev + '</svg></a>';
    h += '<nav class="qa" aria-label="ทางลัด">' +
      '<a href="#history"><span class="ic">' + ic('clock') + '</span>ประวัติคะแนน</a>' +
      '<a href="#levels"><span class="ic">' + ic('star') + '</span>ระดับสมาชิก</a>' +
      '<a href="#coupons"><span class="ic">' + ic('ticket') + '</span>คูปองของฉัน</a>' +
      '<a href="#profile"><span class="ic">' + ic('shield') + '</span>การรับประกัน</a></nav>';
    var rec = B.rewards.filter(function (r) { return !r.locked; }).sort(function (a, b) { return a.points - b.points; }).slice(0, 6);
    if (rec.length) {
      h += '<div class="sec-h"><h2>ของรางวัลแนะนำ</h2><a href="#rewards">ดูทั้งหมด</a></div><div class="rail">' + rec.map(rewardTile).join('') + '</div>';
    }
    if (ui.notFriend) h += '<div class="banner warn" style="margin-top:16px">' + ic('bell') + '<div><b>ยังไม่ได้เพิ่มเพื่อน</b>เพิ่ม Homemax เป็นเพื่อนเพื่อรับแจ้งเตือนคะแนนและการรับประกัน</div></div>';
    return h;
  }

  function rewardTile(r) {
    var art = r.image ? '<img src="' + esc(r.image) + '" alt="" loading="lazy">' : rewardArt(r);
    var lock = r.locked ? '<span class="lock"><span>' + ic('lock') + 'สำหรับ ' + esc(r.min_level) + ' ขึ้นไป</span></span>' : '';
    var out = r.stock === 0 ? '<span class="lock"><span>หมดแล้ว</span></span>' : '';
    return '<button class="rw" type="button" data-act="reward" data-id="' + esc(r.id) + '"><span class="art">' + art + (lock || out) + '</span>' +
      '<span class="tx"><span class="nm">' + esc(r.name) + '</span><span class="cost">' + n(r.points) + ' คะแนน</span></span></button>';
  }

  function scrRewards() {
    var cats = ['ทั้งหมด'];
    B.rewards.forEach(function (r) { if (r.category && cats.indexOf(r.category) < 0) cats.push(r.category); });
    if (cats.indexOf(ui.cat) < 0) ui.cat = 'ทั้งหมด';
    var list = B.rewards.filter(function (r) { return ui.cat === 'ทั้งหมด' || r.category === ui.cat; });
    var h = head('แลกของรางวัล') + '<div class="mypts"><span>คะแนนที่ใช้ได้</span><b>' + n(B.points) + '</b></div>';
    if (cats.length > 2) h += '<div class="filters" role="group" aria-label="หมวด">' + cats.map(function (c) {
      return '<button type="button" data-act="cat" data-v="' + esc(c) + '" aria-pressed="' + (c === ui.cat) + '">' + esc(c) + '</button>';
    }).join('') + '</div>';
    h += list.length ? '<div class="grid2">' + list.map(rewardTile).join('') + '</div>' : empty('gift', 'ยังไม่มีของรางวัลในหมวดนี้');
    return h;
  }

  function sheetReward(id, armed) {
    var r = B.rewards.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    var short = B.points < r.points, can = !r.locked && !short && r.stock !== 0;
    var h = '<div class="rw" style="cursor:default;margin-bottom:16px"><span class="art">' + (r.image ? '<img src="' + esc(r.image) + '" alt="">' : rewardArt(r)) + '</span></div>' +
      '<h2 id="sheetTitle">' + esc(r.name) + '</h2><p class="center-note">' + n(r.points) + ' คะแนน' + (r.stock != null ? ' · เหลือ ' + n(r.stock) : '') + '</p>';
    if (r.description) h += '<p style="font-size:14px">' + esc(r.description) + '</p>';
    if (r.locked) h += '<div class="msg bad">ของรางวัลนี้สำหรับสมาชิกระดับ ' + esc(r.min_level) + ' ขึ้นไป</div>';
    else if (short) h += '<div class="msg bad">คะแนนไม่พอ ต้องการอีก ' + n(r.points - B.points) + ' คะแนน</div>';
    else if (r.stock === 0) h += '<div class="msg bad">ของรางวัลนี้หมดแล้ว</div>';
    if (can) h += armed
      ? '<div class="msg ok">ยืนยันใช้ ' + n(r.points) + ' คะแนน แลก ' + esc(r.name) + '? คะแนนคงเหลือ ' + n(B.points - r.points) + '</div>' +
        '<button class="btn" type="button" data-act="redeemGo" data-id="' + esc(r.id) + '">ยืนยันแลก</button>'
      : '<button class="btn" type="button" data-act="redeemAsk" data-id="' + esc(r.id) + '">แลกเลย</button>';
    h += '<button class="btn alt" type="button" data-act="closeSheet">ปิด</button>';
    openSheet(h);
  }

  function scrCoupons() {
    var ready = B.coupons.filter(function (c) { return c.status === 'issued'; });
    var done = B.coupons.filter(function (c) { return c.status !== 'issued'; });
    var list = ui.ctab === 'ready' ? ready : done;
    var h = head('คูปองของฉัน') + '<div class="seg" role="group">' +
      '<button type="button" data-act="ctab" data-v="ready" aria-pressed="' + (ui.ctab === 'ready') + '">พร้อมใช้ (' + ready.length + ')</button>' +
      '<button type="button" data-act="ctab" data-v="done" aria-pressed="' + (ui.ctab === 'done') + '">ใช้แล้ว / หมดอายุ</button></div>';
    if (!list.length) return h + empty('ticket', ui.ctab === 'ready' ? 'ยังไม่มีคูปอง แลกคะแนนเป็นคูปองได้ที่หน้าแลกรางวัล' : 'ยังไม่มีคูปองที่ใช้แล้ว');
    return h + list.map(function (c) {
      var st = c.status === 'issued' ? 'ใช้ได้ถึง ' + d(c.expires_at) : c.status === 'used' ? 'ใช้แล้ว ' + d(c.used_at) : 'หมดอายุ ' + d(c.expires_at);
      return '<button class="ticket' + (c.status === 'issued' ? '' : ' off') + '" type="button" data-act="coupon" data-id="' + esc(c.code) + '">' +
        '<span class="l">' + ic('ticket') + '</span><span class="r"><span class="t1">' + esc(c.name) + '</span><br><span class="t2">' + st + '</span></span></button>';
    }).join('');
  }

  function sheetCoupon(code) {
    var c = B.coupons.filter(function (x) { return x.code === code; })[0]; if (!c) return;
    var h = '<h2 id="sheetTitle">' + esc(c.name) + '</h2>';
    if (c.status === 'issued') {
      h += '<p class="center-note">ให้พนักงานสแกนที่สาขา · ใช้ได้ถึง ' + d(c.expires_at) + '</p><div class="qrbox">' + qrSvg('HMC:' + c.code) + '</div>' +
        '<p class="qrcode-txt">' + esc(c.code) + '</p>';
    } else {
      h += '<p class="center-note">' + (c.status === 'used' ? 'ใช้แล้วเมื่อ ' + d(c.used_at) : 'หมดอายุแล้ว') + '</p>';
    }
    openSheet(h + '<button class="btn alt" type="button" data-act="closeSheet">ปิด</button>');
  }

  function sheetQR() {
    var m = B.member;
    openSheet('<h2 id="sheetTitle">QR สมาชิกของฉัน</h2><p class="center-note">แสดงให้พนักงานสแกนเพื่อสะสมคะแนน</p>' +
      '<div class="qrbox">' + qrSvg(B.qr) + '</div><p class="qrcode-txt">' + esc(m.referral_code) + '</p>' +
      '<p class="center-note">คุณ' + esc(m.first_name) + ' ' + esc(m.last_name) + ' · ' + esc(B.level.level) + ' · ' + n(B.points) + ' คะแนน</p>' +
      '<button class="btn alt" type="button" data-act="closeSheet">ปิด</button>');
  }

  function typeLabel(x) {
    if (x.type === 'earn') return 'ซื้อ' + (x.product_line || 'สินค้า');
    if (x.type === 'redeem') return x.note || 'แลกของรางวัล';
    if (x.type === 'void') return 'ยกเลิกคะแนน';
    if (x.type === 'expire') return 'คะแนนหมดอายุ';
    return x.note || 'คะแนนพิเศษ';
  }
  function scrHistory() {
    var h = head('ประวัติคะแนน', true) + '<div class="mypts"><span>คะแนนคงเหลือ</span><b>' + n(B.points) + '</b></div>';
    if (!B.history.length) return h + empty('clock', 'ยังไม่มีรายการ แสดง QR ให้พนักงานสแกนทุกครั้งที่ซื้อสินค้า');
    var cur = '';
    B.history.forEach(function (x) {
      var mo = monthName(x.time);
      if (mo !== cur) { if (cur) h += '</div>'; h += '<p class="month">' + mo + '</p><div class="list">'; cur = mo; }
      var plus = x.points >= 0, sub = [d(x.time)];
      if (x.amount) sub.push('฿' + n(x.amount));
      if (x.branch) sub.push(x.branch);
      h += '<div class="item"><span class="ic">' + ic(plus ? 'plus' : 'minus') + '</span><span class="mid"><span class="t1">' + esc(typeLabel(x)) +
        (x.product ? ' · ' + esc(x.product) : '') + '</span><br><span class="t2">' + esc(sub.join(' · ')) + '</span></span>' +
        '<span class="amt ' + (plus ? 'plus' : 'minus') + '">' + (plus ? '+' : '') + n(x.points) + '</span></div>';
    });
    return h + '</div>';
  }

  function scrLevels() {
    var cur = B.level.level, h = head('ระดับสมาชิก', true);
    h += '<p class="hello">ระดับคำนวณจากยอดซื้อสะสม ตอนนี้ <b>฿' + n(B.lifetime_spend) + '</b></p>';
    B.levels.forEach(function (l) {
      var me = l.level === cur;
      h += '<section class="lv' + (me ? ' cur' : '') + '"><div class="hd"><span class="nm">' + levelArt(l.color, 'lv-art') + esc(l.level) + '</span>' +
        (me ? '<span class="badge cur">ระดับของคุณ</span>' : '<span class="min">ยอดซื้อ ฿' + n(l.min_spend) + '+</span>') + '</div>' +
        '<div class="min">รับคะแนน x' + esc(l.earn_multiplier) + '</div>' +
        (l.perks.length ? '<ul>' + l.perks.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') + '</section>';
    });
    return h;
  }

  function scrInbox() {
    var h = head('กล่องข้อความ', true);
    if (!B.inbox.length) return h + empty('bell', 'ยังไม่มีข้อความ');
    if (B.unread) h += '<p style="text-align:right;margin:-8px 0 8px"><button class="btn link" type="button" data-act="readAll" style="width:auto;display:inline;margin:0;min-height:0">อ่านทั้งหมด</button></p>';
    return h + '<div class="list">' + B.inbox.map(function (x) {
      return '<button class="item' + (x.read ? '' : ' unread') + '" type="button" data-act="msg" data-id="' + esc(x.id) + '" data-link="' + esc(x.link) + '">' +
        '<span class="ic">' + ic(x.kind === 'birthday' ? 'cake' : x.kind === 'expiring' ? 'alert' : x.kind === 'redeem' || x.kind === 'coupon_used' ? 'ticket' : x.kind === 'level' ? 'star' : 'bell') + '</span>' +
        '<span class="mid"><span class="t1">' + esc(x.title) + '</span><br><span class="t2">' + esc(x.body) + '</span><br><span class="t2">' + d(x.time) + '</span></span></button>';
    }).join('') + '</div>';
  }

  function scrMenu() {
    var m = B.member;
    var h = head('เมนู') + '<div class="who"><span class="av">' + esc((m.first_name || '?').charAt(0)) + '</span><span class="mid"><b>คุณ' + esc(m.first_name) + ' ' + esc(m.last_name) +
      '</b><br><span class="t2" style="color:var(--mute);font-size:13px">' + esc(B.level.level) + ' · รหัส ' + esc(m.referral_code) + '</span></span></div>';
    function it(href, icon, t1, t2, act) {
      var tag = act ? 'button type="button" data-act="' + act + '"' : 'a href="' + href + '"';
      return '<' + tag + ' class="item"><span class="ic">' + ic(icon) + '</span><span class="mid"><span class="t1">' + t1 + '</span>' + (t2 ? '<br><span class="t2">' + t2 + '</span>' : '') +
        '</span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true">' + I.chev + '</svg></' + (act ? 'button' : 'a') + '>';
    }
    h += '<div class="list">' +
      it('#profile', 'shield', 'การรับประกันและข้อมูลของฉัน', esc(m.product_model) + ' · ถึง ' + d(m.warranty_end)) +
      it('#history', 'clock', 'ประวัติคะแนน') +
      it('#levels', 'star', 'ระดับสมาชิกและสิทธิพิเศษ') +
      it('#inbox', 'bell', 'กล่องข้อความ', B.unread ? 'ยังไม่อ่าน ' + B.unread : '') +
      it('', 'share', 'ชวนเพื่อนเป็นสมาชิก', 'รหัสแนะนำ ' + esc(m.referral_code), 'share') + '</div>' +
      '<div class="list">' +
      it('', 'globe', 'เว็บไซต์ Homemax', '', 'site') +
      it('', 'pin', 'สาขาใกล้คุณ', '', 'branches') + '</div>' +
      (B.is_staff ? '<div class="list">' + it('#staff', 'qr', 'สำหรับพนักงาน', 'สแกนให้คะแนน ใช้คูปอง ยกเลิกรายการ') + '</div>' : '');
    return h;
  }

  function scrProfile() {
    var m = B.member, left = Math.round((Date.parse(m.warranty_end) - Date.parse(today())) / 864e5);
    var h = head('การรับประกันและข้อมูลของฉัน', true);
    h += '<div class="box"><h2>' + esc(m.product_model) + '</h2><dl>' +
      '<dt>หมายเลขเครื่อง</dt><dd>' + esc(m.serial_no || '-') + '</dd>' +
      '<dt>วันที่ซื้อ</dt><dd>' + d(m.purchase_date) + '</dd><dt>สาขา</dt><dd>' + esc(m.branch) + '</dd>' +
      '<dt>ประกันถึง</dt><dd>' + d(m.warranty_end) + ' ' + (left >= 0 ? '<span class="badge ok">เหลือ ' + n(left) + ' วัน</span>' : '<span class="badge bad">หมดประกันแล้ว</span>') + '</dd>' +
      '<dt>ตรวจเช็กครั้งถัดไป</dt><dd>' + d(m.next_maintenance_date) + '</dd></dl></div>';
    if (B.owned.length > 1) h += '<div class="box"><h2>สินค้าที่เคยซื้อ</h2><ul style="margin:0;padding-left:20px">' + B.owned.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="box"><h2>ข้อมูลติดต่อ</h2><dl><dt>ชื่อ</dt><dd>' + esc(m.first_name + ' ' + m.last_name) + '</dd><dt>โทรศัพท์</dt><dd>' + esc(m.phone) + '</dd></dl>' +
      '<button class="btn alt" type="button" data-act="edit">แก้ไขข้อมูล</button></div>';
    h += '<div class="box"><label class="check" style="margin:0"><input type="checkbox" id="mkt"' + (m.consent_marketing ? ' checked' : '') + '><span>รับข่าวสารและโปรโมชันจาก Homemax</span></label><p class="hint" id="mktMsg"></p></div>';
    h += '<button class="btn link" type="button" data-act="del">ลบข้อมูลสมาชิกของฉัน</button>';
    return h;
  }

  function scrNotMember() {
    return '<div class="box" style="text-align:center;margin-top:24px">' + ic('user').replace('<svg', '<svg class="icon" style="color:var(--red)"') +
      '<h2>ยังไม่ได้เป็นสมาชิก</h2><p class="lead">ลงทะเบียนรับประกันสินค้า เพื่อเริ่มสะสมคะแนนและรับสิทธิพิเศษ</p>' +
      '<button class="btn" type="button" data-act="register">ลงทะเบียนเลย</button></div>';
  }

  // ------------------------------------------------------------ artwork (drawn in code: brand colours, no image files)
  function rewardArt(r) {
    var c = String(r.category || '') + ' ' + String(r.name || '');
    var k = /ส่วนลด|%|บาท/.test(c) ? 'disc' : /บริการ|ตรวจ|ล้าง|ทำความสะอาด/.test(c) ? 'svc' : 'gift';
    var bg = '<circle cx="78" cy="22" r="14" fill="#E9D3CF"/><circle cx="18" cy="70" r="9" fill="#E9D3CF"/><path d="M70 66l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff"/>';
    var fg = k === 'disc'
      ? '<g transform="rotate(-12 48 46)"><rect x="18" y="30" width="60" height="34" rx="6" fill="#8A1A12"/><circle cx="18" cy="47" r="6" fill="#F3E8E6"/><circle cx="78" cy="47" r="6" fill="#F3E8E6"/>' +
        '<path d="M58 33v28" stroke="#F3E8E6" stroke-width="2" stroke-dasharray="3 3"/><text x="38" y="54" font-size="20" font-weight="700" fill="#fff" text-anchor="middle" font-family="Anuphan,sans-serif">%</text></g>'
      : k === 'svc'
      ? '<rect x="22" y="14" width="22" height="44" rx="10" fill="#8A1A12"/><rect x="26" y="44" width="34" height="14" rx="6" fill="#B5473C"/>' +
        '<path d="M58 50l14 10a5 5 0 0 1-3 8H60z" fill="#760E01"/><rect x="24" y="58" width="40" height="5" rx="2.5" fill="#760E01"/><path d="M32 63l-4 10M56 63l4 10" stroke="#760E01" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="33" cy="26" r="3" fill="#F3E8E6"/><circle cx="33" cy="36" r="3" fill="#F3E8E6"/>'
      : '<rect x="24" y="40" width="48" height="32" rx="4" fill="#8A1A12"/><rect x="20" y="32" width="56" height="12" rx="3" fill="#B5473C"/><rect x="44" y="32" width="8" height="40" fill="#F3E8E6"/>' +
        '<path d="M48 32c-6-10-18-12-18-5s12 5 18 5zM48 32c6-10 18-12 18-5s-12 5-18 5z" fill="#760E01"/>';
    return '<svg class="ill" viewBox="0 0 96 90" aria-hidden="true">' + bg + fg + '</svg>';
  }
  function levelArt(color, cls) {
    var c = safeColor(color);
    return '<svg class="ill ' + (cls || '') + '" viewBox="0 0 64 64" aria-hidden="true"><path d="M22 4h20l-4 18H26z" fill="#760E01" opacity=".55"/>' +
      '<circle cx="32" cy="38" r="20" fill="' + c + '"/><circle cx="32" cy="38" r="14" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>' +
      '<path d="M32 29l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2-4.5-4.4 6.2-.9z" fill="#fff"/></svg>';
  }

  // ------------------------------------------------------------ daily check-in
  function scrCheckin() {
    var ci = B.checkin || {}, h = head('เช็คอินรายวัน', true);
    if (!ci.enabled) return h + empty('cal', 'ยังไม่เปิดการเช็คอิน');
    h += '<div class="box" style="text-align:center"><p class="center-note" style="margin:0">เช็คอินทุกวัน รับคะแนนเพิ่ม · ขาดหนึ่งวันเริ่มนับวันที่ 1 ใหม่</p>' +
      '<div class="streak"><b>' + n(ci.streak) + '</b> วันต่อเนื่อง</div><div class="cigrid">';
    ci.plan.forEach(function (p, i) {
      var done = i < ci.day, today = !ci.done_today && i === ci.day;
      h += '<div class="ciday' + (done ? ' done' : '') + (today ? ' today' : '') + (i === ci.plan.length - 1 ? ' big' : '') + '"><span>วันที่ ' + (i + 1) + '</span>' +
        ic(done ? 'check' : 'coin') + '<span>+' + n(p) + '</span></div>';
    });
    h += '</div>' + (ci.done_today
      ? '<button class="btn" type="button" disabled>เช็คอินวันนี้แล้ว พรุ่งนี้มาใหม่</button>'
      : '<button class="btn" type="button" data-act="checkin">เช็คอินวันนี้ (วันที่ ' + (ci.day + 1) + ') รับ +' + n(ci.next_points) + '</button>') + '</div>';
    return h;
  }

  // ------------------------------------------------------------ staff screen (#staff, or ?view=staff)
  // The server decides who is staff (verified LINE login + Staff sheet). This screen only shows the result.
  var S = null, st = { mode: 'earn', m: null, res: null, coupon: null, cres: null, vres: null };
  function staffReset() { st.m = null; st.res = null; st.coupon = null; st.cres = null; st.vres = null; }
  function canScan() { try { return liff.isApiAvailable('scanCodeV2'); } catch (e) { return false; } }
  function opts(list, sel) { return list.map(function (x) { return '<option' + (x === sel ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join(''); }
  function finder(kind) {
    var ph = kind === 'member' ? 'รหัสสมาชิก เช่น HM1234AB' + (S.phone_lookup ? ' หรือเบอร์โทร' : '') : 'รหัสคูปอง 10 หลัก';
    return '<div class="box">' + (canScan()
      ? '<button class="btn" type="button" data-act="sscan" data-k="' + kind + '">' + ic('qr') + ' สแกน QR ' + (kind === 'member' ? 'สมาชิก' : 'คูปอง') + '</button><p class="center-note" style="margin:12px 0 0">หรือพิมพ์รหัส</p>'
      : '<p class="hint" style="margin:0 0 8px">เปิดหน้านี้ในแอป LINE บนมือถือเพื่อใช้กล้องสแกน หรือพิมพ์รหัสด้านล่าง</p>') +
      '<div class="row2"><div><label for="sCode">' + (kind === 'member' ? 'รหัสสมาชิก' : 'รหัสคูปอง') + '</label><input id="sCode" autocomplete="off" autocapitalize="characters" placeholder="' + esc(ph) + '"></div>' +
      '<button class="btn" type="button" data-act="' + (kind === 'member' ? 'slookup' : 'scheck') + '">ค้นหา</button></div></div>';
  }
  function whoCard(m) {
    return '<div class="who"><span class="av">' + esc((m.name || '?').charAt(0)) + '</span><span class="mid"><b>คุณ' + esc(m.name) + '</b><br>' +
      '<span class="t2" style="color:var(--mute);font-size:13px">' + esc(m.code) + ' · ' + esc(m.level) + ' · โทร ...' + esc(m.phone_last4) + '</span></span>' +
      '<span style="margin-left:auto;text-align:right"><b style="color:var(--red);font-size:20px">' + n(m.points) + '</b><br><span class="t2" style="font-size:12px;color:var(--mute)">คะแนน</span></span></div>';
  }
  function scrStaff() {
    var h = head('สำหรับพนักงาน', !!(B && B.member));
    if (!S) { loadStaff(); return h + '<div class="boot"><div class="spin"></div></div>'; }
    if (!S.active) return h + '<div class="box" style="text-align:center">' + ic('lock').replace('<svg', '<svg class="icon" style="color:var(--red)"') +
      '<h2>บัญชีนี้ยังไม่ได้รับสิทธิ์พนักงาน</h2><p class="lead" style="margin:0">ส่งคำขอให้ผู้ดูแลแล้ว (' + esc(S.name) + ') เมื่อผู้ดูแลเปิดสิทธิ์ ให้ปิดแล้วเปิดหน้านี้ใหม่</p></div>';
    h += '<div class="staffbar"><span>พนักงาน: ' + esc(S.name) + '</span><span>' + esc(S.branch || 'ยังไม่ระบุสาขา') + '</span></div>';
    h += '<div class="filters" role="group" aria-label="งาน">' + [['earn', 'สะสมคะแนน'], ['coupon', 'ใช้คูปอง'], ['void', 'ยกเลิกรายการ']].map(function (x) {
      return '<button type="button" data-act="smode" data-v="' + x[0] + '" aria-pressed="' + (st.mode === x[0]) + '">' + x[1] + '</button>';
    }).join('') + '</div>';
    if (st.mode === 'earn') {
      if (st.res) {
        var r = st.res;
        return h + '<div class="box big-ok"><b>+' + n(r.points) + '</b>คะแนน ให้คุณ' + esc(r.member.name) + '<p class="center-note">คะแนนรวม ' + n(r.balance) + (r.level_up ? ' · เลื่อนเป็นระดับ ' + esc(r.level_up) : '') +
          '<br>ลูกค้าได้รับข้อความแจ้งใน LINE</p></div><button class="btn" type="button" data-act="snext">ลูกค้าคนถัดไป</button>';
      }
      if (!st.m) return h + finder('member');
      return h + whoCard(st.m) + '<div class="box"><h2>รายการซื้อ</h2>' +
        '<label for="sLine">หมวดสินค้า</label><select id="sLine"><option value="">เลือกหมวดสินค้า</option>' + opts(S.product_lines, '') + '</select>' +
        '<label for="sProd">รุ่นสินค้า <small>(ถ้ามี)</small></label><input id="sProd" autocomplete="off" maxlength="60">' +
        '<label for="sAmt">ยอดซื้อ (บาท)</label><input id="sAmt" inputmode="decimal" autocomplete="off" placeholder="เช่น 49990">' +
        '<label for="sRcpt">เลขที่ใบเสร็จ</label><input id="sRcpt" autocomplete="off" autocapitalize="characters" maxlength="40">' +
        '<label for="sBranch">สาขา</label><select id="sBranch">' + opts(S.branches, S.branch) + '</select>' +
        '<p class="hint" id="sHint"></p><button class="btn" type="button" data-act="searn">ให้คะแนน</button>' +
        '<button class="btn alt" type="button" data-act="snext">ยกเลิก / เปลี่ยนลูกค้า</button></div>' +
        (st.m.recent && st.m.recent.length ? '<p class="month">รายการล่าสุดของลูกค้า</p><div class="list">' + st.m.recent.map(function (x) {
          return '<div class="item"><span class="mid"><span class="t1">' + esc(typeLabel(x)) + (x.receipt_no ? ' · ' + esc(x.receipt_no) : '') + '</span><br><span class="t2">' + d(x.time) + '</span></span>' +
            '<span class="amt ' + (x.points >= 0 ? 'plus' : 'minus') + '">' + (x.points >= 0 ? '+' : '') + n(x.points) + '</span></div>';
        }).join('') + '</div>' : '');
    }
    if (st.mode === 'coupon') {
      if (st.cres) return h + '<div class="box big-ok"><b>ใช้แล้ว</b>' + esc(st.coupon.name) + '<p class="center-note">ของคุณ' + esc(st.coupon.member) + '</p></div><button class="btn" type="button" data-act="snext">คูปองถัดไป</button>';
      if (!st.coupon) return h + finder('coupon');
      var c = st.coupon, ok = c.status === 'issued' && !(c.expires_at && c.expires_at < today());
      return h + '<div class="box"><h2>' + esc(c.name) + '</h2><dl><dt>รหัส</dt><dd>' + esc(c.code) + '</dd><dt>ของ</dt><dd>คุณ' + esc(c.member) + '</dd>' +
        '<dt>ใช้ได้ถึง</dt><dd>' + d(c.expires_at) + '</dd><dt>สถานะ</dt><dd>' + (ok ? '<span class="badge ok">ใช้ได้</span>' : '<span class="badge bad">' + (c.status === 'used' ? 'ใช้แล้ว ' + d(c.used_at) : 'หมดอายุ') + '</span>') + '</dd></dl>' +
        (ok ? '<button class="btn" type="button" data-act="suse">ยืนยันใช้คูปองนี้</button>' : '') + '<button class="btn alt" type="button" data-act="snext">คูปองอื่น</button></div>';
    }
    if (st.vres) return h + '<div class="box big-ok"><b>' + n(st.vres.points) + '</b>ยกเลิกคะแนนของคุณ' + esc(st.vres.member.name) + ' แล้ว<p class="center-note">คะแนนคงเหลือ ' + n(st.vres.balance) + '</p></div><button class="btn" type="button" data-act="snext">เสร็จ</button>';
    return h + '<div class="box"><h2>ยกเลิกคะแนนของใบเสร็จ</h2><p class="hint" style="margin:0">ใช้เมื่อคืนสินค้าหรือกรอกผิด ระบบจะหักคะแนนออก และเก็บประวัติไว้ทั้งสองรายการ</p>' +
      '<label for="sVR">เลขที่ใบเสร็จ</label><input id="sVR" autocomplete="off" autocapitalize="characters" maxlength="40">' +
      '<label for="sWhy">เหตุผล</label><input id="sWhy" autocomplete="off" maxlength="100" placeholder="เช่น ลูกค้าคืนสินค้า">' +
      '<button class="btn" type="button" data-act="svoid">ยกเลิกคะแนน</button></div>';
  }
  async function loadStaff() {
    try { S = (await HM.call('staffWhoAmI')).staff; } catch (err) { S = { active: false, name: err.message }; }
    if (route() === 'staff') render(true);
  }
  function val(id) { var el = $(id); return el ? el.value.trim() : ''; }
  async function staffLookup(code) {
    if (!code) throw new Error('กรุณาสแกนหรือพิมพ์รหัส');
    st.m = (await HM.call('staffLookup', { code: code })).member; render(true);
  }
  async function couponCheck(code) {
    if (!code) throw new Error('กรุณาสแกนหรือพิมพ์รหัส');
    st.coupon = (await HM.call('staffCheckCoupon', { code: code })).coupon; render(true);
  }
  function staffClick(act, el) {
    switch (act) {
      case 'smode': st.mode = el.dataset.v; staffReset(); render(true); return true;
      case 'snext': staffReset(); render(true); return true;
      case 'sscan': busy(null, async function () {
        var out = await liff.scanCodeV2(); var v = out && out.value ? String(out.value).trim() : '';
        if (!v) return;
        if (el.dataset.k === 'member') {
          if (/^HMC:/i.test(v)) throw new Error('นี่คือ QR คูปอง ให้ไปที่แท็บ "ใช้คูปอง"');
          await staffLookup(v);
        } else {
          if (/^HMM:/i.test(v)) throw new Error('นี่คือ QR สมาชิก ให้ไปที่แท็บ "สะสมคะแนน"');
          await couponCheck(v);
        }
      }); return true;
      case 'slookup': busy(el, function () { return staffLookup(val('sCode')); }); return true;
      case 'scheck': busy(el, function () { return couponCheck(val('sCode')); }); return true;
      case 'searn': {
        var amt = val('sAmt').replace(/,/g, ''), data = { code: st.m.code, product_line: val('sLine'), product: val('sProd'), amount: amt, receipt_no: val('sRcpt'), branch: val('sBranch') };
        if (!data.product_line) { toast('กรุณาเลือกหมวดสินค้า'); return true; }
        if (!(Number(amt) > 0)) { toast('กรุณากรอกยอดซื้อ'); return true; }
        if (!data.receipt_no) { toast('กรุณากรอกเลขที่ใบเสร็จ'); return true; }
        if (el.dataset.armed !== '1') {
          el.dataset.armed = '1'; el.textContent = 'แตะอีกครั้งเพื่อยืนยัน';
          $('sHint').textContent = 'ยอด ฿' + n(amt) + ' · ใบเสร็จ ' + data.receipt_no + ' · ' + data.product_line;
          return true;
        }
        busy(el, async function () { st.res = (await HM.call('staffEarn', data)).result; st.m = null; render(true); });
        return true;
      }
      case 'suse': busy(el, async function () { await HM.call('staffUseCoupon', { code: st.coupon.code, branch: S.branch }); st.cres = true; render(true); }); return true;
      case 'svoid': {
        var rc = val('sVR');
        if (!rc) { toast('กรุณากรอกเลขที่ใบเสร็จ'); return true; }
        if (el.dataset.armed !== '1') { el.dataset.armed = '1'; el.textContent = 'แตะอีกครั้งเพื่อยืนยันยกเลิก ' + rc; return true; }
        busy(el, async function () { st.vres = (await HM.call('staffVoid', { receipt_no: rc, reason: val('sWhy') })).result; render(true); });
        return true;
      }
    }
    return false;
  }

  // ------------------------------------------------------------ router
  var ROUTES = { home: scrHome, rewards: scrRewards, coupons: scrCoupons, menu: scrMenu, history: scrHistory, levels: scrLevels, inbox: scrInbox, profile: scrProfile, staff: scrStaff, checkin: scrCheckin };
  var TAB_OF = { home: 'home', rewards: 'rewards', coupons: 'coupons', menu: 'menu', history: 'home', levels: 'home', inbox: 'menu', profile: 'menu', staff: 'menu', checkin: 'home' };
  function route() { var r = location.hash.slice(1); return ROUTES[r] ? r : 'home'; }

  function render(keepScroll) {
    if (!B.member && route() === 'staff') { $('tabs').hidden = true; $('bell').hidden = true; view.innerHTML = scrStaff(); return; }
    if (!B.member) { $('tabs').hidden = true; $('bell').hidden = true; view.innerHTML = scrNotMember(); return; }
    var r = route(), y = window.scrollY;
    view.innerHTML = ROUTES[r]();
    $('tabs').hidden = false; $('bell').hidden = false;
    $('bellCount').hidden = !B.unread; $('bellCount').textContent = B.unread > 9 ? '9+' : B.unread;
    document.querySelectorAll('#tabs a').forEach(function (a) {
      if (a.dataset.tab === TAB_OF[r]) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    window.scrollTo(0, keepScroll ? y : 0);
    if (r === 'profile') bindProfile();
  }

  function bindProfile() {
    var box = $('mkt'); if (!box) return;
    box.onchange = async function () {
      box.disabled = true; $('mktMsg').textContent = 'กำลังบันทึก…';
      try { B.member = (await HM.call('setMarketing', { value: box.checked })).member; $('mktMsg').textContent = 'บันทึกแล้ว'; }
      catch (err) { box.checked = !box.checked; $('mktMsg').textContent = err.message; }
      box.disabled = false;
    };
  }

  async function busy(btn, fn) {
    if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'กำลังดำเนินการ…'; }
    try { await fn(); } catch (err) { toast(err.message); if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = btn.dataset.label; } }
  }

  function markLocal(id) {
    B.inbox.forEach(function (x) { if (id === 'all' || x.id === id) x.read = true; });
    B.unread = B.inbox.filter(function (x) { return !x.read; }).length;
  }
  function optimistic(apply, send) {
    var before = JSON.stringify(B);
    apply(); setB(B);
    send().then(function (out) {
      setB(out.app);
      var r = route();
      if ($('sheet').hidden && !(document.activeElement && document.activeElement.matches('input,select')) && (r === 'home' || r === 'checkin' || r === 'inbox')) render(true);
      else { $('bellCount').hidden = !B.unread; $('bellCount').textContent = B.unread > 9 ? '9+' : B.unread; }
    }).catch(function (err) { setB(JSON.parse(before)); render(true); toast(err.message); });
  }

  // ------------------------------------------------------------ clicks
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el) return;
    var act = el.dataset.act, id = el.dataset.id;
    if (staffClick(act, el)) return;
    switch (act) {
      case 'closeSheet': closeSheet(); break;
      case 'back': if (history.length > 1) history.back(); else location.hash = 'home'; break;
      case 'qr': sheetQR(); break;
      case 'reward': sheetReward(id, false); break;
      case 'redeemAsk': sheetReward(id, true); break;
      case 'redeemGo': busy(el, async function () {
        var r = B.rewards.filter(function (x) { return x.id === id; })[0];
        setB((await HM.call('redeem', { reward_id: id })).app);
        closeSheet(); ui.ctab = 'ready'; location.hash = 'coupons'; render();
        toast('แลก ' + (r ? r.name : 'ของรางวัล') + ' สำเร็จ');
      }); break;
      case 'cat': ui.cat = el.dataset.v; render(true); break;
      case 'ctab': ui.ctab = el.dataset.v; render(true); break;
      case 'coupon': sheetCoupon(id); break;
      // Instant actions: the screen changes at once, the server confirms in the background,
      // and the change is undone with a message if the server says no.
      case 'msg': {
        var link = el.dataset.link;
        if (el.classList.contains('unread')) optimistic(function () { markLocal(id); }, function () { return HM.call('markRead', { id: id }); });
        if (ROUTES[link] && link !== 'inbox') location.hash = link; else render(true);
        break;
      }
      case 'readAll': optimistic(function () { markLocal('all'); }, function () { return HM.call('markRead', { id: 'all' }); }); render(true); break;
      case 'checkin': {
        var ci = B.checkin, pts = ci.next_points;
        optimistic(function () {
          B.points += pts; ci.done_today = true; ci.day += 1; ci.streak += 1; ci.next_points = 0;
          B.history.unshift({ time: new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 19), type: 'checkin', points: pts, note: 'เช็คอินวันที่ ' + ci.day });
        }, function () { return HM.call('checkin'); });
        render(true); toast('เช็คอินสำเร็จ +' + n(pts) + ' คะแนน');
        break;
      }
      case 'register': case 'edit': liff.openWindow({ url: regUrl }); break;
      case 'site': liff.openWindow({ url: 'https://www.homemaxmassage.com/', external: false }); break;
      case 'branches': liff.openWindow({ url: 'https://www.homemaxmassage.com/#branches', external: false }); break;
      case 'share': share(el); break;
      case 'del': del(el); break;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.id === 'sCode') { var b = document.querySelector('[data-act=slookup],[data-act=scheck]'); if (b) b.click(); }
  });
  $('bell').addEventListener('click', function () { location.hash = 'inbox'; });
  window.addEventListener('hashchange', function () { closeSheet(); render(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('sheet').hidden) closeSheet(); });

  async function share(el) {
    var m = B.member, link = regUrl + '?ref=' + encodeURIComponent(m.referral_code);
    var text = 'สมัครสมาชิก Homemax ด้วยรหัสแนะนำของฉัน ' + m.referral_code + '\n' + link;
    try {
      if (liff.isApiAvailable('shareTargetPicker')) await liff.shareTargetPicker([{ type: 'text', text: text }]);
      else { await navigator.clipboard.writeText(link); toast('คัดลอกลิงก์แล้ว'); }
    } catch (e) { toast('แชร์ไม่สำเร็จ: ' + e.message); }
  }

  async function del(el) {
    // Two taps instead of confirm(), which LINE's in-app browser handles poorly.
    if (el.dataset.armed !== '1') { el.dataset.armed = '1'; el.textContent = 'แตะอีกครั้งเพื่อยืนยัน: ลบข้อมูลสมาชิก คะแนน และคูปองทั้งหมดถาวร'; return; }
    el.disabled = true;
    try {
      await HM.call('deleteMyData');
      try { localStorage.removeItem(cacheKey); } catch (e) {}
      $('tabs').hidden = true; $('bell').hidden = true;
      view.innerHTML = '<div class="box" style="text-align:center;margin-top:24px"><h2>ลบข้อมูลเรียบร้อยแล้ว</h2><p class="lead">หากต้องการเลิกรับข้อความ ให้บล็อกบัญชี LINE นี้ได้เลย</p></div>';
    } catch (err) { el.disabled = false; el.textContent = err.message; }
  }

  // ------------------------------------------------------------ start
  (async function boot() {
    try {
      await HM.init(C.LIFF_ID_CARD);
      var q = new URLSearchParams(location.search).get('view');
      if (q === 'qr') { if (!location.hash) history.replaceState(null, '', '#home'); }
      else if (q && ROUTES[q] && !location.hash) history.replaceState(null, '', '#' + q);
      try { var tok = liff.getDecodedIDToken(); cacheKey = tok && tok.sub ? 'hm_app_' + tok.sub : ''; } catch (e) {}
      var cached = null;
      try { cached = cacheKey && JSON.parse(localStorage.getItem(cacheKey) || 'null'); } catch (e) {}
      if (cached && cached.member) { B = cached; render(); if (q === 'qr') sheetQR(); }
      setB((await HM.call('app')).app);
      if (!cached || !cached.member) { render(); if (q === 'qr' && B.member) sheetQR(); }
      else if ($('sheet').hidden && !(document.activeElement && document.activeElement.matches('input,select'))) render(true);
      try { var f = await liff.getFriendship(); if (!f.friendFlag) { ui.notFriend = true; if (route() === 'home') render(true); } } catch (e) {}
    } catch (err) {
      view.innerHTML = '<div class="box" style="text-align:center;margin-top:24px"><h2>เปิดหน้าสมาชิกไม่สำเร็จ</h2><p class="lead">' + esc(err.message) + '</p>' +
        '<button class="btn" type="button" data-act="reload">ลองใหม่</button></div>';
    }
  })();
  document.addEventListener('click', function (e) { var el = e.target.closest('[data-act="reload"]'); if (el) location.reload(); });
})();
