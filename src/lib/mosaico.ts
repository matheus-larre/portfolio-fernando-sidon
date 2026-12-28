// Distribui os quadros em linhas completas: se faltar espaço no fim de uma linha,
// os quadros dela se alargam. Assim, incluir ou apagar um projeto nunca deixa buraco.
type Medida = [colunas: number, linhas: number]

// tamanho escolhido no painel -> [computador (6 colunas), celular (2 colunas)]
const TAMANHOS: Record<string, [Medida, Medida]> = {
  quadrado: [[2, 2], [1, 2]],
  largo: [[3, 2], [2, 3]],
  grande: [[3, 3], [2, 3]],
  cartaz: [[3, 5], [2, 5]],
  faixa: [[6, 2], [2, 3]],
  destaque: [[6, 4], [2, 3]],
}

function encaixar(medidas: Medida[], total: number): Medida[] {
  const saida: Medida[] = []
  let linha: Medida[] = []
  const fechar = () => {
    if (!linha.length) return
    const altura = Math.max(...linha.map(([, l]) => l))
    let sobra = total - linha.reduce((s, [c]) => s + c, 0)
    const larguras = linha.map(([c]) => c)
    // dá as colunas que sobraram sempre ao quadro mais estreito
    while (sobra-- > 0) larguras[larguras.indexOf(Math.min(...larguras))]++
    larguras.forEach((c) => saida.push([c, altura]))
    linha = []
  }
  for (const m of medidas) {
    if (linha.reduce((s, [c]) => s + c, 0) + m[0] > total) fechar()
    linha.push(m)
  }
  fechar()
  return saida
}

export function mosaico(tamanhos: (string | undefined | null)[]): string[] {
  const pares = tamanhos.map((t) => TAMANHOS[t ?? ''] ?? TAMANHOS.quadrado)
  const pc = encaixar(pares.map((p) => p[0]), 6)
  const cel = encaixar(pares.map((p) => p[1]), 2)
  return pares.map((_, i) => `--c:${pc[i][0]};--l:${pc[i][1]};--cc:${cel[i][0]};--cl:${cel[i][1]}`)
}
