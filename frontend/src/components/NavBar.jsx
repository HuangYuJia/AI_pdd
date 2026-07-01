export default function NavBar() {
  return (
    <header className="bg-white border-b border-gray-100 px-8 py-3 shadow-sm">
      <div className="flex flex-col items-center gap-1">
        <span className="bg-white text-gray-700 text-xs px-4 py-1 rounded-full font-medium border border-gray-200">
          AI 全品类商品图
        </span>
        <div className="flex items-center gap-2">
          <h1 className="text-base font-semibold text-gray-900 tracking-tight">
            一键生成主图 & 详情图 & 广告图
          </h1>
          <span className="text-gray-300">|</span>
          <p className="text-xs text-gray-400">
            AI驱动的电商视觉内容生成器
          </p>
        </div>
      </div>
    </header>
  );
}
