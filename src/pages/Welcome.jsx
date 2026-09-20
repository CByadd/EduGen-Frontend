import { useState } from "react";
import FormField from "../components/UI/FormField";
import Button from "../components/UI/Button";
import { useEduGen } from "../Data/MockData";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

function Welcome() {
  const { teacherProfile, updateTeacherProfile, navigateTo, navParams } = useEduGen();
  const returnTo = navParams.returnTo;
  const [formData, setFormData] = useState({
    teacherName: teacherProfile?.teacherName || "",
    schoolName: teacherProfile?.schoolName || "",
    schoolAddress: teacherProfile?.schoolAddress || "",
    email: teacherProfile?.email || "",
  });
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!formData.teacherName.trim()) nextErrors.teacherName = "Enter the teacher's name.";
    if (!formData.schoolName.trim()) nextErrors.schoolName = "Enter the school name.";
    if (!formData.schoolAddress.trim()) nextErrors.schoolAddress = "Enter the school address.";
    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) nextErrors.email = "Enter a valid email address.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0 && updateTeacherProfile(formData)) {
      navigateTo(returnTo || "dashboard");
    }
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
                {returnTo ? "Edit Teacher Profile" : "Welcome to EduGen"}
              </h1>

              <p className="mt-1.5 text-sm leading-relaxed text-[#5F6672]">
                {returnTo
                  ? "Update the details used across your local workspace and examination papers."
                  : "Configure your teacher profile to generate customized, offline academic assessments."}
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
                error={errors.teacherName}
              />

              <FormField
                id="schoolName"
                name="schoolName"
                label="School Name"
                placeholder="e.g. Hindusthan International School"
                value={formData.schoolName}
                onChange={handleChange}
                required
                error={errors.schoolName}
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
                error={errors.schoolAddress}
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
                error={errors.email}
              />

              <div className="flex flex-col-reverse gap-2 pt-3 sm:flex-row sm:justify-end">
                {returnTo && (
                  <Button type="button" variant="ghost" icon={ArrowLeft} onClick={() => navigateTo(returnTo)}>
                    Cancel
                  </Button>
                )}
                <Button type="submit" fullWidth={!returnTo} icon={ArrowRight}>
                  {returnTo ? "Save Profile" : "Continue to Workspace"}
                </Button>
              </div>
            </form>

            <div className="mt-6 rounded-lg bg-[#F7F8FA] border border-[#E5E7EB] p-3 text-center text-xs text-[#5F6672]">
              <span className="font-semibold text-[#171A1F]">Private local workspace: </span>
              Your data and teaching materials remain exclusively on this device.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Welcome;
