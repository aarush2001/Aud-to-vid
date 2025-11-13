export enum VisualizerStyle {
  BARS = 'bars',
  LINE = 'line',
  CIRCLE = 'circle',
  WAVE = 'wave',
  RADIAL_BARS = 'radial_bars',
  REFLECTED_BARS = 'reflected_bars',
  FLOWER = 'flower',
  DOTS = 'dots',
  SPIRAL = 'spiral',
  SYMMETRIC_WAVE = 'symmetric_wave',
}

export enum AspectRatio {
  '16:9' = '16:9',
  '9:16' = '9:16',
  '1:1' = '1:1',
  '4:3' = '4:3',
}

export enum VideoResolution {
    '480p' = '854x480',
    '720p' = '1280x720',
    '1080p' = '1920x1080',
    '4K' = '3840x2160',
}

export interface ElementPosition {
  x: number;
  y: number;
}

export interface ElementSize {
  width: number;
  height: number;
}

export interface DraggableElement {
    position: ElementPosition;
    size: ElementSize;
}

export type BackgroundType = 'image' | 'color';