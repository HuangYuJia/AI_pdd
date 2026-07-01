const STEPS = ['输入', '分析中', '确认方案', '生成中', '完成'];

export default function StepFlow({ currentStep }) {
  return (
    <div className="bg-gradient-to-b from-gray-50 to-white border-b border-gray-100 px-8 py-5">
      <div className="flex items-center justify-center">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className="relative">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                    i < currentStep
                      ? 'bg-gradient-to-br from-green-400 to-green-500 text-white shadow-md shadow-green-500/30'
                      : i === currentStep
                      ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30 ring-4 ring-blue-100'
                      : 'bg-white text-gray-400 border-2 border-gray-200 shadow-sm'
                  }`}
                >
                  {i < currentStep ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span>{i + 1}</span>
                  )}
                </div>
                {i === currentStep && (
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                )}
              </div>
              <span
                className={`text-xs mt-2.5 font-medium transition-colors ${
                  i < currentStep
                    ? 'text-green-600'
                    : i === currentStep
                    ? 'text-blue-600'
                    : 'text-gray-400'
                }`}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="w-16 h-0.5 mx-3 mb-6 rounded-full overflow-hidden bg-gray-200">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    i < currentStep ? 'bg-gradient-to-r from-green-400 to-green-500 w-full' : 'w-0'
                  }`}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
