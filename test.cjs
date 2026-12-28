const { JSDOM } = require("jsdom"),
  assert = require("node:assert/strict"),
  fs = require("fs");
const card = (title, shop, user, path = "/promocje/abc") =>
  `<article class="thread"><a class="thread-title" href="${path}">${title}</a><a class="link text--b overflow--wrap-off">${shop}</a><span class="overflow--ellipsis size--all-xs">Dodane przez ${user}</span></article>`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function testPageAccess(dir, read) {
  const safari = dir.endsWith("safari");
  const w = new JSDOM(read("panel.html"), {
    url: (safari ? "safari-web-extension" : "https") + "://local/panel.html",
    runScripts: "outside-only",
  }).window;
  const q = id => w.document.getElementById(id);
  const tab = { id: 7, url: "https://www.pepper.pl/search?q=tv" };
  const page = {
    count: 2, hidden: 1, stores: ["Shop"], reasons: ["TCL"],
    deals: [{ id: "1", label: "TV" }],
  };
  let data = page, access = false, writes = 0;
  const checked = [], listeners = new Set();
  const api = w.browser = {
    storage: {
      local: { get: async () => ({ config: {} }), set: async () => { writes++; } },
      onChanged: { addListener() {} },
    },
    runtime: { onMessage: {
      addListener: fn => listeners.add(fn), removeListener: fn => listeners.delete(fn),
    } },
    tabs: {
      query: async () => [tab],
      sendMessage: async () => {
        if (!data) throw Error("No response");
        return data;
      },
    },
    permissions: { contains: async ({ origins }) => {
      checked.push(...origins);
      return access;
    } },
  };
  // Shorten the Safari retry delays without changing the order of callbacks.
  const schedule = w.setTimeout.bind(w);
  w.setTimeout = (fn, ms) => schedule(fn, ms === 180 || ms === 600 ? 0 : ms);
  try {
    await w.eval(read("engine.js") + "\n" + read("panel.js"));
    const check = () => q("checkPage").onclick();
    await check();
    assert.match(q("stats").textContent, /1 z 2/);
    assert(q("pageHint").hidden && q("checkPage").hidden);
    assert.equal(checked.length, 0);
    assert.equal(w.document.body.classList.contains("macPopup"), safari);
    assert.equal(q("reasonBox").open, safari);
    if (safari) {
      assert.equal(q("stats").textContent, "Ukryto 1 z 2 ofert");
      assert.equal(q("storeCount").textContent, "Sklepy: 1");
      assert.equal(q("ratio").style.getPropertyValue("--segments"), "2");
      assert(q("shortcuts").contains(q("pick")) && q("shortcuts").contains(q("deals")));
      q("reasonBox").open = false;
      q("active").checked = false;
      await check();
      assert.equal(q("stats").textContent, "Filtrowanie wstrzymane");
      assert(q("ratio").hidden && q("reasonBox").hidden && !q("storeCount").textContent);
      q("active").checked = true;
      data = { ...page, count: 100 };
      await check();
      assert.equal(q("ratio").style.getPropertyValue("--segments"), "1");
      assert(!q("reasonBox").hidden && !q("reasonBox").open);
    } else {
      assert.match(q("stats").textContent, /Sklepy: 1/);
      assert(!q("storeCount") && !q("shortcuts"));
    }
    data = null;
    await check();
    assert.match(q("stats").textContent, safari ? /Brak dostępu/ : /Sprawdź dostęp/);
    assert.match(q("pageHint").textContent, safari ? /Edytuj witryny/ : /ustawieniach rozszerzenia/);
    assert.deepEqual(checked, safari ? ["https://www.pepper.pl/*"] : []);
    assert(!q("checkPage").hidden && !q("checkPage").disabled);
    assert(q("ratio").hidden && q("reasonBox").hidden && q("actions").hidden);
    for (const id of ["pick", "reasons", "deals"]) assert(!q(id).childElementCount);
    if (safari) {
      assert.equal(q("storeCount").textContent, "");
      access = true;
      await check();
      assert.match(q("stats").textContent, /nie odpowiada/);
      api.permissions.contains = async () => { throw Error("Unavailable"); };
      await check();
      assert.match(q("stats").textContent, /Sprawdź dostęp/);
    }
    delete api.permissions;
    delete tab.url;
    await check();
    assert.match(q("pageHint").textContent, /Masz już otwarte Pepper.pl/);
    tab.url = "https://www.pepper.pl.example.org/";
    await check();
    assert(q("pageHint").hidden && q("checkPage").hidden);
    tab.url = "https://pepper.pl/";
    q("language").value = "en";
    await check();
    assert.match(q("stats").textContent, /Check access/);
    data = { count: 0, hidden: 0, stores: [], reasons: [], deals: [] };
    await check();
    assert.match(q("stats").textContent, /0 of 0/);
    if (safari) {
      assert(q("ratio").hidden && q("reasonBox").hidden);
      assert.equal(q("storeCount").textContent, "Stores: 0");
      assert.equal(q("pick").options[0].text, "Block a store…");
    }
    assert(q("pageHint").hidden && q("checkPage").hidden);
    assert.equal(listeners.size, 0);
    assert.equal(writes, 0);
  } finally {
    w.close();
  }
}

