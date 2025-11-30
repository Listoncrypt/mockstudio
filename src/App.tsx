import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, Download, Layout, Image as ImageIcon, 
  Palette, MousePointer2, Type, Code 
} from 'lucide-react';

// We dynamically load html-to-image from CDN for the download functionality
const HTML_TO_IMAGE_CDN = "https://cdnjs.cloudflare.com/ajax/libs/html-to-image/1.11.11/html-to-image.min.js";

export default function MockupStudio() {
  // Mode: 'image', 'text', 'code'
  const [mode, setMode] = useState<'image' | 'text' | 'code'>('image');
  
  // Content States
  const [image, setImage] = useState<string | null>(null);
  const [textContent, setTextContent] = useState("Just shipped a new feature! 🚀\n\nDesign is not just what it looks like and feels like. Design is how it works.");
  const [codeContent, setCodeContent] = useState(`function createMagic() {\n  const product = "Launch";\n  return product.ship();\n}`);

  // Style States
  const [padding, setPadding] = useState(64);
  const [borderRadius, setBorderRadius] = useState(12);
  const [shadow, setShadow] = useState(20);
  const [background, setBackground] = useState('bg-gradient-to-br from-pink-500 via-red-500 to-yellow-500');
  
  const captureRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // Load the library script
  useEffect(() => {
    if (!document.querySelector(`script[src="${HTML_TO_IMAGE_CDN}"]`)) {
      const script = document.createElement('script');
      script.src = HTML_TO_IMAGE_CDN;
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setMode('image');
      };
      reader.readAsDataURL(file);
    }
  };

  const backgrounds = [
    { name: 'Sunset', class: 'bg-gradient-to-br from-pink-500 via-red-500 to-yellow-500' },
    { name: 'Ocean', class: 'bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-500' },
    { name: 'Forest', class: 'bg-gradient-to-br from-emerald-400 to-cyan-500' },
    { name: 'Midnight', class: 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900' },
    { name: 'Clean', class: 'bg-gray-100' },
  ];

  const downloadImage = async () => {
    if (!captureRef.current || isDownloading) return;
    
    setIsDownloading(true);
    
    // @ts-ignore - accessing window global from CDN
    if (window.htmlToImage) {
      try {
        // @ts-ignore
        const dataUrl = await window.htmlToImage.toPng(captureRef.current, {
            quality: 1.0,
            pixelRatio: 2, 
            skipAutoScale: true,
        });
        
        const link = document.createElement('a');
        link.download = `mockup-studio-${mode}.png`;
        link.href = dataUrl;
        link.click();
      } catch (error) {
        console.error('Download failed', error);
        alert('Could not generate image. Please try a different browser or image.');
      }
    } else {
        alert('Export library loading... please try again in 5 seconds.');
    }
    
    setIsDownloading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col md:flex-row">
      
      {/* Sidebar Controls */}
      <div className="w-full md:w-80 bg-white border-r border-slate-200 p-6 flex flex-col gap-8 overflow-y-auto h-auto md:h-screen shrink-0 shadow-xl z-20">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
            <Layout size={20} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">MockupStudio</h1>
        </div>

        {/* Content Type Switcher */}
        <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Content Type</h2>
            <div className="flex bg-slate-100 p-1 rounded-lg">
                <button 
                    onClick={() => setMode('image')} 
                    className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${mode === 'image' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <ImageIcon size={16} className="mx-auto" />
                </button>
                <button 
                    onClick={() => setMode('text')} 
                    className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${mode === 'text' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <Type size={16} className="mx-auto" />
                </button>
                <button 
                    onClick={() => setMode('code')} 
                    className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${mode === 'code' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <Code size={16} className="mx-auto" />
                </button>
            </div>
        </div>

        {/* Dynamic Inputs based on Mode */}
        <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Input</h2>
            
            {mode === 'image' && (
                <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:bg-slate-50 hover:border-indigo-400 transition-all group">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-6 h-6 mb-2 text-slate-400 group-hover:text-indigo-500" />
                        <p className="text-xs text-slate-500">Upload Image</p>
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                </label>
            )}

            {mode === 'text' && (
                <textarea 
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    className="w-full h-32 p-3 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
                    placeholder="Type your message here..."
                />
            )}

            {mode === 'code' && (
                <textarea 
                    value={codeContent}
                    onChange={(e) => setCodeContent(e.target.value)}
                    className="w-full h-32 p-3 text-sm font-mono bg-slate-900 text-green-400 border border-slate-900 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                    placeholder="Paste code here..."
                />
            )}
        </div>

        {/* Backgrounds */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Background</h2>
          <div className="grid grid-cols-5 gap-2">
            {backgrounds.map((bg, idx) => (
              <button
                key={idx}
                onClick={() => setBackground(bg.class)}
                className={`w-10 h-10 rounded-full border-2 transition-all ${background === bg.class ? 'border-indigo-600 scale-110' : 'border-transparent hover:scale-105'} ${bg.class}`}
                title={bg.name}
              />
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Adjustments</h2>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="flex items-center gap-2"><Layout size={14} /> Padding</span>
              <span className="text-slate-400">{padding}px</span>
            </div>
            <input 
              type="range" min="0" max="128" value={padding} 
              onChange={(e) => setPadding(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="flex items-center gap-2"><MousePointer2 size={14} /> Roundness</span>
              <span className="text-slate-400">{borderRadius}px</span>
            </div>
            <input 
              type="range" min="0" max="32" value={borderRadius} 
              onChange={(e) => setBorderRadius(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="flex items-center gap-2"><Palette size={14} /> Shadow</span>
              <span className="text-slate-400">{shadow}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={shadow} 
              onChange={(e) => setShadow(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>
        </div>

        <div className="mt-auto pt-6 border-t border-slate-200">
             <button 
                onClick={downloadImage}
                disabled={isDownloading || (mode === 'image' && !image)}
                className={`w-full py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-medium transition-all text-white
                    ${isDownloading || (mode === 'image' && !image) ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200'}
                `}
             >
                 {isDownloading ? (
                     <span>Processing...</span>
                 ) : (
                     <>
                        <Download size={18} />
                        Download PNG
                     </>
                 )}
             </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 bg-slate-100 overflow-auto flex items-center justify-center p-4 min-h-[500px]">
        
        {/* The Capture Area */}
        <div 
            ref={captureRef}
            className={`relative transition-all duration-300 ease-out overflow-hidden ${background} flex items-center justify-center`}
            style={{ 
                padding: `${padding}px`,
                minWidth: '500px', 
            }}
        >
            {/* The Window Frame */}
            <div 
                className="relative bg-white transition-all duration-300 w-full max-w-2xl"
                style={{
                    borderRadius: `${borderRadius}px`,
                    boxShadow: `0 ${shadow}px ${shadow * 2}px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,0,0,0.02)`
                }}
            >
                {/* Window Header */}
                <div className="h-10 border-b border-slate-100 flex items-center px-4 gap-2 bg-white/80 backdrop-blur justify-between" 
                     style={{ 
                         borderTopLeftRadius: `${borderRadius}px`,
                         borderTopRightRadius: `${borderRadius}px`
                     }}>
                    <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-400/80 hover:bg-red-400 transition-colors"></div>
                        <div className="w-3 h-3 rounded-full bg-amber-400/80 hover:bg-amber-400 transition-colors"></div>
                        <div className="w-3 h-3 rounded-full bg-green-400/80 hover:bg-green-400 transition-colors"></div>
                    </div>
                    <div className="text-xs text-slate-400 font-medium select-none">
                        {mode === 'code' ? 'main.tsx' : mode === 'text' ? 'note.txt' : 'Preview'}
                    </div>
                    <div className="w-10"></div> {/* Spacer for centering */}
                </div>

                {/* The Content Container */}
                <div className="relative overflow-hidden bg-white"
                     style={{
                         borderBottomLeftRadius: `${borderRadius}px`,
                         borderBottomRightRadius: `${borderRadius}px`
                     }}
                >
                    {mode === 'image' && (
                        image ? (
                            <img 
                                src={image} 
                                alt="Screenshot" 
                                className="w-full h-auto block"
                                style={{ maxHeight: '70vh', objectFit: 'contain' }}
                            />
                        ) : (
                            <div className="py-20 flex flex-col items-center justify-center text-slate-300 gap-4 bg-slate-50">
                                <ImageIcon size={64} />
                                <p className="font-medium">Upload an image to see preview</p>
                            </div>
                        )
                    )}

                    {mode === 'text' && (
                        <div className="p-12 bg-white flex items-center justify-center">
                            <p className="text-3xl font-bold text-slate-800 text-center leading-relaxed whitespace-pre-wrap">
                                {textContent || "Type something..."}
                            </p>
                        </div>
                    )}

                    {mode === 'code' && (
                        <div className="p-6 bg-[#1e1e1e] overflow-x-auto">
                            <pre className="font-mono text-sm leading-6">
                                <code className="text-[#d4d4d4] whitespace-pre">
                                    {codeContent || "Paste code..."}
                                </code>
                            </pre>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="absolute bottom-4 right-4 opacity-40 text-white text-xs font-bold mix-blend-overlay tracking-widest uppercase">
                MockupStudio
            </div>
        </div>

      </div>
    </div>
  );
}