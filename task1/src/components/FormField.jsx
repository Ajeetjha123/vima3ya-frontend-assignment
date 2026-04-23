import { useField } from "formik";
import styles from "./FormField.module.css";
const VALIDATORS = {
  email: (value) => {
    if (!value || value.trim() === "") return "This field is required";
    if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value.trim()))
      return "Please enter a valid email address";
    return undefined;
  },
  phone: (value) => {
    if (!value || value.trim() === "") return "This field is required";
    if (!/^\+?[\d\s\-().]{7,20}$/.test(value.trim()))
      return "Please enter a valid phone number";
    return undefined;
  },
  required: (value) => {
    if (!value || (typeof value === "string" && value.trim() === ""))
      return "This field is required";
    return undefined;
  },
};
const FormField = ({
  label,
  name,
  type = "text",
  placeholder,
  validator,
  errorMessage,
  submitAttempted,
  as: Component = "input",
  options,
}) => {
  const validate = (value) => {
    let errMsg;

    if (validator && VALIDATORS[validator]) {
      errMsg = VALIDATORS[validator](value);
    } else {
      // Default: required
      if (!value || (typeof value === "string" && value.trim() === "")) {
        errMsg = "This field is required";
      }
    }

    if (errMsg && errorMessage) return errorMessage;
    return errMsg;
  };

  const [field, meta] = useField({ name, validate });

  const showError = submitAttempted && Boolean(meta.error);

  return (
    <div
      className={`${styles.fieldWrapper} ${showError ? styles.hasError : ""}`}
    >
      {label && (
        <label className={styles.label} htmlFor={name}>
          {label}
        </label>
      )}

      {Component === "select" ? (
        <select
          {...field}
          id={name}
          className={`${styles.input} ${showError ? styles.inputError : ""}`}
        >
          <option value="" disabled>
            {placeholder || "Select an option"}
          </option>
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : Component === "textarea" ? (
        <textarea
          {...field}
          id={name}
          placeholder={placeholder}
          className={`${styles.input} ${styles.textarea} ${showError ? styles.inputError : ""}`}
          rows={3}
        />
      ) : (
        <input
          {...field}
          id={name}
          type={type}
          placeholder={placeholder}
          className={`${styles.input} ${showError ? styles.inputError : ""}`}
        />
      )}

      <div
        className={`${styles.errorMsg} ${showError ? styles.errorVisible : ""}`}
      >
        {showError && <span>⚠ {meta.error}</span>}
      </div>
    </div>
  );
};

export default FormField;
