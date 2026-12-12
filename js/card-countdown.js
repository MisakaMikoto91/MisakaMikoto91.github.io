/**
 * 侧栏「倒计时 + 进度」卡（anzhiyu）
 * 用法：<script src="/js/card-countdown.js"></script>
 *
 * 节日表：lunar 里是农历节日的公历日期，一年一条，用完往前加即可；
 * fixed 是每年固定日期，会自动算下一年。
 * custom 是自定义纪念日，随便加。
 */
(function () {
  'use strict';

  // 想固定倒计时到某个节日；设为 '' 表示自动取最近的一个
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

  // 自定义纪念日，格式同 FESTIVALS
  var CUSTOM = [
    { name: '生日', date: '2027-10-08' }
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

    var wd = dayStart.getDay(); // 0=周日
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

  function rowHTML(r) {
    var txt = r.v.toFixed(2) + '%';
    // 填充太短时，白色字会看不出来，改成深色
    var cls = r.v >= 58 ? ' on-fill' : '';
    return '' +
      '<div class="cd-row">' +
        '<span class="cd-name">' + r.name + '</span>' +
        '<span class="cd-bar"><i class="cd-fill" style="width:' + r.v.toFixed(2) + '%"></i>' +
          '<em class="cd-pct' + cls + '">' + txt + '</em></span>' +
      '</div>';
  }

  function render() {
    var aside = document.getElementById('aside-content');
    if (!aside) return;

    var card = document.getElementById('card-countdown');
    if (!card) {
      card = document.createElement('div');
      card.id = 'card-countdown';
      card.className = 'card-widget card-countdown';
      var sticky = aside.querySelector('.sticky_layout');
      if (sticky) aside.insertBefore(card, sticky);
      else aside.appendChild(card);
    }

    var now = new Date();
    var fest = nextFestival(now);
    var left;

    if (fest) {
      var days = Math.round((startOfDay(fest.date) - startOfDay(now)) / 86400000);
      left = '' +
        '<div class="cd-left">' +
          '<div class="cd-label">距离</div>' +
          '<div class="cd-fest">' + fest.name + '</div>' +
          '<div class="cd-days">' + (days === 0 ? '今天' : days) + '</div>' +
          '<div class="cd-date">' + ymd(fest.date) + '</div>' +
        '</div>';
    } else {
      left = '<div class="cd-left"><div class="cd-label">暂无</div><div class="cd-fest">节日</div></div>';
    }

    var bars = percent(now).map(rowHTML).join('');

    card.innerHTML =
      '<div class="item-headline">' +
        '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
          '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>' +
        '</svg>' +
        '<span>倒计时</span>' +
      '</div>' +
      '<div class="cd-body">' + left +
        '<div class="cd-divider"></div>' +
        '<div class="cd-right">' + bars + '</div>' +
      '</div>';
  }

  var timer = null;
  function tick() {
    if (document.getElementById('card-countdown')) render();
  }

  function start() {
    render();
    if (timer) clearInterval(timer);
    timer = setInterval(tick, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
  document.addEventListener('pjax:complete', function () {
    setTimeout(start, 60);
  });
})();
