const DB_STORAGE_KEY = "proyecto_incidencias_db_v3";
const USERS_STORAGE_KEY = "proyecto_incidencias_users_v1";
const SESSION_STORAGE_KEY = "proyecto_incidencias_session_v1";

const ADMIN_CONFIG = {
  correo: "admin@jeromebruner.edu.mx",
  password: "Admin2026!"
};

const ZONAS_CATALOGO = [
  { key: "edificio-b", nombre: "Edificio B / Comedor", zonaMatch: "Edificio B" },
  { key: "baños", nombre: "Baños", zonaMatch: "Baños" },
  { key: "edificio-a", nombre: "Edificio A / Salones", zonaMatch: "Edificio A" }
];

const DATOS_ESCUELA_DEFAULT = {
  nombre: "Colegio Jerome Bruner",
  claveCCT: "15PPR0000X",
  direccion: "Av. Principal s/n, Cuautitlán, Estado de México",
  telefono: "55 0000 0000",
  correo: "contacto@jeromebruner.edu.mx",
  horario: "Lunes a Viernes, 07:00 - 15:00 hrs"
};

const INCIDENCIAS_DEFAULT = [
  {
    folio: "INC-2026-001",
    tipo: "Infraestructura",
    zona: "Edificio B",
    descripcion: "Techo dañado con filtraciones de agua en temporada de lluvias.",
    fecha: "12/04/2026",
    estado: "En revisión",
    anonimo: true,
    foto: ""
  },
  {
    folio: "INC-2026-002",
    tipo: "Limpieza",
    zona: "Baños",
    descripcion: "Fuga de agua y falta de insumos en lavabos.",
    fecha: "13/04/2026",
    estado: "Registrado",
    anonimo: false,
    foto: ""
  }
];

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY));
  } catch (e) {
    return null;
  }
}

function setSession(userObj) {
  if (userObj) {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(userObj));
  } else {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }
}

function isAdmin() {
  const session = getSession();
  return Boolean(session && session.rol === "admin");
}

function validarCorreoInstitucional(correo) {
  return /^[^\s@]+@(jeromebruner\.edu\.mx|jerome\.bruner)$/i.test(correo);
}

function validarPasswordSegura(pass) {
  
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(pass);
}

