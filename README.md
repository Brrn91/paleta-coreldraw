# Paleta Padrão — CorelDRAW

Script em JavaScript para o CorelDRAW que troca as cores de uma arte (por exemplo, a logo de um cliente) pela cor mais próxima de uma paleta padrão, com um clique.

> A paleta embutida neste repositório é apenas um **exemplo** com 20 cores CMYK básicas. Substitua pelas cores da sua cartela — veja "Como usar a sua paleta" abaixo.

## O que ele faz

- Percorre todos os objetos selecionados, incluindo os que estão dentro de grupos e o conteúdo de PowerClips.
- Para cada cor de **preenchimento** e de **contorno**, encontra a cor mais próxima da paleta usando a diferença de cor perceptual CIEDE2000 e aplica essa cor em CMYK.
- A comparação usa a conversão de cor do próprio CorelDRAW (perfil do documento) dos dois lados: a cor original e as cores da paleta são convertidas para RGB pelo Corel antes de comparar, então o resultado bate com o que você vê na tela.
- Em **degradês**, troca cada cor do degradê pela mais próxima da paleta, sem alterar posições dos nós, ângulo ou tipo do degradê.
- **Não altera** branco, objetos sem preenchimento/contorno, nem preenchimentos de padrão/textura.
- Todas as trocas entram em um único passo de desfazer (**Ctrl+Z** desfaz tudo).
- No fim, mostra um resumo com quantas cores trocaram e quais cores viraram quais cores da paleta (desligável com `MOSTRAR_RESUMO = false` no início do arquivo).

## Como usar

1. Instale o script (veja abaixo).
2. Selecione a arte que você quer ajustar — pode ser um grupo inteiro.
3. Rode o script. As cores já saem dentro da paleta.

## Instalação

Copie o arquivo `Paleta-Padrao.js` para a pasta de scripts do seu usuário do CorelDRAW:

```
%AppData%\Corel\<versão>\Draw\Scripts
```

Depois reinicie o CorelDRAW. O script aparece na lista de scripts/macros.

Alternativa: crie uma macro nova no CorelDRAW, cole o conteúdo do arquivo no editor e salve.

## Como usar a sua paleta

A paleta fica no início do arquivo, na variável `PALETA`. Cada cor é um objeto com nome e valores CMYK de 0 a 100:

```js
{"nome": "Azul marinho", "cmyk": [100, 70, 0, 40]}
```

Substitua a lista de exemplo pelas cores da sua cartela, mantendo o mesmo formato. Não há limite prático de cores — paletas com dezenas ou centenas de cores funcionam normalmente.

## Observações

- A troca é pela cor **perceptualmente** mais próxima. Se a paleta não tiver uma cor parecida com a original, o resultado pode cair numa família vizinha — confira o resultado antes de enviar para produção.
- Se a sua paleta tiver branco, remova a proteção de branco no script (função `ehBranco`) para que ele também seja tratado.
- Cores de bitmaps não são alteradas; o script atua sobre objetos vetoriais.

## Licença

MIT
