import { FC, useEffect, useRef } from 'react';

import { usePrefersReducedMotion } from '@shared/lib';

import RecapSparks from './recap-sparks';
import {
  parseHexColor,
  type Rgb,
  type Spark,
  SPARK_COLOUR_READ_FRAMES,
  SPARK_COUNT,
  SPARK_MAX_PIXEL_RATIO,
  sparkFill,
  spawnSpark,
  stepSpark,
} from '../lib/recap-sparks';

const RecapSparksLogicLayer: FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      return undefined;
    }

    let width = 0;
    let height = 0;
    const resize = (): void => {
      const ratio = Math.min(SPARK_MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();

    // White until the tokens are read: a page without them still shows its sparks
    let hot: Rgb = [255, 255, 255];
    let cool: Rgb = [255, 255, 255];
    const readColours = (): void => {
      const style = getComputedStyle(canvas);
      hot = parseHexColor(style.getPropertyValue('--forge-ember')) ?? hot;
      cool = parseHexColor(style.getPropertyValue('--forge-frost')) ?? cool;
    };
    readColours();

    let sparks: Spark[] = Array.from({ length: SPARK_COUNT }, () => spawnSpark(width, height, true));
    const draw = (): void => {
      context.clearRect(0, 0, width, height);
      sparks.forEach((spark: Spark) => {
        const cooled = height > 0 ? 1 - spark.y / height : 0;
        context.fillStyle = sparkFill(hot, cool, Math.min(1, Math.max(0, cooled)));
        context.beginPath();
        context.arc(spark.x, spark.y, spark.radius * (1 + cooled * 0.6), 0, Math.PI * 2);
        context.fill();
      });
    };

    // Reduced motion keeps one still frame of the sparks (AC-13 of #173); a resize clears the canvas, so it redraws
    if (reducedMotion) {
      const redraw = (): void => {
        resize();
        readColours();
        draw();
      };
      draw();
      window.addEventListener('resize', redraw);
      return (): void => window.removeEventListener('resize', redraw);
    }

    window.addEventListener('resize', resize);

    let frame = 0;
    let request = 0;
    const animate = (): void => {
      frame += 1;
      if (frame % SPARK_COLOUR_READ_FRAMES === 0) {
        readColours();
      }
      sparks = sparks.map((spark: Spark) => stepSpark(spark, width, height));
      draw();
      request = window.requestAnimationFrame(animate);
    };
    request = window.requestAnimationFrame(animate);

    return (): void => {
      window.cancelAnimationFrame(request);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return <RecapSparks canvasRef={canvasRef} />;
};

export default RecapSparksLogicLayer;
