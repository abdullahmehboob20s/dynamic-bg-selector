import { useEffect, useRef, useState } from "react";
import { FastAverageColor } from "fast-average-color";
import chroma from "chroma-js";
import { twMerge } from "tailwind-merge";

function App() {
  const [mode, setMode] = useState<"image" | "color">("image");
  const [bgImage, setBgImage] = useState(
    "https://images.unsplash.com/photo-1754275047961-e2ed3624fda7?q=80&w=774&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by"
  );
  const [bgColor, setBgColor] = useState("#ffb703");
  const [boxColor, setBoxColor] = useState("#000000");
  const imgRef = useRef<HTMLImageElement | null>(null);

  const extractColorFromImage = async () => {
    const fac = new FastAverageColor();
    if (!imgRef.current) return;

    const result = await fac.getColorAsync(imgRef.current, {
      ignoredColor: [[255, 255, 255, 255]],
    });

    const contrastColor =
      chroma(result.hex).luminance() > 0.5
        ? chroma(result.hex).darken(2).alpha(0.6).hex()
        : chroma(result.hex).brighten(2).alpha(0.6).hex();

    setBoxColor(contrastColor);
  };

  const extractColorFromSolid = (color: string) => {
    const contrastColor =
      chroma(color).luminance() > 0.5
        ? chroma(color).darken(2).alpha(0.6).hex()
        : chroma(color).brighten(2).alpha(0.6).hex();

    setBoxColor(contrastColor);
  };

  useEffect(() => {
    if (mode === "image") {
      const img = imgRef.current;
      if (!img) return;

      if (img.complete) {
        extractColorFromImage();
      } else {
        img.addEventListener("load", extractColorFromImage);
        return () => img.removeEventListener("load", extractColorFromImage);
      }
    } else {
      extractColorFromSolid(bgColor);
    }
  }, [bgImage, bgColor, mode]);

  const contrastText = chroma.contrast(boxColor, "#fff") > 4.5 ? "#fff" : "#000";

  const className = twMerge(
    "rounded-md  p-6 transition backdrop-blur-md border flex flex-col",
    contrastText === "#fff"
      ? "border-white/20 [&_p]:text-netural-200"
      : "border-black/40 shadow-lg shadow-black/10 [&_p]:text-netural-800"
  )

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center gap-6 p-6">
      {mode === "image" ? (
        <img
          ref={imgRef}
          src={bgImage}
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover"
          crossOrigin="anonymous"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ backgroundColor: bgColor }}
        />
      )}

      <div className="relative z-10 max-w-4xl w-full grid grid-cols-2 gap-8 p-10">
        {/* Image URL Input */}
        <div
          className={className}
          style={{
            backgroundColor: boxColor,
            color: contrastText,
          }}
        >
          <h1 className="font-fira-sans font-black text-3xl mb-4">Set Image URL</h1>
          <p className="mb-6 flex-1">
            Enter a valid image URL to set it as the background. This works best with high-resolution images.
          </p>

          <input
            type="text"
            placeholder="Paste image URL here"
            value={bgImage}
            onChange={(e) => {
              setBgImage(e.target.value);
              setMode("image");
            }}
            className={twMerge(
              "z-20 w-full max-w-lg p-2 rounded border text-sm",
              contrastText === "#fff"
                ? "border-white text-white"
                : "text-black border-black"
            )}
          />
        </div>

        {/* Color Picker */}
        <div
          className={className}
          style={{
            backgroundColor: boxColor,
            color: contrastText,
          }}
        >
          <h1 className="font-fira-sans font-black text-3xl mb-4">Pick Background Color</h1>
          <p className="mb-6 flex-1">
            Prefer a solid color? Choose any color below to set it as the background.
          </p>
          <input
            type="color"
            value={bgColor}
            onClick={() => setMode("color")}
            onChange={(e) => setBgColor(e.target.value)}
            className="z-20 w-32 h-10 rounded border"
          />
        </div>

        {/* App Info */}
        <div
          className={twMerge(className, "col-span-2")}
          style={{
            backgroundColor: boxColor,
            color: contrastText,
          }}
        >
          <h1 className="font-fira-sans font-black text-3xl mb-4">Xaeon Launcher</h1>
          <p>
            Customize the look and feel of your launcher. Use a background image or a solid color to match your vibe.
          </p>
        </div>
      </div>
    </div>

  );
}

export default App;
