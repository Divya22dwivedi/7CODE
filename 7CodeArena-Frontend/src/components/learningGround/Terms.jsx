import React from "react";
import { motion } from "framer-motion";
import Header2 from "./Header";
import Footer2 from "./Footer";

const Section = ({ title, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.4 }}
    className="bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-800 hover:border-yellow-400 transition-all duration-300 transform hover:scale-105"
  >
    <h2 className="text-xl font-semibold mb-4 text-yellow-400">
      {title}
    </h2>

    <div className="text-gray-300 text-sm leading-relaxed space-y-3">
      {children}
    </div>
  </motion.div>
);

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">

      {/* ================= HEADER ================= */}
      <div className="sticky top-0 z-50 bg-black border-b border-gray-800">
        <Header2 />
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="p-6 md:p-12">

        {/* ================= HERO ================= */}
        <div className="max-w-5xl mx-auto text-center mb-12 bg-gray-900 rounded-3xl p-8 border border-gray-800">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            7CodeArena Terms of Service
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            By accessing our platform, you agree to these terms and conditions.
          </p>
        </div>

        {/* ================= SECTIONS ================= */}
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">

          {/* AGREEMENT */}
          <Section title="📜 Agreement">
            <p>
              These Terms are between you and 7CodeArena. By using our
              services, you agree to them.
            </p>
            <p>
              We may update these Terms anytime. Continued usage means
              acceptance of the updated Terms.
            </p>
          </Section>

          {/* CURRENT PLATFORM SERVICES */}
          <Section title="🌐 Current Platform Services">
            <p>
              7CodeArena provides technology and career-oriented services,
              including learning resources, coding problems, quizzes,
              statistics, job listings, and related platform features.
            </p>
            <p>
              Features may be added, modified, temporarily unavailable, or
              discontinued as the platform evolves.
            </p>
            <p>
              Some features displayed on the platform may be marked as
              "Coming Soon" and may not currently be available for use.
            </p>
          </Section>

          {/* CODE EXECUTION & COMPILERS (NEW) */}
          <Section title="⚡ Code Execution & Compilers">
            <p>
              We provide online code execution and compilation environments for educational, testing, and assessment purposes.
            </p>
            <p>
              We do not guarantee that your code will execute without errors, nor are we liable for server downtime, resource exhaustion, or data loss caused by poorly optimized or infinite-loop code.
            </p>
          </Section>

          {/* CONTESTS & LEADERBOARDS (NEW) */}
          <Section title="🏆 Contests & Leaderboards">
            <p>
              Participants in coding contests, hackathons, or quizzes must solve problems independently.
            </p>
            <p>
              Plagiarism, sharing active solutions, automated bot submissions, or exploiting platform loopholes will result in immediate disqualification and permanent account termination.
            </p>
          </Section>

          {/* USE OF SERVICES */}
          <Section title="⚙️ Use of Services">
            <ul className="list-disc ml-5 space-y-2">
              <li>Use services legally</li>
              <li>No fraud, abuse, or harmful actions</li>
              <li>No scraping or reverse engineering</li>
              <li>No system overload or misuse</li>
              <li>Do not attempt unauthorized access to platform systems</li>
              <li>Do not interfere with the normal operation of the platform</li>
            </ul>
          </Section>

          {/* CONTENT */}
          <Section title="📦 Content">
            <p>
              All problems, solutions, articles, educational materials,
              designs, graphics, logos, and other platform materials belong
              to 7CodeArena or their respective contributors unless otherwise
              stated.
            </p>
            <p>
              By submitting content, you grant us a worldwide, royalty-free
              license to use it for operating, improving, displaying, and
              promoting the platform, subject to applicable laws.
            </p>
            <p>
              You must not submit content that infringes another person's
              intellectual property, privacy, or other legal rights.
            </p>
          </Section>

          {/* ACCOUNT INFORMATION */}
          <Section title="👤 Account Information">
            <ul className="list-disc ml-5 space-y-2">
              <li>Provide accurate information</li>
              <li>You are responsible for your account</li>
              <li>No account sharing</li>
              <li>Must meet age/legal requirements (minors require parental guidance)</li>
              <li>Keep your login credentials confidential</li>
              <li>Notify us if you believe your account has been compromised</li>
            </ul>
          </Section>

          {/* LOGIN / SIGNUP */}
          <Section title="🔐 Login, Signup & Password Recovery">
            <p>
              To access certain features, you may be required to create an
              account using information such as your name, email address,
              username, password, or other required account information.
            </p>
            <p>
              We may provide password recovery functionality to help users
              regain access to their accounts.
            </p>
            <p>
              You are responsible for keeping your account credentials secure
              and for all activity performed through your account.
            </p>
          </Section>

          {/* PRIVACY */}
          <Section title="🔒 Privacy">
            <p>
              Your data is handled according to our Privacy Policy. You agree
              to its terms when using our services.
            </p>
            <p>
              The information we collect may include information required for
              account creation, authentication, password recovery, platform
              security, and job applications.
            </p>
          </Section>

          {/* INFORMATION PROVIDED BY USERS */}
          <Section title="📝 Information Provided by Users">
            <p>
              You may voluntarily provide information while using 7CodeArena,
              including information required for account registration,
              authentication, password recovery, and job applications.
            </p>
            <p>
              You are responsible for ensuring that the information you
              provide is accurate, current, and legally permitted to be
              shared.
            </p>
            <p>
              Do not submit passwords, confidential credentials, or sensitive
              information belonging to another person.
            </p>
          </Section>

          {/* JOB APPLICATIONS */}
          <Section title="💼 Job Applications">
            <p>
              7CodeArena may provide a job portal through which users can
              discover and apply for available job opportunities.
            </p>
            <p>
              When applying for a job, you may be asked to provide information
              such as your name, email address, phone number, resume,
              qualifications, experience, skills, and other application
              information required for the opportunity.
            </p>
            <p>
              Information submitted through a job application may be shared
              with the relevant employer or recruiter for the purpose of
              evaluating and processing the application.
            </p>
            <p>
              7CodeArena does not guarantee that an applicant will receive an
              interview, offer, employment, compensation, or any particular
              outcome from a job application.
            </p>
          </Section>

          {/* JOB PORTAL DISCLAIMER */}
          <Section title="⚠️ Job Portal Disclaimer">
            <p>
              Job listings may be provided by employers, recruiters, partners,
              or other third parties.
            </p>
            <p>
              7CodeArena does not guarantee the accuracy, availability,
              authenticity, salary, working conditions, hiring decisions, or
              employment status associated with every job listing.
            </p>
            <p>
              Users should independently verify important employment details
              before accepting an offer or sharing sensitive information.
            </p>
          </Section>

          {/* BANKING & PAYMENTS */}
          <Section title="💳 Banking & Payments">
            <p>
              Payments are processed via third-party services. We do not store
              banking credentials.
            </p>
            <p>
              You use such services at your own risk.
            </p>
            <p>
              At present, certain platform features may be available without
              requiring payment. If paid services are introduced in the
              future, additional pricing, billing, cancellation, and refund
              terms may apply.
            </p>
          </Section>

          {/* THIRD PARTY SERVICES */}
          <Section title="🔗 Third-Party Services">
            <p>
              The platform may use third-party services for hosting,
              authentication, analytics, communication, security, file
              storage, or other technical operations.
            </p>
            <p>
              Third-party services operate under their own terms and privacy
              policies. 7CodeArena is not responsible for the independent
              policies or practices of third-party providers.
            </p>
          </Section>

          {/* WARRANTIES & LIABILITY */}
          <Section title="⚠️ Warranties & Liability">
            <p>
              Services are provided “as is” without warranties.
            </p>
            <p>
              We are not responsible for data loss, service interruptions, or
              damages resulting from the use or inability to use the platform,
              to the extent permitted by applicable law.
            </p>
            <p>
              We do not guarantee that the platform will always be available,
              uninterrupted, error-free, or completely secure.
            </p>
          </Section>

          {/* SECURITY */}
          <Section title="🛡️ Security">
            <p>
              We take reasonable measures to protect platform systems and
              user information from unauthorized access, misuse, or loss.
            </p>
            <p>
              However, no internet-based service can guarantee absolute
              security. Users should take reasonable precautions when using
              the platform.
            </p>
          </Section>

          {/* DISPUTE RESOLUTION */}
          <Section title="⚖️ Dispute Resolution">
            <p>
              Disputes will be resolved via arbitration under applicable laws.
            </p>
            <p>
              Claims must be filed within a limited time period.
            </p>
            <p>
              Nothing in these Terms is intended to remove any rights that
              cannot legally be excluded under applicable law.
            </p>
          </Section>

          {/* RESTRICTIONS */}
          <Section title="🚫 Restrictions">
            <ul className="list-disc ml-5 space-y-2">
              <li>No hacking or unauthorized access</li>
              <li>No spam or automated abuse</li>
              <li>No illegal activities</li>
              <li>No competing misuse of platform</li>
              <li>No credential theft or account takeover attempts</li>
              <li>No malicious code or harmful uploads</li>
              <li>No abuse of job application or referral systems</li>
            </ul>
          </Section>

          {/* USER CONDUCT */}
          <Section title="🤝 User Conduct">
            <p>
              Users are expected to interact with the platform and other
              users respectfully and lawfully.
            </p>
            <p>
              You must not use the platform to harass, threaten, impersonate,
              defraud, deceive, or intentionally harm another person.
            </p>
            <p>
              We may take appropriate action against accounts involved in
              abusive, fraudulent, or harmful activity.
            </p>
          </Section>

          {/* TERMINATION */}
          <Section title="🔚 Termination">
            <p>
              We may suspend or terminate accounts violating policies without
              notice or refund.
            </p>
            <p>
              We may also restrict access where reasonably necessary to
              protect the platform, users, security, or legal interests of
              7CodeArena.
            </p>
          </Section>

          {/* ACCOUNT DELETION */}
          <Section title="🗑️ Account Deletion">
            <p>
              Users may request deletion of their account subject to our
              applicable account deletion procedures and Privacy Policy.
            </p>
            <p>
              Certain information may be retained where required by law,
              security requirements, dispute resolution, fraud prevention, or
              legitimate operational purposes.
            </p>
            <p>
              Deleting an account may result in loss of access to associated
              profile information, application history, progress, and other
              account-related data.
            </p>
          </Section>

          {/* CANCELLATION & REFUND */}
          <Section title="💰 Cancellation & Refund">
            <p>
              Subscriptions must be canceled before renewal.
            </p>
            <p>
              All payments are non-refundable.
            </p>
            <p>
              If no paid subscription or paid service has been purchased,
              these cancellation and refund provisions do not create any
              payment obligation.
            </p>
          </Section>

          {/* EMPLOYMENT */}
          <Section title="🏢 Employment Disclaimer">
            <p>
              Participation in 7CodeArena, including completing coding
              problems, courses, assessments, or job applications, does not
              create an employment relationship between you and 7CodeArena.
            </p>
            <p>
              Any employment relationship resulting from a job application is
              between the applicant and the relevant employer, subject to
              their respective terms.
            </p>
          </Section>

          {/* PLATFORM AVAILABILITY */}
          <Section title="🔄 Platform Availability">
            <p>
              We may modify, update, suspend, or discontinue any part of the
              platform at any time.
            </p>
            <p>
              Maintenance, technical problems, security incidents, or
              third-party service failures may temporarily affect availability.
            </p>
          </Section>

          {/* INTELLECTUAL PROPERTY */}
          <Section title="©️ Intellectual Property">
            <p>
              The 7CodeArena name, branding, logos, designs, software,
              interfaces, and original platform content may be protected by
              applicable intellectual property laws.
            </p>
            <p>
              You may not copy, reproduce, distribute, modify, sell, or
              commercially exploit platform materials without appropriate
              authorization.
            </p>
          </Section>

          {/* MISCELLANEOUS */}
          <Section title="📑 Miscellaneous">
            <p>
              These Terms form the entire agreement. If any part is invalid,
              others remain effective.
            </p>
            <p>
              Failure to enforce any provision of these Terms does not
              constitute a waiver of that provision or our right to enforce it
              later.
            </p>
          </Section>

          {/* CONTACT */}
          <Section title="📩 Contact">
            <p>
              For general questions or support:
            </p>
            <p className="text-yellow-400">
              support@7codearena.com
            </p>
            <p>
              For billing-related questions:
            </p>
            <p className="text-yellow-400">
              billing@7codearena.com
            </p>
          </Section>

        </div>

        {/* ================= LAST MODIFIED ================= */}
        <div className="flex justify-end mt-6 text-gray-400 text-sm">
          Last modified: October 30, 2026
        </div>

      </div>

      {/* ================= FOOTER ================= */}
      <div className="bg-black border-t border-gray-800">
        <Footer2 />
      </div>

    </div>
  );
}