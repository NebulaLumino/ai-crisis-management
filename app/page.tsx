"use client";

import { useState } from "react";

export default function CrisisManagementPage() {
  const [crisis, setCrisis] = useState("");
  const [platform, setPlatform] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!crisis.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ crisis, platform, additionalContext }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🚨</span>
            <h1 className="text-3xl font-bold text-white">AI Crisis Management Advisor</h1>
          </div>
          <p className="text-gray-400 text-lg">Assess severity, draft responses, and coordinate stakeholder communication during social media crises.</p>
        </div>

        {/* Input Form */}
        <div className="bg-gray-900/60 border border-red-900/40 rounded-2xl p-8 mb-8 space-y-5">
          <div>
            <label className="block text-sm font-medium text-red-400 mb-2">Crisis Description *</label>
            <textarea
              value={crisis}
              onChange={(e) => setCrisis(e.target.value)}
              placeholder="Describe the crisis situation (e.g., 'Product recall due to safety concerns, trending on Twitter with 50K mentions...')"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-y min-h-[120px]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Platform(s)</label>
            <input
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              placeholder="e.g., Twitter/X, Instagram, Reddit, LinkedIn"
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Additional Context</label>
            <textarea
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              placeholder="Company background, previous incidents, key stakeholders..."
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-y min-h-[80px]"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading || !crisis.trim()}
            className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 text-lg"
          >
            {loading ? "Analyzing Crisis..." : "Analyze & Generate Response Plan"}
          </button>
          {error && <p className="text-red-400 text-sm bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3">{error}</p>}
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Severity Score */}
            {result.severityScore !== undefined && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Crisis Severity Assessment</h2>
                <div className="flex items-center gap-4 mb-4">
                  <div className={`text-6xl font-black ${(result.severityScore as number) >= 7 ? "text-red-500" : (result.severityScore as number) >= 4 ? "text-orange-400" : "text-yellow-400"}`}>
                    {(result.severityScore as number).toFixed(1)}
                  </div>
                  <div className="text-gray-400">
                    <div className="text-sm font-medium text-white mb-1">Crisis Type</div>
                    <div className="text-lg text-orange-400">{(result.crisisType as string)}</div>
                  </div>
                </div>
                {result.severityFactors && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400 mb-2">Severity Factors</h3>
                    <ul className="space-y-1">
                      {(result.severityFactors as string[]).map((f, i) => (
                        <li key={i} className="text-gray-300 text-sm flex gap-2"><span className="text-red-400">•</span>{f}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Immediate Actions */}
            {result.immediateActions && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="text-orange-400">⚡</span> Immediate Actions
                </h2>
                <div className="grid gap-3">
                  {(result.immediateActions as string[]).map((action, i) => (
                    <div key={i} className="flex gap-3 bg-gray-800/60 rounded-xl px-4 py-3">
                      <span className="text-orange-400 font-bold text-lg">{i + 1}</span>
                      <span className="text-gray-200">{action}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Holding Statement */}
            {result.holdingStatement && (
              <div className="bg-gray-900/60 border border-blue-900/40 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Holding Statement</h2>
                <div className="bg-blue-950/40 border border-blue-800/40 rounded-xl px-5 py-4">
                  <p className="text-blue-200 italic text-lg leading-relaxed">{(result.holdingStatement as string)}</p>
                </div>
              </div>
            )}

            {/* Response Strategy */}
            {result.responseStrategy && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-3">Response Strategy</h2>
                <p className="text-gray-300 leading-relaxed">{(result.responseStrategy as string)}</p>
              </div>
            )}

            {/* Influencer Identification */}
            {result.influencerIdentification && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Influencer Identification</h2>
                <div className="flex flex-wrap gap-2">
                  {(result.influencerIdentification as string[]).map((handle, i) => (
                    <span key={i} className="bg-purple-900/40 border border-purple-700/40 text-purple-300 px-3 py-1.5 rounded-full text-sm font-mono">{handle}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Escalation Signals */}
            {result.escalationSignals && (
              <div className="bg-gray-900/60 border border-red-900/40 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-red-400 mb-4">Escalation Signals ⚠️</h2>
                <div className="grid gap-2">
                  {(result.escalationSignals as string[]).map((signal, i) => (
                    <div key={i} className="flex gap-3 text-red-300 text-sm">
                      <span>🚩</span><span>{signal}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stakeholder Plan */}
            {result.stakeholderPlan && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Stakeholder Communication Plan</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-semibold text-green-400 mb-3">Internal</h3>
                    <ul className="space-y-2">
                      {(result.stakeholderPlan as Record<string, string[]>).internal?.map((item, i) => (
                        <li key={i} className="text-gray-300 text-sm flex gap-2"><span className="text-green-400">✓</span>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-blue-400 mb-3">External</h3>
                    <ul className="space-y-2">
                      {(result.stakeholderPlan as Record<string, string[]>).external?.map((item, i) => (
                        <li key={i} className="text-gray-300 text-sm flex gap-2"><span className="text-blue-400">✓</span>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Post-Crisis Debrief */}
            {result.postCrisisDebrief && (
              <div className="bg-gray-900/60 border border-gray-700 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Post-Crisis Debrief</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-yellow-400 mb-2">Lessons Learned</h3>
                    <ul className="space-y-1">
                      {(result.postCrisisDebrief as Record<string, string[]>).lessonsLearned?.map((l, i) => (
                        <li key={i} className="text-gray-300 text-sm flex gap-2"><span className="text-yellow-400">▸</span>{l}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-cyan-400 mb-2">Process Improvements</h3>
                    <ul className="space-y-1">
                      {(result.postCrisisDebrief as Record<string, string[]>).processImprovements?.map((p, i) => (
                        <li key={i} className="text-gray-300 text-sm flex gap-2"><span className="text-cyan-400">▸</span>{p}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
