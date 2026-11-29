window.Contact = (() => {
  const esc = (v) => String(v).replace(/[\\;,]/g, (c) => `\\${c}`);

  const vcard = (p) =>
    [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${esc(p.lastName)};${esc(p.firstName)};;;`,
      `FN:${esc(p.name)}`,
      p.company && `ORG:${esc(p.company)}`,
      `TEL;TYPE=CELL:${p.phone.replace(/\s/g, "")}`,
      `EMAIL;TYPE=INTERNET:${p.email}`,
      ...p.links.map((url) => `URL:${url}`),
      `ADR;TYPE=WORK:;;;${esc(p.city)};;;${esc(p.country)}`,
      p.cvUrl && `NOTE:CV ${p.cvUrl}`,
      "END:VCARD",
    ]
      .filter(Boolean)
      .join("\r\n");

  const escAttr = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const qrSvg = (text, label) => {
    const qr = qrcode(0, "M");
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
    qr.addData(text, "Byte");
    qr.make();
    const n = qr.getModuleCount();
    let d = "";
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="${escAttr(label)}"><path d="${d}" fill="currentColor"/></svg>`;
  };

  const download = (p) => {
    const blob = new Blob([vcard(p)], { type: "text/vcard;charset=utf-8" });
    const a = Object.assign(document.createElement("a"), {
      href: URL.createObjectURL(blob),
      download: `${p.name.replace(/\s+/g, "-")}.vcf`,
    });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return { vcard, qrSvg, download };
})();
