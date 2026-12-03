const CLAVE_GUARDADOS = "bang_guardados";
let datosGlobales = { terminos: [], tiendas: [] };

function obtenerGuardados() {
  const guardado = JSON.parse(localStorage.getItem(CLAVE_GUARDADOS));
  return guardado || { terminos: [], tiendas: [] };
}

function guardarItem(categoria, id) {
  const actual = obtenerGuardados();
  if (!actual[categoria].includes(id)) {
    actual[categoria].push(id);
    localStorage.setItem(CLAVE_GUARDADOS, JSON.stringify(actual));
    alert("Guardado en tu perfil");
  }
}

function normalizar(texto) {
  return (texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}


function buscarCorreccion(textoBuscado) {
  const limpio = normalizar(textoBuscado);
  if (limpio.length < 3) return null;

  for (const t of datosGlobales.terminos) {
    const terminoNorm = normalizar(t.termino);
    if (terminoNorm === limpio) return null;

    const variantes = (t.correcciones || []).map(normalizar);
    if (variantes.includes(limpio)) {
      return t.termino;
    }

    if (terminoNorm.startsWith(limpio.slice(0, 4)) && Math.abs(terminoNorm.length - limpio.length) <= 3) {
      return t.termino;
    }
  }
  return null;
}

function pintarTerminos(lista, esVistaDestacada) {
  const contenedor = document.querySelector("#lista-terminos");
  const titulo = document.querySelector("#titulo-glosario");
  contenedor.innerHTML = "";

  if (titulo) {
    titulo.textContent = esVistaDestacada
      ? "Términos más buscados (Oficial y Fans)"
      : `Resultados del glosario (${lista.length})`;
  }


  if (!lista.length) {
    contenedor.innerHTML = `<article class="tarjeta"><p>No se encontraron términos con esa búsqueda.</p></article>`;
    return;
  }

  lista.forEach((t) => {
    const tiendasHtml = (t.tiendas || []).map((idTienda) => {
      const tienda = datosGlobales.tiendas.find((item) => item.id === idTienda);
      if (!tienda) return "";
      return `<a href="pages/detalle.html?tipo=tienda&id=${tienda.id}">${tienda.nombre}</a>`;
    }).join("");

    const card = document.createElement("article");
    card.className = "tarjeta";
    card.innerHTML = `
      <span class="etiqueta">${t.tipo}</span>
      <h3>${t.termino}</h3>
      <p>${t.resumen}</p>
      <p><strong>Tiendas relacionadas:</strong></p>
      <div class="enlaces-conexion">${tiendasHtml}</div>
      <div class="acciones">
        <a class="boton-link" href="pages/detalle.html?tipo=termino&id=${t.id}">Ver detalle</a>
        <button type="button" onclick="guardarItem('terminos', '${t.id}')">Guardar</button>
      </div>
    `;
    contenedor.append(card);
  });
}

function pintarTiendas(lista) {
  const contenedor = document.querySelector("#lista-tiendas");
  contenedor.innerHTML = "";

  if (!lista.length) {
    contenedor.innerHTML = `<article class="tarjeta"><p>No se encontraron tiendas con esa búsqueda.</p></article>`;
    return;
  }

  lista.forEach((s) => {
    const terminosHtml = (s.terminos || []).map((idTerm) => {
      const term = datosGlobales.terminos.find((item) => item.id === idTerm);
      if (!term) return "";
      return `<a href="pages/detalle.html?tipo=termino&id=${term.id}">${term.termino}</a>`;
    }).join("");

    const imgPortada = Array.isArray(s.imagenes) && s.imagenes[0]
      ? `<img class="tarjeta-img-portada" src="${s.imagenes[0]}" alt="${s.nombre}" onerror="this.style.display='none'">`
      : "";

    const card = document.createElement("article");
    card.className = "tarjeta";
    card.innerHTML = `
      ${imgPortada}
      <span class="etiqueta etiqueta-secundaria">${s.zona}</span>
      <h3>${s.nombre}</h3>
      <p>${s.resumen}</p>
      <p><strong>Términos relacionados:</strong></p>
      <div class="enlaces-conexion">${terminosHtml}</div>
      <div class="acciones">
        <a class="boton-link" href="pages/detalle.html?tipo=tienda&id=${s.id}">Ver tienda</a>
        <button type="button" onclick="guardarItem('tiendas', '${s.id}')">Guardar</button>
      </div>
    `;
    contenedor.append(card);
  });
}

function filtrarTodo() {
  const textoRaw = document.querySelector("#buscador").value;
  const texto = normalizar(textoRaw);
  const tipo = document.querySelector("#filtro-tipo").value;
  const cajaCorreccion = document.querySelector("#correccion");

  const sugerencia = buscarCorreccion(textoRaw);
  if (sugerencia) {
    cajaCorreccion.hidden = false;
    cajaCorreccion.innerHTML = `<span>¿Quisiste decir <strong>${sugerencia}</strong>?</span> <button type="button" id="btn-corregir">Usar "${sugerencia}"</button>`;
    document.querySelector("#btn-corregir").addEventListener("click", () => {
      document.querySelector("#buscador").value = sugerencia;
      filtrarTodo();
    });
  } else {
    cajaCorreccion.hidden = true;
  }

  const sinFiltroActivo = texto === "" && tipo === "todos";

  if (sinFiltroActivo) {
    const destacados = datosGlobales.terminos.filter((t) => t.destacado).slice(0, 6);
    pintarTerminos(destacados, true);
    pintarTiendas(datosGlobales.tiendas);
    return;
  }

  const terminosFiltrados = datosGlobales.terminos.filter((t) => {
    const coincideTipo = tipo === "todos" || t.tipo === tipo;
    const bolsa = normalizar(
      [t.termino, t.resumen, ...(t.correcciones || [])].join(" ")
    );
    const coincideTexto = texto === "" || bolsa.includes(texto);
    return coincideTipo && coincideTexto;
  });

  const tiendasFiltradas = datosGlobales.tiendas.filter((s) => {
    if (tipo !== "todos" && texto === "") return false;
    const bolsa = normalizar([s.nombre, s.zona, s.resumen, s.direccion].join(" "));
    return texto === "" || bolsa.includes(texto);
  });

  pintarTerminos(terminosFiltrados, false);
  pintarTiendas(tiendasFiltradas);
}

async function iniciar() {
  const respuesta = await fetch("data/datos.json");
  datosGlobales = await respuesta.json();

  filtrarTodo();

  document.querySelector("#buscador").addEventListener("input", filtrarTodo);
  document.querySelector("#filtro-tipo").addEventListener("change", filtrarTodo);
  document.querySelector("#btn-limpiar").addEventListener("click", () => {
    document.querySelector("#buscador").value = "";
    document.querySelector("#filtro-tipo").value = "todos";
    filtrarTodo();
  });
}

iniciar();

