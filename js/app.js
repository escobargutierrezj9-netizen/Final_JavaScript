let solicitudes = [];

const campoCodigo = document.getElementById("codigo");
const campoNombre = document.getElementById("nombre");
const campoTipo = document.getElementById("tipo");
const campoHoras = document.getElementById("horas");
const campoNivel = document.getElementById("nivel");
const campoFiltro = document.getElementById("filtro");
const campoBuscar = document.getElementById("buscarCodigo");

const textoMensaje = document.getElementById("mensaje");
const cajaResultado = document.getElementById("resultadoBusqueda");
const cuerpoTabla = document.getElementById("cuerpoTabla");
const textoSinDatos = document.getElementById("sinDatos");
const textoNombres = document.getElementById("listaNombres");

const tiposEquipo = [
    { codigo: "E01",
    nombre: "Computador de escritorio",
    tarifa: 30000 },

    { codigo: "E02",
    nombre: "Computador portátil",
    tarifa: 35000 },

    { codigo: "E03", 
    nombre: "Impresora", 
    tarifa: 25000 },

    { codigo: "E04", 
    nombre: "Equipo de red", 
    tarifa: 40000 },

    { codigo: "E05", 
    nombre: "Servidor", 
    tarifa: 60000 }
];


function mostrarMensaje(texto, esError) {
    textoMensaje.textContent = texto;
    if (esError) {
        textoMensaje.className = "mensaje error";
    } else {
        textoMensaje.className = "mensaje ok";
    }
}

function formatoDinero(valor) {
    return "$" + valor;
}

function buscarTipo(codigoTipo) {
    for (let i = 0; i < tiposEquipo.length; i++) {
        if (tiposEquipo[i].codigo === codigoTipo) {
            return tiposEquipo[i];
        }
    }
    return null;
}

function codigoExiste(codigo) {
    const codigoNormalizado = codigo.trim().toUpperCase();
    for (let i = 0; i < solicitudes.length; i++) {
        if (solicitudes[i].codigo.toUpperCase() === codigoNormalizado) {
            return true;
        }
    }
    return false;
}

function calcularPrioridad(nivel) {
    if (nivel <= 2) {
        return "Baja";
    } else if (nivel === 3) {
        return "Media";
    } else {
        return "Alta";
    }
}

function calcularCosto(horas, tarifa, prioridad) {
    const costoBase = horas * tarifa;
    if (prioridad === "Alta") {
        return costoBase + costoBase * 15 / 100;
    }
    return costoBase;
}

function registrarSolicitud() {
    const codigo = campoCodigo.value.trim().toUpperCase();
    const nombre = campoNombre.value.trim();
    const horasTexto = campoHoras.value.trim();
    const nivelTexto = campoNivel.value.trim();
    const horas = Number(horasTexto);
    const nivel = Number(nivelTexto);

if (codigo === "" || nombre === "" || horasTexto === "" || nivelTexto === "") {
    mostrarMensaje("Todos los campos son obligatorios.", true);
    return;
}


if (codigoExiste(codigo)) {
    mostrarMensaje(`El código ${codigo} ya está registrado.`, true);
    return;
}

if (horas % 1 !== 0 || horas <= 0) {
    mostrarMensaje("Las horas deben ser un número entero mayor que cero.", true);
    return;
}

if (nivel % 1 !== 0 || nivel < 1 || nivel > 5) {
    mostrarMensaje("El nivel de afectación debe ser un número entero entre 1 y 5.", true);
    return;
    }


const tipo = buscarTipo(campoTipo.value);
const prioridad = calcularPrioridad(nivel);
const costo = calcularCosto(horas, tipo.tarifa, prioridad);


const nuevaSolicitud = {
    codigo: codigo,
    nombre: nombre,
    tipo: tipo.nombre,
    horas: horas,
    nivel: nivel,
    prioridad: prioridad,
    costo: costo
};

solicitudes.push(nuevaSolicitud);

campoCodigo.value = "";
campoNombre.value = "";
campoHoras.value = "";
campoNivel.value = "";
campoCodigo.focus();

mostrarMensaje(`Solicitud ${codigo} registrada correctamente.`, false);
actualizarPantalla();
}

