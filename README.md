# Paleta Capacho — CorelDRAW

Script em JavaScript para o CorelDRAW que troca as cores de uma arte (por exemplo, a logo de um cliente) pela cor mais próxima de uma paleta padrão da empresa, com um clique.

A paleta embutida neste script é a **O Meu Capacho – Cartela v1**: 96 cores CMYK organizadas em 12 famílias (A–L), do azul royal ao cinza/preto.

## O que ele faz

- Percorre todos os objetos selecionados, incluindo os que estão dentro de grupos.
- Para cada cor de **preenchimento** e de **contorno**, encontra a cor mais próxima da paleta usando distância perceptual (CIELAB) e aplica essa cor em CMYK.
- Em **degradês**, troca cada cor do degradê pela mais próxima da paleta, sem alterar posições dos nós, ângulo ou tipo do degradê.
- **Não altera** branco (a paleta não tem branco), objetos sem preenchimento/contorno, nem preenchimentos de padrão/textura.
- Todas as trocas entram em um único passo de desfazer (**Ctrl+Z** desfaz tudo).

## Como usar

1. Instale o script (veja abaixo).
2. Selecione a arte que você quer ajustar — pode ser um grupo inteiro.
3. Rode o script. As cores já saem dentro da paleta.

## Instalação

Copie o arquivo `Paleta-Capacho.js` para a pasta de scripts do seu usuário do CorelDRAW:

```
%AppData%\Corel\<versão>\Draw\Scripts
```

Depois reinicie o CorelDRAW. O script aparece na lista de scripts/macros.

Alternativa: crie uma macro nova no CorelDRAW, cole o conteúdo do arquivo no editor e salve.

## Como adaptar para outra paleta

A paleta fica no início do arquivo, na variável `PALETA`. Cada cor é um objeto com nome e valores CMYK de 0 a 100:

```js
{"nome": "A1", "cmyk": [100, 20, 0, 0]}
```

Substitua a lista pelas cores da sua paleta, mantendo o mesmo formato, e o script passa a usar a sua cartela.

## Observações

- A troca é pela cor **perceptualmente** mais próxima. Se a paleta não tiver uma cor parecida com a original (por exemplo, um azul puro numa paleta sem azul puro), o resultado pode cair numa família vizinha — confira o resultado antes de enviar para produção.
- Cores de bitmaps não são alteradas; o script atua sobre objetos vetoriais.

## Licença

MIT
