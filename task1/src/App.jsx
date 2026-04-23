import { useEffect, useRef, useState, useCallback } from "react";
import { Formik, Form } from "formik";
import FormField from "./components/FormField.jsx";
import Sidebar from "./components/Sidebar.jsx";
import ShimmerLoader from "./components/ShimmerLoader.jsx";
import styles from "./App.module.css";

const SECTION_IDS = ["section-a", "section-b", "section-c", "section-d"];

const INITIAL_VALUES = {
  fullName: "",
  email: "",
  dateOfBirth: "",
  phone: "",
  address: "",
  city: "",
  company: "",
  jobTitle: "",
  yearsExp: "",
  contactMethod: "",
  newsletter: "",
  notes: "",
};

export default function App() {
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [maxSeenIndex, setMaxSeenIndex] = useState(0);
  const [showShimmer, setShowShimmer] = useState(false);
  const shimmerTimer = useRef(null);

  const onFormComplete = useCallback(() => {
    if (shimmerTimer.current) clearTimeout(shimmerTimer.current);
    setShowShimmer(true);
    shimmerTimer.current = setTimeout(() => {
      setShowShimmer(false);
    }, 3000);
  }, []);

  useEffect(() => {
    const observers = [];

    SECTION_IDS.forEach((id, index) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setMaxSeenIndex((prev) => Math.max(prev, index));
          }
        },
        {
          root: null,
          threshold: 0.15,
        },
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  useEffect(
    () => () => {
      if (shimmerTimer.current) clearTimeout(shimmerTimer.current);
    },
    [],
  );

  return (
    <div className={styles.layout}>
      <Sidebar maxSeenIndex={maxSeenIndex} />
      <main className={styles.main}>
        <div className={styles.formContainer}>
          <header className={styles.pageHeader}>
            <p className={styles.pageEyebrow}>Multi-Section Form</p>
            <h1 className={styles.pageTitle}>Complete Your Profile</h1>
            <p className={styles.pageDesc}>
              Fill in all sections below. Your progress is saved as you scroll.
            </p>
          </header>
          <Formik
            initialValues={INITIAL_VALUES}
            validateOnChange={true}
            validateOnBlur={false}
            onSubmit={(values, { setSubmitting }) => {
              setSubmitAttempted(true);
              setSubmitting(false);
            }}
          >
            {(formik) => {
              useEffect(() => {
                if (!submitAttempted) return;
                const hasNoErrors = Object.keys(formik.errors).length === 0;
                const allFilled = Object.values(formik.values).every(
                  (v) => v && v.toString().trim() !== "",
                );
                if (hasNoErrors && allFilled) {
                  onFormComplete();
                }
              }, [formik.values, formik.errors, submitAttempted]);

              const handleSubmitClick = async () => {
                setSubmitAttempted(true);
                const errors = await formik.validateForm();
                const hasNoErrors = Object.keys(errors).length === 0;
                const allFilled = Object.values(formik.values).every(
                  (v) => v && v.toString().trim() !== "",
                );
                if (hasNoErrors && allFilled) {
                  onFormComplete();
                }
              };

              const sharedProps = { submitAttempted };

              return (
                <Form
                  noValidate
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
                      e.preventDefault();
                    }
                  }}
                >
                  <section id="section-a" className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <span className={styles.sectionTag}>A</span>
                      <div>
                        <h2 className={styles.sectionTitle}>
                          Section A — Personal Info
                        </h2>
                        <p className={styles.sectionDesc}>
                          Tell us about yourself
                        </p>
                      </div>
                    </div>
                    <div className={styles.fields}>
                      <FormField
                        {...sharedProps}
                        name="fullName"
                        label="Full Name"
                        placeholder="e.g. Jane Doe"
                        validator="required"
                      />
                      <FormField
                        {...sharedProps}
                        name="email"
                        label="Email Address"
                        type="email"
                        placeholder="e.g. jane@example.com"
                        validator="email"
                      />
                      <FormField
                        {...sharedProps}
                        name="dateOfBirth"
                        label="Date of Birth"
                        type="date"
                        placeholder=""
                        validator="required"
                      />
                    </div>
                  </section>
                  <section id="section-b" className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <span className={styles.sectionTag}>B</span>
                      <div>
                        <h2 className={styles.sectionTitle}>
                          Section B — Contact Details
                        </h2>
                        <p className={styles.sectionDesc}>
                          How can we reach you?
                        </p>
                      </div>
                    </div>
                    <div className={styles.fields}>
                      <FormField
                        {...sharedProps}
                        name="phone"
                        label="Phone Number"
                        type="tel"
                        placeholder="e.g. +1 234 567 8900"
                        validator="phone"
                      />
                      <FormField
                        {...sharedProps}
                        name="address"
                        label="Street Address"
                        placeholder="e.g. 123 Maple Street"
                        validator="required"
                      />
                      <FormField
                        {...sharedProps}
                        name="city"
                        label="City"
                        placeholder="e.g. New York"
                        validator="required"
                      />
                    </div>
                  </section>
                  <section id="section-c" className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <span className={styles.sectionTag}>C</span>
                      <div>
                        <h2 className={styles.sectionTitle}>
                          Section C — Professional Background
                        </h2>
                        <p className={styles.sectionDesc}>
                          Your work experience
                        </p>
                      </div>
                    </div>
                    <div className={styles.fields}>
                      <FormField
                        {...sharedProps}
                        name="company"
                        label="Company Name"
                        placeholder="e.g. Acme Corp"
                        validator="required"
                      />
                      <FormField
                        {...sharedProps}
                        name="jobTitle"
                        label="Job Title"
                        placeholder="e.g. Senior Designer"
                        validator="required"
                      />
                      <FormField
                        {...sharedProps}
                        name="yearsExp"
                        label="Years of Experience"
                        type="number"
                        placeholder="e.g. 5"
                        validator="required"
                      />
                    </div>
                  </section>
                  <section id="section-d" className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <span className={styles.sectionTag}>D</span>
                      <div>
                        <h2 className={styles.sectionTitle}>
                          Section D — Preferences
                        </h2>
                        <p className={styles.sectionDesc}>
                          Customize your experience
                        </p>
                      </div>
                    </div>
                    <div className={styles.fields}>
                      <FormField
                        {...sharedProps}
                        name="contactMethod"
                        label="Preferred Contact Method"
                        as="select"
                        placeholder="Select a method"
                        validator="required"
                        options={[
                          { value: "email", label: "Email" },
                          { value: "phone", label: "Phone" },
                          { value: "sms", label: "SMS" },
                          { value: "mail", label: "Postal Mail" },
                        ]}
                      />
                      <FormField
                        {...sharedProps}
                        name="newsletter"
                        label="Newsletter Frequency"
                        as="select"
                        placeholder="Select frequency"
                        validator="required"
                        options={[
                          { value: "daily", label: "Daily" },
                          { value: "weekly", label: "Weekly" },
                          { value: "monthly", label: "Monthly" },
                          { value: "never", label: "Never" },
                        ]}
                      />
                      <FormField
                        {...sharedProps}
                        name="notes"
                        label="Additional Notes"
                        as="textarea"
                        placeholder="Anything else you'd like us to know…"
                        validator="required"
                      />
                    </div>
                  </section>
                  <div className={styles.submitRow}>
                    <button
                      type="submit"
                      className={styles.submitBtn}
                      onClick={handleSubmitClick}
                    >
                      <span>Submit Form</span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </button>
                    {submitAttempted &&
                      Object.keys(formik.errors).length > 0 && (
                        <p className={styles.errorBanner}>
                          ⚠ Please fix {Object.keys(formik.errors).length} error
                          {Object.keys(formik.errors).length > 1
                            ? "s"
                            : ""}{" "}
                          above before submitting.
                        </p>
                      )}
                    {submitAttempted &&
                      Object.keys(formik.errors).length === 0 &&
                      Object.values(formik.values).every(
                        (v) => v && v.toString().trim() !== "",
                      ) && (
                        <p className={styles.successBanner}>
                          ✓ Form is complete! Processing your submission…
                        </p>
                      )}
                  </div>
                </Form>
              );
            }}
          </Formik>
        </div>
      </main>
      <ShimmerLoader visible={showShimmer} />
    </div>
  );
}
