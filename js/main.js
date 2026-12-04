import { mostrarCena, avancarDialogo, voltarDialogo } from "./dialogo.js"
import "./escolhas.js"
import "./audio.js"

export const controle = {
    historico: [],
    cenaAtual: 0,
    falaAtual: 0,
    jogoFinalizado: false,
    esperandoEscolha: false,
    digitado: false,
    idIntervaloDigitacao: null,
    idCapitulo: null,
    veioDeCapitulo: false
}

let idTransicao = null

export const caixa = document.querySelector("#caixa")
export const telaCapitulo = document.querySelector("#capitulo")

export const estado = {
    reputacaoNobreza: 0,
    apoioBurgueses: 0,
    neutro: 0
}

export function registrarHistorico() {
    controle.historico.push({
        cenaAtual: controle.cenaAtual,
        falaAtual: controle.falaAtual,
        estado: { ...estado }
    })
}

export const fundo = document.querySelector("#fundo")
export const sprite = document.querySelector("#sprite")
export const nomePer = document.querySelector("#nomePer")
export const personagemDir = document.querySelector("#personagem")
export const falaPer = document.querySelector("#fala")
export const audio = document.querySelector("#musica")

let idCarregamentoSprite = 0

export function definirSprite(src) {
    const idAtual = ++idCarregamentoSprite
    sprite.style.visibility = "hidden"

    if (!src) {
        sprite.removeAttribute("src")
        return
    }

    const exibirSprite = () => {
        if (idAtual === idCarregamentoSprite) {
            sprite.style.visibility = "visible"
        }
    }

    const erroCarregamento = () => {
        if (idAtual === idCarregamentoSprite) {
            console.error(`Não foi possível carregar o sprite: ${src}`)
        }
    }

    sprite.addEventListener("load", exibirSprite, { once: true })
    sprite.addEventListener("error", erroCarregamento, { once: true })
    sprite.src = src

    if (sprite.complete) {
        if (sprite.naturalWidth > 0) exibirSprite()
        else erroCarregamento()
    }
}

window.addEventListener("keydown", (evento) => {
    if (evento.repeat && (evento.code === "ArrowLeft" || evento.code === "ArrowRight")) {
        return
    }

    if (evento.code === "ArrowRight") {
        evento.preventDefault()
        avancarDialogo()
    } else if (evento.code === "ArrowLeft") {
        evento.preventDefault()
        voltarDialogo()
    } else if (evento.code === "Space" || evento.code === "Enter") {
        avancarDialogo()
    }
})

document.body.onclick = () => {
    if(controle.jogoFinalizado || controle.esperandoEscolha) return

    avancarDialogo()
}

export function transicaoCena(callback){
    clearTimeout(idTransicao)

    // começa sumindo
    fundo.style.opacity = 0
    sprite.style.opacity = 0

    idTransicao = setTimeout(() => {
        callback()

        fundo.style.opacity = 1
        sprite.style.opacity = 1

    }, 400)
}

mostrarCena()

document.addEventListener("contextmenu", e => e.preventDefault())

export function esconderCaixa(){
    caixa.classList.add("oculta")
}

export function mostrarCaixa(){
    caixa.classList.remove("oculta")
}