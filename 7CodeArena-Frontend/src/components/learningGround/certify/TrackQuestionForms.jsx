import { useState } from 'react';
import { Plus, Trash2, Save, X } from 'lucide-react';

const LANGUAGES = ['python', 'javascript', 'cpp', 'java'];
const DIFFICULTIES = ['Basic', 'Easy', 'Medium', 'Hard'];

const EMPTY_MCQ = {
  question: '',
  questionType: 'Single Select',
  options: ['', '', '', ''],
  correctAnswer: [0],
  difficulty: 'Basic',
  points: 10,
  explanation: '',
  isActive: true,
};

const EMPTY_CODING = {
  title: '',
  description: '',
  constraints: '',
  allowedLanguages: ['python', 'javascript', 'cpp', 'java'],
  visibleTestCases: [{ input: '', output: '', explanation: '' }],
  hiddenTestCases: [{ input: '', output: '' }],
  starterLanguage: 'python',
  starterCode: '',
  difficulty: 'Easy',
  points: 20,
  isActive: true,
};

const buildMcqInitialState = (editingQuestion) => {
  if (editingQuestion && editingQuestion.kind === 'MCQ') {
    return {
      question: editingQuestion.question || '',
      questionType: editingQuestion.questionType || 'Single Select',
      options:
        editingQuestion.options?.length === 4 ? [...editingQuestion.options] : ['', '', '', ''],
      correctAnswer: editingQuestion.correctAnswer?.length
        ? [...editingQuestion.correctAnswer]
        : [0],
      difficulty: editingQuestion.difficulty || 'Basic',
      points: editingQuestion.points ?? 10,
      explanation: editingQuestion.explanation || '',
      isActive: editingQuestion.isActive !== false,
    };
  }
  return EMPTY_MCQ;
};

