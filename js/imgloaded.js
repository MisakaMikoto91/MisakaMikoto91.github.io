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

        // 记录每个页面离开时的滚动位置，返回该页时原样恢复
        const pageScroll = {};

        document.addEventListener("pjax:send", function () {
          pageScroll[location.pathname] = window.scrollY || document.documentElement.scrollTop;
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
          // 回首页要播背景模糊动画：先摘掉静态标记，再重建 pl-container
          document.documentElement.classList.remove("pl-static");
          onPJAXComplete(ldconfig[theme] || ldconfig.light);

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
  