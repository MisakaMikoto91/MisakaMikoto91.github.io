/**
 * 侧栏「倒计时 + 进度」卡（anzhiyu）
 * 用法：<script src="/js/card-countdown.js"></script>
 *
 * TARGET_NAME：固定倒计时到哪个节日；设为 '' 表示自动取最近的一个。
 * 节日表按年补，农历节日的公历日期在 FESTIVALS 里，固定日期节日在 FIXED 里。
 */
(function () {
  'use strict';

  var TARGET_NAME = '春节';

  var FESTIVALS = [
    { name: '春节', date: '2026-02-17' },
    { name: '春节', date: '2027-02-06' },
    { name: '春节', date: '2028-01-26' },
    { name: '春节', date: '2029-02-13' },
    { name: '春节', date: '2030-02-03' },
    { name: '春节', date: '2031-01-23' },
    { name: '清明', date: '2026-04-05' },
    { name: '清明', date: '2027-04-05' },
    { name: '清明', date: '2028-04-04' },
    { name: '清明', date: '2029-04-04' },
    { name: '端午', date: '2026-06-19' },
    { name: '端午', date: '2027-06-09' },
    { name: '端午', date: '2028-05-28' },
    { name: '端午', date: '2029-06-16' },
    { name: '中秋', date: '2026-09-25' },
    { name: '中秋', date: '2027-09-15' },
    { name: '中秋', date: '2028-10-03' },
    { name: '中秋', date: '2029-09-22' }
  ];

  var FIXED = [
    { name: '元旦', m: 1, d: 1 },
    { name: '劳动节', m: 5, d: 1 },
    { name: '儿童节', m: 6, d: 1 },
    { name: '国庆节', m: 10, d: 1 },
    { name: '圣诞节', m: 12, d: 25 }
  ];

  // 自定义纪念日
  var CUSTOM = [
    // { name: '生日', date: '2027-05-20' }
  ];

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  function nextFestival(now) {
    var today = startOfDay(now);
    var list = [];

    FESTIVALS.concat(CUSTOM).forEach(function (f) {
      var p = f.date.split('-');
      var d = new Date(+p[0], +p[1] - 1, +p[2]);
      if (d >= today) list.push({ name: f.name, date: d });
    });

    FIXED.forEach(function (f) {
      [today.getFullYear(), today.getFullYear() + 1].forEach(function (y) {
        var d = new Date(y, f.m - 1, f.d);
        if (d >= today) list.push({ name: f.name, date: d });
      });
    });

    list.sort(function (a, b) { return a.date - b.date; });

    if (TARGET_NAME) {
      var picked = list.filter(function (f) { return f.name === TARGET_NAME; })[0];
      if (picked) return picked;
    }
    return list[0] || null;
  }

  function percent(now) {
    var y = now.getFullYear(), m = now.getMonth(), d = now.getDate();

    var dayStart = new Date(y, m, d);
    var dayEnd = new Date(y, m, d + 1);

    var wd = dayStart.getDay(); // 0 = 周日
    var offset = wd === 0 ? 6 : wd - 1; // 周一为一周起点
    var weekStart = new Date(y, m, d - offset);
    var weekEnd = new Date(y, m, d - offset + 7);

    var monthStart = new Date(y, m, 1);
    var monthEnd = new Date(y, m + 1, 1);

    var yearStart = new Date(y, 0, 1);
    var yearEnd = new Date(y + 1, 0, 1);

    var p = function (a, b) {
      var v = (now - a) / (b - a) * 100;
      return Math.max(0, Math.min(100, v));
    };

    return [
      { name: '今日', v: p(dayStart, dayEnd) },
      { name: '本周', v: p(weekStart, weekEnd) },
      { name: '本月', v: p(monthStart, monthEnd) },
      { name: '本年', v: p(yearStart, yearEnd) }
    ];
  }

  var NAMES = ['今日', '本周', '本月', '本年'];

  function build(card) {
    var bars = NAMES.map(function (n) {
      return '<div class="cd-row" data-name="' + n + '">' +
               '<span class="cd-name">' + n + '</span>' +
               '<span class="cd-bar"><i class="cd-fill"></i><em class="cd-pct"></em></span>' +
             '</div>';
    }).join('');

    card.innerHTML =
      '<div class="cd-body">' +
        '<div class="cd-left">' +
          '<div class="cd-label">距离</div>' +
          '<div class="cd-fest">—</div>' +
          '<div class="cd-days">—</div>' +
          '<div class="cd-date"></div>' +
        '</div>' +
        '<div class="cd-divider"></div>' +
        '<div class="cd-right">' + bars + '</div>' +
      '</div>';
  }

  // 百分比文字：优先放填充块右边的浅底上（深字），放不下就压进填充块靠右（白字），
  // 最后再夹到进度条范围内，保证不会溢出被裁掉
  function place(pct, bar, v) {
    if (!bar) return;
    var bw = bar.clientWidth;
    if (!bw) return;
    var tw = pct.offsetWidth || 0;
    var target = bw * v / 100;
    var room = bw - target;
    var left, onFill;

    if (room >= tw + 10) {
      left = target + 8;
      onFill = false;
    } else if (target >= tw + 10) {
      left = target - tw - 8;
      onFill = true;
    } else {
      left = target + 8;
      onFill = false;
    }

    var maxLeft = bw - tw - 3;
    if (left > maxLeft) left = maxLeft;
    if (left < 3) left = 3;

    pct.style.left = Math.round(left) + 'px';
    if (onFill) pct.classList.add('on-fill');
    else pct.classList.remove('on-fill');
  }

  function update(card, now) {
    var fest = nextFestival(now);

    var festEl = card.querySelector('.cd-fest');
    var daysEl = card.querySelector('.cd-days');
    var dateEl = card.querySelector('.cd-date');

    if (fest) {
      var days = Math.round((startOfDay(fest.date) - startOfDay(now)) / 86400000);
      festEl.textContent = fest.name;
      daysEl.textContent = days === 0 ? '今天' : String(days);
      dateEl.textContent = ymd(fest.date);
    } else {
      festEl.textContent = '—';
      daysEl.textContent = '—';
      dateEl.textContent = '';
    }

    var data = percent(now);
    data.forEach(function (r) {
      var row = card.querySelector('.cd-row[data-name="' + r.name + '"]');
      if (!row) return;
      var fill = row.querySelector('.cd-fill');
      var pct = row.querySelector('.cd-pct');
      var bar = row.querySelector('.cd-bar');

      fill.style.width = r.v.toFixed(2) + '%';
      pct.textContent = r.v.toFixed(2) + '%';
      place(pct, bar, r.v);
    });
  }

  function ensureCard() {
    var aside = document.getElementById('aside-content');
    if (!aside) return null;

    var card = document.getElementById('card-countdown');
    if (!card) {
      card = document.createElement('div');
      card.id = 'card-countdown';
      card.className = 'card-widget card-countdown';
      var sticky = aside.querySelector('.sticky_layout');
      if (sticky) aside.insertBefore(card, sticky);
      else aside.appendChild(card);
    }
    if (!card.querySelector('.cd-row')) build(card);
    return card;
  }

  var timer = null;
  function tick() {
    var card = ensureCard();
    if (!card) return;
    update(card, new Date());
  }

  function start() {
    if (timer) clearInterval(timer);
    tick();
    timer = setInterval(tick, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 60); });
  } else {
    start();
  }
  document.addEventListener('pjax:complete', function () { setTimeout(start, 80); });
})();
