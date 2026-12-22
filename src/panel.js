"use strict";
(async () => {
  const q = (id) => document.getElementById(id);
  const full = location.pathname.endsWith("/options.html");
  // Safari exposes storage.sync but keeps it local to this device.
  const safari = location.protocol === "safari-web-extension:";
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
  function fill(c) {
    setFields(c, q);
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
      q("stats").textContent = title;
      q("ratio").hidden = q("actions").hidden = q("reasonBox").hidden = true;
      q("ratio").value = 0;
      for (const id of ["deals", "pick", "reasons"]) q(id).replaceChildren();
      q("deals").hidden = q("pick").hidden = true;
      return;
    }
    q("stats").textContent =
      tr(
        "Ukryto " + d.hidden + " z " + d.count + " ofert. Sklepy: ",
        "Hidden " + d.hidden + " of " + d.count + "  ·  Stores: ",
      ) + d.stores.length;
    q("pick").replaceChildren(
      new Option(tr("Wybierz sklep…", "Choose a store…"), ""),
    );
    for (const s of d.stores) q("pick").add(new Option(s, s));
    q("actions").hidden = q("pick").hidden = !d.stores.length;
    q("ratio").hidden = !d.count;
    q("ratio").max = d.count || 1;
    q("ratio").value = d.hidden;
    q("reasonBox").hidden = !d.reasons.length;
    q("reasons").replaceChildren(
      ...(d.hiddenDeals ? d.hiddenDeals.map(x => dealRow(x.id, x.label, x.why)) : d.reasons.map((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        return li;
      })),
    );
    q("deals").replaceChildren(
      new Option(
        tr("Ukryj pojedynczą okazję…", "Hide an individual deal…"),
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
  async function save(imported, importedProfiles) {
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
      const changes = { config: data };
      if (importedProfiles) changes.profiles = importedProfiles;
      await api.storage.local.set(changes);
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
  const separator = /(?<![0-9]),|,(?![0-9])/g;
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
  const settingsLimit = 1_000_000;
  const fullLimit = 10_000_000;
  const format = "pepperfilter-profiles";
  const profiles = async () =>
    (await api.storage.local.get("profiles")).profiles || [];

  const numberField = document.createElement("input");
  numberField.type = "number";
  function checkedSettings(data) {
    const config = validate(data);
    if (("language" in data && !["pl", "en"].includes(data.language)) ||
        ("theme" in data && !["auto", "dark", "light"].includes(data.theme)))
      throw Error("Preferences");
    // A numeric string accepted by Number() can still be cleared by a number input.
    for (const key of ["minimum", "discount", "low", "high"]) {
      if (!config[key]) continue;
      numberField.value = config[key];
      if (!numberField.value) throw Error(key);
    }
    return config;
  }
  function checkedProfiles(list) {
    if (!Array.isArray(list)) throw Error("Profiles");
    const names = new Set();
    return list.map(({ name, data }) => {
      if (typeof name !== "string" || !name.trim() || name !== name.trim() ||
          name.length > q("name").maxLength || /[\r\n]/.test(name) || names.has(name))
        throw Error("Profile name");
      names.add(name);
      return { name, data: checkedSettings(data) };
    });
  }
  function download(data, filename, limit) {
    const file = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    if (file.size > limit)
      return status(tr("Kopia przekracza limit ", "Backup exceeds ") + limit / 1_000_000 + " MB.", true);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    status(tr("Przygotowano plik ", "File ready · ") + filename);
  }
  q("backup").onclick = handle(() =>
    download(validate(read()), "pepperfilter.json", settingsLimit),
  );
  q("backupAll").onclick = handle(async () => {
    const list = checkedProfiles(await profiles());
    download({ format, version: 1, config: checkedSettings(read()), profiles: list },
             "pepperfilter-profiles.json", fullLimit);
  });

  async function importAll(backup) {
    if (backup.format !== format || backup.version !== 1)
      return status(tr("Nieobsługiwany format lub wersja kopii.",
                       "Unsupported backup format or version."), true);
    const config = checkedSettings(backup.config);
    const incoming = checkedProfiles(backup.profiles);
    const existing = await profiles();
    const merged = new Map(existing.map(p => [p.name, p]));
    const dialog = q("importReview");
    const rows = document.createDocumentFragment();
    for (const profile of incoming) {
      const row = document.createElement("li");
      const action = document.createElement("strong");
      action.textContent = merged.has(profile.name) ? tr("Zastąpi obecny", "Replace existing") : tr("Nowy", "New");
      row.append(profile.name, action);
      merged.set(profile.name, profile);
      rows.append(row);
    }
    q("incomingProfiles").replaceChildren(rows);
    q("incomingProfiles").scrollTop = 0;
    q("incomingCount").textContent = tr("Profile w pliku · ", "Profiles in file · ") + incoming.length;
    dialog.returnValue = "";
    dialog.showModal();
    await new Promise(resolve => dialog.addEventListener("close", resolve, { once: true }));
    if (dialog.returnValue !== "import") return;
    // Do not overwrite another tab's profile edits while the review was open.
    if (JSON.stringify(await profiles()) !== JSON.stringify(existing))
      return status(tr("Lista profili się zmieniła. Wczytaj plik ponownie.",
                       "Profiles changed. Open the file again."), true);
    const list = [...merged.values()];
    if (await save(config, list)) {
      render(list);
      status(tr("Wczytano kopię. Liczba profili w pliku: ", "Backup imported. Profiles in file: ") + incoming.length);
    }
  }
  q("load").onclick = () => q("file").click();
  q("file").onchange = handle(async () => {
    const f = q("file").files[0];
    q("file").value = "";
    if (!f) return;
    if (f.size > fullLimit)
      return status(tr("Plik przekracza 10 MB.", "File exceeds 10 MB."), true);
    status("");
    const data = JSON.parse(await f.text());
    if (data && typeof data === "object" &&
        ["format", "version", "config", "profiles"].some(key => Object.hasOwn(data, key))) {
      await importAll(data);
    } else {
      if (f.size > settingsLimit)
        return status(tr("Plik ustawień przekracza 1 MB.", "Settings file exceeds 1 MB."), true);
      await replace(data);
    }
  });
  function render(list) {
    const options = document.createDocumentFragment();
    list.forEach(({ name }, i) => options.append(new Option(name, String(i))));
    q("profiles").replaceChildren(options);
    q("restore").disabled = q("remove").disabled = !list.length;
  }
  render(await profiles());
  q("snapshot").onclick = handle(async () => {
    const name = q("name").value.trim(),
      list = await profiles();
    if (!name) return q("name").focus();
    const i = list.findIndex((x) => x.name === name);
    if (i >= 0 && !confirm(tr("Zastąpić profil?", "Replace profile?"))) return;
    list[i < 0 ? list.length : i] = { name, data: validate(read()) };
    await api.storage.local.set({ profiles: list });
    render(list);
    q("profiles").selectedIndex = i < 0 ? list.length - 1 : i;
    status(tr("Zapisano profil", "Profile saved"));
  });
  q("restore").onclick = handle(async () =>
    replace((await profiles())[q("profiles").selectedIndex].data),
  );
  q("remove").onclick = handle(async () => {
    if (!confirm(tr("Usunąć profil?", "Delete profile?"))) return;
    const list = await profiles();
    list.splice(q("profiles").selectedIndex, 1);
    await api.storage.local.set({ profiles: list });
    render(list);
  });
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
