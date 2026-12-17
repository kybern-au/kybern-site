(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Mobile menu
  var btn = $(".menu-btn"), nav = $(".nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Enquiry form: opens the visitor's email app with the message ready to send
  var form = document.getElementById("enquiry");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (id) { return (document.getElementById(id) || {}).value || ""; };
      var subject = "Enquiry: " + v("topic");
      var body = "Name: " + v("name") + "\nOrganisation: " + v("org") + "\nEmail: " + v("email") + "\n\n" + v("msg");
      window.location.href = "mailto:contact@kybern.com.au?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }

  // Scroll progress bar and header state
  var bar = document.createElement("div"); bar.className = "progress"; document.body.appendChild(bar);
  var header = $(".site-header"), heroes = $$(".hero, .cta"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0, max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
      if (header) header.classList.toggle("scrolled", y > 24);
      if (!reduce) heroes.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom > -100 && r.top < innerHeight + 100) el.style.setProperty("--py", (-r.top * 0.12).toFixed(1) + "px");
      });
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll();

  // Headline words rise in
  $$(".hero h1").forEach(function (h) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "w";
            var inner = document.createElement("span"); inner.style.setProperty("--i", i++); inner.textContent = t;
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(h);
  });

  // Section headings: words rise when scrolled into view
  var h2s = $$("h2");
  h2s.forEach(function (h) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "w";
            var inner = document.createElement("span"); inner.style.setProperty("--i", i++); inner.textContent = t;
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) walk(c);
      });
    })(h);
  });
  if ("IntersectionObserver" in window && !reduce) {
    var io3 = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io3.unobserve(e.target); } });
    }, { threshold: 0.3 });
    h2s.forEach(function (h) { io3.observe(h); });
  } else { h2s.forEach(function (h) { h.classList.add("in"); }); }

  // Reveal on scroll, staggered within each parent
  var targets = $$(".lcol .body > *, .lcol .lab, .proof .rows li, .prow, .sectors li, .pair, .step, .rung, .risk > div, .cols3 > div, .checks li, .tbl tbody tr, .cta .wrap > *, .panel, .marq, .two > *, .contact-list li, .form > *");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el) {
      el.classList.add("rv");
      var sibs = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty("--d", Math.min(sibs, 6));
      io.observe(el);
    });
  } else { targets.forEach(function (el) { el.classList.add("in"); }); }

  // Count up the track record numbers
  var nums = $$(".num");
  function countUp(el) {
    var src = el.getAttribute("data-t"); if (!src) return;
    var re = /(\d+(?:\.\d+)?)/g, vals = src.match(re).map(Number), start = null, dur = 1500;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1), e = 1 - Math.pow(1 - p, 3), k = 0;
      el.textContent = src.replace(re, function () { var v = vals[k++] * e; return Math.round(v); });
      if (p < 1) requestAnimationFrame(frame); else el.textContent = src;
    }
    requestAnimationFrame(frame);
  }
  nums.forEach(function (el) { el.setAttribute("data-t", el.textContent); });
  if ("IntersectionObserver" in window && !reduce) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); io2.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { el.textContent = el.getAttribute("data-t").replace(/\d+(?:\.\d+)?/g, "0"); io2.observe(el); });
  }

  // Hero path: cycles by itself, click or hover to take control
  var path = $(".path");
  if (path) {
    var items = $$("li", path), fill = $(".prog i", path), cnt = $(".cnt", path), cur = 0, timer = null;
    function show(i) {
      cur = (i + items.length) % items.length;
      items.forEach(function (li, k) { li.classList.toggle("on", k === cur); });
      cnt.textContent = "0" + (cur + 1) + " / 0" + items.length;
      fill.classList.remove("run"); void fill.offsetWidth; if (!reduce) fill.classList.add("run");
    }
    function play() { clearInterval(timer); if (!reduce) timer = setInterval(function () { show(cur + 1); }, 4500); }
    items.forEach(function (li, k) { li.addEventListener("click", function () { show(k); play(); }); });
    path.addEventListener("mouseenter", function () { path.classList.add("paused"); clearInterval(timer); });
    path.addEventListener("mouseleave", function () { path.classList.remove("paused"); show(cur); play(); });
    show(0); play();
  }

  // Hero network: drifting points joined by copper lines, with pulses travelling forward
  $$(".hero .fx").forEach(function (cv) {
    var ctx = cv.getContext("2d"), hero = cv.parentNode, w = 0, h = 0, dpr = 1, nodes = [], pulses = [];
    var mouse = { x: -999, y: -999 }, running = false, last = 0, spawn = 0, LINK = 140;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(28, Math.min(95, Math.round(w * h / 13000)));
      nodes = [];
      for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: 0.08 + Math.random() * 0.22, vy: (Math.random() - 0.5) * 0.12, r: 1 + Math.random() * 1.6 });
      draw(0);
    }
    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      var i, j, a, b, d, dx, dy;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (dt) {
          a.x += a.vx * dt * 0.06; a.y += a.vy * dt * 0.06;
          dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < 180 && d > 1) { a.x += dx / d * 0.35; a.y += dy / d * 0.35; }
          if (a.x > w + 10) a.x = -10; if (a.x < -10) a.x = w + 10;
          if (a.y > h + 10) a.y = -10; if (a.y < -10) a.y = h + 10;
        }
      }
      ctx.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y; d = dx * dx + dy * dy;
          if (d < LINK * LINK) {
            ctx.strokeStyle = "rgba(216,167,120," + (0.36 * (1 - Math.sqrt(d) / LINK)).toFixed(3) + ")";
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < 190) {
          ctx.strokeStyle = "rgba(243,214,180," + (0.5 * (1 - d / 190)).toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = "rgba(243,214,180,.75)";
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832); ctx.fill();
      }
      // pulses travel along links, left to right
      if (dt) {
        spawn -= dt;
        if (spawn <= 0 && pulses.length < 14) {
          spawn = 260;
          var s = nodes[(Math.random() * nodes.length) | 0], best = null, bd = 1e9;
          for (j = 0; j < nodes.length; j++) {
            b = nodes[j]; dx = b.x - s.x; dy = b.y - s.y; d = Math.sqrt(dx * dx + dy * dy);
            if (b !== s && dx > 10 && d < LINK && d < bd) { best = b; bd = d; }
          }
          if (best) pulses.push({ a: s, b: best, t: 0 });
        }
        for (i = pulses.length - 1; i >= 0; i--) {
          var p = pulses[i]; p.t += dt / 1100;
          if (p.t >= 1) { pulses.splice(i, 1); continue; }
          var x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
          ctx.fillStyle = "rgba(216,167,120,.95)";
          ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.2832); ctx.fill();
        }
      }
    }
    function loop(ts) {
      if (!running) return;
      var dt = Math.min(ts - last, 48); last = ts; draw(dt); requestAnimationFrame(loop);
    }
    function start() { if (running || reduce) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
    function stop() { running = false; }
    hero.addEventListener("mousemove", function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener("mouseleave", function () { mouse.x = mouse.y = -999; });
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }).observe(hero);
    size(); start();
  });
})();
