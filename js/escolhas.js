import { cenas } from "./cenas.js"
import { controle, estado, fundo, sprite, definirSprite, nomePer, personagemDir, falaPer, transicaoCena, registrarHistorico } from "./main.js"
import { mostrarCena, finalizarJogo } from "./dialogo.js"
import { trocarMusica } from "./audio.js"

export function mostrarEscolha(cena){

    if(!cena){
        finalizarJogo()
        return
    }

    controle.esperandoEscolha = true

    transicaoCena(() => {
        fundo.src = cena.fundo
        if (cena.imagem) {
            sprite.style.display = "block"
            definirSprite(cena.imagem)
        } else {
            sprite.style.display = "none"
            definirSprite("")
        }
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
            registrarHistorico()

            box.querySelectorAll("button")
                .forEach(b => b.disabled = true)

            // Atualiza atributos do jogador
            if(opcao.efeitos){
                Object.entries(opcao.efeitos).forEach(([atributo, valor]) => {
                    estado[atributo] = (estado[atributo] ?? 0) + valor
                })
            }

            box.innerHTML = ""

            if(opcao.irParaCena === undefined || opcao.irParaCena >= cenas.length){
                finalizarJogo()
                return
            }

            controle.cenaAtual++
            controle.falaAtual = 0
            controle.esperandoEscolha = false

            mostrarCena()
        }

        box.appendChild(btn)
    })
}