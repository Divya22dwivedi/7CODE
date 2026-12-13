import CodeEditorPanel from "./CodeEditorPanel";
import TestcaseTab from "./TestcaseTab";
import SubmitResultTab from "./SubmitResultTab";

export default function RightPanel(props) {
  const {
    activeRightTab,
    setActiveRightTab,
    selectedLanguage,
    handleLanguageChange,
  } = props;

  return (
    <div className="flex flex-col min-h-0 overflow-hidden">
      {/* TABS */}
      <div className="tabs tabs-bordered bg-base-200 px-4 flex gap-2">
              <div
  role="button"
  tabIndex={0}
  className={`tab transition-all duration-200 ${
    activeRightTab === "code"
      ? "bg-base-100 border border-base-300 shadow-sm rounded-t-md"
      : ""
  }`}
  onClick={() => {
    if (activeRightTab !== "code") {
      setActiveRightTab("code");
    }
  }}
>
  <div
    className="dropdown dropdown-bottom"
    onMouseDown={(e) => {
      if (activeRightTab !== "code") {
        e.preventDefault();
      }
    }}
  >
    <label
      tabIndex={activeRightTab === "code" ? 0 : -1}
      className="cursor-pointer flex items-center gap-2"
    >
      {selectedLanguage === "cpp" ? "C++" : "Java"}

      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 9l-7 7-7-7"
        />
      </svg>
    </label>

    <ul
      tabIndex={0}
      className="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-32 z-[100]"
    >
      <li>
        <button
          onClick={() => {
            handleLanguageChange("cpp");
            document.activeElement?.blur();
          }}
        >
          C++
        </button>
      </li>

      <li>
        <button
          onClick={() => {
            handleLanguageChange("java");
            document.activeElement?.blur();
          }}
        >
          Java
        </button>
      </li>
    </ul>
  </div>
</div>

              <button
                className={`tab transition-all duration-200 ${
                  activeRightTab === "testcase"
                    ? "bg-base-100 border border-base-300 shadow-sm rounded-t-md"
                    : ""
                }`}
                onClick={() => setActiveRightTab("testcase")}
              >
                Testcase/TestResult
              </button>

              <button
                className={`tab transition-all duration-200 ${
                  activeRightTab === "result"
                    ? "bg-base-100 border border-base-300 shadow-sm rounded-t-md"
                    : ""
                }`}
                onClick={() => setActiveRightTab("result")}
              >
                SubmitResult
              </button>
            </div>

      {/* CONTENT */}
      <div className="flex-1 flex flex-col">
        {activeRightTab === "code" && (
          <CodeEditorPanel {...props} />
        )}

        {activeRightTab === "testcase" && (
          <TestcaseTab {...props} />
        )}

        {activeRightTab === "result" && (
          <SubmitResultTab {...props} />
        )}
      </div>
    </div>
  );
}