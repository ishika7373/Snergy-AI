
import React, { useState } from 'react';
import { AnalysisResult } from '../types';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Tooltip } from 'recharts';

interface Props {
  result: AnalysisResult;
  onSave: () => void;
}

const ResultsView: React.FC<Props> = ({ result, onSave }) => {
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');

  const chartData = result.parameters.map(p => ({
    subject: p.name.split(" ")[0], // Short name for chart
    fullSubject: p.name,
    score: p.rating || 0,
    fullMark: 5
  }));

  const getRecColor = (rec: string) => {
    switch (rec) {
      case 'Go': return 'bg-green-500 text-white';
      case 'Pilot': return 'bg-amber-500 text-white';
      default: return 'bg-red-500 text-white';
    }
  };

  const getMomentumIcon = (status?: string) => {
    switch(status) {
      case 'Rising': return <span className="text-green-600 font-bold flex items-center gap-1">↗ Rising</span>;
      case 'Declining': return <span className="text-red-500 font-bold flex items-center gap-1">↘ Declining</span>;
      default: return <span className="text-slate-500 font-bold flex items-center gap-1">→ Stable</span>;
    }
  };

  const handleDownload = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `SynergyAI_${result.parameters[0]?.name?.substring(0,10) || "Report"}_${Date.now()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleSaveClick = () => {
    onSave();
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  const CATEGORIES = [
    "Strategy and Fit",
    "Market and Product Potential",
    "Execution & Commercial Viability"
  ];

  return (
    <div className="space-y-8 animate-fade-in-up">
      
      {/* Toolbar */}
      <div className="flex justify-end gap-3">
        <button 
          onClick={handleSaveClick}
          disabled={saveStatus === 'saved'}
          className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-all shadow-sm ${
            saveStatus === 'saved' 
              ? 'bg-green-50 border-green-200 text-green-700' 
              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
          }`}
        >
          {saveStatus === 'saved' ? (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              Saved to History
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path></svg>
              Save Result
            </>
          )}
        </button>

        <button 
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
          Download JSON
        </button>
      </div>

      {/* Header Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Score Card */}
        <div className="col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-indigo-500"></div>
          <h2 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">Synergy Score</h2>
          <div className="text-6xl font-black text-slate-800 tracking-tighter">
            {result.finalPercentage}<span className="text-2xl text-slate-400">%</span>
          </div>
          <div className={`mt-4 px-6 py-2 rounded-full text-sm font-bold shadow-md uppercase tracking-wide ${getRecColor(result.recommendation)}`}>
            Recommendation: {result.recommendation}
          </div>
          <p className="mt-4 text-xs text-center text-slate-400">
            Model: {result.suggestedModel}
          </p>
        </div>

        {/* Executive Summary & Trends */}
        <div className="col-span-1 lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
          <div className="mb-4">
             <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-3">Executive Summary</h3>
             <p className="text-slate-600 leading-relaxed text-sm">
               {result.executiveSummary}
             </p>
          </div>
          
          {(result.brandAMomentum || result.brandBMomentum) && (
            <div className="mt-auto pt-4 border-t border-slate-50 grid grid-cols-2 gap-4">
               <div className="bg-slate-50 p-3 rounded-lg">
                 <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Google Trends Momentum</span>
                 <div className="flex justify-between items-center text-sm">
                   <span className="text-slate-700 font-medium">Brand A</span>
                   {getMomentumIcon(result.brandAMomentum)}
                 </div>
               </div>
               <div className="bg-slate-50 p-3 rounded-lg">
                 <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Google Trends Momentum</span>
                 <div className="flex justify-between items-center text-sm">
                   <span className="text-slate-700 font-medium">Brand B</span>
                   {getMomentumIcon(result.brandBMomentum)}
                 </div>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Strategic Roadmap (New Section) */}
      {result.roadmap && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
           <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>
              </div>
              <h3 className="text-lg font-bold text-slate-800">Strategic Roadmap</h3>
           </div>
           
           {/* Phases */}
           <div className="relative border-l-2 border-indigo-100 pl-8 space-y-8 mb-10">
              {result.roadmap.phases.map((phase, idx) => (
                <div key={idx} className="relative">
                   <span className="absolute -left-[41px] top-1 h-5 w-5 rounded-full border-2 border-white bg-indigo-500 shadow-md"></span>
                   <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 mb-2">
                      <h4 className="font-bold text-indigo-900">{phase.phase}</h4>
                      <span className="text-xs font-mono font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded">{phase.timeframe}</span>
                   </div>
                   <p className="text-sm font-medium text-slate-700 mb-2 italic">Objective: {phase.objective}</p>
                   <ul className="list-disc list-inside space-y-1">
                      {phase.activities.map((act, i) => (
                        <li key={i} className="text-xs text-slate-600">{act}</li>
                      ))}
                   </ul>
                </div>
              ))}
           </div>

           {/* Communication Strategy Grid */}
           <div className="bg-slate-50 rounded-xl p-6">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 border-b border-slate-200 pb-2">Communication Strategy</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {result.roadmap.communicationStrategies.map((comm, idx) => (
                   <div key={idx} className="bg-white p-4 rounded-lg shadow-sm">
                      <div className="text-xs font-bold text-indigo-600 mb-1 uppercase">{comm.channel}</div>
                      <div className="font-semibold text-slate-800 text-sm mb-2">{comm.tactic}</div>
                      <p className="text-xs text-slate-500 leading-snug">{comm.rationale}</p>
                   </div>
                ))}
              </div>
           </div>
        </div>
      )}

      {/* Detailed Analysis & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radar Chart */}
        <div className="col-span-1 bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center min-h-[300px]">
           <h4 className="text-xs font-bold text-slate-500 uppercase mb-4">Fit Profile (Rating 1-5)</h4>
           <div className="w-full h-64">
             <ResponsiveContainer width="100%" height="100%">
               <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                 <PolarGrid stroke="#e2e8f0" />
                 <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                 <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                 <Tooltip />
               </RadarChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Table */}
        <div className="col-span-1 lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-medium uppercase text-xs">
                <tr>
                  <th className="px-6 py-3">Parameter</th>
                  <th className="px-6 py-3 text-center">Max Score</th>
                  <th className="px-6 py-3 text-center">Rating</th>
                  <th className="px-6 py-3 text-center">Score</th>
                  <th className="px-6 py-3">Rationale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CATEGORIES.map(category => {
                  const group = result.parameters.filter(p => p.category === category);
                  if (group.length === 0) return null;

                  return (
                    <React.Fragment key={category}>
                      <tr className="bg-slate-50/50">
                        <td colSpan={5} className="px-6 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50">
                          {category}
                        </td>
                      </tr>
                      {group.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-3 font-medium text-slate-800">{p.name}</td>
                          <td className="px-6 py-3 text-center text-slate-500">{p.weight}</td>
                          <td className="px-6 py-3 text-center">
                            <span className={`inline-block w-6 h-6 rounded-full text-center leading-6 text-xs font-bold ${
                              (p.rating || 0) >= 4 ? 'bg-green-100 text-green-700' :
                              (p.rating || 0) >= 3 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {p.rating}
                            </span>
                          </td>
                          <td className="px-6 py-3 text-center font-mono text-slate-600 font-bold">{p.weightedScore?.toFixed(0)}</td>
                          <td className="px-6 py-3 text-slate-500 text-xs italic">{p.rationale}</td>
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Concepts & Risks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-sm font-bold text-indigo-600 uppercase tracking-widest mb-4">Proposed Concepts</h3>
          <div className="space-y-4">
            {result.concepts.map((concept, idx) => (
              <div key={idx} className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                <h4 className="font-semibold text-indigo-900 text-sm mb-1">{concept.title}</h4>
                <p className="text-xs text-indigo-700 leading-relaxed">{concept.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-sm font-bold text-rose-600 uppercase tracking-widest mb-4">Key Risks & Mitigations</h3>
           <ul className="space-y-3">
             {result.risks.map((risk, idx) => (
               <li key={idx} className="flex flex-col text-sm pb-3 border-b border-slate-50 last:border-0">
                 <span className="font-semibold text-slate-700 text-xs mb-1">⚠️ {risk.risk}</span>
                 <span className="text-slate-500 text-xs pl-5">↳ Mitigation: {risk.mitigation}</span>
               </li>
             ))}
           </ul>
        </div>
      </div>

      {/* Footer / Sources */}
      <div className="text-center text-xs text-slate-400 pt-8 pb-12">
        <p className="font-semibold mb-1">Sources utilized for this analysis (including Google Trends data):</p>
        <div className="flex justify-center gap-4 flex-wrap">
          {result.sources.map((src, idx) => (
            <span key={idx} className="bg-slate-100 px-2 py-1 rounded">{src}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ResultsView;