function dibujarTabla(lista) {
    let contenido = "";

    if (lista.length === 0) {
        textoSinDatos.textContent = "No hay solicitudes para mostrar.";
    } else {
        textoSinDatos.textContent = "";
}

for (let i = 0; i < lista.length; i++) {
    const solicitud = lista[i];

    let clase = "baja";
    if (solicitud.prioridad === "Alta") {
        clase = "alta";
    } else if (solicitud.prioridad === "Media") {
        clase = "media";
    }

contenido += `
    <tr>
        <td>${solicitud.codigo}</td>
        <td>${solicitud.nombre}</td>
        <td>${solicitud.tipo}</td>
        <td>${solicitud.horas}</td>
        <td class="${clase}">${solicitud.prioridad}</td>
        <td>${formatoDinero(solicitud.costo)}</td>
    </tr>`;
}

    cuerpoTabla.innerHTML = contenido;
}

function mostrarNombres() {
    const nombres = solicitudes.map(function (solicitud) {
        return solicitud.nombre;
    });

    if (nombres.length === 0) {
        textoNombres.textContent = "Aún no hay equipos registrados.";
    } else {
        let texto = "";
        for (let i = 0; i < nombres.length; i++) {
            if (i > 0) {
                texto += ", ";
            }
            texto += nombres[i];
        }
        textoNombres.textContent = texto;
    }
}

function filtrarPorPrioridad() {
    const prioridadElegida = campoFiltro.value;

    if (prioridadElegida === "Todas") {
        dibujarTabla(solicitudes);
    } else {
        const filtradas = solicitudes.filter(function (solicitud) {
            return solicitud.prioridad === prioridadElegida;
        });
        dibujarTabla(filtradas);
    }
}

function buscarPorCodigo() {
    const codigoBuscado = campoBuscar.value.trim().toUpperCase();

    if (codigoBuscado === "") {
        cajaResultado.innerHTML = "<p>Escriba un código para buscar.</p>";
        return;
}

    const encontrada = solicitudes.find(function (solicitud) {
        return solicitud.codigo.toUpperCase() === codigoBuscado;
    });

    if (encontrada === undefined) {
        cajaResultado.innerHTML = `<p>No existe ninguna solicitud con el código ${codigoBuscado}.</p>`;
    } else {
        cajaResultado.innerHTML = `
            <p><strong>Código:</strong> ${encontrada.codigo}</p>
            <p><strong>Equipo:</strong> ${encontrada.nombre}</p>
            <p><strong>Tipo:</strong> ${encontrada.tipo}</p>
            <p><strong>Horas estimadas:</strong> ${encontrada.horas}</p>
            <p><strong>Nivel de afectación:</strong> ${encontrada.nivel}</p>
            <p><strong>Prioridad:</strong> ${encontrada.prioridad}</p>
            <p><strong>Costo final:</strong> ${formatoDinero(encontrada.costo)}</p>`;
    }
}

function mostrarIndicadores() {
    let cantidadAlta = 0;
    let sumaHoras = 0;
    let sumaCostos = 0;

    for (let i = 0; i < solicitudes.length; i++) {
        if (solicitudes[i].prioridad === "Alta") {
            cantidadAlta = cantidadAlta + 1;
        }
        sumaHoras = sumaHoras + solicitudes[i].horas;
        sumaCostos = sumaCostos + solicitudes[i].costo;
    }

    document.getElementById("totalSolicitudes").textContent = solicitudes.length;
    document.getElementById("totalAlta").textContent = cantidadAlta;
    document.getElementById("totalHoras").textContent = sumaHoras;
    document.getElementById("costoTotal").textContent = formatoDinero(sumaCostos);
}

function actualizarPantalla() {
    filtrarPorPrioridad();
    mostrarNombres();
    mostrarIndicadores();
}

function limpiarRegistros() {
    solicitudes = [];
    cajaResultado.innerHTML = "";
    campoFiltro.value = "Todas";
    campoBuscar.value = "";
    mostrarMensaje("Se eliminaron todas las solicitudes.", false);
    actualizarPantalla();
}

document.getElementById("botonRegistrar").addEventListener("click", registrarSolicitud);
document.getElementById("botonBuscar").addEventListener("click", buscarPorCodigo);
document.getElementById("botonLimpiar").addEventListener("click", limpiarRegistros);
campoFiltro.addEventListener("change", filtrarPorPrioridad);

actualizarPantalla();