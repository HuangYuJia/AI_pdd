import ImageUploader from './ImageUploader';
import DropdownSelect from './DropdownSelect';

const TABS = [
  { value: 'main', label: '主图' },
  { value: 'detail', label: '详情图' },
  { value: 'ad', label: '广告图', badge: '新' },
];

const PLATFORMS = [
  { value: 'smart_match', label: '智能匹配' },
  { value: 'pinduoduo', label: '拼多多' },
  { value: 'taobao', label: '淘宝' },
  { value: 'douyin', label: '抖音' },
  { value: 'jd', label: '京东' },
];

const LANGUAGES = [
  { value: 'no-text', label: '无文字（纯视觉）' },
  { value: 'zh-CN', label: '中文' },
  { value: 'en-US', label: '英文' },
];

const MODELS = [
  { value: 'sdxl', label: 'Stable Diffusion XL' },
];

const ASPECT_RATIOS = [
  { value: '3:4', label: '3:4 竖版' },
  { value: '4:3', label: '4:3 横版' },
  { value: '1:1', label: '1:1 方形' },
  { value: '16:9', label: '16:9 宽屏' },
  { value: '9:16', label: '9:16 竖屏' },
];

const RESOLUTIONS = [
  { value: '1K', label: '1K (1024px)' },
  { value: '2K', label: '2K (2048px)' },
  { value: '4K', label: '4K (4096px)' },
];

const COUNTS = [
  { value: 1, label: '1 张' },
  { value: 2, label: '2 张' },
  { value: 3, label: '3 张' },
  { value: 4, label: '4 张' },
];

export default function InputPanel({
  settings, setSettings,
  uploadedFiles, onUpload, onRemove,
  onAnalyze, loading, step
}) {
  const update = (key, val) => setSettings(prev => ({ ...prev, [key]: val }));

  return (
    <div className="w-1/3 min-w-0 bg-gray-50 flex flex-col overflow-hidden p-4 gap-4">
      {/* Product Image Box */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <ImageUploader
          files={uploadedFiles}
          onUpload={onUpload}
          onRemove={onRemove}
        />
      </div>

      {/* Settings Box */}
      <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm overflow-y-auto">
        {/* Tabs */}
        <div className="px-4 pt-4 pb-0">
          <div className="flex bg-gray-100 p-1 rounded-xl">
            {TABS.map(tab => (
              <button
                key={tab.value}
                onClick={() => update('imageType', tab.value)}
                className={`flex-1 px-4 py-2.5 text-sm rounded-lg font-medium transition-all relative ${
                  settings.imageType === tab.value
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
                {tab.badge && (
                  <span className="absolute -top-1.5 -right-1 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold shadow-sm">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Settings */}
        <div className="p-4">
          <DropdownSelect
            label="目标平台"
            value={settings.platform}
            onChange={v => update('platform', v)}
            options={PLATFORMS}
          />

          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700">详细需求</label>
              <button
                className="text-xs text-blue-500 hover:text-blue-600 font-medium flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors"
                onClick={() => {}}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                AI撰写
              </button>
            </div>
            <textarea
              value={settings.requirements}
              onChange={e => update('requirements', e.target.value)}
              placeholder="描述生成需求..."
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-700 h-24 resize-none focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-all placeholder:text-gray-400"
            />
            <p className="text-xs text-gray-400 mt-2 ml-1">
              建议：产品名称、核心卖点、使用场景、目标受众
            </p>
          </div>

          <DropdownSelect
            label="目标语言"
            value={settings.language}
            onChange={v => update('language', v)}
            options={LANGUAGES}
          />

          <DropdownSelect
            label="模型"
            value={settings.model}
            onChange={v => update('model', v)}
            options={MODELS}
          />

          <div className="grid grid-cols-2 gap-4">
            <DropdownSelect
              label="画面比例"
              value={settings.aspectRatio}
              onChange={v => update('aspectRatio', v)}
              options={ASPECT_RATIOS}
            />

          </div>
          <div className="grid grid-cols-2 gap-4">
            <DropdownSelect
              label="分辨率"
              value={settings.resolution}
              onChange={v => update('resolution', v)}
              options={RESOLUTIONS}
            />
            <DropdownSelect
              label="图片数量"
              value={settings.count}
              onChange={v => update('count', parseInt(v))}
              options={COUNTS}
            />
          </div>

          {/* Strength Slider */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-gray-700">创意自由度</label>
              <span className="text-sm text-gray-500 font-mono">{settings.strength}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="0.95"
              step="0.05"
              value={settings.strength}
              onChange={e => update('strength', parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-800"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>贴近原图</span>
              <span>更多创意</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={onAnalyze}
            disabled={loading || uploadedFiles.length === 0 || step > 0}
            className="w-full bg-gradient-to-r from-gray-800 to-gray-900 text-white py-3 rounded-xl font-medium hover:from-gray-700 hover:to-gray-800 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed transition-all shadow-lg shadow-gray-900/10 flex items-center justify-center gap-2.5"
          >
            {loading && step === 1 ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                分析中...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                分析商品
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
