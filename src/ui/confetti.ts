import { $, reducedMotion } from './dom';

const COLORS = ['#ffd23f', '#ff7a4d', '#5fd3a8', '#ffffff', '#7db4ff'];
const FRAMES = 90;
const PIECES = 60;

export function celebrate(origin: DOMRect): void {
  if (reducedMotion) return;
  const canvas = $<HTMLCanvasElement>('#confetti');
  const context = canvas.getContext('2d');
  if (!context) return;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  context.scale(ratio, ratio);

  const pieces = Array.from({ length: PIECES }, (_, index) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
    const speed = 4 + Math.random() * 7;
    return {
      x: origin.left + origin.width / 2,
      y: origin.top + origin.height / 2,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      rotation: Math.random() * 6,
      size: 5 + Math.random() * 6,
      color: COLORS[index % COLORS.length],
    };
  });

  let frame = 0;
  const draw = () => {
    context.clearRect(0, 0, innerWidth, innerHeight);
    if (frame++ > FRAMES) return;
    for (const piece of pieces) {
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.vy += 0.24;
      piece.vx *= 0.985;
      piece.rotation += 0.16;
      context.save();
      context.globalAlpha = Math.max(0, Math.min(1, (FRAMES - frame) / 25));
      context.translate(piece.x, piece.y);
      context.rotate(piece.rotation);
      context.scale(1, Math.abs(Math.cos(piece.rotation * 1.3)) + 0.15);
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 3, piece.size, piece.size * 0.66);
      context.restore();
    }
    requestAnimationFrame(draw);
  };
  draw();
}