function descargarIncidenciasJSON(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "incidencias.json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function setupLoginIntegrado() {
  const passInput = document.querySelector('input[type="password"]');
  if (!passInput) return;

  const form = passInput.closest("form");
  const emailInput =
    (form && form.querySelector('input[type="email"], input[type="text"]')) ||
    document.querySelector('input[type="email"], input[type="text"]');

  const contenedor = form || passInput.parentElement;

  const errorMsg = document.createElement("p");
  errorMsg.id = "loginErrorIntegrado";
  errorMsg.style.cssText =
    "color:#dc2626;font-size:13px;margin:8px 0 0 0;text-align:center;";
  if (contenedor) contenedor.appendChild(errorMsg);

  const regWrap = document.createElement("div");
  regWrap.style.cssText = "text-align:center;margin-top:12px;font-size:13px;";
  regWrap.innerHTML = `
    ¿No tienes cuenta?
    <a href="#" id="linkAbrirRegistro" style="color:#7c1d2e;font-weight:bold;text-decoration:underline;">Crear cuenta</a>
  `;
  if (contenedor && contenedor.parentElement) {
    contenedor.parentElement.insertBefore(regWrap, contenedor.nextSibling);
  }

  const modal = document.createElement("div");
  modal.id = "registroModalOverlay";
  modal.style.cssText =
    "display:none;position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,0.55);align-items:center;justify-content:center;font-family:sans-serif;";
  modal.innerHTML = `
    <div style="background:#fff;color:#111;padding:22px;border-radius:10px;width:90%;max-width:360px;box-shadow:0 4px 20px rgba(0,0,0,0.3);">
      <h3 style="margin:0 0 12px 0;">Crear cuenta institucional</h3>
      <form id="formCrearCuenta">
        <label style="display:block;font-size:13px;margin-bottom:4px;">Correo institucional Jerome Bruner</label>
        <input id="regEmail" type="email" required placeholder="alumno@jeromebruner.edu.mx" style="width:100%;padding:8px;margin-bottom:4px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;">
        <small style="display:block;color:#555;font-size:11px;margin-bottom:10px;">
          Debe terminar en @jeromebruner.edu.mx o @jerome.bruner
        </small>
        <label style="display:block;font-size:13px;margin-bottom:4px;">Contraseña segura</label>
        <input id="regPassword" type="password" required placeholder="••••••••" style="width:100%;padding:8px;margin-bottom:6px;box-sizing:border-box;border:1px solid #ccc;border-radius:4px;">
        <small style="display:block;color:#555;font-size:11px;margin-bottom:10px;">
          Mínimo 8 caracteres, 1 mayúscula, 1 minúscula, 1 número y 1 símbolo (!@#$%).
        </small>
        <p id="regErrorMsg" style="color:#dc2626;font-size:12px;margin:6px 0;"></p>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px;">
          <button type="button" id="btnCancelarReg" style="background:#e5e7eb;color:#111;border:none;padding:7px 12px;border-radius:4px;cursor:pointer;">Cancelar</button>
          <button type="submit" style="background:#7c1d2e;color:#fff;border:none;padding:7px 12px;border-radius:4px;cursor:pointer;">Registrarse</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById("linkAbrirRegistro").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("regErrorMsg").textContent = "";
    document.getElementById("formCrearCuenta").reset();
    modal.style.display = "flex";
  });

  document.getElementById("btnCancelarReg").addEventListener("click", () => {
    modal.style.display = "none";
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.style.display = "none";
  });

  document.getElementById("formCrearCuenta").addEventListener("submit", (e) => {
    e.preventDefault();
    const correo = document.getElementById("regEmail").value.trim().toLowerCase();
    const password = document.getElementById("regPassword").value;
    const regError = document.getElementById("regErrorMsg");

    if (!validarCorreoInstitucional(correo)) {
      regError.textContent =
        "Solo se permiten correos de Jerome Bruner (@jeromebruner.edu.mx o @jerome.bruner).";
      return;
    }

    if (!validarPasswordSegura(password)) {
      regError.textContent =
        "La contraseña debe tener al menos 8 caracteres, mayúscula, minúscula, número y símbolo.";
      return;
    }

    const users = getUsers();
    if (
      correo === ADMIN_CONFIG.correo.toLowerCase() ||
      users.some((u) => u.correo === correo)
    ) {
      regError.textContent = "Ese correo ya está registrado.";
      return;
    }

    users.push({ correo, password, rol: "usuario" });
    saveUsers(users);
    setSession({ correo, rol: "usuario" });
    window.location.href = "inicio.html";
  });

  const intentarLogin = (e) => {
    e.preventDefault();
    const correo = (emailInput ? emailInput.value : "").trim().toLowerCase();
    const password = passInput.value;

    if (!correo || !password) {
      errorMsg.textContent = "Ingresa tu correo y contraseña.";
      return;
    }

    if (
      correo === ADMIN_CONFIG.correo.toLowerCase() &&
      password === ADMIN_CONFIG.password
    ) {
      setSession({ correo, rol: "admin" });
      window.location.href = "inicio.html";
      return;
    }

    const users = getUsers();
    const encontrado = users.find(
      (u) => u.correo === correo && u.password === password
    );

    if (!encontrado) {
      errorMsg.textContent =
        "Correo o contraseña incorrectos. Si eres nuevo, crea una cuenta.";
      return;
    }

    setSession({ correo: encontrado.correo, rol: encontrado.rol });
    window.location.href = "inicio.html";
  };

  if (form) {
    form.addEventListener("submit", intentarLogin);
  } else {
    const btnIngresar = Array.from(document.querySelectorAll("button, a")).find(
      (el) => el.textContent.toLowerCase().includes("ingresar")
    );
    if (btnIngresar) btnIngresar.addEventListener("click", intentarLogin);
  }

  const btnAnonimo = Array.from(document.querySelectorAll("button, a")).find(
    (el) => el.textContent.toLowerCase().includes("anónimo")
  );
  if (btnAnonimo) {
    btnAnonimo.addEventListener("click", () => {
      setSession(null);
    });
  }
}

async function initDatabase() {
  let state = null;
  const saved = localStorage.getItem(DB_STORAGE_KEY);

  if (saved) {
    try {
      state = JSON.parse(saved);
    } catch (e) {
      state = null;
    }
  }

  if (!state) {
    try {
      const res = await fetch("./incidencias.json", { cache: "no-store" });
      if (res.ok) {
        const jsonData = await res.json();
        state = {
          escuela: jsonData.escuela || DATOS_ESCUELA_DEFAULT,
          incidencias: Array.isArray(jsonData.incidencias)
            ? jsonData.incidencias
            : INCIDENCIAS_DEFAULT
        };
      }
    } catch (e) {
      state = {
        escuela: DATOS_ESCUELA_DEFAULT,
        incidencias: INCIDENCIAS_DEFAULT
      };
    }

    if (!state) {
      state = {
        escuela: DATOS_ESCUELA_DEFAULT,
        incidencias: INCIDENCIAS_DEFAULT
      };
    }

    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(state));
  }

  return state;
}

function saveDatabase(state) {
  localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(state));
}

function formatZona(val) {
  const map = {
    "edificio-a": "Edificio A",
    "edificio-b": "Edificio B",
    "baños": "Baños",
    "banos": "Baños"
  };
  return map[val] || val;
}

function formatTipo(val) {
  const map = {
    "infraestructura": "Infraestructura",
    "seguridad": "Seguridad",
    "limpieza": "Limpieza"
  };
  return map[val] || val;
}

function setupModalEscuela(escuela) {
  const openBtns = document.querySelectorAll("[data-abrir-escuela]");
  const modal = document.getElementById("modalEscuela");
  const closeBtns = document.querySelectorAll("[data-cerrar-escuela]");

  if (modal && escuela) {
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    setText("esc-nombre", escuela.nombre);
    setText("esc-cct", escuela.claveCCT);
    setText("esc-direccion", escuela.direccion);
    setText("esc-telefono", escuela.telefono);
    setText("esc-correo", escuela.correo);
    setText("esc-horario", escuela.horario);
  }

  openBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (modal) modal.classList.add("abierto");
    });
  });

  closeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (modal) modal.classList.remove("abierto");
    });
  });

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("abierto");
    });
  }
}

function setupLinkMovil() {
  const linkEl = document.getElementById("localhostLink");
  const copyBtn = document.getElementById("btnCopiarLocalhost");
  const msgEl = document.getElementById("msgCopiado");

  const defaultUrl =
    "https://jeromebruner.netlify.app/";
  const currentHref = window.location.href.startsWith("http")
    ? window.location.href
    : defaultUrl;

  if (linkEl) {
    linkEl.href = currentHref;
    linkEl.textContent = currentHref;
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const textoACopiar = linkEl ? linkEl.href : defaultUrl;
      try {
        await navigator.clipboard.writeText(textoACopiar);
      } catch (e) {
        const temp = document.createElement("input");
        temp.value = textoACopiar;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      if (msgEl) {
        msgEl.textContent = "Enlace copiado para abrir en celular o PC.";
        setTimeout(() => {
          msgEl.textContent = "";
        }, 2500);
      }
    });
  }
}

function renderMapa(state) {
  const container = document.getElementById("mapZonesContainer");
  if (!container) return;

  const filtroZona = document.getElementById("filtro-zona");

  const pintarZonas = () => {
    const seleccion = filtroZona ? filtroZona.value : "todos";
    const zonasVisibles =
      seleccion === "todos"
        ? ZONAS_CATALOGO
        : ZONAS_CATALOGO.filter((z) => z.key === seleccion);

    container.innerHTML = zonasVisibles
      .map((zona) => {
        const reportesZona = state.incidencias.filter(
          (inc) => inc.zona.toLowerCase() === zona.zonaMatch.toLowerCase()
        );
        const total = reportesZona.length;

        let nivelClase = "success";
        let estadoTexto = "Sin incidencias activas";
        let detalleTexto = "Área segura";

        if (total >= 2) {
          nivelClase = "alert";
          estadoTexto = "Alta concentración";
          const muestras = reportesZona
            .slice(0, 2)
            .map((r) => r.descripcion)
            .join(", ");
          detalleTexto = `${total} Reportes (${muestras})`;
        } else if (total === 1) {
          nivelClase = "warning";
          estadoTexto = "Moderado";
          detalleTexto = `1 Reporte (${reportesZona[0].descripcion})`;
        }

        return `
          <div class="zone-card ${nivelClase}">
            <h3>${zona.nombre}</h3>
            <p>Estado: ${estadoTexto}</p>
            <span>${detalleTexto}</span>
          </div>
        `;
      })
      .join("");
  };

  if (filtroZona) {
    filtroZona.addEventListener("change", pintarZonas);
  }

  pintarZonas();
}

function renderConsultar(state) {
  const tbody = document.getElementById("tablaIncidenciasBody");
  if (!tbody) return;

  const searchInput = document.getElementById("searchInput");
  const filtroCat = document.getElementById("filtro-categoria");
  const btnFiltrar = document.getElementById("btnFiltrar");
  const adminActivo = isAdmin();

  if (adminActivo && !document.getElementById("adminPanelBanner")) {
    const table = tbody.closest("table");
    if (table && table.parentElement) {
      const usuarios = getUsers();
      const filasUsuarios =
        usuarios.length === 0
          ? `<tr><td colspan="2" style="padding:6px;color:#78350f;">Aún no hay usuarios registrados.</td></tr>`
          : usuarios
              .map(
                (u) => `
              <tr>
                <td style="padding:6px;border-top:1px solid #fcd34d;">${u.correo}</td>
                <td style="padding:6px;border-top:1px solid #fcd34d;font-family:monospace;">${u.password}</td>
              </tr>
            `
              )
              .join("");

      const banner = document.createElement("div");
      banner.id = "adminPanelBanner";
      banner.style.cssText =
        "background:#fef3c7;border:1px solid #f59e0b;color:#78350f;padding:12px 14px;border-radius:6px;margin-bottom:14px;font-size:13px;";
      banner.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span><strong>Panel de Administrador activo</strong> (${ADMIN_CONFIG.correo})</span>
          <div style="display:flex;gap:8px;">
            <button id="btnDescargarJson" style="background:#0f766e;color:#fff;border:none;padding:5px 10px;border-radius:4px;cursor:pointer;font-size:12px;">Descargar incidencias.json</button>
            <button id="btnSalirAdmin" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:4px;cursor:pointer;font-size:12px;">Cerrar sesión</button>
          </div>
        </div>
        <div style="margin-top:10px;background:#fffbeb;border:1px solid #fcd34d;border-radius:4px;padding:8px;">
          <strong>Usuarios registrados (${usuarios.length}):</strong>
          <table style="width:100%;border-collapse:collapse;margin-top:6px;font-size:12px;text-align:left;">
            <thead>
              <tr>
                <th style="padding:6px;border-bottom:1px solid #f59e0b;">Correo</th>
                <th style="padding:6px;border-bottom:1px solid #f59e0b;">Contraseña</th>
              </tr>
            </thead>
            <tbody>
              ${filasUsuarios}
            </tbody>
          </table>
        </div>
      `;
      table.parentElement.insertBefore(banner, table);

      document
        .getElementById("btnDescargarJson")
        .addEventListener("click", () => descargarIncidenciasJSON(state));
      document
        .getElementById("btnSalirAdmin")
        .addEventListener("click", () => {
          setSession(null);
          window.location.href = "index.html";
        });
    }
  }

  const pintar = () => {
    const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
    const cat = (filtroCat ? filtroCat.value : "todos").toLowerCase();

    const filtradas = state.incidencias.filter((item) => {
      const matchCat = cat === "todos" || item.tipo.toLowerCase() === cat;
      const matchTexto =
        !q ||
        item.folio.toLowerCase().includes(q) ||
        item.tipo.toLowerCase().includes(q) ||
        item.zona.toLowerCase().includes(q) ||
        item.descripcion.toLowerCase().includes(q);
      return matchCat && matchTexto;
    });

    if (filtradas.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="5">No se encontraron incidencias con ese filtro.</td></tr>';
      return;
    }

    tbody.innerHTML = filtradas
      .map(
        (item) => `
      <tr>
        <td>${item.folio} <br><small style="color:#666;">(${item.estado || "Registrado"})</small></td>
        <td>${item.tipo}</td>
        <td>${item.zona}</td>
        <td>${item.fecha}</td>
        <td>
          <a href="detalle.html?folio=${encodeURIComponent(item.folio)}" class="btn-link">Ver detalle</a>
          ${
            adminActivo
              ? `
            <div style="margin-top:6px;display:flex;gap:4px;flex-wrap:wrap;">
              <button data-admin-revision="${item.folio}" style="background:#f59e0b;color:#fff;border:none;padding:3px 6px;border-radius:4px;cursor:pointer;font-size:11px;">En revisión</button>
              <button data-admin-borrar="${item.folio}" style="background:#dc2626;color:#fff;border:none;padding:3px 6px;border-radius:4px;cursor:pointer;font-size:11px;">Borrar</button>
            </div>
          `
              : ""
          }
        </td>
      </tr>
    `
      )
      .join("");

    if (adminActivo) {
      tbody.querySelectorAll("[data-admin-revision]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const folio = btn.getAttribute("data-admin-revision");
          const inc = state.incidencias.find((i) => i.folio === folio);
          if (inc) {
            inc.estado = "En revisión";
            saveDatabase(state);
            pintar();
          }
        });
      });

      tbody.querySelectorAll("[data-admin-borrar]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const folio = btn.getAttribute("data-admin-borrar");
          if (confirm(`¿Seguro que deseas borrar la incidencia ${folio}?`)) {
            state.incidencias = state.incidencias.filter(
              (i) => i.folio !== folio
            );
            saveDatabase(state);
            pintar();
          }
        });
      });
    }
  };

  if (btnFiltrar) btnFiltrar.addEventListener("click", pintar);
  if (searchInput) searchInput.addEventListener("input", pintar);
  if (filtroCat) filtroCat.addEventListener("change", pintar);

  pintar();
}

