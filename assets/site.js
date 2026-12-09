// Moonvine Forge: the cards of Part I, the act maps, the rule example of Part II, the section bar.
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ------------------------------------------------------------------ helpers

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  // the game picks a paper, a form and a stamp per card by a hash of its id (FNV-1a), so each card always
  // looks the same; this does the same, so a card keeps its sheet between visits
  function hash(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i += 1) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
  }

  // ------------------------------------------------------------------ the tooltip for terms

  var tip = el("div", "tip");
  tip.setAttribute("role", "tooltip");
  tip.id = "term-tip";
  document.body.appendChild(tip);
  var tipFor = null;

  function showTip(term) {
    var name = term.getAttribute("data-term");
    var rules = term.getAttribute("data-rules");
    tip.innerHTML = "";
    tip.appendChild(el("b", null, name));
    tip.appendChild(document.createTextNode(" — " + rules));
    tip.classList.add("is-shown");
    term.setAttribute("aria-describedby", "term-tip");
    tipFor = term;
    var box = term.getBoundingClientRect();
    var w = tip.offsetWidth;
    var h = tip.offsetHeight;
    var x = Math.min(Math.max(8, box.left + box.width / 2 - w / 2), window.innerWidth - w - 8);
    var y = box.top - h - 10;
    if (y < 8) y = box.bottom + 10;
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }

  function hideTip() {
    if (tipFor) tipFor.removeAttribute("aria-describedby");
    tipFor = null;
    tip.classList.remove("is-shown");
  }

  document.addEventListener("mouseover", function (e) {
    var term = e.target.closest && e.target.closest(".term");
    if (term) showTip(term);
    else if (tipFor) hideTip();
  });
  document.addEventListener("focusin", function (e) {
    if (e.target.classList && e.target.classList.contains("term")) showTip(e.target);
  });
  document.addEventListener("focusout", hideTip);
  document.addEventListener("click", function (e) {
    var term = e.target.closest && e.target.closest(".term");
    if (term) showTip(term);
  });
  window.addEventListener("scroll", hideTip, { passive: true });

  // ------------------------------------------------------------------ the cards

  var INK = { starter: "#2c1c12", common: "#2c1c12", uncommon: "#226040", rare: "#96241c" };
  var STAMP = { starter: "brown", common: "brown", uncommon: "green", rare: "red" };
  var PAPERS = ["02", "04", "06", "08"];

  // the words of the rules, with each term made into a marked word that explains itself
  function writeWords(target, text, terms, was) {
    var names = Object.keys(terms).sort(function (a, b) { return b.length - a.length; });
    var tokens = text.split(/(\s+)/);
    var plan = was ? diff(was.split(/\s+/).filter(isWord), tokens.filter(isWord)) : null;
    var wi = 0;
    var html = [];
    tokens.forEach(function (token) {
      if (!isWord(token)) { html.push(token); return; }
      var step = plan ? plan[wi] : null;
      wi += 1;
      if (step && step.kind === "fix") html.push(correction(step.old, token));
      else if (step && step.kind === "add") html.push('<ins class="added">' + esc(token) + "</ins>");
      else html.push(esc(token));
    });
    var joined = html.join("");
    // mark the terms in what was written (outside the tags)
    names.forEach(function (name) {
      var re = new RegExp("(^|[^A-Za-z>])(" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?![A-Za-z])", "gi");
      joined = joined.replace(re, function (all, before, word, offset, whole) {
        var open = whole.lastIndexOf("<", offset);
        var close = whole.lastIndexOf(">", offset);
        if (open > close) return all; // inside a tag
        return before + '<span class="term" tabindex="0" data-term="' + esc(name) + '" data-rules="' +
          esc(terms[name]) + '">' + word + "</span>";
      });
    });
    target.innerHTML = joined;
  }

  // one changed word: what the two have in common at the front and back stays as written, the part between is
  // struck out and the new part written after it in the correction ink ("+8)." -> "+12)." strikes only the 8)
  function correction(old, now) {
    var pre = 0;
    while (pre < old.length && pre < now.length && old[pre] === now[pre]) pre += 1;
    // a number is struck whole: never keep half of one
    while (pre > 0 && /\d/.test(old[pre - 1]) && (/\d/.test(old[pre] || "") || /\d/.test(now[pre] || ""))) pre -= 1;
    var post = 0;
    while (post < old.length - pre && post < now.length - pre &&
      old[old.length - 1 - post] === now[now.length - 1 - post]) post += 1;
    while (post > 0 && /\d/.test(old[old.length - post]) &&
      (/\d/.test(old[old.length - post - 1] || "") || /\d/.test(now[now.length - post - 1] || ""))) post -= 1;
    return esc(now.slice(0, pre)) +
      '<span class="fix"><s>' + esc(old.slice(pre, old.length - post)) + "</s><ins>" +
      esc(now.slice(pre, now.length - post)) + "</ins></span>" +
      esc(now.slice(now.length - post));
  }

  function isWord(t) { return t.length > 0 && !/^\s+$/.test(t); }
  function esc(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // word diff (longest common subsequence): kept words stay, a changed number is struck and rewritten,
  // a new word is written in the correction ink
  function diff(a, b) {
    var n = a.length, m = b.length, i, j;
    var L = [];
    for (i = 0; i <= n; i += 1) { L.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i -= 1) {
      for (j = m - 1; j >= 0; j -= 1) {
        L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      }
    }
    var out = [];
    i = 0; j = 0;
    while (j < m) {
      if (i < n && a[i] === b[j]) { out.push({ kind: "same" }); i += 1; j += 1; }
      else if (i < n && L[i + 1][j] >= L[i][j + 1] && !(/\d/.test(a[i]) && /\d/.test(b[j]))) { i += 1; }
      else if (i < n && /\d/.test(a[i]) && /\d/.test(b[j])) { out.push({ kind: "fix", old: a[i] }); i += 1; j += 1; }
      else { out.push({ kind: "add" }); j += 1; }
    }
    return out;
  }

  function fitText(box, start, min) {
    var size = start;
    box.style.setProperty("--pad", "0px");
    box.style.fontSize = size + "cqw";
    while (box.scrollHeight > box.clientHeight + 1 && size > min) {
      size -= 0.3;
      box.style.fontSize = size + "cqw";
    }
    // a short text sits a little above the middle of the ruled box, as the clerk writes it (CardWriting.cs)
    var line = parseFloat(getComputedStyle(box).lineHeight) || 1;
    var spare = box.clientHeight - box.scrollHeight;
    if (spare > line * 0.5) {
      box.style.setProperty("--pad", Math.round(spare * 0.35) + "px");
    }
  }

  // the name is fitted by its INK, not by its advance: the clerk's hand ends a word with a long tail
  // (Insubordination) that reaches past the letters' advance width
  var measure = document.createElement("canvas").getContext("2d");
  function ink(text, px) {
    measure.font = px + 'px "Clerk of Boston"';
    var m = measure.measureText(text);
    var left = m.actualBoundingBoxLeft || 0;
    var right = m.actualBoundingBoxRight || m.width;
    return { width: left + right, centre: (right - left) / 2, advance: m.width };
  }

  function fitName(name, cardWidth) {
    var span = name.firstChild;
    var room = name.clientWidth * 0.94;
    var size = 9.7;
    var px = size * cardWidth / 100;
    var m = ink(span.textContent, px);
    while (m.width > room && size > 5.2) {
      size -= 0.2;
      px = size * cardWidth / 100;
      m = ink(span.textContent, px);
    }
    name.style.fontSize = size + "cqw";
    var squeeze = m.width > room ? room / m.width : 1;
    // the span is centred by its advance; move it so its ink is centred instead
    var shift = (m.advance / 2 - m.centre) * squeeze;
    span.style.transform = "translateX(" + shift.toFixed(1) + "px)" + (squeeze < 1 ? " scaleX(" + squeeze.toFixed(3) + ")" : "");
  }

  function makeCard(data) {
    var h = hash(data.id);
    var button = el("div", "pcard");
    var hit = el("button", "pcard-hit");
    hit.type = "button";
    hit.setAttribute("aria-pressed", "false");
    button.appendChild(hit);
    button.style.setProperty("--paper", 'url("assets/img/card/paper-' + PAPERS[h % PAPERS.length] + '.webp")');
    button.style.setProperty("--form", 'url("assets/img/card/form-' + (1 + (h >>> 3) % 3) + '.webp")');
    button.style.setProperty("--stamp", 'url("assets/img/card/stamp-' + STAMP[data.rarity] + "-" + (1 + (h >>> 6) % 3) + '.webp")');
    button.style.setProperty("--title-ink", INK[data.rarity] || INK.common);
    button.style.setProperty("--tilt", (((h >>> 9) % 9) - 4) / 10 + "deg");
    button.style.setProperty("--pending-tilt", -4 - ((h >>> 12) % 7) + "deg");

    var face = el("span", "pcard-face");
    face.appendChild(el("span", "pcard-rule"));
    var stamp = el("span", "pcard-stamp");
    face.appendChild(stamp);
    var name = el("span", "pcard-name");
    name.appendChild(el("span", null, data.name));
    face.appendChild(name);
    var art = el("span", "pcard-art");
    var pending = el("span", "pcard-pending");
    pending.innerHTML = "Illustration<br>pending";
    art.appendChild(pending);
    face.appendChild(art);
    face.appendChild(el("span", "pcard-kind", data.kind));
    var text = el("span", "pcard-text");
    face.appendChild(text);
    var seal = el("img", "pcard-seal");
    seal.src = "assets/img/card/seal.webp";
    seal.alt = "";
    face.appendChild(seal);
    button.appendChild(face);

    function render(improved) {
      button.classList.toggle("is-improved", improved);
      hit.setAttribute("aria-pressed", String(improved));
      var cost = improved ? data.plusCost : data.cost;
      stamp.innerHTML = improved && data.plusCost !== data.cost
        ? "<s>" + esc(data.cost) + "</s><ins>" + esc(data.plusCost) + "</ins>"
        : esc(cost);
      if (improved) writeWords(text, data.plusText, data.terms, data.text);
      else writeWords(text, data.text, data.terms, null);
      hit.setAttribute("aria-label", data.name + ". " + data.kind + ", costs " + cost + ". " +
        (improved ? data.plusText : data.text) + (improved ? " Improved; press to take it back." : " Press to improve it."));
      fitText(text, 8.2, 4.8);
      fitName(name, button.clientWidth);
    }
    hit.addEventListener("click", function () {
      render(!button.classList.contains("is-improved"));
      hideTip();
    });
    button.render = render;
    return button;
  }

  var hand = document.getElementById("hand");
  var cards = window.BNB_CARDS;
  if (hand && cards) {
    var nameSlot = document.querySelector("[data-hand-name]");
    var entries = document.querySelectorAll(".reg-entry");
    var improveAll = document.querySelector(".improve-all");
    var deck = document.querySelector(".deck");
    var current = null;

    var deal = function (hero, animate) {
      var list = cards[hero];
      if (!list) return;
      current = hero;
      hand.innerHTML = "";
      list.forEach(function (data, i) {
        var li = el("li");
        li.style.setProperty("--i", i);
        li.style.setProperty("--n", list.length);
        var card = makeCard(data);
        li.appendChild(card);
        hand.appendChild(li);
        card.render(improveAll.getAttribute("aria-pressed") === "true");
        if (animate && !reduced && li.animate) {
          var from = deck && deck.offsetParent ? deck.getBoundingClientRect() : null;
          var to = li.getBoundingClientRect();
          var dx = from ? from.left + from.width / 2 - (to.left + to.width / 2) : 260;
          var dy = from ? from.top - to.top : -40;
          li.firstChild.animate([
            { transform: "translate(" + dx + "px," + dy + "px) rotate(18deg) scale(0.6)", opacity: 0 },
            { transform: "none", opacity: 1 }
          ], { duration: 420, delay: i * 70, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "backwards" });
        }
      });
      entries.forEach(function (b) {
        var on = b.getAttribute("data-hero") === hero;
        b.setAttribute("aria-pressed", String(on));
        if (on && nameSlot) nameSlot.textContent = b.querySelector(".reg-name").textContent;
      });
    };

    var desk = document.querySelector(".desk");
    entries.forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.getAttribute("data-hero") !== current) deal(b.getAttribute("data-hero"), true);
        // on a narrow screen the hand lies below the register: bring it up
        var r = desk.getBoundingClientRect();
        if (window.innerWidth <= 960 && (r.top > window.innerHeight * 0.6 || r.bottom < 0)) {
          desk.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        }
      });
    });
    improveAll.addEventListener("click", function () {
      var on = improveAll.getAttribute("aria-pressed") !== "true";
      improveAll.setAttribute("aria-pressed", String(on));
      improveAll.textContent = on ? "Take the improvements back" : "Improve all five";
      hand.querySelectorAll(".pcard").forEach(function (card) { card.render(on); });
    });

    // deal the first hand when the desk comes into view, and once the clerk's hand has loaded
    var dealt = false;
    var firstDeal = function () {
      if (dealt) return;
      dealt = true;
      deal("lieutenant", true);
    };
    deal("lieutenant", false);
    dealt = false;
    if ("IntersectionObserver" in window && !reduced) {
      hand.style.visibility = "hidden";
      var seen = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) {
          seen.disconnect();
          hand.style.visibility = "";
          firstDeal();
        }
      }, { threshold: 0.35 });
      seen.observe(hand);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        hand.querySelectorAll(".pcard").forEach(function (card) {
          card.render(card.classList.contains("is-improved"));
        });
      });
    }
  }

  // ------------------------------------------------------------------ the act map, large

  var box = document.querySelector(".lightbox");
  var opener = document.querySelector(".act-open");
  if (box && opener && typeof box.showModal === "function") {
    var big = box.querySelector(".lightbox-img");
    var caption = box.querySelector("figcaption");
    opener.addEventListener("click", function () {
      var img = opener.querySelector("img");
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      caption.innerHTML = "<span>Act III</span>The Green Docket";
      box.showModal();
    });
    box.querySelector(".lightbox-close").addEventListener("click", function () { box.close(); });
    box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
  }

  // ------------------------------------------------------------------ the rule example in Part II

  var rules = {
    thorns: {
      source: "A status: the bearer strikes back when it is hit.",
      when: "damage is received", "if": "the target has Thorns", who: "the attacker",
      how: "the current Thorns value", what: "deal damage"
    },
    combo: {
      source: "A combo rule: the second skill in a turn draws a card.",
      when: "a skill card is played", "if": "it is the second skill this turn", who: "the player",
      how: "1", what: "draw cards"
    },
    horseshoe: {
      source: "From the card Horseshoe over the Door: “The first time each turn you’re attacked, the attacker gains 15% Misfortune.”",
      when: "you are attacked", "if": "it is the first time this turn", who: "the attacker",
      how: "15%", what: "apply Misfortune"
    },
    gallery: {
      source: "From the card Whispering Gallery: “Whenever a card leaves your hand without being played, a random enemy gets 1 Doubt.”",
      when: "a card leaves your hand", "if": "it was not played", who: "a random enemy",
      how: "1", what: "apply Doubt"
    }
  };

  var figure = document.querySelector(".rule");
  if (figure) {
    var buttons = figure.querySelectorAll("[data-rule]");
    var fields = {};
    figure.querySelectorAll("[data-rule-field]").forEach(function (node) {
      fields[node.getAttribute("data-rule-field")] = node;
    });
    var timer = null;
    var showRule = function (key) {
      var rule = rules[key];
      if (!rule) return;
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-rule") === key));
      });
      var write = function () {
        Object.keys(fields).forEach(function (name) { fields[name].textContent = rule[name]; });
        figure.classList.remove("is-switching");
      };
      if (reduced) { write(); return; }
      window.clearTimeout(timer);
      figure.classList.add("is-switching");
      timer = window.setTimeout(write, 170);
    };
    buttons.forEach(function (b) {
      b.addEventListener("click", function () { showRule(b.getAttribute("data-rule")); });
    });
  }

  // ------------------------------------------------------------------ the section bar and rising parts

  var bar = document.querySelector(".float-nav");
  var cover = document.querySelector(".cover");
  if (bar && cover && "IntersectionObserver" in window) {
    bar.setAttribute("inert", "");
    new IntersectionObserver(function (es) {
      var away = !es[0].isIntersecting;
      bar.classList.toggle("is-shown", away);
      if (away) bar.removeAttribute("inert"); else bar.setAttribute("inert", "");
    }, { threshold: 0.04 }).observe(cover);

    var links = bar.querySelectorAll("[data-section]");
    var where = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        bar.setAttribute("data-on", e.target.id);
        links.forEach(function (a) {
          if (a.getAttribute("data-section") === e.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["bnb", "roguedeck", "colophon"].forEach(function (id) {
      var part = document.getElementById(id);
      if (part) where.observe(part);
    });
  }

  var risers = document.querySelectorAll(".rise");
  if (risers.length) {
    if (reduced || !("IntersectionObserver" in window)) {
      risers.forEach(function (r) { r.classList.add("is-up"); });
    } else {
      var up = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("is-up"); up.unobserve(e.target); }
        });
      }, { threshold: 0.12 });
      risers.forEach(function (r) { up.observe(r); });
    }
  }

  // ------------------------------------------------------------------ itch.io's own widget, once switched on

  var itch = document.querySelector('.itch-box[data-itch-embed="on"]');
  if (itch) {
    var frame = document.createElement("iframe");
    frame.src = "https://itch.io/embed/" + itch.getAttribute("data-itch-id") +
      "?linkback=true&bg_color=e9dcbf&fg_color=2a2119&link_color=a3271c&border_color=8a6b45";
    frame.width = "552";
    frame.height = "167";
    frame.title = "Bureaucrats & Broomsticks on itch.io";
    frame.loading = "lazy";
    var fallback = document.createElement("a");
    fallback.href = itch.getAttribute("data-itch-url");
    fallback.textContent = "Bureaucrats & Broomsticks on itch.io";
    frame.appendChild(fallback);
    itch.innerHTML = "";
    itch.appendChild(frame);
  }

  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });
})();
