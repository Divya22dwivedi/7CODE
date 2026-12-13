import { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.js?url';
import toast from 'react-hot-toast';
import {
  FileUp,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Upload,
  RefreshCw,
} from 'lucide-react';

import axiosClient from '../../../utils/axiosClient';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Extracts text from a PDF file while preserving visual line breaks using Y coordinates.
 */
const extractTextFromPdfFile = async (file) => {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pageTexts = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const linesMap = [];

    for (const item of content.items) {
      if (!item.str) continue;
      const x = item.transform?.[4] ?? 0;
      const y = item.transform?.[5] ?? 0;

      let line = linesMap.find((l) => Math.abs(l.y - y) <= 3);
      if (!line) {
        line = { y, chunks: [] };
        linesMap.push(line);
      }
      line.chunks.push({ x, str: item.str });
    }

    linesMap.sort((a, b) => b.y - a.y);
    const formattedLines = linesMap.map((line) => {
      line.chunks.sort((a, b) => a.x - b.x);
      return line.chunks.map((c) => c.str).join(' ').replace(/\s+/g, ' ').trim();
    });

    pageTexts.push(formattedLines.filter(Boolean).join('\n'));
  }

  return pageTexts.join('\n\n');
};

const TrackPdfImportPanel = ({ trackId, trackTitle, onImported }) => {
  const [kindHint, setKindHint] = useState('AUTO');
  const [selectedFile, setSelectedFile] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [parsedItems, setParsedItems] = useState([]);
  const [selectedIndices, setSelectedIndices] = useState([]);
  const [showFormatGuide, setShowFormatGuide] = useState(false);
  const [parserUsed, setParserUsed] = useState('');

  const runParseRequest = async (file, text, hint) => {
    setParsing(true);
    try {
      const formData = new FormData();
      if (file) formData.append('pdf', file);
      formData.append('extractedText', text || '');
      formData.append('kindHint', hint);

      const { data } = await axiosClient.post(
        `/certify/admin/tracks/${trackId}/parse-pdf`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      const items = data.questions || [];
      setParsedItems(items);
      setSelectedIndices(items.map((_, idx) => idx));
      setParserUsed(data.parserUsed || 'pattern');

      if (items.length === 0) {
        toast.error(
          'Could not auto-detect questions from this PDF layout. Check the Format Guide or adjust extracted text below.'
        );
      } else {
        toast.success(`Extracted ${items.length} question(s) from PDF! Review & click Import.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to parse PDF');
    } finally {
      setParsing(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      toast.error('Please upload a valid .pdf file');
      return;
    }

    setSelectedFile(file);
    setParsing(true);
    try {
      const text = await extractTextFromPdfFile(file);
      setExtractedText(text);
      await runParseRequest(file, text, kindHint);
    } catch (err) {
      console.error('PDF read error:', err);
      toast.error('Could not read text from this PDF.');
      setParsing(false);
    }
  };

  const toggleSelect = (idx) => {
    setSelectedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const updateItem = (idx, updater) => {
    setParsedItems((prev) =>
      prev.map((item, i) => (i === idx ? updater(item) : item))
    );
  };

  const handleBulkImport = async () => {
    const chosen = selectedIndices
      .map((i) => parsedItems[i])
      .filter(Boolean);

    if (chosen.length === 0) {
      toast.error('Select at least one question to import.');
      return;
    }

    setImporting(true);
    try {
      const { data } = await axiosClient.post(
        `/certify/admin/tracks/${trackId}/questions/bulk`,
        { questions: chosen }
      );

      toast.success(
        `Imported ${data.importedCount} question(s) to "${trackTitle}"!` +
          (data.skippedCount ? ` (${data.skippedCount} skipped)` : '')
      );
      if (data.errors?.length > 0) {
        toast.error(data.errors[0]);
      }

      setParsedItems([]);
      setSelectedIndices([]);
      setSelectedFile(null);
      setExtractedText('');
      onImported?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bulk import failed');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls & File Drop Area */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">
            PDF Question Type
          </label>
          <select
            value={kindHint}
            onChange={(e) => setKindHint(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
          >
            <option value="AUTO">Auto Detect (MCQ or Coding)</option>
            <option value="MCQ">MCQ Test PDF</option>
            <option value="CODING">Coding Questions PDF</option>
          </select>
        </div>

        <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3">
          <label className="flex-1 min-w-[240px] flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg border-2 border-dashed border-cyan-400/50 bg-cyan-500/10 hover:bg-cyan-500/20 text-sm font-semibold text-cyan-200 cursor-pointer transition-colors">
            <FileUp size={18} />
            <span>
              {parsing
                ? 'Reading & Parsing PDF...'
                : selectedFile
                ? `Selected: ${selectedFile.name}`
                : 'Choose Question PDF (.pdf)'}
            </span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFileChange}
              className="hidden"
              disabled={parsing}
            />
          </label>

          <button
            type="button"
            onClick={() => setShowFormatGuide((s) => !s)}
            className="btn btn-ghost btn-sm text-gray-200 border border-white/20 gap-1.5"
          >
            <HelpCircle size={15} /> PDF Format Guide
          </button>
        </div>
      </div>

      {/* Format Guide */}
      {showFormatGuide && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900/80 border border-white/15 rounded-xl p-4 text-xs text-gray-200">
          <div>
            <div className="font-bold text-blue-300 mb-1.5">MCQ PDF Format Example</div>
            <pre className="whitespace-pre-wrap font-mono text-[11px] text-gray-300 bg-black/30 p-3 rounded-lg">
{`1. Which keyword defines a function in Python?
A) func
B) def
C) function
D) define
Answer: B
Difficulty: Basic
Points: 10`}
            </pre>
            <p className="text-[11px] text-gray-400 mt-1.5">
              Also supports an Answer Key block at the end of the PDF (e.g., 1-B, 2-A).
            </p>
          </div>
          <div>
            <div className="font-bold text-emerald-300 mb-1.5">Coding PDF Format Example</div>
            <pre className="whitespace-pre-wrap font-mono text-[11px] text-gray-300 bg-black/30 p-3 rounded-lg">
{`Problem 1: Sum of Two Numbers
Description: Read two integers and print their sum.
Difficulty: Easy
Points: 20
Languages: python, javascript, cpp, java
Sample Input: 2 3
Sample Output: 5
Hidden Input: 10 25
Output: 35`}
            </pre>
          </div>
        </div>
      )}

      {/* Editable Extracted Text (for tweaking or direct paste) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-gray-300">
            Extracted PDF Text (editable — you can also paste text & click Re-parse)
          </label>
          <button
            type="button"
            disabled={parsing || !extractedText.trim()}
            onClick={() => runParseRequest(selectedFile, extractedText, kindHint)}
            className="btn btn-outline btn-xs text-cyan-300 border-cyan-400/40 gap-1"
          >
            <RefreshCw size={12} /> Re-parse Text
          </button>
        </div>
        <textarea
          rows={5}
          value={extractedText}
          onChange={(e) => setExtractedText(e.target.value)}
          placeholder="Upload a PDF above or paste MCQ/Coding questions text here to parse..."
          className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/15 text-xs font-mono text-gray-200"
        />
      </div>

      {/* Parsed Questions Preview & Bulk Import */}
      {parsedItems.length > 0 && (
        <div className="space-y-4 border-t border-white/15 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles size={17} className="text-cyan-300" />
                Preview Extracted Questions ({selectedIndices.length}/{parsedItems.length} selected)
              </h3>
              <p className="text-xs text-gray-400">
                Parser: {parserUsed === 'ai' ? 'AI Smart Extract' : 'Pattern Parser'} • Review or
                edit answers below before importing.
              </p>
            </div>

            <button
              type="button"
              onClick={handleBulkImport}
              disabled={importing || selectedIndices.length === 0}
              className="btn btn-success btn-sm gap-2"
            >
              <Upload size={15} />
              {importing
                ? 'Importing...'
                : `Import ${selectedIndices.length} Questions to Track`}
            </button>
          </div>

          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {parsedItems.map((item, idx) => {
              const isSelected = selectedIndices.includes(idx);
              const missingAnswer =
                item.kind === 'MCQ'
                  ? !item.correctAnswer || item.correctAnswer.length === 0
                  : item.visibleTestCases?.every((v) => !v.output) &&
                    item.hiddenTestCases?.every((h) => !h.output);

              return (
                <div
                  key={idx}
                  className={`rounded-xl border p-4 space-y-3 transition-colors ${
                    isSelected
                      ? 'bg-slate-900/80 border-white/25'
                      : 'bg-slate-900/30 border-white/10 opacity-60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(idx)}
                        className="accent-emerald-400"
                      />
                      <span
                        className={`px-2 py-0.5 rounded ${
                          item.kind === 'MCQ'
                            ? 'bg-blue-500/20 text-blue-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        #{idx + 1} {item.kind}
                      </span>
                      {missingAnswer ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                          <AlertTriangle size={12} /> Needs Answer / Output
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                          <CheckCircle2 size={12} /> Ready
                        </span>
                      )}
                    </label>

                    <div className="flex items-center gap-2 text-xs">
                      <select
                        value={item.difficulty || 'Basic'}
                        onChange={(e) =>
                          updateItem(idx, (cur) => ({ ...cur, difficulty: e.target.value }))
                        }
                        className="px-2 py-1 rounded bg-slate-800 border border-white/15 text-white"
                      >
                        {['Basic', 'Easy', 'Medium', 'Hard'].map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        value={item.points || 10}
                        onChange={(e) =>
                          updateItem(idx, (cur) => ({ ...cur, points: Number(e.target.value) || 10 }))
                        }
                        className="w-16 px-2 py-1 rounded bg-slate-800 border border-white/15 text-white"
                        title="Points"
                      />
                    </div>
                  </div>

                  {item.kind === 'MCQ' ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={item.question}
                        onChange={(e) =>
                          updateItem(idx, (cur) => ({ ...cur, question: e.target.value }))
                        }
                        className="w-full px-3 py-1.5 rounded bg-slate-800/80 border border-white/15 text-sm text-white"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(item.options || []).map((opt, optIdx) => {
                          const checked = (item.correctAnswer || []).includes(optIdx);
                          return (
                            <div
                              key={optIdx}
                              className={`flex items-center gap-2 px-2.5 py-1.5 rounded border text-xs ${
                                checked
                                  ? 'border-emerald-400 bg-emerald-500/15'
                                  : 'border-white/15 bg-slate-800/60'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  updateItem(idx, (cur) => {
                                    const exists = (cur.correctAnswer || []).includes(optIdx);
                                    const nextAns = exists
                                      ? cur.correctAnswer.filter((a) => a !== optIdx)
                                      : [...(cur.correctAnswer || []), optIdx];
                                    return {
                                      ...cur,
                                      correctAnswer: nextAns,
                                      questionType:
                                        nextAns.length > 1 ? 'Multi Select' : 'Single Select',
                                    };
                                  })
                                }
                                className="accent-emerald-400 cursor-pointer"
                                title="Mark correct"
                              />
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) =>
                                  updateItem(idx, (cur) => {
                                    const nextOpts = [...(cur.options || [])];
                                    nextOpts[optIdx] = e.target.value;
                                    return { ...cur, options: nextOpts };
                                  })
                                }
                                className="w-full bg-transparent text-white focus:outline-none"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 text-xs">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          updateItem(idx, (cur) => ({ ...cur, title: e.target.value }))
                        }
                        placeholder="Problem Title"
                        className="w-full px-3 py-1.5 rounded bg-slate-800/80 border border-white/15 text-sm font-semibold text-white"
                      />
                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) =>
                          updateItem(idx, (cur) => ({ ...cur, description: e.target.value }))
                        }
                        placeholder="Description"
                        className="w-full px-3 py-1.5 rounded bg-slate-800/80 border border-white/15 text-white"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={item.visibleTestCases?.[0]?.input || ''}
                          onChange={(e) =>
                            updateItem(idx, (cur) => {
                              const nextVis = [...(cur.visibleTestCases || [{ input: '', output: '' }])];
                              nextVis[0] = { ...nextVis[0], input: e.target.value };
                              return { ...cur, visibleTestCases: nextVis };
                            })
                          }
                          placeholder="Sample Input"
                          className="px-2.5 py-1.5 rounded bg-slate-800/80 border border-white/15 text-white"
                        />
                        <input
                          type="text"
                          value={item.visibleTestCases?.[0]?.output || ''}
                          onChange={(e) =>
                            updateItem(idx, (cur) => {
                              const nextVis = [...(cur.visibleTestCases || [{ input: '', output: '' }])];
                              nextVis[0] = { ...nextVis[0], output: e.target.value };
                              return { ...cur, visibleTestCases: nextVis };
                            })
                          }
                          placeholder="Expected Sample Output *"
                          className="px-2.5 py-1.5 rounded bg-slate-800/80 border border-white/15 text-white"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackPdfImportPanel;
