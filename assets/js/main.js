/* ==========================================================================
   leduo · Personal site — interactions
   无框架依赖，全部为渐进增强：JS 失效时页面内容依然完整可读。
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var body = document.body;
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 标记 JS 可用（用于启用入场动画） ------------------------------- */
  root.classList.add('js-ready');

  /* ---------- 主题切换 ---------- */
  var THEME_KEY = 'theme';
  var themeBtn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeBtn) {
      themeBtn.setAttribute('aria-label',
        theme === 'dark' ? '切换到浅色主题' : '切换到深色主题');
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  // 用户未手动选择时，跟随系统主题变化
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  var onSchemeChange = function (e) {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (err) {}
    if (!saved) applyTheme(e.matches ? 'dark' : 'light');
  };
  if (mq.addEventListener) mq.addEventListener('change', onSchemeChange);
  else if (mq.addListener) mq.addListener(onSchemeChange);

  /* ---------- 移动端菜单 ---------- */
  var header = document.getElementById('site-header');
  var navToggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('nav');

  function setNav(open) {
    if (!header || !navToggle) return;
    header.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!header.classList.contains('nav-open'));
    });
  }

  if (nav) {
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setNav(false);
  });

  document.addEventListener('click', function (e) {
    if (!header || !header.classList.contains('nav-open')) return;
    if (!header.contains(e.target)) setNav(false);
  });

  /* ---------- 顶栏滚动状态 ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 导航高亮（scroll-spy） ---------- */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav a[href^="#"]')
  );
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href').slice(1);
      return document.getElementById(id);
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      var match = link.getAttribute('href') === '#' + id;
      if (match) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      // 取当前可见比例最高的区块
      var visible = entries
        .filter(function (en) { return en.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
      if (visible.length) setActive(visible[0].target.id);
    }, {
      rootMargin: '-45% 0px -50% 0px',
      threshold: [0, 0.15, 0.4, 0.75]
    });
    sections.forEach(function (section) { spy.observe(section); });
  }

  /* ---------- 入场动画 ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (!REDUCED && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    reveals.forEach(function (el) {
      // 首屏元素立即显示，避免加载时闪一下
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add('is-visible');
      } else {
        io.observe(el);
      }
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 复制邮箱 ---------- */
  var copyBtn = document.getElementById('copy-email');
  var toast = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2200);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || '';
      var done = function () { showToast('邮箱已复制：' + email); };
      var fail = function () { showToast('复制失败，请手动选中：' + email); };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done).catch(fail);
      } else {
        // 兼容 file:// 或旧浏览器的降级方案
        var ta = document.createElement('textarea');
        ta.value = email;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        ok ? done() : fail();
      }
    });
  }

  /* ---------- 页脚年份 ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- GitHub 实时统计 ---------- */
  // body[data-github-user] 为占位值时跳过请求，页面保留 “—”
  var user = (body.getAttribute('data-github-user') || '').trim();
  var PLACEHOLDERS = ['', 'your-username', 'username', 'your_name'];

  if (user && PLACEHOLDERS.indexOf(user.toLowerCase()) === -1 && 'fetch' in window) {
    var loginEl = document.getElementById('gh-login');
    var reposEl = document.getElementById('gh-repos');
    var followersEl = document.getElementById('gh-followers');
    if (loginEl) loginEl.textContent = user;

    var controller = 'AbortController' in window ? new AbortController() : null;
    var timer = controller ? window.setTimeout(function () { controller.abort(); }, 6000) : null;

    fetch('https://api.github.com/users/' + encodeURIComponent(user), {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (reposEl) reposEl.textContent = data.public_repos;
        if (followersEl) followersEl.textContent = data.followers;
      })
      .catch(function () { /* 静默失败：保留占位符 */ })
      .finally(function () { if (timer) window.clearTimeout(timer); });
  }
})();
