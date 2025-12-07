"use client";

import { useState } from "react";
import { Copy, Sparkles, ChevronDown, ChevronUp, Loader2, ArrowRight } from "lucide-react";
import { GenerateBatchResponse, RefinePromptResponse } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function Home() {
  // Batch Generator State
  const [prevTopic, setPrevTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [learnerLevel, setLearnerLevel] = useState<'Standard' | 'Advanced'>("Standard");
  const [coreText, setCoreText] = useState("");
  const [nextTopic, setNextTopic] = useState("");
  const [isGeneratingBatch, setIsGeneratingBatch] = useState(false);
  const [batchResults, setBatchResults] = useState<GenerateBatchResponse | null>(null);

  // Deep Dive Refiner State
  const [showRefiner, setShowRefiner] = useState(false);
  const [contentType, setContentType] = useState<'Video Script' | 'Slide Deck' | 'Infographic'>("Video Script");
  const [focusArea, setFocusArea] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  const [refinedPrompt, setRefinedPrompt] = useState("");

  const handleGenerateBatch = async () => {
    if (!coreText.trim()) return;
    setIsGeneratingBatch(true);
    try {
      const res = await fetch("/api/generate-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, learnerLevel, prevTopic, coreText, nextTopic }),
      });
      const data = await res.json();
      if (res.ok) {
        setBatchResults(data);
        // Auto-open refiner if successful as a hint? No, generic guidance says "below initial results"
      } else {
        console.error(data.error);
        alert("Failed to generate batch prompts.");
      }
    } catch (e) {
      console.error(e);
      alert("An unexpected error occurred.");
    } finally {
      setIsGeneratingBatch(false);
    }
  };

  const handleRefine = async () => {
    if (!coreText.trim() || !focusArea.trim()) {
      alert("Please provide the core text and a focus area.");
      return;
    }
    setIsRefining(true);
    try {
      const res = await fetch("/api/refine-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalText: coreText, contentType, focusArea }),
      });
      const data = await res.json();
      if (res.ok) {
        setRefinedPrompt(data.refinedPrompt);
      } else {
        console.error(data.error);
        alert("Failed to refine prompt.");
      }
    } catch (e) {
      console.error(e);
      alert("An unexpected error occurred.");
    } finally {
      setIsRefining(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Could add a toast here
  };

  return (
    <main className="min-h-screen bg-neutral-50 p-8 font-sans text-neutral-900">
      <div className="max-w-5xl mx-auto space-y-12">

        {/* Header */}
        <header className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-indigo-700">NotebookLM Architect</h1>
          <p className="text-neutral-500">Transform educational text into structured prompts for NotebookLM</p>
        </header>

        {/* Phase 1: Batch Generator */}
        <section className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-8 space-y-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-700">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-semibold">Batch Generator</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-600">Subject</label>
                <input
                  type="text"
                  className="w-full p-3 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="e.g. Physics"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-600">Learner Level</label>
                <div className="flex gap-2 p-1 bg-neutral-100 rounded-lg">
                  {['Standard', 'Advanced'].map((level) => (
                    <button
                      key={level}
                      onClick={() => setLearnerLevel(level as 'Standard' | 'Advanced')}
                      className={cn(
                        "flex-1 py-2 text-sm font-medium rounded-md transition-all",
                        learnerLevel === level ? "bg-white shadow-sm text-indigo-600" : "text-neutral-500 hover:text-neutral-700"
                      )}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-600">Previous Topic (Context)</label>
                <input
                  type="text"
                  className="w-full p-3 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="e.g. Intro to Photosynthesis"
                  value={prevTopic}
                  onChange={(e) => setPrevTopic(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-600">Next Topic (Context)</label>
                <input
                  type="text"
                  className="w-full p-3 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  placeholder="e.g. Calvin Cycle"
                  value={nextTopic}
                  onChange={(e) => setNextTopic(e.target.value)}
                />
              </div>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium text-neutral-600">Lecture Text (Core Material)</label>
              <textarea
                className="w-full h-40 p-4 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none transition-all font-mono text-sm"
                placeholder="Paste your main lecture content here..."
                value={coreText}
                onChange={(e) => setCoreText(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleGenerateBatch}
              disabled={isGeneratingBatch || !coreText}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
            >
              {isGeneratingBatch ? <Loader2 className="animate-spin w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
              Generate Initial Prompts
            </button>
          </div>
        </section>

        {/* Batch Outputs */}
        {batchResults && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {[
              { title: "Video Script", content: batchResults.videoPrompt, color: "bg-blue-50 border-blue-200 text-blue-900" },
              { title: "Slide Deck", content: batchResults.slidePrompt, color: "bg-purple-50 border-purple-200 text-purple-900" },
              { title: "Infographic", content: batchResults.infographicPrompt, color: "bg-emerald-50 border-emerald-200 text-emerald-900" }
            ].map((card) => (
              <div key={card.title} className={cn("p-6 rounded-xl border flex flex-col gap-4 shadow-sm", card.color)}>
                <div className="flex justify-between items-center border-b border-black/5 pb-2">
                  <h3 className="font-semibold">{card.title}</h3>
                  <button onClick={() => copyToClipboard(card.content)} className="p-1.5 hover:bg-black/5 rounded-md transition-colors" title="Copy">
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-sm whitespace-pre-wrap flex-grow font-medium opacity-90 max-h-60 overflow-y-auto custom-scrollbar">
                  {card.content}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Phase 2: Deep Dive Refiner */}
        <section className="bg-white rounded-2xl shadow-sm border border-neutral-200 overflow-hidden">
          <button
            onClick={() => setShowRefiner(!showRefiner)}
            className="w-full flex items-center justify-between p-6 bg-neutral-50 hover:bg-neutral-100 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="bg-orange-100 p-2 rounded-lg text-orange-700">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-neutral-900">Modify / Dig Deeper</h2>
                <p className="text-sm text-neutral-500">Refine prompts with external knowledge</p>
              </div>
            </div>
            {showRefiner ? <ChevronUp className="w-5 h-5 text-neutral-400" /> : <ChevronDown className="w-5 h-5 text-neutral-400" />}
          </button>

          {showRefiner && (
            <div className="p-8 space-y-8 animate-in slide-in-from-top-2 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-600">Content Type</label>
                    <div className="flex gap-2 p-1 bg-neutral-100 rounded-lg">
                      {['Video Script', 'Slide Deck', 'Infographic'].map((type) => (
                        <button
                          key={type}
                          onClick={() => setContentType(type as any)}
                          className={cn(
                            "flex-1 py-2 text-sm font-medium rounded-md transition-all",
                            contentType === type ? "bg-white shadow-sm text-indigo-600" : "text-neutral-500 hover:text-neutral-700"
                          )}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-600">Focus Area</label>
                    <input
                      type="text"
                      className="w-full p-3 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                      placeholder="e.g. Explain specifically how the greenhouse effect works using albedo data"
                      value={focusArea}
                      onChange={(e) => setFocusArea(e.target.value)}
                    />
                    <p className="text-xs text-neutral-400">The AI will use internal knowledge to supplement your core text.</p>
                  </div>

                  <button
                    onClick={handleRefine}
                    disabled={isRefining || !coreText}
                    className="w-full flex justify-center items-center gap-2 bg-neutral-900 hover:bg-neutral-800 text-white px-6 py-3 rounded-xl font-medium transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isRefining ? <Loader2 className="animate-spin w-5 h-5" /> : (
                      <>
                        <span>Refine Prompt</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </div>

                {/* Refined Output */}
                <div className="bg-orange-50/50 rounded-xl border border-orange-100 p-6 flex flex-col h-full relative group">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-orange-900">Refined Prompt</h3>
                    {refinedPrompt && (
                      <button onClick={() => copyToClipboard(refinedPrompt)} className="p-1.5 bg-white/50 hover:bg-white rounded-md transition-colors text-orange-800" title="Copy">
                        <Copy className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {refinedPrompt ? (
                    <div className="whitespace-pre-wrap text-sm text-neutral-700 leading-relaxed overflow-y-auto max-h-[300px] custom-scrollbar">
                      {refinedPrompt}
                    </div>
                  ) : (
                    <div className="flex-grow flex flex-col justify-center items-center text-neutral-400 text-center space-y-2 h-[200px]">
                      <Sparkles className="w-8 h-8 opacity-20" />
                      <p className="text-sm">Your sophisticated prompt will appear here.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
