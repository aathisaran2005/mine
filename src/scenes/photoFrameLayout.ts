export type FrameOrientation = 'portrait' | 'landscape'

export interface FrameLayoutSpec {
  frameW: number
  frameH: number
  innerW: number
  innerH: number
  photoOffsetY: number
  labelOffsetY: number
}

export const FRAME_DEPTH = 0.032
export const BORDER_PAD = 0.024
export const BACK_INSET = 0.036
export const PHOTO_Z = 0.02
export const LABEL_Z = 0.0215
export const BACK_Z = -0.0175
export const BACK_TEXT_Z = -0.021

export const FRAME_LAYOUTS: Record<FrameOrientation, FrameLayoutSpec> = {
  portrait: {
    frameW: 0.72,
    frameH: 1.32,
    innerW: 0.6,
    innerH: 1.066,
    photoOffsetY: 0.067,
    labelOffsetY: -0.563,
  },
  landscape: {
    frameW: 1.08,
    frameH: 0.98,
    innerW: 0.96,
    innerH: 0.72,
    photoOffsetY: 0.07,
    labelOffsetY: -0.39,
  },
}

export function getOrientation(aspect: number): FrameOrientation {
  return aspect >= 1 ? 'landscape' : 'portrait'
}

export function computeContainSize(
  aspect: number,
  innerW: number,
  innerH: number,
): [number, number] {
  if (!Number.isFinite(aspect) || aspect <= 0) return [innerW, innerH]
  const fitH = innerW / aspect
  return fitH <= innerH ? [innerW, fitH] : [innerH * aspect, innerH]
}
