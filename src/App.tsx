/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Zap, 
  ArrowRight, 
  Users, 
  Mail, 
  ShieldAlert, 
  CheckCircle2, 
  LayoutDashboard, 
  Send, 
  History,
  AlertCircle,
  TrendingUp,
  Inbox,
  Workflow,
  Search,
  ChevronLeft,
  Loader2,
  Building2,
  FileText,
  Lightbulb
} from "lucide-react";
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { Lead, RouteResult } from "./types";
import { TEST_CASES } from "./constants";

export default function App() {
  const [logs, setLogs] = useState<RouteResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'simulation' | 'workflow' | 'history'>('simulation');
  const [selectedLeadResult, setSelectedLeadResult] = useState<RouteResult | null>(null);
  const [analysis, setAnalysis] = useState<{ problem: string; solution: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [stats, setStats] = useState({
    total: 0,
    high: 0,
    medium: 0,
    low: 0,
    review: 0
  });

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const analyzeLead = async (leadResult: RouteResult) => {
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const prompt = `Analyze this B2B lead for our software company.
      Lead Information:
      - Name: ${leadResult.leadReceived.name}
      - Company: ${leadResult.leadReceived.companyName} (${leadResult.leadReceived.companySize})
      - Type: ${leadResult.leadReceived.type}
      - Urgency: ${leadResult.leadReceived.urgency}
      - Interest Level: ${leadResult.leadReceived.interestLevel}
      - Routing result: ${leadResult.route}
      - Notes: ${leadResult.leadReceived.notes || 'None'}

      Please provide a concise analysis in TWO sections:
      1. PROBLEM: What specific business challenge does this lead likely face based on their profile?
      2. SOLUTION: How should our B2B software specifically help them and what should the next step be?
      
      Respond in Spanish. Keep it professional and strategic.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      const text = response.text || "";
      const sections = text.split(/2\.|SOLUCIÓN:|Solución:/i);
      const problem = sections[0].replace(/1\.|PROBLEMA:|Problema:/i, "").trim();
      const solution = (sections[1] || "No solution provided").trim();

      setAnalysis({ problem, solution });
    } catch (error) {
      console.error("AI Analysis error:", error);
      setAnalysis({ 
        problem: "Hubo un error al generar el análisis automático.", 
        solution: "Por favor, revisa los datos manualmente." 
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const openLeadDetail = (leadResult: RouteResult) => {
    setSelectedLeadResult(leadResult);
    analyzeLead(leadResult);
  };

  const getPriorityScore = (route: string) => {
    switch (route) {
      case "High Priority": return 1;
      case "Medium Priority": return 2;
      case "Low Priority": return 3;
      default: return 4;
    }
  };

  const processLead = async (lead: Lead, silent = false) => {
    if (!silent) setIsProcessing(true);
    try {
      const response = await fetch("/api/webhook/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      });
      const result: RouteResult = await response.json();
      
      if (!silent) {
        setLogs(prev => [result, ...prev].slice(0, 50));
        updateStats(result.route);
      }
      return result;
    } catch (error) {
      console.error("Error processing lead:", error);
      return null;
    } finally {
      if (!silent) setIsProcessing(false);
    }
  };

  const updateStats = (route: string) => {
    setStats(prev => ({
      ...prev,
      total: prev.total + 1,
      high: route === "High Priority" ? prev.high + 1 : prev.high,
      medium: route === "Medium Priority" ? prev.medium + 1 : prev.medium,
      low: route === "Low Priority" ? prev.low + 1 : prev.low,
      review: route === "Manual Review" ? prev.review + 1 : prev.review,
    }));
  };

  const runBatchTest = async () => {
    setIsProcessing(true);
    const newResults: RouteResult[] = [];
    for (const testCase of TEST_CASES) {
      const result = await processLead(testCase, true);
      if (result) {
        newResults.push(result);
        updateStats(result.route);
      }
    }
    
    // Sort by priority then by timestamp (descending)
    const sortedResults = [...newResults].sort((a, b) => {
      const scoreA = getPriorityScore(a.route);
      const scoreB = getPriorityScore(b.route);
      if (scoreA !== scoreB) return scoreA - scoreB;
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });

    setLogs(sortedResults);
    setIsProcessing(false);
  };

  const getRouteIcon = (route: string) => {
    switch (route) {
      case "High Priority": return <Zap className="text-red-500" />;
      case "Medium Priority": return <TrendingUp className="text-blue-500" />;
      case "Low Priority": return <Mail className="text-green-500" />;
      default: return <ShieldAlert className="text-amber-500" />;
    }
  };

  const getRouteColor = (route: string) => {
    switch (route) {
      case "High Priority": return "border-red-500 bg-red-50 text-red-900";
      case "Medium Priority": return "border-blue-500 bg-blue-50 text-blue-900";
      case "Low Priority": return "border-green-500 bg-green-50 text-green-900";
      default: return "border-amber-500 bg-amber-50 text-amber-900";
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1C1E] font-sans">
      {/* Sidebar navigation */}
      <nav className="fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-[#E1E2E4] p-6 hidden lg:block">
        <div className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <Zap className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">LeadRouter</span>
        </div>

        <div className="space-y-1">
          <NavItem 
            active={activeTab === 'simulation'} 
            onClick={() => setActiveTab('simulation')}
            icon={<LayoutDashboard size={18} />}
            label="Simulator"
          />
          <NavItem 
            active={activeTab === 'workflow'} 
            onClick={() => setActiveTab('workflow')}
            icon={<Workflow size={18} />}
            label="Automation Logic"
          />
          <NavItem 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')}
            icon={<History size={18} />}
            label="Lead History"
          />
        </div>

        <div className="mt-10 pt-10 border-t border-[#E1E2E4]">
          <h3 className="text-[11px] font-bold text-[#6D7177] uppercase tracking-wider mb-4 px-2">Integrations</h3>
          <div className="space-y-3 px-2">
            <div className="flex items-center gap-2 text-sm text-[#44474E] grayscale opacity-50">
              <Zap size={14} /> <span>Typeform Webhook</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#44474E] grayscale opacity-50">
              <Inbox size={14} /> <span>Salesforce CRM</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="lg:pl-64 min-h-screen">
        {/* Header */}
        <header className="h-16 bg-sky-500 border-b border-sky-600 px-8 flex items-center justify-between sticky top-0 z-10 shadow-lg">
          <h2 className="font-bold text-lg uppercase tracking-tight text-white drop-shadow-sm">SIMULACION SOFTWARE B2B</h2>
          <div className="flex items-center gap-4">
            <button 
              onClick={runBatchTest}
              disabled={isProcessing}
              className="bg-white text-sky-600 px-5 py-1.5 rounded-full text-sm font-bold hover:bg-sky-50 transition-all shadow-md disabled:opacity-50 flex items-center gap-2 active:scale-95"
            >
              <Send size={14} /> Run Test Suite (15 Cases)
            </button>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <StatCard label="Total Leads" value={stats.total} />
            <StatCard label="High Priority" value={stats.high} color="text-red-600" />
            <StatCard label="Medium Priority" value={stats.medium} color="text-blue-600" />
            <StatCard label="Low Priority" value={stats.low} color="text-green-600" />
            <StatCard label="Manual Review" value={stats.review} color="text-amber-600" />
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'simulation' && (
              <motion.div 
                key="simulation"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 xl:grid-cols-3 gap-8"
              >
                {/* Available Cases */}
                <div className="xl:col-span-2 space-y-6">
                  <div className="bg-white rounded-2xl border border-[#E1E2E4] overflow-hidden shadow-sm">
                    <div className="p-5 border-b border-[#E1E2E4] flex items-center justify-between bg-zinc-50/50">
                      <h3 className="font-bold flex items-center gap-2">
                        <Inbox size={18} /> Test Lead Scenarios
                      </h3>
                      <span className="text-xs text-[#6D7177]">{TEST_CASES.length} scenarios ready</span>
                    </div>
                    <div className="divide-y divide-[#E1E2E4] max-h-[600px] overflow-y-auto custom-scrollbar">
                      {TEST_CASES.map((test) => (
                        <div 
                          key={test.id} 
                          className="p-4 hover:bg-zinc-50 transition-colors cursor-pointer group flex items-start justify-between"
                          onClick={() => processLead(test)}
                        >
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-mono px-1.5 py-0.5 bg-zinc-100 rounded text-zinc-500">{test.id}</span>
                              <span className="font-semibold text-sm">{test.name || "Anonymous"}</span>
                              <span className="text-xs text-[#6D7177]">• {test.companyName || "No Company"}</span>
                            </div>
                            <div className="flex gap-2">
                              <Badge label={test.type} />
                              <Badge label={`${test.companySize} size`} />
                              {test.urgency === 'high' && <Badge label="Urgent" color="red" />}
                              {test.hasBudget && <Badge label="Has Budget" color="blue" />}
                            </div>
                            {test.notes && <p className="text-[11px] text-[#6D7177] mt-2 italic font-mono">"{test.notes}"</p>}
                          </div>
                          <button className="opacity-0 group-hover:opacity-100 bg-white border border-[#E1E2E4] p-2 rounded-full shadow-sm hover:border-black transition-all">
                            <ArrowRight size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Real-time Processing */}
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-[#E1E2E4] p-5 shadow-sm sticky top-24">
                    <h3 className="font-bold mb-4 flex items-center gap-2">
                      <History size={18} /> Processing Log
                    </h3>
                    <div className="space-y-3">
                      {logs.length === 0 ? (
                        <div className="py-12 flex flex-col items-center text-center text-[#6D7177]">
                          <Workflow size={32} className="mb-2 opacity-20" />
                          <p className="text-sm">No leads processed yet.</p>
                          <p className="text-xs">Select a test case to start.</p>
                        </div>
                      ) : (
                        logs.map((log, idx) => (
                          <motion.div 
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            key={`${log.timestamp}-${idx}`}
                            className={`p-3 rounded-xl border-l-4 shadow-sm ${getRouteColor(log.route)}`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-tight">
                                {getRouteIcon(log.route)}
                                {log.route}
                              </div>
                              <span className="text-[10px] opacity-60 font-mono">
                                {new Date(log.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            <div className="text-xs font-semibold mb-1 truncate">{log.leadReceived.name || "Anonymous"}</div>
                            <div className="mt-2 pt-2 border-t border-black/5">
                              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">Cómo se arregla la incidencia</span>
                              <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                  {log.actions.map((action, i) => (
                                    <div key={i} className="flex items-center gap-1.5 text-[10px] opacity-80">
                                      <CheckCircle2 size={10} /> {action}
                                    </div>
                                  ))}
                                </div>
                                <button 
                                  onClick={(e) => { e.stopPropagation(); openLeadDetail(log); }}
                                  className="bg-white/50 hover:bg-white p-1.5 rounded-lg transition-colors shadow-sm shrink-0 ml-2"
                                  title="Análisis detallado"
                                >
                                  <Search size={14} />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Modal de Análisis */}
            <AnimatePresence>
              {selectedLeadResult && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    onClick={() => setSelectedLeadResult(null)}
                  />
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden relative z-10"
                  >
                    <header className={`p-6 border-b flex items-center justify-between ${getRouteColor(selectedLeadResult.route)}`}>
                      <div className="flex items-center gap-3">
                        {getRouteIcon(selectedLeadResult.route)}
                        <div>
                          <h3 className="font-bold text-lg leading-tight">{selectedLeadResult.leadReceived.companyName}</h3>
                          <p className="text-xs opacity-80 font-medium">Asignación: {selectedLeadResult.route}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setSelectedLeadResult(null)}
                        className="p-2 hover:bg-black/5 rounded-full transition-colors"
                      >
                        <ChevronLeft size={20} />
                      </button>
                    </header>

                    <div className="p-8 space-y-8 overflow-y-auto max-h-[70vh]">
                      {/* Información del Lead */}
                      <div className="grid grid-cols-2 gap-4 bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Contacto</label>
                          <div className="flex items-center gap-2 text-sm font-semibold">
                            <Users size={14} className="text-zinc-400" />
                            {selectedLeadResult.leadReceived.name}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Email</label>
                          <div className="flex items-center gap-2 text-sm font-semibold">
                            <Mail size={14} className="text-zinc-400" />
                            {selectedLeadResult.leadReceived.email || "No provisto"}
                          </div>
                        </div>
                      </div>

                      {/* Análisis IA */}
                      <div className="space-y-6">
                        <div className="flex items-center gap-2 text-black border-b border-zinc-100 pb-2">
                          <SparklesIcon className="text-amber-500 w-5 h-5" />
                          <h4 className="font-bold tracking-tight">Análisis Estratégico AI</h4>
                        </div>

                        {isAnalyzing ? (
                          <div className="py-12 flex flex-col items-center justify-center space-y-4">
                            <Loader2 className="animate-spin text-amber-500 w-8 h-8" />
                            <p className="text-sm font-medium text-zinc-500 italic">Generando diagnóstico para {selectedLeadResult.leadReceived.companyName}...</p>
                          </div>
                        ) : analysis ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <motion.div 
                              initial={{ x: -20, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              className="space-y-3"
                            >
                              <div className="flex items-center gap-2 text-[#E11D48] font-bold text-xs uppercase tracking-wider">
                                <FileText size={14} /> Problema Detectado
                              </div>
                              <p className="text-sm leading-relaxed text-zinc-700 bg-red-50/50 p-4 rounded-2xl border border-red-50">
                                {analysis.problem}
                              </p>
                            </motion.div>
                            <motion.div 
                              initial={{ x: 20, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              transition={{ delay: 0.1 }}
                              className="space-y-3"
                            >
                              <div className="flex items-center gap-2 text-[#059669] font-bold text-xs uppercase tracking-wider">
                                <Lightbulb size={14} /> Propuesta de Solución
                              </div>
                              <p className="text-sm leading-relaxed text-zinc-700 bg-green-50/50 p-4 rounded-2xl border border-green-50">
                                {analysis.solution}
                              </p>
                            </motion.div>
                          </div>
                        ) : null}
                      </div>

                      {/* Acciones del Router */}
                      <div className="space-y-3">
                         <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Cómo se arregla la incidencia</label>
                         <div className="flex flex-wrap gap-2">
                           {selectedLeadResult.actions.map((action, i) => (
                             <span key={i} className="px-3 py-1.5 bg-zinc-100 rounded-full text-xs font-semibold text-zinc-600 border border-zinc-200">
                               {action}
                             </span>
                           ))}
                         </div>
                      </div>
                    </div>

                    <footer className="p-4 bg-zinc-50 border-t flex justify-end">
                      <button 
                        onClick={() => setSelectedLeadResult(null)}
                        className="bg-black text-white px-6 py-2 rounded-full font-bold text-sm hover:scale-105 transition-transform"
                      >
                        Cerrar Diagnóstico
                      </button>
                    </footer>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {activeTab === 'workflow' && (
              <motion.div 
                key="workflow"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="max-w-3xl mx-auto space-y-12 py-10"
              >
                <div className="text-center space-y-2 mb-10">
                  <h3 className="text-2xl font-bold tracking-tight">B2B Automation Logic</h3>
                  <p className="text-[#6D7177] italic text-serif">Enrutamiento inteligente de leads basado en perfiles</p>
                </div>

                <WorkflowStep 
                  number="01"
                  color="red"
                  icon={<Zap />}
                  title="Route: High Priority"
                  description="Leads that represent immediate high-value potential."
                  rules={[
                    "Company size is 'Large'",
                    "Urgency is marked as 'High'",
                    "Budget is confirmed available"
                  ]}
                  actions={["Senior Sales Task", "Instant Slack Alert", "Teams Notification"]}
                />

                <WorkflowStep 
                  number="02"
                  color="blue"
                  icon={<TrendingUp />}
                  title="Route: Medium Priority"
                  description="Standard business opportunities with verified interest."
                  rules={[
                    "Company size is 'Medium'",
                    "Interest level is 'Genuine'"
                  ]}
                  actions={["CRM Standard Queue", "Regional Rep Assignment"]}
                />

                <WorkflowStep 
                  number="03"
                  color="green"
                  icon={<Mail />}
                  title="Route: Low Priority"
                  description="Information seekers, academic leads, or free-tier explorers."
                  rules={[
                    "Type is 'Student', 'Free Trial', or 'Unknown'",
                    "Budget is not available"
                  ]}
                  actions={["Nurturing Sequence", "Weekly Newsletter Add"]}
                />

                <WorkflowStep 
                  number="04"
                  color="amber"
                  icon={<ShieldAlert />}
                  title="Route: Manual Review"
                  description="Edge cases or leads with missing/inconsistent operational data."
                  rules={[
                    "Default fallback for ambiguous inputs",
                    "Missing core identifiers"
                  ]}
                  actions={["Human Review Notification", "Data Cleansing Queue"]}
                />
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div 
                key="history"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-2xl border border-[#E1E2E4] overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-zinc-50 text-[11px] font-bold text-[#6D7177] uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Lead</th>
                        <th className="px-6 py-4">Company</th>
                        <th className="px-6 py-4">Cómo se arregla</th>
                        <th className="px-6 py-4">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E1E2E4]">
                      {logs.map((log, i) => (
                        <tr key={i} className="hover:bg-zinc-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${
                                log.route === "High Priority" ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" :
                                log.route === "Medium Priority" ? "bg-blue-500" :
                                log.route === "Low Priority" ? "bg-green-500" : "bg-amber-500"
                              }`} />
                              <span className="text-xs font-medium">{log.route.split(' ')[0]}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-semibold">{log.leadReceived.name || "N/A"}</div>
                            <div className="text-xs text-[#6D7177]">{log.leadReceived.email || "No Email"}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm">{log.leadReceived.companyName || "N/A"}</div>
                            <div className="text-[10px] text-[#6D7177] uppercase font-bold">{log.leadReceived.companySize}</div>
                          </td>
                          <td className="px-6 py-4">
                             <div className="flex gap-1.5 flex-wrap">
                               {log.actions.slice(0, 1).map((a, j) => (
                                 <span key={j} className="text-[10px] px-2 py-0.5 bg-zinc-100 rounded-full font-medium">
                                   {a.split(' ')[0]}...
                                 </span>
                               ))}
                             </div>
                          </td>
                          <td className="px-6 py-4 text-xs font-mono text-[#6D7177]">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))}
                      {logs.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-20 text-center text-[#6D7177] text-sm italic">
                            No processing history yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function SparklesIcon(props: any) {
  return (
    <svg 
      {...props}
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="m5 3 1 1"/><path d="m19 21 1 1"/><path d="m21 3-1 1"/><path d="m5 21-1 1"/>
    </svg>
  );
}

function NavItem({ active, icon, label, onClick }: { active: boolean, icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
        active 
          ? "bg-zinc-100 text-black font-semibold" 
          : "text-[#6D7177] hover:bg-zinc-50 hover:text-black"
      }`}
    >
      <span className={active ? "text-black" : "text-[#6D7177]"}>{icon}</span>
      <span className="text-sm">{label}</span>
      {active && <motion.div layoutId="nav-pill" className="ml-auto w-1 h-4 bg-black rounded-full" />}
    </button>
  );
}

function StatCard({ label, value, color = "" }: { label: string, value: number, color?: string }) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-[#E1E2E4] shadow-sm">
      <div className="text-[10px] font-bold text-[#6D7177] uppercase tracking-wider mb-1">{label}</div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
    </div>
  );
}

function Badge({ label, color = "zinc" }: { label: string, color?: "zinc" | "amber" | "blue" | "green" | "red" }) {
  const colors = {
    zinc: "bg-zinc-100 text-zinc-600",
    amber: "bg-amber-100 text-amber-600",
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
  };
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-tight ${colors[color]}`}>
      {label}
    </span>
  );
}

