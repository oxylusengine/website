"use strict";

const SVG_NS = "http://www.w3.org/2000/svg";
const VIEW_SIZE = { w: 1206, h: 553 };
const EDITOR_SIZE = { w: 2000, h: 1047 };
const SCRIPT_PATH = "OxylusScriptingDotNet/managed/SmokeGame/Movement.cs";
const BOTTOM_TABS = [
  { id: "console", label: "Console" },
  { id: "script", label: "Script" },
  { id: "changelog", label: "Changelog" },
];

const ICONS = {
  cube:
    '<path d="M8 1.5 14 5v6l-6 3.5L2 11V5zM2 5l6 3.5L14 5M8 8.5v6" fill="none" stroke="currentColor" stroke-linejoin="round"/>',
  grid:
    '<rect x="2" y="2" width="5" height="5" fill="currentColor"/><rect x="9" y="2" width="5" height="5" fill="currentColor"/>' +
    '<rect x="2" y="9" width="5" height="5" fill="currentColor"/><rect x="9" y="9" width="5" height="5" fill="currentColor"/>',
  search:
    '<circle cx="6.5" cy="6.5" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 10l4.5 4.5" stroke="currentColor" stroke-width="1.5"/>',
  check: '<path d="M4.5 10.5l4 4 7-9" fill="none" stroke="#ff8f00" stroke-width="2.5"/>',
};

const KEYWORDS = new Set([
  "using", "namespace", "public", "private", "protected", "internal", "static", "struct", "class", "void",
  "ref", "in", "out", "return", "if", "else", "new", "float", "int", "bool", "string", "var", "const",
  "readonly", "this", "null", "true", "false", "for", "foreach", "while", "switch", "case", "double",
]);
const TOKEN_RE = /(\/\/.*)|("(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?f?\b)|(\b[A-Za-z_]\w*\b)/g;

const state = {
  feature: null,
  viewId: VIEWS[0].id,
  filter: "",
  collapsed: new Set(),
  tab: "console",
};
const ui = {};

function $(id) {
  return document.getElementById(id);
}

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  Object.keys(attrs || {}).forEach((key) => {
    if (key === "text") {
      node.textContent = attrs[key];
    } else {
      node.setAttribute(key, attrs[key]);
    }
  });
  children.forEach((child) => {
    node.append(child);
  });

  return node;
}

function icon(name, viewBox) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("viewBox", viewBox || "0 0 16 16");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = ICONS[name];

  return svg;
}

