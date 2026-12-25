(() => {
  // src/viewer3d.ts
  var KEY = Symbol.for("toonish.viewer3d");
  function registerViewer3d(load) {
    globalThis[KEY] = load;
  }
  var viewer3dLoader = () => globalThis[KEY];

  // src/icon-themes.ts
  var ICON_THEMES = ["line", "comic"];
  var ICON_THEME_ATTR = "data-icon-theme";

  // src/behaviour.ts
  var started = new WeakSet;
  var ICON_THEME_KEY = "toon-icon-theme";
  function clean(node) {
    if (node instanceof Element) {
      for (const el of [node, ...node.querySelectorAll("*")]) {
        for (const a of [...el.attributes]) {
          if (/^on/i.test(a.name) || /^(href|src|action|formaction|xlink:href)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))
            el.removeAttribute(a.name);
        }
      }
    }
    return node;
  }
  var DECK_QUERY = "(min-width: 768px)";
  function initDeck(deck) {
    const pile = deck.querySelector(".toon-deck-pile");
    const cards = pile ? [...pile.children].filter((c) => c instanceof HTMLElement && c.classList.contains("toon-deck-card")) : [];
    const count = deck.querySelector(".toon-deck-count");
    if (!pile || cards.length < 2)
      return;
    const n = cards.length;
    const always = deck.dataset.toonDeck === "always";
    const mq = window.matchMedia(DECK_QUERY);
    const flies = new Map;
    let i = 0;
    const on = () => deck.hasAttribute("data-toon-deck-on");
    const render = () => {
      cards.forEach((c, k) => {
        const pos = (k - i + n) % n;
        c.dataset.pos = String(Math.min(pos, 3));
        c.inert = pos !== 0;
      });
      if (count)
        count.textContent = `${i + 1} / ${n}`;
    };
    const apply = () => {
      if (always || !mq.matches) {
        deck.setAttribute("data-toon-deck-on", "");
        render();
      } else {
        end(false);
        deck.removeAttribute("data-toon-deck-on");
        cards.forEach((c) => {
          delete c.dataset.pos;
          delete c.dataset.dragging;
          delete c.dataset.fly;
          c.inert = false;
        });
      }
    };
    const fly = (card, kind, dir) => {
      window.clearTimeout(flies.get(card));
      delete card.dataset.fly;
      card.offsetWidth;
      card.style.setProperty("--dir", String(dir));
      card.dataset.fly = kind;
      flies.set(card, window.setTimeout(() => {
        delete card.dataset.fly;
        card.style.removeProperty("--dx");
        card.style.removeProperty("--rot");
      }, 320));
    };
    const go = (d, dir) => {
      if (!on())
        return;
      const top = cards[i];
      i = (i + d + n) % n;
      render();
      fly(d === 1 ? top : cards[i], d === 1 ? "out" : "in", dir);
    };
    deck.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || !deck.contains(b))
        return;
      if (b.hasAttribute("data-toon-deck-next"))
        go(1, -1);
      else if (b.hasAttribute("data-toon-deck-prev"))
        go(-1, 1);
    });
    deck.addEventListener("keydown", (e) => {
      const t = e.target;
      if (!on() || !t.closest(".toon-deck-controls") || e.altKey || e.ctrlKey || e.metaKey)
        return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1, -1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1, 1);
      }
    });
    let drag = null;
    let suppress = false;
    let suppressTimer = 0;
    const end = (flip) => {
      const d = drag;
      drag = null;
      if (!d)
        return;
      if (d.horizontal) {
        try {
          pile.releasePointerCapture(d.id);
        } catch {}
        delete d.card.dataset.dragging;
        if (flip) {
          suppress = true;
          window.clearTimeout(suppressTimer);
          suppressTimer = window.setTimeout(() => {
            suppress = false;
          }, 400);
          if (d.dx < 0) {
            d.card.style.setProperty("--dx", `${d.dx}px`);
            d.card.style.setProperty("--rot", `${d.dx / 20}deg`);
            go(1, -1);
          } else {
            d.card.style.removeProperty("--dx");
            d.card.style.removeProperty("--rot");
            go(-1, 1);
          }
          return;
        }
      }
      d.card.style.removeProperty("--dx");
      d.card.style.removeProperty("--rot");
    };
    pile.addEventListener("pointerdown", (e) => {
      if (!on() || !e.isPrimary || e.pointerType === "mouse" && e.button !== 0)
        return;
      suppress = false;
      if (drag)
        end(false);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, card: cards[i], horizontal: false, dx: 0 };
    });
    pile.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id)
        return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.horizontal) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10)
          return;
        if (Math.abs(dx) <= Math.abs(dy) * 1.5) {
          drag = null;
          return;
        }
        drag.horizontal = true;
        pile.setPointerCapture(e.pointerId);
        drag.card.dataset.dragging = "";
      }
      drag.dx = dx;
      drag.card.style.setProperty("--dx", `${dx}px`);
      drag.card.style.setProperty("--rot", `${dx / 20}deg`);
    });
    pile.addEventListener("pointerup", (e) => {
      if (!drag || e.pointerId !== drag.id)
        return;
      const dt = Math.max(1, e.timeStamp - drag.t);
      const speed = Math.abs(drag.dx) / dt;
      end(drag.horizontal && (Math.abs(drag.dx) >= 48 || Math.abs(drag.dx) >= 20 && speed > 0.5));
    });
    pile.addEventListener("pointercancel", () => end(false));
    pile.addEventListener("lostpointercapture", (e) => {
      if (e.target === pile)
        end(false);
    });
    pile.addEventListener("click", (e) => {
      if (!suppress)
        return;
      suppress = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);
    pile.addEventListener("dragstart", (e) => e.preventDefault());
    if (mq.addEventListener)
      mq.addEventListener("change", apply);
    else
      mq.addListener(apply);
    apply();
  }
  function initViewer3d(fig) {
    const q = (sel) => fig.querySelector(sel);
    const still = q(".toon-viewer3d-still");
    const canvas = q(".toon-viewer3d-canvas");
    const go = q("[data-toon-viewer3d-go]");
    const pause = q("[data-toon-viewer3d-pause]");
    const reset = q("[data-toon-viewer3d-reset]");
    const status = q(".toon-viewer3d-status");
    if (!still || !canvas || !go || !pause || !reset || !status)
      return;
    const say = (t) => {
      status.textContent = t;
    };
    let gl = false;
    try {
      const probe = document.createElement("canvas");
      gl = !!(probe.getContext("webgl2") || probe.getContext("webgl"));
    } catch {}
    if (!gl) {
      say("3D is not available on this device. The still and the text version show the same model.");
      return;
    }
    go.hidden = false;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduced = () => motion.matches && document.documentElement.dataset.motion !== "on" || document.documentElement.dataset.motion === "off";
    let handle;
    let loading = false;
    let userStarted = false;
    let onScreen = false;
    let paused = false;
    const sync = () => {
      if (!handle)
        return;
      if (onScreen && !paused && document.visibilityState === "visible")
        handle.start();
      else
        handle.stop();
    };
    const fail = (why) => {
      handle?.dispose();
      handle = undefined;
      canvas.hidden = true;
      still.hidden = false;
      pause.hidden = true;
      reset.hidden = true;
      go.hidden = false;
      loading = false;
      paused = false;
      pause.setAttribute("aria-pressed", "false");
      go.disabled = false;
      go.removeAttribute("aria-disabled");
      say(why);
      if (userStarted)
        go.focus({ preventScroll: true });
    };
    const begin = async () => {
      if (handle || loading)
        return;
      const load = viewer3dLoader();
      if (!load) {
        say("3D is not set up on this page. The still and the text version show the same model.");
        return;
      }
      loading = true;
      go.setAttribute("aria-disabled", "true");
      say("Loading the 3D model.");
      try {
        const engine = await load();
        const css = getComputedStyle(fig);
        const c = (n, d) => css.getPropertyValue(`--toon-color-${n}`).trim() || css.getPropertyValue(`--color-toon-${n}`).trim() || d;
        canvas.hidden = false;
        const h = await engine.mount({
          canvas,
          model: fig.dataset.model ?? "",
          fps: Number(fig.dataset.fps) || 30,
          reducedMotion: reduced(),
          colours: {
            floor: css.getPropertyValue("--toon-scene-floor").trim() || "#12404c",
            grid: css.getPropertyValue("--toon-scene-grid").trim() || "#1f5866",
            blue: c("blue", "#6fa6dc"),
            red: c("red", "#e0834a"),
            yellow: c("yellow", "#dca994"),
            violet: c("violet", "#a99ad0"),
            green: c("green", "#86c49b")
          }
        });
        handle = h;
        still.hidden = true;
        go.hidden = true;
        go.removeAttribute("aria-disabled");
        pause.hidden = false;
        reset.hidden = false;
        loading = false;
        if (userStarted)
          pause.focus({ preventScroll: true });
        say("The 3D view is ready. Drag to turn it. The text version below says the same.");
        sync();
      } catch (e) {
        fail(`The 3D view could not load${e instanceof Error && e.message ? ` (${e.message})` : ""}. The still and the text version show the same model.`);
      }
    };
    go.addEventListener("click", () => {
      if (go.getAttribute("aria-disabled") === "true")
        return;
      userStarted = true;
      begin().finally(() => {
        userStarted = false;
      });
    });
    pause.addEventListener("click", () => {
      paused = !paused;
      pause.setAttribute("aria-pressed", String(paused));
      say(paused ? "Paused." : "Playing.");
      sync();
    });
    reset.addEventListener("click", () => handle?.reset());
    const onMotion = () => handle?.setReducedMotion?.(reduced());
    if (motion.addEventListener)
      motion.addEventListener("change", onMotion);
    else
      motion.addListener(onMotion);
    document.addEventListener("visibilitychange", sync);
    if ("IntersectionObserver" in window) {
      const auto = fig.dataset.toonViewer3d === "visible";
      new IntersectionObserver((entries) => {
        for (const en of entries) {
          onScreen = en.isIntersecting;
          if (onScreen && auto && !reduced() && !navigator.connection?.saveData && !handle && !loading)
            begin();
        }
        sync();
      }, { threshold: 0.1 }).observe(fig);
    } else {
      onScreen = true;
    }
  }
  function initTabs(nav) {
    const tabs = [...nav.querySelectorAll('[role="tab"]')];
    if (!tabs.length)
      return;
    const panelOf = (t) => document.getElementById(t.getAttribute("aria-controls") ?? "");
    const byHash = (hash) => {
      let id;
      try {
        id = decodeURIComponent(hash.replace(/^#/, ""));
      } catch {
        return;
      }
      return tabs.find((t) => t.getAttribute("aria-controls") === id);
    };
    const select = (tab, bounce) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const p = panelOf(t);
        if (p)
          p.hidden = !on;
      });
      if (bounce) {
        tab.classList.remove("toon-boing");
        tab.offsetWidth;
        tab.classList.add("toon-boing");
      }
    };
    const record = (tab, push) => {
      const hash = "#" + (tab.getAttribute("aria-controls") ?? "");
      if (location.hash === hash)
        return;
      if (push)
        history.pushState(null, "", hash);
      else
        history.replaceState(null, "", hash);
    };
    const named = byHash(location.hash);
    const namedPanel = named ? panelOf(named) : null;
    if (namedPanel) {
      let touched = false;
      const touch = () => {
        touched = true;
      };
      const off = () => {
        window.removeEventListener("keydown", touch, true);
        window.removeEventListener("pointerdown", touch, true);
        namedPanel.removeEventListener("focus", drop);
      };
      const drop = () => {
        off();
        if (!touched)
          namedPanel.blur();
      };
      window.addEventListener("keydown", touch, true);
      window.addEventListener("pointerdown", touch, true);
      if (document.activeElement === namedPanel)
        namedPanel.blur();
      else
        namedPanel.addEventListener("focus", drop);
      const done = () => setTimeout(off, 500);
      if (document.readyState === "complete")
        done();
      else
        window.addEventListener("load", done, { once: true });
    }
    const home = tabs.find((t) => t.getAttribute("aria-selected") === "true") ?? tabs[0];
    const first = byHash(location.hash);
    select(first ?? home, false);
    if (first) {
      const top = () => window.scrollTo({ top: 0, behavior: "instant" });
      top();
      window.addEventListener("load", top, { once: true });
    }
    nav.addEventListener("click", (e) => {
      const m = e;
      const tab = e.target.closest('[role="tab"]');
      if (!tab || !nav.contains(tab) || m.button !== 0 || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey)
        return;
      e.preventDefault();
      select(tab, true);
      record(tab, true);
      window.scrollTo(0, 0);
    });
    nav.addEventListener("keydown", (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (!tab || e.altKey || e.ctrlKey || e.metaKey)
        return;
      if (e.key === " ") {
        e.preventDefault();
        tab.click();
        return;
      }
      const i = tabs.indexOf(tab);
      const to = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (to < 0)
        return;
      e.preventDefault();
      const next = tabs[to];
      select(next, true);
      record(next, false);
      next.focus();
    });
    window.addEventListener("hashchange", () => {
      const tab = byHash(location.hash) ?? (location.hash === "" ? home : undefined);
      if (!tab)
        return;
      select(tab, false);
      window.scrollTo(0, 0);
    });
  }
  function initToonish(root = document) {
    if (started.has(root))
      return;
    started.add(root);
    const html = root.documentElement;
    if (!html.hasAttribute(ICON_THEME_ATTR)) {
      try {
        const saved = localStorage.getItem(ICON_THEME_KEY);
        if (saved && ICON_THEMES.includes(saved))
          html.setAttribute(ICON_THEME_ATTR, saved);
      } catch {}
    }
    if ("IntersectionObserver" in window) {
      html.classList.add("toon-js");
      const io = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("toon-in");
          io.unobserve(en.target);
        }
      }), { rootMargin: "0px 0px -8% 0px" });
      root.querySelectorAll("main h2, main .toon-callout, main .toon-frame, main .toon-bubble, .toon-footer").forEach((n) => {
        if (n.getBoundingClientRect().top < innerHeight)
          return;
        n.classList.add("toon-reveal");
        io.observe(n);
      });
    }
    root.querySelectorAll("[data-toon-deck]").forEach(initDeck);
    root.querySelectorAll("[data-toon-tabs]").forEach(initTabs);
    root.querySelectorAll("[data-toon-viewer3d]").forEach(initViewer3d);
    root.addEventListener("click", (e) => {
      const btn = e.target.closest("button.toon-disclosure-btn[aria-controls]");
      if (!btn)
        return;
      const panel = root.getElementById(btn.getAttribute("aria-controls") ?? "");
      if (!panel)
        return;
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
    });
    root.addEventListener("click", (e) => {
      if (e.target instanceof Element && e.target.closest('[data-toon-switch-to][aria-disabled="true"], .toon-toggle[aria-disabled="true"]')) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
    root.querySelectorAll("[data-toon-toggle]").forEach((group) => {
      group.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b || !group.contains(b))
          return;
        group.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        b.classList.remove("toon-boing");
        b.offsetWidth;
        b.classList.add("toon-boing");
      });
    });
    root.addEventListener("keydown", (e) => {
      if (e.key !== "Escape")
        return;
      const d = e.target?.closest?.("details.toon-settings[open]");
      if (!d)
        return;
      d.open = false;
      d.querySelector("summary")?.focus();
    });
    root.addEventListener("click", (e) => {
      const t = e.target;
      if (!t?.closest)
        return;
      root.querySelectorAll("details.toon-settings[open]").forEach((d) => {
        if (!d.contains(t) || t.closest(".toon-settings-item"))
          d.open = false;
      });
    });
    const lock = (on) => html.classList.toggle("toon-modal-open", on);
    const open = (d) => {
      d.showModal();
      lock(true);
    };
    root.addEventListener("close", (e) => {
      const t = e.target;
      if (t.classList && t.classList.contains("toon-modal"))
        lock(root.querySelector("dialog.toon-modal[open]") !== null);
    }, true);
    root.addEventListener("click", (e) => {
      const t = e.target;
      if (t.classList && t.classList.contains("toon-modal"))
        t.close();
    });
    if (typeof HTMLDialogElement !== "function")
      return;
    const el = (tag, cls, text) => {
      const n = root.createElement(tag);
      if (cls)
        n.className = cls;
      if (text)
        n.textContent = text;
      return n;
    };
    const cache = new Map;
    let shared;
    const sharedDialog = () => {
      if (shared)
        return shared;
      const d = el("dialog", "toon-modal");
      d.setAttribute("aria-modal", "true");
      d.setAttribute("aria-labelledby", "toon-modal-title");
      const box = el("div", "toon-modal-box");
      const head = el("div", "toon-modal-head");
      const title = el("h2", "toon-heading m-0 text-display2");
      title.id = "toon-modal-title";
      const x = el("button", "toon-btn toon-btn-red toon-modal-x", "Close");
      x.type = "button";
      x.dataset.toonModalClose = "";
      head.append(title, x);
      const scroller = el("div", "toon-modal-body");
      scroller.tabIndex = 0;
      scroller.setAttribute("role", "region");
      scroller.setAttribute("aria-labelledby", "toon-modal-title");
      box.append(head, scroller);
      d.append(box);
      root.body.append(d);
      return shared = d;
    };
    const showPage = async (link) => {
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin)
        throw new Error("cross-origin");
      const key = url.pathname + url.search;
      if (!cache.has(key)) {
        const res = await fetch(key, { headers: { Accept: "text/html" } });
        if (!res.ok)
          throw new Error(String(res.status));
        const doc = new DOMParser().parseFromString(await res.text(), "text/html");
        const article = doc.querySelector("article");
        const h1 = article?.querySelector("h1");
        if (!article || !h1)
          throw new Error("no article");
        const words = h1.cloneNode(true);
        words.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
        cache.set(key, { title: (words.textContent ?? "").trim(), nodes: [...article.children].filter((n) => n !== h1) });
      }
      const page = cache.get(key);
      const d = sharedDialog();
      d.querySelector("#toon-modal-title").textContent = page.title;
      const body = d.querySelector(".toon-modal-body");
      body.replaceChildren(...page.nodes.map((n) => clean(root.importNode(n, true))));
      const more = el("p", "mb-0 mt-s6 text-footnote");
      const a = el("a", "toon-link", "Open as a full page");
      a.href = key;
      more.append(a);
      body.append(more);
      body.scrollTop = 0;
      open(d);
    };
    root.addEventListener("click", (e) => {
      const t = e.target;
      const closer = t.closest("[data-toon-modal-close]");
      if (closer) {
        closer.closest("dialog")?.close();
        return;
      }
      const opener = t.closest("[data-toon-modal-open]");
      if (opener) {
        const d = root.getElementById(opener.dataset.toonModalOpen ?? "");
        if (d)
          open(d);
        return;
      }
      const link = t.closest("a[data-toon-modal]");
      const m = e;
      if (!link || e.defaultPrevented || m.button !== 0 || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey)
        return;
      e.preventDefault();
      showPage(link).catch(() => {
        location.href = link.href;
      });
    });
  }

  // src/auto.ts
  globalThis.toonish = { registerViewer3d };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => initToonish());
  else
    initToonish();
})();
