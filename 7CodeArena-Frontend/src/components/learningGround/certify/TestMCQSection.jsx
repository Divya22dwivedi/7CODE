import { CheckSquare, Square, CircleDot, Circle } from 'lucide-react';

const TestMCQSection = ({ questionItem, questionNumber, onChangeAnswer }) => {
  const isMulti = questionItem.questionType === 'Multi Select';
  const selected = questionItem.selectedOptions || [];

  const handleToggleOption = (idx) => {
    if (isMulti) {
      const next = selected.includes(idx)
        ? selected.filter((i) => i !== idx)
        : [...selected, idx];
      onChangeAnswer(questionItem.questionId, next);
    } else {
      onChangeAnswer(questionItem.questionId, [idx]);
    }
  };

  return (
    <div className="bg-[#111622] border border-gray-800 rounded-2xl p-6 md:p-8 text-gray-100">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <span className="text-xs font-mono uppercase tracking-wider text-blue-400">
          MCQ #{questionNumber} • {questionItem.questionType}
        </span>
        <div className="flex items-center gap-2 text-xs">
          {questionItem.category && (
            <span className="px-2.5 py-0.5 rounded bg-gray-800 text-gray-300">
              {questionItem.category}
            </span>
          )}
          <span className="px-2.5 py-0.5 rounded bg-blue-500/15 text-blue-300">
            {questionItem.points} pts
          </span>
        </div>
      </div>

      <h2 className="text-lg md:text-xl font-semibold text-white leading-relaxed mb-6 whitespace-pre-wrap">
        {questionItem.question}
      </h2>

      <div className="space-y-3">
        {(questionItem.options || []).map((optionText, idx) => {
          const isSelected = selected.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleToggleOption(idx)}
              className={`w-full text-left flex items-center gap-3.5 p-4 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'border-blue-500 bg-blue-500/15 text-white'
                  : 'border-gray-800 bg-[#161c2c] text-gray-300 hover:border-gray-600'
              }`}
            >
              <span className={isSelected ? 'text-blue-400 shrink-0' : 'text-gray-500 shrink-0'}>
                {isMulti ? (
                  isSelected ? <CheckSquare size={19} /> : <Square size={19} />
                ) : isSelected ? (
                  <CircleDot size={19} />
                ) : (
                  <Circle size={19} />
                )}
              </span>
              <span className="text-sm md:text-base">{optionText}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TestMCQSection;
