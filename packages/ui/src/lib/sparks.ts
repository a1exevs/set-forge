type Point = { x: number; y: number };
type Spark = Point & { vx: number; vy: number; life: number; color: string };

/** `ember` flies off hot metal; `scale` is the dark crust and white heat a strike knocks off an orange plate. */
const COLORS = {
  ember: ['#fff1c2', '#ffb02e', '#f4581c'],
  scale: ['#170904', '#fff1c2', '#fff'],
};
export type SparkKind = keyof typeof COLORS;

const SPARKS_PER_STRIKE = 34;
const LIFE_S = 0.9;
const GRAVITY = 1500;
const MAX_PIXEL_RATIO = 2;

let sparks: Spark[] = [];
let canvas: HTMLCanvasElement | null = null;

const spark = ({ x, y }: Point, colors: string[]): Spark => {
  // Off a flat face metal flies wide and low, most of it upwards
  const angle = -Math.PI * Math.random();
  const speed = 180 + 620 * Math.random() ** 2;
  return {
    x,
    y,
    vx: Math.cos(angle) * speed * 1.4,
    vy: Math.sin(angle) * speed,
    life: LIFE_S * (0.4 + 0.6 * Math.random()),
    color: colors[Math.floor(Math.random() * colors.length)] ?? '#fff',
  };
};

function fly(context: CanvasRenderingContext2D, before: number): void {
  requestAnimationFrame(now => {
    const seconds = Math.min((now - before) / 1000, 0.05);
    sparks = sparks.flatMap(({ x, y, vx, vy, life, color }) =>
      life > seconds
        ? [{ x: x + vx * seconds, y: y + vy * seconds, vx, vy: vy + GRAVITY * seconds, life: life - seconds, color }]
        : [],
    );
    context.clearRect(0, 0, innerWidth, innerHeight);
    sparks.forEach(({ x, y, vx, vy, life, color }) => {
      context.strokeStyle = color;
      context.globalAlpha = Math.min(1, life * 3);
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x - vx * 0.02, y - vy * 0.02);
      context.stroke();
    });
    if (sparks.length > 0) {
      fly(context, now);
    } else {
      canvas?.remove();
      canvas = null;
    }
  });
}

/** Sparks off a strike at a point of the window. They live under a second, and nothing is left on the screen after. */
export function strike(point: Point, kind: SparkKind): void {
  sparks.push(...Array.from({ length: SPARKS_PER_STRIKE }, () => spark(point, COLORS[kind])));
  if (canvas) {
    return;
  }
  canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) {
    canvas = null;
    sparks = [];
    return;
  }
  const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  canvas.ariaHidden = 'true';
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:var(--z-toaster)';
  context.scale(ratio, ratio);
  context.lineWidth = 2;
  document.body.append(canvas);
  fly(context, performance.now());
}
