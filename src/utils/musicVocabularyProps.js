const vocabulary = {
  apple: /(?:^|[^\p{L}])(?:apfel|äpfel[n]?)(?![\p{L}])/u,
  vegetables: /(?:^|[^\p{L}])(?:gemüse|karotte[n]?|möhr[e]n?|tomate[n]?|kartoffel[n]?)(?![\p{L}])/u,
  bread: /\b(?:brot|brote|brötchen)\b/u,
  coffee: /\b(?:kaffee|café|cafe)\b/u,
  suitcase: /\b(?:koffer[n]?|reisekoffer[n]?|gepäck)\b/u,
};

export function vocabularyProps(line) {
  const text = String(line || "").normalize("NFC").toLowerCase();
  return Object.keys(vocabulary).filter(key => vocabulary[key].test(text)).slice(0, 2);
}

export function drawVocabularyProps(ctx, props, time, aspect) {
  const ellipse = (x, y, rx, ry, color, angle = 0) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fill();
  };
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  props.forEach((prop, index) => {
    ctx.save();
    ctx.translate(aspect < 1 ? 185 : 235, 265 + index * 205 + Math.sin(time * 2 + index) * 5);
    ctx.scale(1 / aspect, 1);
    ellipse(0, 0, 83, 83, "#fff9e9");
    if (prop === "apple") {
      rect(-4, -58, 8, 29, "#624434");
      ellipse(18, -46, 22, 9, "#408441", -.45);
      ellipse(-17, 5, 30, 37, "#c7333f", -.2);
      ellipse(18, 5, 31, 37, "#dc4246", .2);
      ellipse(-24, -9, 8, 17, "#fa8673", .35);
    } else if (prop === "vegetables") {
      rect(13, 0, 13, 35, "#57984b");
      for (const [x, y] of [[1, -11], [18, -25], [37, -10], [21, -2]]) {
        ellipse(x, y, 17, 17, "#277946");
      }
      ellipse(-24, -28, 8, 19, "#518f3d", -.5);
      ellipse(-16, 9, 12, 37, "#e2752e", -.55);
      ellipse(31, 25, 16, 14, "#cf4036");
    } else if (prop === "bread") {
      ellipse(0, 4, 57, 33, "#a66032", -.22);
      ellipse(-1, -2, 50, 25, "#d49952", -.22);
      for (const x of [-29, -3, 23]) ellipse(x, -6, 5, 15, "#f8cb83", -.6);
    } else if (prop === "coffee") {
      ellipse(0, 36, 55, 12, "#b2c8c3");
      ellipse(35, 1, 18, 17, "#407b79");
      ellipse(36, 1, 10, 9, "#fff9e9");
      rect(-37, -17, 70, 41, "#407b79");
      ellipse(-2, 24, 35, 15, "#407b79");
      ellipse(-2, -18, 35, 12, "#503127");
    } else if (prop === "suitcase") {
      rect(-14, -50, 28, 21, "#304854");
      rect(-8, -44, 16, 15, "#fff9e9");
      rect(-40, -32, 80, 75, "#247c80");
      for (const x of [-22, 0, 22]) rect(x, -22, 5, 52, "#55a5a0");
      ellipse(-23, 47, 8, 8, "#304854");
      ellipse(23, 47, 8, 8, "#304854");
    }
    ctx.restore();
  });
}
