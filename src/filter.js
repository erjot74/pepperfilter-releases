"use strict";
(() => {
  let config = {},
    rules = {},
    advanced = () => false,
    skipped = new Set(), restored = new Set(),
    ready = false;
  const original = new Map(),
    actions = new WeakMap();
  const tr = (a, b) => (polish(config) ? a : b);
  const compact = (s) => s.replace(/\s+/g, " ").trim();
  function info(card) {
    const link = card.querySelector("a.thread-title,a.js-thread-title");
    if (
      !link ||
      /^\/(dyskusji|discussions|diskussion|feedback|discuss)\//.test(
        link.pathname,
      ) ||
      (link.hasAttribute("href") && link.pathname === location.pathname)
    )
      return;
    const text = (sel) => compact(card.querySelector(sel)?.textContent || "");
    const tags = [
      ...card.querySelectorAll(
        "span.overflow--wrap-off,.vote-temp,.cept-vote-temp,.textBadge,.thread-flag,.thread-local",
      ),
    ].map((e) => compact(e.textContent));
    const tag = (rx) => tags.find((s) => rx.test(s)) || "";
    const temp = tag(/^[−+-]?[\d\s.,]+°$/)
      .replace(/[°\s]/g, "")
      .replace("−", "-")
      .replace(",", ".");
    const discount = tag(/^[-−]\s*\d+(?:[.,]\d+)?\s*%$/)
      .replace(/[-−%\s]/g, "")
      .replace(",", ".");
    const raw = text(".thread-price").replace(/\s/g, "");
    const price = /^\d+(?:[,.]\d{1,2})?(zł|PLN)$/i.test(raw)
      ? Number(raw.replace(/zł|PLN/i, "").replace(",", "."))
      : /^(gratis|zadarmo)$/i.test(raw)
        ? 0
        : NaN;
    const label = compact(link.textContent);
    const number = (card.id.match(/^thread_(\d+)$/) ||
      link.pathname?.match(/-(\d+)\/?$/))?.[1];
    const id =
      number &&
      (location.hostname.endsWith("pepper.pl")
        ? number
        : location.hostname + "#" + number);
    const local =
      text(".thread-local,.cept-local,.thread-location") ||
      tag(/^(lokalnie|lokalna|stacjonarnie|local|lokal)\b/i);
    const merchant = text(
      'a.link.text--b.overflow--wrap-off,a[href*="/promocje/"].link,.cept-merchant-name',
    ) || tag(/^(?:Dostępne w|Zrealizuj na) .+/i)
      .replace(/^(?:Dostępne w|Zrealizuj na) /i, "");
    return {
      link,
      label,
      id,
      store: merchant,
      user: text(
        ".overflow--ellipsis.size--all-xs:not(.overflow--wrap-off)",
      ).replace(/^(dodane przez|posted by|partagé par|gepostet von)\s+/i, ""),
      cat: [
        ...card.querySelectorAll(
          'a[href*="/grupa/"],a[href*="/gruppe/"],a[href*="/groupe/"],a[href*="/tag/"],.thread-category',
        ),
      ].map((e) => norm(e.textContent)),
      local,
      price,
      temp: temp ? Number(temp) : NaN,
      discount: discount ? Number(discount) : NaN,
      expired:
        card.matches(
          '.thread--expired,.thread--type-expired,[data-expired="true"]',
        ) || tag(/^(wygasł[ao]?|zakończon[ae]|expired|abgelaufen|expirée?)$/i),
      sponsored:
        card.matches('.thread--sponsored,[data-sponsored="true"]') ||
        tag(/^(sponsorowan[ae]|sponsored|gesponsert|sponsorisée?)$/i),
    };
  }
  function reason(d) {
    const c = config,
      t = norm(d.label);
    if (c.pause || rules.keep.some((s) => t.includes(s))) return "";
    if (d.id && skipped.has(d.id)) return tr("Wybrana okazja", "Selected deal");
    if (d.id && restored.has(d.id)) return "";
    if (rules.stores.some((s) => norm(d.store).includes(s)))
      return tr("Sklep", "Store") + " · " + d.store;
    if (rules.users.includes(norm(d.user)))
      return tr("Autor", "Author") + " · " + d.user;
    const match = rules.titles.find(({ key }) => t.includes(key));
    if (match)
      return tr(`Fraza w tytule · „${match.phrase}”`, `Title phrase · “${match.phrase}”`);
    if (c.expired && d.expired) return tr("Wygasła", "Expired");
    if (c.sponsored && d.sponsored) return tr("Sponsorowana", "Sponsored");
    if (c.minimum && d.temp < +c.minimum)
      return tr("Temperatura", "Temperature") + " · " + d.temp + "°";
    if ((c.low && d.price < +c.low) || (c.high && d.price > +c.high))
      return tr("Cena", "Price") + " · " + d.price + " zł";
    if (c.discount && d.discount < +c.discount)
      return tr("Rabat", "Discount") + " · " + d.discount + "%";
    if (d.cat.some((x) => rules.categories.some((s) => x.includes(s))))
      return tr("Kategoria", "Category");
    if (
      c.localOnly &&
      d.local &&
      !rules.cities.some((s) => norm(d.local + " " + d.label).includes(s))
    )
      return tr("Lokalna", "Local");
    if (advanced(t, d.label)) return tr("Reguła zaawansowana", "Advanced rule");
    return "";
  }
  function controls(card, d) {
    const prev = actions.get(card);
    const key = JSON.stringify([
      d.store,
      d.user,
      d.id,
      d.label,
      config.language,
    ]);
    if (config.noButtons || config.pause) {
      prev?.host.remove();
      actions.delete(card);
      return;
    }
    // Check again when a lazy-loaded card gets its voting controls.
    const votes = card.querySelector(".threadListCard-header > .vote-box") ||
      card.querySelector(".vote-box");
    const anchor = votes && !votes.closest('button,a,[role="button"]') ? votes : d.link;
    if (prev?.host.isConnected && prev.key === key) {
      if (anchor.nextElementSibling !== prev.host) anchor.after(prev.host);
      return;
    }
    prev?.host.remove();
    const host = document.createElement("span"),
      root = host.attachShadow({ mode: "closed" });
    host.className = "pepperfilter-actions";
    host.style.cssText =
      "display:inline-flex;position:relative;z-index:3;vertical-align:middle;line-height:1";
    const style = document.createElement("style");
    style.textContent = `
      :host{margin:3px 4px 3px 8px;flex:none}
      button{font:600 13px/1.2 system-ui,sans-serif;cursor:pointer;box-sizing:border-box}
      button:focus-visible{outline:3px solid #ffae80;outline-offset:2px}
      .trigger{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;
        border:1.5px solid #ff996f;border-radius:10px;padding:4px 10px 4px 6px;
        background:#303238;color:#fff;box-shadow:0 1px 3px #0003;min-height:36px}
      .trigger:hover,.trigger[aria-expanded=true]{background:#43464e;box-shadow:0 0 0 2px #ff996f66}
      .trigger::after{content:"";width:5px;height:5px;border-right:2px solid #ffad87;
        border-bottom:2px solid #ffad87;transform:translateY(-2px) rotate(45deg);margin-left:2px}
      .trigger[aria-expanded=true]::after{transform:translateY(2px) rotate(225deg)}
      .trigger span{font-weight:700;font-size:14px;letter-spacing:-.3px}
      .trigger span span{color:#ff922e}
      @container (width < 156px){
        .trigger{padding:0;width:36px;justify-content:center}
        .trigger span,.trigger::after{display:none}
      }
      [popover]{position:fixed;inset:auto;margin:0;padding:5px;box-sizing:border-box;
        border:1px solid #747882;background:#303238;color:white;border-radius:12px;
        width:min(216px,calc(100vw - 16px));max-height:calc(100vh - 16px);
        overflow:auto;box-shadow:0 6px 26px #0005}
      [popover] button{display:block;width:100%;border:0;border-radius:7px;
        padding:10px 12px;text-align:left;background:transparent;color:#fff}
      [popover] hr{border:0;border-top:1px solid #585b63;margin:4px 8px}
      [popover] .options{color:#ffbc9b}
      [popover] button:disabled{color:#c5c8cf;cursor:default;font-weight:400}
      [popover] button:hover,[popover] button:focus-visible{background:#4b4e56;color:#ffbc9b}
    `;
    root.append(style);
    const menu = document.createElement("span");
    menu.setAttribute("popover", "auto");
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", "pepperfilter");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "trigger";
    const svgNS = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(svgNS, "svg");
    icon.setAttribute("width", "23");
    icon.setAttribute("height", "23");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    const parts = [
      ["#fff", "M17 6Q21 2.8 17.4 2.5C16 2.5 16 .3 17.6 .4C23 .5 23 5 19 8Z"],
      ["#ff800b", "M1.3 16.4C2 15 5.3 17.5 10 10.1C13.1 4.7 16 4.6 19.2 6.2C24.7 9 21.4 16.9 15.1 20.2C9 23.6 -.2 19.4 1.3 16.4Z"],
      ["#25272b", "M13 11h4.5a1 1 0 0 1 0 2H13a1 1 0 0 1 0-2M11.5 15h5a1 1 0 0 1 0 2h-5a1 1 0 0 1 0-2"]
    ];
    for (const [fill, d] of parts) {
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("fill", fill);
      path.setAttribute("d", d);
      icon.append(path);
    }
    const caption = tr("Filtry", "Filters");
    const labelText = document.createElement("span");
    const accent = document.createElement("span");
    accent.textContent = "filter";
    labelText.append("pepper", accent);
    toggle.append(icon, labelText);
    toggle.title = "pepperfilter · " + caption;
    toggle.setAttribute("aria-label", "pepperfilter · " + caption);
    toggle.setAttribute("aria-expanded", "false");
    let tracking;
    function place() {
      const r = toggle.getBoundingClientRect();
      if (!host.isConnected || r.bottom < 0 || r.top > innerHeight || !r.width) {
        menu.hidePopover();
        return;
      }
      const h = menu.offsetHeight;
      const top = r.bottom + h + 14 <= innerHeight ? r.bottom + 6 : r.top - h - 6;
      menu.style.left = Math.max(8, Math.min(r.left, innerWidth - menu.offsetWidth - 8)) + "px";
      menu.style.top = Math.max(8, Math.min(top, innerHeight - h - 8)) + "px";
    }
    menu.addEventListener("beforetoggle", (event) => {
      const open = event.newState === "open";
      toggle.setAttribute("aria-expanded", String(open));
      tracking?.abort();
      if (open) {
        tracking = new AbortController();
        const opts = {capture:true, passive:true, signal:tracking.signal};
        window.addEventListener("scroll", place, opts);
        window.addEventListener("resize", place, opts);
      }
    });
    toggle.popoverTargetElement = menu;
    toggle.onclick = (e) => {
      e.stopPropagation();
      if (menu.matches(":popover-open")) return;
      requestAnimationFrame(() => { if (menu.matches(":popover-open")) place(); });
    };
    menu.addEventListener("click", e => e.stopPropagation());
    root.append(toggle, menu);
    for (const [key, value, label] of [
      ["skipped", d.id && d.id + " " + d.label, tr("Ukryj", "Hide")],
      ["stores", d.store, tr("Blokuj sklep", "Block store")],
      ["users", d.user, tr("Blokuj autora", "Block author")],
    ]) {
      if (!value && key !== "stores") continue;
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (!value) {
        b.disabled = true;
        b.title = tr("Brak nazwy sklepu na karcie", "No store on this card");
        menu.append(b);
        continue;
      }
      b.title = value;
      b.onclick = async (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!e.isTrusted) return;
        b.disabled = true;
        try {
          if (key === "skipped") {
            const { config: current = {} } = await api.storage.local.get("config");
            const old = rows(current.skipped);
            if (!old.some((x) => norm(x) === norm(value))) old.push(value);
            await api.storage.local.set({
              config: { ...current, restored: withoutDeal(current.restored, d.id), skipped: old.join("\n") },
            });
          } else {
            await blockWithUndo(key, value, tr, { keyboard: e.detail === 0 });
          }
          menu.hidePopover();
        } catch {
          b.textContent = tr("Błąd zapisu", "Save failed");
        } finally {
          b.disabled = false;
        }
      };
      menu.append(b);
    }
    const settings = document.createElement("button");
    settings.type = "button";
    settings.className = "options";
    settings.textContent = tr("Ustawienia", "Settings");
    settings.onclick = async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!e.isTrusted) return;
      try {
        if (await api.runtime.sendMessage("pepperfilter:options")) {
          menu.hidePopover();
          return;
        }
      } catch {
        // A reloaded extension may leave an older content script on the page.
      }
      settings.textContent = tr("Odśwież stronę", "Refresh the page");
    };
    menu.append(document.createElement("hr"), settings);
    anchor.after(host);
    actions.set(card, { key, host });
  }
  function apply() {
    if (!ready) return;
    const hidden = new Set(),
      stores = new Set(),
      deals = [],
      reasons = [], hiddenDeals = [];
    let count = 0;
    for (const card of document.querySelectorAll(
      'article.thread,article[id^="thread_"]',
    )) {
      const d = info(card);
      if (!d) {
        actions.get(card)?.host.remove();
        continue;
      }
      count++;
      if (d.store) stores.add(d.store);
      if (d.id) deals.push({ id: d.id, label: d.label });
      const why = reason(d);
      if (!why) {
        controls(card, d);
        continue;
      }
      hiddenDeals.push({ id: d.id, label: d.label, why });
      reasons.push(why + " — " + d.label);
      hidden.add(card);
      if (!original.has(card))
        original.set(card, [
          card.style.display,
          card.style.getPropertyPriority("display"),
        ]);
      card.style.setProperty("display", "none", "important");
    }
    for (const [card, [old, priority]] of original)
      if (!hidden.has(card)) {
        if (card.style.display === "none")
          card.style.setProperty("display", old, priority);
        original.delete(card);
      }
    return {
      count,
      hidden: hidden.size,
      deals,
      reasons, hiddenDeals,
      stores: [...stores].sort((a, b) => a.localeCompare(b, "pl")),
    };
  }
  function update(c = {}) {
    discardStaleBlock(c);
    config = c;
    rules = Object.fromEntries(
      ["keep", "stores", "users", "categories", "cities"].map((k) => [
        k,
        lines(c[k]),
      ]),
    );
    // Match normalized text, but show the first matching phrase as saved.
    rules.titles = rows(c.titles).map(phrase => ({ phrase, key: norm(phrase) }));
    skipped = new Set(rows(c.skipped).map(dealId));
    restored = new Set(rows(c.restored).map(dealId));
    try {
      advanced = compileAdvanced(c);
    } catch {
      advanced = () => false;
    }
    ready = true;
    apply();
  }
  api.runtime.onMessage.addListener((msg, sender, reply) => {
    if (msg === "stats") {
      reply(apply());
      return;
    }
    if (msg?.type === "pepperfilter:stats" && typeof msg.request === "string") {
      const data = apply();
      // The popup may already be closed when Safari delivers this message.
      if (data) api.runtime.sendMessage({
        type: "pepperfilter:result", request: msg.request, data,
      }).catch(() => {});
      reply(!!data);
    }
  });
  api.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.config) update(changes.config.newValue);
  });
  api.storage.local.get("config").then((data) => {
    if (!ready) update(data.config);
  });
  let timer;
  new MutationObserver((records) => {
    if (
      timer ||
      records.every(
        (r) =>
          r.addedNodes.length &&
          [...r.addedNodes].every(
            (n) => n.className === "pepperfilter-actions",
          ),
      )
    )
      return;
    timer = setTimeout(() => {
      timer = null;
      apply();
    }, 150);
  }).observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["href", "data-expired", "data-sponsored"],
  });
})();
