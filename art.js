// Pulso — generated cover art and icons (inline SVG, no remote images).
window.PULSO_ART = (() => {
  const ICON = {
    swim: '<path d="M2 16c2 0 2-1.5 4-1.5S8 16 10 16s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/><path d="M2 20c2 0 2-1.5 4-1.5S8 20 10 20s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/><circle cx="17" cy="6.5" r="2"/><path d="M5 12l5-4 3 2.5 3-2"/>',
    kettle: '<path d="M8.5 9.5a3.5 3.5 0 1 1 7 0"/><path d="M7.6 9.5h8.8"/><circle cx="12" cy="15" r="5.5"/>',
    yoga: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7.5v5.5"/><path d="M5.5 9.5c2 1.6 4.2 2.3 6.5 2.3s4.5-.7 6.5-2.3"/><path d="M5 19c3-2.2 5-3 7-3s4 .8 7 3"/><path d="M8 19.5h8"/>',
    barre: '<path d="M2.5 8.5h19"/><path d="M5 8.5V21M19 8.5V21"/><circle cx="12" cy="4" r="1.6"/><path d="M12 6v6l-2.5 6M12 12l2.5 6"/>',
    climb: '<path d="M3 20.5 9.5 9l4 6.5 3-4.5 4.5 9.5z"/><circle cx="6" cy="5" r="1"/><circle cx="17.5" cy="4.5" r="1"/><circle cx="12" cy="3" r="1"/>',
    box: '<path d="M7 3.5h6.5a4.5 4.5 0 0 1 4.5 4.5v4a5 5 0 0 1-5 5H9.5A3.5 3.5 0 0 1 6 13.5v-9a1 1 0 0 1 1-1z"/><path d="M6 9.5h5.5"/><path d="M8.5 17v3.5h7V17"/>',
    bike: '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9.5 9h5.5l3.5 7.5"/><path d="M9.5 9l3.5 7.5H5.5"/><path d="M13.5 5.5H17"/><path d="M15 5.5 15 9"/>',
    spa: '<path d="M8 3c-1.2 2 1.2 3 0 5M12 2c-1.2 2 1.2 3 0 5M16 3c-1.2 2 1.2 3 0 5"/><path d="M3.5 12.5h17a8.5 8.5 0 0 1-17 0z"/>',
    dance: '<path d="M9 18V5.5l11-2v12.5"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M9 9.5l11-2"/>',
    padel: '<ellipse cx="10" cy="9" rx="6" ry="6.5"/><path d="M14 13.8 19.5 20"/><circle cx="7.8" cy="7" r=".6"/><circle cx="11" cy="6.5" r=".6"/><circle cx="9" cy="10" r=".6"/><circle cx="12.2" cy="10" r=".6"/><circle cx="19.5" cy="5" r="1.7"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    martial: '<path d="M2 10.5h20v3.2H2z"/><path d="M10.6 13.7 8 21M13.4 13.7 16 21"/><path d="M10 10.5 12 8.5l2 2"/>',
    cryo: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.5 12 5.5l2.5-2M9.5 20.5 12 18.5l2.5 2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  };
  const PAL = {
    swim: ['#0d3b5e', '#1fa2c7'], kettle: ['#3a1716', '#c8452c'], yoga: ['#33244f', '#c27ba0'],
    barre: ['#4d2234', '#e48b88'], climb: ['#26331f', '#d4873a'], box: ['#1b1b29', '#d13b3b'],
    bike: ['#121b2c', '#3d70aa'], spa: ['#21403b', '#8fc4b7'], dance: ['#3c1d46', '#ff7a59'],
    padel: ['#173325', '#4fb070'], dumbbell: ['#20252d', '#7d8c9b'], martial: ['#2a2117', '#bb8a3c'],
    cryo: ['#0c2844', '#8ad1ff'], sun: ['#47260f', '#f2a541'],
  };
  let uid = 0;
  function cover(art, variant = 0) {
    const [a, b] = PAL[art] || PAL.dumbbell;
    const id = 'g' + (uid++);
    const v = variant % 3;
    const circ = [
      '<circle cx="80" cy="30" r="70" fill="#fff" opacity=".07"/><circle cx="330" cy="210" r="110" fill="#000" opacity=".12"/>',
      '<circle cx="320" cy="20" r="90" fill="#fff" opacity=".08"/><circle cx="40" cy="220" r="80" fill="#000" opacity=".15"/>',
      '<rect x="-40" y="120" width="480" height="60" transform="rotate(-14 200 150)" fill="#fff" opacity=".06"/><circle cx="200" cy="-20" r="80" fill="#fff" opacity=".06"/>',
    ][v];
    const pos = [[124, 44, 6.5], [128, 48, 6.2], [121, 41, 6.6]][v];
    return `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="240" fill="url(#${id})"/>${circ}<g transform="translate(${pos[0]} ${pos[1]}) scale(${pos[2]})" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".92">${ICON[art] || ICON.dumbbell}</g></svg>`;
  }
  function icon(art, size = 20) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[art] || ICON.dumbbell}</svg>`;
  }
  const UI = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    classes: '<rect x="3.5" y="4.5" width="17" height="16" rx="2"/><path d="M3.5 9.5h17M8 2.5v4M16 2.5v4"/><path d="M8 14h3M8 17h6"/>',
    qr: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM18 14h2.5M14 18v2.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    chev: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
    tag: '<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8" cy="8" r="1.4"/>',
    bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    nav: '<path d="M20.5 3.5 3.5 10.5l7 3 3 7z"/>',
    map: '<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z"/><path d="M9 4.5v13M15 6.5v13"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h0M4 12h0M4 18h0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2M3 12.5h18"/>',
    logout: '<path d="M14 4.5h4.5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H14"/><path d="M10 16.5 5.5 12 10 7.5M5.5 12H15"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
    gift: '<rect x="3.5" y="9.5" width="17" height="11" rx="1.5"/><path d="M2.5 9.5h19v3.5h-19zM12 9.5v11"/><path d="M12 9.5c-2 0-4.5-.6-4.5-2.6a2 2 0 0 1 4-.4zm0 0c2 0 4.5-.6 4.5-2.6a2 2 0 0 0-4-.4z"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    send: '<path d="M4 12 20 4l-6 16-2.5-6.5z"/><path d="M11.5 13.5 20 4"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9.5 17h5v3.5h-5z"/>',
    moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
    flame: '<path d="M12 3c.5 3-1 4.6-2.3 6C8.5 10.4 7.5 11.8 7.5 14a4.5 4.5 0 0 0 9 0c0-1.5-.5-2.7-1.3-3.7-.2 1-.8 1.9-1.6 2.3.3-2.7-.5-6-1.6-9.6z"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  };
  function ui(name, size = 22, extra = '') {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${UI[name]}</svg>`;
  }
  // Filled icons (tab bar style)
  const UIF = {
    home: '<path d="M12 2.6 2.4 10.4c-.5.4-.2 1.1.4 1.1h1.7v8.3c0 .6.5 1.1 1.1 1.1h4.2v-6.2h4.4v6.2h4.2c.6 0 1.1-.5 1.1-1.1v-8.3h1.7c.6 0 .9-.7.4-1.1z"/>',
    pin: '<path fill-rule="evenodd" d="M12 1.8a7.7 7.7 0 0 0-7.7 7.7c0 5.6 6.6 12 7.2 12.6.3.3.7.3 1 0 .6-.6 7.2-7 7.2-12.6A7.7 7.7 0 0 0 12 1.8zm0 10.6a2.9 2.9 0 1 1 0-5.8 2.9 2.9 0 0 1 0 5.8z"/>',
    classes: '<g transform="rotate(18 12 12)"><rect x="9.6" y="1.6" width="4.8" height="2.6" rx=".8"/><path d="M8.9 5.2h6.2l1 2.9v12.6c0 .9-.7 1.6-1.6 1.6H9.5c-.9 0-1.6-.7-1.6-1.6V8.1z"/></g>',
    qr: '<path fill-rule="evenodd" d="M3 4.2C3 3.5 3.5 3 4.2 3h5.6c.7 0 1.2.5 1.2 1.2v5.6c0 .7-.5 1.2-1.2 1.2H4.2C3.5 11 3 10.5 3 9.8zm2.2 1v3.6h3.6V5.2zM13 4.2c0-.7.5-1.2 1.2-1.2h5.6c.7 0 1.2.5 1.2 1.2v5.6c0 .7-.5 1.2-1.2 1.2h-5.6c-.7 0-1.2-.5-1.2-1.2zm2.2 1v3.6h3.6V5.2zM3 14.2c0-.7.5-1.2 1.2-1.2h5.6c.7 0 1.2.5 1.2 1.2v5.6c0 .7-.5 1.2-1.2 1.2H4.2c-.7 0-1.2-.5-1.2-1.2zm2.2 1v3.6h3.6v-3.6z"/><rect x="13" y="13" width="3.4" height="3.4" rx=".6"/><rect x="17.6" y="17.6" width="3.4" height="3.4" rx=".6"/><rect x="17.6" y="13" width="3.4" height="3.4" rx=".6"/><rect x="13" y="17.6" width="3.4" height="3.4" rx=".6"/>',
    spark: '<path d="M11 2.5l2 5.8 5.8 2-5.8 2L11 18.2l-2-5.9-5.8-2 5.8-2z"/><path d="M18.5 14.5l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1z"/>',
    user: '<path fill-rule="evenodd" d="M12 1.8a10.2 10.2 0 1 0 0 20.4 10.2 10.2 0 0 0 0-20.4zm0 3.8a3.7 3.7 0 1 1 0 7.4 3.7 3.7 0 0 1 0-7.4zm0 14.6c-2.6 0-4.9-1.2-6.4-3 1-2 3.5-3.4 6.4-3.4s5.4 1.4 6.4 3.4a8.2 8.2 0 0 1-6.4 3z"/>',
  };
  function uif(name, size = 22) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${UIF[name]}</svg>`;
  }
  // Empty-state & login illustrations (own drawings)
  const ILL = {
    search: `<svg viewBox="0 0 220 170" aria-hidden="true"><path d="M30 95c-8-38 22-75 70-80 48-6 95 12 100 52 6 42-24 85-78 88-52 3-84-22-92-60z" fill="var(--blob)"/><g fill="#fff" stroke="#15171a" stroke-width="3.5"><circle cx="85" cy="85" r="28"/><circle cx="142" cy="85" r="28"/><rect x="104" y="72" width="20" height="14" rx="4"/></g><g fill="none" stroke="#15171a" stroke-width="3.5"><circle cx="85" cy="85" r="15"/><circle cx="142" cy="85" r="15"/></g><circle cx="80" cy="80" r="4" fill="#15171a"/><circle cx="137" cy="80" r="4" fill="#15171a"/></svg>`,
    login: `<svg viewBox="0 0 220 170" aria-hidden="true"><path d="M24 92c-6-40 26-76 76-80 50-4 96 18 98 58 3 44-30 84-84 86-50 2-84-24-90-64z" fill="#9ec5f3"/><g fill="#fff" stroke="#15171a" stroke-width="3.5" stroke-linejoin="round"><path d="M50 50 90 38l40 12 40-12v86l-40 12-40-12-40 12z"/></g><g stroke="#15171a" stroke-width="3"><path d="M90 38v86M130 50v86"/></g><g fill="#15171a"><path d="M70 92s-12-10-12-19a12 12 0 0 1 24 0c0 9-12 19-12 19z"/><path d="M150 78s-10-8-10-16a10 10 0 0 1 20 0c0 8-10 16-10 16z"/></g><circle cx="70" cy="73" r="4" fill="#fff"/><circle cx="150" cy="62" r="3.5" fill="#fff"/></svg>`,
    profile: `<svg viewBox="0 0 220 170" aria-hidden="true"><path d="M26 90c-4-40 30-74 80-78 50-3 92 20 94 60 2 44-32 82-86 84-52 2-84-26-88-66z" fill="#9ec5f3"/><g fill="none" stroke="#15171a" stroke-width="4" stroke-linecap="round"><path d="M62 70v40M158 70v40M50 80v20M170 80v20M62 90h96"/></g><g fill="#fff" stroke="#15171a" stroke-width="3.5"><circle cx="110" cy="50" r="12"/><path d="M92 140c2-18 8-28 18-28s16 10 18 28z"/></g></svg>`,
  };
  return { cover, icon, ui, uif, ILL };
})();
