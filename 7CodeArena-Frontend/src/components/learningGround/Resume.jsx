import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Menu, FileText, X, FilePlus, Play, Download, Share2, 
  ChevronDown, Maximize2, Minimize2, Loader2, AlertCircle, CheckCircle2,
  FileArchive, ImageIcon 
} from 'lucide-react';
import Editor, { useMonaco } from '@monaco-editor/react';
import toast, { Toaster } from 'react-hot-toast';
import Split from 'react-split';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

// PDF Viewer Imports
import { Viewer, Worker } from '@react-pdf-viewer/core';
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';
import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';

import Header2 from './Header';
import Footer2 from './Footer';

// --- Utility Functions for URL Sharing ---
const encodeCodeToUrl = (code) => {
  try {
    const encoded = btoa(unescape(encodeURIComponent(code)));
    window.location.hash = encoded;
    return window.location.href;
  } catch (e) {
    return window.location.href;
  }
};

const decodeCodeFromUrl = () => {
  const hash = window.location.hash.substring(1);
  if (!hash) return null;
  try {
    return decodeURIComponent(escape(atob(hash)));
  } catch (e) {
    console.error("Failed to decode URL code", e);
    return null;
  }
};

const DEFAULT_LATEX = `\\documentclass[letterpaper,11pt]{article}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{xcolor}
\\usepackage[hidelinks]{hyperref}
\\usepackage[utf8]{inputenc}
\\usepackage{enumitem}
\\usepackage{graphicx}

\\addtolength{\\oddsidemargin}{-0.5in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1in}
\\addtolength{\\topmargin}{-.5in}
\\addtolength{\\textheight}{1.0in}

\\raggedbottom
\\raggedright

\\titleformat{\\section}{\\vspace{-4pt}\\scshape\\raggedright\\large\\bfseries}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]

\\begin{document}

\\begin{center}
    \\textbf{\\Huge SAKET KUMAR} \\\\ \\vspace{1pt}
    \\small Patna City, Bihar $|$ +91 6202925441 \\\\
    \\href{mailto:saketkumar3990@gmail.com}{saketkumar3990@gmail.com} $|$ 
    \\href{https://linkedin.com/in/saket-sky}{linkedin.com/in/saket-sky}
\\end{center}

\\section{Education}
  \\begin{itemize}[leftmargin=0.15in, label={}]
    \\item
      \\textbf{National Institute of Technology, Kurukshetra} \\hfill 2023 -- 2025 \\\\
      Master of Computer Applications (MCA) \\hfill Kurukshetra, IN
  \\end{itemize}

\\section{Projects}
    \\begin{itemize}[leftmargin=0.15in, label={}]
      \\item \\textbf{Full-Stack LeetCode Clone} $|$ \\emph{MERN, Redis, AWS} \\\\
      \\begin{itemize}
        \\item Engineered real-time code execution and AI interview assistance.
      \\end{itemize}
    \\end{itemize}

\\end{document}`;

