import React, { useEffect, useState, useRef } from 'react';
import { RecognitionResult } from '../types';
import ResultCard from './ResultCard';

interface ModelVisualizerProps {
  pixelGrid: number[][];
  result: RecognitionResult | null;
  onAnimationComplete?: () => void;
  isAnalyzing: boolean;
}

type Stage = 'preprocessing' | 'convolution' | 'dense' | 'result';

const ModelVisualizer: React.FC<ModelVisualizerProps> = ({ pixelGrid, result, isAnalyzing }) => {
  const [stage, setStage] = useState<Stage>('preprocessing');
  const [scanPos, setScanPos] = useState({ x: 0, y: 0 });
  const [waitingForResult, setWaitingForResult] = useState(false);
  
  // Use a ref to access the latest result inside the async sequence without adding it to dependencies
  const resultRef = useRef(result);
  useEffect(() => {
    resultRef.current = result;
    // If we were waiting for the result and it just arrived, show it
    if (result && waitingForResult) {
        setStage('result');
        setWaitingForResult(false);
    }
  }, [result, waitingForResult]);

  // Main Animation Sequence
  useEffect(() => {
    if (!isAnalyzing) {
        if (!result) setStage('preprocessing'); // Reset if cleared
        return; 
    }

    let isMounted = true;

    const runSequence = async () => {
      setWaitingForResult(false);
      
      // Stage 1: Preprocessing 
      // Show the raw grid conversion
      setStage('preprocessing');
      await new Promise(r => setTimeout(r, 2500)); // Slowed down to 2.5s
      if (!isMounted) return;

      // Stage 2: Convolution (Scanning)
      // Visualize the filter scanning across the image
      setStage('convolution');
      const steps = 36; // Increased steps for more coverage
      for (let i = 0; i < steps; i++) {
        if (!isMounted) return;
        setScanPos({ 
            x: Math.floor(Math.random() * 22), 
            y: Math.floor(i * (22/steps)) 
        });
        await new Promise(r => setTimeout(r, 150)); // Slowed down scan speed
      }
      await new Promise(r => setTimeout(r, 1000)); // Pause to let it sink in
      if (!isMounted) return;

      // Stage 3: Dense Layers
      // Show neural network activations
      setStage('dense');
      await new Promise(r => setTimeout(r, 3500)); // Slowed down to 3.5s
      if (!isMounted) return;

      // Sequence Complete: Check if we have data
      if (resultRef.current) {
        setStage('result');
      } else {
        setWaitingForResult(true);
      }
    };

    runSequence();

    return () => { isMounted = false; };
  }, [isAnalyzing]); // Only restart if isAnalyzing toggles


  // -- Sub-components for visualization --

  const PixelGrid = ({ data }: { data: number[][] }) => (
    <div 
      className="grid gap-[1px] bg-slate-800 p-1 border border-slate-700 shadow-inner"
      style={{ gridTemplateColumns: `repeat(${data.length}, 1fr)` }}
    >
      {data.map((row, y) => row.map((val, x) => (
        <div 
            key={`${x}-${y}`} 
            className="w-1.5 h-1.5 sm:w-2 sm:h-2 transition-colors duration-300"
            style={{ 
                backgroundColor: `rgba(255, 255, 255, ${val})`,
                opacity: val > 0.1 ? 1 : 0.05
            }}
        />
      )))}
      {/* Scanning Highlight Overlay */}
      {stage === 'convolution' && (
        <div 
            className="absolute border-2 border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.6)] transition-all duration-150 ease-linear z-10"
            style={{
                width: '24px',
                height: '24px',
                left: `${scanPos.x * 8 + 4}px`, // Approximate scaling based on cell size
                top: `${scanPos.y * 8 + 4}px`,
                pointerEvents: 'none'
            }}
        />
      )}
    </div>
  );

  const NeuralNetwork = () => (
    <div className="flex justify-between items-center h-56 w-full px-8 relative overflow-hidden">
        {/* Input Layer */}
        <div className="flex flex-col gap-1.5">
            {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="w-3 h-3 rounded-full bg-blue-500 animate-pulse" style={{ animationDuration: '2s' }}></div>
            ))}
        </div>

        {/* Connections 1 */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
            {Array.from({ length: 6 }).map((_, i) => (
                 <path 
                    key={`c1-${i}`}
                    d={`M 40 ${30 + i*20} C 100 ${30 + i*20}, 150 ${60 + (i%3)*40}, 200 ${60 + (i%3)*40}`}
                    fill="none" 
                    stroke="url(#grad1)" 
                    strokeWidth="1"
                    className="animate-pulse"
                    style={{ animationDelay: `${i * 0.2}s`, animationDuration: '3s' }}
                 />
            ))}
             <defs>
                <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style={{stopColor:'rgb(59,130,246)', stopOpacity:0.1}} />
                <stop offset="50%" style={{stopColor:'rgb(59,130,246)', stopOpacity:1}} />
                <stop offset="100%" style={{stopColor:'rgb(59,130,246)', stopOpacity:0.1}} />
                </linearGradient>
            </defs>
        </svg>

        {/* Hidden Layer */}
        <div className="flex flex-col gap-3 relative z-10">
            {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="w-5 h-5 rounded-full bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.8)] animate-bounce" style={{ animationDuration: '2s', animationDelay: `${i * 0.3}s` }}></div>
            ))}
        </div>

        {/* Connections 2 */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
             {Array.from({ length: 6 }).map((_, i) => (
                 <line 
                    key={`c2-${i}`}
                    x1="55%" y1={`${25 + i * 10}%`} 
                    x2="90%" y2={`${10 + i * 15}%`} 
                    stroke="cyan" 
                    strokeWidth="1" 
                    className="animate-dash" 
                    style={{ animationDuration: '3s', animationDelay: `${1 + i * 0.2}s` }}
                 />
            ))}
        </svg>

        {/* Output Layer */}
        <div className="flex flex-col gap-1.5">
             {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className={`w-3 h-3 rounded-full transition-all duration-1000 ${result && result.digit === i ? 'bg-green-400 shadow-[0_0_15px_#4ade80] scale-125' : 'bg-slate-700'}`}></div>
            ))}
        </div>
    </div>
  );

  const StepIndicator = ({ current, id, label }: { current: Stage, id: Stage, label: string }) => {
    // Determine order for "past" logic
    const stages: Stage[] = ['preprocessing', 'convolution', 'dense', 'result'];
    const currentIndex = stages.indexOf(current);
    const idIndex = stages.indexOf(id);
    const isActive = current === id;
    const isPast = currentIndex > idIndex;
    
    return (
        <div className={`flex flex-col items-center z-10 transition-transform duration-700 ${isActive ? 'scale-110' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-700
                ${isActive || isPast ? 'bg-blue-600 border-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.6)]' : 'bg-slate-800 border-slate-600 text-slate-500'}`}>
                {isPast ? '✓' : ''}
            </div>
            <span className={`text-[10px] mt-2 font-medium uppercase tracking-wider transition-colors duration-500 ${isActive ? 'text-blue-400' : 'text-slate-500'}`}>
                {label}
            </span>
        </div>
    )
  }

  // --- Main Render ---

  if (stage === 'result' && result) {
      return (
        <div className="w-full animate-fade-in-up">
            <ResultCard result={result} isLoading={false} error={null} />
            <button 
                onClick={() => setStage('preprocessing')}
                className="mt-4 w-full text-xs text-slate-400 hover:text-slate-600 underline"
            >
                Replay Visualization
            </button>
        </div>
      );
  }

  return (
    <div className="w-full max-w-sm bg-slate-900 rounded-xl shadow-2xl overflow-hidden border border-slate-700 flex flex-col h-[480px]">
      
      {/* Pipeline Header */}
      <div className="bg-slate-950 p-6 border-b border-slate-800">
        <div className="flex justify-between relative">
            {/* Progress Bar Line */}
            <div className="absolute top-4 left-0 w-full h-0.5 bg-slate-800 -z-0"></div>
            
            <StepIndicator current={stage} id="preprocessing" label="Input" />
            <StepIndicator current={stage} id="convolution" label="CNN" />
            <StepIndicator current={stage} id="dense" label="Dense" />
            <StepIndicator current={stage} id="result" label="Out" />
        </div>
      </div>

      {/* Visualization Area */}
      <div className="flex-grow relative flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-900 to-slate-950">
        
        {stage === 'preprocessing' && (
            <div className="animate-fade-in text-center flex flex-col items-center">
                <div className="relative inline-block mb-6 p-2 bg-white/5 rounded-lg border border-white/10">
                     <PixelGrid data={pixelGrid} />
                     <div className="absolute inset-0 bg-blue-500/10 animate-pulse"></div>
                </div>
                <div className="space-y-2">
                    <h3 className="text-white font-medium">Preprocessing</h3>
                    <p className="text-slate-400 text-xs font-mono">
                        Downsampling to 28x28 grid<br/>
                        Normalizing grayscale values
                    </p>
                </div>
            </div>
        )}

        {stage === 'convolution' && (
            <div className="animate-fade-in w-full flex flex-col items-center">
                <div className="flex gap-3 items-center justify-center mb-8 scale-90 sm:scale-100">
                    <div className="relative">
                        <PixelGrid data={pixelGrid} />
                    </div>
                    <div className="text-xl text-slate-600 animate-pulse">→</div>
                    <div className="grid grid-cols-2 gap-2">
                         {/* Feature maps */}
                         {['blue', 'green', 'purple', 'yellow'].map((color, idx) => (
                             <div key={color} className={`w-14 h-14 bg-slate-800 border border-slate-700 grid grid-cols-4 gap-px p-0.5 shadow-lg`}>
                                 {Array.from({length:16}).map((_,i) => (
                                     <div key={i} className={`bg-${color}-500 transition-opacity duration-300`} style={{opacity: Math.random() * 0.8}}></div>
                                 ))}
                             </div>
                         ))}
                    </div>
                </div>
                <div className="space-y-2 text-center">
                    <h3 className="text-white font-medium flex items-center justify-center gap-2">
                        Convolutional Layers
                        <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
                        </span>
                    </h3>
                    <p className="text-slate-400 text-xs font-mono">
                        Scanning for edges & curves<br/>
                        Generating feature maps
                    </p>
                </div>
            </div>
        )}

        {stage === 'dense' && (
            <div className="animate-fade-in w-full">
                <NeuralNetwork />
                <div className="text-center mt-6 space-y-2">
                     <h3 className="text-white font-medium">Fully Connected Layers</h3>
                     <p className="text-slate-400 text-xs font-mono">
                        {waitingForResult ? "Finalizing prediction..." : "Propagating signals..."}<br/>
                        <span className="text-slate-600">Calculating confidence scores</span>
                    </p>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default ModelVisualizer;