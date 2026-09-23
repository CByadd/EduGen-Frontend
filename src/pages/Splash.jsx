import { useEffect, useState } from "react";

function Splash({ onReady }) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Fade in
    const fadeIn = setTimeout(() => setVisible(true), 50);

    const steps = [
      { at: 200,  progress: 30  },
      { at: 600,  progress: 62  },
      { at: 1000, progress: 85  },
      { at: 1300, progress: 100 },
    ];

    const timers = steps.map((step) =>
      setTimeout(() => {
        setProgress(step.progress);
        if (step.progress === 100) {
          setTimeout(() => onReady?.(), 220);
        }
      }, step.at)
    );

    return () => {
      clearTimeout(fadeIn);
      timers.forEach(clearTimeout);
    };
  }, [onReady]);

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-white px-4"
      style={{
        opacity: visible ? 1 : 0,
        transition: "opacity 0.3s ease",
      }}
    >
      <div className="flex flex-col items-center gap-5 w-full max-w-[200px]">
        {/* Logo */}
        <div
          className="flex h-14 w-14 items-center justify-center"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(8px)",
            transition: "opacity 0.4s ease 0.1s, transform 0.4s ease 0.1s",
          }}
        >
          <img
            src="/logo.png"
            alt="EduGen"
            className="h-full w-full object-contain"
          />
        </div>

        {/* Wordmark */}
        <div
          className="text-center"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(6px)",
            transition: "opacity 0.4s ease 0.2s, transform 0.4s ease 0.2s",
          }}
        >
          <h1 className="text-[15px] font-bold tracking-tight text-[#0F172A]">EduGen</h1>
          <p className="text-[11px] text-[#94A3B8] mt-0.5">AI Assessment Platform</p>
        </div>

        {/* Slim progress bar */}
        <div
          className="w-full"
          style={{
            opacity: visible ? 1 : 0,
            transition: "opacity 0.4s ease 0.3s",
          }}
        >
          <div className="h-[3px] w-full rounded-full bg-[#F1F5F9] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1D4ED8]"
              style={{
                width: `${progress}%`,
                transition: "width 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

export default Splash;