export const TrackMCQForm = ({ editingQuestion, saving, onSave, onCancelEdit }) => {
  const [form, setForm] = useState(() => buildMcqInitialState(editingQuestion));

  const handleOptionChange = (idx, value) => {
    setForm((prev) => {
      const nextOpts = [...prev.options];
      nextOpts[idx] = value;
      return { ...prev, options: nextOpts };
    });
  };

  const handleCorrectToggle = (idx) => {
    setForm((prev) => {
      if (prev.questionType === 'Single Select') {
        return { ...prev, correctAnswer: [idx] };
      }
      const exists = prev.correctAnswer.includes(idx);
      const next = exists
        ? prev.correctAnswer.filter((i) => i !== idx)
        : [...prev.correctAnswer, idx];
      return { ...prev, correctAnswer: next };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onSave({
      kind: 'MCQ',
      question: form.question.trim(),
      questionType: form.questionType,
      options: form.options.map((o) => o.trim()),
      correctAnswer: form.correctAnswer,
      difficulty: form.difficulty,
      points: Number(form.points),
      explanation: form.explanation.trim(),
      isActive: form.isActive,
    });
    if (ok && !editingQuestion) {
      setForm(EMPTY_MCQ);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">Question Type</label>
          <select
            value={form.questionType}
            onChange={(e) => {
              const type = e.target.value;
              setForm((prev) => ({
                ...prev,
                questionType: type,
                correctAnswer:
                  type === 'Single Select' && prev.correctAnswer.length > 1
                    ? [prev.correctAnswer[0]]
                    : prev.correctAnswer.length
                    ? prev.correctAnswer
                    : [0],
              }));
            }}
            className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
          >
            <option value="Single Select">Single Select</option>
            <option value="Multi Select">Multi Select</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">Difficulty</label>
          <select
            value={form.difficulty}
            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">Points</label>
          <input
            type="number"
            min={1}
            value={form.points}
            onChange={(e) => setForm({ ...form, points: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-300 mb-1">Question Text *</label>
        <textarea
          rows={3}
          required
          value={form.question}
          onChange={(e) => setForm({ ...form, question: e.target.value })}
          placeholder="e.g. What is the output of print(type([])) in Python?"
          className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-semibold text-gray-300">
          Options * (select the correct answer{form.questionType === 'Multi Select' ? 's' : ''})
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {form.options.map((opt, idx) => {
            const isCorrect = form.correctAnswer.includes(idx);
            return (
              <div
                key={idx}
                className={`flex items-center gap-2.5 p-2.5 rounded-lg border ${
                  isCorrect
                    ? 'border-emerald-400 bg-emerald-500/15'
                    : 'border-white/15 bg-slate-900/60'
                }`}
              >
                <input
                  type={form.questionType === 'Single Select' ? 'radio' : 'checkbox'}
                  name="mcq-correct"
                  checked={isCorrect}
                  onChange={() => handleCorrectToggle(idx)}
                  className="accent-emerald-400 cursor-pointer shrink-0"
                  title="Mark as correct option"
                />
                <input
                  type="text"
                  required
                  value={opt}
                  onChange={(e) => handleOptionChange(idx, e.target.value)}
                  placeholder={`Option ${idx + 1}`}
                  className="w-full bg-transparent text-sm text-white focus:outline-none"
                />
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-300 mb-1">
          Explanation (optional)
        </label>
        <input
          type="text"
          value={form.explanation}
          onChange={(e) => setForm({ ...form, explanation: e.target.value })}
          placeholder="Short reason for the correct answer"
          className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {editingQuestion && (
          <button type="button" onClick={onCancelEdit} className="btn btn-ghost btn-sm gap-1">
            <X size={15} /> Cancel Edit
          </button>
        )}
        <button type="submit" disabled={saving} className="btn btn-success btn-sm gap-2">
          <Save size={15} />
          {saving ? 'Saving...' : editingQuestion ? 'Update MCQ' : 'Add MCQ to Track'}
        </button>
      </div>
    </form>
  );
};

const buildCodingInitialState = (editingQuestion) => {
  if (editingQuestion && editingQuestion.kind === 'CODING') {
    const firstStart = editingQuestion.startCode?.[0];
    return {
      title: editingQuestion.title || '',
      description: editingQuestion.description || '',
      constraints: editingQuestion.constraints || '',
      allowedLanguages: editingQuestion.allowedLanguages?.length
        ? [...editingQuestion.allowedLanguages]
        : ['python', 'javascript', 'cpp', 'java'],
      visibleTestCases: editingQuestion.visibleTestCases?.length
        ? editingQuestion.visibleTestCases.map((t) => ({ ...t }))
        : [{ input: '', output: '', explanation: '' }],
      hiddenTestCases: editingQuestion.hiddenTestCases?.length
        ? editingQuestion.hiddenTestCases.map((t) => ({ ...t }))
        : [{ input: '', output: '' }],
      starterLanguage: firstStart?.language || editingQuestion.allowedLanguages?.[0] || 'python',
      starterCode: firstStart?.initialCode || '',
      difficulty: editingQuestion.difficulty || 'Easy',
      points: editingQuestion.points ?? 20,
      isActive: editingQuestion.isActive !== false,
    };
  }
  return EMPTY_CODING;
};

export const TrackCodingForm = ({ editingQuestion, saving, onSave, onCancelEdit }) => {
  const [form, setForm] = useState(() => buildCodingInitialState(editingQuestion));

  const toggleLanguage = (lang) => {
    setForm((prev) => {
      const exists = prev.allowedLanguages.includes(lang);
      const next = exists
        ? prev.allowedLanguages.filter((l) => l !== lang)
        : [...prev.allowedLanguages, lang];
      return { ...prev, allowedLanguages: next.length ? next : prev.allowedLanguages };
    });
  };

  const updateTestCase = (field, idx, key, value) => {
    setForm((prev) => {
      const next = [...prev[field]];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, [field]: next };
    });
  };

  const addTestCase = (field, emptyItem) => {
    setForm((prev) => ({ ...prev, [field]: [...prev[field], emptyItem] }));
  };

  const removeTestCase = (field, idx) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].length > 1 ? prev[field].filter((_, i) => i !== idx) : prev[field],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onSave({
      kind: 'CODING',
      title: form.title.trim(),
      description: form.description.trim(),
      constraints: form.constraints.trim(),
      allowedLanguages: form.allowedLanguages,
      visibleTestCases: form.visibleTestCases,
      hiddenTestCases: form.hiddenTestCases,
      startCode: form.starterCode.trim()
        ? [{ language: form.starterLanguage, initialCode: form.starterCode }]
        : [],
      difficulty: form.difficulty,
      points: Number(form.points),
      isActive: form.isActive,
    });
    if (ok && !editingQuestion) {
      setForm(EMPTY_CODING);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-1">
          <label className="block text-xs font-semibold text-gray-300 mb-1">Problem Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Reverse a String in Python"
            className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">Difficulty</label>
          <select
            value={form.difficulty}
            onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">Points</label>
          <input
            type="number"
            min={1}
            value={form.points}
            onChange={(e) => setForm({ ...form, points: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-300 mb-1">
          Problem Description *
        </label>
        <textarea
          rows={3}
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Describe input/output format and problem requirements..."
          className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">
            Allowed Languages
          </label>
          <div className="flex flex-wrap gap-2 pt-1">
            {LANGUAGES.map((lang) => {
              const selected = form.allowedLanguages.includes(lang);
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleLanguage(lang)}
                  className={`px-3 py-1 rounded text-xs font-bold border cursor-pointer ${
                    selected
                      ? 'bg-emerald-500 text-white border-emerald-400'
                      : 'bg-slate-900/60 text-gray-300 border-white/20'
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">
            Constraints (optional)
          </label>
          <input
            type="text"
            value={form.constraints}
            onChange={(e) => setForm({ ...form, constraints: e.target.value })}
            placeholder="e.g. 1 <= n <= 10^5"
            className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
          />
        </div>
      </div>

      {/* Visible Test Cases */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-gray-300">Sample Test Cases</label>
          <button
            type="button"
            onClick={() =>
              addTestCase('visibleTestCases', { input: '', output: '', explanation: '' })
            }
            className="btn btn-ghost btn-xs text-cyan-300 gap-1"
          >
            <Plus size={13} /> Add Sample Case
          </button>
        </div>
        {form.visibleTestCases.map((tc, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 md:grid-cols-7 gap-2 bg-slate-900/50 p-2.5 rounded-lg border border-white/10"
          >
            <input
              type="text"
              value={tc.input}
              onChange={(e) => updateTestCase('visibleTestCases', idx, 'input', e.target.value)}
              placeholder="Input"
              className="md:col-span-2 px-2.5 py-1.5 rounded bg-slate-900 border border-white/15 text-xs text-white"
            />
            <input
              type="text"
              value={tc.output}
              onChange={(e) => updateTestCase('visibleTestCases', idx, 'output', e.target.value)}
              placeholder="Expected Output *"
              className="md:col-span-2 px-2.5 py-1.5 rounded bg-slate-900 border border-white/15 text-xs text-white"
            />
            <input
              type="text"
              value={tc.explanation}
              onChange={(e) =>
                updateTestCase('visibleTestCases', idx, 'explanation', e.target.value)
              }
              placeholder="Explanation"
              className="md:col-span-2 px-2.5 py-1.5 rounded bg-slate-900 border border-white/15 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => removeTestCase('visibleTestCases', idx)}
              className="btn btn-ghost btn-xs text-red-400"
              title="Remove case"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Hidden Test Cases */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-gray-300">
            Hidden Evaluation Test Cases
          </label>
          <button
            type="button"
            onClick={() => addTestCase('hiddenTestCases', { input: '', output: '' })}
            className="btn btn-ghost btn-xs text-cyan-300 gap-1"
          >
            <Plus size={13} /> Add Hidden Case
          </button>
        </div>
        {form.hiddenTestCases.map((tc, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-slate-900/50 p-2.5 rounded-lg border border-white/10"
          >
            <input
              type="text"
              value={tc.input}
              onChange={(e) => updateTestCase('hiddenTestCases', idx, 'input', e.target.value)}
              placeholder="Input"
              className="md:col-span-2 px-2.5 py-1.5 rounded bg-slate-900 border border-white/15 text-xs text-white"
            />
            <input
              type="text"
              value={tc.output}
              onChange={(e) => updateTestCase('hiddenTestCases', idx, 'output', e.target.value)}
              placeholder="Expected Output *"
              className="md:col-span-2 px-2.5 py-1.5 rounded bg-slate-900 border border-white/15 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => removeTestCase('hiddenTestCases', idx)}
              className="btn btn-ghost btn-xs text-red-400"
              title="Remove case"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Optional Starter Code */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">
            Starter Language
          </label>
          <select
            value={form.starterLanguage}
            onChange={(e) => setForm({ ...form, starterLanguage: e.target.value })}
            className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
          >
            {form.allowedLanguages.map((l) => (
              <option key={l} value={l}>
                {l.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-gray-300 mb-1">
            Starter Code (optional)
          </label>
          <textarea
            rows={2}
            value={form.starterCode}
            onChange={(e) => setForm({ ...form, starterCode: e.target.value })}
            placeholder="def solve(): ..."
            className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-xs font-mono text-white"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {editingQuestion && (
          <button type="button" onClick={onCancelEdit} className="btn btn-ghost btn-sm gap-1">
            <X size={15} /> Cancel Edit
          </button>
        )}
        <button type="submit" disabled={saving} className="btn btn-success btn-sm gap-2">
          <Save size={15} />
          {saving ? 'Saving...' : editingQuestion ? 'Update Coding Question' : 'Add Coding Question'}
        </button>
      </div>
    </form>
  );
};
