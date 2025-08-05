document.addEventListener("DOMContentLoaded", function () {
    const urlParams = new URLSearchParams(window.location.search);
    const jugadores = [];
    
    for (let juego = 1; juego <= 10; juego++) {
        const nombreJugador = urlParams.get(`jugador${juego}`);
        const avatarJugador = urlParams.get(`avatar${juego}`) || juego;
        
        if (nombreJugador) {
            jugadores.push({
                numero: juego,
                nombre: nombreJugador,
                avatar: `../img/avatar${avatarJugador}.png`,
                cartas: 8,
                puntos: 0,
                cartasEnMano: [] 
            });
        }
    }
    const jugadoresContainer = document.getElementById('jugadores-container');
    if (jugadoresContainer) {
        mostrarJugadores(jugadores, jugadoresContainer);
    }
    
    let ronda = parseInt(urlParams.get('ronda')) || 1;
    let turnoActual = parseInt(urlParams.get('turno')) || 1;
    const totalRondas = 8;
    let poderSeleccionado = false;
    
    const rondaActual = document.getElementById('ronda-actual');
    if (rondaActual) {
        rondaActual.textContent = `Ronda ${ronda}`;
    }
    
    const puedeSeleccionarPoder = turnoActual === 1;
    
    if (!puedeSeleccionarPoder) {
        const seleccionContainer = document.querySelector('.seleccion-container');
        if (seleccionContainer) {
            seleccionContainer.style.display = 'none';
        }
        
        const poderActual = urlParams.get('poder');
        if (poderActual) {
            mostrarPoderSeleccionado(poderActual);
        }
        
        setTimeout(() => {
            iniciarFaseJuego(jugadores, ronda, turnoActual, poderActual);
        }, 1000);
    } else {
        configurarSeleccionPoderes(jugadores, ronda);
    }
});

function mostrarJugadores(jugadores, container) {
    container.innerHTML = '';
    
    jugadores.forEach((jugador, index) => {
        const jugadorDiv = document.createElement('div');
        jugadorDiv.className = `jugador ${index === 0 ? 'turno-actual' : ''}`;
        jugadorDiv.innerHTML = `
            <div class="puntos">${jugador.puntos} puntos</div>
            <img src="${jugador.avatar}" alt="${jugador.nombre}" 
                 onerror="this.src='../img/avatar-default.png'">
            <div class="nombre-jugador">${jugador.nombre}</div>
            <div class="info-cartas">
                <div class="cartas-icono"></div>
                <span class="num-cartas">${jugador.cartas} Cartas</span>
            </div>
        `;
        container.appendChild(jugadorDiv);
    });
}

function configurarSeleccionPoderes(jugadores, ronda) {
    const poderes = document.querySelectorAll('.poder');
    let poderSeleccionado = false;
    
    poderes.forEach(poder => {
        poder.addEventListener('click', function () {
            if (poderSeleccionado) {
                alert("Ya seleccionaste un poder para esta ronda.");
                return;
            }
            
            const tipoPoder = this.getAttribute('data-poder');
            console.log(`Ronda ${ronda} - Poder seleccionado: ${tipoPoder}`);
            
            poderSeleccionado = true;
            this.classList.add('seleccionado');
            
            const params = new URLSearchParams();
            params.append("poder", tipoPoder);
            params.append("ronda", ronda);
            params.append("turno", 1);
            
            jugadores.forEach(jugador => {
                params.append(`jugador${jugador.numero}`, jugador.nombre);
                params.append(`avatar${jugador.numero}`, jugador.avatar.match(/\d+/)[0]);
            });

            setTimeout(() => {
                window.location.href = `./ronda.html?${params.toString()}`;
            }, 400);
        });
    });
}

function mostrarPoderSeleccionado(poder) {
    const poderContainer = document.createElement('div');
    poderContainer.className = 'poder-seleccionado';
    poderContainer.innerHTML = `
        <h3>Poder de la Ronda: ${poder.charAt(0).toUpperCase() + poder.slice(1)}</h3>
        <img src="../img/${poder}.png" alt="${poder}" 
             onerror="this.src='../img/poder-default.png'">
    `;
    
    const gameContainer = document.querySelector('.juego-container');
    if (gameContainer) {
        gameContainer.insertBefore(poderContainer, gameContainer.firstChild.nextSibling);
    }
}

function iniciarFaseJuego(jugadores, ronda, turno, poder) {
    const params = new URLSearchParams();
    params.append("poder", poder);
    params.append("ronda", ronda);
    params.append("turno", turno);
    params.append("fase", "juego");
    
    jugadores.forEach(jugador => {
        params.append(`jugador${jugador.numero}`, jugador.nombre);
        params.append(`avatar${jugador.numero}`, jugador.avatar.match(/\d+/)[0]);
    });
    
    window.location.href = `./ronda.html?${params.toString()}`;
}
