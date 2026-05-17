const configs = {
    facil: [
        'imagens/backGato.png', 'imagens/backArco.png', 'imagens/backFlor.png', 
        'imagens/backPirulito.png', 'imagens/backSol.png', 'imagens/backSorriso.png'
    ],
    medio: [
        'imagens/backCasquinha.png', 'imagens/backFritas.png', 'imagens/backHamburguer.png', 
        'imagens/backKetchup.png', 'imagens/backPanela.png', 'imagens/backRefri.png', 
        'imagens/backTorta.png', 'imagens/backEscovao.png'
    ],
    dificil: [
        'imagens/backBigode.png', 'imagens/backDinheiro.png', 'imagens/backGravata.png', 
        'imagens/backMaleta.png', 'imagens/backLivro.png', 'imagens/backOculos.png', 
        'imagens/backRelogio.png', 'imagens/backRevolver.png', 'imagens/backTerno.png', 'imagens/backXicara.png'
    ]
};

const itensEspeciais = {
    timer: 'imagens/Timer.png',
    bomb: 'imagens/Bomb.png'
};

class JogoDaMemoria {
    constructor() {
        this.grid = document.querySelector('.grid');
        this.elTimer = document.querySelector('[data-js="timer"]');
        this.elRound = document.querySelector('[data-js="round"]');
        this.containerHelp = document.querySelector('.containerCardsHelp');

        this.roundAtual = 1;
        this.maxRounds = 2;
        this.tempo = 120;
        this.intervaloTempo = null;
        this.tempoCongelado = false;
        
        this.primeiraCarta = null;
        this.segundaCarta = null;
        this.travandoTabuleiro = true;
        this.paresEncontrados = 0;
        this.cardHelpUsado = false;

        this.grid.innerHTML = '';
        this.containerHelp.innerHTML = '';

        this.iniciarRound();
    }

    iniciarRound() {
        this.tempo = 120;
        this.paresEncontrados = 0;
        this.primeiraCarta = null;
        this.segundaCarta = null;
        this.cardHelpUsado = false;
        this.tempoCongelado = false;

        this.elRound.innerText = `Round ${this.roundAtual}`;
        
        this.gerarCartas();
        this.gerarCardHelp();
        
        this.travandoTabuleiro = true; 
        let contadorStart = 10; 
        this.elTimer.innerText = `Decorando: ${contadorStart}s`;
        
        const startInterval = setInterval(() => {
            contadorStart--;
            this.elTimer.innerText = `Decorando: ${contadorStart}s`;
            
            if (contadorStart <= 0) {
                clearInterval(startInterval);
                this.atualizarDisplayTimer();
                this.esconderTodasAsCartas();
                this.travandoTabuleiro = false;
                this.iniciarTimer();
            }
        }, 1000);
    }

    gerarCartas() {
        this.grid.innerHTML = '';
        
        const imagensBase = configs.medio.slice(0, 6);
        const cartasUnicas = [...imagensBase, itensEspeciais.timer, itensEspeciais.bomb];
        const deck = [...cartasUnicas, ...cartasUnicas];
        
        deck.sort(() => Math.random() - 0.5);
        
        deck.forEach(img => {
            const card = document.createElement('div');
            card.className = 'card-container';
            
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.className = 'card-input';
            input.checked = true; 
            
            const cardInner = document.createElement('div');
            cardInner.className = 'card-inner';
            
            const front = document.createElement('div');
            front.className = 'front';
            
            const back = document.createElement('div');
            back.className = 'back';
            back.style.backgroundImage = `url('${img}')`;
            
            cardInner.appendChild(front);
            cardInner.appendChild(back);
            card.appendChild(input);
            card.appendChild(cardInner);
            
            card.addEventListener('click', () => this.virarCarta(input, img));
            
            this.grid.appendChild(card);
        });
    }

