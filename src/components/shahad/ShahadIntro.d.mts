export const duration: number;
export function drawShahadFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
): void;
export function playShahadIntro(
  canvas: HTMLCanvasElement,
  options?: {
    skipButton?: HTMLButtonElement | null;
    removeOnFinish?: boolean;
    replay?: boolean;
    onFinish?: () => void;
  },
): () => void;
