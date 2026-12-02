(() => {
  const CV = window.CV;
  const NS = "http://www.w3.org/2000/svg";

  const MW = 15;
  const BW = 13;
  const SPIKE = 35;
  const PAD = 7;
  const BAND_UP = 28;
  const BAND_DOWN = 15;
  const GAP = 10;
  const LIGHT = [163, 213, 238];
  const DEEP = [62, 168, 223];
  const FONTS = {
    sans: { family: "Archivo", weight: 800, stretch: "125%", style: "normal", size: 20 },
    serif: { family: "Bodoni Moda", weight: 700, stretch: "100%", style: "italic", size: 25 },
    script: { family: "Great Vibes", weight: 400, stretch: "100%", style: "normal", size: 36 },
  };

  const today = new Date();
  const NOW = today.getFullYear() * 12 + today.getMonth();
  const reducedMotion =
    typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = (tag, attrs = {}, parent) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  };
  const toIdx = (s) => {
    const [y, m] = s.split("-").map(Number);
    return y * 12 + m - 1;
  };
  const monthLabel = (i) =>
    new Date(Math.floor(i / 12), i % 12, 1).toLocaleDateString("fr-FR", { month: "short", year: "numeric" });
  const duration = (n) => {
    const y = Math.floor(n / 12);
    const m = n % 12;
    const parts = [];
    if (y) parts.push(`${y} an${y > 1 ? "s" : ""}`);
    if (m) parts.push(`${m} mois`);
    return parts.join(" ");
  };
  const mix = (t) => `rgb(${LIGHT.map((c, i) => Math.round(c + (DEEP[i] - c) * t)).join(",")})`;
  const asArray = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  const overlaps = (a0, a1, b0, b1) => a0 < b1 && b0 < a1;

  const styleWord = (node, f) => {
    node.style.fontFamily = `"${f.family}"`;
    node.style.fontWeight = f.weight;
    node.style.fontStretch = f.stretch;
    node.style.fontStyle = f.style;
    node.style.fontSize = `${f.size}px`;
  };

  const loadRatio = (src) =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve([src, img.naturalWidth / img.naturalHeight]);
      img.onerror = () => resolve([src, 3]);
      img.src = src;
    });

  /* Contact */

  function renderContact() {
    const p = CV.person;
    document.querySelectorAll('[data-bind="name"]').forEach((n) => (n.textContent = p.name));

    const qr = document.getElementById("qr");
    qr.href = p.cardUrl;
    qr.setAttribute(
      "aria-label",
      `Carte de visite de ${p.name} (QR code pour ajouter aux contacts)`
    );
    qr.innerHTML = Contact.qrSvg(Contact.vcard(p), `QR code : ajouter ${p.name} aux contacts`);
    const qrSvg = qr.querySelector("svg");
    if (qrSvg) qrSvg.setAttribute("aria-hidden", "true");

    const info = document.getElementById("contact-info");
    const block = (...children) => {
      const para = document.createElement("p");
      children.forEach((c, i) => {
        if (i) para.appendChild(document.createElement("br"));
        para.appendChild(c);
      });
      info.appendChild(para);
    };
    const link = (href, text, attrs = {}) =>
      Object.assign(document.createElement("a"), { href, textContent: text }, attrs);
    const text = (t) => document.createTextNode(t);
    const displayUrl = (url) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

    block(text(p.name));
    block(
      link(`mailto:${p.email}`, p.email),
      link(`tel:${p.phone.replace(/\s/g, "")}`, p.phone),
      ...p.links.map((url) =>
        link(url, displayUrl(url), { target: "_blank", rel: "noopener noreferrer" })
      )
    );
    block(text(`${p.city}, ${p.country.toUpperCase()}`));
  }

  /* Timeline */

  async function renderTimeline() {
    const container = document.getElementById("timeline");
    const tooltip = document.getElementById("tooltip");
    const { start, experiences, collaborations } = CV.timeline;
    const startIdx = toIdx(start);

    const all = [...experiences, ...collaborations];
    const ratios = Object.fromEntries(await Promise.all([...new Set(all.flatMap((i) => asArray(i.logo)))].map(loadRatio)));
    await Promise.all(Object.values(FONTS).map((f) => document.fonts.load(`${f.style} ${f.weight} ${f.size}px "${f.family}"`)));
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]);

    const measurer = el("svg", { width: 0, height: 0, style: "position:absolute;visibility:hidden" });
    document.body.appendChild(measurer);
    const measure = (str, apply) => {
      const t = el("text", {}, measurer);
      apply(t);
      t.textContent = str;
      const w = t.getComputedTextLength();
      t.remove();
      return w;
    };

    const prepare = (item, side, id) => {
      const s = toIdx(item.start);
      const e = item.end ? toIdx(item.end) : NOW;
      const parts = [];
      const logos = asArray(item.logo);
      const heights = asArray(item.logoHeight);
      if (logos.length) {
        logos.forEach((src, i) => {
          const h = heights[i] ?? heights[0] ?? 28;
          parts.push({ type: "img", src, h, w: h * ratios[src] });
        });
      } else {
        const f = FONTS[item.font] || FONTS.sans;
        parts.push({ type: "word", text: item.name, f, h: f.size * 0.75, w: measure(item.name, (t) => styleWord(t, f)) });
      }
      if (item.note) {
        parts.push({ type: "note", text: item.note, h: 13, w: measure(item.note, (t) => t.setAttribute("class", "tl-note")) });
      }
      const labelW = parts.reduce((sum, p) => sum + p.w, 0) + GAP * (parts.length - 1);
      const labelH = Math.max(...parts.map((p) => p.h));
      return { ...item, id, side, s, e, parts, labelW, labelH, spike: Math.max(SPIKE, labelH + 2 * PAD) };
    };

    // The label sits in the notch beside the first (longer) bar, PAD away from every bar.
    const geometry = (it, level) => {
      const x0 = it.s * MW;
      const x1 = (it.e + 1) * MW;
      const lx = x0 + MW + PAD;
      return {
        bars: [
          { x0, x1: x0 + MW, d: level + it.spike },
          { x0: x0 + MW, x1, d: level },
        ],
        label: { x0: lx - PAD, x1: lx + it.labelW + PAD, d0: level, d1: level + it.spike + PAD },
      };
    };

    const collides = (g, placed) =>
      placed.some(({ geo }) => {
        const barHitsLabel = (bars, label) =>
          bars.some((b) => b.x1 > b.x0 && overlaps(b.x0, b.x1, label.x0, label.x1) && b.d > label.d0);
        return (
          barHitsLabel(g.bars, geo.label) ||
          barHitsLabel(geo.bars, g.label) ||
          (overlaps(g.label.x0, g.label.x1, geo.label.x0, geo.label.x1) &&
            overlaps(g.label.d0, g.label.d1, geo.label.d0, geo.label.d1))
        );
      });

    const layout = (items) => {
      const placed = [];
      for (const it of [...items].sort((a, b) => a.s - b.s)) {
        const free = (lvl) => !collides(geometry(it, lvl), placed);
        if (it.level == null || !free(it.level)) {
          const preferred = it.level ?? 340;
          const candidates = [];
          for (let lvl = 45; lvl <= 480; lvl += 5) candidates.push(lvl);
          candidates.sort((a, b) => Math.abs(a - preferred) - Math.abs(b - preferred));
          it.level = candidates.find(free) ?? preferred;
        }
        it.geo = geometry(it, it.level);
        placed.push(it);
      }
      return items;
    };

    let id = 0;
    const above = layout(experiences.map((i) => prepare(i, "above", id++)));
    const below = layout(collaborations.map((i) => prepare(i, "below", id++)));
    const items = [...above, ...below];
    measurer.remove();

    const lastLabel = Math.max(...items.map((i) => Math.ceil(i.geo.label.x1 / MW)));
    const endIdx = Math.max(NOW, ...items.map((i) => i.e), lastLabel) + 1;
    const X = (idx) => (idx - startIdx) * MW;

    const maxUp = Math.max(BAND_UP, ...above.map((i) => i.level + i.spike));
    const maxDown = Math.max(BAND_DOWN + 20, ...below.map((i) => i.level + i.spike + PAD));
    const width = X(endIdx + 1);

    const svg = el("svg", {
      viewBox: `-4 ${-maxUp - 16} ${width + 8} ${maxUp + maxDown + 32}`,
      role: "group",
      "aria-label": "Frise chronologique du parcours et des collaborations",
    });
    container.prepend(svg);

    const barsLayer = el("g", {}, svg);
    const axisLayer = el("g", {}, svg);
    const labelsLayer = el("g", {}, svg);

    const covering = (list, m) => list.filter((i) => m >= i.s && m <= i.e).sort((a, b) => b.s - a.s)[0];
    const shade = (it, m) => mix(Math.sin((Math.PI * (m - it.s + 0.5)) / (it.e - it.s + 1)));

    for (let m = startIdx; m <= endIdx; m++) {
      const a = covering(above, m);
      const b = covering(below, m);
      const x = X(m) + 1;

      const up = a ? (m === a.s ? a.level + a.spike : a.level) : BAND_UP;
      el("rect", { class: "tl-bar", x, y: -up, width: BW, height: up, fill: a ? shade(a, m) : mix(0), "data-item": a ? a.id : "" }, barsLayer);

      const down = b ? (m === b.s ? b.level + b.spike : b.level) : a ? 0 : BAND_DOWN;
      if (down) {
        el("rect", { class: "tl-bar", x, y: 0, width: BW, height: down, fill: b ? shade(b, m) : mix(0), "data-item": b ? b.id : "" }, barsLayer);
      }
    }

    el("line", { class: "tl-axis", x1: 0, x2: width, y1: 0, y2: 0 }, axisLayer);
    for (let m = startIdx; m <= endIdx; m++) {
      if (m % 12 !== 0) continue;
      el("line", { class: "tl-axis", x1: X(m), x2: X(m), y1: -5, y2: 5 }, axisLayer);
      el("text", { class: "tl-year", x: X(m) + 4, y: 16 }, axisLayer).textContent = Math.floor(m / 12);
    }

    for (const it of items) {
      const g = el("g", { class: "tl-item", tabindex: 0, "data-item": it.id }, labelsLayer);
      const edge = it.level + it.spike;
      const isAbove = it.side === "above";

      el("rect", {
        x: X(it.s),
        y: isAbove ? -edge : 0,
        width: Math.max(X(it.e + 1) - X(it.s), MW + PAD + it.labelW),
        height: edge,
        fill: "transparent",
      }, g);

      // Parts hug the outer edge of the notch: top-aligned above the axis, bottom-aligned below.
      const outer = isAbove ? -edge + PAD : edge - PAD;
      const firstH = it.parts[0].h;
      let cx = X(it.s) + MW + PAD;
      for (const p of it.parts) {
        const top = isAbove ? outer : outer - p.h;
        if (p.type === "img") {
          el("image", { href: p.src, x: cx, y: top, width: p.w, height: p.h, "aria-hidden": "true" }, g);
        } else if (p.type === "word") {
          const t = el("text", { class: "tl-word", x: cx, y: top + p.h }, g);
          styleWord(t, p.f);
          t.textContent = p.text;
        } else {
          const y = isAbove ? outer + firstH : outer - firstH + 11;
          el("text", { class: "tl-note", x: cx, y }, g).textContent = p.text;
        }
        cx += p.w + GAP;
      }

      const period =
        it.end && it.e === it.s ? monthLabel(it.s) : `${monthLabel(it.s)} – ${it.end ? monthLabel(it.e) : "aujourd'hui"}`;
      g.setAttribute("aria-label", `${it.name}, ${period}`);
      it.tooltip = [it.name, `${period} · ${duration(it.e - it.s + 1)}`, it.note && it.note.replace(/[()]/g, "")].filter(Boolean);
    }

    const showTooltip = (it, x, y) => {
      tooltip.replaceChildren();
      it.tooltip.forEach((line, i) => {
        if (i) tooltip.appendChild(document.createElement("br"));
        tooltip.appendChild(i ? document.createTextNode(line) : Object.assign(document.createElement("strong"), { textContent: line }));
      });
      tooltip.hidden = false;

      const margin = 10;
      const offset = 14;
      const { width, height } = tooltip.getBoundingClientRect();
      const left = Math.min(Math.max(x - width / 2, margin), window.innerWidth - width - margin);
      let top = y - height - offset;
      if (top < margin) top = y + offset + 8;
      top = Math.min(top, window.innerHeight - height - margin);
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    };
    const setActive = (it) => {
      container.classList.toggle("is-hovering", !!it);
      container.querySelectorAll("[data-item]").forEach((n) => {
        const on = !!it && n.dataset.item === String(it.id);
        n.classList.toggle("is-active", on);
        if (n.classList.contains("tl-item")) {
          if (on) n.setAttribute("aria-describedby", "tooltip");
          else n.removeAttribute("aria-describedby");
        }
      });
      if (!it) tooltip.hidden = true;
    };
    const hide = () => setActive(null);
    window.addEventListener("scroll", hide, { passive: true });
    container.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("beforeprint", hide);

    labelsLayer.querySelectorAll(".tl-item").forEach((g) => {
      const it = items.find((i) => String(i.id) === g.dataset.item);
      g.addEventListener("pointerenter", () => setActive(it));
      g.addEventListener("pointermove", (e) => showTooltip(it, e.clientX, e.clientY));
      g.addEventListener("pointerleave", () => setActive(null));
      g.addEventListener("focus", () => {
        setActive(it);
        g.scrollIntoView({
          inline: "nearest",
          block: "nearest",
          behavior: reducedMotion ? "auto" : "smooth",
        });
        const r = g.getBoundingClientRect();
        showTooltip(it, r.left + r.width / 2, r.top);
      });
      g.addEventListener("blur", () => setActive(null));
    });

    const list = document.getElementById("timeline-list");
    for (const it of [...items].sort((a, b) => a.s - b.s)) {
      const li = document.createElement("li");
      li.textContent = it.tooltip.join(", ");
      list.appendChild(li);
    }

    const jumpToNow = () => {
      container.scrollLeft = container.scrollWidth;
    };
    jumpToNow();
    requestAnimationFrame(jumpToNow);
  }

  /* Radar */

  function renderRadar() {
    const host = document.getElementById("radar");
    const data = CV.software;
    const cx = 512;
    const cy = 300;
    const R = 188;
    const n = data.length;
    const angle = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const point = (i, r) => [cx + Math.cos(angle(i)) * r, cy + Math.sin(angle(i)) * r];
    const poly = (fn) => data.map((d, i) => fn(d, i).map((v) => v.toFixed(1)).join(",")).join(" ");

    const svg = el("svg", { viewBox: "110 40 804 540", role: "img", "aria-label": "Niveau de maîtrise des logiciels" }, host);
    const radarList = document.getElementById("radar-list");
    const filter = el("filter", { id: "soft", x: "-20%", y: "-20%", width: "140%", height: "140%" }, el("defs", {}, svg));
    el("feGaussianBlur", { stdDeviation: 3.5 }, filter);

    const shapes = el("g", { filter: "url(#soft)" }, svg);
    el("polygon", { class: "radar__outer", points: poly((d, i) => point(i, R)) }, shapes);
    const inner = el("g", { class: "radar__inner" }, shapes);
    inner.style.transformOrigin = `${cx}px ${cy}px`;
    el("polygon", { points: poly((d, i) => point(i, R * d.level)) }, inner);
    data.forEach((d, i) => {
      const [x, y] = point(i, R * d.level);
      el("line", { class: "radar__spoke", x1: cx, y1: cy, x2: x, y2: y }, inner);
    });

    data.forEach((d, i) => {
      const [x, y] = point(i, R * (1.18 + 0.52 * Math.abs(Math.cos(angle(i)))));
      const t = el("text", { x, y, "text-anchor": "middle" }, svg);
      el("tspan", { class: "radar__cat", x, dy: 0 }, t).textContent = d.name;
      d.tools.forEach((tool, j) => {
        el("tspan", { class: "radar__tool", x, dy: j ? 13 : 24 }, t).textContent = tool;
      });
      el("title", {}, t).textContent = `${d.name} : ${Math.round(d.level * 100)} %`;
      if (radarList) {
        const li = document.createElement("li");
        li.textContent = `${d.name} (${Math.round(d.level * 100)} %) : ${d.tools.join(", ")}`;
        radarList.appendChild(li);
      }
    });

    const revealRadar = () => host.classList.add("is-visible");
    if (reducedMotion) {
      revealRadar();
    } else {
      const io = new IntersectionObserver(
        (entries) => entries.forEach((e) => e.isIntersecting && (revealRadar(), io.disconnect())),
        { threshold: 0.35 }
      );
      io.observe(host);
    }
    window.addEventListener("beforeprint", revealRadar);
    if (typeof matchMedia === "function") {
      matchMedia("print").addEventListener("change", (e) => e.matches && revealRadar());
    }
  }

  const printBtn = document.querySelector(".topbar__print");
  if (printBtn) printBtn.addEventListener("click", () => window.print());

  renderContact();
  renderRadar();
  renderTimeline();
})();
