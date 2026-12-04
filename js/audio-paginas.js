const audio = document.querySelector("#musica-paginas")
let aguardandoInteracao = false

function iniciarMusica() {
    const tentativa = audio.play()

    if (!tentativa) return

    tentativa.catch(erro => {
        if (erro.name === "NotAllowedError") {
            aguardarInteracao()
            return
        }

        console.error("Não foi possível reproduzir o hino nacional:", erro)
    })
}

function aguardarInteracao() {
    if (aguardandoInteracao) return

    aguardandoInteracao = true

    const retomarAudio = () => {
        aguardandoInteracao = false
        document.removeEventListener("pointerdown", retomarAudio)
        document.removeEventListener("keydown", retomarAudio)
        iniciarMusica()
    }

    document.addEventListener("pointerdown", retomarAudio, { once: true })
    document.addEventListener("keydown", retomarAudio, { once: true })
}

audio.loop = true
iniciarMusica()
