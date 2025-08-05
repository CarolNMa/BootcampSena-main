document.addEventListener("DOMContentLoaded", () => {
    const urlParams = new URLSearchParams(window.location.search);
    const poder = urlParams.get("poder");
    const ronda = parseInt(urlParams.get("ronda")) || 1;
    const turno = parseInt(urlParams.get("turno")) || 1;
    const fase = urlParams.get("fase") || "seleccion";
    
    const totalJugadores = contarJugadores(urlParams);
    
    const rondaActual = document.getElementById("ronda-actual");
    if (rondaActual) {
        rondaActual.textContent = `Ronda ${ronda} - Turno ${turno} de ${totalJugadores}`;
    }
    
    const poderElegido = document.getElementById("poder-elegido");
    if (poderElegido && poder) {
        const poderHTML = `
            <div class="poder-info">
                <h3 id="nombre-poder">${poder.charAt(0).toUpperCase() + poder.slice(1)}</h3>
                <img src="../img/${poder}.png" alt="${poder}" id="imagen-poder"
                     onerror="this.src='../img/poder-default.png'">
            </div>
        `;
        poderElegido.innerHTML = poderHTML;
    }
    
    const jugadores = obtenerJugadores(urlParams);
    
    mostrarJugadoresEnRonda(jugadores, turno);
    
    const jugadorActualIndex = turno - 1; 
    if (jugadores[jugadorActualIndex]) {
        obtenerYAsignarCartas(jugadores[jugadorActualIndex], poder);
    }
});

function contarJugadores(urlParams) {
    let contador = 0;
    for (let juego = 1; juego <= 10; juego++) { 
        const nombre = urlParams.get(`jugador${juego}`);
        const avatar = urlParams.get(`avatar${juego}`);
        
        if (nombre && avatar) {
            contador++;
        }
    }
    return contador;
}

function obtenerJugadores(urlParams) {
    const jugadores = [];
    for (let juego = 1; juego <= 10; juego++) { 
        const nombre = urlParams.get(`jugador${juego}`);
        const avatar = urlParams.get(`avatar${juego}`);
        
        if (nombre && avatar) {
            jugadores.push({
                numero: juego,
                nombre,
                avatar: `../img/avatar${avatar}.png`,
                cartas: 8,
                puntos: 0,
                cartasEnMano: []
            });
        }
    }
    return jugadores;
}

function mostrarJugadoresEnRonda(jugadores, turnoActual) {
    const contenedorJugadores = document.getElementById("jugadores-container");
    if (!contenedorJugadores) return;
    
    contenedorJugadores.innerHTML = '';
    
    jugadores.forEach((jugador, index) => {
        const esTurnoActual = (index + 1) === turnoActual;
        const div = document.createElement("div");
        div.className = `jugador ${esTurnoActual ? 'turno-actual' : ''}`;
        div.innerHTML = `
            <div class="puntos">${jugador.puntos} puntos</div>
            <img src="${jugador.avatar}" alt="${jugador.nombre}"
                 onerror="this.src='../img/avatar-default.png'">
            <div class="nombre-jugador">${jugador.nombre}</div>
            <div class="info-cartas">
                <div class="cartas-stack"></div>
                <span class="num-cartas">${jugador.cartas} Cartas</span>
            </div>
            ${esTurnoActual ? '<div class="indicador-turno">Tu turno</div>' : ''}
        `;
        contenedorJugadores.appendChild(div);
    });
}
let cartasGlobalesDisponibles = [];
function obtenerYAsignarCartas(jugador, poderActual) {
    if (cartasGlobalesDisponibles.length === 0) {
        fetch("../../backend/obtenerCartas.php")
            .then(res => {
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
                return res.json();
            })
            .then(data => {
                if (data.error) {
                    console.error("Error al obtener cartas:", data.error);
                    mostrarError("Error al cargar las cartas");
                } else {
                    cartasGlobalesDisponibles = mezclarArray(data);
                    asignarCartasAJugador(jugador, poderActual);
                }
            })
            .catch(err => {
                console.error("Error al conectar con el servidor:", err);
                mostrarError("Error de conexión con el servidor");
            });
    } else {
        asignarCartasAJugador(jugador, poderActual);
    }
}
function asignarCartasAJugador(jugador, poderActual) {
    const cartasAsignadas = [];
    for (let juego = 0; juego < 8 && cartasGlobalesDisponibles.length > 0; juego++) {
        cartasAsignadas.push(cartasGlobalesDisponibles.shift()); 
    }
    jugador.cartasEnMano = cartasAsignadas;
    mostrarCartasJugador(cartasAsignadas, poderActual);
}

function obtenerYAsignarCartas(jugador, poderActual) {
    fetch("../../backend/obtenerCartas.php")
        .then(res => {
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            return res.json();
        })
        .then(data => {
            if (data.error) {
                console.error("Error al obtener cartas:", data.error);
                mostrarError("Error al cargar las cartas");
            } else {
                const cartasAsignadas = asignarCartasAleatorias(data, 8);
                jugador.cartasEnMano = cartasAsignadas;
                mostrarCartasJugador(cartasAsignadas, poderActual);
            }
        })
        .catch(err => {
            console.error("Error al conectar con el servidor:", err);
            mostrarError("Error de conexión con el servidor");
        });
}