async function testProfileTabs(dir, read) {
  const safari = dir.endsWith("safari");
  const profile = name => ({ name, data: { titles: name, stores: "", users: "", keep: "" } });
  const home = profile("Dom"), work = profile("Praca"), weekend = profile("Weekend");
  const state = { profiles: [home, work, weekend], config: home.data };
  const listeners = [];
  let writes = 0, notify = false;
  function publish() {
    for (const listener of listeners)
      listener({ profiles: { newValue: structuredClone(state.profiles) } }, "local");
  }
  async function tab() {
    const w = new JSDOM(read("options.html"), {
      url: (safari ? "safari-web-extension" : "https") + "://local/options.html",
      runScripts: "outside-only",
    }).window;
    w[dir.endsWith("firefox") ? "browser" : "chrome"] = { storage: {
      local: {
        get: async () => structuredClone(state),
        set: async changes => {
          Object.assign(state, structuredClone(changes));
          writes++;
          if (notify && changes.profiles) publish();
        },
      },
      onChanged: { addListener: fn => listeners.push(fn) },
    } };
    w.confirm = () => true;
    await w.eval(read("engine.js") + "\n" + read("panel.js"));
    return w;
  }
  const a = await tab(), b = await tab();
  const q = id => b.document.getElementById(id);
  const select = q("profiles");
  select.selectedIndex = 1;
  // A removes Dom before B receives the change notification.
  await a.document.getElementById("remove").onclick();
  assert.equal(select.selectedOptions[0].text, "Praca");
  await q("restore").onclick();
  assert.equal(state.config.titles, "Praca");
  assert.equal(select.options.length, 2);
  let prompt;
  b.confirm = message => { prompt = message; return false; };
  await q("remove").onclick();
  assert.match(prompt, /Praca/);
  assert.equal(writes, 2);
  b.confirm = () => true;
  await q("remove").onclick();
  assert.deepEqual(state.profiles, [weekend]);

  // A stale selection must never fall back to another profile.
  state.profiles = [home, work, weekend];
  publish();
  select.selectedIndex = 1;
  state.profiles = [home, weekend];
  await q("remove").onclick();
  assert.equal(writes, 3);
  assert.equal(select.selectedIndex, -1);
  assert(q("restore").disabled && q("remove").disabled);
  assert.equal(q("status").dataset.error, "true");

  // Once events arrive, preserve the selected name even in the focused tab.
  b.document.hasFocus = () => true;
  select.selectedIndex = 1;
  select.dispatchEvent(new b.Event("change"));
  assert(!q("restore").disabled && !q("remove").disabled);
  assert.equal(q("status").textContent, "");
  a.document.getElementById("profiles").selectedIndex = 0;
  notify = true;
  await a.document.getElementById("remove").onclick();
  assert.equal(select.options.length, 1);
  assert.equal(select.selectedOptions[0].text, "Weekend");
  state.profiles = [work];
  publish();
  assert.equal(select.selectedIndex, -1);
  assert(q("restore").disabled && q("remove").disabled);
  await q("restore").onclick();
  assert.equal(writes, 4);
  a.close();
  b.close();
}

