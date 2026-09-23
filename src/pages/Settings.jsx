import { useState } from "react";
import { ArrowLeft, Cpu, Sliders, WifiOff, Check } from "lucide-react";
import PageContainer from "../components/Layouts/PageContainer";
import Select from "../components/UI/Select";
import Button from "../components/UI/Button";
import { useEduGen } from "../Data/MockData";

function Settings() {
  const { settings, updateSettings, navigateTo, navParams } = useEduGen();
  const returnTo = navParams.returnTo;
  const [formData, setFormData] = useState(settings);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings(formData);
  };

  return (
    <PageContainer maxWidth="max-w-2xl">
      <div className="space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-start gap-2.5">
          {returnTo && (
            <Button size="sm" variant="ghost" icon={ArrowLeft} onClick={() => navigateTo(returnTo)}>
              Back
            </Button>
          )}
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">
              Settings & Configuration
            </h1>
            <p className="text-xs text-[#64748B]">
              Configure local AI models, default assessment parameters, and offline behavior.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* AI model settings */}
          <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)] space-y-3">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5">
              <Cpu size={16} className="text-[#1D4ED8]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                Local AI Model
              </h2>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#334155]">
                Selected Model
              </label>
              <Select
                value={formData.aiModel}
                onChange={(e) => setFormData({ ...formData, aiModel: e.target.value })}
                options={formData.availableModels || [formData.aiModel]}
              />
              <p className="text-[11px] text-[#94A3B8]">
                Running directly on local CPU/GPU using 4-bit quantization for optimal speed.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <div className="rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
                <span className="text-[10px] font-bold text-[#94A3B8] uppercase block">Status</span>
                <span className="text-xs font-semibold text-[#16A34A] flex items-center gap-1 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                  Active in Memory
                </span>
              </div>

              <div className="rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
                <span className="text-[10px] font-bold text-[#94A3B8] uppercase block">Context Window</span>
                <span className="text-xs font-semibold text-[#0F172A] mt-0.5 block">
                  {formData.contextSize || "8,192 Tokens"}
                </span>
              </div>

              <div className="rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
                <span className="text-[10px] font-bold text-[#94A3B8] uppercase block">Format</span>
                <span className="text-xs font-semibold text-[#0F172A] mt-0.5 block">
                  GGUF Q4_K_M
                </span>
              </div>
            </div>
          </div>

          {/* Application Defaults Section */}
          <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)] space-y-3">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5">
              <Sliders size={16} className="text-[#1D4ED8]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                Generation Defaults
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">
                  Generation Language
                </label>
                <Select
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                  options={["English", "Hindi", "Tamil", "Kannada", "Marathi"]}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">
                  Default Difficulty
                </label>
                <Select
                  value={formData.defaultDifficulty}
                  onChange={(e) =>
                    setFormData({ ...formData, defaultDifficulty: e.target.value })
                  }
                  options={["Easy", "Medium", "Hard"]}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">
                  Default Question Count
                </label>
                <input
                  type="number"
                  min="5"
                  max="50"
                  value={formData.defaultQuestionCount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      defaultQuestionCount: Number(e.target.value),
                    })
                  }
                  className="w-full h-8.5 rounded-[6px] border border-[#E2E8F0] px-2.5 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#334155]">
                  Default Marks Per Question
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={formData.defaultMarks}
                  onChange={(e) =>
                    setFormData({ ...formData, defaultMarks: Number(e.target.value) })
                  }
                  className="w-full h-8.5 rounded-[6px] border border-[#E2E8F0] px-2.5 text-xs text-[#0F172A] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <label className="text-xs font-semibold text-[#334155]">
                Default Export Format
              </label>
              <Select
                value={formData.exportFormat}
                onChange={(e) => setFormData({ ...formData, exportFormat: e.target.value })}
                options={[
                  { value: "PDF", label: "PDF Document (.pdf)" },
                  { value: "Print", label: "Direct Print" },
                  { value: "Text", label: "Plain Text / Word" },
                ]}
              />
            </div>
          </div>

          {/* System & offline settings */}
          <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-3.5 sm:p-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)] space-y-3">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5">
              <WifiOff size={16} className="text-[#1D4ED8]" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                System & Connectivity
              </h2>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC]">
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">
                  Offline Mode Enforcement
                </p>
                <p className="text-[11px] text-[#64748B]">
                  Disable all outbound network calls. Strict on-device synthesis.
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.offlineMode}
                  onChange={(e) =>
                    setFormData({ ...formData, offlineMode: e.target.checked })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-[#CBD5E1] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#1D4ED8]"></div>
              </label>
            </div>
          </div>

          <div className="pt-1">
            <Button type="submit" variant="primary" size="md" icon={Check}>
              Save Preferences
            </Button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}

export default Settings;