function WorkflowStep({ number, color, icon, title, description, rules, actions }: any) {
  const colors: any = {
    amber: "bg-amber-50 text-amber-600 border-amber-200",
    blue: "bg-blue-50 text-blue-600 border-blue-200",
    green: "bg-green-50 text-green-600 border-green-200",
    red: "bg-red-50 text-red-600 border-red-200",
  };

  return (
    <div className="relative pl-16">
      <div className="absolute left-0 top-0 w-12 h-12 rounded-2xl border-2 flex items-center justify-center bg-white shadow-sm z-10 transition-transform hover:scale-110">
        <span className="text-lg font-bold font-serif italic text-zinc-300 absolute -top-4 -left-2">{number}</span>
        {React.cloneElement(icon, { size: 24, className: colors[color].split(' ')[1] })}
      </div>
      
      {/* Connector line */}
      <div className="absolute left-6 top-12 bottom-0 w-[2px] bg-zinc-100 -ml-[1px]" />

      <div className="bg-white p-6 rounded-2xl border border-[#E1E2E4] shadow-sm hover:shadow-md transition-shadow">
        <h4 className="text-xl font-bold mb-1 tracking-tight">{title}</h4>
        <p className="text-sm text-[#6D7177] mb-6">{description}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <span className="text-[10px] font-bold text-[#6D7177] uppercase tracking-wider block mb-3">Entrance Criteria (Filter)</span>
            <ul className="space-y-2">
              {rules.map((rule: string, i: number) => (
                <li key={i} className="flex items-start gap-2 text-xs text-[#44474E]">
                  <ArrowRight size={12} className="mt-0.5 shrink-0 text-zinc-300" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-100">
            <span className="text-[10px] font-bold text-[#6D7177] uppercase tracking-wider block mb-3">Cómo se arregla la incidencia</span>
            <div className="flex flex-wrap gap-2">
              {actions.map((action: string, i: number) => (
                <span key={i} className="bg-white px-2.5 py-1 rounded-lg border border-zinc-200 text-[10px] font-semibold text-zinc-700 shadow-sm">
                  {action}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