function arrow() {
  return el("span", { class: "arrow", "aria-hidden": "true" });
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/* ---------- selection ---------- */

function featureFromHash() {
  let id = "";
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch (error) {
    id = "";
  }

  return FEATURES.find((feature) => feature.id === id) || FEATURES[0];
}

function select(feature) {
  state.feature = feature;
  if (feature.view) {
    state.viewId = feature.view;
  }

  if (feature.group) {
    state.collapsed.delete(feature.group);
  }

  refreshTree();
  updateViewport();
  renderInspector();
  $("status-selected").textContent = "Selected: " + feature.name;
  document.title = feature === FEATURES[0] ? "Oxylus Engine" : feature.name + " - Oxylus Engine";
  if (feature.tab) {
    showTab(feature.tab);
  }
}

/* ---------- hierarchy ---------- */

function buildHierarchy() {
  const body = $("hier-body");
  const input = el("input", {
    type: "text",
    placeholder: "Search name or type",
    "aria-label": "Search name or type",
    autocomplete: "off",
    spellcheck: "false",
  });
  input.addEventListener("input", () => {
    state.filter = input.value;
    refreshTree();
  });

  ui.search = input;
  ui.tree = el("div", { class: "tree" });
  ui.empty = el("div", { class: "empty", text: "No results", hidden: "" });
  ui.entries = [];
  ui.groups = new Map();

  FEATURES.forEach((feature) => {
    const row = makeRow(feature);
    const entry = { feature, row };
    ui.entries.push(entry);
    if (feature.group) {
      groupFor(feature.group).body.appendChild(row);
      groupFor(feature.group).entries.push(entry);
    } else {
      ui.tree.appendChild(row);
    }
  });

  body.append(el("div", { class: "search" }, icon("search"), input), ui.tree, ui.empty);
  body.addEventListener("keydown", onTreeKey);
}

function makeRow(feature) {
  return el(
    "a",
    { class: "row item", href: "#" + feature.id },
    icon("cube"),
    el("span", { text: feature.name }),
    el("span", { class: "type", text: feature.type }),
  );
}

function groupFor(name) {
  let group = ui.groups.get(name);
  if (group) {
    return group;
  }

  const head = el("button", { type: "button", class: "group-head", "aria-expanded": "true" }, arrow(), el("span", { text: name }));
  const body = el("div", { class: "group-body" });
  group = { name, head, body, entries: [], root: el("div", { class: "group" }, head, body) };
  head.addEventListener("click", () => {
    if (state.collapsed.has(name)) {
      state.collapsed.delete(name);
    } else {
      state.collapsed.add(name);
    }

    refreshTree();
  });
  ui.groups.set(name, group);
  ui.tree.appendChild(group.root);

  return group;
}

function refreshTree() {
  const query = state.filter.trim().toLowerCase();
  let shown = 0;

  ui.entries.forEach((entry) => {
    const feature = entry.feature;
    const match = !query || feature.name.toLowerCase().includes(query) || feature.type.toLowerCase().includes(query);
    const selected = feature === state.feature;
    entry.row.hidden = !match;
    entry.row.classList.toggle("selected", selected);
    if (selected) {
      entry.row.setAttribute("aria-current", "true");
    } else {
      entry.row.removeAttribute("aria-current");
    }

    if (match) {
      shown++;
    }
  });

  ui.groups.forEach((group) => {
    const open = query ? true : !state.collapsed.has(group.name);
    group.root.hidden = !group.entries.some((entry) => !entry.row.hidden);
    group.body.hidden = !open;
    group.head.setAttribute("aria-expanded", String(open));
  });

  ui.empty.hidden = shown > 0;
}

function onTreeKey(event) {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
    return;
  }

  const items = [ui.search].concat(
    Array.from(ui.tree.querySelectorAll(".row.item, .group-head")).filter((node) => node.offsetParent !== null),
  );
  const index = items.indexOf(document.activeElement);
  if (index < 0) {
    return;
  }

  const next = clamp(index + (event.key === "ArrowDown" ? 1 : -1), 0, items.length - 1);
  event.preventDefault();
  items[next].focus();
}

/* ---------- viewport ---------- */

function createCombo(options, labelId, onPick) {
  const valueId = labelId + "-value";
  const value = el("span", { class: "combo-val", id: valueId });
  const button = el(
    "button",
    {
      type: "button",
      class: "combo-btn",
      "aria-haspopup": "listbox",
      "aria-expanded": "false",
      "aria-labelledby": labelId + " " + valueId,
    },
    value,
    el("span", { class: "combo-arrow", "aria-hidden": "true" }, el("span", { class: "arrow" })),
  );
  const list = el("ul", { class: "combo-list", role: "listbox", tabindex: "-1", "aria-labelledby": labelId, hidden: "" });
  const items = options.map((option, i) => {
    const item = el("li", { role: "option", id: labelId + "-opt-" + i, "aria-selected": "false", text: option.label });
    item.addEventListener("click", () => pick(i));
    list.appendChild(item);

    return item;
  });
  const root = el("div", { class: "combo" }, button, list);
  let selected = 0;
  let active = 0;

  function isOpen() {
    return !list.hidden;
  }

  function setActive(i) {
    active = clamp(i, 0, items.length - 1);
    items.forEach((item, n) => item.classList.toggle("active", n === active));
    list.setAttribute("aria-activedescendant", items[active].id);
  }

  function open() {
    list.hidden = false;
    button.setAttribute("aria-expanded", "true");
    setActive(selected);
    list.focus();
  }

  function close(refocus) {
    list.hidden = true;
    button.setAttribute("aria-expanded", "false");
    if (refocus) {
      button.focus();
    }
  }

  function setSelected(i) {
    selected = i;
    value.textContent = options[i].label;
    items.forEach((item, n) => item.setAttribute("aria-selected", String(n === i)));
  }

  function pick(i) {
    setSelected(i);
    close(true);
    onPick(options[i].id);
  }

  button.addEventListener("click", () => {
    if (isOpen()) {
      close(false);
    } else {
      open();
    }
  });
  button.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      open();
    }
  });
  list.addEventListener("keydown", (event) => {
    const handlers = {
      ArrowDown: () => setActive(active + 1),
      ArrowUp: () => setActive(active - 1),
      Home: () => setActive(0),
      End: () => setActive(items.length - 1),
      Enter: () => pick(active),
      " ": () => pick(active),
      Escape: () => close(true),
      Tab: () => close(false),
    };
    const handler = handlers[event.key];
    if (handler) {
      if (event.key !== "Tab") {
        event.preventDefault();
      }

      handler();
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (isOpen() && !root.contains(event.target)) {
      close(false);
    }
  });

  return {
    root,
    setValue(id) {
      setSelected(Math.max(0, options.findIndex((option) => option.id === id)));
    },
    setDisabled(disabled) {
      button.disabled = disabled;
      if (disabled && isOpen()) {
        close(false);
      }
    },
  };
}

