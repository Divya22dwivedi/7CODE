import Editor from "@monaco-editor/react";

export default function CodeEditorPanel({
  activeRightTab,
  selectedLanguage,
  handleLanguageChange,
  code,
  handleEditorChange,
  handleEditorDidMount,
  getLanguageForMonaco,
  running,
  submitting,
  handleRun,
  handleSubmitCode,
}) {
  return (
    <div className="flex-1 flex flex-col h-full">
                  {/* Monaco Editor */}
                  <div className="h-[70%] min-h-0 min-w-0 m-2">
                    <Editor
                      key={activeRightTab}
                      height="100%"
                      width="100%"
                      language={getLanguageForMonaco(selectedLanguage)}
                      value={code}
                      onChange={handleEditorChange}
                      onMount={handleEditorDidMount}
                      theme="vs-dark"
                      options={{
                        fontSize: 14,
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        tabSize: 2,
                        insertSpaces: true,
                        wordWrap: "on",
                        lineNumbers: "on",
                        glyphMargin: false,
                        folding: true,
                        lineDecorationsWidth: 10,
                        lineNumbersMinChars: 3,
                        renderLineHighlight: "line",
                        selectOnLineNumbers: true,
                        roundedSelection: false,
                        readOnly: false,
                        cursorStyle: "line",
                        mouseWheelZoom: true,
                      }}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="p-4 border-t border-base-300 flex justify-end">
                    <div className="flex gap-2">
                      <button
                        className={`btn btn-outline btn-sm ${running ? "loading" : ""}`}
                        onClick={handleRun}
                        disabled={running}
                        title="Run (Ctrl + Enter)"
                      >
                        Run
                      </button>

                      <button
                        className={`btn btn-primary btn-sm ${submitting ? "loading" : ""}`}
                        onClick={handleSubmitCode}
                        disabled={submitting}
                        title="Submit (Ctrl + Shift + Enter)"
                      >
                        Submit
                      </button>
                    </div>
                  </div>
                </div>
  );
}