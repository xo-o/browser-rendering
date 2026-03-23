import { useState } from "react";
import { Compositor } from "openvideo";
import project from "./project.json";

function App() {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportBlobUrl, setExportBlobUrl] = useState<string | null>(null);

  const handleRender = async () => {
    setIsExporting(true);
    setExportProgress(0);
    setExportBlobUrl(null);

    try {
      const compositor = new Compositor({
        "bgColor": "#000000",
        "width": 1080,
        "height": 1920,
        "format": "mp4",
        "videoCodec": "avc1.42E032",
        "audio": true as any,
        "audioCodec": "aac",
        "audioSampleRate": 48000,
        "bitrate": 10000000,
        "fps": 30,
      });

      await compositor.initPixiApp();

      compositor.on("OutputProgress", (v) => {
        setExportProgress(v);
      });

      await compositor.loadFromJSON(project as any);
      
      const stream = compositor.output();
      const blob = await new Response(stream).blob();
      const blobUrl = URL.createObjectURL(blob);
      
      setExportBlobUrl(blobUrl);
      setIsExporting(false);

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `render-${Date.now()}.mp4`;
      a.click();
    } catch (error) {
      console.error("Render error:", error);
      setIsExporting(false);
    }
  };

  return (
    <div style={{ 
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      backgroundColor: "#09090b", // Zinc-950
      color: "#fafafa", // Zinc-50
      padding: "20px"
    }}>
      <div style={{ maxWidth: "400px", width: "100%", textAlign: "center" }}>
        <h1 style={{ 
          fontSize: "12px", 
          textTransform: "uppercase", 
          letterSpacing: "0.2em", 
          fontWeight: "500",
          color: "#71717a", // Zinc-400
          marginBottom: "48px"
        }}>
          Openvideo
        </h1>

        <div style={{ position: "relative", marginBottom: "40px" }}>
          <button 
            onClick={handleRender} 
            disabled={isExporting}
            style={{
              width: "100%",
              padding: "20px",
              fontSize: "13px",
              fontWeight: "600",
              backgroundColor: isExporting ? "#18181b" : "#fafafa", // Zinc-900 or Zinc-50
              color: isExporting ? "#3f3f46" : "#09090b", // Zinc-700 or Zinc-950
              border: "none",
              borderRadius: "4px",
              cursor: isExporting ? "default" : "pointer",
              transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
              boxShadow: isExporting ? "none" : "0 4px 12px rgba(0,0,0,0.1)"
            }}
          >
            {isExporting ? `Rendering ${Math.round(exportProgress * 100)}%` : "Start Export"}
          </button>

          {isExporting && (
            <div style={{ 
              position: "absolute",
              bottom: "-2px",
              left: 0,
              width: "100%",
              height: "2px",
              backgroundColor: "#18181b", // Zinc-900
              borderRadius: "0 0 4px 4px",
              overflow: "hidden"
            }}>
              <div style={{ 
                width: `${exportProgress * 100}%`,
                height: "100%",
                backgroundColor: "#fafafa", // Zinc-50
                transition: "width 0.3s ease-out"
              }} />
            </div>
          )}
        </div>

        <div style={{ minHeight: "60px" }}>
          {exportBlobUrl && !isExporting && (
            <div style={{ animation: "fadeIn 0.5s ease" }}>
              <p style={{ fontSize: "13px", color: "#a1a1aa", marginBottom: "12px" }}>
                Export successfully completed.
              </p>
              <button 
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = exportBlobUrl;
                  a.download = `render-${Date.now()}.mp4`;
                  a.click();
                }}
                style={{
                  fontSize: "13px",
                  color: "#fafafa",
                  textDecoration: "none",
                  background: "none",
                  border: "none",
                  borderBottom: "1px solid #3f3f46",
                  cursor: "pointer",
                  padding: "0 0 2px 0",
                  transition: "border-color 0.2s"
                }}
              >
                Download again
              </button>
            </div>
          )}
        </div>

        <div style={{ marginTop: "64px", borderTop: "1px solid #18181b", paddingTop: "24px" }}>
          <div style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            fontSize: "10px", 
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "#3f3f46" // Zinc-700
          }}>
            <span>1080 × 1920</span>
            <span>30 FPS</span>
            <span>MP4 / H.264</span>
          </div>
        </div>
      </div>
      
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default App;
