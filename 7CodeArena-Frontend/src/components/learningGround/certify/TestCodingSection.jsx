import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Play, CheckCircle2, XCircle, Terminal } from 'lucide-react';
import axiosClient from '../../../utils/axiosClient';
import toast from 'react-hot-toast';

const getMonacoLang = (lang = '') => {
  const lower = lang.toLowerCase();
  if (lower === 'c++' || lower === 'cpp') return 'cpp';
  if (lower === 'js' || lower === 'javascript') return 'javascript';
  return lower || 'javascript';
};

const TestCodingSection = ({
  attemptId,
  problemItem,
  questionNumber,
  onCodeChange,
  onLanguageChange,
}) => {
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState(null);

  const languages = problemItem.allowedLanguages?.length
    ? problemItem.allowedLanguages
    : ['javascript', 'cpp', 'java', 'python'];

  const handleSelectLanguage = (newLang) => {
    const starterObj = problemItem.startCode?.find(
      (sc) => sc.language?.toLowerCase() === newLang.toLowerCase()
    );
    onLanguageChange(problemItem.problemId, newLang, starterObj?.initialCode);
    setRunResult(null);
  };

  const handleRunSample = async () => {
    if (!problemItem.code?.trim()) {
      toast.error('Write some code before running sample tests.');
      return;
    }

    setRunning(true);
    setRunResult(null);
    try {
      const { data } = await axiosClient.post(`/certify/attempt/${attemptId}/run-code`, {
        problemId: problemItem.problemId,
        code: problemItem.code,
        language: problemItem.language,
      });
      setRunResult(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to run sample code');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Left: Problem Statement */}
      <div className="bg-[#111622] border border-gray-800 rounded-2xl p-6 text-gray-200 space-y-5 max-h-[75vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Coding Problem #{questionNumber}
          </span>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded bg-gray-800 text-gray-300">
              {problemItem.difficulty}
            </span>
            <span className="px-2.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
              {problemItem.points} pts
            </span>
          </div>
        </div>

        <h2 className="text-xl font-bold text-white">{problemItem.title}</h2>

        <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
          {problemItem.description}
        </div>

        {problemItem.constraints && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
              Constraints
            </h3>
            <pre className="bg-[#0b0f18] border border-gray-800 rounded-lg p-3 text-xs text-gray-300 whitespace-pre-wrap">
              {problemItem.constraints}
            </pre>
          </div>
        )}

        {problemItem.visibleTestCases?.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Sample Test Cases
            </h3>
            {problemItem.visibleTestCases.map((tc, idx) => (
              <div
                key={idx}
                className="bg-[#0b0f18] border border-gray-800 rounded-lg p-3 text-xs space-y-1.5"
              >
                <div>
                  <span className="text-gray-400 font-semibold">Input:</span>{' '}
                  <code className="text-blue-300">{tc.input}</code>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold">Expected Output:</span>{' '}
                  <code className="text-emerald-300">{tc.output}</code>
                </div>
                {tc.explanation && (
                  <div className="text-gray-400">Explanation: {tc.explanation}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: Monaco Editor + Sample Runner */}
      <div className="bg-[#111622] border border-gray-800 rounded-2xl flex flex-col overflow-hidden min-h-[520px]">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-800 bg-[#0d1117]">
          <select
            value={problemItem.language}
            onChange={(e) => handleSelectLanguage(e.target.value)}
            className="bg-gray-800 text-gray-200 text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-700 focus:outline-none"
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang.toUpperCase()}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleRunSample}
            disabled={running}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg cursor-pointer"
          >
            <Play size={14} />
            {running ? 'Running...' : 'Run Sample Tests'}
          </button>
        </div>

        <div className="flex-1 min-h-[340px]">
          <Editor
            height="100%"
            minHeight="340px"
            language={getMonacoLang(problemItem.language)}
            value={problemItem.code || ''}
            onChange={(val) => onCodeChange(problemItem.problemId, val ?? '')}
            theme="vs-dark"
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              wordWrap: 'on',
            }}
          />
        </div>

        {runResult && (
          <div className="border-t border-gray-800 bg-[#0b0f18] p-4 max-h-48 overflow-y-auto space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold">
              <Terminal size={14} className="text-gray-400" />
              <span className={runResult.success ? 'text-emerald-400' : 'text-red-400'}>
                {runResult.success
                  ? 'All Sample Test Cases Passed!'
                  : 'Some Sample Test Cases Failed'}
              </span>
            </div>

            {(runResult.testCases || []).map((tc) => (
              <div
                key={tc.testCase}
                className="text-xs bg-[#111622] border border-gray-800 rounded p-2.5 flex items-start justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold text-gray-200 flex items-center gap-1.5">
                    {tc.passed ? (
                      <CheckCircle2 size={14} className="text-emerald-400" />
                    ) : (
                      <XCircle size={14} className="text-red-400" />
                    )}
                    Case #{tc.testCase}
                  </div>
                  <div className="text-gray-400">
                    Output: <code className="text-gray-200">{tc.actualOutput || '(empty)'}</code>
                  </div>
                  {tc.error && <div className="text-red-400">{tc.error}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TestCodingSection;
