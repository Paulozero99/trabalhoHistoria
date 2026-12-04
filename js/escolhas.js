import { cenas } from "./cenas.js"
import { controle, estado, fundo, sprite, nomePer, personagemDir, falaPer, transicaoCena } from "./main.js"
import { mostrarCena, finalizarJogo } from "./dialogo.js"
import { trocarMusica } from "./audio.js"

export function mostrarEscolha(cena){

    if(!cena){
        finalizarJogo()
        return
    }

    controle.esperandoEscolha = true
    clearInterval(controle.idIntervaloDigitacao)

    transicaoCena(() => {
        fundo.src = cena.fundo
        sprite.src = cena.imagem
    })

    nomePer.innerText = cena.personagem
    personagemDir.className = cena.direcao

    trocarMusica(cena)

    const box = document.querySelector("#escolhas")
    box.innerHTML = ""

    falaPer.innerText = ""

    const pergunta = document.createElement("div")
    pergunta.innerText = cena.pergunta
    box.appendChild(pergunta)

    cena.opcoes.forEach(opcao => {

        const btn = document.createElement("button")
        btn.innerText = opcao.texto

        btn.onclick = () => {

            box.querySelectorAll("button")
                .forEach(b => b.disabled = true)

            // Atualiza atributos do jogador
            if(opcao.efeitos){
                Object.entries(opcao.efeitos).forEach(([atributo, valor]) => {
                    estado[atributo] = valor
                })
            }

            box.innerHTML = ""

            const destino = opcao.irParaCena ?? controle.cenaAtual + 1

            if(destino < 0 || destino >= cenas.length){
                finalizarJogo()
                return
            }

            controle.cenaAtual = destino
            controle.falaAtual = 0
            controle.esperandoEscolha = false

            mostrarCena()
        }

        box.appendChild(btn)
    })
}