async function testSafariPopup(read) {
  // Use classic script elements: separate eval calls hide global redeclarations.
  const errors = [], changes = [], replies = new Set();
  let requests = 0, onMessage, sendResult;
  function load(page, name, runtime) {
    const w = new JSDOM(page, {
      url: name === "filter" ? "https://www.pepper.pl/" : "safari-web-extension://local/panel.html",
      runScripts: "dangerously",
    }).window;
    w.addEventListener("error", event => {
      errors.push(event.message);
      event.preventDefault();
    });
    w.browser = {
      storage: {
        local: { get: async () => ({ config: { titles: "TCL" } }) },
        onChanged: { addListener: fn => changes.push(fn) },
      },
      runtime,
      tabs: {
        query: async () => [{ id: 7 }],
        sendMessage: async (id, msg) => {
          requests++;
          if (msg === "stats") return undefined; // Safari dropped the first reply.
          onMessage(msg, {}, () => {});
        },
      },
    };
    for (let i = 0; i < 2; i++) {
      for (const script of ["engine", name]) {
        const node = w.document.createElement("script");
        node.textContent = read(script + ".js");
        w.document.body.append(node);
      }
    }
    return w;
  }
  const result = new Promise(resolve => { sendResult = resolve; });
  const page = load(card("TCL", "Shop", "a") + card("LG", "Shop", "b"), "filter", {
    onMessage: { addListener: fn => { onMessage = fn; } },
    sendMessage: async msg => {
      for (const receive of replies) {
        const other = { ...msg, data: { ...msg.data, count: 99 } };
        receive(other, { tab: { id: 8 } });
        receive({ ...other, request: "old" }, { tab: { id: 7 } });
        receive(msg, { tab: { id: 7 } });
      }
      sendResult();
    },
  });
  const popup = load(read("panel.html"), "panel", {
    onMessage: { addListener: fn => replies.add(fn), removeListener: fn => replies.delete(fn) },
  });
  try {
    assert.deepEqual(errors, []);
    let timeout;
    try {
      await Promise.race([result, new Promise((_, reject) => {
        timeout = setTimeout(() => reject(Error("Missing Safari stats retry")), 2000);
      })]);
    } finally {
      clearTimeout(timeout);
    }
    assert.equal(changes.length, 2);
    assert.equal(requests, 2);
    assert.equal(replies.size, 0);
    assert.equal(page.document.querySelectorAll(".pepperfilter-actions").length, 1);
    assert.match(popup.document.getElementById("stats").textContent, /1 z 2/);
    assert.match(popup.document.getElementById("reasons").textContent, /TCL/);
  } finally {
    popup.close();
    page.close();
  }
}

async function testSafariSettings(read) {
  const w = new JSDOM(read("options.html"), {
    url: "safari-web-extension://local/options.html", runScripts: "outside-only",
  }).window;
  const q = id => w.document.getElementById(id);
  let config = { stores: "Allegro", titles: "TCL", keep: "Bravia 9", hideLastMinute: true };
  let fail = false, writes = 0;
  w.browser = { storage: {
    local: {
      get: async () => ({ config, profiles: [] }),
      set: async data => {
        if (fail) throw Error("Storage unavailable");
        writes++;
        config = data.config;
      },
    },
    onChanged: { addListener() {} },
  } };
  await w.eval(read("engine.js") + "\n" + read("panel.js"));
  assert(q("preview").hidden);
  q("showPreview").click();
  assert.equal(q("previewSummary").textContent, "Ukryto 3 z 6 ofert");
  assert.match(q("preview").querySelector("li").textContent, /„TCL”/);
  assert.match(q("preview").textContent, /Temat · Last minute/);
  assert.equal(writes, 0);
  const field = q("titles").closest(".field");
  field.querySelector(".addEntry").click();
  const form = field.querySelector("form");
  form.querySelector("input").value = "tcl, Kawa, 1,5 l, <img>";
  const submit = () => form.onsubmit({ preventDefault() {} });
  fail = true;
  await submit();
  assert.equal(q("titles").value, "TCL");
  assert(!form.hidden);
  fail = false;
  await submit();
  assert.equal(config.titles, "TCL\nKawa\n1,5 l\n<img>");
  assert(!field.querySelector("img"));
  assert.equal(q("preview").querySelectorAll(".filtered").length, 4);
  await field.querySelector(".removeEntry").onclick();
  assert.equal(config.titles, "Kawa\n1,5 l\n<img>");
  assert(!q("preview").querySelector("li:first-child .filtered"));
  field.querySelector(".editList").click();
  assert(!q("titles").hidden);
  q("active").checked = false;
  await q("active").oninput();
  assert(!q("preview").querySelector(".filtered"));
  q("language").value = "en";
  await q("language").oninput();
  assert.equal(q("previewSummary").textContent, "Filtering paused");
  assert.match(field.querySelector(".removeEntry").title, /Remove/);
  q("showPreview").click();
  assert(q("preview").hidden);
  w.close();
}