function buildViewport() {
  const body = $("view-body");
  ui.combo = createCombo(VIEWS, "vis-label", (id) => {
    state.viewId = id;
    updateViewport();
  });
  ui.shot = el("img", { alt: "", width: String(VIEW_SIZE.w), height: String(VIEW_SIZE.h), decoding: "async" });
  body.append(
    el("div", { class: "toolbar" }, el("span", { id: "vis-label", text: "Visualization" }), ui.combo.root),
    el("div", { class: "shot" }, ui.shot),
  );

  VIEWS.concat([EDITOR_SHOT]).forEach((view) => {
    const image = new Image();
    image.src = view.src;
  });
}

function updateViewport() {
  const editor = state.feature.shot === "editor";
  const view = VIEWS.find((item) => item.id === state.viewId) || VIEWS[0];
  const shot = editor ? EDITOR_SHOT : view;
  const size = editor ? EDITOR_SIZE : VIEW_SIZE;
  ui.combo.setValue(view.id);
  ui.combo.setDisabled(editor);
  ui.shot.setAttribute("width", String(size.w));
  ui.shot.setAttribute("height", String(size.h));
  ui.shot.setAttribute("alt", shot.alt);
  ui.shot.setAttribute("src", shot.src);
}

/* ---------- inspector ---------- */

function section(title, iconName, content) {
  const head = el("button", { type: "button", class: "sec-head", "aria-expanded": "true" }, arrow());
  if (iconName) {
    head.appendChild(icon(iconName));
  }

  head.appendChild(el("span", { text: title }));
  const body = el("div", { class: "sec-body" }, content);
  head.addEventListener("click", () => {
    const open = body.hidden;
    body.hidden = !open;
    head.setAttribute("aria-expanded", String(open));
  });

  return el("section", { class: "sec" }, head, body);
}

function widget(row) {
  if (row.kind === "check") {
    const box = el("span", { class: "w check" }, el("span", { class: "sr-only", text: row.value ? "yes" : "no" }));
    if (row.value) {
      box.appendChild(icon("check", "0 0 20 20"));
    }

    return box;
  }

  if (row.kind === "vec3") {
    return el(
      "div",
      { class: "vec3" },
      ...row.value.map((part, i) => el("span", { class: "w " + "xyz"[i], text: part })),
    );
  }

  if (row.kind === "combo") {
    return el("span", { class: "w combo-w" }, el("span", { text: row.value }), el("span", { class: "arrow", "aria-hidden": "true" }));
  }

  return el("span", { class: "w " + (row.kind === "num" ? "num" : "text"), text: row.value });
}

function componentRows(component) {
  const list = el("dl", { class: "rows" });
  component.rows.forEach((row) => {
    list.appendChild(el("div", { class: "row" }, el("dt", { text: row.label }), el("dd", {}, widget(row))));
  });

  return list;
}

function descriptionBlock(feature) {
  const box = el("div", { class: "desc" });
  feature.desc.forEach((text) => box.appendChild(el("p", { text })));
  if (feature.links.length > 0) {
    const list = el("ul");
    feature.links.forEach((link) => {
      list.appendChild(el("li", {}, el("a", { href: link.href, text: link.label })));
    });
    box.appendChild(list);
  }

  return box;
}

