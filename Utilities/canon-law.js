/* Local-file navigation and index search for the Code of Canon Law. */
(function () {
  "use strict";
  function revealHash() {
    if (!location.hash) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
    const target = document.getElementById(id);
    if (!target) return;
    let parent = target.parentElement;
    while (parent) {
      if (parent.classList.contains("content")) {
        const button = parent.previousElementSibling;
        if (button && button.classList.contains("collapsible")) {
          button.classList.add("active");
          parent.style.display = "block";
        }
      }
      parent = parent.parentElement;
    }
    requestAnimationFrame(function () { target.scrollIntoView({ block: "start" }); });
  }
  window.addEventListener("hashchange", revealHash);
  document.addEventListener("click", function (e) {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) revealHash();
  });
  revealHash();
  document.querySelectorAll(".canon-outline summary a").forEach(function (a) {
    a.addEventListener("click", function (e) { e.stopPropagation(); });
  });
  const toggle = document.getElementById("outlineToggle");
  function toggleOutline() {
    const sections = Array.from(document.querySelectorAll(".canon-outline details"));
    const shouldOpen = sections.some(function (d) { return !d.open; });
    sections.forEach(function (d) { d.open = shouldOpen; });
  }
  if (toggle) toggle.addEventListener("click", toggleOutline);
  const input = document.getElementById("canonSearch");
  const results = document.getElementById("canonResults");
  const dataEl = document.getElementById("canonSearchData");
  if (!input || !results || !dataEl) return;
  const data = JSON.parse(dataEl.textContent);
  const romans = ["", "I", "II", "III", "IV", "V", "VI", "VII"];
  function resultLink(label, book, id, detail) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "CanonLaw-" + book + ".html#" + id;
    a.textContent = label;
    li.appendChild(a);
    if (detail) li.appendChild(document.createTextNode(" — " + detail));
    return li;
  }
  function search() {
    const q = input.value.trim();
    results.replaceChildren();
    if (!q) return;
    const number = q.match(/^(?:can(?:on)?\.?\s*)?(\d+)(?:\s*§\s*(\d+)(?:\s*(?:n\.?\s*)?(\d+)\/?)?|\s*(?:n\.?\s*)(\d+)\/?)?$/i);
    const list = document.createElement("ul");
    if (number) {
      const n = Number(number[1]);
      const entry = data.find(function (x) { return x.type === "canon" && x.label === "Can. " + n; });
      if (entry) {
        let id = entry.id, label = entry.label;
        if (number[2] || number[4]) {
          const p = number[2], item = number[3] || number[4];
          const candidate = id + (p ? "-p" + p : "") + (item ? "-n" + item : "");
          const sub = entry.subdivisions.find(function (s) { return s.id === candidate; });
          if (!sub) { results.textContent = "Subdivision not found."; return; }
          id = sub.id;
          label += (p ? " §" + p : "") + (item ? " " + item + "/" : "");
        }
        list.appendChild(resultLink(label, entry.book, id, "Book " + romans[entry.book]));
      }
    } else if (/^§/.test(q)) {
      results.textContent = "Enter a canon number before the paragraph, for example 1055 §2.";
      return;
    } else {
      const terms = q.toLowerCase().split(/\s+/);
      data.filter(function (x) {
        return x.type === "heading" && terms.every(function (t) { return x.label.toLowerCase().includes(t); });
      }).forEach(function (x) {
        const range = x.start ? " · Cann. " + x.start + "–" + x.end : "";
        list.appendChild(resultLink(x.label, x.book, x.id, "Book " + romans[x.book] + range));
      });
      if (list.children.length === 0) {
        const book = romans.findIndex(function (r, i) { return i && ("book " + r).toLowerCase() === q.toLowerCase(); });
        if (book > 0) list.appendChild(resultLink("Book " + romans[book], book, ""));
      }
    }
    if (list.children.length) results.appendChild(list);
    else results.textContent = "No matching canon or heading.";
  }
  input.addEventListener("input", search);
  input.addEventListener("keydown", function (e) { if (e.key === "Enter") search(); });
})();
