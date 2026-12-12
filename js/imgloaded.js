// 首页一图流加载优化
/**
 * @description 实现medium的渐进加载背景的效果
 */
(function() {
    class ProgressiveLoad {
      constructor(smallSrc, largeSrc) {
        this.smallSrc = smallSrc;
        this.largeSrc = largeSrc;
        this.initTpl();
        this.container.addEventListener('animationend', () => {
          this.smallStage.style.display = 'none'; 
        }, {once: true});
      }
  
      initTpl() {
        this.container = document.createElement('div');
        this.smallStage = document.createElement('div');
        this.largeStage = document.createElement('div');
        this.smallImg = new Image();
        this.largeImg = new Image();
        this.container.className = 'pl-container';
        this.smallStage.className = 'pl-img pl-blur';
        this.largeStage.className = 'pl-img';
        this.container.appendChild(this.smallStage);
        this.container.appendChild(this.largeStage);
        this.smallImg.onload = this._onSmallLoaded.bind(this);
        this.largeImg.onload = this._onLargeLoaded.bind(this);
      }
  
      progressiveLoad() {
        this.smallImg.src = this.smallSrc;
        this.largeImg.src = this.largeSrc;
      }
  
      _onLargeLoaded() {
        this.largeStage.classList.add('pl-visible');
        this.largeStage.style.backgroundImage = `url('${this.largeSrc}')`;
      }
  
      _onSmallLoaded() {
        this.smallStage.classList.add('pl-visible');
        this.smallStage.style.backgroundImage = `url('${this.smallSrc}')`;
        // 背景一就绪就撤遮罩，不等 window.load
        const box = document.getElementById('loading-box');
        if (box && !box.classList.contains('loaded')) {
          setTimeout(() => box.classList.add('loaded'), 200);
        }
      }
    }
  
    const executeLoad = (config, target) => {
      console.log('执行渐进背景替换');
      const isMobile = window.matchMedia('(max-width: 767px)').matches;
      const loader = new ProgressiveLoad(
        isMobile ? config.mobileSmallSrc : config.smallSrc,
        isMobile ? config.mobileLargeSrc : config.largeSrc
      );
      if (target.children[0]) {
        target.insertBefore(loader.container, target.children[0]);
      }
      loader.progressiveLoad();
    };
  
    const ldconfig = {
      light: {
        smallSrc: '/img/home6.jpg', //浅色模式 小图链接 尽可能配置小于100k的图片 
        largeSrc: '/img/home6.jpg', //浅色模式 大图链接 最终显示的图片
        mobileSmallSrc: '/img/home6.jpg', //手机端浅色小图链接 尽可能配置小于100k的图片
        mobileLargeSrc: '/img/home6.jpg', //手机端浅色大图链接 最终显示的图片
        enableRoutes: ['/'],
        },
      dark: {
        smallSrc: '/img/home6.jpg', //深色模式 小图链接 尽可能配置小于100k的图片 
        largeSrc: '/img/home6.jpg', //深色模式 大图链接 最终显示的图片
        mobileSmallSrc: '/img/home6.jpg', //手机端深色模式小图链接 尽可能配置小于100k的图片
        mobileLargeSrc: '/img/home6.jpg', //手机端深色大图链接 最终显示的图片
        enableRoutes: ['/'],
        },
      };
  
      const getCurrentTheme = () => {
        return document.documentElement.getAttribute('data-theme'); 
      }
  
      const onThemeChange = () => {
      const currentTheme = getCurrentTheme();
      const config = ldconfig[currentTheme];
      initProgressiveLoad(config);
      };


        let initTheme = getCurrentTheme();
        let initConfig = ldconfig[initTheme];
        // 首屏 / 刷新：背景静态直出，不播模糊动画
        document.documentElement.classList.add('pl-static');
        // 滚动位置完全由本站接管，避免浏览器自动恢复导致的各种跳位
        if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
        initProgressiveLoad(initConfig);

                // 遮罩撤场的那一刻才开播背景动画
        const startPl = () => document.documentElement.classList.add('pl-start');
        const lbox = document.getElementById('loading-box');
        if (!lbox || lbox.classList.contains('loaded')) {
          startPl();
        } else {
          new MutationObserver((m, o) => {
            if (lbox.classList.contains('loaded')) { o.disconnect(); startPl(); }
          }).observe(lbox, { attributes: true, attributeFilter: ['class'] });
        }
        setTimeout(startPl, 3000); // 兜底：万一遮罩卡住也不会永远糊着


        // 关键补丁：pjax 监听必须在这里绑定，否则切主题前不会生效
        // 整页模糊遮罩：盖住"文字清晰压在糊背景上"的中间态
        const veil = document.createElement('div');
        veil.id = 'pjax-veil';
        document.body.appendChild(veil);

                // ===== 滚动位置记忆：pjax、浏览器前进/后退、刷新都生效 =====
        const SCROLL_KEY = 'anzhiyu_scroll_mem';
        let scrollMem = {};
        try { scrollMem = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || '{}') || {}; } catch (e) { scrollMem = {}; }
        const saveScrollMem = () => { try { sessionStorage.setItem(SCROLL_KEY, JSON.stringify(scrollMem)); } catch (e) {} };

        let lastPath = location.pathname;              // 上一次真正停留的页面
        let ticking = false;

        // 持续跟踪滚动位置（比在 pjax:send 里现读可靠）
        window.addEventListener('scroll', function () {
          if (ticking) return;
          ticking = true;
          requestAnimationFrame(function () {
            ticking = false;
            // 关键：后退/前进时 location 已变，绝不能写入，否则覆盖旧值
            if (location.pathname === lastPath) {
              scrollMem[lastPath] = window.scrollY || document.documentElement.scrollTop || 0;
              saveScrollMem();
            }
          });
        }, { passive: true });

        window.addEventListener('beforeunload', function () {
          if (location.pathname === lastPath) {
            scrollMem[lastPath] = window.scrollY || document.documentElement.scrollTop || 0;
            saveScrollMem();
          }
        });

        // 恢复：懒加载/图片会把页面撑高，所以重试到真正到位为止
        let restoreTimer = null;
        let userMoved = false;
        function markUserMoved() { userMoved = true; }
        function clearRestoreWatchers() {
          window.removeEventListener('wheel', markUserMoved);
          window.removeEventListener('touchmove', markUserMoved);
          window.removeEventListener('keydown', markUserMoved);
        }
        function restoreScroll() {
          if (location.hash) return;
          const targetY = scrollMem[location.pathname] || 0;
          if (!targetY) return;
          if (restoreTimer) { clearInterval(restoreTimer); restoreTimer = null; }
          clearRestoreWatchers();
          userMoved = false;
          window.addEventListener('wheel', markUserMoved, { passive: true });
          window.addEventListener('touchmove', markUserMoved, { passive: true });
          window.addEventListener('keydown', markUserMoved);
          const startedAt = Date.now();
          window.scrollTo(0, targetY);
          restoreTimer = setInterval(function () {
            if (userMoved || Date.now() - startedAt > 1500 ||
                Math.abs((window.scrollY || 0) - targetY) < 2) {
              clearInterval(restoreTimer); restoreTimer = null; clearRestoreWatchers();
              return;
            }
            window.scrollTo(0, targetY);
          }, 60);
        }

        document.addEventListener("pjax:send", function () {
          // 只有“同一页面内的点击跳转”才记录；后退/前进不记录
          if (location.pathname === lastPath) {
            scrollMem[lastPath] = window.scrollY || document.documentElement.scrollTop || 0;
            saveScrollMem();
          }
          document.documentElement.classList.add("pjax-out");
        });
        document.addEventListener("pjax:error", function () {
          document.documentElement.classList.remove("pjax-out");
        });
        document.addEventListener("pjax:timeout", function () {
          document.documentElement.classList.remove("pjax-out");
        });

        document.addEventListener("pjax:complete", function () {
          const theme = getCurrentTheme();
          document.documentElement.classList.remove("pl-static");
          onPJAXComplete(ldconfig[theme] || ldconfig.light);

          const root = document.documentElement;
          root.classList.remove("pl-enter");
          void root.offsetWidth;
          root.classList.add("pl-enter");
          setTimeout(() => root.classList.remove("pl-enter"), 1400);

          setTimeout(function () { root.classList.remove("pjax-out"); }, 400);

          lastPath = location.pathname;   // 新页面正式开始
          restoreScroll();
        });

        // 硬刷新 / 从别的站进来时（含浏览器整页后退），也恢复一次
        let navType = '';
        try { navType = (performance.getEntriesByType('navigation')[0] || {}).type || ''; } catch (e) {}
        if (navType === 'reload' || navType === 'back_forward') {
          restoreScroll();
          window.addEventListener('load', restoreScroll);
        }
        

          // 内容进场：先摘掉 class 并强制重排，才能每次都重播动画
          const root = document.documentElement;
          root.classList.remove("pl-enter");
          void root.offsetWidth;
          root.classList.add("pl-enter");
          setTimeout(() => root.classList.remove("pl-enter"), 1400);

          // 遮罩必须停留够久才看得见（pjax 本地可能只隔 20ms 就 complete）
          setTimeout(function () {
            root.classList.remove("pjax-out");
          }, 400);

          // 回到该页上次离开时的位置（锚点链接除外）
          if (!location.hash) {
            const targetY = pageScroll[location.pathname] || 0;
            const restoreScroll = function () {
              window.scrollTo(0, targetY);
            };
            restoreScroll();
            requestAnimationFrame(restoreScroll);
            setTimeout(restoreScroll, 120);
            setTimeout(restoreScroll, 450);
          }
        });


  
    const observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        if (mutation.attributeName === "data-theme" && location.pathname === '/') {
          onThemeChange();
        }
      });
    });
    
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"]  
    });
  
    function initProgressiveLoad(config) {
      const container = document.querySelector('.pl-container');
      if (container) {
        container.remove();
      }
      const target = document.getElementById('page-header');
      if (target && target.classList.contains('full_page')) {
        executeLoad(config, target);
      }
    }
  
    function onPJAXComplete(config) {
      const target = document.getElementById('page-header');
      if (target && target.classList.contains('full_page')) {
        initProgressiveLoad(config);
      }
    }
  
  })();
  