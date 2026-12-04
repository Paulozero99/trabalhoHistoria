import { audio } from "./main.js"

export function trocarMusica(cena){

    if(audio.getAttribute("data-musica") === cena.musica) return

    audio.src = cena.musica
    audio.setAttribute("data-musica", cena.musica)
    audio.loop = true
    audio.play()
}