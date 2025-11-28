export interface RecognitionResult {
  digit: number;
  confidence: number;
  explanation: string;
}

export interface DrawingCanvasRef {
  clearCanvas: () => void;
  getImageData: () => string | null;
  isEmpty: () => boolean;
}