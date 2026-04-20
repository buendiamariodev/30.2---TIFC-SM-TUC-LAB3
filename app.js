// var API_KEY = "cj74RZ9o795kCpGJe2J9X5SStEzNmRAi8ZzszXlJ";
// mi llave no funciona, así que usaré la demo key que la NASA proporciona para pruebas

var API_KEY  = "DEMO_KEY";
var BASE_URL = "https://api.nasa.gov/planetary/apod";



//  VARIABLE GLOBAL
var apodActual = null;



//  fetchToday()

function fetchToday() {
  document.getElementById("dateInput").value = "";
  fetchAPOD();
}



//  fetchAPOD()

function fetchAPOD() {
  var fechaInput = document.getElementById("dateInput").value;
  var hoy        = obtenerFechaHoy();

  if (fechaInput && fechaInput > hoy) {
    mostrarError("La NASA aún no tiene imágenes del futuro. 🚀");
    return;
  }


  var params = { api_key: API_KEY };
  if (fechaInput) {
    params.date = fechaInput;
  }

  mostrarCargando();


  axios.get(BASE_URL, { params: params })
    .then(function(response) {
      // Con axios, los datos están en response.data directamente
      var data = response.data;

      apodActual = {
        title:      data.title,
        date:       data.date,
        explanation: data.explanation,
        mediaType:  data.media_type,     // "image" o "video"
        url:        data.url,
        hdurl:      data.hdurl || data.url,
        copyright:  data.copyright || null
      };

      mostrarAPOD(apodActual);
    })
    .catch(function(error) {
      // Con axios el error se atrapa directamente aquí
      // a diferencia de fetch que solo lo lanza en errores de red
      if (error.response && error.response.status === 404) {
        mostrarError("No se encontró una APOD para esa fecha.");
      } else if (error.response && error.response.status === 429) {
        mostrarError("Límite de solicitudes alcanzado. Intenta en unos minutos.");
      } else {
        mostrarError("Error al conectar con la NASA. Intenta de nuevo.");
      }
    });
}

function saveFavorite() {
  if (!apodActual) {
    alert("Primero carga una imagen.");
    return;
  }

  var guardados  = localStorage.getItem("apod_favoritos");
  var favoritos  = guardados ? JSON.parse(guardados) : [];

  var yaExiste = favoritos.some(function(fav) {
    return fav.date === apodActual.date;
  });

  if (yaExiste) {
    alert("Esta APOD ya está en tus favoritos.");
    return;
  }

  favoritos.push(apodActual);
  localStorage.setItem("apod_favoritos", JSON.stringify(favoritos));

  updateFavoritesList();
  alert("¡Guardado: " + apodActual.title + "!");
}


// elliminar favoritos
function removeFavorite(fecha) {
  var guardados = localStorage.getItem("apod_favoritos");
  var favoritos = guardados ? JSON.parse(guardados) : [];

  // filtrar
  favoritos = favoritos.filter(function(fav) {
    return fav.date !== fecha;
  });

  localStorage.setItem("apod_favoritos", JSON.stringify(favoritos));
  updateFavoritesList();
}


//  Borra todos los favoritos
// 
function clearFavorites() {
  if (confirm("¿Borrar todos los favoritos?")) {
    localStorage.removeItem("apod_favoritos");
    updateFavoritesList();
  }
}


//  Al hacer clic en un favorito, carga esa APOD

