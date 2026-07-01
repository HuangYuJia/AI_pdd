export default function ResultPanel({ step, analysis, generatedImages, progress, message, onGenerate, onReset, loading }) {
  return (
    <div className="w-2/3 bg-gray-50 flex flex-col overflow-hidden p-4">
      <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">生成结果</h2>
          <p className="text-xs text-gray-400 mt-1">
            {message || '上传商品图片并点击分析开始'}
          </p>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Empty State */}
          {step === 0 && !analysis && (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="relative mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-3xl flex items-center justify-center shadow-inner">
                  <svg className="w-10 h-10 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-md">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                </div>
              </div>
              <p className="text-base font-medium text-gray-500 mb-2">上传商品图片并填写需求，然后点击</p>
              <p className="text-base font-medium text-gray-500">"分析商品"开始</p>
            </div>
          )}

          {/* Analyzing State */}
          {step === 1 && (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="relative mb-6">
                <div className="w-16 h-16 border-4 border-blue-100 rounded-full">
                  <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full animate-spin"></div>
                </div>
              </div>
              <p className="text-base font-medium text-gray-700 mb-2">正在分析商品特征...</p>
              <p className="text-sm text-gray-400">AI视觉模型分析中，请稍候</p>
            </div>
          )}

          {/* Analysis Result */}
          {step === 2 && analysis && (
            <div className="space-y-5">
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 bg-green-100 rounded-xl flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-800">商品分析结果</h3>
                </div>
                <div className="space-y-3 text-sm">
                  {analysis.product_name && (
                    <div className="flex items-start gap-3">
                      <span className="text-gray-400 w-16 flex-shrink-0 text-right">名称</span>
                      <span className="text-gray-700 font-medium">{analysis.product_name}</span>
                    </div>
                  )}
                  {analysis.category && (
                    <div className="flex items-start gap-3">
                      <span className="text-gray-400 w-16 flex-shrink-0 text-right">类别</span>
                      <span className="text-gray-700">{analysis.category}</span>
                    </div>
                  )}
                  {analysis.colors?.length > 0 && (
                    <div className="flex items-start gap-3">
                      <span className="text-gray-400 w-16 flex-shrink-0 text-right">颜色</span>
                      <div className="flex gap-1.5 flex-wrap">
                        {analysis.colors.map((c, i) => (
                          <span key={i} className="bg-white text-gray-600 px-2.5 py-0.5 rounded-lg text-xs border border-gray-200">{c}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {analysis.materials?.length > 0 && (
                    <div className="flex items-start gap-3">
                      <span className="text-gray-400 w-16 flex-shrink-0 text-right">材质</span>
                      <span className="text-gray-700">{analysis.materials.join('、')}</span>
                    </div>
                  )}
                  {analysis.style && (
                    <div className="flex items-start gap-3">
                      <span className="text-gray-400 w-16 flex-shrink-0 text-right">风格</span>
                      <span className="text-gray-700">{analysis.style}</span>
                    </div>
                  )}
                  {analysis.selling_points?.length > 0 && (
                    <div className="flex items-start gap-3">
                      <span className="text-gray-400 w-16 flex-shrink-0 text-right">卖点</span>
                      <div className="flex gap-1.5 flex-wrap">
                        {analysis.selling_points.map((s, i) => (
                          <span key={i} className="bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-lg text-xs">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center">
                    <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-800">生成提示词</h3>
                </div>
                <p className="text-sm text-gray-500 bg-white p-4 rounded-xl leading-relaxed border border-gray-200">{analysis.sd_prompt || '（提示词为空，请检查 Ollama 服务是否正常运行）'}</p>
              </div>

              <button
                onClick={onGenerate}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-4 rounded-xl font-medium hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2.5"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                确认生成
              </button>
            </div>
          )}

          {/* Generating State */}
          {step === 3 && (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="relative mb-6">
                <div className="w-24 h-24 border-4 border-blue-100 rounded-full">
                  <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full animate-spin"></div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-blue-600">
                    {progress.percent}%
                  </span>
                </div>
              </div>
              <p className="text-base font-medium text-gray-700 mb-2">{message}</p>
              {progress.total > 0 && (
                <div className="w-64 mt-3">
                  <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-400 h-3 rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-xs text-gray-400">
                      图片 {progress.current}/{progress.total}
                    </span>
                    <span className="text-xs text-gray-400">
                      步骤 {progress.step}/{progress.totalSteps}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Complete State */}
          {step === 4 && generatedImages.length > 0 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-xl flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-800">生成结果</h3>
                  <span className="text-sm text-gray-400">({generatedImages.length} 张图片)</span>
                </div>
                <button
                  onClick={onReset}
                  className="text-sm text-blue-500 hover:text-blue-600 font-medium flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  重新生成
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {generatedImages.map((img, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl overflow-hidden border border-gray-200 hover:shadow-lg transition-all duration-200 group">
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <img
                        src={img.path}
                        alt={`Generated ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6">
                        <a
                          href={img.path}
                          download
                          className="bg-white text-gray-800 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 shadow-lg"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          下载
                        </a>
                      </div>
                    </div>
                    <div className="p-3 flex items-center justify-between">
                      <span className="text-xs text-gray-400">Seed: {img.seed}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