function asignarCartasAleatorias(todasLasCartas, cantidad) {
    const cartasDisponibles = [...todasLasCartas];
    const cartasAsignadas = [];
    
    for (let juego = 0; juego < cantidad && cartasDisponibles.length > 0; juego++) {
        const indiceAleatorio = Math.floor(Math.random() * cartasDisponibles.length);
        const cartaSeleccionada = cartasDisponibles.splice(indiceAleatorio, 1)[0];
        cartasAsignadas.push(cartaSeleccionada);
    }
    
    return cartasAsignadas;
}

function mostrarCartasJugador(cartas, poderActual) {
    const contenedor = document.getElementById("mano-jugador");
    if (!contenedor) return;
    
    contenedor.innerHTML = "";
    
    cartas.forEach((carta, index) => {
        const div = document.createElement("div");
        div.className = `carta-monstruo ${carta.grupoClase || 'comun'}`;
        div.dataset.cartaIndex = index;
        
        const atributoDestacado = poderActual ? poderActual.toLowerCase() : '';
        
        div.innerHTML = `
            <div class="encabezado">
                <div class="rareza">${carta.numero || 'N/A'}</div>
                <h3 class="nombre">${carta.nombre || 'Sin nombre'}</h3>
            </div>
            <div class="imagen-container">
                <img class="imagen-monstruo" src="${carta.imgUrl}" 
                     onerror="this.src='../img/carta-default.png'">
            </div>
            <div class="atributos">
                <div class="atributo ${atributoDestacado === 'fuerza' ? 'destacado' : ''}">
                    <span>Fuerza</span> <span>${carta.fuerza || 0}</span>
                </div>
                <div class="atributo ${atributoDestacado === 'velocidad' ? 'destacado' : ''}">
                    <span>Velocidad</span> <span>${carta.velocidad || 0}</span>
                </div>
                <div class="atributo ${atributoDestacado === 'resistencia' ? 'destacado' : ''}">
                    <span>Resistencia</span> <span>${carta.resistencia || 0}</span>
                </div>
                <div class="atributo ${atributoDestacado === 'sigilo' ? 'destacado' : ''}">
                    <span>Sigilo</span> <span>${carta.sigilo || 0}</span>
                </div>
                <div class="atributo ${atributoDestacado === 'sabiduria' ? 'destacado' : ''}">
                    <span>Sabiduría</span> <span>${carta.sabiduria || 0}</span>
                </div>
                <div class="atributo ${atributoDestacado === 'curacion' ? 'destacado' : ''}">
                    <span>Curación</span> <span>${carta.curacion || 0}</span>
                </div>
            </div>
        `;
        
        div.addEventListener('click', () => seleccionarCarta(carta, index, poderActual));
        
        contenedor.appendChild(div);
    });
}

function seleccionarCarta(carta, index, poderActual) {
    document.querySelectorAll('.carta-monstruo.seleccionada').forEach(c => {
        c.classList.remove('seleccionada');
    });
    
    const cartaElement = document.querySelector(`[data-carta-index="${index}"]`);
    if (cartaElement) {
        cartaElement.classList.add('seleccionada');
    }
    
    const valorAtributo = carta[poderActual.toLowerCase()] || 0;
    
    let botonJugar = document.getElementById('boton-jugar');
    if (!botonJugar) {
        botonJugar = document.createElement('button');
        botonJugar.id = 'boton-jugar';
        botonJugar.className = 'btn btn-primary btn-lg';
        document.querySelector('.juego-container').appendChild(botonJugar);
    }
    
    botonJugar.textContent = `Jugar ${carta.nombre} (${poderActual}: ${valorAtributo})`;
    botonJugar.onclick = () => jugarCarta(carta, index, poderActual);
}

function jugarCarta(carta, index, poderActual) {
    console.log(`Jugando carta: ${carta.nombre} con ${poderActual}: ${carta[poderActual.toLowerCase()]}`);
    
    const urlParams = new URLSearchParams(window.location.search);
    const ronda = parseInt(urlParams.get("ronda")) || 1;
    const turnoActual = parseInt(urlParams.get("turno")) || 1;
    
    const totalJugadores = contarJugadores(urlParams);
    const siguienteTurno = turnoActual + 1;
    
    if (siguienteTurno > totalJugadores) {
        avanzarRonda(ronda, urlParams);
    } else {
        avanzarTurno(ronda, siguienteTurno, urlParams);
    }
}

function avanzarTurno(ronda, nuevoTurno, urlParams) {
    urlParams.set("turno", nuevoTurno);
    window.location.href = `./ronda.html?${urlParams.toString()}`;
}

function avanzarRonda(rondaActual, urlParams) {
    const nuevaRonda = rondaActual + 1;
    
    if (nuevaRonda > 8) {
        window.location.href = './ranking.html';
        return;
    }
    
    urlParams.set("ronda", nuevaRonda);
    urlParams.set("turno", 1); 
    urlParams.delete("poder"); 
    
    window.location.href = `./partida.html?${urlParams.toString()}`;
}

function mostrarError(mensaje) {
    const contenedor = document.getElementById("mano-jugador");
    if (contenedor) {
        contenedor.innerHTML = `
            <div class="error-mensaje">
                <p>${mensaje}</p>
                <button onclick="location.reload()" class="btn btn-secondary">Reintentar</button>
            </div>
        `;
    }
}

function mezclarArray(array) {
    const nuevoArray = [...array];
    for (let mezcla = nuevoArray.length - 1; mezcla > 0; mezcla--) {
        const j = Math.floor(Math.random() * (mezcla + 1));
        [nuevoArray[mezcla], nuevoArray[j]] = [nuevoArray[j], nuevoArray[mezcla]];
    }
    return nuevoArray;
}

function capitalizarPrimeraLetra(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}