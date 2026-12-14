export interface FrameGeometry {
  photoR: number;
  ring: number;
  ticks: string;
}

export function frameGeometry(photoR = 42): FrameGeometry {
  const ring = photoR + 3.6;
  const t0 = ring + 1.4;
  const t1 = ring + 4.4;
  const c = 50;
  const ticks = [
    `M${c} ${c - t0}V${c - t1}`,
    `M${c + t0} ${c}H${c + t1}`,
    `M${c} ${c + t0}V${c + t1}`,
    `M${c - t0} ${c}H${c - t1}`,
  ].join('');
  return { photoR, ring: +ring.toFixed(2), ticks };
}
