import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

function PrivacyAgreement({ onAccept, loading = false }) {
  const [agreed, setAgreed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (agreed) {
      onAccept();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl dark:bg-slate-950">
        {/* Header */}
        <div className="border-b border-slate-200 px-6 py-8 dark:border-slate-800">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Privacy & Terms Agreement
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Please review and accept the Privacy Policy and Terms and Conditions before continuing
          </p>
        </div>

        {/* Content */}
        <div className="max-h-96 overflow-y-auto px-6 py-8">
          <div className="space-y-6 text-sm text-slate-700 dark:text-slate-300">
            <section>
              <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
                Welcome to MindEase
              </h2>
              <p className="leading-relaxed">
                MindEase is an accessible mental health support platform designed to provide supportive information and emotional wellness guidance. By continuing to use this application, you agree to the following terms and conditions.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
                Privacy Policy
              </h2>
              <ul className="space-y-2 leading-relaxed">
                <li className="flex gap-2">
                  <span className="text-slate-500 dark:text-slate-400">•</span>
                  <span>MindEase collects account information (name, email) to provide secure access to the platform.</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-slate-500 dark:text-slate-400">•</span>
                  <span>Your mood entries, journal notes, and personal reflections are kept private and secure.</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-slate-500 dark:text-slate-400">•</span>
                  <span>MindEase does not share personal or health information with third parties without explicit consent.</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-slate-500 dark:text-slate-400">•</span>
                  <span>Usage data may be collected in anonymized form to improve the application experience.</span>
                </li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
                Terms and Conditions
              </h2>
              <ul className="space-y-2 leading-relaxed">
                <li className="flex gap-2">
                  <span className="text-slate-500 dark:text-slate-400">•</span>
                  <span>You agree to provide accurate and truthful information in your account registration.</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-slate-500 dark:text-slate-400">•</span>
                  <span>You are responsible for maintaining the confidentiality of your account credentials.</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-slate-500 dark:text-slate-400">•</span>
                  <span>MindEase is designed to provide supportive information and is not a replacement for professional mental health services. If you are in crisis or experiencing severe mental health concerns, please contact a qualified mental health professional or emergency services.</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-slate-500 dark:text-slate-400">•</span>
                  <span>You agree to use the platform appropriately and respect the wellbeing of all users.</span>
                </li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
                Account Information Handling
              </h2>
              <p className="leading-relaxed">
                Account information is handled securely and in accordance with this Privacy Policy. Security measures are implemented to protect data from unauthorized access or misuse.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
                Acknowledgment
              </h2>
              <p className="leading-relaxed">
                By clicking "Agree & Continue," you acknowledge that you have read and understood this Privacy Policy and Terms and Conditions, and you agree to be bound by them.
              </p>
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-6 py-6 dark:border-slate-800">
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="flex cursor-pointer items-center gap-3 rounded-lg p-3 hover:bg-slate-50 dark:hover:bg-slate-900">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="h-5 w-5 cursor-pointer rounded border-slate-300 text-sky-500 focus:ring-sky-200"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                I have read and agree to the Privacy Policy and Terms and Conditions
              </span>
            </label>

            <button
              type="submit"
              disabled={!agreed || loading}
              className={`w-full rounded-full px-6 py-3 font-semibold transition flex items-center justify-center gap-2 ${agreed && !loading
                  ? 'bg-sky-500 text-white hover:bg-sky-600'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-500'
                }`}
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Agree & Continue</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default PrivacyAgreement;
