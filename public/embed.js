/* DnD Namer embed v2 loader.
   Backwards compatible with v1: <script src="https://dndnamer.com/embed.js" data-race="elf" async></script>
   New options: data-culture, data-gender, data-count, data-theme, data-accent, data-picker.
   Lazy-loads the widget iframe near the viewport, reserves height to avoid
   layout shift, auto-resizes from a validated postMessage, and always renders
   the attribution link. Sets no cookies. */
(function () {
  var script = document.currentScript;
  if (!script || script.dataset.dnnEmbedDone) return;
  script.dataset.dnnEmbedDone = "1";

  var ORIGIN = "https://dndnamer.com";
  var slug = String(script.getAttribute("data-culture") || script.getAttribute("data-race") || "elf")
    .toLowerCase().replace(/_/g, "-");
  if (!/^[a-z0-9-]{2,40}$/.test(slug)) slug = "elf";
  var gender = String(script.getAttribute("data-gender") || "neutral").toLowerCase();
  if (["male", "female", "neutral"].indexOf(gender) < 0) gender = "neutral";
  var count = parseInt(script.getAttribute("data-count"), 10);
  if (!(count >= 4 && count <= 24)) count = 12;
  var theme = String(script.getAttribute("data-theme") || "auto").toLowerCase();
  if (["auto", "light", "dark"].indexOf(theme) < 0) theme = "auto";
  var accent = String(script.getAttribute("data-accent") || "");
  if (!/^#[0-9a-fA-F]{6}$/.test(accent)) accent = "";
  var picker = script.getAttribute("data-picker") === "true";
  var id = "dnn-" + Math.random().toString(36).slice(2, 10);

  var params = new URLSearchParams({
    culture: slug, gender: gender, count: String(count),
    theme: theme, picker: picker ? "1" : "0", id: id,
    utm_source: "embed", utm_medium: "widget", utm_campaign: "embed_v2"
  });
  if (accent) params.set("accent", accent);

  var wrap = document.createElement("div");
  wrap.className = "dnn-embed";
  wrap.style.cssText = "max-width:640px;margin:1em 0;font-family:system-ui,sans-serif";

  var frame = document.createElement("iframe");
  frame.title = "Fantasy name generator by DnD Namer";
  frame.setAttribute("aria-label", "Fantasy name generator by DnD Namer");
  frame.loading = "lazy";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.setAttribute("sandbox",
    "allow-scripts allow-same-origin allow-popups allow-top-navigation-by-user-activation");
  // Reserved height before load: no layout shift on the host page.
  var reserved = 150 + Math.ceil(count / 3) * 44 + (picker ? 52 : 0);
  frame.style.cssText = "width:100%;height:" + reserved + "px;border:1px solid #d8d2c4;"
    + "border-radius:12px;display:block;background:transparent";

  var credit = document.createElement("p");
  credit.style.cssText = "margin:.4em 0 0;font-size:.85em";
  var link = document.createElement("a");
  link.href = ORIGIN + "/" + slug + "-name-generator/"
    + "?utm_source=embed&utm_medium=widget&utm_campaign=embed_v2";
  link.textContent = "Names by DnD Namer";
  credit.appendChild(link);

  wrap.appendChild(frame);
  wrap.appendChild(credit);
  script.parentNode.insertBefore(wrap, script);

  // Auto-resize: only accept height messages from this widget frame and origin.
  window.addEventListener("message", function (event) {
    if (event.origin !== ORIGIN || event.source !== frame.contentWindow) return;
    var data = event.data || {};
    if (data.type !== "dndnamer:embed-height" || data.id !== id) return;
    var h = Number(data.height);
    if (h >= 160 && h <= 1200) frame.style.height = Math.ceil(h) + "px";
  });

  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    frame.src = ORIGIN + "/embed/widget/?" + params.toString();
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        io.disconnect();
        load();
      }
    }, { rootMargin: "400px" });
    io.observe(wrap);
  } else {
    load();
  }
})();