function renderInspector() {
  const feature = state.feature;
  const body = $("insp-body");
  const nodes = [el("span", { class: "name-field", text: feature.name })];
  feature.components.forEach((component) => {
    nodes.push(section(component.name, "grid", componentRows(component)));
  });
  nodes.push(section("Description", null, descriptionBlock(feature)));
  body.replaceChildren(...nodes);
  body.scrollTop = 0;
}

/* ---------- bottom panel ---------- */

function buildBottom() {
  const strip = $("bottom-tabs");
  ui.panes = {
    console: buildConsole(),
    script: buildScript(),
    changelog: el("div", { class: "md" }),
  };
  ui.tabButtons = {};
  BOTTOM_TABS.forEach((tab) => {
    const button = el("button", {
      type: "button",
      class: "tab",
      role: "tab",
      id: "tab-" + tab.id,
      "aria-controls": "bottom-body",
      text: tab.label,
    });
    button.addEventListener("click", () => showTab(tab.id));
    ui.tabButtons[tab.id] = button;
    strip.appendChild(button);
  });

  strip.addEventListener("keydown", onTabKey);
  $("bottom-body").setAttribute("role", "tabpanel");
}

function onTabKey(event) {
  const index = BOTTOM_TABS.findIndex((tab) => tab.id === state.tab);
  const moves = {
    ArrowRight: index + 1,
    ArrowLeft: index - 1,
    Home: 0,
    End: BOTTOM_TABS.length - 1,
  };
  if (!(event.key in moves)) {
    return;
  }

  event.preventDefault();
  const next = (moves[event.key] + BOTTOM_TABS.length) % BOTTOM_TABS.length;
  showTab(BOTTOM_TABS[next].id);
  ui.tabButtons[BOTTOM_TABS[next].id].focus();
}

function showTab(id) {
  state.tab = id;
  BOTTOM_TABS.forEach((tab) => {
    const active = tab.id === id;
    ui.tabButtons[tab.id].setAttribute("aria-selected", String(active));
    ui.tabButtons[tab.id].setAttribute("tabindex", active ? "0" : "-1");
  });

  const body = $("bottom-body");
  body.setAttribute("aria-labelledby", "tab-" + id);
  body.replaceChildren(ui.panes[id]);
  body.scrollTop = 0;
  if (id === "changelog" && !ui.changelogLoaded) {
    ui.changelogLoaded = true;
    loadChangelog(ui.panes.changelog);
  }
}

function buildConsole() {
  const log = el("div", { class: "log" });
  BUILD_LOG.forEach((entry) => {
    const line = el("div", { class: "log-line" });
    if (entry.level === "cmd") {
      line.append(el("span", { class: "prompt", text: ">" }), el("span", { text: entry.text }), copyButton(entry.text));
    } else {
      line.append(el("span", { class: entry.level, text: "[" + entry.level + "]" }), el("span", { class: entry.level, text: entry.text }));
    }

    log.appendChild(line);
  });

  return log;
}

function copyButton(text) {
  const button = el("button", { type: "button", class: "copy", "aria-label": "Copy command", text: "Copy" });
  let timer = 0;
  button.addEventListener("click", () => {
    copyText(text).then((ok) => {
      if (!ok) {
        return;
      }

      button.textContent = "Copied";
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = "Copy";
      }, 1500);
    });
  });

  return button;
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(
      () => true,
      () => legacyCopy(text),
    );
  }

  return Promise.resolve(legacyCopy(text));
}

function legacyCopy(text) {
  const area = el("textarea", { "aria-hidden": "true", style: "position:fixed;opacity:0" });
  area.value = text;
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (error) {
    ok = false;
  }

  area.remove();

  return ok;
}

function buildScript() {
  const code = el("code");
  SCRIPT_SAMPLE.replace(/\n$/, "")
    .split("\n")
    .forEach((line) => {
      code.append(highlightLine(line), "\n");
    });

  return el("div", {}, el("div", { class: "caption", text: SCRIPT_PATH }), el("pre", { class: "code" }, code));
}

function token(className, text) {
  return el("span", { class: className, text });
}

