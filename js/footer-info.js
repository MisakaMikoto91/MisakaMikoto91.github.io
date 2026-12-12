(function () {
  var SUBTITLES = [
    '明年,夏天依然会如期而至.',
    '我们因无形而恐惧.',
    '梦中飘无定所之宿命,宛若随波逐流之花瓣.',
    '眼前这个广阔无垠的世界,哪怕是梦境那也无妨.'
  ];
  var LAUNCH = '2026-12-09T23:00:00+08:00';   // 建站时间，改成你真实的
  var TYPE_MS = 120, BACK_MS = 45, HOLD_MS = 2200;

  var typeTimer = null, clockTimer = null, alive = false;
  function stop() { alive = false; clearTimeout(typeTimer); clearTimeout(clockTimer); }

  function startTyping() {
    var el = document.getElementById('footer-type-tips');
    if (!el) return;
    var idx = 0, pos = 0, dir = 1;
    (function tick() {
      if (!alive) return;
      var s = SUBTITLES[idx] || '';
      if (dir === 1) {
        pos++;
        el.textContent = s.slice(0, pos) + '|';
        if (pos >= s.length) { dir = -1; typeTimer = setTimeout(tick, HOLD_MS); return; }
        typeTimer = setTimeout(tick, TYPE_MS);
      } else {
        pos--;
        el.textContent = s.slice(0, pos) + '|';
        if (pos <= 0) { dir = 1; idx = (idx + 1) % SUBTITLES.length; typeTimer = setTimeout(tick, 350); return; }
        typeTimer = setTimeout(tick, BACK_MS);
      }
    })();
  }

  function startClock() {
    var left = document.querySelector('#footer-bar .footer-bar-left');
    if (!left) return;
    var box = document.getElementById('thanks-time');
    if (!box) { box = document.createElement('div'); box.id = 'thanks-time'; left.appendChild(box); }
    var launch = new Date(LAUNCH).getTime();
    (function render() {
      if (!alive) return;
      var diff = Math.max(0, Date.now() - launch);
      var d = Math.floor(diff / 86400000);
      var h = Math.floor(diff % 86400000 / 3600000);
      var m = Math.floor(diff % 3600000 / 60000);
      var s = Math.floor(diff % 60000 / 1000);
      box.textContent = '感谢陪伴：' + d + ' 天 ' + h + ' 小时 ' + m + ' 分 ' + s + ' 秒';
      clockTimer = setTimeout(render, 1000);
    })();
  }

  function boot() { stop(); alive = true; startTyping(); startClock(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('pjax:complete', function () { setTimeout(boot, 60); });
})();
(function () {
  var SUBTITLES = [
    '明年,夏天依然会如期而至.',
    '我们因无形而恐惧.',
    '梦中飘无定所之宿命,宛若随波逐流之花瓣.',
    '眼前这个广阔无垠的世界,哪怕是梦境那也无妨.'
  ];
  var LAUNCH = '2026-12-09T23:00:00+08:00';   // 建站时间，改成你真实的
  var TYPE_MS = 120, BACK_MS = 45, HOLD_MS = 2200;

  var typeTimer = null, clockTimer = null, alive = false;
  function stop() { alive = false; clearTimeout(typeTimer); clearTimeout(clockTimer); }

  function startTyping() {
    var el = document.getElementById('footer-type-tips');
    if (!el) return;
    var idx = 0, pos = 0, dir = 1;
    (function tick() {
      if (!alive) return;
      var s = SUBTITLES[idx] || '';
      if (dir === 1) {
        pos++;
        el.textContent = s.slice(0, pos) + '|';
        if (pos >= s.length) { dir = -1; typeTimer = setTimeout(tick, HOLD_MS); return; }
        typeTimer = setTimeout(tick, TYPE_MS);
      } else {
        pos--;
        el.textContent = s.slice(0, pos) + '|';
        if (pos <= 0) { dir = 1; idx = (idx + 1) % SUBTITLES.length; typeTimer = setTimeout(tick, 350); return; }
        typeTimer = setTimeout(tick, BACK_MS);
      }
    })();
  }

  function startClock() {
    var left = document.querySelector('#footer-bar .footer-bar-left');
    if (!left) return;
    var box = document.getElementById('thanks-time');
    if (!box) { box = document.createElement('div'); box.id = 'thanks-time'; left.appendChild(box); }
    var launch = new Date(LAUNCH).getTime();
    (function render() {
      if (!alive) return;
      var diff = Math.max(0, Date.now() - launch);
      var d = Math.floor(diff / 86400000);
      var h = Math.floor(diff % 86400000 / 3600000);
      var m = Math.floor(diff % 3600000 / 60000);
      var s = Math.floor(diff % 60000 / 1000);
      box.textContent = '感谢陪伴：' + d + ' 天 ' + h + ' 小时 ' + m + ' 分 ' + s + ' 秒';
      clockTimer = setTimeout(render, 1000);
    })();
  }

  function boot() { stop(); alive = true; startTyping(); startClock(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('pjax:complete', function () { setTimeout(boot, 60); });
})();
