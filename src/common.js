"use strict";
const api = globalThis.browser ?? globalThis.chrome;
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ł/g, "l")
    .replace(/\s+/g, " ")
    .trim();
const rows = (s) =>
  (s || "")
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
const dealId = (row) => row.split(/\s/)[0];
const withoutDeal = (list, id) => rows(list).filter(row => dealId(row) !== id).join("\n");
const lines = (s) => rows(s).map(norm);
const textKeys = [
  "stores",
  "titles",
  "users",
  "keep",
  "minimum",
  "skipped",
  "restored",
  "low",
  "high",
  "discount",
  "cities",
  "categories",
  "logic",
  "regex",
];
const flags = ["expired", "sponsored", "localOnly", "noButtons", "pause"];
const polish = (c) => c.language !== "en";
function compileAdvanced(c) {
  const logic = lines(c.logic).map((row) =>
    row.split("&").map((s) => s.trim()),
  );
  if (logic.some((parts) => parts.some((x) => !x || x === "!")))
    throw Error("AND");
  const patterns = rows(c.regex);
  if (patterns.length > 30 || patterns.some((r) => r.length > 160))
    throw Error("RE2");
  const re = patterns.map((r) => RE2JS.compile(r, RE2JS.CASE_INSENSITIVE));
  return (title, label) =>
    logic.some((parts) =>
      parts.every((x) =>
        x.startsWith("!")
          ? !title.includes(x.slice(1).trim())
          : title.includes(x),
      ),
    ) || re.some((r) => r.matcher(label).find());
}
function validate(c) {
  if (
    !c ||
    typeof c !== "object" ||
    !["stores", "titles", "users", "keep"].every(
      (k) => typeof c[k] === "string",
    ) ||
    textKeys.some((k) => k in c && typeof c[k] !== "string") ||
    flags.some((k) => k in c && typeof c[k] !== "boolean")
  )
    throw Error("JSON");
  for (const k of ["low", "high", "minimum", "discount"]) {
    if (
      c[k] &&
      (!Number.isFinite(+c[k]) ||
        (k !== "minimum" && +c[k] < 0) ||
        (k === "discount" && +c[k] > 100))
    )
      throw Error(k);
  }
  if (c.low && c.high && +c.low > +c.high) throw Error("min > max");
  compileAdvanced(c);
  return Object.fromEntries(
    [...textKeys, ...flags, "theme", "language"]
      .filter(
        (k) =>
          Object.hasOwn(c, k) &&
          (typeof c[k] === "string" || typeof c[k] === "boolean"),
      )
      .map((k) => [k, c[k]]),
  );
}

// Only the most recent quick block in this view can be undone.
let pendingBlock;
function discardStaleBlock(config) {
  if (pendingBlock && config?.[pendingBlock.key] !== pendingBlock.after)
    pendingBlock.dismiss();
}

async function blockWithUndo(key, value, tr, { anchor, refresh, keyboard } = {}) {
  const { config = {} } = await api.storage.local.get("config");
  const before = config[key];
  if (lines(before).includes(norm(value))) return false;
  const after = before ? before + (before.endsWith("\n") ? "" : "\n") + value : value;
  const next = { ...config, [key]: after };
  await api.storage.local.set({ config: next });
  refresh?.(next);
  showUndo({ key, value, before, after }, tr, { anchor, refresh, keyboard });
  return true;
}

function showUndo({ key, value, before, after }, tr, { anchor, refresh, keyboard }) {
  pendingBlock?.dismiss();

  // The card itself may already be hidden. Keep the notice outside it.
  const host = document.createElement("div");
  host.className = "pepperfilter-undo";
  const root = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = `
    :host{all:initial;display:block;margin-top:10px}
    :host(.floating){position:fixed;z-index:2147483647;left:50%;transform:translateX(-50%);
      bottom:max(18px,env(safe-area-inset-bottom));width:max-content;max-width:calc(100vw - 24px)}
    div{display:flex;align-items:center;gap:8px;padding:10px 8px 10px 14px;
      background:#303238;color:white;border-radius:12px;font:13px/1.35 system-ui,sans-serif}
    :host(.floating) div{box-shadow:0 4px 20px #0004}
    span{min-width:0;max-width:300px;overflow-wrap:anywhere}
    strong{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    button{border:0;border-radius:8px;cursor:pointer;background:#ffad7e;color:#25272b;
      padding:8px 11px;font:600 13px system-ui,sans-serif}
    button:last-child{background:none;color:#fff;font-size:18px;padding:4px 8px}
    button:hover{background:#ffbf99;color:#25272b}
    button:focus-visible{outline:2px solid white;outline-offset:2px}
  `;
  const message = document.createElement("span");
  message.setAttribute("role", "status");
  const name = document.createElement("strong");
  name.textContent = name.title = value;
  const undo = document.createElement("button");
  const close = document.createElement("button");
  undo.type = close.type = "button";
  undo.textContent = tr("Cofnij", "Undo");
  close.textContent = "×";
  close.setAttribute("aria-label", tr("Zamknij", "Dismiss"));
  const bar = document.createElement("div");
  bar.append(message, undo, close);
  root.append(style, bar);
  if (anchor) anchor.after(host);
  else {
    host.classList.add("floating");
    document.body.append(host);
  }
  message.append(key === "stores" ? tr("Zablokowano sklep", "Store blocked")
                                 : tr("Zablokowano autora", "Author blocked"), name);

  let timer;
  function dismiss() {
    clearTimeout(timer);
    host.remove();
    if (pendingBlock?.dismiss === dismiss) pendingBlock = null;
  }
  pendingBlock = { key, after, dismiss };
  function expire() {
    clearTimeout(timer);
    if (host.isConnected && !anchor && !bar.matches(":hover, :focus-within"))
      timer = setTimeout(dismiss, 15000);
  }
  bar.onpointerenter = () => clearTimeout(timer);
  bar.onpointerleave = expire;
  bar.addEventListener("focusin", () => clearTimeout(timer));
  bar.addEventListener("focusout", () => queueMicrotask(expire));
  close.onclick = dismiss;
  undo.onclick = async (event) => {
    if (!event.isTrusted || undo.disabled || !host.isConnected) return;
    undo.disabled = true;
    try {
      // Preserve unrelated changes and never overwrite a manually edited list.
      const { config: current } = await api.storage.local.get("config");
      if (!host.isConnected || current?.[key] !== after) return dismiss();
      const reverted = { ...current, [key]: before };
      if (before === undefined) delete reverted[key];
      await api.storage.local.set({ config: reverted });
      dismiss();
      refresh?.(reverted);
    } catch {
      message.replaceChildren(tr("Błąd zapisu", "Save failed"), name);
      undo.disabled = false;
    }
  };
  if (keyboard) undo.focus({ preventScroll: true });
  expire();
}
