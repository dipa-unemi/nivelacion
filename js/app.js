/* Dashboard del Curso de Nivelación - UNEMI
   Datos: window.NIV_DATA (data/niv-data.js, generado por scripts/exportar_dashboard_2s.py; solo agregados).
   Diseño: componentes de css/tablero.css (dashboards académicos DIPA) + css/niv.css. */
(function () {
  "use strict";
  const R = window.NIV_DATA, MIN = R.minimo, PERS = Object.keys(R.periodos);  // el primero es el periodo inicial
  let D;  // datos comunes + los del periodo elegido
  const ponerPeriodo = p => { st.per = p; D = { ...R, periodo: p, ...R.periodos[p] }; };
  const st = { vista: "general", fac: "", mod: "", car: "" };
  ponerPeriodo(PERS[0]);
  // ------------------------------------------------------------ utilidades
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const n0 = x => x == null ? "—" : Math.round(x).toLocaleString("es-EC");
  const f1 = x => x == null ? "—" : (Math.round(x * 10) / 10).toLocaleString("es-EC", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const f2 = x => x == null ? "—" : x.toLocaleString("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = x => x == null ? "—" : f1(x) + "%";
  const pr = (a, b) => b && a != null ? 100 * a / b : null;
  const U = D.umbral;  // umbral de confidencialidad (scripts/exportar_dashboard_2s.py)
  const SUPR = `<span class="supr" data-tip="Menos de ${U} estudiantes en este grupo: sus resultados no se publican para proteger la confidencialidad.">n &lt; ${U}</span>`;
  const SUPC = `<span class="supr" data-tip="Algún resultado de esta tabla tiene menos de ${U} casos: esta fila no se publica para proteger la confidencialidad.">reservado</span>`;
  const facNom = k => (D.facultades.find(f => f.clave === k) || {}).nombre || k;
  const carNom = c => `${c.car} (${c.mod.toLowerCase()})`;
  const ico = {
    general: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    carrera: '<svg viewBox="0 0 24 24"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>',
    mat: '<svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    dist: '<svg viewBox="0 0 24 24"><path d="M3 21h18"/><rect x="5" y="11" width="3" height="7"/><rect x="11" y="6" width="3" height="12"/><rect x="17" y="14" width="3" height="4"/></svg>',
    users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6"/></svg>',
    apl: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    met: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>',
    idea: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>',
    target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M3 21h18"/><rect x="5" y="11" width="3" height="7"/><rect x="11" y="6" width="3" height="12"/><rect x="17" y="14" width="3" height="4"/></svg>',
    alert: '<svg viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>',
  };
  const VISTAS = [
    { id: "general", n: "", t: "Vista general", i: "general" },
    { id: "carreras", n: "1", t: "Resultados por carrera", i: "carrera" },
    { id: "asig", n: "2", t: "Resultados por asignatura", i: "mat" },
    { id: "escala", n: "3", t: "Escala de valoración", i: "dist" },
    { id: "mat", n: "4", t: "Matrícula y asistencia", i: "users" },
    { id: "comp", n: "5", t: "Test y examen final", i: "apl" },
    { id: "cmp", n: "6", t: "Comparación 1S y 2S", i: "general" },
    { sep: true },
    { id: "met", n: "", t: "Metodología", i: "met" },
  ];
  const info = txt => `<button class="info" type="button" data-tip="${esc(txt)}" aria-label="${esc(txt)}">i</button>`;
  function kpi(lbl, val, foot, icon, tip) {
    return `<div class="kpi"><div class="top"><span class="kico">${ico[icon] || ico.chart}</span><span class="lbl">${lbl}</span>${tip ? info(tip) : ""}</div>
      <div class="mid"><span class="val">${val}</span></div><div class="foot"><span>${foot}</span></div></div>`;
  }
  const panel = (titulo, cuerpo, nota = "", tag = "", tip = "") =>
    `<section class="panel"><div class="ph"><h3>${titulo}</h3>${tag ? `<span class="tag">${tag}</span>` : ""}${tip ? info(tip) : ""}</div>${nota ? `<p class="ph-note">${nota}</p>` : '<div style="height:8px"></div>'}${cuerpo}</section>`;
  const vhead = (icon, titulo, sub) => `<div class="vhead"><span class="ic">${ico[icon]}</span><div><h2>${titulo}</h2>${sub ? `<p>${sub}</p>` : ""}</div></div>`;
  const lectura = items => `<div class="lectura"><h3>${ico.idea} Lectura de los resultados</h3><ul>${items.map(i => `<li>${i}</li>`).join("")}</ul></div>`;
  // ------------------------------------------------------------ selección de datos
  const ambito = (f = st.fac, m = st.mod) => D.ambitos[`${f}|${m}`];
  const carSel = () => D.carreras.find(c => c.id === st.car);
  const carrerasFiltradas = () => D.carreras.filter(c => (!st.fac || c.fac === st.fac) && (!st.mod || c.mod === st.mod));
  const actual = () => carSel() || ambito() || { mat: 0, est: 0, supr: true };
  function etiqueta() {
    const c = carSel();
    if (c) return `${esc(carNom(c))} | ${c.fac}`;
    const p = [st.fac ? facNom(st.fac) : "Todas las facultades"];
    if (st.mod) p.push(`modalidad ${st.mod.toLowerCase()}`);
    return esc(p.join(" | "));
  }
  // ------------------------------------------------------------ filtros
  function llenarCarreras() {
    const fc = $("#fCar"), cs = carrerasFiltradas().slice().sort((a, b) => a.car.localeCompare(b.car));
    fc.innerHTML = '<option value="">Todas las carreras</option>' + cs.map(c => `<option value="${esc(c.id)}">${esc(carNom(c))}</option>`).join("");
    if (st.car && !cs.some(c => c.id === st.car)) st.car = "";
    fc.value = st.car;
  }
  function llenarModalidades() {
    if (!D.modalidades.includes(st.mod)) st.mod = "";
    $("#fMod").innerHTML = '<option value="">Todas las modalidades</option>' + D.modalidades.map(m => `<option>${m}</option>`).join("");
  }
  function initFiltros() {
    $("#fFac").innerHTML = '<option value="">Todas las facultades</option>' + D.facultades.map(f => `<option value="${f.clave}">${f.clave} - ${esc(f.nombre)}</option>`).join("");
    llenarModalidades();
    $("#fPer").innerHTML = PERS.map(p => `<option>${p}</option>`).join("");
    $("#fPer").disabled = false;
    $("#fPer").addEventListener("change", e => { ponerPeriodo(e.target.value); llenarModalidades(); render(); });
    $("#fFac").addEventListener("change", e => { st.fac = e.target.value; render(); });
    $("#fMod").addEventListener("change", e => { st.mod = e.target.value; render(); });
    $("#fCar").addEventListener("change", e => { st.car = e.target.value; render(); });
    $("#nav").innerHTML = VISTAS.map(v => v.sep ? '<li class="nav-sep" aria-hidden="true"></li>' :
      `<li><button type="button" data-v="${v.id}">${ico[v.i]}<span class="num">${v.n}</span><span>${v.t}</span></button></li>`).join("");
    const redibujar = el => { const y = window.scrollY, k = el.dataset.cmp || el.dataset.cmpsel; render(); window.scrollTo(0, y); const n = $(`[data-cmp="${k}"], [data-cmpsel="${k}"]`); if (n) n.focus({ preventScroll: true }); };
    $("#vista").addEventListener("click", e => { const b = e.target.closest("[data-cmp]"); if (b) { const [g, k] = b.dataset.cmp.split(":"); cm[g] = k; redibujar(b); } });
    $("#vista").addEventListener("change", e => { const x = e.target.closest("[data-cmpsel]"); if (x) { cm[x.dataset.cmpsel] = x.value; redibujar(x); } });
    $("#nav").addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (b) { st.vista = b.dataset.v; render(); window.scrollTo(0, 0); } });
    $("#vista").addEventListener("click", e => {
      const c = e.target.closest("[data-car]"), f = e.target.closest("[data-fac]"), m = e.target.closest("[data-mod]");
      if (c) { const x = D.carreras.find(k => k.id === c.dataset.car); if (x) { st.car = x.id; st.fac = x.fac; st.mod = x.mod; if (st.vista === "general") st.vista = "carreras"; render(); window.scrollTo(0, 0); } return; }
      if (f) { st.fac = f.dataset.fac; st.car = ""; render(); return; }
      if (m) { st.mod = m.dataset.mod; st.car = ""; render(); }
    });
    const tip = $("#tip");
    document.addEventListener("mouseover", e => { const x = e.target.closest("[data-tip]"); if (x) { tip.innerHTML = x.dataset.tip.startsWith("<") ? x.dataset.tip : esc(x.dataset.tip); tip.classList.add("on"); } });
    document.addEventListener("mouseout", e => { if (e.target.closest("[data-tip]")) tip.classList.remove("on"); });
    document.addEventListener("mousemove", e => {
      if (!tip.classList.contains("on")) return;
      const w = tip.offsetWidth, h = tip.offsetHeight;
      let x = e.clientX + 14, y = e.clientY + 14;
      if (x + w > innerWidth - 8) x = e.clientX - w - 14;
      if (y + h > innerHeight - 8) y = e.clientY - h - 14;
      tip.style.left = x + "px"; tip.style.top = y + "px";
    });
    document.addEventListener("focusin", e => { const x = e.target.closest("[data-tip]"); if (x) { tip.innerHTML = esc(x.dataset.tip); const r = x.getBoundingClientRect(); tip.style.left = r.right + 8 + "px"; tip.style.top = r.top + "px"; tip.classList.add("on"); } });
    document.addEventListener("focusout", () => tip.classList.remove("on"));
  }
  function leerHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (VISTAS.some(v => v.id === h.get("vista"))) st.vista = h.get("vista");
    if (PERS.includes(h.get("per"))) ponerPeriodo(h.get("per"));
    if (D.facultades.some(f => f.clave === h.get("fac"))) st.fac = h.get("fac");
    if (D.modalidades.includes(h.get("mod"))) st.mod = h.get("mod");
    if (D.carreras.some(c => c.id === h.get("car"))) st.car = h.get("car");
  }
  function render() {
    if (!ambito()) st.mod = "";
    llenarCarreras();
    const q = new URLSearchParams({ vista: st.vista, per: st.per });
    if (st.fac) q.set("fac", st.fac); if (st.mod) q.set("mod", st.mod); if (st.car) q.set("car", st.car);
    if (location.hash.slice(1) !== q.toString()) history.replaceState(null, "", "#" + q.toString());
    $("#fFac").value = st.fac; $("#fMod").value = st.mod; $("#fPer").value = st.per; $("#per").textContent = st.per; $("#corte").textContent = D.corte;
    document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("on", b.dataset.v === st.vista));
    $("#tip").classList.remove("on");
    $("#vista").innerHTML = { general: vGeneral, carreras: vCarreras, asig: vAsig, escala: vEscala, mat: vMat, comp: vComp, cmp: vCmp, met: vMet }[st.vista]();
  }

  // ------------------------------------------------------------ piezas
  const pA = x => x.supr ? null : pr(x.apr, x.mat), pS = x => x.supr ? null : pr(x.sin, x.mat);
  const VACIO = `<div class="empty"><b>Sin datos publicables</b>La selección tiene menos de ${U} estudiantes.</div>`;
  const EXPL = {
    mat: "Matrícula por asignatura: un estudiante inscrito en tres asignaturas cuenta tres veces.",
    apr: `Estado Aprobado en el SGA: calificación final de ${MIN} puntos o más y asistencia mínima del 60% (art. 59 del Reglamento de Admisión y Nivelación).`,
    pa: "Aprobados ÷ matrículas × 100. Ejemplo: 75 aprobados de 100 matrículas = 75%.",
    rep: `Estado Reprobado en el SGA: menos de ${MIN} puntos, asistencia menor al 60% o sin examen final.`,
    sin: "Matrículas reprobadas que no registran examen final. Ya están incluidas en los reprobados.",
    prom: "Promedio de la calificación final sobre 100 puntos, incluidas las matrículas sin examen final.",
  };
  function kpis(x) {
    if (x.supr) return VACIO;
    return `<div class="kpis k5">
      ${kpi("Estudiantes", n0(x.est), `${n0(x.mat)} matrículas por asignatura`, "users", "Estudiantes únicos. " + EXPL.mat)}
      ${kpi("Aprobados", pct(pA(x)), `${n0(x.apr)} matrículas`, "target", EXPL.apr)}
      ${kpi("Reprobados", pct(pr(x.rep, x.mat)), `${n0(x.rep)} matrículas`, "alert", EXPL.rep)}
      ${kpi("Sin examen final", pct(pS(x)), `${n0(x.sin)} matrículas, incluidas en reprobados`, "alert", EXPL.sin)}
      ${kpi("Promedio final", f1(x.prom) + "<small> /100</small>", `${f1(x.prom_con)} con nota de examen`, "chart", EXPL.prom)}
    </div>`;
  }
  const tri = x => `<div class="dual"><i style="width:${pr(x.apr, x.mat)}%;background:var(--alto)"></i><i style="width:${pr(x.rep_con, x.mat)}%;background:var(--bajo)"></i><i style="width:${pr(x.sin, x.mat)}%;background:var(--sinex)"></i></div>`;
  const leyTri = '<div class="legend"><span><i class="box" style="background:var(--alto)"></i>Aprobado</span><span><i class="box" style="background:var(--bajo)"></i>Reprobado con examen final</span><span><i class="box" style="background:var(--sinex)"></i>Reprobado sin examen final</span></div>';
  const tipX = (nom, x) => esc(`<div class="tt">${esc(nom)}</div><div class="r"><b>${pct(pA(x))}</b>&nbsp;<span>aprobado (${n0(x.apr)} de ${n0(x.mat)})</span></div><div class="r"><b>${pct(pr(x.rep_con, x.mat))}</b>&nbsp;<span>reprobado con examen final</span></div><div class="r"><b>${pct(pS(x))}</b>&nbsp;<span>sin examen final</span></div>`);
  function barras(lista, campo) {
    return leyTri + '<div class="hb">' + lista.map(o => `<div class="hrow" ${campo ? `${campo}="${esc(o.key)}"` : ""} ${o.x.supr ? "" : `data-tip="${tipX(o.nom, o.x)}"`}><span class="hl">${esc(o.nom)} <small>${n0(o.x.mat)} matrículas</small></span>
      <span class="hv">${o.x.supr ? SUPR : pct(pA(o.x))}</span><span class="ht3">${o.x.supr ? "" : tri(o.x)}</span></div>`).join("") + "</div>";
  }
  const MINCAR = 30;  // el ranking compara carreras con 30 estudiantes o más
  const ranking = () => carrerasFiltradas().filter(c => !c.supr && !c.cur && c.est >= MINCAR).map(c => ({ c, p: pA(c) })).sort((a, b) => b.p - a.p);
  function resumen(x) {
    if (x.supr) return "";
    const res = `<div class="rs-box"><div class="rs-lbl">Resultado de las matrículas ${info(EXPL.apr + " " + EXPL.rep)}</div>
      <div class="rs-dos"><div><span class="rs-num az">${n0(x.apr)}</span><span class="rs-sub"><b>Aprobados</b> (${MIN} o más)<br>${pct(pA(x))} de las matrículas</span></div>
      <div><span class="rs-num na">${n0(x.rep)}</span><span class="rs-sub"><b>Reprobados</b><br>${pct(pr(x.rep, x.mat))} de las matrículas</span></div></div>
      ${tri(x)}<div class="rs-pie">De los reprobados, ${n0(x.sin)} no tienen examen final (tono naranja claro)</div></div>`;
    const caja = (t, l, tip) => `<div class="rs-box"><div class="rs-lbl">${t} <small>(% de aprobados)</small> ${info(tip)}</div>` + [["az", "Mayor aprobación", l[0]], ["na", "Menor aprobación", l[l.length - 1]]].map(([k, s, o]) =>
      `<div class="rs-item ${k}" ${o.id ? `data-car="${esc(o.id)}"` : ""}><span class="rs-tag ${k}">${s}</span><b>${esc(o.nom)}</b><span class="rs-pct">${pct(o.p)}</span><small>${n0(o.x.apr)} de ${n0(o.x.mat)} matrículas</small></div>`).join("") + "</div>";
    const rk = ranking().map(o => ({ id: o.c.id, nom: carNom(o.c), p: o.p, x: o.c }));
    const des = st.car || rk.length < 2 ? `<div class="rs-box"><div class="rs-lbl">Estudiantes ${info("Estudiantes que aprobaron todas las asignaturas en las que se matricularon.")}</div><div><span class="rs-num az">${n0(x.comp)}</span><span class="rs-sub"><b>aprobaron todas sus asignaturas</b><br>${pct(pr(x.comp, x.est))} de ${n0(x.est)} estudiantes</span></div>
      <div><span class="rs-num na">${n0(x.ning)}</span><span class="rs-sub"><b>sin examen final en ninguna</b><br>${pct(pr(x.ning, x.est))} de los estudiantes</span></div></div>`
      : caja("Resultado por carrera", rk, `Solo se comparan carreras con ${MINCAR} estudiantes o más.`);
    const as = x.asig.filter(a => !a.supr && !a.cur && (st.car || a.est >= MINCAR)).map(a => ({ nom: a.a, p: pA(a), x: a })).sort((a, b) => b.p - a.p);
    return `<section class="panel rs"><div class="ph"><h3>Resultados a primera vista</h3><span class="tag">${D.periodo}</span></div><div class="rs-grid">${res}${des}${as.length > 1 ? caja("Resultado por asignatura", as, st.car ? "Asignaturas de la carrera." : `Solo se comparan asignaturas con ${MINCAR} estudiantes o más.`) : ""}</div></section>`;
  }
  const COL = ["var(--az-1)", "var(--az-3)", "var(--az-5)", "#a9cfe3", "var(--na-2)"];
  function escala(x) {
    if (x.supr) return VACIO;
    const mx = Math.max(...x.escala);
    return `<div class="histo">${D.escala.map((e, i) => `<div class="hcol" data-tip="${esc(`<div class="tt">${e[0]}</div><div class="r"><b>${n0(x.escala[i])}</b>&nbsp;<span>matrículas (${pct(pr(x.escala[i], x.mat))})</span></div>`)}"><b>${pct(pr(x.escala[i], x.mat))}</b><i style="height:${82 * x.escala[i] / mx}%;background:${COL[i]}"></i></div>`).join("")}</div>
      <div class="histo-x">${D.escala.map(e => `<span>${e[0]}<br>${e[1] === e[2] ? e[1] : e[1] + " a " + e[2]}</span>`).join("")}</div>`;
  }
  const COMP = ["Test 1", "Test 2", "Test 3", "Test 4"];
  function componentes(x) {
    if (x.supr) return VACIO;
    return '<div class="hb">' + [...COMP.map((c, i) => [c, x.ntests[i], 10, `${pct(pr(x.cero[i], x.mat))} con cero`]), ["Examen final", x.ex, 60, "matrículas con nota de examen"]].map(([c, v, m, s]) =>
      `<div class="hrow" data-tip="${esc(`<div class="tt">${c}</div><div class="r"><b>${f2(v)}</b>&nbsp;<span>de ${m} puntos en promedio</span></div>`)}"><span class="hl">${c} <small>${s}</small></span><span class="hv">${f1(v)} / ${m}</span><span class="ht"><span class="hf" style="width:${100 * v / m}%;background:${m === 60 ? "var(--na-2)" : "var(--alto)"}"></span></span></div>`).join("") + "</div>";
  }
  const top5 = l => barras(l.map(o => ({ key: o.c.id, nom: carNom(o.c), x: o.c })), "data-car");

  // ------------------------------------------------------------ vistas
  function vGeneral() {
    const x = actual();
    let h = vhead("general", "Vista general del curso de nivelación", `${etiqueta()} | periodo ${D.periodo}`) + resumen(x);
    h += `<div class="aviso-info"><b>Cómo leer</b><span>Los porcentajes se calculan sobre las matrículas por asignatura. Se aprueba con ${MIN} de 100 puntos (cuatro test de 10 y un examen final de 60) y 60% de asistencia. Quien no tiene examen final cuenta como reprobado. Pulse una facultad, una modalidad o una carrera para filtrar todo el tablero.</span></div>` + kpis(x);
    if (x.supr) return h;
    h += `<div class="grid2">${panel("Escala de valoración", escala(x), "Porcentaje de matrículas en cada equivalencia (art. 56).", D.periodo)}${panel("Test y examen final", componentes(x), "Puntaje promedio de cada componente de la calificación.", D.periodo)}</div>`;
    const facs = D.facultades.map(f => ({ key: f.clave, nom: `${f.clave} - ${f.nombre}`, x: ambito(f.clave, st.mod) })).filter(o => o.x);
    const mods = D.modalidades.map(m => ({ key: m, nom: m, x: ambito(st.fac, m) })).filter(o => o.x);
    h += `<div class="grid2">${panel("Resultado por facultad", barras(facs, "data-fac"), `A la derecha, el % de aprobados. ${st.mod ? "Modalidad " + st.mod.toLowerCase() + "." : ""}`, D.periodo)}${panel("Resultado por modalidad", barras(mods, "data-mod"), `A la derecha, el % de aprobados. ${st.fac || "Todas las facultades"}.`, D.periodo)}</div>`;
    const rk = st.car ? [] : ranking();
    if (rk.length >= 10) h += `<div class="grid2">${panel("Carreras con mayor aprobación", top5(rk.slice(0, 5)), `Carreras con ${MINCAR} estudiantes o más.`, D.periodo)}${panel("Carreras con menor aprobación", top5(rk.slice(-5).reverse()), `Carreras con ${MINCAR} estudiantes o más.`, D.periodo)}</div>`;
    return h + lectura(leer(x));
  }
  function leer(x) {
    const li = [`Aprobó el <b>${pct(pA(x))}</b> de las matrículas; reprobó el <b>${pct(pr(x.rep, x.mat))}</b>.`,
      `<b>${n0(x.sin)}</b> de las ${n0(x.rep)} matrículas reprobadas (${pct(pr(x.sin, x.rep))}) no tienen examen final${x.asis ? `; <b>${n0(x.asis)}</b> rindieron el examen, pero no cumplieron el 60% de asistencia` : ""}.`,
      `<b>${n0(x.comp)}</b> de ${n0(x.est)} estudiantes (${pct(pr(x.comp, x.est))}) aprobaron todas sus asignaturas; ${n0(x.ning)} (${pct(pr(x.ning, x.est))}) no tienen examen final en ninguna.`];
    if (x.cero[3] > x.cero[0]) li.push(`Las matrículas con cero pasan de ${pct(pr(x.cero[0], x.mat))} en el Test 1 a ${pct(pr(x.cero[3], x.mat))} en el Test 4.`);
    const otro = PERS.find(p => p !== st.per), y = st.car ? null : R.periodos[otro].ambitos[`${st.fac}|${st.mod}`];
    if (y && !y.supr) li.push(`En el periodo ${otro} reprobó el <b>${pct(pr(y.rep, y.mat))}</b> de ${n0(y.mat)} matrículas; en el ${st.per}, el <b>${pct(pr(x.rep, x.mat))}</b> de ${n0(x.mat)}.`);
    return li;
  }
  const CAB = `<th class="n">Matrículas ${info(EXPL.mat)}</th><th class="n">Aprobados ${info(EXPL.apr)}</th><th class="n">% aprobados ${info(EXPL.pa)}</th><th class="n">Reprobados ${info(EXPL.rep)}</th><th class="n">% reprobados</th><th class="n">% sin examen ${info(EXPL.sin)}</th><th>Resultado</th><th class="n">Promedio ${info(EXPL.prom)}</th>`;
  const celdas = (nom, k) => k.supr ? `<td class="n">${n0(k.mat)}</td><td class="n" colspan="7">${SUPR}</td>` : `<td class="n">${n0(k.mat)}</td><td class="n">${n0(k.apr)}</td><td class="n"><b>${pct(pA(k))}</b></td><td class="n">${n0(k.rep)}</td><td class="n"><b>${pct(pr(k.rep, k.mat))}</b></td><td class="n">${pct(pS(k))}</td><td style="min-width:120px" data-tip="${tipX(nom, k)}">${tri(k)}</td><td class="n">${f1(k.prom)}</td>`;
  const orden = l => l.slice().sort((a, b) => (a.supr ? 1 : 0) - (b.supr ? 1 : 0) || pr(b.rep, b.mat) - pr(a.rep, a.mat));
  const tablaAsig = x => leyTri + `<div class="tbl-wrap"><table class="res"><thead><tr><th>Asignatura</th>${CAB}</tr></thead><tbody>${orden(x.asig).map(a => `<tr><td class="ind">${esc(a.a)}</td>${celdas(a.a, a)}</tr>`).join("")}</tbody></table></div>`;
  function vCarreras() {
    const cs = orden(carrerasFiltradas()), c = carSel();
    let h = vhead("carrera", "Resultados por carrera", `${etiqueta()} | de mayor a menor % de reprobados`);
    if (c) { h += resumen(c) + kpis(c); if (!c.supr) h += panel("Asignaturas de la carrera", tablaAsig(c), "", carNom(c)) + `<div class="grid2">${panel("Escala de valoración", escala(c), "", carNom(c))}${panel("Test y examen final", componentes(c), "", carNom(c))}</div>`; }
    return h + panel(`Carreras (${cs.length})`, leyTri + `<div class="tbl-wrap"><table class="res"><thead><tr><th>Carrera</th><th>Facultad</th><th>Modalidad</th>${CAB}</tr></thead><tbody>${cs.map(k => `<tr data-car="${esc(k.id)}" class="${k.id === st.car ? "sel" : ""}"><td class="ind">${esc(k.car)}</td><td>${k.fac}</td><td>${k.mod}</td>${celdas(carNom(k), k)}</tr>`).join("")}</tbody></table></div>`,
      "Pulse una fila para ver la carrera.", D.periodo);
  }
  function vAsig() {
    const x = actual();
    return vhead("mat", "Resultados por asignatura", `${etiqueta()} | de mayor a menor % de reprobados`) + (x.supr ? VACIO : panel(`Asignaturas (${x.asig.length})`, tablaAsig(x), "Cada asignatura reúne a todas las carreras de la selección.", D.periodo));
  }
  function vEscala() {
    const x = actual(), cs = orden(carrerasFiltradas()).filter(c => !c.supr);
    const fondo = (v, i) => { const t = Math.min(1, v / 60); return `background:${i === 4 ? `rgba(234,125,6,${(.08 + .92 * t).toFixed(2)})` : `rgba(38,71,99,${(.06 + .94 * t).toFixed(2)})`};color:${t > .5 ? "#fff" : "var(--ink)"}`; };
    return vhead("dist", "Escala de valoración", `${etiqueta()} | equivalencias del art. 56 del Reglamento de Admisión y Nivelación`) + panel("Matrículas por equivalencia", escala(x), "Porcentaje sobre el total de matrículas. Reprobado incluye las matrículas sin examen final.", D.periodo)
      + panel("Escala por carrera", `<div class="tbl-wrap"><table class="calor"><thead><tr><th class="rc">Carrera</th>${D.escala.map(e => `<th>${e[0]}</th>`).join("")}</tr></thead><tbody>${cs.map(c => `<tr data-car="${esc(c.id)}"><th class="rc">${esc(c.car)} <small style="color:var(--ink3)">${c.mod.toLowerCase()} | ${c.fac}</small></th>${c.escala.map((v, i) => `<td style="${fondo(pr(v, c.mat), i)}" data-tip="${esc(`<div class="tt">${esc(carNom(c))}</div><div class="r"><b>${n0(v)}</b>&nbsp;<span>matrículas en ${D.escala[i][0]}</span></div>`)}">${pct(pr(v, c.mat))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`, "Más intenso, mayor porcentaje: azul en las equivalencias aprobadas y naranja en Reprobado. Pulse una carrera para verla.", D.periodo);
  }
  function vMat() {
    const x = actual(); let h = vhead("users", "Número de matrícula y asistencia", `${etiqueta()} | registros del SGA`);
    if (x.supr) return h + VACIO;
    const tab = (t, filas) => `<div class="tbl-wrap"><table class="res"><thead><tr><th>${t}</th><th class="n">Matrículas</th><th class="n">% aprobados</th><th class="n">% reprobados</th><th class="n">% sin examen</th></tr></thead><tbody>${filas.map(([n, v]) => `<tr><td>${n}</td>${!v || !v[0] ? `<td class="n">${v ? 0 : SUPR}</td><td class="n" colspan="3">${v ? "-" : SUPR}</td>` : v[1] == null ? `<td class="n">${n0(v[0])}</td><td class="n" colspan="3">${SUPC}</td>` : `<td class="n">${n0(v[0])}</td>` + `<td class="n">${pct(pr(v[1], v[0]))}</td><td class="n"><b>${pct(pr(v[2], v[0]))}</b></td><td class="n">${pct(pr(v[3], v[0]))}</td>`}</tr>`).join("")}</tbody></table></div>`;
    return h + `<div class="grid2">${panel("Resultado por número de matrícula", tab("Matrícula", [["Primera", x.nm[0]], ["Segunda", x.nm[1]], ...(!x.nm[2] || x.nm[2][0] ? [["Tercera o más", x.nm[2]]] : [])]), "Segunda matrícula: el estudiante cursa la asignatura por segunda vez.", D.periodo)}
      ${panel("Resultado según la asistencia", tab("Asistencia", ["Menos de 60%", "60% a 79,9%", "80% a 99,9%", "100%"].map((n, i) => [n, x.asist[i]])), "Con menos del 60% de asistencia la asignatura se reprueba automáticamente (art. 59)." + (st.per === "1S 2026" ? " En este periodo el SGA registra 100% de asistencia en casi todas las matrículas, por lo que no es comparable con el 2S 2026." : ""), D.periodo)}</div>`
      + (x.asis ? lectura([`<b>${n0(x.asis)}</b> matrículas rindieron el examen final y reprobaron por no cumplir el 60% de asistencia.`]) : "");
  }
  function vComp() {
    const x = actual(); let h = vhead("apl", "Test y examen final", `${etiqueta()} | cuatro test de 10 puntos y examen final de 60 (art. 57)`);
    if (x.supr) return h + VACIO;
    h += `<div class="kpis ${x.minmed == null ? "k2" : "k3"}">${kpi("Puntos en los test", f1(x.tests) + "<small> /40</small>", "promedio de los cuatro test", "chart", "Suma de los cuatro test, promedio de todas las matrículas.")}${kpi("Examen final", f1(x.ex) + "<small> /60</small>", "promedio de las matrículas con nota", "target")}${x.minmed == null ? "" : kpi("Tiempo en el examen", f1(x.minmed) + "<small> min</small>", "mediana de los exámenes rendidos en Moodle", "apl", "La mitad de los exámenes se terminó en este tiempo o menos. El máximo fue de 90 minutos en la mayoría de los exámenes y de 60 en el resto.")}</div>`;
    return h + `<div class="grid2">${panel("Puntaje por componente", componentes(x), "La barra muestra la parte del puntaje máximo que se obtuvo en promedio.", D.periodo)}
      ${panel("Resultado según los puntos en los test", `<div class="tbl-wrap"><table class="res"><thead><tr><th>Puntos en los test (sobre 40)</th><th class="n">Matrículas</th><th class="n">% sin examen final</th><th class="n">% aprobados</th></tr></thead><tbody>${x.tb.map((t, i) => !t || !t[0] ? `<tr><td>${D.tb[i]}</td><td class="n">${t ? 0 : SUPR}</td><td class="n">${t ? "-" : SUPR}</td><td class="n">${t ? "-" : SUPR}</td></tr>` : t[1] == null ? `<tr><td>${D.tb[i]}</td><td class="n">${n0(t[0])}</td><td class="n" colspan="2">${SUPC}</td></tr>` : `<tr><td>${D.tb[i]}</td><td class="n">${n0(t[0])}</td><td class="n">${pct(pr(t[2], t[0]))}</td><td class="n"><b>${pct(pr(t[1], t[0]))}</b></td></tr>`).join("")}</tbody></table></div>`, "Los puntos previos anticipan quién llega al examen final y quién aprueba.", D.periodo)}</div>`;
  }
  // ------------------------------------------------------------ comparación 1S y 2S
  const cm = { dim: "car", met: "ap", ord: "mejora" };  // dimensión, indicador y orden elegidos
  const alto = x => pr(x.esc[0] + x.esc[1], x.mat);
  const METR = {
    ap: { t: "% de aprobados", v: x => pr(x.apr, x.mat), u: "%", max: 100, b: 1, d: "Matrículas aprobadas sobre el total de matrículas." },
    alto: { t: "% en Excelente o Muy bueno", v: alto, u: "%", max: 100, b: 1, d: "Matrículas con calificación final de 85 a 100 sobre el total de matrículas." },
    prom: { t: "Promedio final", v: x => x.prom, u: "", max: 100, b: 1, d: "Promedio de la calificación final, sobre 100 puntos." },
    tests: { t: "Puntos en los test", v: x => x.tests, u: "", max: 40, b: 1, d: "Promedio de la suma de los cuatro test, sobre 40 puntos." },
    ex0: { t: "% con examen final en cero", v: x => pr(x.ex0, x.mat), u: "%", max: 100, b: -1, d: "Matrículas con calificación cero en el examen final según el SGA. Aquí un aumento es un retroceso." },
  };
  const signo = v => (v > 0 ? "+" : v < 0 ? "-" : "") + f1(Math.abs(v));
  const r1 = v => Math.round(v * 10) / 10;
  function chip(a, b, m) {
    const v = r1(b - a), k = v === 0 || !m.b ? "ig" : v * m.b > 0 ? "me" : "re";
    return `<span class="dif ${k}">${v > 0 ? "▲" : v < 0 ? "▼" : "="} ${signo(v)}<small>${m.u ? " p. p." : " pts."}</small></span>`;
  }
  const leyPer = (p1, p2) => `<div class="legend"><span><i class="box p1"></i>${p1}</span><span><i class="box p2"></i>${p2}</span></div>`;
  function apilada(x, per) {
    return `<div class="ap-f"><span class="ap-p">${per}</span><div class="ap-b">${x.esc.map((n, i) => { const v = pr(n, x.mat); return `<i style="width:${v}%;background:${COL[i]};color:${i < 3 ? "#fff" : "var(--ink)"}" data-tip="${esc(`<div class="tt">${R.escala[i][0]} | ${per}</div><div class="r"><b>${pct(v)}</b>&nbsp;<span>${n0(n)} de ${n0(x.mat)} matrículas</span></div>`)}">${v >= 7 ? f1(v) + "%" : ""}</i>`; }).join("")}</div></div>`;
  }
  function pesas(l, m, p1, p2) {  // cada fila une el valor del 1S con el del 2S
    return `<div class="ps">${l.map(o => {
      const a = m.v(o.A), b = m.v(o.B), X = v => 100 * v / m.max, k = r1(b - a) * m.b >= 0 ? "me" : "re";
      const tip = esc(`<div class="tt">${esc(o.n)}</div><div class="r"><b>${f1(a)}${m.u}</b>&nbsp;<span>${p1} (${n0(o.A.mat)} matrículas)</span></div><div class="r"><b>${f1(b)}${m.u}</b>&nbsp;<span>${p2} (${n0(o.B.mat)} matrículas)</span></div>`);
      return `<div class="ps-f" ${o.at || ""} data-tip="${tip}"><span class="ps-n">${esc(o.n)}</span><div class="ps-t"><i class="ps-l ${k}" style="left:${Math.min(X(a), X(b))}%;width:${Math.abs(X(b) - X(a))}%"></i><i class="ps-d p1" style="left:${X(a)}%"></i><i class="ps-d p2" style="left:${X(b)}%"></i></div><span class="ps-v">${f1(a)} → <b>${f1(b)}${m.u}</b></span>${chip(a, b, m)}</div>`;
    }).join("")}</div><div class="ps-f ps-eje"><span></span><div class="ps-t">${[0, .25, .5, .75, 1].map(t => `<span style="left:${t * 100}%">${m.max * t}${m.u}</span>`).join("")}</div><span></span><span></span></div>`;
  }
  function mapa(l, m, p1, p2) {  // cada círculo es una carrera; sobre la diagonal, el 2S es más alto
    const W = 620, H = 430, L = 46, T = 14, B = 42, vs = l.flatMap(o => [m.v(o.A), m.v(o.B)]);
    const lo = Math.max(0, Math.floor((Math.min(...vs) - 3) / 10) * 10), hi = Math.min(100, Math.ceil((Math.max(...vs) + 3) / 10) * 10);
    const X = v => L + (v - lo) / (hi - lo) * (W - L - 14), Y = v => H - B - (v - lo) / (hi - lo) * (H - B - T);
    const tk = []; for (let v = lo; v <= hi; v += 10) tk.push(v);
    const s = l.slice().sort((x, y) => (m.v(y.B) - m.v(y.A)) - (m.v(x.B) - m.v(x.A))), et = new Set(s.length > 5 ? [s[0], s[s.length - 1]] : s);
    return `<svg class="mapa" viewBox="0 0 ${W} ${H}" role="img" aria-label="${m.t} por carrera: ${p1} en el eje horizontal y ${p2} en el vertical">
      <polygon points="${X(lo)},${Y(lo)} ${X(lo)},${Y(hi)} ${X(hi)},${Y(hi)}" fill="var(--alto-lt)" opacity=".55"/><polygon points="${X(lo)},${Y(lo)} ${X(hi)},${Y(lo)} ${X(hi)},${Y(hi)}" fill="var(--bajo-lt)" opacity=".4"/>
      ${tk.map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="${Y(lo)}" y2="${Y(hi)}" class="gr"/><line x1="${X(lo)}" x2="${X(hi)}" y1="${Y(v)}" y2="${Y(v)}" class="gr"/><text x="${X(v)}" y="${H - B + 15}" text-anchor="middle">${v}%</text><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}%</text>`).join("")}
      <line x1="${X(lo)}" y1="${Y(lo)}" x2="${X(hi)}" y2="${Y(hi)}" class="dg"/>
      <text x="${X(lo) + 10}" y="${T + 18}" class="zo">Más alto en el ${p2}</text><text x="${X(hi) - 10}" y="${Y(lo) - 10}" text-anchor="end" class="zo">Más bajo en el ${p2}</text>
      <text x="${(X(lo) + X(hi)) / 2}" y="${H - 6}" text-anchor="middle" class="ej">${m.t}, ${p1}</text><text transform="translate(11 ${(Y(lo) + Y(hi)) / 2}) rotate(-90)" text-anchor="middle" class="ej">${m.t}, ${p2}</text>
      ${l.slice().sort((x, y) => y.B.est - x.B.est).map(o => { const a = m.v(o.A), b = m.v(o.B), r = Math.max(5, Math.min(22, Math.sqrt(o.B.est) * .72));
        return `<circle cx="${X(a).toFixed(1)}" cy="${Y(b).toFixed(1)}" r="${r.toFixed(1)}" fill="${b >= a ? "var(--az-3)" : "var(--na-2)"}" ${o.at} data-tip="${esc(`<div class="tt">${esc(o.n)}</div><div class="r"><b>${pct(a)}</b>&nbsp;<span>${p1}</span></div><div class="r"><b>${pct(b)}</b>&nbsp;<span>${p2} (${n0(o.B.est)} estudiantes)</span></div>`)}"/>`; }).join("")}
      ${[...et].map(o => { const a = m.v(o.A), b = m.v(o.B), r = Math.max(5, Math.min(22, Math.sqrt(o.B.est) * .72)), x = X(a); return `<text x="${x}" y="${Y(b) + (b >= a ? -r - 6 : r + 15)}" text-anchor="${x < 150 ? "start" : x > W - 130 ? "end" : "middle"}" class="nm">${esc(o.n)}</text>`; }).join("")}</svg>`;
  }
  function linea(a, b, max, u, p1, p2, eje) {  // recorrido Test 1 a Test 4
    const W = 480, H = 230, L = 40, X = i => L + 24 + i * (W - L - 60) / 3, Y = v => 200 - v / max * 172;
    const s = (v, c, up) => `<polyline points="${v.map((y, i) => `${X(i)},${Y(y)}`).join(" ")}" fill="none" stroke="var(--${c})" stroke-width="2.5"/>` + v.map((y, i) => `<circle cx="${X(i)}" cy="${Y(y)}" r="5" fill="var(--${c})" stroke="#fff" stroke-width="2"/><text x="${X(i)}" y="${Y(y) + (up[i] ? -11 : 20)}" text-anchor="middle" class="nm">${f1(y)}${u}</text>`).join("");
    const up = a.map((y, i) => y >= b[i]);
    return `<svg class="mapa lin" viewBox="0 0 ${W} ${H}" role="img" aria-label="${eje}">${[0, .5, 1].map(t => `<line x1="${L}" x2="${W - 8}" y1="${Y(max * t)}" y2="${Y(max * t)}" class="gr"/><text x="${L - 6}" y="${Y(max * t) + 4}" text-anchor="end">${max * t}${u}</text>`).join("")}${COMP.map((c, i) => `<text x="${X(i)}" y="222" text-anchor="middle">${c}</text>`).join("")}${s(a, "per1", up)}${s(b, "per2", up.map(z => !z))}</svg>`;
  }
  function pares(filas, p1, p2) {  // columnas 1S y 2S por grupo: [nombre, v1, n1, v2, n2]
    const c = (v, n, k, per, nom) => `<div class="pc"><b>${v == null ? "—" : pct(v)}</b><i class="${k}" style="height:${v == null ? 0 : v * .8}%" data-tip="${esc(`<div class="tt">${esc(nom)} | ${per}</div><div class="r"><b>${pct(v)}</b>&nbsp;<span>aprobado${n ? `, ${n0(n)} matrículas` : ""}</span></div>`)}"></i></div>`;
    return `<div class="pares">${filas.map(f => `<div class="pg"><div class="pcs">${c(f[1], f[2], "p1", p1, f[0])}${c(f[3], f[4], "p2", p2, f[0])}</div><span>${f[0]}</span></div>`).join("")}</div>`;
  }
  function vCmp() {
    const [p2, p1] = PERS, C = R.cmp, tag = `${p1} | ${p2}`, idBase = st.car.replace(" - Daule|", "|");
    const cab = vhead("general", "Comparación 1S 2026 y 2S 2026", etiqueta());
    const sel = st.car ? C.car.find(c => c.id === st.car) || C.car.find(c => c.id === idBase) : C.amb[`${st.fac}|${st.mod}`];
    if (!sel) return cab + `<div class="empty"><b>Sin comparación disponible</b>La selección no tiene resultados comparables en los dos periodos. Cambie la carrera o la modalidad.</div>`;
    const { A, B } = sel, dims = {};
    const cars = C.car.filter(c => (!st.fac || c.fac === st.fac) && (!st.mod || c.mod === st.mod)).map(c => ({ n: carNom(c), A: c.A, B: c.B, at: `data-car="${esc(c.id)}"` }));
    if (!st.car) {
      if (!st.fac) dims.fac = ["Facultad", R.facultades.map(f => ({ n: f.clave, at: `data-fac="${f.clave}"`, ...C.amb[`${f.clave}|${st.mod}`] })).filter(o => o.A)];
      if (!st.mod) dims.mod = ["Modalidad", R.periodos[p1].modalidades.map(m => ({ n: m, at: `data-mod="${m}"`, ...C.amb[`${st.fac}|${m}`] })).filter(o => o.A)];
      if (cars.length) dims.car = ["Carrera", cars];
    }
    if (sel.asig.length) dims.asig = ["Asignatura", sel.asig.map(a => ({ n: a.a, A: a.A, B: a.B }))];
    const dim = dims[cm.dim] ? cm.dim : Object.keys(dims).pop(), m = METR[cm.met];
    const btn = (g, k, t, on) => `<button type="button" data-cmp="${g}:${k}" aria-pressed="${on}" class="${on ? "on" : ""}">${t}</button>`;
    // 1. marcador
    const marc = (t, a, b, mt, tip) => `<div class="mk"><div class="mk-t">${t} ${info(tip)}</div><div class="mk-v"><span>${f1(a)}${mt.u}</span><em>→</em><b>${f1(b)}${mt.u}</b></div>
      <div class="mk-b"><i class="p1" style="width:${100 * a / mt.max}%"></i></div><div class="mk-b"><i class="p2" style="width:${100 * b / mt.max}%"></i></div>${chip(a, b, mt)}</div>`;
    const comp = { u: "%", max: 100, b: 1 };
    let h = cab + `<div class="aviso-info"><b>Cómo leer</b><span>Azul: mejora. Naranja: retrocede. Gris: solo cambio de nivel. La diferencia es el ${p2} menos el ${p1}, en puntos porcentuales (p. p.) o en puntos (pts.). Los estudiantes de cada periodo son distintos, por lo que la diferencia no se debe a una sola causa.</span></div>`
      + panel("El cambio de un vistazo", leyPer(p1, p2) + `<div class="marc">${["ap", "alto", "prom", "tests", "ex0"].map(k => marc(METR[k].t, METR[k].v(A), METR[k].v(B), METR[k], METR[k].d)).join("")}${marc("% de estudiantes que aprobaron todo", pr(A.comp, A.est), pr(B.comp, B.est), comp, "Estudiantes que aprobaron todas las asignaturas en las que se matricularon.")}</div>`,
        `${n0(A.est)} estudiantes y ${n0(A.mat)} matrículas en el ${p1}; ${n0(B.est)} estudiantes y ${n0(B.mat)} matrículas en el ${p2}.`, tag);
    // 2. nivel de desempeño
    h += panel("Nivel de desempeño", `<div class="legend">${R.escala.map((e, i) => `<span><i class="box" style="background:${COL[i]}"></i>${e[0]} (${e[1] === e[2] ? e[1] : e[1] + " a " + e[2]})</span>`).join("")}</div>${apilada(A, p1)}${apilada(B, p2)}
      <div class="nivs">${R.escala.map((e, i) => { const a = pr(A.esc[i], A.mat), b = pr(B.esc[i], B.mat); return `<div><span>${e[0]}</span><b>${f1(a)}% → ${f1(b)}%</b>${chip(a, b, { u: "%", b: i === 4 ? -1 : i > 1 ? 0 : 1 })}</div>`; }).join("")}</div>`,
      "Porcentaje de matrículas en cada nivel de la escala de valoración (art. 56).", tag);
    // 3. cambio por dimensión
    if (dim) {
      const l = dims[dim][1].slice(), g = o => (m.v(o.B) - m.v(o.A)) * m.b;
      l.sort(cm.ord === "mejora" ? (x, y) => g(y) - g(x) : cm.ord === "retro" ? (x, y) => g(x) - g(y) : (x, y) => m.v(y.B) - m.v(x.B));
      const barra = `<div class="cbar"><div class="cseg" role="group" aria-label="Comparar por">${Object.entries(dims).map(([k, d]) => btn("dim", k, d[0], k === dim)).join("")}</div>
        <label>Indicador <select data-cmpsel="met">${Object.entries(METR).map(([k, x]) => `<option value="${k}" ${k === cm.met ? "selected" : ""}>${x.t}</option>`).join("")}</select></label>
        <label>Orden <select data-cmpsel="ord">${[["mejora", "Mayor mejora primero"], ["retro", "Mayor retroceso primero"], ["valor", `Valor más alto en el ${p2}`]].map(([k, t]) => `<option value="${k}" ${k === cm.ord ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>`;
      const nota = dim === "car" ? " Las sedes Daule se suman a su carrera, porque en el 1S el SGA no las separa, salvo Software." : "";
      h += panel(`¿Dónde cambió más? ${dims[dim][0]} (${l.length})`, barra + leyPer(p1, p2) + pesas(l, m, p1, p2), `${m.d}${dim === "car" || dim === "asig" ? " Se muestran las que tienen resultados completos en los dos periodos." : ""}${nota}`, tag);
      h += panel(`Nivel de desempeño por ${dims[dim][0].toLowerCase()}`, `<div class="legend">${R.escala.map((e, i) => `<span><i class="box" style="background:${COL[i]}"></i>${e[0]}</span>`).join("")}</div><div class="perf">${l.map(o => `<div class="pf" ${o.at || ""}><span class="ps-n">${esc(o.n)}</span><div>${apilada(o.A, p1)}${apilada(o.B, p2)}</div></div>`).join("")}</div>`, "En el mismo orden del gráfico anterior.", tag);
    }
    // 4. mapa de carreras
    if (!st.car && cars.length > 2) {
      const mp = m.u ? m : METR.ap, s = cars.filter(o => r1(mp.v(o.B) - mp.v(o.A)) > 0).length;
      h += panel("Mapa de carreras", mapa(cars, mp, p1, p2), `${mp.t}. Cada círculo es una carrera y su tamaño, el número de estudiantes. El indicador es más alto en el ${p2} en ${s} de ${cars.length} carreras. Pulse un círculo para ver la carrera.`, tag);
    }
    // 5. recorrido y factores
    const z = x => x.cero.map(v => pr(v, x.mat));
    h += `<div class="grid2">${panel("Puntaje en cada test", leyPer(p1, p2) + linea(A.nt, B.nt, 10, "", p1, p2, "Puntaje promedio por test"), "Promedio sobre 10 puntos.", tag)}${panel("Matrículas con cero en cada test", leyPer(p1, p2) + linea(z(A), z(B), Math.max(40, Math.ceil(Math.max(...z(A), ...z(B)) / 20) * 20), "%", p1, p2, "Porcentaje de matrículas con cero por test"), "Porcentaje de matrículas con cero puntos.", tag)}</div>`;
    const par = (n, a, b) => [n, a && a[0] ? pr(a[1], a[0]) : null, a && a[0], b && b[0] ? pr(b[1], b[0]) : null, b && b[0]];
    h += `<div class="grid2">${panel("Aprobación por número de matrícula", leyPer(p1, p2) + pares([par("Primera", A.nm[0], B.nm[0]), par("Segunda", A.nm[1], B.nm[1])], p1, p2), "Porcentaje de matrículas aprobadas.", tag)}${panel("Aprobación según los puntos en los test", leyPer(p1, p2) + pares(R.tb.map((t, i) => par(t, A.tb[i], B.tb[i])), p1, p2), "Porcentaje de matrículas aprobadas según la suma de los cuatro test (sobre 40).", tag)}</div>`;
    // 6. lectura
    const ap = METR.ap, li = [], cambio = (a, b, t) => `${t} pasó de <b>${f1(a)}%</b> a <b>${f1(b)}%</b>`;
    li.push(cambio(ap.v(A), ap.v(B), "La aprobación") + "; " + cambio(alto(A), alto(B), "el nivel Excelente o Muy bueno") + ".");
    li.push(cambio(METR.ex0.v(A), METR.ex0.v(B), "La proporción de matrículas con examen final en cero") + ".");
    const ext = (l, t) => { const s = l.filter(o => o.A.est >= MINCAR && o.B.est >= MINCAR).map(o => [o.n, ap.v(o.B) - ap.v(o.A)]).sort((x, y) => y[1] - x[1]); if (s.length < 3) return; const u = s[s.length - 1];
      li.push(`Por ${t}, el mayor aumento de la aprobación está en <b>${esc(s[0][0])}</b> (${signo(r1(s[0][1]))} p. p.)` + (u[1] < 0 ? ` y la mayor disminución, en <b>${esc(u[0])}</b> (${signo(r1(u[1]))} p. p.).` : ". Ninguna disminuye.")); };
    if (!st.car) ext(cars, "carrera");
    if (dims.asig) ext(dims.asig[1], "asignatura");
    li.push(`El promedio del Test 1 al Test 4 pasó de ${f1(A.nt[0])} a ${f1(A.nt[3])} en el ${p1} y de ${f1(B.nt[0])} a ${f1(B.nt[3])} en el ${p2}.`);
    h += lectura(li);
    // 7. tabla con todos los valores
    if (dim) h += panel("Tabla de valores", `<details class="det"><summary>Ver todos los indicadores por ${dims[dim][0].toLowerCase()}</summary><div class="tbl-wrap"><table class="res"><thead><tr><th>${dims[dim][0]}</th><th class="n">Matrículas ${p1}</th><th class="n">Matrículas ${p2}</th>${Object.values(METR).map(x => `<th class="n">${x.t} ${p1}</th><th class="n">${x.t} ${p2}</th>`).join("")}</tr></thead><tbody>${dims[dim][1].map(o => `<tr><td class="ind">${esc(o.n)}</td><td class="n">${n0(o.A.mat)}</td><td class="n">${n0(o.B.mat)}</td>${Object.values(METR).map(x => `<td class="n">${f1(x.v(o.A))}${x.u}</td><td class="n"><b>${f1(x.v(o.B))}${x.u}</b></td>`).join("")}</tr>`).join("")}</tbody></table></div></details>`, "", tag);
    return h;
  }
  function vMet() {
    const g = D.ambitos["|"];
    return vhead("met", "Metodología", "Fuentes, criterios y definiciones") + panel("Fuentes y criterios", `<div class="lectura" style="background:none;border:0;padding:0"><ul>
      <li><b>Fuente:</b> Sistema de Gestión Académica (SGA): estado, calificaciones, asistencia y número de matrícula. ${g.minmed == null ? "Es la misma base del informe No. ITI-DIPA-NVERAV-2026-004." : "El aula virtual (Moodle) aporta los intentos y el tiempo del examen final."} Periodo ${D.periodo}, corte: ${D.corte}.</li>
      <li><b>Unidad de análisis:</b> matrícula por asignatura. El estudiante se cuenta por su inscripción en una carrera.</li>
      <li><b>Aprobado:</b> calificación final de ${MIN} puntos o más y asistencia mínima del 60% (art. 59). <b>Reprobado:</b> no cumple alguna de las dos condiciones o no rindió el examen final.</li>
      <li><b>Escala (art. 56):</b> Excelente 96 a 100, Muy bueno 85 a 95, Bueno 71 a 84, Aprobado 70, Reprobado menos de 70.</li>
      <li><b>Calificación (art. 57):</b> cuatro test de 10 puntos (40%) y examen final de 60 puntos (60%).</li>
      <li><b>Sin examen final:</b> matrícula reprobada ${g.minmed == null ? "con el examen final en cero en el SGA" : "que no registra examen final"}.</li>
      <li><b>Facultad y modalidad:</b> según el catálogo de carreras del SGA.</li>
      <li><b>Confidencialidad:</b> el tablero solo contiene agregados. No se publican resultados de grupos con menos de ${U} estudiantes.</li>
    </ul></div>`);
  }

  leerHash();
  initFiltros();
  render();
})();
