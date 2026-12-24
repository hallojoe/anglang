import { useEffect, useRef } from "react";

// Draw the same landscape at every size. The left edge fades under the text.
function paint(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  let seed = 444;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.scale(2, 2);
  function gradient(y: number, end: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, end);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  c.fillStyle = gradient(0, 158, "#c7b9fa", "#edd8fa", "#ffdfca");
  c.fillRect(0, 0, 850, 225);
  const glow = c.createRadialGradient(523, 91, 36, 523, 91, 180);
  glow.addColorStop(0, "#ffdea8aa");
  glow.addColorStop(1, "#ffdbb700");
  c.fillStyle = glow;
  c.fillRect(300, 0, 460, 180);
  c.fillStyle = "#fff9df";
  c.beginPath();
  c.arc(523, 91, 44, 0, 2 * Math.PI);
  c.fill();
  for (let i = 0; i < 45; i++) {
    const x = rand() * 850,
      y = rand() * 98;
    c.fillStyle = "#ffffff36";
    c.beginPath();
    c.ellipse(x, y, rand() * 65, 0.15 + rand() ** 3 * 1.6, 0, 0, 7);
    c.fill();
  }
  function pine(x: number, y: number, h: number) {
    c.beginPath();
    c.moveTo(x, y - h);
    for (const dir of [1, -1]) {
      for (let j = 0; j < 32; j++) {
        const t = (dir > 0 ? j : 31 - j) / 32;
        c.lineTo(
          x + dir * h * (0.012 + t * 0.16) * (0.35 + rand() * 0.65),
          y - h + t * h * 0.94,
        );
      }
    }
    c.fill();
    c.fillRect(x - h * 0.012, y - h * 0.85, h * 0.024, h * 0.9);
  }
  // Interpolated ridge, with rough edges and trees following the contour.
  function ridge(
    points: number[],
    top: string,
    bottom: string,
    noise: number,
    forest = 0,
  ) {
    c.fillStyle = gradient(
      Math.min(...points.filter((_, i) => i % 2)),
      Math.max(...points.filter((_, i) => i % 2)) + 8,
      top,
      bottom,
    );
    let delta = 0;
    for (let i = 0; i < points.length - 2; i += 2) {
      const [x, y, a, b] = points.slice(i, i + 4);
      for (let j = x; j < a; j++) {
        delta = delta * 0.88 + noise * (rand() - 0.5);
        const height = y + ((b - y) * (j - x)) / (a - x) + delta;
        c.fillRect(j, height, 1, 230 - height);
        if (forest && rand() < 0.7)
          pine(j, height + 2, 3 + forest * rand() ** 2);
      }
    }
  }
  ridge(
    [
      0, 105, 296, 55, 363, 90, 392, 82, 463, 114, 502, 102, 550, 121, 635, 65,
      667, 77, 757, 26, 850, 46,
    ],
    "#a994eb",
    "#e6bce0",
    2.4,
  );
  ridge(
    [
      0, 98, 318, 86, 406, 117, 438, 110, 507, 137, 603, 107, 633, 90, 661, 98,
      746, 60, 780, 62, 850, 31,
    ],
    "#907edb",
    "#ccabe8",
    1.8,
  );
  ridge(
    [
      0, 89, 292, 76, 330, 93, 371, 101, 438, 136, 499, 149, 535, 152, 585, 134,
      655, 115, 706, 86, 741, 94, 850, 52,
    ],
    "#8069cc",
    "#b998e4",
    1.1,
    3,
  );
  c.fillStyle = gradient(151, 225, "#f6d8ed", "#c1b6ff", "#9281de");
  c.fillRect(0, 151, 850, 75);
  for (let i = 0; i < 450; i++) {
    const y = rand() * 80;
    c.fillStyle = i % 2 ? "#fff5ed80" : "#897edd52";
    c.fillRect(rand() * 850, 151 + y, rand() * 35, 0.2 + rand() * 0.8);
    c.fillStyle = "#ffedd479";
    c.fillRect(
      518 + (rand() - 0.5) * (y * 0.95 + 14),
      151 + y,
      rand() * 14,
      0.8,
    );
  }
  c.save();
  c.beginPath();
  c.rect(0, 0, 850, 166);
  c.clip();
  ridge(
    [0, 105, 299, 117, 355, 138, 387, 141, 435, 157, 483, 166],
    "#7563cb",
    "#9986e6",
    0.55,
    5,
  );
  c.restore();
  c.save();
  c.beginPath();
  c.rect(0, 0, 850, 174);
  c.clip();
  ridge(
    [565, 174, 622, 163, 674, 144, 722, 133, 842, 81, 850, 79],
    "#5949ac",
    "#8572d4",
    0.55,
    7,
  );
  c.restore();
  ridge(
    [
      0, 147, 225, 129, 285, 148, 340, 159, 368, 174, 418, 188, 444, 199, 489,
      212, 518, 225,
    ],
    "#5748ab",
    "#8271d2",
    1,
    12,
  );
  ridge(
    [592, 225, 626, 209, 683, 194, 740, 167, 806, 147, 850, 123],
    "#413585",
    "#5842ac",
    1,
    23,
  );
  c.fillStyle = "#44348e";
  for (const [x, y, h] of [
    [722, 186, 45],
    [750, 189, 69],
    [769, 172, 46],
    [795, 185, 104],
    [818, 168, 77],
    [835, 170, 134],
    [693, 201, 45],
  ])
    pine(x, y, h);
  ridge(
    [654, 225, 740, 203, 788, 185, 850, 157],
    "#3e2e81",
    "#38276f",
    1.2,
    15,
  );
  c.fillStyle = "#382971";
  for (const [x, y, h] of [
    [764, 211, 66],
    [809, 191, 85],
    [841, 184, 99],
    [733, 225, 50],
    [712, 220, 36],
  ])
    pine(x, y, h);
  c.fillStyle = "#493779";
  for (const [x, y, s] of [
    [389, 56, 1],
    [418, 69, 0.65],
    [434, 42, 0.8],
    [458, 62, 0.45],
    [371, 74, 0.5],
  ]) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.beginPath();
    c.moveTo(-9, -4);
    c.quadraticCurveTo(-3, -4, 0, 0);
    c.quadraticCurveTo(4, -5, 10, -4);
    c.quadraticCurveTo(4, -3, 0, 3);
    c.quadraticCurveTo(-4, -2, -9, -4);
    c.fill();
    c.restore();
  }
  const pixels = c.getImageData(0, 0, 1700, 450);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const d = (rand() - 0.5) * 12;
    for (let j = 0; j < 3; j++) pixels.data[i + j] += d;
  }
  c.putImageData(pixels, 0, 0);
}
export function Landscape() {
  const target = useRef<HTMLCanvasElement>(null);
  useEffect(() => paint(target.current!), []);
  return <canvas aria-hidden ref={target} width="1700" height="450" />;
}
