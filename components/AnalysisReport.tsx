
import React, { useState } from 'react';
import { AnalysisResponse } from '../types';
import { authService } from '../services/authService';
import { 
  CheckCircle, 
  XCircle, 
  ExternalLink, 
  BrainCircuit, 
  Search, 
  Link as LinkIcon,
  Shield,
  Lock,
  Unlock,
  AlertTriangle,
  Globe,
  EyeOff,
  Server,
  Download,
  Flag,
  Save,
  Check
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface AnalysisReportProps {
  data: AnalysisResponse;
  onReset: () => void;
  analyzedText: string;
}

export const AnalysisReport: React.FC<AnalysisReportProps> = ({ data, onReset, analyzedText }) => {
  const { report, groundingSources } = data;
  const { linkAnalysis } = report;
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'DANGEROUS': return '#ef4444'; // Red-500
      case 'SUSPICIOUS': return '#eab308'; // Yellow-500
      case 'SAFE': return '#22c55e'; // Green-500
      default: return '#94a3b8';
    }
  };

  const riskColor = getRiskColor(report.riskLevel);
  
  const chartData = [
    { name: 'Risk', value: report.riskScore },
    { name: 'Safety', value: 100 - report.riskScore },
  ];

  const getTrustBadgeColor = (trust: string) => {
    switch(trust) {
      case 'Verified': return 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-500/30';
      case 'Neutral': return 'bg-slate-100 dark:bg-slate-500/20 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-500/30';
      case 'Suspicious': return 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-500/30';
      case 'Malicious': return 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/30';
      default: return 'bg-slate-100 dark:bg-slate-500/20 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-500/30';
    }
  };

  const handleDownload = () => {
    const reportData = JSON.stringify(data, null, 2);
    const blob = new Blob([reportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smishguard-report-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReportFalsePositive = () => {
    // Log for now as requested
    console.log("User reported False Positive/Incorrect Analysis:", {
      timestamp: new Date().toISOString(),
      report: report
    });
    setFeedbackSent(true);
  };

  const handleSave = () => {
    const user = authService.getCurrentUser();
    if (!user) {
      alert("Please log in to save reports to your history.");
      return;
    }
    
    authService.saveReport(user.username, analyzedText, data);
    setIsSaved(true);
    // Optional: Reset saved state after a few seconds
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in text-slate-900 dark:text-slate-200">
      {/* Header Card */}
      <div className="bg-white dark:bg-cyber-light rounded-3xl p-8 border border-slate-200 dark:border-slate-700 shadow-xl dark:shadow-2xl relative overflow-hidden group transition-colors duration-300">
        <div className="absolute top-0 left-0 w-2 h-full" style={{ backgroundColor: riskColor }}></div>
        
        <div className="absolute top-4 right-4 z-10 opacity-50 group-hover:opacity-100 transition-opacity flex items-center space-x-2">
          
          <button
            onClick={handleSave}
            disabled={isSaved}
            className={`p-2 rounded-lg transition-all border ${
              isSaved 
                ? 'bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400 border-green-200 dark:border-green-500/30' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border-slate-200 dark:border-slate-700 hover:border-cyan-400 dark:hover:border-cyber-accent/50'
            }`}
            title={isSaved ? "Saved to History" : "Save Report"}
          >
            {isSaved ? <Check className="w-5 h-5" /> : <Save className="w-5 h-5" />}
          </button>

          {feedbackSent ? (
            <div className="flex items-center space-x-1 px-3 py-2 bg-green-100 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 rounded-lg">
              <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span className="text-xs font-bold text-green-600 dark:text-green-400">Feedback Sent</span>
            </div>
          ) : (
            <button
              onClick={handleReportFalsePositive}
              className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg transition-all border border-slate-200 dark:border-slate-700 hover:border-red-400 dark:hover:border-red-500/50"
              title="Report False Positive (Incorrect Analysis)"
            >
              <Flag className="w-5 h-5" />
            </button>
          )}

          <button
            onClick={handleDownload}
            className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg transition-all border border-slate-200 dark:border-slate-700 hover:border-cyan-400 dark:hover:border-cyber-accent/50"
            title="Download Analysis Report"
          >
            <Download className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <Shield className="w-6 h-6" style={{ color: riskColor }} />
              <span className="text-sm font-mono text-slate-500 dark:text-slate-400 tracking-wider">THREAT ASSESSMENT</span>
            </div>
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">{report.riskLevel}</h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{report.summary}</p>
          </div>

          {/* Risk Gauge */}
          <div className="w-40 h-40 relative flex-shrink-0">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={75}
                    startAngle={180}
                    endAngle={-180}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    <Cell fill={riskColor} />
                    <Cell className="fill-slate-200 dark:fill-slate-700" /> 
                  </Pie>
                </PieChart>
             </ResponsiveContainer>
             <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-slate-900 dark:text-white">{report.riskScore}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">/100</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Psychological Triggers */}
        <div className="bg-white dark:bg-cyber-light rounded-2xl p-6 border border-slate-200 dark:border-slate-700 flex flex-col transition-colors duration-300">
          <div className="flex items-center space-x-3 mb-6">
            <BrainCircuit className="w-6 h-6 text-purple-500 dark:text-purple-400" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Psychological Triggers</h3>
          </div>
          {report.triggers.length > 0 ? (
            <div className="flex flex-wrap gap-2 mb-4">
              {report.triggers.map((trigger, idx) => (
                <span key={idx} className="px-3 py-1 bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 border border-purple-200 dark:border-purple-500/30 rounded-full text-sm font-medium">
                  {trigger}
                </span>
              ))}
            </div>
          ) : (
             <p className="text-slate-500 dark:text-slate-400 mb-4">No significant psychological manipulation detected.</p>
          )}
          <p className="mt-auto text-xs text-slate-500 dark:text-slate-500 italic">
            Attackers use these triggers to bypass critical thinking and force immediate action.
          </p>
        </div>

        {/* Fact Check / Grounding */}
        <div className="bg-white dark:bg-cyber-light rounded-2xl p-6 border border-slate-200 dark:border-slate-700 transition-colors duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <Search className="w-6 h-6 text-cyan-600 dark:text-cyber-accent" />
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Fact Verification</h3>
            </div>
            
            <div className="flex items-start space-x-4 mb-6">
              <div className={`mt-1 flex-shrink-0 ${report.isSaleReal ? 'text-green-500' : 'text-red-500'}`}>
                {report.isSaleReal ? <CheckCircle className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
              </div>
              <div>
                <h4 className={`text-lg font-bold ${report.isSaleReal ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {report.isSaleReal ? 'Verified Legitimate Claim' : 'Claim Likely False / Unverified'}
                </h4>
                <p className="text-slate-600 dark:text-slate-300 mt-2 text-sm">{report.verificationDetails}</p>
              </div>
            </div>

            {/* Sources */}
            {groundingSources && groundingSources.length > 0 && (
              <div className="border-t border-slate-200 dark:border-slate-700 pt-4 mt-4">
                <h4 className="text-xs font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider mb-3">Sources Checked</h4>
                <ul className="space-y-2">
                  {groundingSources.map((source, idx) => (
                    <li key={idx}>
                      <a 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center space-x-2 text-sm text-cyan-600 dark:text-cyber-accent hover:underline truncate"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>{source.title || source.uri}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </div>
      </div>

      {/* Deep Link Analysis */}
      <div className="bg-white dark:bg-cyber-light rounded-2xl p-6 border border-slate-200 dark:border-slate-700 transition-colors duration-300">
        <div className="flex items-center space-x-3 mb-6">
          <LinkIcon className="w-6 h-6 text-blue-500 dark:text-blue-400" />
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Deep Link Analysis</h3>
        </div>

        {linkAnalysis.url && linkAnalysis.url !== 'None' ? (
          <div className="space-y-6">
            {/* URL Display and Trust Badge */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-3 overflow-hidden">
                <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
                  <Globe className="w-5 h-5 text-slate-400 dark:text-slate-300" />
                </div>
                <span className="text-slate-700 dark:text-slate-200 font-mono text-sm truncate max-w-xs md:max-w-md" title={linkAnalysis.url}>
                  {linkAnalysis.url}
                </span>
              </div>
              <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${getTrustBadgeColor(linkAnalysis.domainTrust)}`}>
                {linkAnalysis.domainTrust} Domain
              </span>
            </div>

            {/* Technical Checks Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className={`p-3 rounded-lg border ${linkAnalysis.technicalChecks.hasHttps ? 'bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/20' : 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20'}`}>
                <div className="flex flex-col items-center text-center space-y-2">
                  {linkAnalysis.technicalChecks.hasHttps ? <Lock className="w-5 h-5 text-green-500" /> : <Unlock className="w-5 h-5 text-red-500" />}
                  <span className={`text-xs font-bold ${linkAnalysis.technicalChecks.hasHttps ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {linkAnalysis.technicalChecks.hasHttps ? 'Secure (HTTPS)' : 'Insecure (HTTP)'}
                  </span>
                </div>
              </div>

              <div className={`p-3 rounded-lg border ${linkAnalysis.technicalChecks.isShortener ? 'bg-yellow-50 dark:bg-yellow-500/10 border-yellow-200 dark:border-yellow-500/20' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
                <div className="flex flex-col items-center text-center space-y-2">
                  <EyeOff className={`w-5 h-5 ${linkAnalysis.technicalChecks.isShortener ? 'text-yellow-500' : 'text-slate-400'}`} />
                  <span className={`text-xs font-bold ${linkAnalysis.technicalChecks.isShortener ? 'text-yellow-600 dark:text-yellow-400' : 'text-slate-500 dark:text-slate-400'}`}>
                    {linkAnalysis.technicalChecks.isShortener ? 'Shortener Used' : 'Standard URL'}
                  </span>
                </div>
              </div>

              <div className={`p-3 rounded-lg border ${linkAnalysis.technicalChecks.hasTyposquatting ? 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
                <div className="flex flex-col items-center text-center space-y-2">
                  <AlertTriangle className={`w-5 h-5 ${linkAnalysis.technicalChecks.hasTyposquatting ? 'text-red-500' : 'text-slate-400'}`} />
                  <span className={`text-xs font-bold ${linkAnalysis.technicalChecks.hasTyposquatting ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>
                    {linkAnalysis.technicalChecks.hasTyposquatting ? 'Typosquatting' : 'No Typos'}
                  </span>
                </div>
              </div>

               <div className={`p-3 rounded-lg border ${linkAnalysis.technicalChecks.isIpAddress ? 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
                <div className="flex flex-col items-center text-center space-y-2">
                  <Server className={`w-5 h-5 ${linkAnalysis.technicalChecks.isIpAddress ? 'text-red-500' : 'text-slate-400'}`} />
                  <span className={`text-xs font-bold ${linkAnalysis.technicalChecks.isIpAddress ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>
                    {linkAnalysis.technicalChecks.isIpAddress ? 'IP Hostname' : 'Standard Host'}
                  </span>
                </div>
              </div>
            </div>

            {/* Detailed Analysis Text */}
            <div className="bg-slate-50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
               <h4 className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Analysis Details</h4>
               <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{linkAnalysis.details}</p>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-slate-200 dark:border-slate-800 border-dashed">
            <LinkIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No actionable links were detected in the message.</p>
          </div>
        )}
      </div>

      <div className="flex justify-center pt-8 pb-12">
        <button
          onClick={onReset}
          className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl"
        >
          Scan Another Message
        </button>
      </div>
    </div>
  );
};
