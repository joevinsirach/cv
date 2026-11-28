(() => {
  const p = window.CV.person;
  const ICONS = {
    phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
    mail: "M3 6h18v12H3zM3 7l9 6 9-6",
    web: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9",
    pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  };
  const pretty = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  document.getElementById("name").textContent = p.name;
  document.getElementById("qr").innerHTML = Contact.qrSvg(Contact.vcard(p), `QR code : ajouter ${p.name} aux contacts`);
  document.getElementById("save").addEventListener("click", () => Contact.download(p));

  const entries = [
    { icon: "phone", label: p.phone, href: `tel:${p.phone.replace(/\s/g, "")}` },
    { icon: "mail", label: p.email, href: `mailto:${p.email}` },
    ...p.links.map((url) => ({ icon: "web", label: pretty(url), href: url, external: true })),
    {
      icon: "pin",
      label: `${p.city}, ${p.country}`,
      href: `https://maps.google.com/?q=${encodeURIComponent(`${p.city}, ${p.country}`)}`,
      external: true,
    },
  ];

  const list = document.getElementById("links");
  for (const e of entries) {
    const li = document.createElement("li");
    const a = Object.assign(document.createElement("a"), { className: "btn", href: e.href });
    if (e.external) Object.assign(a, { target: "_blank", rel: "noopener" });
    a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[e.icon]}"/></svg>`;
    a.append(e.label);
    li.appendChild(a);
    list.appendChild(li);
  }

  const share = document.getElementById("share");
  if (navigator.share) {
    share.hidden = false;
    share.addEventListener("click", () =>
      navigator.share({ title: `${p.name} · ${p.company}`, url: location.href }).catch(() => {})
    );
  }
})();
