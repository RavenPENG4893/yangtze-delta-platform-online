/**
 * AI 监管助手 - 浮动对话面板
 * 9个场景选择 + 示例问题 + 流式对话 + Markdown渲染 + 复制 + 模块联动
 */
import { useState, useRef, useEffect, useMemo, Fragment } from 'react';
import { useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useAIChat } from '@/hooks/useAIChat';
import { aiScenes } from '@/data/aiPrompts';
import { platformModules } from '@/data/modules';

// 路径 → aiScenes.module 映射
const PATH_MODULE_MAP = {
  '/digital-traffic': 'digital-traffic',
  '/carbon-pollution': 'carbon-pollution',
  '/environment': 'environment',
  '/smart-scene': 'smart-scene',
  '/clue-push': 'clue-push',
  '/smart-office': 'smart-office',
};

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <button
      onClick={handleCopy}
      className="opacity-0 group-hover:opacity-100 absolute top-1.5 right-1.5 p-1 rounded-md bg-white/80 border border-gray-200 text-gray-400 hover:text-gray-600 transition-all"
      title="复制回答"
    >
      {copied ? (
        <svg className="w-3.5 h-3.5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      )}
    </button>
  );
}

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [activeScene, setActiveScene] = useState(null);
  const [input, setInput] = useState('');
  const { messages, loading, sendMessage, stopGeneration, clearMessages } = useAIChat();
  const msgEndRef = useRef(null);
  const inputRef = useRef(null);
  const location = useLocation();

  // 当前模块ID
  const currentModuleId = useMemo(() => {
    for (const [prefix, mod] of Object.entries(PATH_MODULE_MAP)) {
      if (location.pathname.startsWith(prefix)) return mod;
    }
    return null;
  }, [location.pathname]);

  // 场景排序：关联当前模块的排前面
  const sortedScenes = useMemo(() => {
    if (!currentModuleId) return aiScenes;
    const matched = aiScenes.filter(s => s.module === currentModuleId);
    const rest = aiScenes.filter(s => s.module !== currentModuleId);
    return [...matched, ...rest];
  }, [currentModuleId]);

  // 关联当前模块的场景数量（用于分隔线）
  const matchedCount = useMemo(() => {
    if (!currentModuleId) return 0;
    return aiScenes.filter(s => s.module === currentModuleId).length;
  }, [currentModuleId]);

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const getContextData = () => {
    const currentModule = platformModules.find(m => location.pathname.startsWith(m.path));
    return {
      current_module: currentModule?.name || '未知模块',
      current_path: location.pathname,
      current_date: new Date().toISOString().slice(0, 10),
      report_date: new Date().toISOString().slice(0, 10),
    };
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    sendMessage(text, activeScene?.id || '', getContextData());
  };

  const handleExample = (text) => {
    setInput(text);
    inputRef.current?.focus();
  };

  const handleNewChat = () => {
    clearMessages();
    setActiveScene(null);
    setInput('');
  };

  // 当前模块名称
  const currentModuleName = platformModules.find(m => location.pathname.startsWith(m.path))?.name;

  return (
    <>
      {/* 浮动按钮 */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-xl z-50 flex items-center justify-center text-white transition-all hover:scale-105"
        style={{ background: 'linear-gradient(135deg, #0077B6, #023E8A)' }}
        title="AI 监管助手"
      >
        {open ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        )}
      </button>

      {/* 对话面板 */}
      {open && (
        <div className="fixed bottom-24 right-6 w-[460px] h-[640px] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden border border-gray-200">
          {/* 头部 */}
          <div className="px-4 py-3 border-b flex items-center justify-between flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #0077B6, #023E8A)' }}>
            <div className="text-white">
              <div className="text-sm font-bold">AI 监管助手</div>
              <div className="text-[10px] opacity-70">基于移动源排放数据的智能分析</div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={handleNewChat} className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors" title="新对话">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <button onClick={clearMessages} className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors" title="清空对话">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors" title="关闭">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* 场景选择（无消息时显示） */}
          {messages.length === 0 ? (
            <div className="flex-1 overflow-y-auto p-4">
              {currentModuleName && matchedCount > 0 && (
                <div className="text-[10px] text-blue-500 mb-2 font-medium">当前模块「{currentModuleName}」推荐场景</div>
              )}
              <div className="grid grid-cols-3 gap-2">
                {sortedScenes.map((scene, idx) => (
                  <Fragment key={scene.id}>
                    {idx === matchedCount && matchedCount > 0 && (
                      <div className="col-span-3 text-[10px] text-gray-400 mt-1 mb-0">其他场景</div>
                    )}
                    <button
                      onClick={() => setActiveScene(prev => prev?.id === scene.id ? null : scene)}
                      className={`text-left p-2.5 rounded-xl border transition-all hover:shadow-sm ${
                        activeScene?.id === scene.id
                          ? 'border-blue-400 bg-blue-50 shadow-sm'
                          : idx < matchedCount
                            ? 'border-blue-200 bg-blue-50/30 hover:border-blue-300'
                            : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-[11px] font-bold text-gray-800 leading-tight">{scene.name}</div>
                      <div className="text-[9px] text-gray-400 mt-0.5 leading-relaxed line-clamp-2">{scene.desc}</div>
                    </button>
                  </Fragment>
                ))}
              </div>
              {activeScene && (
                <div className="mt-4 p-3 bg-gray-50 rounded-xl">
                  <div className="text-[10px] text-gray-400 mb-2">快速提问：</div>
                  {activeScene.examples.map((ex, i) => (
                    <button
                      key={i}
                      onClick={() => handleExample(ex)}
                      className="block w-full text-left text-xs text-blue-600 hover:text-blue-800 py-1.5 hover:bg-blue-50 rounded px-2 transition-colors"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* 消息列表 */
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* 头像 */}
                  {msg.role === 'user' ? (
                    <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">我</div>
                  ) : (
                    <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, #0077B6, #023E8A)' }}>
                      <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  {/* 气泡 */}
                  {msg.role === 'user' ? (
                    <div className="max-w-[80%] px-3.5 py-2.5 rounded-2xl rounded-tr-sm text-xs leading-relaxed whitespace-pre-wrap break-words bg-blue-600 text-white">
                      {msg.content}
                    </div>
                  ) : (
                    <div className={`group relative max-w-[90%] px-3.5 py-2.5 rounded-2xl rounded-tl-sm text-xs leading-relaxed bg-gray-100 text-gray-800 ${msg.error ? 'bg-red-50 border border-red-200' : ''}`}>
                      {msg.content ? (
                        <>
                          <CopyButton text={msg.content} />
                          <div className="max-w-none">
                            <ReactMarkdown
                              components={{
                                h1: ({children}) => <h1 className="text-sm font-bold mt-3 mb-1.5 text-gray-900">{children}</h1>,
                                h2: ({children}) => <h2 className="text-xs font-bold mt-2.5 mb-1 text-gray-900">{children}</h2>,
                                h3: ({children}) => <h3 className="text-xs font-bold mt-2 mb-0.5 text-gray-800">{children}</h3>,
                                p: ({children}) => <p className="mb-1.5 leading-relaxed">{children}</p>,
                                ul: ({children}) => <ul className="list-disc list-inside mb-1.5 space-y-0.5 ml-1">{children}</ul>,
                                ol: ({children}) => <ol className="list-decimal list-inside mb-1.5 space-y-0.5 ml-1">{children}</ol>,
                                li: ({children}) => <li className="leading-relaxed">{children}</li>,
                                strong: ({children}) => <strong className="font-bold text-gray-900">{children}</strong>,
                                blockquote: ({children}) => <blockquote className="border-l-2 border-blue-300 pl-2 my-1.5 text-gray-600">{children}</blockquote>,
                                code: ({children}) => <code className="bg-gray-200 text-red-600 px-1 py-0.5 rounded text-[10px] font-mono">{children}</code>,
                                table: ({children}) => <div className="overflow-x-auto my-2 rounded-lg border border-gray-200"><table className="w-full text-[10px]">{children}</table></div>,
                                th: ({children}) => <th className="bg-gray-200 px-2 py-1.5 text-left font-bold border-b border-gray-300">{children}</th>,
                                td: ({children}) => <td className="px-2 py-1 border-b border-gray-100">{children}</td>,
                              }}
                            >
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        </>
                      ) : (loading && i === messages.length - 1 ? (
                        <div className="flex items-center gap-2 text-gray-400">
                          <div className="flex gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                            <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                            <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                          </div>
                          思考中...
                        </div>
                      ) : '')}
                    </div>
                  )}
                </div>
              ))}
              <div ref={msgEndRef} />
            </div>
          )}

          {/* 输入区 */}
          <div className="px-4 py-3 border-t bg-white shadow-[0_-2px_8px_rgba(0,0,0,0.04)] flex-shrink-0">
            {activeScene && (
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">{activeScene.name}</span>
                <button onClick={() => setActiveScene(null)} className="text-[10px] text-gray-400 hover:text-gray-600 transition-colors">切换</button>
              </div>
            )}
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 80) + 'px'; }}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder="输入问题... (Shift+Enter换行)"
                rows={1}
                className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-400 focus:ring-1 focus:ring-blue-100 outline-none resize-none transition-colors"
                style={{ minHeight: '36px', maxHeight: '80px' }}
              />
              {loading ? (
                <button
                  onClick={stopGeneration}
                  className="px-3 py-2 text-xs rounded-xl bg-red-500 text-white font-medium flex-shrink-0 h-9 hover:bg-red-600 transition-colors"
                >停止</button>
              ) : (
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="px-4 py-2 text-xs rounded-xl text-white font-medium disabled:opacity-30 flex-shrink-0 h-9 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #0077B6, #023E8A)' }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </>
  );
}
