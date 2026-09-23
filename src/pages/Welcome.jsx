import { useState } from "react";
import FormField from "../components/UI/FormField";
import Button from "../components/UI/Button";
import { useEduGen } from "../Data/MockData";
import { ArrowLeft, ArrowRight } from "lucide-react";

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
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-6">
      <div className="flex min-h-[calc(100vh-3rem)] items-center justify-center">
        <section className="w-full max-w-md">
          <div className="rounded-[8px] border border-[#E2E8F0] bg-white p-5 sm:p-6 shadow-[0_4px_16px_rgba(15,23,42,0.06)]">
            <header className="mb-4 text-center">
              <div className="inline-flex h-10 w-10 items-center justify-center mb-2">
                <img
                  src="/logo.png"
                  alt="EduGen"
                  className="h-full w-full object-contain"
                />
              </div>

              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">
                {returnTo ? "Edit Teacher Profile" : "Welcome to EduGen"}
              </h1>

              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                {returnTo
                  ? "Update the details used across your local workspace and exam papers."
                  : "Configure your educator profile for customized, offline assessments."}
              </p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-3">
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
                rows={2}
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

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                {returnTo && (
                  <Button type="button" size="sm" variant="ghost" icon={ArrowLeft} onClick={() => navigateTo(returnTo)}>
                    Cancel
                  </Button>
                )}
                <Button type="submit" size="sm" fullWidth={!returnTo} icon={ArrowRight}>
                  {returnTo ? "Save Profile" : "Continue to Workspace"}
                </Button>
              </div>
            </form>

            <div className="mt-4 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] p-2 text-center text-[11px] text-[#64748B]">
              <span className="font-semibold text-[#0F172A]">Private local workspace: </span>
              Your data and materials remain strictly on this device.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Welcome;
