import React, { useState } from 'react';
import { 
  CheckCircle, ThumbsUp, MessageSquare, AlertTriangle, Droplet, Lightbulb, Trash2, 
  Clock, ShieldAlert, Sparkles, Send, User, ChevronRight, CornerDownRight, X, Trees, Shield
} from 'lucide-react';
import { Report, IssueCategory } from '../types';

interface CommunityFeedViewProps {
  reports: Report[];
  selectedReportId: string | null;
  onSelectReport: (id: string | null) => void;
  onVerify: (id: string) => void;
  onResolve: (id: string) => void;
  onAddComment: (reportId: string, commentText: string) => void;
  onAnalyzeSentiment?: (reportId: string) => Promise<any>;
  selectedCategoryFilter: string;
}

export default function CommunityFeedView({
  reports,
  selectedReportId,
  onSelectReport,
  onVerify,
  onResolve,
  onAddComment,
  onAnalyzeSentiment,
  selectedCategoryFilter
}: CommunityFeedViewProps) {
  const [commentInput, setCommentInput] = useState<string>('');
  const [xpAnimation, setXpAnimation] = useState<{ id: string; text: string; x: number; y: number } | null>(null);
  const [analyzingSentiment, setAnalyzingSentiment] = useState<boolean>(false);

  const handleAnalyzeSentimentClick = async (reportId: string) => {
    if (!onAnalyzeSentiment) return;
    setAnalyzingSentiment(true);
    try {
      await onAnalyzeSentiment(reportId);
    } finally {
      setAnalyzingSentiment(false);
    }
  };

  // Trigger floating XP indicator
  const triggerXpAnim = (id: string, text: string, e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setXpAnimation({
      id: `${id}-${Date.now()}`,
      text,
      x: rect.left + rect.width / 2,
      y: rect.top - 10
    });
    setTimeout(() => setXpAnimation(null), 1500);
  };

  // Filter reports by selected category
  const filteredReports = reports.filter(report => {
    if (selectedCategoryFilter === 'All') return true;
    return report.category === selectedCategoryFilter;
  });

  const getCategoryIcon = (cat: IssueCategory) => {
    switch (cat) {
      case 'Roads': return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case 'Water': return <Droplet className="w-4 h-4 text-indigo-400" />;
      case 'Waste': return <Trash2 className="w-4 h-4 text-rose-400" />;
      case 'Lights': return <Lightbulb className="w-4 h-4 text-yellow-300" />;
      case 'Parks': return <Trees className="w-4 h-4 text-emerald-400" />;
      case 'Safety': return <Shield className="w-4 h-4 text-sky-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'resolved':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-900 flex items-center space-x-1">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            <span>Fixed</span>
          </span>
        );
      case 'verified':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-950 text-amber-400 border border-amber-900 flex items-center space-x-1">
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
            <span>Verified</span>
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-950 text-rose-400 border border-rose-900 flex items-center space-x-1">
            <span className="w-1.5 h-1.5 bg-rose-400 rounded-full animate-ping" />
            <span>Active</span>
          </span>
        );
    }
  };

  const handleSendComment = (reportId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    onAddComment(reportId, commentInput.trim());
    setCommentInput('');
  };

  const selectedReport = reports.find(r => r.id === selectedReportId);

  return (
    <div className="space-y-4" id="community-feed-view">
      
      {/* Floating XP Animation Portal */}
      {xpAnimation && (
        <div 
          className="fixed z-[999] text-sm font-bold font-mono text-amber-400 pointer-events-none drop-shadow-[0_2px_8px_rgba(245,158,11,0.5)] animate-float-up"
          style={{ left: `${xpAnimation.x}px`, top: `${xpAnimation.y}px` }}
        >
          {xpAnimation.text}
        </div>
      )}

      {/* Grid of Feed and Detailed Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* LEFT/MAIN list of reported incidents */}
        <div className="xl:col-span-7 space-y-3">
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-sm font-semibold font-mono uppercase tracking-wider text-slate-400">
              Live Community Feed ({filteredReports.length})
            </h3>
            <span className="text-xs text-slate-550">
              Ordered by urgency and date
            </span>
          </div>

          {filteredReports.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-550">
              <Clock className="w-8 h-8 mx-auto text-slate-650 mb-2 animate-spin-slow" />
              <p className="text-sm font-sans">No reports active in this category.</p>
              <p className="text-xs text-slate-650 mt-1">Be the first to report an infrastructure issue!</p>
            </div>
          ) : (
            filteredReports.map((report) => {
              const isSelected = selectedReportId === report.id;
              return (
                <div
                  key={report.id}
                  onClick={() => onSelectReport(isSelected ? null : report.id)}
                  className={`bg-slate-900 border rounded-2xl p-4 transition-all duration-300 cursor-pointer shadow-md text-left flex flex-col justify-between hover:border-slate-700 hover:shadow-lg ${
                    isSelected ? 'ring-2 ring-indigo-500 border-indigo-500 bg-slate-900' : 'border-slate-800'
                  }`}
                  id={`feed-card-${report.id}`}
                >
                  {/* Top Section */}
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center">
                        {getCategoryIcon(report.category)}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-200 tracking-tight leading-snug">
                          {report.title}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {report.locationName}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                      {getStatusBadge(report.status)}
                      <span className={`text-[9px] font-mono uppercase font-bold px-1.5 py-0.5 rounded ${
                        report.severity === 'High' ? 'bg-rose-950/40 text-rose-400 border border-rose-900/40' : report.severity === 'Medium' ? 'bg-amber-950/40 text-amber-400 border border-amber-900/40' : 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/40'
                      }`}>
                        {report.severity}
                      </span>
                    </div>
                  </div>

                  {/* Body description excerpt */}
                  <p className="text-xs text-slate-400 leading-relaxed mt-3 pl-0.5">
                    {report.description}
                  </p>

                  {/* Inline media element inside card description area */}
                  {report.mediaType && (
                    <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                      {report.mediaType === 'image' && (
                        <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 max-h-48 flex items-center justify-center">
                          <img 
                            src={report.mediaUrl || 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600&h=400&fit=crop'} 
                            alt={report.title}
                            className="w-full h-full object-cover max-h-48 hover:scale-102 transition-transform duration-300"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}
                      {report.mediaType === 'video' && (
                        <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 max-h-48 flex items-center justify-center">
                          <video 
                            src={report.mediaUrl || 'https://assets.mixkit.co/videos/preview/mixkit-water-spraying-from-broken-pipe-40292-large.mp4'} 
                            controls
                            className="w-full h-full object-cover max-h-48"
                          />
                        </div>
                      )}
                      {report.mediaType === 'audio' && (
                        <div className="rounded-xl p-2.5 bg-slate-950 border border-slate-850 flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-indigo-950 border border-indigo-800/40 flex items-center justify-center text-indigo-400 shrink-0">
                            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="text-[9px] font-mono text-slate-400 block mb-0.5">Citizen Audio Voice Note</span>
                            <audio 
                              src={report.mediaUrl} 
                              controls 
                              className="w-full h-6" 
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tap & View Report + Validation Badging Section */}
                  <div className="mt-4 pt-3 border-t border-dashed border-slate-850 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectReport(isSelected ? null : report.id);
                      }}
                      className={`text-[9px] font-bold font-mono tracking-wider uppercase px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 cursor-pointer ${
                        isSelected 
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/20' 
                          : 'bg-slate-950 border-slate-850 hover:border-indigo-900/60 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-950/20'
                      }`}
                    >
                      <span>{isSelected ? 'Viewing Report' : 'Tap & View Report'}</span>
                      <ChevronRight className={`w-3 h-3 transition-transform duration-200 ${isSelected ? 'rotate-90' : ''}`} />
                    </button>
                    
                    {report.mediaType && (
                      <div className="flex items-center space-x-1 text-[8px] font-mono text-indigo-400/80">
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>Urban Detective validated {report.mediaType} telemetry</span>
                      </div>
                    )}
                  </div>

                  {/* Actions footer */}
                  <div className="flex items-center justify-between border-t border-slate-850 pt-3 mt-4">
                    {/* Reporter name/avatar */}
                    <div className="flex items-center space-x-2">
                      <img
                        src={report.reporterAvatar}
                        alt={report.reporter}
                        className="w-5 h-5 rounded-full object-cover border border-slate-700"
                      />
                      <span className="text-[10px] text-slate-400 font-medium">{report.reporter}</span>
                    </div>

                    {/* Verification and count */}
                    <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                      {/* Verify Button */}
                      <button
                        onClick={(e) => {
                          onVerify(report.id);
                          triggerXpAnim(report.id, "+15 XP Verified!", e);
                        }}
                        disabled={report.status === 'resolved'}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${
                          report.status === 'resolved'
                            ? 'bg-slate-850 text-slate-500 cursor-not-allowed border border-slate-800'
                            : 'bg-indigo-950 hover:bg-indigo-900 text-indigo-300 hover:text-indigo-200 border border-indigo-900'
                        }`}
                        title="Upvote & verify this problem"
                        id={`verify-btn-${report.id}`}
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span>Upvote / Verify</span>
                        <span className="bg-indigo-900 px-1.5 py-0.5 rounded-md text-[10px] font-mono text-white">
                          {report.upvotes}
                        </span>
                      </button>

                      {/* Mark Fixed Button (Only shown/enabled for active or verified, not resolved) */}
                      {report.status !== 'resolved' && (
                        <button
                          onClick={(e) => {
                            onResolve(report.id);
                            triggerXpAnim(report.id, "+50 XP Resolved!", e);
                          }}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-950 hover:bg-emerald-900 text-emerald-300 hover:text-emerald-200 border border-emerald-900 flex items-center space-x-1 transition-all cursor-pointer"
                          title="Verify issue is fixed"
                          id={`resolve-btn-${report.id}`}
                        >
                          <CheckCircle className="w-3 h-3 text-emerald-400" />
                          <span>Mark Fixed</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* RIGHT: Detailed Inspector panel of the selected report */}
        <div className="xl:col-span-5">
          {selectedReport ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-2xl relative animate-fade-in" id="report-detail-panel">
              {/* Top Panel Actions */}
              <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                    Incident Diagnostic Log
                  </span>
                </div>
                <button
                  onClick={() => onSelectReport(null)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Title Section */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="text-base font-bold text-slate-100 tracking-tight leading-tight">
                    {selectedReport.title}
                  </h3>
                  {getStatusBadge(selectedReport.status)}
                </div>
                <p className="text-xs text-slate-500 font-mono">
                  {selectedReport.locationName} • GPS: {selectedReport.latitude.toFixed(4)}, {selectedReport.longitude.toFixed(4)}
                </p>
              </div>

              {/* Media viewer / Attachment placeholder */}
              {selectedReport.mediaType && (
                <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video flex items-center justify-center">
                  {selectedReport.mediaType === 'image' && (
                    <img 
                      src={selectedReport.mediaUrl || 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600&h=400&fit=crop'} 
                      alt="Citizen report visual upload"
                      className="w-full h-full object-cover"
                    />
                  )}
                  {selectedReport.mediaType === 'video' && (
                    <video 
                      src={selectedReport.mediaUrl || 'https://assets.mixkit.co/videos/preview/mixkit-water-spraying-from-broken-pipe-40292-large.mp4'} 
                      controls 
                      className="w-full h-full object-cover"
                    />
                  )}
                  {selectedReport.mediaType === 'audio' && (
                    <div className="w-full p-4 flex flex-col items-center justify-center space-y-2 bg-slate-955">
                      <div className="w-12 h-12 rounded-full bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400 animate-pulse">
                        <Lightbulb className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">Citizen Audio Voice Note attached</span>
                      <audio src={selectedReport.mediaUrl} controls className="w-full max-w-xs h-8 scale-90" />
                    </div>
                  )}
                </div>
              )}

              {/* Urban Detective Agent Classification output box */}
              {selectedReport.aiContext && (
                <div className="bg-slate-950 border border-indigo-950 rounded-xl p-3.5 space-y-2 text-left" id="report-ai-telemetry">
                  <div className="flex items-center space-x-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-wider">
                      Urban Detective Verdict
                    </span>
                  </div>
                  <pre className="text-[10px] font-mono text-slate-400 leading-relaxed whitespace-pre-wrap font-sans">
                    {selectedReport.aiContext}
                  </pre>
                  <div className="pt-2 border-t border-slate-800 text-[10px] font-mono text-slate-500 flex justify-between">
                    <span>Severity: {selectedReport.severity}</span>
                    <span className="text-indigo-400">Action: {selectedReport.actionNeeded || 'Dispatch crew'}</span>
                  </div>
                </div>
              )}

              {/* Incident Details Section */}
              <div className="space-y-1.5 text-left">
                <h5 className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider">
                  Citizen Description
                </h5>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-955/40 p-3 rounded-xl border border-slate-800/40">
                  {selectedReport.description}
                </p>
              </div>

              {/* Live verified users */}
              <div className="flex justify-between items-center bg-slate-950 border border-slate-900 rounded-xl px-3 py-2 text-xs text-slate-450">
                <div className="flex items-center space-x-1">
                  <ThumbsUp className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Verified by {selectedReport.verifiedBy.length} citizens</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">
                  Created {new Date(selectedReport.createdAt).toLocaleDateString()}
                </span>
              </div>

              {/* Gemini Sentiment Analysis Utility */}
              <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 space-y-3" id="sentiment-analysis-panel">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                      Gemini Discussion Sentiment
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAnalyzeSentimentClick(selectedReport.id)}
                    disabled={analyzingSentiment || selectedReport.comments.length === 0}
                    className="flex items-center space-x-1 px-2 py-1 rounded-lg text-[9px] font-semibold font-mono bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-900 text-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    <Sparkles className={`w-3 h-3 ${analyzingSentiment ? 'animate-spin' : ''}`} />
                    <span>{analyzingSentiment ? 'Analyzing...' : 'Re-analyze'}</span>
                  </button>
                </div>

                {selectedReport.sentimentAnalysis ? (
                  <div className="space-y-3">
                    {/* Sentiment details */}
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-slate-200">Overall Vibe:</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase font-mono ${
                          selectedReport.sentimentAnalysis.score >= 75 
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/60'
                            : selectedReport.sentimentAnalysis.score >= 45
                            ? 'bg-indigo-950 text-indigo-400 border border-indigo-900/60'
                            : 'bg-rose-950 text-rose-400 border border-rose-900/60'
                        }`}>
                          {selectedReport.sentimentAnalysis.sentiment}
                        </span>
                      </div>
                      
                      {/* Sentiment score indicator */}
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-mono text-slate-500">Score:</span>
                        <span className="text-xs font-bold font-mono text-slate-300">
                          {selectedReport.sentimentAnalysis.score}/100
                        </span>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          selectedReport.sentimentAnalysis.score >= 75 
                            ? 'bg-emerald-500'
                            : selectedReport.sentimentAnalysis.score >= 45
                            ? 'bg-indigo-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${selectedReport.sentimentAnalysis.score}%` }}
                      />
                    </div>

                    {/* AI explanation summary */}
                    <p className="text-xs text-slate-400 italic leading-relaxed font-sans pl-1.5 border-l border-indigo-500/50">
                      "{selectedReport.sentimentAnalysis.summary}"
                    </p>

                    {/* Key themes tag list */}
                    {selectedReport.sentimentAnalysis.keyThemes && selectedReport.sentimentAnalysis.keyThemes.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {selectedReport.sentimentAnalysis.keyThemes.map((theme, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-slate-900 text-[9px] font-mono font-medium text-slate-400 rounded-md border border-slate-800">
                            #{theme}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-2 space-y-2">
                    <p className="text-xs text-slate-500 italic">No tone data loaded for this discussion.</p>
                    {selectedReport.comments.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => handleAnalyzeSentimentClick(selectedReport.id)}
                        disabled={analyzingSentiment}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold font-mono transition-all cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                        <span>Run Gemini Sentiment Scan</span>
                      </button>
                    ) : (
                      <p className="text-[10px] text-slate-650">Discussion comments are required to run tone analysis.</p>
                    )}
                  </div>
                )}
              </div>

              {/* Incident Comments Section */}
              <div className="space-y-3 pt-2">
                <h5 className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Citizen Discussion ({selectedReport.comments.length})</span>
                </h5>

                {/* List comments */}
                <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1 scrollbar-thin">
                  {selectedReport.comments.length === 0 ? (
                    <p className="text-[11px] text-slate-600 italic">No community comments posted yet.</p>
                  ) : (
                    selectedReport.comments.map((comment) => (
                      <div key={comment.id} className="flex space-x-2.5 items-start">
                        <img
                          src={comment.authorAvatar}
                          alt={comment.author}
                          className="w-6 h-6 rounded-full object-cover border border-slate-700 mt-0.5"
                        />
                        <div className="bg-slate-955/60 border border-slate-800/80 rounded-xl p-2.5 flex-1 text-left">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] font-bold text-slate-300">{comment.author}</span>
                            <span className="text-[8px] font-mono text-slate-500">
                              {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-450 leading-relaxed font-sans">{comment.content}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* New Comment Input */}
                <form onSubmit={(e) => handleSendComment(selectedReport.id, e)} className="flex items-center space-x-2 pt-1" id="add-comment-form">
                  <input
                    type="text"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="Contribute local insight or update status..."
                    className="flex-1 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-600 outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!commentInput.trim()}
                    className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl disabled:bg-slate-800 disabled:text-slate-600 transition-all cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>

            </div>
          ) : (
            <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl p-12 text-center text-slate-600 h-full flex flex-col items-center justify-center">
              <ShieldAlert className="w-8 h-8 text-slate-700 mb-2 animate-pulse" />
              <p className="text-sm font-sans font-semibold text-slate-500">No Log Selected</p>
              <p className="text-xs text-slate-650 mt-1 animate-pulse">
                Select an issue from the active feed or map nodes to inspect diagnostic telemetry and verify status.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
