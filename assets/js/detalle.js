const CLAVE_GUARDADOS = "bang_guardados";

function guardarItem(categoria, id) {
  const actual = JSON.parse(localStorage.getItem(CLAVE_GUARDADOS)) || { terminos: [], tiendas: [] };
  if (!actual[categoria].includes(id)) {
    actual[categoria].push(id);
    localStorage.setItem(CLAVE_GUARDADOS, JSON.stringify(actual));
    alert("Guardado en tu perfil");
  }
}


async function cargarDetalle() {
  const params = new URLSearchParams(window.location.search);
  const tipo = params.get("tipo");
  const id = params.get("id");

  const res = await fetch("../data/datos.json");
  const datos = await res.json();
  const caja =document.querySelector("#detalle-caja");

  if (tipo === "termino") {
    const item = datos.terminos.find((t) => t.id === id);
    if (!item) {
      caja.textContent = "Término no encontrado.";
      return;
    }

    document.title = `${item.termino} · Bang!!`;

    const linksTiendas = (item.tiendas || []).map((idTienda) => {
      const tienda = datos.tiendas.find((s) => s.id === idTienda);
      return tienda ? `<a href="detalle.html?tipo=tienda&id=${tienda.id}">${tienda.nombre}</a>` : "";
    }).join("");

    caja.innerHTML = `
      <span class="etiqueta">${item.tipo}</span>
      <h2>${item.termino}</h2>
      <p>${item.definicionLarga || item.resumen}</p>
      ${item.popularizacion ? `<p><strong>Popularización:</strong> ${item.popularizacion}</p>` : ""}
      <p><strong>Tiendas conectadas en La Paz:</strong></p>
      <div class="enlaces-conexion">${linksTiendas}</div>
      <div class="acciones">
        <button type="button" onclick="guardarItem('terminos', '${item.id}')">Guardar palabra</button>
        <a class="boton-link" href="../index.html">Volver al inicio</a>
      </div>
    `;
  } else if (tipo === "tienda") {
    const tienda = datos.tiendas.find((s) => s.id === id);
    if (!tienda) {
      caja.textContent = "Tienda no encontrada.";
      return;
    }

    document.title = `${tienda.nombre} · Bang!!`;


    const linksTerminos = (tienda.terminos || []).map((idTerm) => {
      const term = datos.terminos.find((t) => t.id === idTerm);
      return term ? `<a href="detalle.html?tipo=termino&id=${term.id}">${term.termino}</a>` : "";
    }).join("");

    const fotos = (tienda.imagenes || []).slice(0, 3).map((ruta, idx) => `
      <img src="../${ruta}" alt="${tienda.nombre} foto ${idx + 1}" onerror="this.style.display='none'">
    `).join("");

    caja.innerHTML = `
      <span class="etiqueta etiqueta-secundaria">${tienda.zona}</span>
      <h2>${tienda.nombre}</h2>
      <p>${tienda.descripcion || tienda.resumen}</p>
      ${tienda.direccion ? `<p><strong>Ubicación:</strong> ${tienda.direccion}</p>` : ""}
      ${tienda.horarios ? `<p><strong>Horarios habituales:</strong> ${tienda.horarios}</p>` : ""}
      ${fotos ? `<div class="galeria-tienda">${fotos}</div>` : ""}
      <p><strong>Términos relacionados:</strong></p>
      <div class="enlaces-conexion">${linksTerminos}</div>
      <div class="acciones">
        <button type="button" onclick="guardarItem('tiendas', '${tienda.id}')">Guardar tienda</button>
        ${tienda.mapsUrl ? `<a class="boton-link" href="${tienda.mapsUrl}" target="_blank" rel="noopener">Ir a Google Maps</a>` : ""}
      </div>
    `;
  } else {
    caja.textContent = "Selecciona un término o tienda desde el inicio.";
  }
}

cargarDetalle();
