'use client';

import { useState } from 'react';
import { UploadCloud, CheckCircle, AlertCircle, FileText, Sparkles, LogOut, User, Users, Calendar, ShieldCheck } from 'lucide-react';

type ExtractedField = {
  id: string;
  label: string;
  value: string;
  confidence: 'high' | 'low';
};

export default function Home() {
  const [growerId, setGrowerId] = useState<string | null>(null);
  const [inputGrowerId, setInputGrowerId] = useState('');
  const [activeTab, setActiveTab] = useState<'translator' | 'portal'>('translator');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fields, setFields] = useState<ExtractedField[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Portal filter state
  const [selectedGrowerFilter, setSelectedGrowerFilter] = useState<string>('All');

  // Pre-populated submissions associated with specific Grower IDs
  const [submissions, setSubmissions] = useState<any[]>([
    {
      id: 1,
      grower_id: "GROWER-884",
      field_name: "South Corner Field 2",
      crop_season: "2024",
      product_name: "Herbicide - AMS",
      application_rate: "15.0 gal/ac",
      total_products: "600 gal",
      pepsico_agronomist: "Dr. Sarah Jenkins",
      submittedAt: "2026-06-23 14:20",
      timeSaved: "14 hours"
    },
    {
      id: 2,
      grower_id: "GROWER-012",
      field_name: "East Ridge Field 8",
      crop_season: "2024",
      product_name: "Counter",
      application_rate: "8.2 gal/ac",
      total_products: "350 gal",
      pepsico_agronomist: "Marcus Vance",
      submittedAt: "2026-06-22 09:15",
      timeSaved: "14 hours"
    },
    {
      id: 3,
      grower_id: "GROWER-884",
      field_name: "North Valley Acre 4",
      crop_season: "2025",
      product_name: "Atrazine",
      application_rate: "10.0 gal/ac",
      total_products: "400 gal",
      pepsico_agronomist: "Dr. Sarah Jenkins",
      submittedAt: "2026-06-24 10:30",
      timeSaved: "14 hours"
    }
  ]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const id = inputGrowerId.trim().toUpperCase();
    if (id) {
      setGrowerId(id);
    }
  };

  const handleLogout = () => {
    setGrowerId(null);
    setInputGrowerId('');
    handleReset();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const uploadedFile = e.target.files[0];
    setFile(uploadedFile);
    setPreviewUrl(URL.createObjectURL(uploadedFile));
    setFields([]);
    setIsDemoMode(false);
    setShowSuccessModal(false);
  };

  const handleExtract = async () => {
    if (!file) return;
    setIsProcessing(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/extract', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Failed to extract data');
      const data = await res.json();
      setFields(data.extracted_data || []);
      setIsDemoMode(!!data.isDemo);
    } catch (err) {
      console.error(err);
      alert("Error processing document");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFieldChange = (id: string, newValue: string) => {
    setFields(fields.map(f => f.id === id ? { ...f, value: newValue, confidence: 'high' } : f));
  };

  const handleApproveField = (id: string) => {
    setFields(fields.map(f => f.id === id ? { ...f, confidence: 'high' } : f));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Simulate submission network latency
    await new Promise((resolve) => setTimeout(resolve, 1200));
    
    // Construct new submission record from extracted fields, tying it to the active growerId
    const newRecord = {
      id: Date.now(),
      grower_id: growerId,
      field_name: fields.find(f => f.id === 'field_name')?.value || 'N/A',
      crop_season: fields.find(f => f.id === 'crop_season')?.value || 'N/A',
      product_name: fields.find(f => f.id === 'product_name')?.value || 'N/A',
      application_rate: fields.find(f => f.id === 'application_rate')?.value || 'N/A',
      total_products: fields.find(f => f.id === 'total_products')?.value || 'N/A',
      pepsico_agronomist: fields.find(f => f.id === 'pepsico_agronomist')?.value || 'N/A',
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      timeSaved: "14 hours"
    };

    setSubmissions([newRecord, ...submissions]);
    setIsSubmitting(false);
    setShowSuccessModal(true);
    console.log("Submitted PepsiCo Payload:", newRecord);
  };

  const handleReset = () => {
    setFile(null);
    setPreviewUrl(null);
    setFields([]);
    setIsDemoMode(false);
    setShowSuccessModal(false);
  };

  // Get unique list of growers in the submissions for filtering dropdown
  const uniqueGrowers = Array.from(new Set(submissions.map(s => s.grower_id))).filter(Boolean) as string[];

  // Filter records based on selected grower
  const filteredSubmissions = selectedGrowerFilter === 'All'
    ? submissions
    : submissions.filter(s => s.grower_id === selectedGrowerFilter);

  const totalTimeSaved = fields.length > 0 ? "14 hours" : "0 hours";
  const totalSubmissionsTimeSaved = (filteredSubmissions.length * 14) + " hours";

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      
      {/* 1. WELCOME SCREEN / LOGIN VIEW */}
      {!growerId ? (
        <div className="flex-1 flex items-center justify-center p-6 bg-gradient-to-br from-[#005CB4] to-blue-950">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center relative overflow-hidden border border-white/10">
            {/* Branded accent line */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-500 via-white to-blue-500" />
            
            <div className="w-20 h-20 bg-blue-50 text-[#005CB4] rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <ShieldCheck className="w-10 h-10" />
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-1">PepsiCo Agronomy</h2>
            <p className="text-sm text-gray-500 mb-8">Smart Translator & Farm Admin Portal</p>

            <form onSubmit={handleLogin} className="space-y-5 text-left">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Grower ID Access</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={inputGrowerId}
                    onChange={(e) => setInputGrowerId(e.target.value)}
                    placeholder="Enter Grower ID (e.g., GROWER-884)"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#005CB4] focus:border-[#005CB4] outline-none text-sm transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#005CB4] hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-md transition-all transform hover:scale-[1.01]"
              >
                Access Portal
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-100 text-left">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-3">Quick Demo Accounts:</span>
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={() => { setGrowerId('GROWER-884'); }}
                  className="text-xs bg-gray-100 hover:bg-blue-50 text-gray-700 hover:text-[#005CB4] px-3 py-1.5 rounded-lg border border-gray-200 hover:border-blue-200 transition-colors font-medium"
                >
                  GROWER-884 (Cornelius Farms)
                </button>
                <button 
                  onClick={() => { setGrowerId('GROWER-012'); }}
                  className="text-xs bg-gray-100 hover:bg-blue-50 text-gray-700 hover:text-[#005CB4] px-3 py-1.5 rounded-lg border border-gray-200 hover:border-blue-200 transition-colors font-medium"
                >
                  GROWER-012 (Oak Ridge Ag)
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 2. AUTHENTICATED PORTAL VIEW */
        <>
          {/* Header & Tab Navigation */}
          <header className="bg-[#005CB4] text-white p-4 shadow-md flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center font-bold text-[#005CB4]">P</div>
              <div className="text-left">
                <h1 className="text-lg font-bold tracking-tight leading-none">PepsiCo Smart Translator</h1>
                <span className="text-xs text-blue-200">Active Grower: <strong className="text-white">{growerId}</strong></span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Navigation Tabs */}
              <div className="flex items-center gap-1 bg-blue-900/40 p-1 rounded-lg border border-blue-700/50">
                <button
                  onClick={() => setActiveTab('translator')}
                  className={`text-xs px-3.5 py-1.5 rounded-md font-semibold transition-all ${activeTab === 'translator' ? 'bg-white text-[#005CB4] shadow-sm' : 'text-blue-100 hover:text-white hover:bg-blue-800/30'}`}
                >
                  Translator
                </button>
                <button
                  onClick={() => setActiveTab('portal')}
                  className={`text-xs px-3.5 py-1.5 rounded-md font-semibold transition-all ${activeTab === 'portal' ? 'bg-white text-[#005CB4] shadow-sm' : 'text-blue-100 hover:text-white hover:bg-blue-800/30'}`}
                >
                  Admin Portal
                </button>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-xs text-red-100 hover:text-white bg-red-800/30 hover:bg-red-700/50 px-3 py-1.5 rounded-lg border border-red-700/30 hover:border-red-500/50 transition-all font-semibold"
                title="Sign out of Grower session"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </header>

          <main className="flex-1 p-6 flex flex-col">
            
            {/* VIEW 1: SMART TRANSLATOR */}
            {activeTab === 'translator' && (
              <div className="flex-1 flex flex-col md:flex-row gap-6 max-w-7xl mx-auto w-full">
                {/* LEFT PANEL: PDF Preview & Upload */}
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                  <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <h2 className="font-semibold text-gray-700">Original Document</h2>
                    {isProcessing && <span className="text-sm text-blue-600 animate-pulse">AI is reading...</span>}
                  </div>
                  
                  <div className="flex-1 p-4 relative flex flex-col items-center justify-center bg-gray-100 min-h-[500px]">
                    {!previewUrl ? (
                      <label className="cursor-pointer flex flex-col items-center p-12 border-2 border-dashed border-[#005CB4] rounded-xl bg-blue-50/50 hover:bg-blue-50 transition-colors">
                        <UploadCloud className="w-12 h-12 text-[#005CB4] mb-4" />
                        <span className="text-gray-700 font-medium">Drag & Drop John Deere PDF here</span>
                        <span className="text-gray-500 text-sm mt-1">or click to browse</span>
                        <input type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} />
                      </label>
                    ) : (
                      <div className="w-full h-full flex flex-col gap-3">
                        <iframe src={previewUrl} className="flex-1 rounded shadow-sm border border-gray-200" title="PDF Preview" />
                        <button 
                          onClick={handleReset}
                          className="text-xs text-red-600 hover:text-red-800 font-medium self-end flex items-center gap-1"
                        >
                          Clear & Upload Another
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* RIGHT PANEL: PepsiCo Digital Form */}
                <div className="w-full md:w-[450px] bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-gray-100 bg-[#F4F4F9] flex justify-between items-center">
                    <h2 className="font-semibold text-gray-800">PepsiCo Format</h2>
                    {fields.length > 0 && (
                      <div className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-1 rounded">
                        Time Saved: {totalTimeSaved}
                      </div>
                    )}
                  </div>

                  {/* Demo Mode Alert Banner */}
                  {isDemoMode && (
                    <div className="bg-amber-50 border-b border-amber-200 p-4 text-xs text-amber-800 flex gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Demo Mode active:</span> Using simulated agronomist data. To enable live Gemini AI extraction, set <code>GEMINI_API_KEY</code> in your environment.
                      </div>
                    </div>
                  )}

                  <div className="p-6 flex-1 overflow-y-auto space-y-5">
                    {/* 1. Empty State */}
                    {!file && (
                      <div className="text-center text-gray-400 mt-20 flex flex-col items-center">
                        <FileText className="w-10 h-10 mb-3 opacity-20" />
                        <p className="text-sm">Upload a John Deere PDF report on the left to begin.</p>
                      </div>
                    )}

                    {/* 2. Loaded but Not Analyzed */}
                    {file && fields.length === 0 && !isProcessing && (
                      <div className="text-center py-12 px-4 flex flex-col items-center">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-[#005CB4] mb-4">
                          <Sparkles className="w-8 h-8" />
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-1">Document Loaded</h3>
                        <p className="text-sm text-gray-500 mb-6">Translate your report agronomist data under active Grower ID: <strong className="text-gray-700">{growerId}</strong>.</p>
                        <button
                          onClick={handleExtract}
                          className="w-full bg-[#005CB4] hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg shadow-md flex items-center justify-center gap-2 transition-all"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>Analyze Document</span>
                        </button>
                      </div>
                    )}

                    {/* 3. Loading State */}
                    {isProcessing && (
                      <div className="text-center py-20 flex flex-col items-center">
                        <div className="w-12 h-12 border-4 border-[#005CB4] border-t-transparent rounded-full animate-spin mb-4"></div>
                        <h3 className="font-semibold text-gray-800 mb-1">Gemini AI is Reading...</h3>
                        <p className="text-sm text-gray-500 animate-pulse">Extracting agricultural fields and rates</p>
                      </div>
                    )}

                    {/* 4. Form Fields */}
                    {fields.length > 0 && fields.map((field) => {
                      const isAmber = field.confidence === 'low';
                      return (
                        <div key={field.id} className={`p-4 rounded-lg border-l-4 transition-all ${isAmber ? 'border-amber-500 bg-amber-50/50' : 'border-green-500 bg-green-50/30'}`}>
                          <div className="flex justify-between items-center mb-2">
                            <label className="text-sm font-semibold text-gray-700">{field.label}</label>
                            {isAmber ? (
                              <div className="flex items-center gap-2">
                                <span className="flex items-center text-xs text-amber-600 font-medium bg-amber-100/50 px-1.5 py-0.5 rounded"><AlertCircle className="w-3 h-3 mr-1" /> Needs Review</span>
                                <button
                                  onClick={() => handleApproveField(field.id)}
                                  className="flex items-center text-xs text-green-700 hover:text-white hover:bg-green-600 bg-green-50 px-2 py-0.5 rounded border border-green-200 transition-all font-medium"
                                  title="Approve detected value"
                                >
                                  <CheckCircle className="w-3 h-3 mr-1" /> Approve
                                </button>
                              </div>
                            ) : (
                              <span className="flex items-center text-xs text-green-600 font-medium"><CheckCircle className="w-3 h-3 mr-1" /> Match</span>
                            )}
                          </div>
                          
                          {field.id === 'product_name' && isAmber ? (
                            <select 
                              value={field.value}
                              onChange={(e) => handleFieldChange(field.id, e.target.value)}
                              className="w-full p-2 border border-amber-300 rounded focus:ring-2 focus:ring-amber-500 outline-none text-sm bg-white"
                            >
                              <option value="Unknown">Select PepsiCo Standard Variety...</option>
                              <option value="Herbicide - AMS">Herbicide - AMS</option>
                              <option value="Counter">Counter</option>
                              <option value="Atrazine">Atrazine</option>
                            </select>
                          ) : (
                            <input 
                              type="text" 
                              value={field.value}
                              onChange={(e) => handleFieldChange(field.id, e.target.value)}
                              className={`w-full p-2 border rounded focus:ring-2 outline-none text-sm ${isAmber ? 'border-amber-300 focus:ring-amber-500 bg-white' : 'border-gray-200 bg-transparent'}`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Form Footer */}
                  {fields.length > 0 && (
                    <div className="p-4 border-t border-gray-100 bg-gray-50">
                      <button 
                        onClick={handleSubmit}
                        disabled={isSubmitting || fields.some(f => f.confidence === 'low')}
                        className="w-full bg-[#005CB4] disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <span>Approve & Submit to PepsiCo</span>
                        )}
                      </button>
                      {fields.some(f => f.confidence === 'low') && (
                        <p className="text-xs text-center text-amber-600 mt-2">Please review and fix amber fields before submitting.</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* VIEW 2: FARM ADMIN PORTAL (DASHBOARD) */}
            {activeTab === 'portal' && (
              <div className="flex-1 max-w-7xl mx-auto w-full flex flex-col gap-6 animate-fade-in">
                
                {/* Dashboard Controls & Filters */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <h2 className="font-semibold text-gray-800">Database Administration</h2>
                  </div>
                  
                  {/* Grower ID Filter Dropdown */}
                  <div className="flex items-center gap-2.5">
                    <label htmlFor="grower-filter" className="text-xs font-bold text-gray-500 uppercase tracking-wider">View Data by Grower:</label>
                    <select
                      id="grower-filter"
                      value={selectedGrowerFilter}
                      onChange={(e) => setSelectedGrowerFilter(e.target.value)}
                      className="text-sm font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg py-1.5 px-3 focus:ring-2 focus:ring-[#005CB4] outline-none cursor-pointer hover:bg-gray-100 transition-colors"
                    >
                      <option value="All">All Growers ({submissions.length})</option>
                      {uniqueGrowers.map(gid => (
                        <option key={gid} value={gid}>
                          {gid} ({submissions.filter(s => s.grower_id === gid).length})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Dashboard Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">Total Time Saved</span>
                    <div className="text-3xl font-bold text-[#005CB4]">{totalSubmissionsTimeSaved}</div>
                    <span className="text-xs text-green-600 mt-1 block">▲ Extracted automatically by AI</span>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">Committed Field Records</span>
                    <div className="text-3xl font-bold text-gray-800">{filteredSubmissions.length} Fields</div>
                    <span className="text-xs text-gray-500 mt-1 block">Active under selected filter</span>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1">Data Pipeline Status</span>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
                      <div className="text-lg font-semibold text-gray-700">Operational</div>
                    </div>
                    <span className="text-xs text-gray-500 mt-1 block">Connected to John Deere APIs</span>
                  </div>
                </div>

                {/* Submissions Table */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 bg-[#F4F4F9] flex justify-between items-center">
                    <h2 className="font-semibold text-gray-800">Committed Agronomist Records</h2>
                    <span className="text-xs text-gray-500">Live Database Sync</span>
                  </div>
                  <div className="overflow-x-auto">
                    {filteredSubmissions.length === 0 ? (
                      <div className="text-center py-12 text-gray-400">
                        <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No records found for Grower ID: <strong>{selectedGrowerFilter}</strong></p>
                      </div>
                    ) : (
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            <th className="p-4">Grower ID</th>
                            <th className="p-4">Field Name</th>
                            <th className="p-4">Crop Season</th>
                            <th className="p-4">Product Name</th>
                            <th className="p-4">Application Rate</th>
                            <th className="p-4">Total Applied</th>
                            <th className="p-4">Agronomist</th>
                            <th className="p-4">Submission Time</th>
                            <th className="p-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                          {filteredSubmissions.map((sub) => (
                            <tr key={sub.id} className="hover:bg-gray-50/50 transition-colors">
                              <td className="p-4 font-bold text-[#005CB4] text-xs flex items-center gap-1">
                                <User className="w-3.5 h-3.5 text-gray-400" />
                                {sub.grower_id}
                              </td>
                              <td className="p-4 font-medium text-gray-900">{sub.field_name}</td>
                              <td className="p-4">{sub.crop_season}</td>
                              <td className="p-4">
                                <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium border border-blue-100">
                                  {sub.product_name}
                                </span>
                              </td>
                              <td className="p-4">{sub.application_rate}</td>
                              <td className="p-4">{sub.total_products}</td>
                              <td className="p-4 text-gray-500">{sub.pepsico_agronomist || 'N/A'}</td>
                              <td className="p-4 text-xs text-gray-400">{sub.submittedAt}</td>
                              <td className="p-4">
                                <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-green-50 text-green-700 rounded text-xs font-semibold border border-green-100">
                                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                  Committed
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </div>
            )}

          </main>

          {/* Success Modal */}
          {showSuccessModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 text-center transform scale-100 transition-all">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Submission Successful</h3>
                <p className="text-sm text-gray-500 mb-6">
                  Agricultural data has been successfully formatted and transmitted to the PepsiCo Farm Database, tied to Grower ID: <strong>{growerId}</strong>.
                </p>

                {/* Payload Preview */}
                <div className="text-left bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6 max-h-[180px] overflow-y-auto">
                  <span className="text-xs font-semibold text-gray-400 block mb-2 uppercase tracking-wider">Payload Transmitted:</span>
                  <pre className="text-xs text-gray-700 font-mono overflow-x-auto">
                    {JSON.stringify(
                      fields.reduce((acc, f) => ({ ...acc, [f.id]: f.value }), {}), 
                      null, 
                      2
                    )}
                  </pre>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => { setShowSuccessModal(false); setActiveTab('portal'); }}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg transition-colors"
                  >
                    Go to Portal
                  </button>
                  <button
                    onClick={handleReset}
                    className="flex-1 bg-[#005CB4] hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-md transition-colors"
                  >
                    Translate Another
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
