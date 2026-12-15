/* ============================================================
   BERNARD CONTROLS — SAV / Ticketing
   Lecture des vrais tickets depuis SharePoint (flux Power
   Automate), création multi-PDF, lazy loading des pièces
   jointes (bouton à la demande), utilisateur connecté,
   démo de verrouillage du bouton Action SAV.
   ============================================================ */
(function(){
  "use strict";

  /* ---------- Utilisateur connecté (objet natif Power Pages) ---------- */
 var CURRENT_USER = { loggedin: false, firstname: "", lastname: "", fullname: "", email: "", roles: [] };

// Charger l'utilisateur depuis l'endpoint SWA (/.auth/me)
fetch('/.auth/me')
  .then(function(r) { return r.json(); })
  .then(function(data) {
    var p = data.clientPrincipal;
    if (!p) return;
    var parts = (p.userDetails || "").split(" ");
    CURRENT_USER = {
      loggedin: true,
      firstname: parts[0] || "",
      lastname: parts[1] || "",
      fullname: p.userDetails || "",
      email: p.userDetails || "",
      roles: p.userRoles || []
    };
    // Mettre à jour la barre après chargement
    var hi = document.querySelector(".user-hi");
    var nom = document.querySelector(".user-name");
    var av = document.querySelector(".avatar");
    if (hi) hi.textContent = "Connecté";
    if (nom) nom.textContent = CURRENT_USER.fullname;
    if (av) av.textContent = (parts[0]||"?")[0] + (parts[1]||"")[0];
  })
  .catch(function() {});

  var UTILISATEUR_AUTORISE = "jass j";

  /* ---------- URLs des flux Power Automate ---------- */
  var FLOW_URL = "https://default7b4bcb287de44c2fba75939d8b77ba.35.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/272674bfd3104d69b159e8a2d243e837/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=7XxO-RLvVCrP-T03oPADYTgiLIAIIBDzwom-tEJU8Ek";

  // Flux de lecture polyvalent : sans id -> liste rapide ; avec {id} -> PJ
  var FLOW_URL_LECTURE = "https://default7b4bcb287de44c2fba75939d8b77ba.35.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/63deb60483504892a09acda02236895c/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=_ZHPj9CcXFtjhE5HjczItFIM44eDR606Fc2knrvGY1Y";

  var TICKETS = [];
  var TODAY = new Date('2026-06-08');

  var STATUS = {
    ouvert:  {cls:"st-ouvert",  lbl:"Ouvert"},
    encours: {cls:"st-encours", lbl:"En cours"},
    attente: {cls:"st-attente", lbl:"Attente pièce"},
    resolu:  {cls:"st-resolu",  lbl:"Résolu"}
  };
  var PRIO = {
    haute:   {cls:"h", lbl:"Priorité haute",   ord:3},
    moyenne: {cls:"m", lbl:"Priorité moyenne", ord:2},
    basse:   {cls:"",  lbl:"Priorité basse",   ord:1}
  };

  /* ---------- Normalisation ---------- */
  function normalizeStatus(v){
    var s = (v || "").toString().toLowerCase().replace(/\s+/g,"");
    if (s === "ouvert")  return "ouvert";
    if (s === "encours") return "encours";
    if (s === "attente" || s === "attentepiece") return "attente";
    if (s === "resolu")  return "resolu";
    return "ouvert";
  }
  function normalizePrio(v){
    var p = (v || "").toString().toLowerCase().replace(/\s+/g,"");
    if (p === "haute")   return "haute";
    if (p === "basse")   return "basse";
    if (p === "moyenne") return "moyenne";
    return "moyenne";
  }
  function mapTicket(row, index){
    row = row || {};
    return {
      id:      "SAV-" + (index + 1),
      spId:    (row.id !== undefined && row.id !== null) ? row.id : null,
      title:   (row.title || "Sans titre"),
      prod:    "--",
      serial:  "--",
      status:  normalizeStatus(row.status),
      prio:    normalizePrio(row.prio),
      created: "",
      due:     (row.due || ""),
      desc:    (row.desc || "--"),
      parts:   [],
      attachments: null,   // lazy : null = pas chargé, [] = chargé vide
      attLoading: false,
      tl:      []
    };
  }

  /* ---------- Chargement liste ---------- */
  function chargerTickets(callback){
    fetch(FLOW_URL_LECTURE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({})
    })
      .then(function(r){ if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function(data){
        var rows = Array.isArray(data) ? data : [];
        TICKETS = rows.map(mapTicket);
        if (typeof callback === "function") callback(null);
      })
      .catch(function(e){
        console.error("Erreur de chargement des tickets :", e);
        TICKETS = [];
        if (typeof callback === "function") callback(e);
      });
  }

  /* ---------- Chargement PJ d'un ticket (lazy) ---------- */
  function chargerPiecesJointes(spId){
    return fetch(FLOW_URL_LECTURE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: spId })
    }).then(function(r){
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function(data){
      var arr = Array.isArray(data) ? data : [];
      return arr.map(function(a){
        a = a || {};
        return { name: (a.name || "fichier"), url: (a.url || ""), size: 0 };
      });
    });
  }

  /* ---------- État ---------- */
  var state = { filter:"tous", query:"", sort:"recent" };
  var currentDetailId = null;

  /* ---------- Helpers ---------- */
  function $(id){ return document.getElementById(id); }
  function safe(v){ return (v === undefined || v === null) ? "" : String(v); }
  function esc(v){ return safe(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function partsOf(t){ return (t && Array.isArray(t.parts)) ? t.parts : []; }
  function fmtDate(d){
    if (!d) return "--";
    var dt = new Date(d);
    if (isNaN(dt.getTime())) return "--";
    var mois = ["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
    return dt.getDate() + " " + mois[dt.getMonth()] + " " + dt.getFullYear();
  }
  function fmtSize(bytes){
    if (!bytes && bytes !== 0) return "";
    if (bytes < 1024) return bytes + " o";
    if (bytes < 1024*1024) return (bytes/1024).toFixed(0) + " Ko";
    return (bytes/(1024*1024)).toFixed(1) + " Mo";
  }
  function isLate(t){
    if (!t || t.status === "resolu" || !t.due) return false;
    var dt = new Date(t.due);
    return !isNaN(dt.getTime()) && dt < TODAY;
  }
  function statusOf(t){ return STATUS[t && t.status] || {cls:"", lbl:safe(t && t.status) || "--"}; }
  function prioOf(t){ return PRIO[t && t.prio] || {cls:"", lbl:"--", ord:0}; }
  function ticketById(id){
    for (var i=0;i<TICKETS.length;i++){ if (TICKETS[i] && TICKETS[i].id === id) return TICKETS[i]; }
    return null;
  }

  /* ---------- Stats ---------- */
  function renderStats(){
    var box = $("stats");
    if (!box) return;
    var c = {ouvert:0, encours:0, attente:0, resolu:0};
    for (var i=0;i<TICKETS.length;i++){
      var st = TICKETS[i] && TICKETS[i].status;
      if (c.hasOwnProperty(st)) c[st]++;
    }
    box.innerHTML =
      '<div class="stat s-open"><div class="num">'+c.ouvert+'</div><div class="lbl"><span class="dot"></span>Ouverts</div></div>' +
      '<div class="stat s-prog"><div class="num">'+c.encours+'</div><div class="lbl"><span class="dot"></span>En cours</div></div>' +
      '<div class="stat s-wait"><div class="num">'+c.attente+'</div><div class="lbl"><span class="dot"></span>Attente pièce</div></div>' +
      '<div class="stat s-done"><div class="num">'+c.resolu+'</div><div class="lbl"><span class="dot"></span>Résolus</div></div>';
  }

  /* ---------- Liste ---------- */
  function renderList(){
    var list = $("list");
    if (!list) return;
    var q = state.query.toLowerCase();

    var data = TICKETS.filter(function(t){
      if (!t) return false;
      var okF = (state.filter === "tous") || (t.status === state.filter);
      if (!okF) return false;
      if (!q) return true;
      var hay = (safe(t.title) + " " + safe(t.prod) + " " + safe(t.id)).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    data.sort(function(a,b){
      if (state.sort === "prio") return prioOf(b).ord - prioOf(a).ord;
      if (state.sort === "echeance"){
        var da = new Date(a.due).getTime() || 0, db = new Date(b.due).getTime() || 0;
        return da - db;
      }
      var ca = new Date(a.created).getTime() || 0, cb = new Date(b.created).getTime() || 0;
      return cb - ca;
    });

    if (!data.length){
      list.innerHTML =
        '<div class="empty">' +
        '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>' +
        '<p>Aucun ticket ne correspond à votre recherche.</p></div>';
      return;
    }

    var html = "";
    for (var i=0;i<data.length;i++){
      var t = data[i];
      var s = statusOf(t), p = prioOf(t);
      var parts = partsOf(t);
      var partsTxt = parts.length ? (parts.length + " pièce" + (parts.length>1 ? "s" : "")) : "Aucune pièce";
      var late = isLate(t);
      html +=
        '<div class="ticket prio-'+esc(t.prio)+'" style="animation-delay:'+(i*0.04)+'s" data-id="'+esc(t.id)+'">' +
          '<div class="prio-bar"></div>' +
          '<div class="tk-id">'+esc(t.id)+'</div>' +
          '<div class="tk-main">' +
            '<h3>'+esc(t.title)+'</h3>' +
            '<div class="tk-meta">' +
              '<span>Actionneur <b>'+esc(t.prod)+'</b></span>' +
              '<span class="sep">/</span>' +
              '<span class="parts-pill">'+partsTxt+'</span>' +
              '<span class="prio-tag '+p.cls+'">'+esc(p.lbl)+'</span>' +
            '</div>' +
          '</div>' +
          '<div class="tk-right">' +
            '<span class="badge '+s.cls+'">'+esc(s.lbl)+'</span>' +
            '<span class="due '+(late?"late":"")+'">'+(late?"⚠ ":"")+'Échéance '+fmtDate(t.due)+'</span>' +
          '</div>' +
        '</div>';
    }
    list.innerHTML = html;

    var cards = list.querySelectorAll(".ticket");
    for (var k=0;k<cards.length;k++){
      cards[k].addEventListener("click", function(){ openDetail(this.getAttribute("data-id")); });
    }
  }

  function renderAll(){ renderStats(); renderList(); }

  /* ---------- PJ ---------- */
  function openAttachment(url){
    if (!url) return;
    var safeUrl = url;
    try { safeUrl = encodeURI(url); } catch(e){ safeUrl = url; }
    window.open(safeUrl, "_blank");
  }

  function renderAttSection(t){
    var host = $("d-atts");
    if (!host) return;

    if (t.spId === null || t.spId === undefined){
      host.innerHTML = '<div class="section"><h4>Pièces jointes</h4><div class="att-na" style="font-style:italic">Identifiant indisponible pour ce ticket.</div></div>';
      return;
    }
    if (t.attLoading){
      host.innerHTML = '<div class="section"><h4>Pièces jointes</h4><div class="att-loading">Récupération des justificatifs…</div></div>';
      return;
    }
    if (t.attachments === null){
      host.innerHTML =
        '<div class="section"><h4>Pièces jointes</h4>' +
        '<button type="button" id="btn-load-att" class="btn-load-att">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>' +
          'Afficher les pièces jointes</button></div>';
      var btn = $("btn-load-att");
      if (btn) btn.addEventListener("click", function(){ onLoadAttachments(t); });
      return;
    }

    var atts = Array.isArray(t.attachments) ? t.attachments : [];
    if (!atts.length){
      host.innerHTML = '<div class="section"><h4>Pièces jointes</h4><div class="att-na" style="font-style:italic">Aucune pièce jointe sur ce ticket.</div></div>';
      return;
    }

    var rows = "";
    for (var n=0;n<atts.length;n++){
      var a = atts[n] || {};
      var hasUrl = !!a.url;
      var taille = a.size ? '<span class="att-size">'+esc(fmtSize(a.size))+'</span>' : "";
      rows +=
        '<div class="att-item '+(hasUrl?"clickable":"")+'" '+(hasUrl?('data-url="'+esc(a.url)+'"'):"")+'>' +
          '<svg class="att-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>' +
          '<span class="att-name">'+esc(a.name)+'</span>' + taille +
          (hasUrl ? '<span class="att-open">Ouvrir</span>' : '<span class="att-na">Indisponible</span>') +
        '</div>';
    }
    host.innerHTML = '<div class="section"><h4>Pièces jointes</h4><div class="atts">'+rows+'</div></div>';

    var clk = host.querySelectorAll(".att-item.clickable");
    for (var c=0;c<clk.length;c++){
      clk[c].addEventListener("click", function(){ openAttachment(this.getAttribute("data-url")); });
    }
  }

  function onLoadAttachments(t){
    if (!t || t.spId === null || t.spId === undefined) return;
    t.attLoading = true;
    renderAttSection(t);
    chargerPiecesJointes(t.spId)
      .then(function(atts){
        t.attachments = atts; t.attLoading = false;
        if (currentDetailId === t.id) renderAttSection(t);
      })
      .catch(function(e){
        console.error("Erreur chargement PJ :", e);
        t.attachments = []; t.attLoading = false;
        if (currentDetailId === t.id){
          var host = $("d-atts");
          if (host){
            host.innerHTML =
              '<div class="section"><h4>Pièces jointes</h4>' +
              '<div class="att-na" style="font-style:italic">Le chargement a échoué.</div>' +
              '<button type="button" id="btn-load-att" class="btn-load-att" style="margin-top:10px">Réessayer</button></div>';
            var btn = $("btn-load-att");
            if (btn) btn.addEventListener("click", function(){ t.attachments = null; t.attLoading = false; onLoadAttachments(t); });
          }
        }
      });
  }

  /* ---------- Détail ---------- */
  function openDetail(id){
    var t = ticketById(id);
    if (!t) return;
    currentDetailId = id;

    var s = statusOf(t), p = prioOf(t), late = isLate(t);
    if ($("d-id")) $("d-id").textContent = safe(t.id);
    if ($("d-title")) $("d-title").textContent = safe(t.title);
    if ($("d-badges")) $("d-badges").innerHTML =
      '<span class="badge '+s.cls+'">'+esc(s.lbl)+'</span>' +
      '<span class="prio-chip '+p.cls+'">'+esc(p.lbl)+'</span>';

    if ($("d-body")) $("d-body").innerHTML =
      '<div class="section"><h4>Informations</h4><div class="field-grid">' +
        '<div class="field"><div class="k">Actionneur</div><div class="v">'+esc(t.prod)+'</div></div>' +
        '<div class="field"><div class="k">N° de série</div><div class="v">'+esc(t.serial)+'</div></div>' +
        '<div class="field"><div class="k">Échéance</div><div class="v" style="color:'+(late?"var(--orange)":"inherit")+'">'+fmtDate(t.due)+'</div></div>' +
      '</div></div>' +
      '<div class="section"><h4>Description</h4><div class="desc-box">'+esc(t.desc)+'</div></div>' +
      '<div id="d-atts"></div>';

    renderAttSection(t);
    show("overlay"); show("drawer");
  }

  /* ---------- Nouveau ticket ---------- */
  function openNew(){ show("overlay"); show("newdrawer"); }

  function submitNew(){
    var title = $("f-title") ? $("f-title").value.replace(/^\s+|\s+$/g,"") : "";
    if (!title){ if ($("f-title")) $("f-title").focus(); return; }

    var submitBtn = $("btn-submit");
    if (submitBtn){ submitBtn.disabled = true; submitBtn.textContent = "Envoi…"; }

    var fPrio = ($("f-prio") && $("f-prio").value) || "moyenne";
    var fDueRaw = ($("f-due") && $("f-due").value) || "";
    var fDue = fDueRaw ? (fDueRaw + "T00:00:00Z") : "";
    var fDesc = ($("f-desc") && $("f-desc").value) || "--";

    var fileInput = $("f-file");
    var files = (fileInput && fileInput.files) ? Array.prototype.slice.call(fileInput.files) : [];

    function envoyer(attachments){
      var ticket = {
        title:title, requestType:"SAV", priority:fPrio,
        dueDate:fDue, description:fDesc, attachments:attachments || []
      };
      fetch(FLOW_URL, { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(ticket) })
      .then(function(r){
        if (!r.ok) throw new Error("HTTP " + r.status);
        ["f-title","f-prod","f-serial","f-desc","f-due"].forEach(function(id){ if ($(id)) $(id).value = ""; });
        if ($("f-prio")) $("f-prio").value = "moyenne";
        if ($("f-file")) $("f-file").value = "";
        closeAll();
        state.filter = "tous"; syncFilterButtons();
        chargerTickets(function(){ renderAll(); });
      })
      .catch(function(e){ alert("L'envoi du ticket a échoué : " + e.message); })
      .then(function(){ if (submitBtn){ submitBtn.disabled = false; submitBtn.textContent = "Envoyer la demande"; } });
    }

    function lireFichier(file){
      return new Promise(function(resolve, reject){
        var reader = new FileReader();
        reader.onload = function(){ resolve({ name:file.name, content:String(reader.result).split(",")[1] || "" }); };
        reader.onerror = function(){ reject(new Error("Lecture impossible : " + file.name)); };
        reader.readAsDataURL(file);
      });
    }

    if (files.length){
      Promise.all(files.map(lireFichier))
        .then(function(attachments){ envoyer(attachments); })
        .catch(function(e){ alert(e.message); if (submitBtn){ submitBtn.disabled = false; submitBtn.textContent = "Envoyer la demande"; } });
    } else { envoyer([]); }
  }

  /* ---------- Panneaux ---------- */
  function show(id){ var el = $(id); if (el) el.classList.add("show"); }
  function hide(id){ var el = $(id); if (el) el.classList.remove("show"); }
  function closeAll(){ hide("overlay"); hide("drawer"); hide("newdrawer"); currentDetailId = null; }

  /* ---------- Filtres ---------- */
  function syncFilterButtons(){
    var btns = document.querySelectorAll("#filters button");
    for (var i=0;i<btns.length;i++){
      var f = btns[i].getAttribute("data-f");
      if (f === state.filter) btns[i].classList.add("active"); else btns[i].classList.remove("active");
    }
  }

  /* ---------- Démo sécurité ---------- */
  function bindActionSav(){
    var btn = $("btn-action-sav");
    if (!btn) return;
    btn.addEventListener("click", function(){
      if (CURRENT_USER.fullname !== UTILISATEUR_AUTORISE){
        alert("Accès refusé : cette action est réservée à " + UTILISATEUR_AUTORISE +
              ".\nVous êtes connecté en tant que : " + (CURRENT_USER.fullname || "utilisateur inconnu") + ".");
        return;
      }
      alert("Accès autorisé. Bienvenue " + CURRENT_USER.fullname + " — vous pouvez effectuer cette action SAV.");
    });
  }

  /* ---------- Événements ---------- */
  function bindEvents(){
    var search = $("search");
    if (search) search.addEventListener("input", function(){ state.query = this.value || ""; renderList(); });
    var sort = $("sort");
    if (sort) sort.addEventListener("change", function(){ state.sort = this.value; renderList(); });

    var btns = document.querySelectorAll("#filters button");
    for (var i=0;i<btns.length;i++){
      btns[i].addEventListener("click", function(){
        state.filter = this.getAttribute("data-f") || "tous";
        syncFilterButtons(); renderList();
      });
    }
    var newBtn = $("btn-new"); if (newBtn) newBtn.addEventListener("click", openNew);
    var ov = $("overlay"); if (ov) ov.addEventListener("click", closeAll);
    var closers = document.querySelectorAll("[data-close]");
    for (var j=0;j<closers.length;j++){ closers[j].addEventListener("click", closeAll); }
    var submit = $("btn-submit"); if (submit) submit.addEventListener("click", submitNew);
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") closeAll(); });
  }

  /* ---------- Init ---------- */
  function init(){
    if (!$("list") || !$("stats")){ return setTimeout(init, 50); }
    bindEvents(); bindActionSav(); syncFilterButtons();
    if ($("list")) $("list").innerHTML = '<div class="empty"><p>Chargement des tickets…</p></div>';
    chargerTickets(function(){ renderAll(); console.log("Utilisateur connecté :", CURRENT_USER); });
  }

  if (document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
