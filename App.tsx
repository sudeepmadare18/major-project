
import React, { useRef, useState, useCallback } from 'react';
import DrawingCanvas from './components/DrawingCanvas';
import ModelVisualizer from './components/ModelVisualizer';
import ResultCard from './components/ResultCard'; // Fallback/Initial state
import { recognizeDigit } from './services/geminiService';
import { getPixelGrid } from './utils/imageUtils';
import { RecognitionResult, DrawingCanvasRef } from './types';

const App: React.FC = () => {
  const canvasRef = useRef<DrawingCanvasRef>(null);
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pixelGrid, setPixelGrid] = useState<number[][]>([]);

  const handleClear = useCallback(() => {
    if (canvasRef.current) {
      canvasRef.current.clearCanvas();
    }
    setResult(null);
    setError(null);
    setPixelGrid([]);
    setIsAnalyzing(false);
  }, []);

  const handleRecognize = useCallback(async () => {
    if (!canvasRef.current || canvasRef.current.isEmpty()) {
      return;
    }

    const imageData = canvasRef.current.getImageData();
    if (!imageData) return;

    setIsAnalyzing(true);
    setResult(null); // Clear previous result to start visualizer fresh
    setError(null);

    // 1. Generate Pixel Grid for Visualization
    const grid = await getPixelGrid(imageData);
    setPixelGrid(grid);

    // 2. Start API Call
    try {
      const data = await recognizeDigit(imageData);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to recognize digit.");
      setIsAnalyzing(false); // Stop analyzing if error
    } 
    // Note: We don't set isAnalyzing(false) immediately on success. 
    // The Visualizer component handles the transition to "Result" state.
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center bg-slate-50 font-sans selection:bg-indigo-100 selection:text-indigo-900 overflow-x-hidden">
      
      {/* Header */}
      <header className="w-full bg-white border-b border-slate-200 py-4 px-6 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Digit<span className="text-blue-600">Mind</span></h1>
          </div>
          <div className="text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 hidden sm:block">
            Gemini 2.5 Flash
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col lg:flex-row items-center lg:items-start justify-center w-full max-w-6xl p-4 md:p-8 gap-8 lg:gap-16 mt-4">
        
        {/* Left Column: Drawing Area */}
        <div className="flex flex-col items-center space-y-6 w-full max-w-md animate-fade-in-up">
          <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h2 className="text-lg font-semibold text-slate-700 mb-4 flex items-center">
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
              Input
            </h2>
            <div className="relative group flex justify-center">
              <DrawingCanvas 
                ref={canvasRef} 
                width={280} 
                height={280} 
                onDrawStart={() => {
                  if (result) handleClear();
                  if (error) setError(null);
                }}
              />
              <div className="absolute -right-4 top-0 hidden xl:block w-20 text-xs text-slate-400 italic">
                Draw a '5'
              </div>
            </div>

            <div className="flex space-x-3 w-full justify-center mt-6">
              <button
                onClick={handleClear}
                disabled={isAnalyzing && !result}
                className="flex-1 px-4 py-3 rounded-xl font-medium text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-200 disabled:opacity-50"
              >
                Clear
              </button>
              <button
                onClick={handleRecognize}
                disabled={isAnalyzing && !result}
                className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 hover:shadow-xl transition-all transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isAnalyzing && !result ? 'Analyzing...' : 'Identify Digit'}
              </button>
            </div>
          </div>
          
          <div className="w-full max-w-sm text-center">
             <p className="text-xs text-slate-400">
                Powered by a Convolutional Neural Network pipeline simulation backed by Gemini 2.5.
             </p>
          </div>
        </div>

        {/* Right Column: Visualization / Results */}
        <div className="w-full max-w-md flex flex-col items-center justify-start animate-fade-in-up" style={{ animationDelay: '100ms' }}>
           <div className="w-full mb-4 flex items-center justify-between px-2">
              <h2 className="text-lg font-semibold text-slate-700 flex items-center">
                <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
                Internal Model View
              </h2>
              {isAnalyzing && !result && (
                  <span className="text-xs font-mono text-indigo-500 animate-pulse">Processing...</span>
              )}
           </div>

           {/* The Main Visualizer Component */}
           {(isAnalyzing || result) && pixelGrid.length > 0 ? (
             <ModelVisualizer 
                pixelGrid={pixelGrid} 
                result={result} 
                isAnalyzing={isAnalyzing} 
             />
           ) : (
             /* Empty State Placeholder */
             <div className="w-full h-[400px] bg-slate-100 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 p-8">
                <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                </div>
                <p className="font-medium">Waiting for input</p>
                <p className="text-sm mt-2 max-w-[200px] text-center">Draw a digit on the left to see how the neural network sees it.</p>
             </div>
           )}

           {error && (
              <div className="mt-4 w-full p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
           )}
        </div>

      </main>
    </div>
  );
};

export default App;
