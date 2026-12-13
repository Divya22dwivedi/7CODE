export default function TestcaseTab({
  running,
  runResult,
  problem,
  getBadge,
}) {
  return (
    <div className="flex-1 p-4 overflow-y-auto bg-base-100">
                  <h3 className="font-semibold mb-4">Test Results</h3>

                  {/* SUMMARY (only when run exists) */}
                  {running ? (
                    <div className="flex flex-col items-center justify-center py-10">
                      <span className="loading loading-spinner loading-lg"></span>
                      <p className="mt-2 text-sm">Running your code...</p>
                    </div>
                  ) : runResult ? (
                    <div className="space-y-4 mb-4">
                      <div
                        className={`alert ${runResult.success ? "alert-success" : "alert-error"}`}
                      >
                        <div>
                          <h4 className="font-bold text-lg">
                            {runResult.passedTestCases ===
                            runResult.totalTestCases
                              ? "🎉 All test cases passed!"
                              : "❌ Error"}
                          </h4>

                          <div className="text-sm mt-1">
                            Passed: {runResult.passedTestCases}/
                            {runResult.totalTestCases} | Runtime:{" "}
                            {runResult.runtime
                              ? Number(runResult.runtime).toFixed(6)
                              : "N/A"}{" "}
                            sec
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-500 italic mt-4">
                      Click "Run" to see execution results.
                    </div>
                  )}

                  {/* TEST CASES (ALWAYS SHOW) */}
                  <div className="space-y-2">
                    {problem?.visibleTestCases?.map((tc, i) => {
                      const result = runResult?.testCases?.[i];

                      const isPassed = result?.passed;

                      const badge = result
                        ? getBadge(runResult, result)
                        : {
                            className: "opacity-50",
                            icon: "⏳",
                            text: "Not Run",
                          };

                      return (
                        <div
                          key={i}
                          className="bg-base-200 p-3 rounded-lg border border-base-300"
                        >
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-bold text-sm">
                              Case {i + 1}
                            </span>

                            {/* status only if run happened */}
                            {runResult && (
                              <span
                                className={`text-xs px-2 py-1 rounded border font-semibold flex items-center gap-1 ${badge.className}`}
                              >
                                <span>{badge.icon}</span>
                                <span>{badge.text}</span>
                              </span>
                            )}
                          </div>

                          <div className="space-y-2 text-xs font-mono">
                            <div>
                              <strong className="opacity-70">📥 Input:</strong>{" "}
                              {tc.input}
                            </div>

                            <div>
                              <strong className="opacity-70">
                                🎯 Expected:
                              </strong>{" "}
                              {tc.output}
                            </div>

                            {runResult &&
                              (result?.compile_output ? (
                                <div className="text-error bg-red-900/10 p-2 rounded">
                                  <strong>⚠ Compile Error:</strong>
                                  <pre className="whitespace-pre-wrap mt-1">
                                    {result.compile_output}
                                  </pre>
                                </div>
                              ) : (
                                <div>
                                  <strong className="opacity-70">
                                    🧾 Your Output:
                                  </strong>{" "}
                                  <span
                                    className={
                                      isPassed ? "text-success" : "text-error"
                                    }
                                  >
                                    {result?.stdout?.trim() ||
                                      result?.stderr?.trim() ||
                                      " (no output)"}
                                  </span>
                                </div>
                              ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
  );
}