function highlightLine(line) {
  const out = document.createDocumentFragment();
  if (/^\s*\[.*\]\s*$/.test(line)) {
    const lead = line.length - line.trimStart().length;
    out.append(line.slice(0, lead), token("tk-attr", line.slice(lead)));

    return out;
  }

  let last = 0;
  line.replace(TOKEN_RE, (match, comment, string, number, word, offset) => {
    out.append(line.slice(last, offset));
    last = offset + match.length;
    if (comment) {
      out.append(token("tk-com", match));
    } else if (string || number) {
      out.append(token("tk-lit", match));
    } else if (KEYWORDS.has(word)) {
      out.append(token("tk-kw", match));
    } else if (/^[A-Z]/.test(word)) {
      out.append(token("tk-type", match));
    } else {
      out.append(match);
    }

    return match;
  });
  out.append(line.slice(last));

  return out;
}

function loadChangelog(container) {
  container.textContent = "Loading";
  fetch("CHANGELOG.md")
    .then((response) => {
      if (!response.ok) {
        throw new Error("status " + response.status);
      }

      return response.text();
    })
    .then((text) => container.replaceChildren(...renderMarkdown(text)))
    .catch(() => {
      container.replaceChildren(
        el("p", {}, el("a", { href: REPO + "/blob/main/CHANGELOG.md", text: "Changelog on GitHub" })),
      );
    });
}

function inline(node, text) {
  text.split(/`([^`]+)`/).forEach((part, i) => {
    node.append(i % 2 === 1 ? el("code", { text: part }) : part);
  });

  return node;
}

function renderMarkdown(text) {
  const nodes = [];
  let list = null;
  let paragraph = [];

  function flush() {
    if (paragraph.length > 0) {
      nodes.push(inline(el("p"), paragraph.join(" ")));
      paragraph = [];
    }
  }

  text.split(/\r?\n/).forEach((line) => {
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    const item = /^\s*[-*]\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      list = null;
      nodes.push(inline(el("h" + heading[1].length), heading[2]));
    } else if (item) {
      flush();
      if (!list) {
        list = el("ul");
        nodes.push(list);
      }

      list.appendChild(inline(el("li"), item[1]));
    } else if (line.trim() === "") {
      flush();
      list = null;
    } else {
      paragraph.push(line.trim());
    }
  });
  flush();

  return nodes;
}

/* ---------- splitters ---------- */

function setupSplitter(handle, config) {
  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    const origin = config.axis === "x" ? event.clientX : event.clientY;
    const startSize = config.measure();

    function move(moveEvent) {
      const pos = config.axis === "x" ? moveEvent.clientX : moveEvent.clientY;
      const size = clamp(startSize + (pos - origin) * config.dir, config.min, Math.max(config.min, config.max()));
      ui.app.style.setProperty(config.variable, Math.round(size) + "px");
    }

    function stop() {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", stop);
      handle.removeEventListener("pointercancel", stop);
    }

    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  });
}

function buildSplitters() {
  const hier = $("p-hier");
  const bottom = $("p-bottom");
  const insp = $("p-insp");
  setupSplitter($("sp-hier"), {
    axis: "x",
    dir: 1,
    min: 150,
    variable: "--hier-w",
    measure: () => hier.getBoundingClientRect().width,
    max: () => $("top").clientWidth - 200 - 3,
  });
  setupSplitter($("sp-insp"), {
    axis: "x",
    dir: -1,
    min: 240,
    variable: "--insp-w",
    measure: () => insp.getBoundingClientRect().width,
    max: () => $("workspace").clientWidth - hier.getBoundingClientRect().width - 200 - 6,
  });
  setupSplitter($("sp-bottom"), {
    axis: "y",
    dir: -1,
    min: 80,
    variable: "--bottom-h",
    measure: () => bottom.getBoundingClientRect().height,
    max: () => $("left").clientHeight - 120 - 3,
  });
}

/* ---------- init ---------- */

function init() {
  ui.app = $("app");
  buildHierarchy();
  buildViewport();
  buildBottom();
  buildSplitters();
  showTab("console");
  select(featureFromHash());
  window.addEventListener("hashchange", () => select(featureFromHash()));
}

init();
