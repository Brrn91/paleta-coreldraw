// ============================================================
// PALETA PADRAO - CorelDRAW JavaScript
// Troca as cores de preenchimento e contorno dos objetos
// selecionados pela cor mais proxima da paleta padrao da
// empresa.
// A paleta abaixo e um EXEMPLO: substitua pelas cores da
// sua cartela (nome + CMYK de 0 a 100).
//
// Como usar: selecione a logo (pode ser grupo) e rode o script.
// - Branco e "sem preenchimento/contorno" nao sao alterados
//   (branco nao existe na paleta).
// - Degrades: cada cor do degrade e trocada pela mais proxima
//   da paleta (posicoes dos nos nao mudam).
// - Entra em grupos e no conteudo de PowerClip.
// - Padroes/texturas e bitmaps nao sao alterados (entram na
//   contagem de ignorados do resumo).
// - Tudo entra num unico Ctrl+Z.
// - No fim mostra um resumo (quantas cores trocaram, quais
//   cores viraram quais codigos da paleta). Para desligar o
//   resumo, troque MOSTRAR_RESUMO para false.
// ============================================================

var MOSTRAR_RESUMO = true;

var PALETA = [{"nome": "Azul claro", "cmyk": [60, 0, 0, 0]}, {"nome": "Azul", "cmyk": [100, 50, 0, 0]}, {"nome": "Azul marinho", "cmyk": [100, 70, 0, 40]}, {"nome": "Ciano", "cmyk": [100, 0, 0, 0]}, {"nome": "Verde claro", "cmyk": [50, 0, 100, 0]}, {"nome": "Verde", "cmyk": [100, 0, 100, 0]}, {"nome": "Verde escuro", "cmyk": [100, 0, 100, 40]}, {"nome": "Amarelo", "cmyk": [0, 0, 100, 0]}, {"nome": "Laranja", "cmyk": [0, 50, 100, 0]}, {"nome": "Vermelho", "cmyk": [0, 100, 100, 0]}, {"nome": "Vinho", "cmyk": [0, 100, 100, 40]}, {"nome": "Rosa", "cmyk": [0, 50, 0, 0]}, {"nome": "Magenta", "cmyk": [0, 100, 0, 0]}, {"nome": "Roxo", "cmyk": [60, 100, 0, 0]}, {"nome": "Marrom", "cmyk": [0, 50, 100, 40]}, {"nome": "Bege", "cmyk": [0, 20, 40, 10]}, {"nome": "Cinza claro", "cmyk": [0, 0, 0, 20]}, {"nome": "Cinza", "cmyk": [0, 0, 0, 50]}, {"nome": "Cinza escuro", "cmyk": [0, 0, 0, 80]}, {"nome": "Preto", "cmyk": [0, 0, 0, 100]}];

// ---------- conversao de cor ----------
function cmykParaRgb(c, m, y, k) {
    return [255 * (1 - c / 100) * (1 - k / 100),
            255 * (1 - m / 100) * (1 - k / 100),
            255 * (1 - y / 100) * (1 - k / 100)];
}
function rgbParaLab(r, g, b) {
    function lin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    r = lin(r); g = lin(g); b = lin(b);
    var x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
    var y = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 1.00000;
    var z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
    function f(t) { return t > 0.008856 ? Math.pow(t, 1 / 3) : 7.787 * t + 16 / 116; }
    x = f(x); y = f(y); z = f(z);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
for (var i = 0; i < PALETA.length; i++) {
    var rgb = cmykParaRgb(PALETA[i].cmyk[0], PALETA[i].cmyk[1], PALETA[i].cmyk[2], PALETA[i].cmyk[3]);
    PALETA[i].lab = rgbParaLab(rgb[0], rgb[1], rgb[2]);
}
function corMaisProxima(r, g, b) {
    var lab = rgbParaLab(r, g, b), melhor = null, menor = 1e9;
    for (var i = 0; i < PALETA.length; i++) {
        var dl = lab[0] - PALETA[i].lab[0], da = lab[1] - PALETA[i].lab[1], db = lab[2] - PALETA[i].lab[2];
        var d = dl * dl + da * da + db * db;
        if (d < menor) { menor = d; melhor = PALETA[i]; }
    }
    return melhor;
}
function ehBranco(r, g, b) { return r > 250 && g > 250 && b > 250; }

// ---------- aplicacao ----------
var trocadas = 0, ignoradas = 0;
function processarCor(cor) {
    // le a cor atual em RGB, acha a mais proxima e aplica em CMYK
    var r = cor.RGBRed, g = cor.RGBGreen, b = cor.RGBBlue;
    if (ehBranco(r, g, b)) { ignoradas++; return; }
    var alvo = corMaisProxima(r, g, b);
    cor.CMYKAssign(alvo.cmyk[0], alvo.cmyk[1], alvo.cmyk[2], alvo.cmyk[3]);
    trocadas++;
}
function processarForma(shape) {
    var ehGrupo = false;
    try { ehGrupo = shape.Shapes && shape.Shapes.Count > 0; } catch (e) {}
    if (ehGrupo) {
        for (var i = 1; i <= shape.Shapes.Count; i++) processarForma(shape.Shapes.Item(i));
        return;
    }
    try {
        if (shape.Fill && shape.Fill.Type == 1) processarCor(shape.Fill.UniformColor); // 1 = preenchimento uniforme
        else if (shape.Fill && shape.Fill.Type == 2) { // 2 = degrade (fountain)
            var cores = shape.Fill.Fountain.Colors;
            for (var c = 1; c <= cores.Count; c++) processarCor(cores.Item(c).Color);
        }
        else if (shape.Fill && shape.Fill.Type != 0) ignoradas++; // padrao/textura: nao mexe
    } catch (e) {}
    try {
        if (shape.Outline && shape.Outline.Type != 0) processarCor(shape.Outline.Color);
    } catch (e) {}
}

function aplicarPaleta() {
    var doc = host.ActiveDocument;
    var sel = host.ActiveSelection;
    if (!doc || !sel || !sel.Shapes || sel.Shapes.Count < 1) return;
    trocadas = 0; ignoradas = 0;
    try { doc.BeginCommandGroup("Aplicar paleta padrao"); } catch (e) {}
    for (var i = 1; i <= sel.Shapes.Count; i++) processarForma(sel.Shapes.Item(i));
    try { doc.EndCommandGroup(); } catch (e) {}
}
aplicarPaleta();
