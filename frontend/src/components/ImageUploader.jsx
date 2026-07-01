import { useRef, useCallback } from 'react';

export default function ImageUploader({ files, onUpload, onRemove, maxFiles = 6 }) {
  const inputRef = useRef(null);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files).filter(f =>
      f.type.startsWith('image/')
    );
    if (dropped.length > 0) {
      onUpload(dropped.slice(0, maxFiles - files.length));
    }
  }, [files.length, maxFiles, onUpload]);

  const handleSelect = useCallback((e) => {
    const selected = Array.from(e.target.files).filter(f =>
      f.type.startsWith('image/')
    );
    if (selected.length > 0) {
      onUpload(selected.slice(0, maxFiles - files.length));
    }
    e.target.value = '';
  }, [files.length, maxFiles, onUpload]);

  const slots = Array.from({ length: maxFiles }, (_, i) => files[i] || null);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-800">商品图片</span>
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {files.length}/{maxFiles}
          </span>
        </div>
      </div>

      <div
        className="grid grid-cols-3 gap-3"
        onDragOver={e => e.preventDefault()}
        onDrop={handleDrop}
      >
        {slots.map((slot, i) => (
          <div
            key={i}
            className={`relative aspect-square rounded-xl overflow-hidden transition-all duration-200 ${
              slot
                ? 'border border-gray-200 shadow-sm hover:shadow-md'
                : 'border-2 border-dashed border-gray-200 cursor-pointer hover:border-blue-400 hover:bg-blue-50/30'
            }`}
            onClick={() => !slot && inputRef.current?.click()}
          >
            {slot ? (
              <>
                <img
                  src={slot.preview}
                  alt=""
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(i);
                    }}
                    className="absolute top-2 right-2 w-6 h-6 bg-white/90 text-gray-600 rounded-full text-xs flex items-center justify-center hover:bg-white hover:text-red-500 transition-colors shadow-sm"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <svg className="w-6 h-6 text-gray-300 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                </svg>
                {i === 0 && (
                  <span className="text-xs text-gray-400">点击上传</span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleSelect}
      />
      <p className="text-xs text-gray-400 mt-3 text-center">
        仅上传必要的商品视角图（SKU图片）
      </p>
    </div>
  );
}