async function testFailedImport(dir, read) {
  const safari = dir.endsWith("safari");
  const w = new JSDOM(read("options.html"), {
    url: (safari ? "safari-web-extension" : "https") + "://local/options.html",
    runScripts: "outside-only",
  }).window;
  const q = (id) => w.document.getElementById(id);
  const original = { stores: "", users: "", keep: "", titles: "TCL" };
  const backup = { ...original, titles: "Hisense", pause: true, language: "en", theme: "dark" };
  let config = original, fail = true;
  const titlesAtWrite = [];
  w[dir.endsWith("firefox") ? "browser" : "chrome"] = {
    storage: {
      local: {
        get: async () => ({ config, profiles: [{ name: "Test", data: backup }] }),
        set: async (data) => {
          titlesAtWrite.push(q("titles").value);
          if (fail) throw Error("Storage unavailable");
          config = data.config;
        },
      },
      sync: { get: async () => ({ remote: backup }) },
      onChanged: { addListener() {} },
    },
  };
  await w.eval(read("engine.js") + "\n" + read("panel.js"));
  assert(!w.document.body.classList.contains("macPopup"));
  assert.equal(!!q("showPreview"), safari);
  assert(!q("shortcuts") && !q("storeCount"));
  const json = JSON.stringify(backup);
  Object.defineProperty(q("file"), "files", {
    value: [{ size: json.length, text: async () => json }],
  });
  w.confirm = () => true;
  const imports = [q("file").onchange, q("restore").onclick];
  if (!safari) imports.push(q("pull").onclick);
  for (const apply of imports) {
    await apply();
    assert.equal(config, original);
    assert.equal(q("titles").value, "TCL");
    assert.deepEqual(titlesAtWrite.splice(0), ["TCL"]);
    assert.equal(q("active").checked, true);
    assert.equal(q("state").textContent, "Włączone");
    assert.equal(w.document.documentElement.lang, "pl");
    assert(!w.document.body.classList.contains("dark"));
    assert.equal(q("status").textContent, "Błąd zapisu");
  }
  // A later autosave must not silently apply the rejected import.
  fail = false;
  q("expired").checked = true;
  await q("expired").oninput();
  assert.equal(config.expired, true);
  assert.equal(config.titles, "TCL");
  assert.equal(config.pause, false);
  await q("file").onchange();
  assert.equal(config.titles, "Hisense");
  assert.equal(config.expired, false);
  assert.equal(q("titles").value, "Hisense");
  assert.equal(q("active").checked, false);
  assert(w.document.body.classList.contains("dark"));
  assert.equal(q("status").textContent, "Saved");
  w.close();
}

