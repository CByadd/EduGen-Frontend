import { useState } from "react";
import FormField from "../components/UI/FormField";
import Button from "../components/UI/Button";
import { useEduGen } from "../Data/MockData";
import { ArrowRight, Sparkles } from "lucide-react";

function Welcome() {
  const { teacherProfile, updateTeacherProfile, navigateTo } = useEduGen();
  const [formData, setFormData] = useState({
    teacherName: teacherProfile?.teacherName || "",
    schoolName: teacherProfile?.schoolName || "",
    schoolAddress: teacherProfile?.schoolAddress || "",
    email: teacherProfile?.email || "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    updateTeacherProfile(formData);
    navigateTo("dashboard");
  };

  return (
    <main className="min-h-screen bg-[#F7F8FA] px-4 py-8">
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <section className="w-full max-w-xl">
          <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
            <header className="mb-6">
              <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-[#3157D5]">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#EEF2FF]">
                  <Sparkles size={14} />
                </div>
                <span>EduGen</span>
              </div>

              <h1 className="text-2xl font-semibold tracking-tight text-[#171A1F]">
                Welcome to EduGen
              </h1>

              <p className="mt-1.5 text-sm leading-relaxed text-[#5F6672]">
                Configure your teacher profile to generate customized, offline academic assessments.
              </p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField
                id="teacherName"
                name="teacherName"
                label="Teacher Name"
                placeholder="e.g. Sarah Jenkins"
                value={formData.teacherName}
                onChange={handleChange}
                autoComplete="name"
                required
              />

              <FormField
                id="schoolName"
                name="schoolName"
                label="School Name"
                placeholder="e.g. Hindusthan International School"
                value={formData.schoolName}
                onChange={handleChange}
                required
              />

              <FormField
                id="schoolAddress"
                name="schoolAddress"
                label="School Address"
                placeholder="Complete school address for paper headers"
                value={formData.schoolAddress}
                onChange={handleChange}
                multiline
                rows={3}
                required
              />

              <FormField
                id="email"
                name="email"
                label="Teacher Email"
                type="email"
                placeholder="teacher@school.edu"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />

              <div className="pt-3">
                <Button type="submit" fullWidth icon={ArrowRight}>
                  Continue to Workspace
                </Button>
              </div>
            </form>

            <div className="mt-6 rounded-lg bg-[#F7F8FA] border border-[#E5E7EB] p-3 text-center text-xs text-[#5F6672]">
              <span className="font-semibold text-[#171A1F]">🔒 100% Offline & Private: </span>
              Your data and teaching materials remain exclusively on this device.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Welcome;
