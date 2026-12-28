"use strict";
(async () => {
  const q = (id) => document.getElementById(id);
  const full = location.pathname.endsWith("/options.html");
  // Safari exposes storage.sync but keeps it local to this device.
  const safari = location.protocol === "safari-web-extension:";
  const macPopup = safari && !full;
  const canSync = !safari && !!api.storage.sync;
  q("sync").hidden = !canSync;
  q("localOnlyNote").hidden = canSync;
  document.body.classList.toggle("full", full);
  // Only a publisher-controlled checkout is permitted. Never use imported settings here.
  const supportLink = "https://buycoffee.to/pepperfilter";
  function configureSupport(value) {
    if (!value) return;
    let url;
    try {
      url = new URL(value);
    } catch {
      return;
    }
    const providers = [
      "buy.stripe.com",
      "paypal.me",
      "www.paypal.me",
      "buycoffee.to",
      "ko-fi.com",
    ];
    if (
      url.protocol !== "https:" ||
      !providers.includes(url.hostname) ||
      url.username ||
      url.password ||
      url.port ||
      url.search ||
      url.hash ||
      !/^\/[A-Za-z0-9._-]+\/?$/.test(url.pathname)
    )
      return;
    if (url.hostname === "buy.stripe.com" && url.pathname.startsWith("/test_")) {
      const label = (element, pl, en) => {
        element.textContent = pl;
        element.dataset.en = en;
      };
      label(q("support"), "Wesprzyj projekt (test)", "Support the project (test)");
      label(q("supportTitle"), "Wpłata testowa", "Test contribution");
      label(
        q("donate").querySelector("p"),
        "Na stronie testowej Stripe możesz wpisać własną kwotę. Pieniądze nie zostaną pobrane. Używaj tylko danych testowych.",
        "Choose an amount in the Stripe sandbox. No money will be charged. Use test data only.",
      );
      label(q("pay"), "Otwórz test Stripe", "Open Stripe test");
    }
    q("support").hidden = false;
    q("pay").href = url.href;
    q("provider").textContent = url.hostname;
    q("support").onclick = () => q("donate").showModal();
    q("back").onclick = () => q("donate").close();
    q("pay").onclick = () => q("donate").close();
  }
  configureSupport(supportLink);
  for (const topic of topics) {
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.id = topic.key;
    const name = document.createElement("span");
    name.dataset.en = topic.en;
    name.textContent = topic.pl;
    if (topic.parent) label.className = "subtopic";
    label.append(box, name);
    q("topicChoices").append(label);
  }
  const links = [...document.querySelectorAll("nav button")];
  function page(section) {
    for (const link of links) {
      const current = link.dataset.section === section;
      link.setAttribute("aria-pressed", String(current));
      q(link.dataset.section).hidden = !current;
    }
  }
  for (const link of links) link.onclick = () => page(link.dataset.section);
  page("lists");
  if (!full) {
    for (const id of ["expired", "sponsored"])
      q("toggles").append(q(id).closest("label"));
    q("single").append(q("deals"));
  }

  if (macPopup) {
    document.body.classList.add("macPopup");
    q("reasonBox").open = true;
    q("term").rows = 1;
    const stores = document.createElement("span");
    stores.id = "storeCount";
    q("stats").after(stores);
    const shortcuts = document.createElement("div");
    shortcuts.id = "shortcuts";
    q("phrase").after(shortcuts);
    shortcuts.append(q("actions"), q("single"));
  }

  const tr = (pl, en) => (q("language").value === "en" ? en : pl);
  const status = (s, err = false) => {
    q("status").textContent = s;
    q("status").dataset.error = String(err);
  };
  const read = (field = q) =>
    Object.fromEntries([
      ...textKeys.map((k) => [k, field(k).value]),
      ...flags.map((k) => [
        k,
        k === "pause" ? !field("active").checked : field(k).checked,
      ]),
      ["theme", field("theme").value],
      ["language", field("language").value],
    ]);
  const separator = /(?<![0-9]),|,(?![0-9])/g;
  const settings = safari && full
    ? mountSafariSettings({ q, tr, save, status, titlePhrases })
    : null;
  function appearance() {
    document.documentElement.lang = q("language").value;
    document.body.classList.toggle(
      "dark",
      q("theme").value === "dark" ||
        (q("theme").value === "auto" &&
          window.matchMedia?.("(prefers-color-scheme: dark)").matches),
    );
    for (const e of document.querySelectorAll("[data-en]")) {
      e.dataset.pl ??= e.textContent;
      e.textContent = tr(e.dataset.pl, e.dataset.en);
    }
    if (macPopup) {
      q("reasonBox").querySelector("summary").textContent = tr("Ukryte okazje", "Hidden deals");
      q("phrase").querySelector("label").textContent = tr("Ukrywaj okazje z frazą w tytule", "Hide title phrases");
      q("term").placeholder = tr("np. LG, OLED", "e.g. LG, OLED");
      q("termHint").textContent = tr("Oddziel frazy przecinkiem lub nową linią.", "Separate phrases with commas or line breaks.");
      q("options").textContent = tr("Ustawienia", "Settings");
      q("pick").setAttribute("aria-label", tr("Zablokuj sklep", "Block a store"));
      q("deals").setAttribute("aria-label", tr("Ukryj okazję", "Hide a deal"));
      q("ratio").setAttribute("aria-label", tr("Ukryte okazje", "Hidden deals"));
      q("storeCount").textContent = "";
    }
    q("state").textContent = q("active").checked
      ? tr("Włączone", "Enabled")
      : tr("Pauza", "Paused");
    q("stats").textContent = full
      ? tr(
          "Ustawienia wspólne dla wszystkich kart.",
          "Settings apply to all tabs.",
        )
      : tr("Sprawdzam połączenie z kartą…", "Checking the current tab…");
  }
  function setFields(c, field) {
    for (const k of textKeys) field(k).value = c[k] || "";
    for (const k of flags) if (k !== "pause") field(k).checked = !!c[k];
    field("active").checked = !c.pause;
    field("theme").value = c.theme || "auto";
    field("language").value = c.language || "pl";
  }
  function showInheritedTopics() {
    for (const {key, parent} of topics) {
      if (!parent) continue;
      const inherited = q(parent).checked;
      q(key).disabled = inherited;
      q(key).indeterminate = inherited;
    }
  }
  function fill(c) {
    setFields(c, q);
    showInheritedTopics();
    appearance();
    lists();
  }
  function dealRow(id, label, why, revoke = false) {
    const li = document.createElement("li");
    li.className = "dealRow";
    const text = document.createElement("div");
    text.textContent = label || id;
    if (why) {
      const reason = document.createElement("strong");
      reason.textContent = why;
      text.append(reason);
    }
    li.append(text);
    if (!id) return li;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = revoke ? tr("Cofnij wyjątek", "Revoke exception") : tr("Przywróć", "Restore");
    button.setAttribute("aria-label", button.textContent + " · " + (label || id));
    button.onclick = async () => {
      button.disabled = true;
      const hidden = q("skipped"), exceptions = q("restored");
      const old = [hidden.value, exceptions.value];
      exceptions.value = withoutDeal(exceptions.value, id);
      if (!revoke) {
        hidden.value = withoutDeal(hidden.value, id);
        exceptions.value = [exceptions.value, (id + " " + label).trim()].filter(Boolean).join("\n");
      }
      if (!(await save())) {
        [hidden.value, exceptions.value] = old;
        button.disabled = false;
        return;
      }
      li.remove();
      status(revoke ? tr("Cofnięto wyjątek", "Exception revoked") : tr("Przywrócono okazję", "Deal restored"));
    };
    li.append(button);
    return li;
  }
  function lists() {
    if (!full) return;
    settings?.refresh(read());
    for (const [prefix, key] of [["manual","skipped"],["exception","restored"]]) {
      const entries = rows(q(key).value);
      q(prefix + "List").hidden = !entries.length;
      q(prefix + "Rows").replaceChildren(...entries.map(row => {
        const id = dealId(row);
        return dealRow(id, row.slice(id.length).trim(), "", key === "restored");
      }));
    }
  }
  // Safari sometimes delivers the request but drops the direct reply.
  function retryStats(tabId) {
    return new Promise(resolve => {
      const request = crypto.randomUUID();
      const finish = data => {
        clearTimeout(timeout);
        api.runtime.onMessage.removeListener(receive);
        resolve(data);
      };
      const receive = (msg, sender) => {
        if (msg?.type === "pepperfilter:result" && msg.request === request &&
            sender.tab?.id === tabId) finish(msg.data);
      };
      const timeout = setTimeout(() => finish(null), 800);
      api.runtime.onMessage.addListener(receive);
      api.tabs.sendMessage(tabId, { type: "pepperfilter:stats", request })
        .catch(() => finish(null));
    });
  }
  // Safari declares both Pepper hosts in host_permissions. A missing URL
  // or a failed message alone does not establish that access was denied.
  async function pageHint(tab) {
    const open = tr("Otwórz listę okazji na Pepper.pl", "Open a deal list on Pepper.pl");
    if (tab?.id == null) return [open];
    const origin = tab.url?.match(/^https:\/\/(?:www\.)?pepper\.pl\//i)?.[0];
    if (tab.url && !origin) return [tr("Otwórz listę okazji", "Open a deal list")];

    let allowed;
    if (safari && api.permissions?.contains) {
      try {
        const hosts = origin ? [origin] : ["https://pepper.pl/", "https://www.pepper.pl/"];
        const results = await Promise.all(hosts.map(host =>
          api.permissions.contains({ origins: [host + "*"] }),
        ));
        if (results.every(value => value === false)) allowed = false;
        else if (origin && results[0] === true) allowed = true;
      } catch {
        // Keep the advice conditional when the browser can't report access.
      }
    }
    if (allowed === true) return [
      tr("Karta Pepper.pl nie odpowiada", "Pepper.pl isn’t responding"),
      tr("Odśwież stronę (⌘R) i ponownie otwórz panel.",
         "Reload the page (⌘R) and reopen the popup."),
    ];
    const title = allowed === false
      ? tr("Brak dostępu do Pepper.pl", "No access to Pepper.pl")
      : origin ? tr("Sprawdź dostęp do Pepper.pl", "Check access to Pepper.pl") : open;
    const steps = safari
      ? tr("W Safari wybierz Ustawienia → Rozszerzenia → pepperfilter → Edytuj witryny. Zezwól na dostęp do Pepper.pl i odśwież stronę (⌘R).",
           "In Safari, go to Settings → Extensions → pepperfilter → Edit Websites. Allow access to Pepper.pl and reload the page (⌘R).")
      : tr("Sprawdź w ustawieniach rozszerzenia, czy pepperfilter ma dostęp do Pepper.pl. Następnie odśwież stronę.",
           "Check that pepperfilter can access Pepper.pl in your extension settings, then reload the page.");
    const prefix = !origin && allowed !== false ? tr("Masz już otwarte Pepper.pl? ", "Already on Pepper.pl? ") : "";
    return [title, prefix + steps];
  }
  let statsRequest = 0;
  async function stats() {
    if (full) return;
    const request = ++statsRequest;
    let d, tab;
    q("checkPage").disabled = true;
    if (!q("pageHint").hidden) q("stats").textContent = tr("Sprawdzam…", "Checking…");
    for (const delay of safari ? [0, 180, 600] : [0]) {
      if (delay) await new Promise(resolve => setTimeout(resolve, delay));
      if (request !== statsRequest) return;
      try {
        tab = undefined;
        [tab] = await api.tabs.query({ currentWindow: true, active: true });
        if (tab?.id == null) continue;
        d = delay ? await retryStats(tab.id) : await api.tabs.sendMessage(tab.id, "stats");
        if (d) break;
      } catch {
        // A tab may be loading or have no content script.
      }
    }
    if (request !== statsRequest) return;
    const [title, hint] = d ? [] : await pageHint(tab);
    if (request !== statsRequest) return;
    q("checkPage").disabled = false;
    q("checkPage").hidden = q("pageHint").hidden = !hint;
    q("pageHint").textContent = hint || "";
    if (!d) {
      if (macPopup) q("storeCount").textContent = "";
      q("stats").textContent = title;
      q("ratio").hidden = q("actions").hidden = q("reasonBox").hidden = true;
      q("ratio").value = 0;
      for (const id of ["deals", "pick", "reasons"]) q(id).replaceChildren();
      q("deals").hidden = q("pick").hidden = true;
      return;
    }
    const paused = macPopup && !q("active").checked;
    if (macPopup) {
      const total = tr(d.count === 1 ? "oferty" : "ofert", d.count === 1 ? "deal" : "deals");
      q("stats").textContent = paused
        ? tr("Filtrowanie wstrzymane", "Filtering paused")
        : tr(`Ukryto ${d.hidden} z ${d.count}`, `Hidden ${d.hidden} of ${d.count}`) + " " + total;
      q("storeCount").textContent = paused ? "" : tr("Sklepy: ", "Stores: ") + d.stores.length;
      // Use a continuous bar when the list is too long for distinct segments.
      q("ratio").style.setProperty("--segments", d.count && d.count <= 30 ? d.count : 1);
    } else {
      q("stats").textContent = tr(
        "Ukryto " + d.hidden + " z " + d.count + " ofert. Sklepy: ",
        "Hidden " + d.hidden + " of " + d.count + "  ·  Stores: ",
      ) + d.stores.length;
    }
    q("pick").replaceChildren(
      new Option(macPopup ? tr("Zablokuj sklep…", "Block a store…") : tr("Wybierz sklep…", "Choose a store…"), ""),
    );
    for (const s of d.stores) q("pick").add(new Option(s, s));
    q("actions").hidden = q("pick").hidden = !d.stores.length;
    q("ratio").hidden = !d.count || paused;
    q("ratio").max = d.count || 1;
    q("ratio").value = d.hidden;
    q("reasonBox").hidden = !d.reasons.length || paused;
    q("reasons").replaceChildren(
      ...(d.hiddenDeals ? d.hiddenDeals.map(x => dealRow(x.id, x.label, x.why)) : d.reasons.map((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        return li;
      })),
    );
    q("deals").replaceChildren(
      new Option(
        macPopup ? tr("Ukryj okazję…", "Hide a deal…") : tr("Ukryj pojedynczą okazję…", "Hide an individual deal…"),
        "",
      ),
    );
    for (const x of d.deals) q("deals").add(new Option(x.label, x.id));
    q("deals").hidden = !d.deals.length;
  }
  const fieldIds = [
    ...textKeys,
    ...flags.filter((k) => k !== "pause"),
    "active",
    "theme",
    "language",
  ];
  let timer;
  async function save(imported) {
    const form = imported ? document.createDocumentFragment() : document;
    const field = (id) => form.getElementById(id);
    if (imported) {
      // Keep input defaults and constraints without exposing unsaved values to autosave.
      for (const id of fieldIds) form.append(q(id).cloneNode(true));
      setFields(imported, field);
    }
    const c = read(field);
    let data;
    try {
      if (form.querySelector("input[type=number]:invalid")) throw Error();
      data = validate(c);
    } catch {
      return status(
        tr(
          "Nie zapisano. Sprawdź progi i reguły RE2.",
          "Not saved. Check limits and RE2 rules.",
        ),
        true,
      );
    }
    if (!imported) {
      q("state").textContent = c.pause
        ? tr("Pauza", "Paused")
        : tr("Włączone", "Enabled");
    }
    try {
      await api.storage.local.set({ config: data });
    } catch {
      return status(tr("Błąd zapisu", "Save failed"), true);
    }
    if (imported) fill(data);
    else lists();
    status(tr("Zapisano", "Saved"));
    clearTimeout(timer);
    timer = setTimeout(stats, 200);
    return true;
  }
  fill((await api.storage.local.get("config")).config || {});
  api.storage.onChanged.addListener((changes, area) => {
    if (
      area === "local" &&
      changes.config &&
      !document.hasFocus() &&
      JSON.stringify(read()) !== JSON.stringify(changes.config.newValue)
    ) {
      fill(changes.config.newValue || {});
      stats();
    }
  });
  q("checkPage").onclick = stats;
  stats();
  if (safari && !full) {
    window.addEventListener("focus", stats);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) stats();
    });
  }
  for (const k of fieldIds) {
    q(k).oninput = () => {
      if (topics.some(t => t.key === k)) showInheritedTopics();
      if (k === "skipped") {
        const ids = new Set(rows(q(k).value).map(dealId));
        q("restored").value = rows(q("restored").value).filter(row => !ids.has(dealId(row))).join("\n");
      }
      if (k === "theme" || k === "language") appearance();
      return save();
    };
  }
  for (const [id, k] of [
    ["deals", "skipped"],
    ["pick", "stores"],
  ]) {
    const select = q(id);
    select.onchange = () => {
      const s = select.value,
        box = q(k);
      if (
        s &&
        !rows(box.value).some((x) =>
          k === "stores" ? norm(x) === norm(s) : x.split(" ")[0] === s,
        )
      ) {
        if (k === "skipped") q("restored").value = withoutDeal(q("restored").value, s);
        box.value = [
          box.value.trim(),
          s + (k === "stores" ? "" : " " + select.selectedOptions[0].text),
        ]
          .filter(Boolean)
          .join("\n");
        save();
      }
      select.selectedIndex = 0;
    };
  }
  // Based on IGI2's PR #2. The persisted format remains one literal per line.
  function titlePhrases(value) {
    const phrases = new Map();
    for (const part of value.replace(separator, "\n").split(/[\r\n]/)) {
      const key = norm(part);
      if (key && !phrases.has(key)) phrases.set(key, part.trim());
    }
    return phrases;
  }
  for (const key of ["titles", "keep"]) {
    q("split-" + key).onclick = async () => {
      const field = q(key);
      const before = field.value;
      const after = before.replace(separator, "\n");
      if (after === before) return status(tr("Brak separatorów", "No separators"));
      if (!confirm(tr("Rozdzielić całą listę po przecinkach? Liczby dziesiętne pozostaną bez zmian.",
                      "Split the entire list at commas? Decimal numbers will stay intact."))) return;
      field.value = after;
      if (!(await save())) field.value = before;
    };
  }
  q("term").onkeydown = (event) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.isComposing) {
      event.preventDefault();
      q("phrase").requestSubmit();
    }
  };
  q("phrase").onsubmit = async (event) => {
    event.preventDefault();
    const additions = titlePhrases(q("term").value);
    if (!additions.size) return q("term").focus();
    const previous = q("titles").value;
    for (const key of lines(previous)) additions.delete(key);
    if (!additions.size) {
      return status(tr("Wszystko jest już na liście", "Already on the list"));
    }
    q("titles").value = [previous, ...additions.values()].filter(Boolean).join("\n");
    if (await save()) {
      q("term").value = "";
      status(additions.size === 1 ? tr("Dodano frazę", "Phrase added") : tr("Dodano frazy", "Phrases added"));
    } else q("titles").value = previous;
  };
  q("options").onclick = async () => {
    try {
      await api.runtime.openOptionsPage();
    } catch {
      await api.tabs.create({ url: api.runtime.getURL("options.html") });
    }
  };
  function handle(fn) {
    return async () => {
      try {
        await fn();
      } catch {
        status(
          tr(
            "Błąd. Sprawdź dane i spróbuj ponownie.",
            "Check your data and try again.",
          ),
          true,
        );
      }
    };
  }
  async function replace(data) {
    const c = validate(data);
    if (
      confirm(tr("Zastąpić bieżące ustawienia?", "Replace current settings?"))
    ) {
      await save(c);
    }
  }
  q("backup").onclick = handle(() => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(validate(read()), null, 2)], {
        type: "application/json",
      }),
    );
    a.download = "pepperfilter.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  });
  q("load").onclick = () => q("file").click();
  q("file").onchange = handle(async () => {
    const f = q("file").files[0];
    q("file").value = "";
    if (!f) return;
    if (f.size > 1000000) throw Error();
    await replace(JSON.parse(await f.text()));
  });
  const profiles = async () =>
    (await api.storage.local.get("profiles")).profiles || [];
  const profileSelect = q("profiles");
  function updateProfileActions() {
    q("restore").disabled = q("remove").disabled = !profileSelect.value;
  }
  const missingProfile = () => tr(
    "Ten profil nie jest już dostępny. Wybierz inny profil.",
    "This profile is no longer available. Choose another profile.",
  );
  profileSelect.onchange = () => {
    updateProfileActions();
    if (q("status").textContent === missingProfile()) status("");
  };
  function render(list, selected = profileSelect.value) {
    // Names are unique. A position can refer to a different profile in another tab.
    const options = document.createDocumentFragment();
    for (const { name } of list) options.append(new Option(name, name));
    profileSelect.replaceChildren(options);
    profileSelect.value = selected;
    updateProfileActions();
    if (selected && !profileSelect.value) status(missingProfile(), true);
  }
  if (full) {
    let changed = false;
    api.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !changes.profiles) return;
      changed = true;
      render(changes.profiles.newValue || []);
    });
    const initial = await profiles();
    if (!changed) render(initial, initial[0]?.name);
  }
  q("snapshot").onclick = handle(async () => {
    const name = q("name").value.trim(),
      list = await profiles();
    if (!name) return q("name").focus();
    const i = list.findIndex((x) => x.name === name);
    if (i >= 0 && !confirm(tr("Zastąpić profil?", "Replace profile?"))) return;
    list[i < 0 ? list.length : i] = { name, data: validate(read()) };
    await api.storage.local.set({ profiles: list });
    render(list, name);
    status(tr("Zapisano profil", "Profile saved"));
  });
  // The storage event may arrive after the click. Resolve the name against fresh data.
  async function runProfileAction(action) {
    const name = profileSelect.value;
    if (!name) return;
    if (action === "remove" && !confirm(tr(`Usunąć profil „${name}”?`, `Delete profile “${name}”?`))) return;
    const list = await profiles();
    if (profileSelect.value !== name) return;
    const index = list.findIndex(p => p.name === name);
    render(list);
    if (index < 0) return;
    if (action === "restore") return replace(list[index].data);
    list.splice(index, 1);
    await api.storage.local.set({ profiles: list });
    render(list, "");
    status(tr("Usunięto profil", "Profile deleted"));
  }
  q("restore").onclick = handle(() => runProfileAction("restore"));
  q("remove").onclick = handle(() => runProfileAction("remove"));
  if (!canSync) return;
  q("push").onclick = handle(async () => {
    const remote = validate(read());
    if (new Blob([JSON.stringify(remote)]).size > 7900)
      return status(
        tr("Użyj eksportu. Limit 7900 B.", "Use export. Limit 7900 B."),
        true,
      );
    if (
      !confirm(
        tr(
          "Wysłać ustawienia wraz z listami do synchronizacji przeglądarki i zastąpić kopię?",
          "Send settings and lists to browser sync and overwrite the copy?",
        ),
      )
    )
      return;
    await api.storage.sync.set({ remote });
    status(tr("Zapisano w pamięci sync", "Saved to sync storage"));
  });
  q("pull").onclick = handle(async () =>
    replace((await api.storage.sync.get("remote")).remote),
  );
  q("clear").onclick = handle(async () => {
    if (confirm(tr("Usunąć kopię z synchronizacji?", "Delete synced copy?"))) {
      await api.storage.sync.remove("remote");
      status(tr("Usunięto kopię", "Copy deleted"));
    }
  });
})();
