// ============================================================
// PALETA PADRAO - CorelDRAW JavaScript (v2)
// Troca as cores de preenchimento e contorno dos objetos
// selecionados pela cor mais proxima de uma paleta padrao.
// A paleta abaixo e um EXEMPLO com 20 cores CMYK basicas:
// substitua pelas cores da sua cartela (nome + CMYK de 0 a 100).
//
// v2: a comparacao usa a conversao de cor do proprio
// CorelDRAW (CopyAssign + ConvertToRGB) dos dois lados.
// A v1 lia RGBRed direto de cores CMYK/Pantone e comparava
// com uma conversao matematica simples da paleta, o que
// escolhia cores bem diferentes da original.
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
//   cores viraram quais cores da paleta). Para desligar o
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
// A leitura de cor precisa passar pela conversao do proprio
// CorelDRAW: RGBRed/RGBGreen/RGBBlue so valem depois de
// ConvertToRGB, e o CMYK da paleta precisa ser convertido
// pelo mesmo perfil de cor que mostra a logo na tela.
var corTemp = null;
function novaCorTemp() {
    if (!corTemp) corTemp = host.CreateColor();
    return corTemp;
}
function rgbDaCor(cor) {
    try {
        var t = novaCorTemp();
        t.CopyAssign(cor);
        t.ConvertToRGB();
        return [t.RGBRed, t.RGBGreen, t.RGBBlue];
    } catch (e) {
        return [cor.RGBRed, cor.RGBGreen, cor.RGBBlue];
    }
}
function rgbDoCmyk(cmyk) {
    try {
        var t = novaCorTemp();
        t.CMYKAssign(cmyk[0], cmyk[1], cmyk[2], cmyk[3]);
        t.ConvertToRGB();
        return [t.RGBRed, t.RGBGreen, t.RGBBlue];
    } catch (e) {
        return cmykParaRgb(cmyk[0], cmyk[1], cmyk[2], cmyk[3]);
    }
}
var paletaPreparada = false;
function prepararPaleta() {
    if (paletaPreparada) return;
    for (var i = 0; i < PALETA.length; i++) {
        var rgb = rgbDoCmyk(PALETA[i].cmyk);
        PALETA[i].rgb = rgb;
        PALETA[i].lab = rgbParaLab(rgb[0], rgb[1], rgb[2]);
    }
    paletaPreparada = true;
}
// Diferenca de cor perceptual CIEDE2000 (menor = mais parecida)
function deltaE2000(lab1, lab2) {
    var L1 = lab1[0], a1 = lab1[1], b1 = lab1[2];
    var L2 = lab2[0], a2 = lab2[1], b2 = lab2[2];
    var C1 = Math.sqrt(a1 * a1 + b1 * b1), C2 = Math.sqrt(a2 * a2 + b2 * b2);
    var Cmed = (C1 + C2) / 2, Cmed7 = Math.pow(Cmed, 7);
    var G = 0.5 * (1 - Math.sqrt(Cmed7 / (Cmed7 + Math.pow(25, 7))));
    var a1p = a1 * (1 + G), a2p = a2 * (1 + G);
    var C1p = Math.sqrt(a1p * a1p + b1 * b1), C2p = Math.sqrt(a2p * a2p + b2 * b2);
    function hue(ap, b) {
        if (ap === 0 && b === 0) return 0;
        var h = Math.atan2(b, ap) * 180 / Math.PI;
        return h < 0 ? h + 360 : h;
    }
    var h1p = hue(a1p, b1), h2p = hue(a2p, b2);
    var dLp = L2 - L1, dCp = C2p - C1p, dhp = 0;
    if (C1p * C2p !== 0) {
        dhp = h2p - h1p;
        if (dhp > 180) dhp -= 360; else if (dhp < -180) dhp += 360;
    }
    var dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(dhp * Math.PI / 360);
    var Lmed = (L1 + L2) / 2, Cpmed = (C1p + C2p) / 2, hpmed;
    if (C1p * C2p === 0) hpmed = h1p + h2p;
    else if (Math.abs(h1p - h2p) <= 180) hpmed = (h1p + h2p) / 2;
    else hpmed = (h1p + h2p + (h1p + h2p < 360 ? 360 : -360)) / 2;
    var T = 1 - 0.17 * Math.cos((hpmed - 30) * Math.PI / 180)
              + 0.24 * Math.cos(2 * hpmed * Math.PI / 180)
              + 0.32 * Math.cos((3 * hpmed + 6) * Math.PI / 180)
              - 0.20 * Math.cos((4 * hpmed - 63) * Math.PI / 180);
    var dTheta = 30 * Math.exp(-Math.pow((hpmed - 275) / 25, 2));
    var Cpmed7 = Math.pow(Cpmed, 7);
    var Rc = 2 * Math.sqrt(Cpmed7 / (Cpmed7 + Math.pow(25, 7)));
    var Sl = 1 + 0.015 * Math.pow(Lmed - 50, 2) / Math.sqrt(20 + Math.pow(Lmed - 50, 2));
    var Sc = 1 + 0.045 * Cpmed, Sh = 1 + 0.015 * Cpmed * T;
    var Rt = -Math.sin(2 * dTheta * Math.PI / 180) * Rc;
    var tL = dLp / Sl, tC = dCp / Sc, tH = dHp / Sh;
    return Math.sqrt(tL * tL + tC * tC + tH * tH + Rt * tC * tH);
}
function corMaisProxima(r, g, b) {
    prepararPaleta();
    var lab = rgbParaLab(r, g, b), melhor = null, menor = 1e9;
    for (var i = 0; i < PALETA.length; i++) {
        var d = deltaE2000(lab, PALETA[i].lab);
        if (d < menor) { menor = d; melhor = PALETA[i]; }
    }
    return melhor;
}
function ehBranco(r, g, b) { return r > 250 && g > 250 && b > 250; }

