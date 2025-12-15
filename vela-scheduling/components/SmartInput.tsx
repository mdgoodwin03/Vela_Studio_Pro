import React, { useState } from 'react';
import { Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { parseBookingRequest } from '../services/geminiService';
import { SmartBookingResult } from '../types';

interface SmartInputProps {
  onParsed: (result: SmartBookingResult) => void;
}

const SmartInput: React.FC<SmartInputProps> = ({ onParsed }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    const result = await parseBookingRequest(input);
    setLoading(false);
    if (result) {
      onParsed(result);
      setInput('');
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 mb-6 transition-colors">
      <div className="flex items-center gap-2 mb-2 text-indigo-600 dark:text-indigo-400 font-medium text-sm">
        <Sparkles size={16} />
        <span>AI Smart Assistant</span>
      </div>
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          className="w-full pl-4 pr-12 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm text-slate-900 dark:text-teal-50 placeholder-slate-400"
          placeholder="e.g., 'Book a bridal trial for Alice next Friday at 2pm for 2 hours'"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-indigo-600 dark:bg-indigo-500 text-teal-50 rounded-md hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:opacity-50 transition-colors"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
        </button>
      </form>
    </div>
  );
};

export default SmartInput;