import React from 'react';
import { RecognitionResult } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ResultCardProps {
  result: RecognitionResult | null;
  isLoading: boolean;
  error: string | null;
}

const ResultCard: React.FC<ResultCardProps> = ({ result, isLoading, error }) => {
  if (isLoading) {
    return (
      <div className="w-full max-w-sm h-64 bg-white rounded-xl shadow-lg border border-slate-100 p-6 flex flex-col items-center justify-center space-y-4 animate-pulse">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Analyzing with Gemini...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-sm bg-red-50 rounded-xl shadow-lg border border-red-100 p-6 text-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-lg font-semibold text-red-700">Recognition Failed</h3>
        <p className="text-red-600 mt-1 text-sm">{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="w-full max-w-sm bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center h-64 flex flex-col items-center justify-center">
        <div className="bg-slate-100 p-4 rounded-full mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <p className="text-slate-500">Draw a digit and press <span className="font-bold text-slate-700">Identify</span></p>
      </div>
    );
  }

  const confidenceData = [
    { name: 'Confidence', value: Math.round(result.confidence * 100) },
    { name: 'Uncertainty', value: 100 - Math.round(result.confidence * 100) }
  ];

  return (
    <div className="w-full max-w-sm bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white text-center">
            <p className="text-sm font-medium opacity-80 uppercase tracking-wider">Prediction</p>
            <h2 className="text-6xl font-extrabold mt-1">{result.digit}</h2>
        </div>
        
        <div className="p-6 space-y-4">
            <div>
                <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold text-slate-600">Confidence</span>
                    <span className="text-sm font-bold text-blue-600">{(result.confidence * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div 
                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000 ease-out" 
                        style={{ width: `${result.confidence * 100}%` }}
                    ></div>
                </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">AI Reasoning</p>
                <p className="text-sm text-slate-700 leading-relaxed">
                    "{result.explanation}"
                </p>
            </div>
        </div>
    </div>
  );
};

export default ResultCard;