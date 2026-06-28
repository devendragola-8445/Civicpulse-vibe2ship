import React, { useState, useMemo } from 'react';
import { Award, Zap, CheckCircle2, TrendingUp, AlertTriangle, ShieldCheck, HelpCircle, FileSpreadsheet, FileText, Download, Calendar } from 'lucide-react';
import { Report, IssueCategory } from '../types';

interface MetricsDashboardProps {
  reports: Report[];
  simulatedSpeed: number;
  onSpeedChange: (speed: number) => void;
  selectedCategoryFilter: string;
  onSelectCategoryFilter: (category: string) => void;
  xpPoints: number;
  onRefreshReports?: () => void;
}

export default function MetricsDashboard({
  reports,
  simulatedSpeed,
  onSpeedChange,
  selectedCategoryFilter,
  onSelectCategoryFilter,
  xpPoints,
  onRefreshReports
 }: MetricsDashboardProps) {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // Date Range filter states
  const [dateFilter, setDateFilter] = useState<'all' | '7days' | '30days'>('all');

  // Filter reports based on chosen date range
  const filteredByDateReports = useMemo(() => {
    if (dateFilter === 'all') return reports;
    const now = new Date();
    const cutoffDate = new Date();
    if (dateFilter === '7days') {
      cutoffDate.setDate(cutoffDate.getDate() - 7);
    } else if (dateFilter === '30days') {
      cutoffDate.setDate(cutoffDate.getDate() - 30);
    }
    return reports.filter(r => {
      if (!r.createdAt) return true;
      const reportDate = new Date(r.createdAt);
      return reportDate >= cutoffDate;
    });
  }, [reports, dateFilter]);

  // Bulk actions Admin Tool states
  const [isAdminHubOpen, setIsAdminHubOpen] = useState(false);
  const [selectedReportIds, setSelectedReportIds] = useState<string[]>([]);
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);
  const [bulkUpdateMessage, setBulkUpdateMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleBulkUpdate = async (field: 'status' | 'severity', value: string) => {
    if (selectedReportIds.length === 0) return;
    setIsBulkUpdating(true);
    setBulkUpdateMessage(null);
    try {
      const response = await fetch('/api/reports/bulk-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ids: selectedReportIds,
          [field]: value
        })
      });
      if (response.ok) {
        const result = await response.json();
        setBulkUpdateMessage({
          text: `Success! Bulk updated ${result.updatedCount} incidents.`,
          type: 'success'
        });
        setSelectedReportIds([]);
        if (onRefreshReports) {
          onRefreshReports();
        }
      } else {
        throw new Error('Bulk action operation failed');
      }
    } catch (err: any) {
      console.error(err);
      setBulkUpdateMessage({
        text: err.message || 'Operation failed. Try again.',
        type: 'error'
      });
    } finally {
      setIsBulkUpdating(false);
    }
  };

  // Dynamic calculations based on the live reports array
  const totalReports = filteredByDateReports.length;
  const issuesFixed = filteredByDateReports.filter(r => r.status === 'resolved').length;
  
  // XP Pool calculation: starter base XP (1000) + custom upvotes * 15 + fixes * 50 + user action state
  const totalXpPool = 1050 + xpPoints + filteredByDateReports.reduce((acc, r) => {
    const upvotesXp = r.upvotes * 15;
    const resolvedXp = r.status === 'resolved' ? 50 : 0;
    return acc + upvotesXp + resolvedXp;
  }, 0);

  // Resolution Time is dynamically tied to both number of resolved issues and the simulated response speed slider
  const avgResolutionTime = Math.max(2, parseFloat((simulatedSpeed * 1.5 + (totalReports - issuesFixed) * 0.4).toFixed(1)));

  // Category breakdown calculation
  const categoryCounts = filteredByDateReports.reduce((acc, report) => {
    acc[report.category] = (acc[report.category] || 0) + 1;
    return acc;
  }, {} as Record<IssueCategory, number>);

  const categories: { name: IssueCategory; color: string; hoverColor: string; shadow: string }[] = [
    { name: 'Roads', color: 'bg-amber-500', hoverColor: '#f59e0b', shadow: 'rgba(245,158,11,0.4)' },
    { name: 'Water', color: 'bg-indigo-500', hoverColor: '#6366f1', shadow: 'rgba(99,102,241,0.4)' },
    { name: 'Waste', color: 'bg-rose-500', hoverColor: '#f43f5e', shadow: 'rgba(244,63,94,0.4)' },
    { name: 'Lights', color: 'bg-yellow-400', hoverColor: '#facc15', shadow: 'rgba(250,204,21,0.4)' },
    { name: 'Parks', color: 'bg-emerald-500', hoverColor: '#10b981', shadow: 'rgba(16,185,129,0.4)' },
    { name: 'Safety', color: 'bg-sky-500', hoverColor: '#0ea5e9', shadow: 'rgba(14,165,233,0.4)' }
  ];

  const maxCount = Math.max(...categories.map(c => categoryCounts[c.name] || 0), 1);

  // Client-side CSV generator
  const exportToCSV = () => {
    const headers = ['Incident ID', 'Title', 'Description', 'Category', 'Severity', 'Location / Area', 'Latitude', 'Longitude', 'Status', 'Upvotes', 'Date Created'];
    const rows = filteredByDateReports.map(r => [
      r.id,
      r.title.replace(/"/g, '""'),
      r.description.replace(/"/g, '""'),
      r.category,
      r.severity,
      r.locationName.replace(/"/g, '""'),
      r.latitude,
      r.longitude,
      r.status,
      r.upvotes,
      new Date(r.createdAt).toLocaleString()
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${val}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `civic_pulse_reports_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Client-side Print / PDF Layout compiler
  const exportToPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const tableRows = filteredByDateReports.map(r => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px 8px; font-size: 11px; font-family: monospace; color: #64748b;">${r.id.substring(0, 8)}</td>
        <td style="padding: 10px 8px; font-size: 11px; font-weight: bold; color: #0f172a;">${r.title}</td>
        <td style="padding: 10px 8px; font-size: 11px; color: #334155;">${r.category}</td>
        <td style="padding: 10px 8px; font-size: 11px;">
          <span style="padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 10px; 
            background-color: ${r.severity === 'High' ? '#fecdd3' : r.severity === 'Medium' ? '#fef3c7' : '#f1f5f9'};
            color: ${r.severity === 'High' ? '#9f1239' : r.severity === 'Medium' ? '#92400e' : '#475569'};">
            ${r.severity}
          </span>
        </td>
        <td style="padding: 10px 8px; font-size: 11px; color: #475569;">${r.locationName}</td>
        <td style="padding: 10px 8px; font-size: 11px;">
          <span style="font-weight: bold; text-transform: uppercase; font-size: 10px; color: ${r.status === 'resolved' ? '#16a34a' : '#ea580c'}">
            ${r.status}
          </span>
        </td>
        <td style="padding: 10px 8px; font-size: 11px; text-align: right; color: #0f172a; font-family: monospace;">${r.upvotes}</td>
      </tr>
    `).join('');

    const html = `
      <html>
        <head>
          <title>Civic Pulse - Municipal Dispatch Export</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b; padding: 40px; margin: 0; background-color: #ffffff; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #4f46e5; padding-bottom: 20px; margin-bottom: 24px; }
            .title { font-size: 24px; font-weight: 800; color: #1e3a8a; letter-spacing: -0.5px; }
            .subtitle { font-size: 12px; color: #64748b; margin-top: 4px; font-weight: 500; }
            .meta { font-size: 11px; color: #64748b; font-family: monospace; text-align: right; line-height: 1.5; }
            .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 30px; }
            .summary-card { border: 1px solid #e2e8f0; padding: 14px; border-radius: 12px; background-color: #f8fafc; }
            .summary-label { font-size: 9px; text-transform: uppercase; color: #64748b; font-weight: bold; letter-spacing: 0.75px; }
            .summary-val { font-size: 20px; font-weight: 800; margin-top: 6px; color: #0f172a; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #1e293b; color: #f8fafc; padding: 12px 8px; font-size: 10px; text-align: left; text-transform: uppercase; letter-spacing: 0.5px; font-weight: bold; }
            .footer { margin-top: 40px; border-top: 1px dashed #cbd5e1; padding-top: 20px; font-size: 10px; color: #64748b; text-align: center; font-family: monospace; }
            .btn-action { padding: 8px 16px; font-size: 12px; font-weight: bold; border-radius: 8px; border: none; cursor: pointer; transition: all 0.15s ease; }
            .btn-print { background-color: #4f46e5; color: white; }
            .btn-print:hover { background-color: #4338ca; }
            .btn-close { background-color: #f1f5f9; color: #475569; }
            .btn-close:hover { background-color: #e2e8f0; }
            @media print {
              .no-print { display: none !important; }
              body { padding: 0px; }
            }
          </style>
        </head>
        <body>
          <div class="no-print" style="margin-bottom: 24px; display: flex; justify-content: flex-end; gap: 12px;">
            <button onclick="window.close()" class="btn-action btn-close">Close Tab</button>
            <button onclick="window.print()" class="btn-action btn-print">Save as PDF / Print 📄</button>
          </div>
          <div class="header">
            <div>
              <div class="title">CIVIC PULSE DISPATCH REPORT</div>
              <div class="subtitle">Community Infrastructure & Damage Analysis Dashboard Records</div>
            </div>
            <div class="meta">
              <div>EXPORT TIMESTAMP: ${new Date().toLocaleString()}</div>
              <div>TOTAL ACTIVE RECORDS: ${filteredByDateReports.length}</div>
              <div>VERIFICATION INDEX: PUBLIC DEMOCRACY</div>
            </div>
          </div>

          <div class="summary-grid">
            <div class="summary-card">
              <div class="summary-label">Total Submissions</div>
              <div class="summary-val">${filteredByDateReports.length}</div>
            </div>
            <div class="summary-card">
              <div class="summary-label">Resolved Issues</div>
              <div class="summary-val">${filteredByDateReports.filter(r => r.status === 'resolved').length}</div>
            </div>
            <div class="summary-card">
              <div class="summary-label">High Priority</div>
              <div class="summary-val">${filteredByDateReports.filter(r => r.severity === 'High').length}</div>
            </div>
            <div class="summary-card">
              <div class="summary-label">Avg Dispatch Rate</div>
              <div class="summary-val">${avgResolutionTime} Hrs</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 12%">Incident ID</th>
                <th style="width: 25%">Title</th>
                <th style="width: 12%">Category</th>
                <th style="width: 12%">Severity</th>
                <th style="width: 25%">Location Name / Area</th>
                <th style="width: 8%">Status</th>
                <th style="width: 6%; text-align: right;">Upvotes</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>

          <div class="footer">
            Civic Pulse Municipal Records • Authenticated via Local Government Console & Citizen Hero Protocols.
          </div>

          <script>
            // Auto-trigger the default browser printer UI
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 400);
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6" id="metrics-dashboard">
      
      {/* Export & Admin Header Controls */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-slate-900/60 border border-slate-800 rounded-2xl p-4 shadow-sm animate-fade-in">
        <div>
          <h2 className="text-base font-sans font-bold text-white tracking-tight">Municipal Analytics Console</h2>
          <p className="text-xs text-slate-400 mt-0.5 font-sans">Manage, verify, and export dispatch files representing live citizen reports.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
          {/* Date Range Selector */}
          <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-xl border border-slate-850/80 w-full sm:w-auto justify-between sm:justify-start">
            <span className="text-[10px] font-mono text-slate-500 uppercase px-2 font-semibold flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>Timeframe:</span>
            </span>
            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={() => setDateFilter('all')}
                className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg transition-all cursor-pointer ${
                  dateFilter === 'all'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                All Time
              </button>
              <button
                type="button"
                onClick={() => setDateFilter('7days')}
                className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg transition-all cursor-pointer ${
                  dateFilter === '7days'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setDateFilter('30days')}
                className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg transition-all cursor-pointer ${
                  dateFilter === '30days'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                30 Days
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={exportToCSV}
              title="Download CSV database spreadsheet"
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-slate-750 text-slate-300 hover:text-white rounded-xl text-xs font-semibold cursor-pointer transition-all"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={exportToPDF}
              title="Compile high-fidelity printable PDF document"
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all shadow-md shadow-indigo-600/15 hover:shadow-indigo-500/25"
            >
              <FileText className="w-4 h-4 text-indigo-200" />
              <span>Export PDF / Print</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* 1. Impact Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center space-x-4 relative overflow-hidden group shadow-md hover:border-slate-700 transition-all duration-300">
          <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-5 group-hover:scale-125 transition-transform duration-300">
            <TrendingUp className="w-24 h-24 text-indigo-400" />
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
            <TrendingUp className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Total Reports</p>
            <h3 className="text-2xl font-sans font-bold text-slate-100 tracking-tight mt-0.5">{totalReports}</h3>
            <p className="text-[9px] text-emerald-400 font-mono mt-0.5">● Live Feed active</p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center space-x-4 relative overflow-hidden group shadow-md hover:border-slate-700 transition-all duration-300">
          <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-5 group-hover:scale-125 transition-transform duration-300">
            <CheckCircle2 className="w-24 h-24 text-emerald-400" />
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Issues Fixed</p>
            <h3 className="text-2xl font-sans font-bold text-slate-100 tracking-tight mt-0.5">{issuesFixed}</h3>
            <p className="text-[9px] text-emerald-400 font-mono mt-0.5">+{issuesFixed * 50} Community XP</p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center space-x-4 relative overflow-hidden group shadow-md hover:border-slate-700 transition-all duration-300">
          <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-5 group-hover:scale-125 transition-transform duration-300">
            <Award className="w-24 h-24 text-amber-400" />
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-amber-400">
            <Award className="w-5 h-5 text-amber-400 animate-bounce-slow" />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Community XP Pool</p>
            <h3 className="text-2xl font-sans font-bold text-slate-100 tracking-tight mt-0.5">
              {totalXpPool.toLocaleString()}
            </h3>
            <p className="text-[9px] text-amber-400 font-mono mt-0.5">Level 4 Citizen Guild</p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center space-x-4 relative overflow-hidden group shadow-md hover:border-slate-700 transition-all duration-300">
          <div className="absolute right-0 bottom-0 translate-x-2 translate-y-2 opacity-5 group-hover:scale-125 transition-transform duration-300">
            <Zap className="w-24 h-24 text-violet-400" />
          </div>
          <div className="p-3 bg-violet-500/10 rounded-xl border border-violet-500/20 text-violet-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Avg Resolution</p>
            <h3 className="text-2xl font-sans font-bold text-slate-100 tracking-tight mt-0.5">
              {avgResolutionTime} <span className="text-xs text-slate-500 font-medium">Hrs</span>
            </h3>
            <p className="text-[9px] text-slate-450 font-mono mt-0.5">Tied to City Dispatch</p>
          </div>
        </div>
      </div>

      {/* 2. Interactive Sliders & Category Filters Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Slider Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:col-span-6 flex flex-col justify-between shadow-md">
          <div>
            <div className="flex justify-between items-center mb-1">
              <h4 className="text-sm font-sans font-semibold text-slate-200">City Utility Response Factor</h4>
              <span className="text-xs font-mono text-indigo-400 font-bold bg-indigo-950 px-2 py-0.5 rounded border border-indigo-900">
                x{simulatedSpeed}x
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Drag to simulate the dispatch efficiency and resource availability of municipal workers.
            </p>
          </div>

          <div className="space-y-2">
            <input
              type="range"
              min="1"
              max="24"
              value={simulatedSpeed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500">
              <span>Rapid (Emergency Teams)</span>
              <span>24h Routine</span>
            </div>
          </div>
        </div>

        {/* Category breakdown interactive graph */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:col-span-6 shadow-md flex flex-col justify-between">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-sm font-sans font-semibold text-slate-200">Category Breakdown</h4>
            <div className="text-[10px] font-mono text-slate-500">
              Total items: {totalReports}
            </div>
          </div>

          {/* Premium Custom SVG Chart */}
          <div className="relative w-full h-28 flex items-end justify-around pt-4 pb-2 border-b border-slate-800">
            {categories.map((cat, idx) => {
              const count = categoryCounts[cat.name] || 0;
              const percent = totalReports > 0 ? (count / totalReports) * 100 : 0;
              // Prevent height being 0 completely so we have a sliver
              const heightPercent = totalReports > 0 ? Math.max((count / maxCount) * 80, 8) : 8;

              return (
                <div 
                  key={cat.name} 
                  className="flex flex-col items-center flex-1 group/bar relative"
                  onMouseEnter={() => setHoveredCategory(cat.name)}
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  {/* Hover Floating Value Indicator */}
                  <div className={`absolute -top-7 px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono font-bold text-slate-250 transition-all duration-200 pointer-events-none ${
                    hoveredCategory === cat.name ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-1'
                  }`}>
                    {count} items ({percent.toFixed(0)}%)
                  </div>

                  {/* Vertical bar */}
                  <div className="w-8 sm:w-10 relative flex items-end">
                    <div 
                      className={`w-full rounded-t-md transition-all duration-500 ease-out ${cat.color} hover:brightness-110`}
                      style={{ 
                        height: `${heightPercent}px`,
                        boxShadow: hoveredCategory === cat.name ? `0 0 16px ${cat.shadow}` : 'none'
                      }}
                    />
                  </div>

                  {/* Icon label helper */}
                  <span className="text-[10px] font-mono text-slate-450 mt-2 transition-colors duration-200 group-hover/bar:text-slate-100">
                    {cat.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Municipal Dispatch Bulk Control Admin Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
        <button
          type="button"
          onClick={() => setIsAdminHubOpen(!isAdminHubOpen)}
          className="w-full px-5 py-4 flex justify-between items-center bg-slate-950 hover:bg-slate-900/60 transition-colors text-left border-b border-slate-800 cursor-pointer"
        >
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-sans font-bold text-white tracking-tight flex items-center gap-2">
                <span>Municipal Dispatch Bulk Control</span>
                <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-900">
                  Admin Tool
                </span>
              </h4>
              <p className="text-[11px] text-slate-500 font-sans mt-0.5">Select multiple incidents to update their status or priority in one batch operation.</p>
            </div>
          </div>
          <div className="text-slate-400">
            {isAdminHubOpen ? (
              <span className="text-xs font-mono font-bold text-indigo-400">Collapse [-]</span>
            ) : (
              <span className="text-xs font-mono font-bold text-slate-500">Expand [+]</span>
            )}
          </div>
        </button>

        {isAdminHubOpen && (
          <div className="p-5 space-y-4 animate-fade-in bg-slate-900/40">
            {/* Toolbar Actions bar */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 p-4 rounded-xl bg-slate-950 border border-slate-850">
              <div className="flex items-center space-x-3">
                <span className="text-xs font-mono font-bold text-slate-450 uppercase tracking-wider">
                  Selected ({selectedReportIds.length})
                </span>
                {selectedReportIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedReportIds([])}
                    className="text-[10px] font-mono text-slate-500 hover:text-slate-350 transition-colors underline cursor-pointer"
                  >
                    Deselect All
                  </button>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center space-x-1.5 border-r border-slate-800 pr-3 mr-1">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Set Status:</span>
                  <button
                    type="button"
                    disabled={selectedReportIds.length === 0 || isBulkUpdating}
                    onClick={() => handleBulkUpdate('status', 'active')}
                    className="px-2.5 py-1 text-[11px] font-mono font-bold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700 rounded-lg cursor-pointer transition-all disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Active
                  </button>
                  <button
                    type="button"
                    disabled={selectedReportIds.length === 0 || isBulkUpdating}
                    onClick={() => handleBulkUpdate('status', 'verified')}
                    className="px-2.5 py-1 text-[11px] font-mono font-bold bg-indigo-950 hover:bg-indigo-900/60 text-indigo-300 border border-indigo-900 rounded-lg cursor-pointer transition-all disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Verified
                  </button>
                  <button
                    type="button"
                    disabled={selectedReportIds.length === 0 || isBulkUpdating}
                    onClick={() => handleBulkUpdate('status', 'resolved')}
                    className="px-2.5 py-1 text-[11px] font-mono font-bold bg-emerald-950 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-900 rounded-lg cursor-pointer transition-all disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Fixed
                  </button>
                </div>

                <div className="flex items-center space-x-1.5">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Set Priority:</span>
                  <button
                    type="button"
                    disabled={selectedReportIds.length === 0 || isBulkUpdating}
                    onClick={() => handleBulkUpdate('severity', 'Low')}
                    className="px-2.5 py-1 text-[11px] font-mono font-bold bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800 hover:border-slate-700 rounded-lg cursor-pointer transition-all disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Low
                  </button>
                  <button
                    type="button"
                    disabled={selectedReportIds.length === 0 || isBulkUpdating}
                    onClick={() => handleBulkUpdate('severity', 'Medium')}
                    className="px-2.5 py-1 text-[11px] font-mono font-bold bg-amber-950 hover:bg-amber-900/60 text-amber-300 border border-amber-900 rounded-lg cursor-pointer transition-all disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Medium
                  </button>
                  <button
                    type="button"
                    disabled={selectedReportIds.length === 0 || isBulkUpdating}
                    onClick={() => handleBulkUpdate('severity', 'High')}
                    className="px-2.5 py-1 text-[11px] font-mono font-bold bg-rose-950 hover:bg-rose-900/60 text-rose-300 border border-rose-900 rounded-lg cursor-pointer transition-all disabled:opacity-40 disabled:pointer-events-none"
                  >
                    High
                  </button>
                </div>
              </div>
            </div>

            {/* List Table of reports */}
            <div className="max-h-60 overflow-y-auto border border-slate-850 rounded-xl bg-slate-950">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-850 bg-slate-900/40 text-[10px] font-mono text-slate-500 uppercase">
                    <th className="py-2.5 px-3 w-10">
                      <input
                        type="checkbox"
                        checked={filteredByDateReports.length > 0 && selectedReportIds.length === filteredByDateReports.length}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedReportIds(filteredByDateReports.map(r => r.id));
                          } else {
                            setSelectedReportIds([]);
                          }
                        }}
                        className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-900 cursor-pointer"
                      />
                    </th>
                    <th className="py-2.5 px-2 w-28">Incident ID</th>
                    <th className="py-2.5 px-2">Incident Title & Location</th>
                    <th className="py-2.5 px-2 w-24 text-center">Category</th>
                    <th className="py-2.5 px-2 w-24 text-center">Status</th>
                    <th className="py-2.5 px-2 w-24 text-center">Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900">
                  {filteredByDateReports.map((r) => {
                    const isSelected = selectedReportIds.includes(r.id);
                    return (
                      <tr 
                        key={r.id} 
                        className={`hover:bg-slate-900/30 transition-colors text-xs ${isSelected ? 'bg-indigo-950/10' : ''}`}
                      >
                        <td className="py-2.5 px-3">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              if (isSelected) {
                                setSelectedReportIds(selectedReportIds.filter(id => id !== r.id));
                              } else {
                                setSelectedReportIds([...selectedReportIds, r.id]);
                              }
                            }}
                            className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-900 cursor-pointer"
                          />
                        </td>
                        <td className="py-2.5 px-2 font-mono text-[10px] text-slate-500">
                          {r.id.substring(0, 10)}
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="font-semibold text-slate-200">{r.title}</div>
                          <div className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{r.locationName}</div>
                        </td>
                        <td className="py-2.5 px-2 text-center text-[10px] font-mono text-slate-400">
                          {r.category}
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                            r.status === 'resolved' 
                              ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-900/40' 
                              : r.status === 'verified'
                                ? 'bg-indigo-950/80 text-indigo-400 border border-indigo-900/40'
                                : 'bg-slate-900 text-slate-400 border border-slate-800'
                          }`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                            r.severity === 'High' 
                              ? 'bg-rose-950/80 text-rose-400 border border-rose-900/40' 
                              : r.severity === 'Medium'
                                ? 'bg-amber-950/80 text-amber-400 border border-amber-900/40'
                                : 'bg-slate-900 text-slate-400 border border-slate-800'
                          }`}>
                            {r.severity}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {bulkUpdateMessage && (
              <div className={`p-2.5 rounded-xl text-xs font-mono flex items-center justify-between border ${
                bulkUpdateMessage.type === 'success'
                  ? 'bg-emerald-950/40 border-emerald-900/40 text-emerald-400'
                  : 'bg-rose-950/40 border-rose-900/40 text-rose-400'
              }`}>
                <span>{bulkUpdateMessage.text}</span>
                <button 
                  type="button"
                  onClick={() => setBulkUpdateMessage(null)}
                  className="text-slate-500 hover:text-slate-300 font-bold ml-2 shrink-0 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Filtering Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-950 border border-slate-900 rounded-xl p-3">
        <span className="text-xs font-mono font-semibold text-slate-450 uppercase tracking-wider">
          Filter Live Feed:
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => onSelectCategoryFilter('All')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              selectedCategoryFilter === 'All'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            All Categories ({totalReports})
          </button>
          {categories.map((cat) => {
            const count = categoryCounts[cat.name] || 0;
            return (
              <button
                key={cat.name}
                onClick={() => onSelectCategoryFilter(cat.name)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center space-x-1 cursor-pointer ${
                  selectedCategoryFilter === cat.name
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <span>{cat.name}</span>
                <span className="opacity-60 text-[10px]">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