// ---------- aplicacao ----------
var trocadas = 0, jaNaPaleta = 0, brancos = 0, ignoradas = 0, erros = 0;
var mapa = {}; // "R,G,B" -> nome na paleta (sem repetir no resumo)

function jaEhDaPaleta(cor) {
    // true somente se a cor ja e CMYK (Type 2) e exatamente
    // um CMYK da paleta
    try {
        if (cor.Type != 2) return false;
        var t = novaCorTemp();
        t.CopyAssign(cor);
        var c = t.CMYKCyan, m = t.CMYKMagenta, y = t.CMYKYellow, k = t.CMYKBlack;
        for (var i = 0; i < PALETA.length; i++) {
            var p = PALETA[i].cmyk;
            if (Math.abs(c - p[0]) < 0.5 && Math.abs(m - p[1]) < 0.5 &&
                Math.abs(y - p[2]) < 0.5 && Math.abs(k - p[3]) < 0.5) return true;
        }
    } catch (e) {}
    return false;
}

function processarCor(cor) {
    // le a cor atual em RGB, acha a mais proxima e aplica em CMYK
    var rgb = rgbDaCor(cor), r = rgb[0], g = rgb[1], b = rgb[2];
    if (ehBranco(r, g, b)) { brancos++; return; }
    if (jaEhDaPaleta(cor)) { jaNaPaleta++; return; }
    var alvo = corMaisProxima(r, g, b);
    cor.CMYKAssign(alvo.cmyk[0], alvo.cmyk[1], alvo.cmyk[2], alvo.cmyk[3]);
    mapa[r + "," + g + "," + b] = alvo.nome;
    trocadas++;
}

function processarForma(shape, nivel) {
    if (nivel > 20) { erros++; return; } // protecao contra recursao infinita
    var ehGrupo = false;
    try { ehGrupo = shape.Shapes && shape.Shapes.Count > 0; } catch (e) {}
    if (ehGrupo) {
        for (var i = 1; i <= shape.Shapes.Count; i++) processarForma(shape.Shapes.Item(i), nivel + 1);
        return;
    }
    // conteudo de PowerClip (a moldura tambem e processada abaixo)
    var temPowerClip = false;
    try {
        if (shape.PowerClip && shape.PowerClip.Shapes && shape.PowerClip.Shapes.Count > 0) {
            temPowerClip = true;
            for (var p = 1; p <= shape.PowerClip.Shapes.Count; p++)
                processarForma(shape.PowerClip.Shapes.Item(p), nivel + 1);
        }
    } catch (e) {}
    var mexeu = false;
    try {
        if (shape.Fill && shape.Fill.Type == 1) { processarCor(shape.Fill.UniformColor); mexeu = true; } // 1 = uniforme
        else if (shape.Fill && shape.Fill.Type == 2) { // 2 = degrade (fountain)
            var cores = shape.Fill.Fountain.Colors;
            for (var c = 1; c <= cores.Count; c++) processarCor(cores.Item(c).Color);
            mexeu = true;
        }
        else if (shape.Fill && shape.Fill.Type != 0) ignoradas++; // padrao/textura: nao mexe
    } catch (e) { erros++; }
    try {
        if (shape.Outline && shape.Outline.Type != 0) { processarCor(shape.Outline.Color); mexeu = true; }
    } catch (e) { erros++; }
    if (!mexeu && !temPowerClip && !(shape.Fill && shape.Fill.Type != 0)) ignoradas++; // bitmap/sem cor vetorial
}

function mostrarResumo() {
    if (!MOSTRAR_RESUMO) return;
    var linhas = ["Paleta Padrao", "",
        "Cores trocadas: " + trocadas,
        "Ja estavam na paleta: " + jaNaPaleta,
        "Brancos mantidos: " + brancos,
        "Ignorados (padrao/bitmap/sem cor): " + ignoradas];
    if (erros > 0) linhas.push("Erros ao processar: " + erros);
    var chaves = [];
    for (var chave in mapa) chaves.push(chave);
    if (chaves.length > 0) {
        linhas.push("", "Trocas (RGB original -> paleta):");
        for (var i = 0; i < chaves.length && i < 15; i++)
            linhas.push("  " + chaves[i] + " -> " + mapa[chaves[i]]);
        if (chaves.length > 15) linhas.push("  ... e mais " + (chaves.length - 15) + " cores");
    }
    try { alert(linhas.join("\n")); } catch (e) {}
}

function aplicarPaleta() {
    var doc = host.ActiveDocument;
    var sel = host.ActiveSelection;
    if (!doc || !sel || !sel.Shapes || sel.Shapes.Count < 1) {
        try { alert("Selecione a logo antes de rodar o script da paleta."); } catch (e) {}
        return;
    }
    trocadas = 0; jaNaPaleta = 0; brancos = 0; ignoradas = 0; erros = 0; mapa = {};
    try { doc.BeginCommandGroup("Paleta Padrao"); } catch (e) {}
    for (var i = 1; i <= sel.Shapes.Count; i++) processarForma(sel.Shapes.Item(i), 0);
    try { doc.EndCommandGroup(); } catch (e) {}
    mostrarResumo();
}
aplicarPaleta();