const Resume = () => {
  // --- States ---
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isPreviewFull, setIsPreviewFull] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null); 
  const [error, setError] = useState(null);
  const [isSynced, setIsSynced] = useState(true);
  const [activeMenu, setActiveMenu] = useState(null);
  const [editorRef, setEditorRef] = useState(null);
  
  // Ref for PNG Upload
  const fileInputRef = useRef(null);

  // Persistence for Panel Sizes
  const [panelSizes, setPanelSizes] = useState(() => {
    const saved = localStorage.getItem('latex-split-sizes');
    return saved ? JSON.parse(saved) : [15, 40, 45];
  });
  
  // Initialize from URL hash -> then LocalStorage -> then Default
  const [code, setCode] = useState(() => {
    return decodeCodeFromUrl() || localStorage.getItem('latex_resume_code') || DEFAULT_LATEX;
  });

  const monaco = useMonaco();
  const defaultLayoutPluginInstance = defaultLayoutPlugin();

  // --- Handlers ---
  const handleRecompile = async (codeToCompile) => {
    const activeCode = codeToCompile || code;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3000/api/compile-latex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: activeCode }),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.details || "LaTeX Compilation Failed");
      }

      const blob = await response.blob();
      setPdfUrl(prevUrl => {
        if (prevUrl) URL.revokeObjectURL(prevUrl);
        return URL.createObjectURL(blob);
      });
      
      setIsSynced(true);
      localStorage.setItem('latex_resume_code', activeCode);
    } catch (err) {
      setError(err.message);
      toast.error("Compilation Error");
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = () => {
    if (!pdfUrl) return;
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = 'Saket_Kumar_Resume.pdf';
    link.click();
  };

  // --- NEW: Download Source ZIP ---
  const downloadSourceZip = async () => {
    try {
      const zip = new JSZip();
      zip.file("main.tex", code);
      // You can add assets here if you track them in state
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "resume_source.zip");
      toast.success("Source code exported as .zip");
    } catch (e) {
      toast.error("Failed to generate ZIP");
    }
  };

  // --- NEW: PNG Upload Handler ---
  const handlePngUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === "image/png") {
      // Logic to insert the command into the editor
      const imgLatex = `\\includegraphics[width=0.2\\textwidth]{${file.name}}`;
      insertText(imgLatex);
      toast.success(`Inserted reference for ${file.name}`);
      // Note: In a real app, you'd also upload this file to your server 
      // so the TeX compiler can find it during handleRecompile.
    } else {
      toast.error("Please select a valid PNG file");
    }
  };

  const insertText = (text) => {
    if (!editorRef) return;
    const selection = editorRef.getSelection();
    const range = new monaco.Range(selection.startLineNumber, selection.startColumn, selection.endLineNumber, selection.endColumn);
    editorRef.executeEdits("my-source", [{ range: range, text: text, forceMoveMarkers: true }]);
  };

  const handleShare = () => {
    const url = encodeCodeToUrl(code);
    navigator.clipboard.writeText(url);
    toast.success("Share link copied to clipboard!");
  };

  // --- Effects ---

  // Auto-compile Debounce
  useEffect(() => {
    setIsSynced(false);
    const delayDebounceFn = setTimeout(() => {
      handleRecompile(code);
    }, 2500);
    return () => clearTimeout(delayDebounceFn);
  }, [code]);

  // Keyboard Shortcut (Ctrl+S to Recompile, Ctrl+Alt+F for Full Preview)
  useEffect(() => {
    const handleKeys = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleRecompile(code);
      }
      if (e.ctrlKey && e.altKey && e.key === 'f') {
        setIsPreviewFull(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [code]);

  // Monaco Snippets
  useEffect(() => {
    if (monaco) {
      monaco.languages.register({ id: 'latex' });

      monaco.languages.setMonarchTokensProvider('latex', {
        tokenizer: {
          root: [
            [/\\(?:begin|end|section|subsection|subsubsection|paragraph|textbf|textit|emph|href|small|Huge|small|Large|usepackage|documentclass|includegraphics)(?=[^a-zA-Z])/, 'keyword'],
            [/\\(?:[a-zA-Z]+)/, 'keyword'], 
            [/%.*$/, 'comment'],
            [/[{}](?!\$)/, 'delimiter.curly'],
            [/[\[\]]/, 'delimiter.square'],
            [/\$.*?\$/, 'string'],
            [/&/, 'operator'],
          ],
        },
      });

      monaco.languages.registerCompletionItemProvider('latex', {
        provideCompletionItems: (model, position) => {
          const suggestions = [
            {
              label: 'section',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: '\\section{${1:SECTION NAME}}\n$0',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            },
            {
              label: 'itemize',
              kind: monaco.languages.CompletionItemKind.Snippet,
              insertText: '\\begin{itemize}\n  \\item $0\n\\end{itemize}',
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            }
          ];
          return { suggestions };
        },
      });

      monaco.editor.defineTheme('latex-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [
          { token: 'keyword', foreground: '569cd6', fontStyle: 'bold' },
          { token: 'comment', foreground: '6a9955' },
          { token: 'delimiter.curly', foreground: 'ffd700' },
          { token: 'string', foreground: 'ce9178' },
          { token: 'operator', foreground: 'd4d4d4' },
        ],
        colors: {
          'editor.background': '#1e1e1e',
        }
      });
    }
  }, [monaco]);

  const getCurrentSizes = () => {
    if (isPreviewFull) return [0, 0, 100];
    if (!isSidebarOpen) return [0, 45, 55];
    return panelSizes;
  };

  return (
    <div>
      {/* Hidden File Input for PNG */}
      <input 
        type="file" 
        accept="image/png" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handlePngUpload} 
      />
      
      <style>{`
        .gutter {
          background-color: #1a1a1a;
          background-repeat: no-repeat;
          background-position: center;
          transition: background-color 0.2s;
        }
        .gutter.gutter-horizontal {
          cursor: col-resize !important;
          width: 6px !important;
          border-left: 1px solid #333;
          border-right: 1px solid #333;
        }
        .gutter.gutter-horizontal:hover {
          background-color: #3b82f6 !important;
        }
        .gutter-hidden {
          display: none !important;
        }
        .split {
          display: flex;
          flex-direction: row;
        }
      `}</style>

      <div className="h-screen flex flex-col bg-[#1c1c1c] text-gray-300 overflow-hidden font-sans">
        <Toaster position="top-right" />
        <Header2 />
        
        <header className="h-12 flex items-center px-4 bg-[#2a2d33] border-b border-gray-700 z-[100] relative">
          <div className="flex items-center gap-4 w-full">
            <Menu className="w-5 h-5 cursor-pointer hover:text-white" onClick={() => setIsSidebarOpen(!isSidebarOpen)} />
            
            <nav className="flex items-center gap-1 ml-2 text-[13px]">
              {['File', 'Edit', 'View', 'Format', 'Help'].map((menu) => (
                <div key={menu} className="relative group">
                  <button 
                    onMouseEnter={() => setActiveMenu(menu)}
                    className={`px-3 py-1 rounded hover:bg-gray-700 transition-colors ${activeMenu === menu ? 'bg-gray-700 text-white' : 'text-gray-400'}`}
                  >
                    {menu}
                  </button>

                  {activeMenu === menu && (
                    <div 
                      className="absolute top-full left-0 w-56 bg-[#2a2d33] border border-gray-700 shadow-xl py-2 rounded-md z-[110]"
                      onMouseLeave={() => setActiveMenu(null)}
                    >
                      {menu === 'File' && (
                        <>
                          <button 
                            onClick={() => fileInputRef.current.click()}
                            className="w-full text-left px-4 py-1.5 hover:bg-blue-600 flex items-center gap-2"
                          >
                            <FilePlus size={14}/> Upload PNG
                          </button>
                          <button 
                            onClick={downloadSourceZip}
                            className="w-full text-left px-4 py-1.5 hover:bg-blue-600 flex items-center gap-2"
                          >
                            <FileArchive size={14}/> Download source (.zip)
                          </button>
                          <button onClick={downloadPdf} className="w-full text-left px-4 py-1.5 hover:bg-blue-600 flex items-center gap-2"><Download size={14}/> Download as PDF</button>
                        </>
                      )}
                      {menu === 'Edit' && (
                        <>
                          <div className="flex justify-between px-4 py-1.5 hover:bg-blue-600 cursor-pointer"><span>Undo</span><span className="text-gray-500 text-[10px]">Ctrl Z</span></div>
                          <div className="flex justify-between px-4 py-1.5 hover:bg-blue-600 cursor-pointer"><span>Redo</span><span className="text-gray-500 text-[10px]">Ctrl Y</span></div>
                          <div className="flex justify-between px-4 py-1.5 hover:bg-blue-600 cursor-pointer"><span>Find</span><span className="text-gray-500 text-[10px]">Ctrl F</span></div>
                          <div className="flex justify-between px-4 py-1.5 hover:bg-blue-600 cursor-pointer"><span>Select All</span><span className="text-gray-500 text-[10px]">Ctrl A</span></div>
                        </>
                      )}
                      {menu === 'View' && (
                        <>
                          <button onClick={() => setIsPreviewFull(false)} className="w-full text-left px-4 py-1.5 hover:bg-blue-600">Split View</button>
                          <button className="w-full text-left px-4 py-1.5 hover:bg-blue-600">Editor Only</button>
                          <button onClick={() => setIsPreviewFull(true)} className="w-full text-left px-4 py-1.5 hover:bg-blue-600">PDF Only</button>
                          <hr className="my-1 border-gray-700" />
                          <button className="w-full text-left px-4 py-1.5 hover:bg-blue-600">Zoom In</button>
                          <button className="w-full text-left px-4 py-1.5 hover:bg-blue-600">Zoom Out</button>
                        </>
                      )}
                      {menu === 'Format' && (
                        <>
                          <button onClick={() => insertText('\\textbf{bold text}')} className="w-full text-left px-4 py-1.5 hover:bg-blue-600 font-bold">Bold</button>
                          <button onClick={() => insertText('\\textit{italic text}')} className="w-full text-left px-4 py-1.5 hover:bg-blue-600 italic">Italic</button>
                          <button onClick={() => insertText('\\begin{itemize}\n  \\item \n\\end{itemize}')} className="w-full text-left px-4 py-1.5 hover:bg-blue-600">Bullet List</button>
                          <button className="w-full text-left px-4 py-1.5 hover:bg-blue-600">Numbered List</button>
                          <hr className="my-1 border-gray-700" />
                          <button onClick={() => insertText('\\section{Section Name}')} className="w-full text-left px-4 py-1.5 hover:bg-blue-600 text-xs">Section</button>
                          <button onClick={() => insertText('\\subsection{Subsection Name}')} className="w-full text-left px-4 py-1.5 hover:bg-blue-600 text-xs pl-6">Subsection</button>
                          <button className="w-full text-left px-4 py-1.5 hover:bg-blue-600 text-xs pl-8">Subsubsection</button>
                          <button className="w-full text-left px-4 py-1.5 hover:bg-blue-600 text-xs">Paragraph</button>
                          <button className="w-full text-left px-4 py-1.5 hover:bg-blue-600 text-xs pl-6">Subparagraph</button>
                        </>
                      )}
                      {menu === 'Help' && (
                        <>
                          <button className="w-full text-left px-4 py-1.5 hover:bg-blue-600">Keyboard Shortcuts</button>
                          <button className="w-full text-left px-4 py-1.5 hover:bg-blue-600">Contact Us</button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            <div className="flex-1 flex justify-center">
               <button onClick={() => handleRecompile(code)} className="flex items-center gap-2 bg-[#2e7d32] hover:bg-green-700 px-4 py-1 rounded text-white text-xs font-bold">
                 {loading ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} fill="white"/>} Recompile
               </button>
            </div>

            <div className="flex items-center gap-3">
                <button onClick={handleShare} className="text-gray-400 hover:text-white"><Share2 size={16}/></button>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-bold">Upgrade</button>
            </div>
          </div>
        </header>

        {/* Main Resizable Split View */}
        <div className="flex flex-1 overflow-hidden relative">
          <Split 
            className="split w-full h-full"
            sizes={getCurrentSizes()}
            minSize={isPreviewFull ? [0, 0, 300] : (isSidebarOpen ? [150, 300, 300] : [0, 300, 300])}
            gutterSize={isPreviewFull ? 0 : 6}
            onDragEnd={(newSizes) => {
              if (isSidebarOpen && !isPreviewFull) {
                setPanelSizes(newSizes);
                localStorage.setItem('latex-split-sizes', JSON.stringify(newSizes));
              }
            }}
            gutter={(index, direction) => {
              const gutter = document.createElement('div');
              gutter.className = `gutter gutter-${direction} ${isPreviewFull ? 'gutter-hidden' : ''}`;
              return gutter;
            }}
          >
            {/* 1. Sidebar */}
            <aside className={`bg-[#2a2d33] flex flex-col border-r border-gray-700 overflow-hidden ${(!isSidebarOpen || isPreviewFull) ? 'hidden' : ''}`}>
              <div className="w-60 flex flex-col h-full overflow-hidden">
                <div className="p-2 flex items-center justify-between border-b border-gray-700">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Files</span>
                  <X className="w-4 h-4 text-gray-500 cursor-pointer hover:text-red-400" onClick={() => setIsSidebarOpen(false)} />
                </div>
                <div className="flex-1 py-2">
                  <div className="flex items-center gap-2 px-4 py-1.5 bg-[#3a3d42] text-white border-l-4 border-green-500 cursor-pointer">
                    <FileText className="w-4 h-4 text-green-400" />
                    <span className="text-sm">main.tex</span>
                  </div>
                </div>
              </div>
            </aside>

            {/* 2. Code Editor */}
            <section className={`flex flex-col bg-[#1e1e1e] border-r border-gray-700 min-w-0 ${isPreviewFull ? 'hidden' : ''}`}>
              <div className="h-10 flex items-center px-4 bg-[#252525] border-b border-gray-700 text-xs font-bold">
                <span className="text-green-400 border-b-2 border-green-400 h-full flex items-center px-1">Code Editor</span>
                <span className="text-gray-400 h-full flex items-center px-1 ml-4 cursor-pointer hover:text-white">Form Editor</span>
              </div>
              <div className="flex-1">
                <Editor
                  height="100%"
                  language="latex"
                  theme="latex-dark"
                  value={code}
                  onMount={(editor) => setEditorRef(editor)}
                  onChange={(v) => setCode(v || '')}
                  options={{ 
                    fontSize: 14, 
                    minimap: { enabled: false }, 
                    wordWrap: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true 
                  }}
                />
              </div>
            </section>

            {/* 3. PDF Preview */}
            <section className="flex flex-col bg-[#525659] relative min-w-0">
              {isPreviewFull && (
                <button 
                  onClick={() => setIsPreviewFull(false)}
                  className="absolute top-4 right-10 z-50 bg-[#2a2d33] p-2 rounded-full shadow-lg hover:bg-gray-700 border border-gray-600 text-white"
                >
                  <Minimize2 size={18} />
                </button>
              )}
              {error && (
                <div className="absolute top-4 left-4 right-4 z-50 bg-red-900/95 p-4 rounded border border-red-500 shadow-2xl text-white">
                  <div className="flex items-center gap-2 mb-2 text-red-200">
                    <AlertCircle className="w-5 h-5" />
                    <span className="font-bold text-sm">Compilation Error</span>
                  </div>
                  <pre className="font-mono text-[10px] leading-relaxed break-all bg-black/30 p-2 rounded max-h-40 overflow-auto whitespace-pre-wrap">{error}</pre>
                </div>
              )}

              <div className={`flex-1 overflow-hidden transition-opacity duration-300 ${loading ? 'opacity-50' : 'opacity-100'}`}>
                <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                  {pdfUrl ? (
                    <Viewer fileUrl={pdfUrl} plugins={[defaultLayoutPluginInstance]} theme="dark" />
                  ) : (
                    <div className="h-full flex items-center justify-center text-gray-400 flex-col gap-4">
                       <Loader2 className="w-8 h-8 animate-spin text-green-500" />
                       <p className="text-sm font-medium">Booting PDF Engine...</p>
                    </div>
                  )}
                </Worker>
              </div>
            </section>
          </Split>
        </div>
      </div>
      <Footer2 />
    </div>
  );
};

export default Resume;