async function test(dir) {
  const read = (f) => fs.readFileSync(dir + "/" + f, "utf8");
  await testProfileTabs(dir, read);
  await testPageAccess(dir, read);
  if (dir.endsWith("safari")) await testSafariPopup(read);
  if (dir.endsWith("safari")) await testSafariSettings(read);
  await testFailedImport(dir, read);
  const runtime = {
    id: "local",
    onMessage: {addListener(fn) { runtime.listener = fn; }},
    openOptionsPage: async () => { runtime.opened = true; }
  };
  require("node:vm").runInNewContext(read("background.js"), {chrome: {runtime}});
  const sender = {id: "local", tab: {}};
  assert.equal(runtime.listener("stats", sender), undefined);
  assert.equal(runtime.listener("pepperfilter:options", {id:"other",tab:{}}), undefined);
  assert(!runtime.opened);
  assert(await new Promise(resolve => runtime.listener("pepperfilter:options", sender, resolve)));
  assert(runtime.opened);
  let config,
    listeners = [],
    send;
  const api = {
    storage: {
      sync: {},
      local: {
        get: async () => ({ config }),
        set: async (o) => {
          config = o.config;
          listeners.forEach((l) =>
            l({ config: { newValue: config } }, "local"),
          );
        },
      },
      onChanged: { addListener: (l) => listeners.push(l) },
    },
    tabs: {
      query: async () => [{ id: 1 }],
      sendMessage: async (id, m) =>
        new Promise((resolve) => send(m, {}, resolve)),
    },
    runtime: { onMessage: { addListener: (l) => (send = l) } },
  };
  function make(html, js) {
    const w = new JSDOM(html, {
      url: js === "panel.js" && dir.endsWith("safari") ? "safari-web-extension://local/panel.html" : "https://www.pepper.pl/",
      runScripts: "outside-only",
    }).window;
    w[dir.endsWith("firefox") ? "browser" : "chrome"] = api;
    w.eval(read("engine.js") + "\n" + read(js));
    return w;
  }
  const tabs = [1, 2].map(() =>
    make(
      card("A", "Allegro", "a") +
        card("Bravia 9", "Allegro", "a") +
        card("ETUI", "B", "c") +
        card("Allegro", "Amazon", "d") +
        card("E", "B", "Żółć") +
        card("etui", "B", "c", "/dyskusji/test"),
      "filter.js",
    ),
  );
  let p = make(read("panel.html"), "panel.js"),
    q = (s) => p.document.querySelector(s);
  await wait(30);
  const check = (s) =>
    tabs.forEach((w) =>
      assert.equal(
        [...w.document.querySelectorAll("article")]
          .map((e) => Number(e.style.display === "none"))
          .join(""),
        s,
      ),
    );
  check("000000");
  // Title separators must not affect stores, author names, IDs or RE2 syntax.
  const submitTerms = async (value) => {
    q("#term").value = value;
    await q("#phrase").onsubmit(new p.Event("submit"));
  };
  await submitTerms(" , \n, ");
  assert.equal(config, undefined);
  await submitTerms(" ETUI,bravia 9, ,\r\n Etui\nBRAVIA   9,");
  assert.equal(config.titles, "ETUI\nbravia 9");
  assert.equal(q("#term").value, "");
  check("011000");
  await submitTerms("etui, Allegro, żółć, ZOLC");
  assert.equal(config.titles, "ETUI\nbravia 9\nAllegro\nżółć");
  check("011100");
  const before = config;
  await submitTerms("etui, allegro");
  assert.equal(config, before);
  q("#titles").value = " etui, bravia 9\nALLEGRO,, ";
  q("#keep").value = "TCL, BRAviA 9\netui";
  await q("#keep").oninput();
  check("000000");
  assert.equal(q("#sync").hidden, dir.endsWith("safari"));
  assert.equal(q("#localOnlyNote").hidden, !dir.endsWith("safari"));
  p.confirm = () => false;
  await q("#split-titles").onclick();
  assert.equal(config.titles, " etui, bravia 9\nALLEGRO,, ");
  p.confirm = () => true;
  await q("#split-titles").onclick();
  check("010100");
  await q("#split-keep").onclick();
  check("000100");
  q("#titles").value = "ETUI, Allegro\n1,5 l";
  await q("#titles").oninput();
  await submitTerms("1,5 l, Allegro, 3,5 mm");
  assert.equal(config.titles, "ETUI, Allegro\n1,5 l\nAllegro\n3,5 mm");
  check("000100");
  await api.storage.local.set({config: {
    titles: ", ,", stores: "Allegro,Amazon", users: "a,c",
    skipped: "12345 TV, TCL", regex: "^ETU[I]{1,2}$"
  }});
  check("001000");
  await api.storage.local.set({ config: {} });
  check("000000");
  q("select").value = "Allegro";
  q("select").onchange();
  q("#titles").value = "etui";
  q("#keep").value = "bravia 9";
  q("#users").value = "zolc";
  await q("#users").oninput();
  check("101010");
  tabs.forEach((w) =>
    w.document.body.insertAdjacentHTML("beforeend", card("X", "Allegro", "d")),
  );
  await wait(280);
  check("1010101");
  assert.match(q("#stats").textContent, /4 z 6/);
  p = make(read("panel.html"), "panel.js");
  await wait(20);
  assert.equal(q("#users").value, "zolc");
  const c = JSON.stringify(config);
  q("#active").checked = false;
  await q("#active").oninput();
  check("0000000");
  p.confirm = () => true;
  Object.defineProperty(q("#file"), "files", {
    value: [{ size: c.length, text: async () => c }],
  });
  await q("#file").onchange();
  check("1010101");
  for (const w of tabs) {
    const a = w.document.querySelectorAll("article")[3];
    a.id = "thread_123456";
    a.insertAdjacentHTML(
      "beforeend",
      '<span class="overflow--wrap-off">−10°</span>',
    );
  }
  q("#minimum").value = "0";
  await q("#minimum").oninput();
  check("1011101");
  q("#minimum").value = "-10";
  await q("#minimum").oninput();
  check("1010101");
  await wait(300);
  q("#deals").value = "123456";
  q("#deals").onchange();
  check("1011101");
  await wait(300);
  assert.match(q("#reasons").textContent, /Wybrana okazja/);
  assert.equal(q("#reasons .dealRow button").textContent, "Przywróć");
  await q("#reasons .dealRow button").onclick();
  check("1010101");
  assert.match(config.restored, /^123456 /);
  assert.equal(config.skipped, "");
  q("#titles").value += "\nAllegro";
  await q("#titles").oninput();
  check("1010101");
  q("#restored").value = "";
  q("#titles").value = "etui";
  q("#skipped").value = "";
  await q("#skipped").oninput();
  check("1010101");

  const sample = tabs[0].document.querySelectorAll("article")[3];
  sample.insertAdjacentHTML(
    "beforeend",
    '<span class="thread-price">1 250,99 zł</span><span class="overflow--wrap-off">5 zł</span><span class="textBadge">-25%</span><a href="/grupa/rtv">Telewizory</a><span class="thread-local">Lokalnie Toruń</span>',
  );
  const set = async (c) => api.storage.local.set({ config: c });
  const testOne = async (c, hidden) => {
    await set(c);
    assert.equal(sample.style.display === "none", hidden, JSON.stringify(c));
  };
  await testOne({ low: "1000", high: "1250.99", discount: "25" }, false);
  await testOne({ high: "1250" }, true);
  await testOne({ low: "1251" }, true);
  await testOne({ discount: "26" }, true);
  await testOne({ categories: "telewizor" }, true);
  assert.equal(q("#hideCars").checked, false);
  q("#categories").value = "telewizor";
  q("#hideCars").checked = true;
  await q("#hideCars").oninput();
  assert.equal(config.hideCars, true);
  assert.equal(config.categories, "telewizor");
  q("#hideMoto").checked = true;
  await q("#hideMoto").oninput();
  assert.equal(q("#hideCars").disabled, true);
  q("#hideMoto").checked = false;
  await q("#hideMoto").oninput();
  assert.equal(q("#hideCars").disabled, false);
  assert.equal(q("#hideCars").checked, true);
  const title = sample.querySelector(".thread-title");
  const category = sample.querySelector('a[href*="/grupa/"]');
  const oldTitle = title.textContent, oldCategory = category.textContent;
  category.textContent = "Samochody";
  await testOne({ hideCars: true }, true);
  await testOne({ hideMoto: true }, true);
  category.textContent = "";
  for (const [key, example, hidden = true] of [
    ["hideCars", "Nowe Audi A5 Limousine (2026) 2.0 TFSI 150 KM S tronic"],
    ["hideCars", "Dywaniki do Audi A5", false],
    ["hideCars", "LEGO Tesla Model 3", false],
    ["hideCars", "Opony zimowe", false],
    ["hideMoto", "Opony zimowe"],
    ["hideTravel", "EGIPT (Marsa Alam) All Inclusive w styczniu!"],
    ["hideTravel", "Last-minute Turcja"],
    ["hideLastMinute", "Egipt LAST MINUTE"],
    ["hideLastMinute", "Loty do Aten", false],
    ["hideGames", "Gra planszowa"],
    ["hideKids", "Pieluchy"],
    ["hideFashion", "Buty męskie"],
    ["hideFood", "Kawa ziarnista"],
  ]) {
    title.textContent = example;
    await testOne({}, false);
    await testOne({ [key]: true }, hidden);
    await testOne({ [key]: true, keep: example }, false);
  }
  title.textContent = oldTitle;
  category.textContent = oldCategory;
  await testOne({ localOnly: true, cities: "Torun" }, false);
  await testOne({ localOnly: true, cities: "Bydgoszcz" }, true);
  await testOne({ logic: "allegro & !smart" }, true);
  await testOne({ logic: "allegro & smart" }, false);
  await testOne({ regex: "^ALL[Ee]gro$" }, true);
  await testOne({ regex: "[invalid" }, false);
  await testOne({ regex: "^All", keep: "ALLEGRO" }, false);
  sample.dataset.sponsored = "true";
  sample.dataset.expired = "true";
  await testOne({ expired: true }, true);
  await testOne({ sponsored: true }, true);
  await testOne({ sponsored: true, pause: true }, false);
  await testOne({ noButtons: true }, false);
  assert(!sample.querySelector(".pepperfilter-actions"));
  await set({});
  const host = sample.querySelector(".thread-title + .pepperfilter-actions");
  assert(host);
  sample.insertAdjacentHTML("afterbegin", '<div class="threadListCard-header"><div class="vote-box"><button>↑</button></div></div>');
  await wait(300);
  assert.equal(sample.querySelector(".vote-box + .pepperfilter-actions"), host);
  assert.equal(sample.querySelectorAll(".pepperfilter-actions").length, 1);
  await testOne({ high: "1" }, true);
  assert.equal(tabs[0].document.querySelector("article").style.display, "");
  assert.equal(
    tabs[0].document.querySelectorAll("article")[5].style.display,
    "",
  );
  sample.querySelector("a.link").outerHTML = '<span class="overflow--wrap-off">Zrealizuj na <span>Sklep ABC</span></span>';
  await testOne({stores:"sklep abc"}, true);
  await testOne({stores:"zrealizuj na"}, false);
  // Match normalized titles, show the original rule in both versions of the stats.
  const titleCard = tabs[1].document.querySelectorAll("article")[1];
  const titleLink = titleCard.querySelector(".thread-title");
  const phraseTestTitle = "Żółte ETUI 1,5 l Samsung, Xiaomi <b>";
  titleLink.textContent = phraseTestTitle;
  titleCard.id = "thread_987";
  async function reasonFor(config) {
    await set(config);
    const stats = await api.tabs.sendMessage(1, "stats");
    const deal = stats.hiddenDeals.find(d => d.id === "987");
    if (deal) assert(stats.reasons.includes(deal.why + " — " + phraseTestTitle));
    return deal?.why;
  }
  const titles = "  Etui  \nzolte\n1,5 l";
  assert.equal(await reasonFor({ titles }), "Fraza w tytule · „Etui”");
  assert.equal(await reasonFor({ titles: "ŻÓŁTE\nETUI" }), "Fraza w tytule · „ŻÓŁTE”");
  assert.equal(await reasonFor({ titles: "zolte" }), "Fraza w tytule · „zolte”");
  assert.equal(await reasonFor({ titles: "1,5 l", language: "en" }), "Title phrase · “1,5 l”");
  assert.equal(await reasonFor({ titles: "Samsung, Xiaomi" }), "Fraza w tytule · „Samsung, Xiaomi”");
  assert.equal(await reasonFor({ titles, stores: "all" }), "Sklep · Allegro");
  assert.equal(await reasonFor({ titles, users: "a" }), "Autor · a");
  assert.equal(await reasonFor({ titles, keep: "żółte" }), undefined);
  assert.equal(await reasonFor({ titles, restored: "987" }), undefined);
  assert.equal(await reasonFor({ titles, pause: true }), undefined);
  assert.equal(await reasonFor({ titles: "<b>" }), "Fraza w tytule · „<b>”");
  const popup = make(read("panel.html"), "panel.js");
  await wait(20);
  const row = popup.document.querySelector("#reasons .dealRow");
  assert.equal(row.querySelector("strong").textContent, "Fraza w tytule · „<b>”");
  assert.equal(row.querySelector("b"), null);
  await row.querySelector("button").onclick();
  assert.equal(titleCard.style.display, "");
  popup.close();
  console.log(dir, "PASS");
}
(async () => {
  await test("dist/firefox");
  await test("dist/chromium");
  await test("dist/safari");
})();
