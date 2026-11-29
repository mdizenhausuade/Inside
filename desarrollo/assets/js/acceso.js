/* Inside - validación del acceso (iniciar sesión y registro).
   Esta página no guarda cuentas ni contraseñas: no hay servidor.
   Solo valida los datos que escribe el usuario y muestra la vista previa de la foto. */
(function () {
  "use strict";

  var MAIL = /^[A-Za-z0-9._%+\-]+@uade\.edu\.ar$/;
  var FOTO_TIPOS = ["image/jpeg", "image/png", "image/webp"];
  var FOTO_MAX = 2 * 1024 * 1024; // 2 MB

  var estado = document.getElementById("estado-acceso");
  var fotoInput = document.getElementById("reg-foto");
  var preview = document.getElementById("foto-preview");
  var urlFoto = null;

  function fotoValida(archivo) {
    return FOTO_TIPOS.indexOf(archivo.type) !== -1 && archivo.size <= FOTO_MAX;
  }

  // Mensaje de error: el <small class="campo-error"> que está dentro del mismo bloque
  function errorDe(campo) {
    return campo.parentElement.querySelector(".campo-error");
  }

  // Valida un campo y muestra u oculta su mensaje
  function validar(campo) {
    var ok = campo.checkValidity(); // required, minlength, pattern (legajo)

    if (ok && campo.name === "mail") {
      ok = MAIL.test(campo.value.trim());
    }
    if (ok && campo.type === "file" && campo.files.length > 0) {
      ok = fotoValida(campo.files[0]);
    }

    var error = errorDe(campo);
    if (ok) {
      campo.classList.remove("is-invalid");
      campo.removeAttribute("aria-invalid");
      if (error) { error.classList.remove("visible"); }
    } else {
      campo.classList.add("is-invalid");
      campo.setAttribute("aria-invalid", "true");
      if (error) { error.classList.add("visible"); }
    }
    return ok;
  }

  // Vista previa de la foto
  fotoInput.addEventListener("change", function () {
    var archivo = fotoInput.files[0];

    if (urlFoto) {
      URL.revokeObjectURL(urlFoto);
      urlFoto = null;
    }

    if (archivo && fotoValida(archivo)) {
      urlFoto = URL.createObjectURL(archivo);
      preview.src = urlFoto;
      preview.hidden = false;
    } else {
      preview.hidden = true;
      preview.removeAttribute("src");
    }
  });

  // Cada formulario (login y registro)
  document.querySelectorAll("form.panel").forEach(function (form) {
    var campos = form.querySelectorAll("input[required]");

    campos.forEach(function (campo) {
      campo.addEventListener("blur", function () {
        if (campo.value !== "" || (campo.type === "file" && campo.files.length > 0)) {
          validar(campo);
        }
      });
      campo.addEventListener("change", function () {
        validar(campo);
      });
    });

    form.addEventListener("submit", function (evento) {
      evento.preventDefault();

      var primerError = null;
      campos.forEach(function (campo) {
        if (!validar(campo) && !primerError) {
          primerError = campo;
        }
      });

      if (primerError) {
        estado.className = "alert alert-danger mt-3";
        estado.textContent = "Revisá los campos marcados en rojo.";
        primerError.focus();
        return;
      }

      estado.className = "alert alert-success mt-3";
      estado.textContent = form.classList.contains("panel-login")
        ? "Datos válidos. Todavía no se verifica la cuenta, porque no hay servidor."
        : "Datos válidos. Todavía no se crea la cuenta, porque no hay servidor.";
    });
  });
})();