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
    <PageContainer maxWidth="max-w-3xl">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start gap-3">
          {returnTo && (
            <Button size="sm" variant="ghost" icon={ArrowLeft} onClick={() => navigateTo(returnTo)}>
              Back
            </Button>
          )}
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#171A1F]">
              Settings & System Configuration
            </h1>
            <p className="text-sm text-[#5F6672]">
              Configure local AI models, default assessment parameters, and offline behavior.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* AI model settings */}
          <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
              <Cpu size={18} className="text-[#3157D5]" />
              <h2 className="text-base font-semibold text-[#171A1F]">
                Local AI Model
              </h2>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[#171A1F]">
                Selected Model
              </label>
              <Select
                value={formData.aiModel}
                onChange={(e) => setFormData({ ...formData, aiModel: e.target.value })}
                options={formData.availableModels || [formData.aiModel]}
              />
              <p className="text-xs text-[#8A919C]">
                Running directly on local CPU/GPU using 4-bit quantization for optimal speed.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="rounded-[8px] bg-[#F7F8FA] border border-[#E5E7EB] p-3">
                <span className="text-[11px] font-medium text-[#8A919C] block">Model Status</span>
                <span className="text-xs font-semibold text-[#218739] flex items-center gap-1 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#218739]" />
                  Active in Memory
                </span>
              </div>

              <div className="rounded-[8px] bg-[#F7F8FA] border border-[#E5E7EB] p-3">
                <span className="text-[11px] font-medium text-[#8A919C] block">Context Size</span>
                <span className="text-xs font-semibold text-[#171A1F] mt-0.5">
                  {formData.contextSize || "8,192 Tokens"}
                </span>
              </div>

              <div className="rounded-[8px] bg-[#F7F8FA] border border-[#E5E7EB] p-3">
                <span className="text-[11px] font-medium text-[#8A919C] block">Quantization</span>
                <span className="text-xs font-semibold text-[#171A1F] mt-0.5">
                  GGUF Q4_K_M
                </span>
              </div>
            </div>
          </div>

          {/* Application Defaults Section */}
          <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
              <Sliders size={18} className="text-[#3157D5]" />
              <h2 className="text-base font-semibold text-[#171A1F]">
                Application & Generation Defaults
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[#171A1F]">
                  Generation Language
                </label>
                <Select
                  value={formData.language}
                  onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                  options={["English", "Hindi", "Tamil", "Kannada", "Marathi"]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[#171A1F]">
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

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[#171A1F]">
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
                  className="w-full rounded-[8px] border border-[#E5E7EB] p-2.5 text-sm text-[#171A1F] focus:border-[#3157D5] focus:ring-2 focus:ring-[#EEF2FF] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[#171A1F]">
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
                  className="w-full rounded-[8px] border border-[#E5E7EB] p-2.5 text-sm text-[#171A1F] focus:border-[#3157D5] focus:ring-2 focus:ring-[#EEF2FF] outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-2">
              <label className="text-sm font-medium text-[#171A1F]">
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
          <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-3">
              <WifiOff size={18} className="text-[#3157D5]" />
              <h2 className="text-base font-semibold text-[#171A1F]">
                System & Connectivity
              </h2>
            </div>

            <div className="flex items-center justify-between p-3 rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA]">
              <div>
                <p className="text-sm font-semibold text-[#171A1F]">
                  Offline Mode Enforcement
                </p>
                <p className="text-xs text-[#5F6672]">
                  Disable all external outbound web calls. Strict on-device assessment synthesis.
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
                <div className="w-11 h-6 bg-[#D1D5DB] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#3157D5]"></div>
              </label>
            </div>
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" icon={Check}>
              Save Preferences
            </Button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}

export default Settings;
