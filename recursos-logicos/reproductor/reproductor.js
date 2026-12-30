/* ==========================================
   REPRODUCTOR DE VIDEO
   REZA CON EL PAPA
   Parroquia San Juan Pablo II
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================
       ELEMENTOS PRINCIPALES
       ========================================== */

    const reproductor = document.getElementById("reproductor-reza");

    if (!reproductor) return;

    const video = reproductor.querySelector("video");

    const portada = reproductor.querySelector(
        ".reproductor__portada"
    );

    const botonesPlay = reproductor.querySelectorAll(
        '[data-action="play"]'
    );

    const botonPause = reproductor.querySelector(
        '[data-action="pause"]'
    );

    const botonSubtitulos = reproductor.querySelector(
        '[data-action="subtitles"]'
    );

    const botonFullscreen = reproductor.querySelector(
        '[data-action="fullscreen"]'
    );

    const elementoPista = reproductor.querySelector(
        'track[kind="subtitles"]'
    );

    if (!video) {
        console.error("No se encontró el video.");
        return;
    }

    /* ==========================================
       CONFIGURACIÓN INICIAL
       ========================================== */

    video.controls = false;
    video.volume = 1;
    video.playbackRate = 1;
    video.playsInline = true;

    video.removeAttribute("controls");

    let transicionIniciada = false;
    let controlesTemporizador = null;

    /* ==========================================
       SUBTÍTULOS WEBVTT
       ========================================== */

    let pista = null;
    let subtitulosDisponibles = false;
    let subtitulosActivos = false;

    if (elementoPista) {

        pista = elementoPista.track;

        // Mantener la pista cargada sin mostrarla.
        pista.mode = "hidden";

        elementoPista.addEventListener("load", () => {

            subtitulosDisponibles = true;
            pista.mode = "hidden";

            console.log(
                "Subtítulos cargados correctamente."
            );

        });

        elementoPista.addEventListener("error", () => {

            subtitulosDisponibles = false;

            console.error(
                "Error al cargar subtítulos:",
                elementoPista.src
            );

        });

        if (elementoPista.readyState === 2) {
            subtitulosDisponibles = true;
        }

    } else {

        console.error(
            "No se encontró el elemento TRACK."
        );

    }

    function actualizarSubtitulos() {

        if (!botonSubtitulos || !pista) return;

        if (
            !subtitulosDisponibles &&
            elementoPista.readyState !== 2
        ) {

            console.warn(
                "Los subtítulos todavía no están disponibles."
            );

            return;
        }

        subtitulosDisponibles = true;
        subtitulosActivos = !subtitulosActivos;

        pista.mode = subtitulosActivos
            ? "showing"
            : "hidden";

        botonSubtitulos.setAttribute(
            "aria-pressed",
            String(subtitulosActivos)
        );

        botonSubtitulos.setAttribute(
            "aria-label",
            subtitulosActivos
                ? "Desactivar subtítulos"
                : "Activar subtítulos"
        );

        const imagen = botonSubtitulos.querySelector("img");

        if (imagen) {

            imagen.src = subtitulosActivos
                ? botonSubtitulos.dataset.activeImage
                : botonSubtitulos.dataset.inactiveImage;

        }

    }

    if (botonSubtitulos) {

        botonSubtitulos.addEventListener(
            "click",
            actualizarSubtitulos
        );

    }

    /* ==========================================
       PORTADA Y TRANSICIÓN
       ========================================== */

    function ocultarPortada() {

        if (!portada) return;

        portada.classList.add(
            "reproductor__portada--salida"
        );

        setTimeout(() => {

            portada.hidden = true;

            video.classList.add(
                "reproductor__video--entrada"
            );

        }, 700);

    }

    async function reproducir() {

        try {

            if (!transicionIniciada) {

                transicionIniciada = true;

                await video.play();

                ocultarPortada();

            } else {

                await video.play();

            }

        } catch (error) {

            console.error(
                "No se pudo reproducir el video:",
                error
            );

            transicionIniciada = false;

        }

    }

    function pausar() {
        video.pause();
    }

    botonesPlay.forEach(boton => {

        boton.addEventListener(
            "click",
            reproducir
        );

    });

    if (botonPause) {

        botonPause.addEventListener(
            "click",
            pausar
        );

    }

    if (portada) {

        portada.addEventListener("click", event => {

            if (event.target.closest("button")) return;

            reproducir();

        });

    }

    /* ==========================================
       ESTADO DE REPRODUCCIÓN
       ========================================== */

    function actualizarEstado() {

        const reproduciendo =
            !video.paused && !video.ended;

        reproductor.classList.toggle(
            "reproductor--reproduciendo",
            reproduciendo
        );

        if (botonPause) {
            botonPause.hidden = !reproduciendo;
        }

        botonesPlay.forEach(boton => {
            boton.hidden = reproduciendo;
        });

    }

    video.addEventListener(
        "play",
        actualizarEstado
    );

    video.addEventListener(
        "pause",
        actualizarEstado
    );

    video.addEventListener(
        "ended",
        actualizarEstado
    );

    /* ==========================================
       PANTALLA COMPLETA
       ========================================== */

    async function cambiarPantallaCompleta() {

        try {

            if (!document.fullscreenElement) {

                await reproductor.requestFullscreen();

            } else {

                await document.exitFullscreen();

            }

        } catch (error) {

            console.error(
                "Error al cambiar pantalla completa:",
                error
            );

        }

    }

    if (botonFullscreen) {

        botonFullscreen.addEventListener(
            "click",
            cambiarPantallaCompleta
        );

    }

    function actualizarPantallaCompleta() {

        if (!botonFullscreen) return;

        const activa = Boolean(
            document.fullscreenElement
        );

        botonFullscreen.setAttribute(
            "aria-label",
            activa
                ? "Salir de pantalla completa"
                : "Pantalla completa"
        );

        const imagen = botonFullscreen.querySelector("img");

        if (imagen) {

            imagen.src = activa
                ? botonFullscreen.dataset.exitImage
                : botonFullscreen.dataset.enterImage;

        }

    }

    document.addEventListener(
        "fullscreenchange",
        actualizarPantallaCompleta
    );

    /* ==========================================
       CONTROLES AUTOMÁTICOS
       ========================================== */

    function mostrarControles() {

        reproductor.classList.add(
            "reproductor--mostrar-controles"
        );

        clearTimeout(controlesTemporizador);

        if (!video.paused) {

            controlesTemporizador = setTimeout(() => {

                reproductor.classList.remove(
                    "reproductor--mostrar-controles"
                );

            }, 3000);

        }

    }

    reproductor.addEventListener(
        "mousemove",
        mostrarControles
    );

    reproductor.addEventListener(
        "touchstart",
        mostrarControles
    );

    video.addEventListener("play", () => {

        reproductor.classList.remove(
            "reproductor--mostrar-controles"
        );

    });

    video.addEventListener(
        "pause",
        mostrarControles
    );

    /* ==========================================
       MEDIA SESSION API
       CONTROLES MULTIMEDIA DEL SISTEMA
       ========================================== */

    function configurarMediaSession() {

        if (!("mediaSession" in navigator)) {

            console.warn(
                "Media Session API no disponible."
            );

            return;

        }

        navigator.mediaSession.metadata =
            new MediaMetadata({

                title: "Reza con el Papa",

                artist: "Parroquia San Juan Pablo II",

                album: "Intención de oración - Diciembre 2026",

                artwork: [
                    {
                        src: "https://sanjuanpabloiipomoca.org/recursos-visuales/reproductor/diciembre-2026.jpg",
                        sizes: "512x512",
                        type: "image/jpeg"
                    }
                ]

            });

        // REPRODUCIR

        navigator.mediaSession.setActionHandler(
            "play",
            () => reproducir()
        );

        // PAUSAR

        navigator.mediaSession.setActionHandler(
            "pause",
            () => pausar()
        );

        // DETENER

        navigator.mediaSession.setActionHandler(
            "stop",
            () => {

                video.pause();
                video.currentTime = 0;

            }
        );

        // RETROCEDER 10 SEGUNDOS

        navigator.mediaSession.setActionHandler(
            "seekbackward",
            () => {

                video.currentTime = Math.max(
                    0,
                    video.currentTime - 10
                );

            }
        );

        // AVANZAR 10 SEGUNDOS

        navigator.mediaSession.setActionHandler(
            "seekforward",
            () => {

                video.currentTime = Math.min(
                    video.duration || Infinity,
                    video.currentTime + 10
                );

            }
        );

        // POSICIÓN ESPECÍFICA

        navigator.mediaSession.setActionHandler(
            "seekto",
            details => {

                if (Number.isFinite(details.seekTime)) {

                    video.currentTime = Math.max(
                        0,
                        Math.min(
                            video.duration || Infinity,
                            details.seekTime
                        )
                    );

                }

            }
        );

        // ACTUALIZAR POSICIÓN

        function actualizarPosicion() {

            if (
                !Number.isFinite(video.duration) ||
                !Number.isFinite(video.currentTime) ||
                !navigator.mediaSession.setPositionState
            ) {
                return;
            }

            try {

                navigator.mediaSession.setPositionState({

                    duration: video.duration,

                    playbackRate: video.playbackRate,

                    position: video.currentTime

                });

            } catch (error) {

                console.warn(
                    "No se pudo actualizar la posición multimedia:",
                    error
                );

            }

        }

        video.addEventListener(
            "loadedmetadata",
            actualizarPosicion
        );

        video.addEventListener(
            "timeupdate",
            actualizarPosicion
        );

        video.addEventListener(
            "ratechange",
            actualizarPosicion
        );

        // ESTADO DE REPRODUCCIÓN

        video.addEventListener("play", () => {

            navigator.mediaSession.playbackState =
                "playing";

        });

        video.addEventListener("pause", () => {

            navigator.mediaSession.playbackState =
                "paused";

        });

        video.addEventListener("ended", () => {

            navigator.mediaSession.playbackState =
                "none";

        });

    }

    configurarMediaSession();

    /* ==========================================
       FINAL DEL VIDEO
       DESLIZAMIENTO DE LA SIGUIENTE SECCIÓN
       ========================================== */

    video.addEventListener("ended", () => {

        const seccion = reproductor.closest(
            ".seccion-reza"
        );

        if (!seccion) {

            console.error(
                "No se encontró la sección REZA CON EL PAPA."
            );

            return;

        }

        // Desvanecer el reproductor.

        reproductor.classList.add(
            "reproductor--finalizado"
        );

        // Esperar la desaparición del reproductor.

        setTimeout(() => {

            // La clase CSS contrae la sección.
            // La siguiente sección sube naturalmente.

            seccion.classList.add(
                "seccion-reza--salida"
            );

        }, 650);

    });

    /* ==========================================
       INICIALIZACIÓN
       ========================================== */

    if (portada) {

        portada.hidden = false;

        portada.classList.remove(
            "reproductor__portada--salida"
        );

    }

    video.classList.remove(
        "reproductor__video--entrada"
    );

    actualizarEstado();

});