    gerarCardHelp() {
        this.containerHelp.innerHTML = ''; 
        const cardHelp = document.createElement('div');
        cardHelp.className = 'cardHelp';
        
        Object.assign(cardHelp.style, {
            display: 'flex', alignItems: 'center', justifyContent: 'center', 
            textAlign: 'center', cursor: 'pointer', fontWeight: 'bold', color: '#fff'
        });
        
        if (this.roundAtual === 1) {
            cardHelp.innerHTML = `<span>+1<br>Minuto</span>`;
            cardHelp.onclick = () => {
                if (this.cardHelpUsado || this.travandoTabuleiro) return;
                this.cardHelpUsado = true;
                this.tempo += 60; 
                this.atualizarDisplayTimer();
                cardHelp.style.opacity = '0.5';
                cardHelp.style.cursor = 'default';
                cardHelp.innerHTML = `<span>Usado</span>`;
            };
        } else if (this.roundAtual === 2) {
            cardHelp.innerHTML = `<span>Congelar<br>Tempo<br>(30s)</span>`;
            cardHelp.onclick = () => {
                if (this.cardHelpUsado || this.travandoTabuleiro) return;
                this.cardHelpUsado = true;
                this.tempoCongelado = true; 
                
                cardHelp.style.opacity = '0.5';
                cardHelp.style.cursor = 'default';
                cardHelp.innerHTML = `<span>Congelado!</span>`;
                
                setTimeout(() => {
                    this.tempoCongelado = false;
                    cardHelp.innerHTML = `<span>Esgotado</span>`;
                }, 30000);
            };
        }
        
        this.containerHelp.appendChild(cardHelp);
    }

    esconderTodasAsCartas() {
        const inputs = document.querySelectorAll('.card-input');
        inputs.forEach(input => input.checked = false); 
    }

    virarCarta(input, img) {
        if (this.travandoTabuleiro || input.checked) return;
        
        input.checked = true;
        
        const ehEspecial = (img === itensEspeciais.timer || img === itensEspeciais.bomb);
        
        if (ehEspecial) {
            this.aplicarEfeitoEspecial(img);
            
            this.paresEncontrados += 0.5; 
            
            if (this.paresEncontrados >= 8) {
                this.finalizarRound();
            }
            
            return; 
        }

        if (!this.primeiraCarta) {
            this.primeiraCarta = { input, img };
            return;
        }
        
        this.segundaCarta = { input, img };
        this.travandoTabuleiro = true; 
        
        this.verificarMatch();
    }

    verificarMatch() {
        const deuMatch = this.primeiraCarta.img === this.segundaCarta.img;
        
        if (deuMatch) {
            this.paresEncontrados++;
            this.resetarSelecao();
            
            if (this.paresEncontrados >= 8) {
                this.finalizarRound();
            }
        } else {
            setTimeout(() => {
                this.primeiraCarta.input.checked = false; 
                this.segundaCarta.input.checked = false;
                this.resetarSelecao();
            }, 1000);
        }
    }

    aplicarEfeitoEspecial(img) {
        if (img === itensEspeciais.timer) {
            this.tempo += 20; 
        } else if (img === itensEspeciais.bomb) {
            this.tempo = Math.max(0, this.tempo - 20); 
        }
        this.atualizarDisplayTimer();
    }

    resetarSelecao() {
        this.primeiraCarta = null;
        this.segundaCarta = null;
        this.travandoTabuleiro = false;
    }

    iniciarTimer() {
        if (this.intervaloTempo) clearInterval(this.intervaloTempo);
        
        this.intervaloTempo = setInterval(() => {
            if (this.tempoCongelado) return; 
            
            this.tempo--;
            this.atualizarDisplayTimer();
            
            if (this.tempo <= 0) {
                clearInterval(this.intervaloTempo);
                this.travandoTabuleiro = true;
                setTimeout(() => alert('Game Over! O tempo se esgotou.'), 300);
            }
        }, 1000);
    }

    atualizarDisplayTimer() {
        const minutos = Math.floor(this.tempo / 60).toString().padStart(2, '0');
        const segundos = (this.tempo % 60).toString().padStart(2, '0');
        this.elTimer.innerText = `${minutos}:${segundos}`;
    }

    finalizarRound() {
        clearInterval(this.intervaloTempo);
        this.travandoTabuleiro = true;
        
        setTimeout(() => {
            if (this.roundAtual === 1) {
                alert('Boa! Você sobreviveu ao Round 1. Prepare-se para o próximo!');
                this.roundAtual++;
                this.iniciarRound(); 
            } else {
                alert('Parabéns! Você finalizou os 2 rounds do modo Médio!');
            }
        }, 500);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new JogoDaMemoria();
});