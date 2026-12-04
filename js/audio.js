import { audio } from "./main.js"

let aguardandoInteracao = false

function reproduzirAudio() {
    const tentativa = audio.play()

    if (!tentativa) return

    tentativa.catch(erro => {
        if (erro.name === "NotAllowedError") {
            aguardarInteracao()
            return
        }

        console.error("Não foi possível reproduzir a música:", erro)
    })
}

function aguardarInteracao() {
    if (aguardandoInteracao) return

    aguardandoInteracao = true

    const retomarAudio = () => {
        aguardandoInteracao = false
        document.removeEventListener("pointerdown", retomarAudio)
        document.removeEventListener("keydown", retomarAudio)
        reproduzirAudio()
    }

    document.addEventListener("pointerdown", retomarAudio, { once: true })
    document.addEventListener("keydown", retomarAudio, { once: true })
}

export function trocarMusica(cena){
    if (!cena?.musica) return

    audio.loop = true

    if(audio.getAttribute("data-musica") !== cena.musica){
        audio.src = cena.musica
        audio.setAttribute("data-musica", cena.musica)
    }

    reproduzirAudio()
}