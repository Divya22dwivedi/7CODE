export default function SubmitResultTab({
  submitting,
  submitResult,
}) {
  return (
    <div className="flex-1 p-4 overflow-y-auto bg-base-100">
                  <h3 className="font-semibold mb-4">Submission Result</h3>

                  {submitting ? (
                    <div className="flex flex-col items-center justify-center py-10">
                      <span className="loading loading-spinner loading-lg"></span>
                      <p className="mt-2 text-sm">Judging your code...</p>
                    </div>
                  ) : submitResult ? (
                    <div className="space-y-4">
                      {/* SUMMARY */}
                      <div
                        className={`alert ${submitResult.accepted ? "alert-success" : "alert-error"}`}
                      >
                        <div className="w-full">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-lg">
                              {submitResult.accepted
                                ? "🎉 Accepted"
                                : `❌ ${submitResult.error || "Submission Error"}`}
                            </h4>

                            {/* 🥇 FIRST SOLVER BADGE */}
                            {submitResult.firstAcceptedBy && (
                              <span className="badge badge-warning badge-sm">
                                🥇 First Solver
                              </span>
                            )}
                          </div>

                          <div className="text-sm mt-1">
                            Passed: {submitResult.passedTestCases}/
                            {submitResult.totalTestCases} |{" "}
                            <span>
                              Runtime:{" "}
                              {submitResult.runtime
                                ? `${Number(submitResult.runtime).toFixed(3)}s`
                                : "N/A"}
                            </span>{" "}
                            |{" "}
                            <span>
                              Memory:{" "}
                              {submitResult.memory
                                ? `${submitResult.memory} KB`
                                : "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* METRICS CARD */}
                      <div className="bg-base-200 p-4 rounded-lg border border-base-300">
                        <div className="flex justify-between items-center mb-4">
                          <span className="font-bold text-sm uppercase tracking-wider opacity-70">
                            Metrics
                          </span>

                          <span
                            className={`badge ${submitResult.accepted ? "badge-success" : "badge-error"} badge-sm`}
                          >
                            {submitResult.accepted ? "Accepted" : "Rejected"}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                          <div className="bg-base-300 p-3 rounded">
                            <strong className="block opacity-50 mb-1">
                              Runtime
                            </strong>
                            <span className="text-sm">
                              {submitResult.runtime
                                ? `${submitResult.runtime} s`
                                : "N/A"}
                            </span>
                          </div>

                          <div className="bg-base-300 p-3 rounded">
                            <strong className="block opacity-50 mb-1">
                              Memory
                            </strong>
                            <span className="text-sm">
                              {submitResult.memory
                                ? `${submitResult.memory} KB`
                                : "N/A"}
                            </span>
                          </div>
                        </div>

                        {/* ERROR SECTION */}
                        {!submitResult.accepted && submitResult.error && (
                          <div className="mt-4 text-error bg-red-900/10 p-3 rounded font-mono text-xs">
                            <strong className="block mb-1">
                              Error Detail:
                            </strong>
                            <pre className="whitespace-pre-wrap">
                              {submitResult.error}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-500 italic">
                      Click "Submit" to evaluate your solution against all test
                      cases.
                    </div>
                  )}
                </div>
  );
}