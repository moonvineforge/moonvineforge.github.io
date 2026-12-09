// Moonvine Forge: the rule example in Part I, and the year in the colophon.
(function () {
  "use strict";

  var rules = {
    thorns: {
      source: "A status: the bearer strikes back when it is hit.",
      when: "damage is received",
      "if": "the target has Thorns",
      who: "the attacker",
      how: "the current Thorns value",
      what: "deal damage"
    },
    combo: {
      source: "A combo rule: the second skill in a turn draws a card.",
      when: "a skill card is played",
      "if": "it is the second skill this turn",
      who: "the player",
      how: "1",
      what: "draw cards"
    },
    horseshoe: {
      source: "From the card Horseshoe over the Door: “The first time each turn you’re attacked, the attacker gains 15% Misfortune.”",
      when: "you are attacked",
      "if": "it is the first time this turn",
      who: "the attacker",
      how: "15%",
      what: "apply Misfortune"
    },
    gallery: {
      source: "From the card Whispering Gallery: “Whenever a card leaves your hand without being played, a random enemy gets 1 Doubt.”",
      when: "a card leaves your hand",
      "if": "it was not played",
      who: "a random enemy",
      how: "1",
      what: "apply Doubt"
    }
  };

  var figure = document.querySelector(".rule");
  if (figure) {
    var buttons = figure.querySelectorAll("[data-rule]");
    var fields = {};
    figure.querySelectorAll("[data-rule-field]").forEach(function (el) {
      fields[el.getAttribute("data-rule-field")] = el;
    });
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var timer = null;

    var show = function (key) {
      var rule = rules[key];
      if (!rule) return;
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-rule") === key));
      });
      var write = function () {
        Object.keys(fields).forEach(function (name) {
          fields[name].textContent = rule[name];
        });
        figure.classList.remove("is-switching");
      };
      if (reduced) { write(); return; }
      window.clearTimeout(timer);
      figure.classList.add("is-switching");
      timer = window.setTimeout(write, 170);
    };

    buttons.forEach(function (b) {
      b.addEventListener("click", function () { show(b.getAttribute("data-rule")); });
    });
  }

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
