// Loaded inside the Safari panel guard. Only the full settings page mounts this UI.
function mountSafariSettings({ q, tr, save, status, titlePhrases }) {
  const paths = {
    lists: "M8 5h12M8 12h12M8 19h12M3 5h.2M3 12h.2M3 19h.2",
    topics: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    limits: "M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4v4h4V4zM13 10v4h4v-4zM7 16v4h4v-4z",
    rules: "M9 5H6a2 2 0 0 0-2 2v3l-2 2 2 2v3a2 2 0 0 0 2 2h3M15 5h3a2 2 0 0 1 2 2v3l2 2-2 2v3a2 2 0 0 1-2 2h-3M10 15l4-6",
    gear: "M9 2h6l.6 3.1 2.3 1.4 3-.8 2 4.5-2.7 2v1.5l2 2.4-2.9 4.1-3-.9-1.6.7-.7 2H9l-.7-2.5-2-.9-2.7.7-2.4-4.1 2.1-2v-2.4L1 8.5 3.5 4.4l2.8.9L8 4.5zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0",
    profiles: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0z",
    store: "M3 10V8l2-5h14l2 5v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0M5 13v8h14v-8M10 21v-5h4v5",
    words: "M4 7V4h16v3M12 4v16M8 20h8",
    shield: "M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8.5 11.5l2.5 2.6 4.8-5.3",
    plus: "M12 5v14M5 12h14",
    x: "M6 6l12 12M6 18 18 6",
    moon: "M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z",
    sun: "M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5",
    plane: "M3 9l8 2 6-7q2-2 4-1 1 2-1 4l-7 6 2 8-2 1-4-6-4 3-2-2 3-4-5-3z",
    car: "M3 10l2-5h14l2 5v8H3zM3 10h18M6 14h2m8 0h2M5 18v2m14-2v2",
    game: "M8 6h8c3 0 4 4 5 10 1 6-5 1-6-1H9c-1 2-7 7-6 1 1-6 2-10 5-10zM6 11h4m-2-2v4M15 11h.2m2-2h.2",
    kids: "M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M8 10h.2m7.6 0h.2M8 15q4 4 8 0M12 2q-3 5 1 4",
    shirt: "M8 3q4 6 8 0l6 3-2 5-3-1v11H7V10l-3 1-2-5z",
    food: "M4 7h13v6q0 6-6 6h-1q-6 0-6-6zM17 8h2a3 3 0 0 1 0 6h-2M7 2v2m4-2v2m4-2v2",
    sub: "M5 4v8q0 3 3 3h11m-4-4 4 4-4 4",
    view: "M2 5h20v14H2zM14 5v14",
    edit: "M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4",
  };
  function icon(key) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", paths[key]);
    svg.append(path);
    return svg;
  }
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function button(key, cls) {
    const b = el("button", cls);
    b.type = "button";
    b.append(icon(key));
    return b;
  }
  function label(button, text) {
    button.setAttribute("aria-label", text);
    button.title = text;
  }

  document.body.classList.add("macSettings");
  const nav = document.querySelector("nav");
  const glyphs = {
    lists: "lists", topicsPage: "topics", limits: "limits",
    advanced: "rules", preferences: "gear", profilesPage: "profiles",
  };
  for (const link of nav.querySelectorAll("button")) {
    const text = el("span", "", link.textContent.trim());
    text.dataset.en = link.dataset.en;
    delete link.dataset.en;
    link.replaceChildren(icon(glyphs[link.dataset.section]), text);
  }
  const topicIcons = {
    hideTravel: "plane", hideMoto: "car", hideGames: "game",
    hideKids: "kids", hideFashion: "shirt", hideFood: "food",
  };
  for (const input of q("topicChoices").querySelectorAll("input"))
    input.parentElement.prepend(icon(topicIcons[input.id] || "sub"));

  const mode = button("moon", "mode");
  mode.onclick = async () => {
    const theme = q("theme"), previous = theme.value;
    theme.value = document.body.classList.contains("dark") ? "light" : "dark";
    if (!(await theme.oninput())) {
      theme.value = previous;
      document.body.classList.toggle("dark", previous === "dark" ||
        (previous === "auto" && !!window.matchMedia?.("(prefers-color-scheme: dark)").matches));
      updateMode();
    }
  };
  function updateMode() {
    const dark = document.body.classList.contains("dark");
    mode.replaceChildren(icon(dark ? "sun" : "moon"));
    label(mode, dark ? tr("Włącz jasny motyw", "Use light theme") : tr("Włącz ciemny motyw", "Use dark theme"));
  }
  window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", e => {
    if (q("theme").value !== "auto") return;
    document.body.classList.toggle("dark", e.matches);
    updateMode();
  });

  // Fixed examples have no deal IDs, so real hidden/restored IDs cannot collide.
  const examples = [
    ["Telewizor TCL 55″ QLED", "Media Expert", "MaxMedia", "Telewizory", 1999, 21, 140],
    ["Sony WH-1000XM5", "Allegro", "Marta", "Słuchawki", 899, 15, 211],
    ["Egipt last minute", "Wakacje", "Radek", "Last minute", 1599, 20, 78],
    ["Kindle Paperwhite", "Amazon", "Ania", "Czytniki", 499, 15, 303, { sponsored: true }],
    ["Kawa ziarnista 1 kg", "Amazon", "Kamil", "Kawa", 65, 21, 169, { local: "Kraków" }],
    ["Sony Bravia 9", "Allegro", "Kamil", "Telewizory", 7499, 17, 100, { expired: true }],
  ].map(([label, store, user, group, price, discount, temp, extra]) =>
    ({ label, store, user, cat: [norm(group)], price, discount, temp, ...extra }));

  const main = document.querySelector("main");
  const preview = el("aside"), show = button("view", "previewButton");
  preview.id = "preview";
  preview.hidden = true;
  show.id = "showPreview";
  show.setAttribute("aria-controls", preview.id);
  const caption = el("span");
  show.append(caption);
  q("switch").before(show, mode);
  main.append(preview);
  const summary = el("h2"), details = el("p"), bar = el("progress"), results = el("ul");
  summary.setAttribute("aria-live", "polite");
  summary.id = "previewSummary";
  bar.max = examples.length;
  bar.setAttribute("aria-labelledby", summary.id);
  preview.append(summary, details, bar, results);
  let current;
  function updatePreview() {
    const open = !preview.hidden;
    show.setAttribute("aria-expanded", String(open));
    caption.textContent = tr("Podgląd ofert", "Deal preview");
    label(show, open ? tr("Ukryj podgląd ofert", "Hide deal preview") : tr("Pokaż podgląd ofert", "Show deal preview"));
    if (!open || !current) return;
    const reason = compileDealFilter(current);
    let count = 0;
    results.replaceChildren(...examples.map(deal => {
      const row = el("li", "", deal.label), why = reason(deal);
      if (why) count++;
      row.append(el("small", why ? "filtered" : "", why || tr("Widoczna", "Visible")));
      const meta = el("span", "sampleInfo");
      const info = [deal.store, deal.user,
        deal.local, deal.sponsored && tr("Sponsorowana", "Sponsored"), deal.expired && tr("Wygasła", "Expired")];
      meta.textContent = info.filter(Boolean).join(" · ") + "\n" +
        [deal.price + " zł", deal.temp + "°", "−" + deal.discount + "%"].join(" · ");
      row.append(meta);
      return row;
    }));
    summary.textContent = current.pause ? tr("Filtrowanie wstrzymane", "Filtering paused")
      : tr("Ukryto " + count + " z 6 ofert", "Hidden " + count + " of 6 deals");
    details.textContent = tr("Przykładowe oferty · zapisane ustawienia", "Sample deals · saved settings");
    bar.hidden = current.pause;
    bar.value = count;
  }
  show.onclick = () => {
    preview.hidden = !preview.hidden;
    updatePreview();
  };

  // Keep the original text areas as the single source for import, bulk edits and profiles.
  function editor(id, glyph) {
    const field = q(id), group = field.closest(".field");
    const title = group.querySelector("label"), info = group.firstElementChild;
    const heading = el("div", "listHeading"), tags = el("div", "tags");
    const edit = button("edit", "editList"), add = button("plus", "addEntry");
    const addText = el("span");
    add.append(addText);
    heading.append(icon(glyph), title, edit, add);
    const form = el("form", "addForm"), input = el("input");
    input.type = "text";
    input.autocomplete = "off";
    input.required = true;
    const submit = el("button", "primary");
    submit.type = "submit";
    form.append(input, submit);
    form.hidden = info.hidden = field.hidden = true;
    group.replaceChildren(heading, tags, form, info, field);
    group.classList.toggle("exceptions", id === "keep");
    edit.setAttribute("aria-controls", id);
    function expand(bulk, single) {
      field.hidden = info.hidden = !bulk;
      tags.hidden = bulk;
      form.hidden = !single;
      edit.setAttribute("aria-expanded", String(bulk));
      add.setAttribute("aria-expanded", String(single));
      add.firstChild.replaceWith(icon(single ? "x" : "plus"));
      addText.textContent = single ? tr("Anuluj", "Cancel") : tr("Dodaj", "Add");
      label(add, addText.textContent + " · " + title.textContent.trim());
    }
    function close() {
      input.value = "";
      expand(false, false);
      add.focus();
    }
    edit.onclick = () => {
      expand(field.hidden, false);
      if (!field.hidden) field.focus();
    };
    add.onclick = () => {
      if (!form.hidden) return close();
      expand(false, true);
      input.focus();
    };
    form.onkeydown = e => { if (e.key === "Escape") close(); };
    let pending = false;
    async function commit(value) {
      if (pending) return false;
      const previous = field.value;
      pending = submit.disabled = true;
      field.value = value;
      try {
        if (await save()) return true;
        if (field.value === value) field.value = previous;
        return false;
      } finally {
        pending = submit.disabled = false;
      }
    }
    form.onsubmit = async e => {
      e.preventDefault();
      const raw = input.value.trim();
      const items = (id === "titles" || id === "keep") ? [...titlePhrases(raw).values()] : [raw];
      const existing = new Set(lines(field.value));
      const fresh = items.filter(s => s && !existing.has(norm(s)));
      if (!fresh.length) return status(tr("Brak nowych wpisów", "No new entries"));
      if (await commit([...rows(field.value), ...fresh].join("\n"))) close();
    };
    let rendered;
    return () => {
      const name = title.textContent.trim();
      const key = [field.value, name].join("\n");
      if (rendered === key) return;
      rendered = key;
      label(edit, tr("Edytuj listę", "Edit list") + " · " + name);
      input.setAttribute("aria-label", name);
      input.placeholder = field.placeholder.split("\n")[0];
      submit.textContent = tr("Dodaj", "Add");
      expand(!field.hidden, !form.hidden);
      const values = rows(field.value);
      tags.replaceChildren(...values.map((text, index) => {
        const tag = el("span", "entry", text), remove = button("x", "removeEntry");
        label(remove, tr("Usuń", "Remove") + " · " + text);
        remove.onclick = async () => {
          if (field.value + "\n" + name !== key) return;
          if (await commit(values.filter((_, n) => n !== index).join("\n"))) {
            const remaining = tags.querySelectorAll("button");
            (remaining[index] || remaining[index - 1] || add).focus();
          }
        };
        tag.append(remove);
        return tag;
      }));
      if (!values.length) tags.append(el("span", "emptyList", tr("Brak wpisów", "No entries")));
    };
  }
  const editors = [editor("stores", "store"), editor("titles", "words"),
    editor("users", "profiles"), editor("keep", "shield")];
  const note = q("lists").querySelector("p");
  const version = document.querySelector("header small");
  document.querySelector("footer").prepend(version);
  return {
    refresh(config) {
      current = config;
      note.textContent = tr("Wielkość liter i polskie znaki nie mają znaczenia. Wyjątki mają pierwszeństwo.",
        "Case and Polish accents are ignored. Exceptions take priority.");
      nav.setAttribute("aria-label", tr("Ustawienia", "Settings"));
      updateMode();
      updatePreview();
      for (const refresh of editors) refresh();
    },
  };
}
