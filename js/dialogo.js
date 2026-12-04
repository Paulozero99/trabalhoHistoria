import { cenas } from "./cenas.js"
import { controle, estado, registrarHistorico, fundo, sprite, definirSprite, nomePer, personagemDir, falaPer, audio, telaCapitulo, transicaoCena, esconderCaixa, mostrarCaixa, caixa } from "./main.js"
import { mostrarEscolha } from "./escolhas.js"
import { trocarMusica } from "./audio.js"

export function mostrarCena() {
    if(controle.jogoFinalizado) return;

    let cena = cenas[controle.cenaAtual];

    while(cena && cena.se && !Object.entries(cena.se).every(
        ([atributo, valor]) => (estado[atributo] ?? 0) === valor
    )){
        controle.cenaAtual++;
        controle.falaAtual = 0;
        cena = cenas[controle.cenaAtual];
    }

    if(!cena){
        finalizarJogo();
        return;
    }

    if(typeof cena.tipo !== "string"){
        console.error("Cena sem tipo:", cena);
        finalizarJogo();
        return;
    }

    switch(cena.tipo){

        case "dialogo":
            mostrarDialogo(cena);
            break;

        case "escolha":
            mostrarEscolha(cena);
            break;

        case "capitulo":
            mostrarCapitulo(cena);
            break;

        case "final":
            mostrarCenaFinal(cena);
            break;

        default:
            console.error("Tipo de cena inválido:", cena.tipo);
            finalizarJogo();
            break;
    }
}

function mostrarDialogo(cena){
    if(!Array.isArray(cena.texto)){
        console.error("Cena de diálogo sem texto.");
        finalizarJogo();
        return;
    }

    document.querySelector("#escolhas").innerHTML = "";

    clearInterval(controle.idIntervaloDigitacao);

    const conteudo = cena.texto[controle.falaAtual];

    if(conteudo === undefined){
        controle.cenaAtual++;
        controle.falaAtual = 0;

        mostrarCena();

        return;
    }

    if(controle.falaAtual === 0 && !controle.veioDeCapitulo){
        transicaoCena(()=>{
            if(cena.fundo)
                fundo.src = cena.fundo
            if(cena.imagem){
                sprite.style.display = "block"
                definirSprite(cena.imagem)
            }
            else{
                sprite.style.display = "none"
                definirSprite("")
            }
        })
    }
    else{
        if(cena.fundo) fundo.src = cena.fundo;

        if(cena.imagem){
            sprite.style.display = "block";
            definirSprite(cena.imagem);
        }else{
            sprite.style.display = "none";
            definirSprite("");
        }
    }

    controle.veioDeCapitulo = false;

    nomePer.innerText = cena.personagem || "";
    personagemDir.className = cena.direcao || "";

    if(cena.musica) trocarMusica(cena);

    efeitoDigitar(conteudo, falaPer, 30);
}

export function voltarDialogo() {
    if (controle.historico.length === 0) return

    const anterior = controle.historico.pop()

    clearInterval(controle.idIntervaloDigitacao)
    clearTimeout(controle.idCapitulo)

    telaCapitulo.classList.remove("ativo")
    mostrarCaixa()

    controle.cenaAtual = anterior.cenaAtual
    controle.falaAtual = anterior.falaAtual
    controle.jogoFinalizado = false
    controle.esperandoEscolha = false
    controle.digitado = false
    controle.veioDeCapitulo = false

    Object.keys(estado).forEach(atributo => delete estado[atributo])
    Object.assign(estado, anterior.estado)

    mostrarCena()
}

export function avancarDialogo(){
    if(controle.jogoFinalizado || controle.esperandoEscolha) return;

    const cena = cenas[controle.cenaAtual];

    if(!cena){
        finalizarJogo();
        return;
    }

    if(cena.tipo !== "dialogo") return;

    const conteudo = cena.texto[controle.falaAtual];

    if(controle.digitado){
        clearInterval(controle.idIntervaloDigitacao);

        falaPer.innerText = conteudo;
        controle.digitado = false;

        return;
    }

    registrarHistorico()

    controle.falaAtual++;

    if(controle.falaAtual >= cena.texto.length){
        controle.cenaAtual++;
        controle.falaAtual = 0;
    }

    mostrarCena();
}

export function efeitoDigitar(texto, caixa, velocidade, aoTerminar){
    clearInterval(controle.idIntervaloDigitacao);
    controle.digitado = false;

    if(typeof texto !== "string") return

    clearInterval(controle.idIntervaloDigitacao)
    caixa.innerText = ""

    let i = 0
    controle.digitado = true

    controle.idIntervaloDigitacao = setInterval(() => {
        if(i < texto.length){
            caixa.innerText += texto[i]
            i++
        } else {
            clearInterval(controle.idIntervaloDigitacao)
            controle.digitado = false
            aoTerminar?.()
        }
    }, velocidade)
}

export function finalizarJogo(){
    controle.jogoFinalizado = true;

    clearInterval(controle.idIntervaloDigitacao);

    audio.pause();

    document.querySelector("#escolhas").innerHTML = "";

    nomePer.innerText = "";
    falaPer.innerText = "Ocorreu um erro no jogo.";
    sprite.style.display = "none";
}

export function mostrarCenaFinal(cena){
    controle.jogoFinalizado = true;

    clearInterval(controle.idIntervaloDigitacao);

    document.querySelector("#escolhas").innerHTML = "";

    transicaoCena(()=>{
        if(cena.fundo)
            fundo.src = cena.fundo;
        if(cena.imagem){
            sprite.style.display = "block";
            definirSprite(cena.imagem);
        }
        else{
            sprite.style.display = "none";
            definirSprite("");
        }
    });

    nomePer.innerText = cena.titulo || "Fim";
    personagemDir.className = cena.direcao || "";

    if(cena.musica)
        trocarMusica(cena);
    else
        audio.pause();

    efeitoDigitar(
        cena.texto || "Fim da história.",
        falaPer,
        30,
        () => window.location.href = "creditos.html"
    )
}

function mostrarCapitulo(cena){
    fundo.src = ""
    definirSprite("")

    controle.esperandoEscolha = true;

    esconderCaixa();

    transicaoCena(() => {
        telaCapitulo.classList.add("ativo");

        document.querySelector("#numCap").innerText = `Capítulo ${cena.numero}`;
        document.querySelector("#titulo").innerText = cena.titulo;
    });

    clearTimeout(controle.idCapitulo);

    controle.idCapitulo = setTimeout(() => {
        telaCapitulo.classList.remove("ativo");

        mostrarCaixa();

        controle.esperandoEscolha = false;
        controle.veioDeCapitulo = true
        controle.cenaAtual++;

        mostrarCena();
    }, 3000);
}