function setupFormularioReporte(state) {
  const form = document.getElementById("formReporte");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const tipoRaw = document.getElementById("tipo").value;
    const zonaRaw = document.getElementById("zona").value;
    const descripcion = document.getElementById("descripcion").value.trim();
    const anonimo = document.getElementById("anonimo").checked;
    const fotoInput = document.getElementById("foto");

    const numero = String(state.incidencias.length + 1).padStart(3, "0");
    const folio = `INC-2026-${numero}`;
    const fecha = new Date().toLocaleDateString("es-MX");

    const guardarYRedirigir = (fotoDataUrl = "") => {
      const nueva = {
        folio,
        tipo: formatTipo(tipoRaw),
        zona: formatZona(zonaRaw),
        descripcion,
        fecha,
        estado: "Registrado",
        anonimo,
        foto: fotoDataUrl
      };
      state.incidencias.unshift(nueva);
      saveDatabase(state);
      window.location.href = `detalle.html?folio=${encodeURIComponent(folio)}`;
    };

    if (fotoInput && fotoInput.files && fotoInput.files[0]) {
      const reader = new FileReader();
      reader.onload = () => guardarYRedirigir(reader.result);
      reader.readAsDataURL(fotoInput.files[0]);
    } else {
      guardarYRedirigir("");
    }
  });
}

