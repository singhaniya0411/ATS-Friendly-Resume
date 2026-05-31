import ResumeForm from "@/components/form/ResumeForm";
import Navbar from "@/components/ui/Navbar";

export const metadata = {
  title: "Generate Resume — ResumeAI",
  description:
    "Fill in your details and get an ATS-optimised resume in 30 seconds",
};

export default function GeneratePage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 py-10 px-4">
        <div className="max-w-xl mx-auto mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Build your resume
          </h1>
          <p className="text-gray-500 text-sm">
            Takes about 3–5 minutes. AI generates your resume in 30 seconds.
          </p>
        </div>
        <ResumeForm />
      </main>
    </>
  );
}
