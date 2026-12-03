const CLAVE_GUARDADOS = "bang_guardados";

function obtenerGuardados() {
  return JSON.parse(localStorage.getItem(CLAVE_GUARDADOS)) || { terminos: [], tiendas: [] };
}

function eliminarItem(categoria, id) {
  const actual = obtenerGuardados();
  actual[categoria] = actual[categoria].filter((item) => item !== id);
  localStorage.setItem(CLAVE_GUARDADOS, JSON.stringify(actual));
  location.reload();
}

async function cargarPerfil() {
  const res = await fetch("../data/datos.json");
  const datos = await res.json();
  const guardados = obtenerGuardados();

  const cajaTerminos = document.querySelector("#guardados-terminos");
  const cajaTiendas = document.querySelector("#guardados-tiendas");

  const termsEncontrados = datos.terminos.filter((t) => guardados.terminos.includes(t.id));
  const tiendasEncontradas = datos.tiendas.filter((s) => guardados.tiendas.includes(s.id));

  cajaTerminos.innerHTML = termsEncontrados.length
    ? termsEncontrados.map((t) => `
        <article class="tarjeta">
          <span class="etiqueta">${t.tipo}</span>
          <h3>${t.termino}</h3>
          <p>${t.resumen}</p>
          <div class="acciones">
            <a class="boton-link" href="detalle.html?tipo=termino&id=${t.id}">Ver</a>
            <button type="button" onclick="eliminarItem('terminos', '${t.id}')">Quitar</button>
          </div>
        </article>
      `).join("")
    : `<article class="tarjeta"><p>Aún no guardas palabras.</p></article>`;

  cajaTiendas.innerHTML = tiendasEncontradas.length
    ? tiendasEncontradas.map((s) => `
        <article class="tarjeta">
          <span class="etiqueta etiqueta-secundaria">${s.zona}</span>
          <h3>${s.nombre}</h3>
          <p>${s.resumen}</p>
          <div class="acciones">
            <a class="boton-link" href="detalle.html?tipo=tienda&id=${s.id}">Ver</a>
            <button type="button" onclick="eliminarItem('tiendas', '${s.id}')">Quitar</button>
          </div>
        </article>
      `).join("")
    : `<article class="tarjeta"><p>Aún no guardas tiendas.</p></article>`;

  const nombresTerms = termsEncontrados.map((t) => t.termino).join(", ") || "ninguna";
  const nombresTiendas = tiendasEncontradas.map((s) => s.nombre).join(", ") || "ninguna";
  document.querySelector("#texto-compartir").value =
    `Bang!! — Mis palabras: ${nombresTerms} | Mis tiendas en La Paz: ${nombresTiendas}`;

  document.querySelector("#btn-copiar").addEventListener("click", () => {
    const campo = document.querySelector("#texto-compartir");
    campo.select();
    navigator.clipboard.writeText(campo.value);
    alert("Copiado al portapapeles");
  });
}

cargarPerfil();