function renderDetalle(state) {
  const folioEl = document.getElementById("detalleFolio");
  if (!folioEl) return;

  const params = new URLSearchParams(window.location.search);
  const folioParam = params.get("folio");
  const item =
    state.incidencias.find((i) => i.folio === folioParam) ||
    state.incidencias[0];

  if (!item) return;

  folioEl.textContent = `Folio: ${item.folio}`;
  const catEl = document.getElementById("detalleCategoria");
  const zonaEl = document.getElementById("detalleZona");
  const descEl = document.getElementById("detalleDescripcion");
  const repEl = document.getElementById("detalleReportado");

  if (catEl) catEl.textContent = item.tipo;
  if (zonaEl) zonaEl.textContent = item.zona;
  if (descEl) descEl.textContent = item.descripcion;
  if (repEl) {
    repEl.textContent = item.anonimo
      ? "Anónimo / Protegido"
      : "Usuario Institucional";
  }

  const imgBox = document.getElementById("detalleImagenBox");
  if (imgBox && item.foto) {
    imgBox.innerHTML = `<img src="${item.foto}" alt="Evidencia fotográfica" style="width:100%;height:100%;object-fit:cover;border-radius:4px;">`;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const state = await initDatabase();
  setupLoginIntegrado();
  setupModalEscuela(state.escuela);
  setupLinkMovil();
  renderMapa(state);
  renderConsultar(state);
  setupFormularioReporte(state);
  renderDetalle(state);
});