function loadFromFavorite(fecha) {
  var guardados = localStorage.getItem("apod_favoritos");
  var favoritos = guardados ? JSON.parse(guardados) : [];

  var apod = favoritos.find(function(fav) {
    return fav.date === fecha;
  });

  if (apod) {
    apodActual = apod;
    mostrarAPOD(apod);
    // Actualizar el input de fecha para consistencia visual
    document.getElementById("dateInput").value = apod.date;
    // Scroll suave al visualizador en móvil
    document.getElementById("apodResultado").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}


function updateFavoritesList() {
  var guardados   = localStorage.getItem("apod_favoritos");
  var favoritos   = guardados ? JSON.parse(guardados) : [];

  var lista       = document.getElementById("favoritosList");
  var estadoVacio = document.getElementById("favVacio");
  var btnLimpiar  = document.getElementById("btnLimpiar");
  var contador    = document.getElementById("contadorFav");

  // Limpiar lista anterior
  lista.innerHTML = "";

  // Actualizar contador
  contador.textContent = favoritos.length;

  if (favoritos.length === 0) {
    estadoVacio.classList.remove("d-none");
    btnLimpiar.classList.add("d-none");
    return;
  }

  estadoVacio.classList.add("d-none");
  btnLimpiar.classList.remove("d-none");

  // Mostrar en orden más reciente primero
  var favoritosOrdenados = favoritos.slice().reverse();

  favoritosOrdenados.forEach(function(fav) {
    var item = document.createElement("div");
    item.classList.add("fav-item");

    // Thumbnail: imagen o ícono de video
    var thumbHTML;
    if (fav.mediaType === "image") {
      thumbHTML = '<img class="fav-item-thumb" src="' + fav.url + '" alt="' + fav.title + '" loading="lazy" />';
    } else {
      thumbHTML = '<div class="fav-item-thumb video-thumb">🎬</div>';
    }

    item.innerHTML =
      thumbHTML +
      '<div class="fav-item-info">' +
        '<div class="fav-item-titulo">' + fav.title + '</div>' +
        '<div class="fav-item-fecha">' + fav.date + '</div>' +
      '</div>' +
      '<button class="fav-item-remove" title="Eliminar favorito" onclick="removeFavorite(\'' + fav.date + '\'); event.stopPropagation();">' +
        '<i class="bi bi-x-lg"></i>' +
      '</button>';

    // Clic en el item carga esa APOD
    item.addEventListener("click", function() {
      loadFromFavorite(fav.date);
    });

    lista.appendChild(item);
  });
}


// =============================================
//  FUNCIONES AUXILIARES DE UI
// =============================================

function mostrarCargando() {
  document.getElementById("estadoInicio").classList.add("d-none");
  document.getElementById("estadoError").classList.add("d-none");
  document.getElementById("apodResultado").classList.add("d-none");
  document.getElementById("estadoCargando").classList.remove("d-none");
}

function mostrarError(mensaje) {
  document.getElementById("estadoInicio").classList.add("d-none");
  document.getElementById("estadoCargando").classList.add("d-none");
  document.getElementById("apodResultado").classList.add("d-none");
  document.getElementById("errorMsg").textContent = mensaje;
  document.getElementById("estadoError").classList.remove("d-none");
}

function mostrarAPOD(apod) {
  document.getElementById("estadoInicio").classList.add("d-none");
  document.getElementById("estadoCargando").classList.add("d-none");
  document.getElementById("estadoError").classList.add("d-none");

  // Fecha y copyright
  document.getElementById("apodFecha").textContent = apod.date;
  document.getElementById("apodCopyright").textContent =
    apod.copyright ? "© " + apod.copyright.trim() : "";

  // Título
  document.getElementById("apodTitulo").textContent = apod.title;

  // Media: imagen o video
  var mediaContainer = document.getElementById("apodMedia");
  mediaContainer.innerHTML = "";

  if (apod.mediaType === "image") {
    var img = document.createElement("img");
    img.src = apod.url;
    img.alt = apod.title;
    img.loading = "lazy";
    mediaContainer.appendChild(img);
  } else if (apod.mediaType === "video") {
    // Para videos (normalmente YouTube), usamos un iframe
    var iframe = document.createElement("iframe");
    iframe.src = apod.url;
    iframe.allowFullscreen = true;
    iframe.allow = "autoplay; encrypted-media";
    mediaContainer.appendChild(iframe);
  } else {
    mediaContainer.innerHTML =
      '<div class="video-notice">Contenido multimedia: <a href="' + apod.url + '" target="_blank">Ver aquí</a></div>';
  }

  // Explicación científica
  document.getElementById("apodExplicacion").textContent = apod.explanation;

  // Mostrar el bloque resultado
  document.getElementById("apodResultado").classList.remove("d-none");
}

// Retorna la fecha de hoy en formato YYYY-MM-DD
// (lo que requiere el input type="date" y la NASA API)
function obtenerFechaHoy() {
  var hoy = new Date();
  var y   = hoy.getFullYear();
  var m   = String(hoy.getMonth() + 1).padStart(2, "0");
  var d   = String(hoy.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}


// =============================================
//  ESTRELLAS DE FONDO (generadas dinámicamente)
// =============================================
function generarEstrellas() {
  var contenedor = document.getElementById("stars-bg");
  var cantidad   = 120;

  for (var i = 0; i < cantidad; i++) {
    var estrella      = document.createElement("div");
    estrella.classList.add("star");

    var size  = Math.random() * 2.5 + 0.5;
    var x     = Math.random() * 100;
    var y     = Math.random() * 100;
    var dur   = (Math.random() * 4 + 2).toFixed(1) + "s";
    var delay = (Math.random() * 5).toFixed(1) + "s";
    var minOp = (Math.random() * 0.2 + 0.1).toFixed(2);
    var maxOp = (Math.random() * 0.5 + 0.5).toFixed(2);

    estrella.style.cssText =
      "width:" + size + "px;" +
      "height:" + size + "px;" +
      "left:" + x + "%;" +
      "top:" + y + "%;" +
      "--dur:" + dur + ";" +
      "--delay:" + delay + ";" +
      "--min-op:" + minOp + ";" +
      "--max-op:" + maxOp + ";";

    contenedor.appendChild(estrella);
  }
}


// =============================================
//  LÍMITE DE FECHA EN EL INPUT
//  Impide que el usuario pueda seleccionar
//  fechas futuras directamente desde el picker
// =============================================
function configurarInputFecha() {
  var input = document.getElementById("dateInput");
  input.max = obtenerFechaHoy();
  // La NASA APOD empezó el 16 de junio de 1995
  input.min = "1995-06-16";
}


// =============================================
//  INICIALIZACIÓN
//  Al cargar la página ejecutamos estas acciones
// =============================================
generarEstrellas();
configurarInputFecha();
updateFavoritesList();
fetchToday();         // Carga automáticamente la APOD del día
