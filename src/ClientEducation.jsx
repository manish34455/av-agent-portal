import { api as portalApi } from "./portal"
// Agent intake uses the client education steps and document validation.
// Verification and dispatch are separate from the company review submission.
import React, { useState, useMemo, useRef, useEffect } from "react";
import Cropper from "react-easy-crop";
import toast from "react-hot-toast";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
const INITIAL_EDU_FORM_DATA = {
  loan_type: "domestic",
  application_mode: "",
  lead_source: "",
  reference_name: "",
  reference_mobile: "",
  name: "",
  date_of_birth: "",
  birthday_whatsapp_opt_in: false,
  mobile: "",
  email: "",
  pan: "",
  highest_qualification: "",
  country: "",
  course: "",
  loan_amount: "",
  gender: "male",
  marital_status: "single",
  co_applicant_type: "none",
  co_applicant_relation: "",
  co_applicants: [],
  "student.email": "",
  "student.mobile": "",
  "student.pan_number": "",
  "student.cibil_score": "",
  "student.score": "",
  "student.father_mobile": "",
  "student.father_email": "",
  "student.mother_mobile": "",
  "student.mother_email": "",
  "student.grandmother": "",
  "student.granny": "",
  "student.ref1_name": "",
  "student.ref1_mobile": "",
  "student.ref1_email": "",
  "student.ref2_name": "",
  "student.ref2_mobile": "",
  "student.ref2_email": "",
  "student.offer_letter_status": "",
  "student.higher_secondary_type": "12th",
  "student.tenth_digilocker_status": "yes",
  "student.tenth_digilocker_reason": "",
  "student.twelfth_digilocker_status": "yes",
  "student.twelfth_digilocker_reason": "",
  "student.degree_digilocker_status": "yes",
  "student.degree_digilocker_reason": "",
  "student.dmc_digilocker_status": "yes",
  "student.dmc_digilocker_reason": "",
  "student.experience_status": "no",
  "coapplicant.email": "",
  "coapplicant.mobile": "",
  "coapplicant.pan_number": "",
  "coapplicant.cibil_score": "",
  "coapplicant.year_of_job": "",
  "coapplicant.designation": "",
  "coapplicant.year_of_business": "",
  "coapplicant.office_address": "",
  "coapplicant.business_address": "",
  "coapplicant.pension_slip_status": "no",
  "husband.mobile": "",
  "property.no_property": false,
  "property.owner_name": "",
  "property.owner_father": "",
  "property.loan_on_property": false,
  "property.loan_details": "",
  "property.area_sqft": "",
  "property.valuation": "",
  "property.location": "domestic",
  "property.remark": "",
};

const normalizeCoApplicantTypes = (coType) => {
  if (Array.isArray(coType))
    return coType.filter((type) => type && type !== "none");
  return coType && coType !== "none" ? [coType] : [];
};

const hasCoApplicant = (coType) => normalizeCoApplicantTypes(coType).length > 0;

const formatCoApplicantTypes = (coType) => {
  const types = normalizeCoApplicantTypes(coType);
  return types.length ? types.join(", ") : "none";
};

const CIBIL_SCORE_CHECK_CHARGE=20
const STUDENT_CIBIL_MIN_SCORE = 680;
const coApplicantTypeOptions = [
  { value: "business", label: "Business" },
  { value: "agriculture", label: "Agriculture" },
  { value: "salaried", label: "Salaried" },
  { value: "pension", label: "Pension" },
  { value: "others", label: "Others" },
];

const basicCoApplicantRelations = [
  { value: "mother", label: "Mother" },
  { value: "father", label: "Father" },
  { value: "brother", label: "Brother" },
  { value: "sister", label: "Sister" },
];

const graduateCoApplicantRelations = [
  ...basicCoApplicantRelations,
  { value: "aunt", label: "Aunt" },
  { value: "uncle", label: "Uncle" },
  { value: "cousin", label: "Cousin" },
  { value: "spouse", label: "Spouse" },
  { value: "guardian", label: "Guardian" },
];

const getCoApplicantRelationOptions = (qualification) => {
  if (["Graduation", "Post Graduation"].includes(qualification)) {
    return graduateCoApplicantRelations;
  }

  if (["10th", "12th"].includes(qualification)) {
    return basicCoApplicantRelations;
  }

  return [];
};

const isTwelfthPassQualification = (q) => q === "12th";
const isGraduateQualification = (q) =>
  ["Graduation", "Post Graduation"].includes(q);
const isPostGraduateQualification = (q) => q === "Post Graduation";

const buildSteps = (coType, maritalStatus, loanType, isEditMode, includeAgentStep = false, applicationMode = "", isAgentUser = false) => {
  const steps = [];
  // Loan Type step only for new applications (not edit mode)
  if (!isEditMode) {
    steps.push({ id: "loan_type", label: "Loan Type" });
    if (!isAgentUser) {
      steps.push({ id: "application_source", label: "Application Source" });
    }
  }
  if (includeAgentStep && applicationMode !== "direct_customer") {
    steps.push({ id: "agent", label: "Select Agent / SP" });
  }
  steps.push({ id: "basic", label: "Basic Details" });
  steps.push({ id: "student", label: "Student" });
  if (hasCoApplicant(coType)) {
    steps.push({ id: "coapplicant", label: "Co-Applicant" });
  }
  if (maritalStatus === "married") {
    steps.push({ id: "spouse", label: "Spouse" });
  }
  // Property step only for Abroad applications
  if (loanType === "abroad") {
    steps.push({ id: "property", label: "Property" });
  }
  steps.push({ id: "review", label: "Review & Submit" });
  return steps;
};

// ─── Design tokens ────────────────────────────────────────────────────────────

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 " +
  "shadow-sm transition-all duration-150 focus:border-indigo-400 focus:outline-none " +
  "focus:ring-3 focus:ring-indigo-100 placeholder:text-slate-300";
const selectCls = inputCls + " cursor-pointer";

const formatFileFieldLabel = (key) =>
  key
    .split(".")
    .pop()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const openFilePreview = (file) => {
  const url = URL.createObjectURL(file);
  window.open(url, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

// ─── Primitives ───────────────────────────────────────────────────────────────

const Field = ({ label, required, className = "", children }) => (
  <div className={className}>
    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-slate-400">
      {label}
      {required && <span className="ml-0.5 text-rose-400">*</span>}
    </label>
    {children}
  </div>
);

const FilePill = ({ name, files, existingFiles }) => {
  if (files[name]) {
    return (
      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        ✓ {files[name].name}
      </span>
    );
  }
  if (existingFiles && existingFiles[name]) {
    const url = existingFiles[name];
    const fileName = url.split("/").pop() || "Uploaded file";
    return (
      <a
        href={url.startsWith("http") ? url : `${import.meta.env.VITE_EDU_LOAN_API_BASE_URL?.replace(/\/api\/?$/, "") || portalApi.slice(0,-4)}${url}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 hover:bg-sky-100 transition-colors"
      >
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.172 13.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
        {fileName.length > 25 ? fileName.slice(0, 22) + "..." : fileName} (uploaded)
      </a>
    );
  }
  return null;
};

const FileInput = ({ label, name, files, onChange, required, existingFiles, isCorrectionTarget }) => {
  const hasExisting = existingFiles && Boolean(existingFiles[name]);
  const existingFileName = hasExisting && typeof existingFiles[name] === "string"
    ? existingFiles[name].split("/").pop().split("?")[0]
    : "";

  return (
    <Field label={label} required={required && !hasExisting}>
      <label
        className={`flex cursor-pointer items-center gap-2 rounded-xl border border-dashed px-3.5 py-2.5 text-sm transition-all hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-500 ${isCorrectionTarget
            ? "border-amber-300 bg-amber-50/60 text-amber-600"
            : hasExisting && !files[name]
              ? "border-emerald-300 bg-emerald-50/60 text-emerald-700 font-medium"
              : files[name]
                ? "border-indigo-300 bg-indigo-50/60 text-indigo-700 font-medium"
                : "border-slate-200 bg-slate-50 text-slate-400"
          }`}
      >
        <svg
          className="h-4 w-4 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
          />
        </svg>
        <span className="truncate">
          {files[name]
            ? files[name].name
            : hasExisting
              ? existingFileName
                ? `✓ Attached: ${existingFileName}`
                : "✓ Document Attached (Click to replace)"
              : "Click to upload"}
        </span>
        <input type="file" name={name} onChange={onChange} className="hidden" />
      </label>
      {isCorrectionTarget && (
        <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-600">
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          Correction needed
        </span>
      )}
    </Field>
  );
};

const upper = (s) => (s || "").toUpperCase();

const coApplicantTypeDocFields = {
  salaried: [
    { label: "Bank Statement(8 Month Latest Bank Statement)", key: "bank_statement" },
    { label: "ITR(3 Year Latest)", key: "itr" },
    { label: "Salary Slip(3 Month Latest Salary Slips)", key: "salary_slip" },
  ],
  agriculture: [
    { label: "Bank Statement(8 Month Latest Bank Statement)", key: "bank_statement" },
    { label: "ITR(3 Year Latest)", key: "itr" },
    { label: "J Form(3 Year Latest)", key: "j_form" },
    { label: "MSME/GST", key: "gst" },
  ],
  pension: [
    { label: "Bank Statement(8 Month Latest Bank Statement)", key: "bank_statement" },
    { label: "ITR(3 Year Latest)", key: "itr" },
    { label: "PPO Letter", key: "ppo" },
  ],
  business: [
    { label: "Bank Statement", key: "bank_statement" },
    { label: "ITR(3Year)", key: "itr" },
    { label: "GST / MSME", key: "gst" },
    { label: "Business Photos", key: "business_photos" },
  ],
  others: [
    { label: "Bank Statement", key: "bank_statement" },
    { label: "ITR", key: "itr" },
  ],
};

const buildCoApplicantDocs = (coType, prefix = "coapplicant") => {
  const coTypes = normalizeCoApplicantTypes(coType);
  const typeDocs = coTypes
    .flatMap((type) => coApplicantTypeDocFields[type] || [])
    .filter((field, index, fields) => fields.findIndex((item) => item.key === field.key) === index);
  return [
    { label: "Photo(Passport size)", key: "photo_passport", required: true },
    { label: "Aadhaar Front", key: "aadhaar_front", required: true },
    { label: "Aadhaar Back", key: "aadhaar_back", required: true },
    { label: "PAN Card front", key: "pan", required: true },
    ...typeDocs.map((doc) => ({ ...doc, required: true })),
  ].map((doc) => ({ ...doc, name: `${prefix}.${doc.key}` }));
};

const CoApplicantTypeSelect = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const selectedTypes = normalizeCoApplicantTypes(value);
  const selectedLabels = coApplicantTypeOptions
    .filter((option) => selectedTypes.includes(option.value))
    .map((option) => option.label);

  const updateValue = (nextValue) => {
    onChange({ target: { name: "co_applicant_type", value: nextValue } });
  };

  const toggleNone = () => {
    updateValue("none");
    setOpen(false);
  };

  const toggleType = (type) => {
    const nextTypes = selectedTypes.includes(type)
      ? selectedTypes.filter((selectedType) => selectedType !== type)
      : [...selectedTypes, type];

    updateValue(nextTypes.length ? nextTypes : "none");
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={
          selectCls +
          " flex min-h-[42px] items-center justify-between text-left"
        }
      >
        <span
          className={
            selectedLabels.length ? "text-slate-800" : "text-slate-300"
          }
        >
          {selectedLabels.length
            ? selectedLabels.join(", ")
            : "Select the Co-applicant"}
        </span>
        <svg
          className={`h-4 w-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl shadow-slate-200/70">
          <label className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50">
            <input
              type="checkbox"
              checked={!selectedTypes.length}
              onChange={toggleNone}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
            />
            <span>No Co-applicant</span>
          </label>

          {coApplicantTypeOptions.map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50"
            >
              <input
                type="checkbox"
                checked={selectedTypes.includes(option.value)}
                onChange={() => toggleType(option.value)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Step: Basic ──────────────────────────────────────────────────────────────

const StepBasic = ({ data, onChange, correctionFields = [], autoCibilLoading, autoCibilError, loanType }) => {
  const relationOptions = getCoApplicantRelationOptions(
    data.highest_qualification,
  );

  const correctionInputCls = (fieldName) =>
    correctionFields.includes(fieldName)
      ? inputCls + " border-amber-300 bg-amber-50/40 ring-2 ring-amber-100"
      : inputCls;

  const correctionSelectCls = (fieldName) =>
    correctionFields.includes(fieldName)
      ? selectCls + " border-amber-300 bg-amber-50/40 ring-2 ring-amber-100"
      : selectCls;

  const CorrectionHint = ({ fieldName }) =>
    correctionFields.includes(fieldName) ? (
      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-600">
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
        Correction needed
      </span>
    ) : null;

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field label="Applicant Name/Student Name" required>
        <input
          type="text"
          name="name"
          value={data.name}
          onChange={onChange}
          className={correctionInputCls("name")}
          placeholder="Full legal name"
        />
        <CorrectionHint fieldName="name" />
      </Field>
      <Field label="Student date of birth">
        <input type="date" name="date_of_birth" value={data.date_of_birth || ""} onChange={onChange} max={new Date().toLocaleDateString("en-CA")} className={correctionInputCls("date_of_birth")} />
        <CorrectionHint fieldName="date_of_birth" />
      </Field>
      <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 sm:col-span-2">
        <input type="checkbox" name="birthday_whatsapp_opt_in" checked={!!data.birthday_whatsapp_opt_in} onChange={onChange} className="mt-1 accent-indigo-600" />
        <span>The applicant agrees to receive birthday greetings from your company on WhatsApp at the student mobile number below. Optional; permission can be withdrawn by contacting our team. Wishes apply to sanctioned or disbursed applications.</span>
      </label>
      <Field label="Student Mobile Number" required>
        <input
          type="text"
          name="mobile"
          value={data.mobile}
          onChange={onChange}
          className={correctionInputCls("mobile")}
          placeholder="10-digit mobile number"
        />
        <CorrectionHint fieldName="mobile" />
      </Field>
      <Field label="Student Email Address" required>
        <input
          type="email"
          name="email"
          value={data.email}
          onChange={onChange}
          className={correctionInputCls("email")}
          placeholder="e.g. john.doe@example.com"
        />
        <CorrectionHint fieldName="email" />
      </Field>
      {loanType !== "domestic" && (
        <Field label="Student PAN Number">
          <input
            name="pan"
            value={data.pan}
            onChange={onChange}
            className={correctionInputCls("pan")}
            placeholder="ABCDE1234F"
            maxLength={10}
            style={{ textTransform: "uppercase" }}
          />
          <CorrectionHint fieldName="pan" />
          <p className="mt-2 text-xs font-bold text-slate-400">
            Credit checks are pending separate verification. No fee is charged for review.
          </p>
          {data.pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(data.pan) && (
            <p className="mt-2 text-xs font-bold text-amber-500">
              Enter valid PAN format like ABCDE1234F.
            </p>
          )}
          {data.pan &&
            /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(data.pan) &&
            !/^[0-9]{10}$/.test(data.mobile || "") && (
              <p className="mt-2 text-xs font-bold text-amber-500">
                Enter 10-digit mobile number to check CIBIL score.
              </p>
            )}
          {autoCibilLoading && (
            <p className="mt-2 text-xs font-bold text-indigo-500">
              Checking CIBIL score...
            </p>
          )}
          {autoCibilError && (
            <p className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600">
              {autoCibilError}
            </p>
          )}
          {!autoCibilLoading &&
            !autoCibilError &&
            data["student.cibil_score"] && (
              <div
                className={`mt-2 rounded-lg border px-3 py-2 text-xs font-bold ${Number(data["student.cibil_score"]) >= STUDENT_CIBIL_MIN_SCORE
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-rose-200 bg-rose-50 text-rose-600"
                  }`}
              >
                CIBIL Score: {data["student.cibil_score"]} -{" "}
                {Number(data["student.cibil_score"]) >= STUDENT_CIBIL_MIN_SCORE
                  ? "You are eligible."
                  : "You are not eligible."}
              </div>
            )}
        </Field>
      )}
      <Field label="Highest Qualification" required>
        <select
          name="highest_qualification"
          value={data.highest_qualification}
          onChange={onChange}
          className={selectCls}
        >
          <option value="">Select Highest Qualification</option>
          <option value="12th">12th Pass</option>
          <option value="Graduation">Graduation (Bachelor's)</option>
          <option value="Post Graduation">Post Graduation (Master's)</option>
        </select>
      </Field>
      <Field label="Loan Amount (₹)" required>
        <input
          type="number"
          name="loan_amount"
          value={data.loan_amount}
          onChange={onChange}
          className={correctionInputCls("loan_amount")}
          placeholder="e.g. 1500000"
          step="0.01"
        />
        <CorrectionHint fieldName="loan_amount" />
      </Field>
      <Field label="Course" required>
        <input
          type="text"
          name="course"
          value={data.course}
          onChange={onChange}
          className={correctionInputCls("course")}
          placeholder="e.g. MBA, MBBS"
        />
        <CorrectionHint fieldName="course" />
      </Field>
      {/* <Field label="Country of Study">
      <input type="text" name="country" value={data.country} onChange={onChange} className={inputCls} placeholder="e.g. India, USA" />
    </Field> */}
      {loanType === "abroad" && (
        <Field label="Country of Study" required>
          <select
            name="country"
            value={data.country}
            onChange={onChange}
            className={correctionSelectCls("country")}
          >
            <option value="">Select Country</option>
            <option value="Canada">Canada</option>
            <option value="UK">UK</option>
            <option value="Australia">Australia</option>
            <option value="USA">USA</option>
            <option value="New Zealand">New Zealand</option>
            <option value="Spain">Spain</option>
            <option value="Finland">Finland</option>
            <option value="Germany">Germany</option>
            <option value="Cyprus">Cyprus</option>
            <option value="Malta">Malta</option>
            <option value="Georgia">Georgia</option>
            <option value="Other">Other</option>
          </select>
        </Field>
      )}
      {/* Loan Type dropdown removed — selection is now the dedicated first step */}
      <Field label="Gender">
        <select
          name="gender"
          value={data.gender}
          onChange={onChange}
          className={selectCls}
        >
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </Field>
      <Field label="Marital Status">
        <select
          name="marital_status"
          value={data.marital_status}
          onChange={onChange}
          className={selectCls}
        >
          <option value="single">Single</option>
          <option value="married">Married</option>
        </select>
      </Field>
      <Field label="Co-Applicant Type" required>
        <CoApplicantTypeSelect
          value={data.co_applicant_type}
          onChange={onChange}
        />
      </Field>
      {hasCoApplicant(data.co_applicant_type) &&
        getCoApplicantRelationOptions(data.highest_qualification).length >
        0 && (
          <Field label="Co-Applicant Relation" required>
            <select
              name="co_applicant_relation"
              value={data.co_applicant_relation}
              onChange={onChange}
              className={selectCls}
            >
              <option value="">Select Relation</option>
              {getCoApplicantRelationOptions(data.highest_qualification).map(
                (opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ),
              )}
            </select>
          </Field>
        )}
    </div>
  );
};

// ─── Step: Student ────────────────────────────────────────────────────────────

const StepStudent = ({
  data,
  files,
  existingFiles = {},
  correctionFields = [],
  onChange,
  onFileChange,
  onCheckCibil,
  cibilLoading,
  cibilVerified,
  loanType,
}) => {
  const [dmcCount, setDmcCount] = useState(1);
  const [digilockerDmcCount, setDigilockerDmcCount] = useState(1);
  const qualification = data.highest_qualification;

  const isAbroad = loanType === "abroad";
  const isDomestic = loanType === "domestic";

  const baseDocs = [
    { label: "Photo(Passport size)", name: "student.photo", required: true },
    // Domestic: single Aadhaar Card; Abroad: Front + Back
    ...(isAbroad
      ? [
        { label: "Aadhaar Front", name: "student.aadhaar_front", required: true },
        { label: "Aadhaar Back", name: "student.aadhaar_back", required: true },
      ]
      : [
        { label: "Aadhaar Card", name: "student.aadhaar_front", required: true },
      ]),
    { label: "PAN Card front", name: "student.pan", required: true },
    // PAN Card back only required for Abroad
    ...(isAbroad ? [{ label: "PAN Card back", name: "student.pan_back", required: true }] : []),
    // Passport only required for Abroad
    ...(isAbroad ? [{ label: "Passport front", name: "student.passport" }] : []),
    // Electricity Bill only required for Abroad
    ...(isAbroad
      ? [{ label: "Electricity Bill/Property Tax/Registry", name: "student.electricity_bill", required: true }]
      : []),
    { type: "heading", text: isAbroad ? "Family Member Documents (Father & Mother)" : "Family Member Documents (Father)" },

    {
      label: "Father Photo(Passport size)",
      name: "student.father_photo",
      required: true,
    },
    {
      label: "Father Adhar Card",
      name: "student.father_adhar",
      required: true,
    },
    {
      label: "Father Pan card front",
      name: "student.father_pan",
      required: true,
    },
    {
      label: "Father Pan card back",
      name: "student.father_pan_back",
      required: true,
    },
    // Mother documents only required for Abroad
    ...(isAbroad
      ? [
        {
          label: "Mother photo(passport size)",
          name: "student.mother_photo",
          required: true,
        },
        {
          label: "Mother Adhar card",
          name: "student.mother_adhar",
          required: true,
        },
        {
          label: "Mother pan card front",
          name: "student.mother_pan",
          required: true,
        },
        {
          label: "Mother pan card back",
          name: "student.mother_pan_back",
          required: true,
        },
      ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Contact & Identity */}
      {/* <div>
      <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">Contact & Identity</p>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Field label="Email">
          <input type="email" name="student.email" value={data['student.email']} onChange={onChange} className={inputCls} placeholder="student@email.com" />
        </Field>
        <Field label="Mobile" required>
          <input name="student.mobile" value={data['student.mobile']} onChange={onChange} className={inputCls} placeholder="10-digit number" />
        </Field>
        <Field label="PAN Number" required>
          <input name="student.pan_number" value={data['student.pan_number']} onChange={onChange} className={inputCls} placeholder="ABCDE1234F" maxLength={10} style={{ textTransform: 'uppercase' }} />
        </Field>
      </div>
    </div> */}

      {/* CIBIL */}
      {/* <CibilCard
      scoreKey="student.cibil_score"
      data={data}
      onChange={onChange}
      onCheck={onCheckCibil}
      loading={cibilLoading}
      verified={cibilVerified}
      color="blue"
      hint="Requires Student Mobile & PAN to be filled first."
    /> */}
      <div>
        <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          Documents
        </p>

        {/* Offer Letter — status first, upload only when available */}

        {/* DigiLocker Verified Documents */}
        {(isTwelfthPassQualification(qualification) ||
          isGraduateQualification(qualification)) && (
            <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                DigiLocker Verified Documents
              </p>
              <div className="space-y-5">
                {/* 10th DigiLocker */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="10th DigiLocker Verified Document?" required>
                    <select
                      name="student.tenth_digilocker_status"
                      value={data["student.tenth_digilocker_status"] || "yes"}
                      onChange={onChange}
                      className={selectCls}
                    >
                      <option value="yes">Yes — Upload DigiLocker Verified Document</option>
                      <option value="no">No — Enter Reason</option>
                    </select>
                  </Field>
                  {data["student.tenth_digilocker_status"] === "no" ? (
                    <Field label="Reason for not having 10th DigiLocker Document" required>
                      <input
                        type="text"
                        name="student.tenth_digilocker_reason"
                        value={data["student.tenth_digilocker_reason"] || ""}
                        onChange={onChange}
                        placeholder="Enter reason"
                        className={inputCls}
                      />
                    </Field>
                  ) : (
                    <div>
                      <FileInput
                        label="Upload 10th DigiLocker Verified Document"
                        name="student.tenth_digilocker_doc"
                        files={files}
                        existingFiles={existingFiles}
                        onChange={onFileChange}
                        required
                        isCorrectionTarget={correctionFields.includes("student.tenth_digilocker_doc")}
                      />
                      <FilePill name="student.tenth_digilocker_doc" files={files} existingFiles={existingFiles} />
                    </div>
                  )}
                </div>

                {/* 12th DigiLocker */}
                {(isTwelfthPassQualification(qualification) ||
                  (isGraduateQualification(qualification) &&
                    data["student.higher_secondary_type"] !== "diploma")) && (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <Field label="12th DigiLocker Verified Document?" required>
                        <select
                          name="student.twelfth_digilocker_status"
                          value={data["student.twelfth_digilocker_status"] || "yes"}
                          onChange={onChange}
                          className={selectCls}
                        >
                          <option value="yes">Yes — Upload DigiLocker Verified Document</option>
                          <option value="no">No — Enter Reason</option>
                        </select>
                      </Field>
                      {data["student.twelfth_digilocker_status"] === "no" ? (
                        <Field label="Reason for not having 12th DigiLocker Document" required>
                          <input
                            type="text"
                            name="student.twelfth_digilocker_reason"
                            value={data["student.twelfth_digilocker_reason"] || ""}
                            onChange={onChange}
                            placeholder="Enter reason"
                            className={inputCls}
                          />
                        </Field>
                      ) : (
                        <div>
                          <FileInput
                            label="Upload 12th DigiLocker Verified Document"
                            name="student.twelfth_digilocker_doc"
                            files={files}
                            existingFiles={existingFiles}
                            onChange={onFileChange}
                            required
                            isCorrectionTarget={correctionFields.includes("student.twelfth_digilocker_doc")}
                          />
                          <FilePill name="student.twelfth_digilocker_doc" files={files} existingFiles={existingFiles} />
                        </div>
                      )}
                    </div>
                  )}

                {/* Graduation DigiLocker & DMC DigiLocker */}
                {isGraduateQualification(qualification) && (
                  <>
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <Field label="Graduation DigiLocker Verified Document?" required>
                        <select
                          name="student.degree_digilocker_status"
                          value={data["student.degree_digilocker_status"] || "yes"}
                          onChange={onChange}
                          className={selectCls}
                        >
                          <option value="yes">Yes — Upload DigiLocker Verified Document</option>
                          <option value="no">No — Enter Reason</option>
                        </select>
                      </Field>
                      {data["student.degree_digilocker_status"] === "no" ? (
                        <Field label="Reason for not having Graduation DigiLocker Document" required>
                          <input
                            type="text"
                            name="student.degree_digilocker_reason"
                            value={data["student.degree_digilocker_reason"] || ""}
                            onChange={onChange}
                            placeholder="Enter reason"
                            className={inputCls}
                          />
                        </Field>
                      ) : (
                        <div>
                          <FileInput
                            label="Upload Graduation DigiLocker Verified Document"
                            name="student.degree_digilocker_doc"
                            files={files}
                            existingFiles={existingFiles}
                            onChange={onFileChange}
                            required
                            isCorrectionTarget={correctionFields.includes("student.degree_digilocker_doc")}
                          />
                          <FilePill name="student.degree_digilocker_doc" files={files} existingFiles={existingFiles} />
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <Field label="DMC DigiLocker Verified Document?" required>
                          <select
                            name="student.dmc_digilocker_status"
                            value={data["student.dmc_digilocker_status"] || "yes"}
                            onChange={onChange}
                            className={selectCls}
                          >
                            <option value="yes">Yes — Upload DigiLocker Verified DMC(s)</option>
                            <option value="no">No — Enter Reason</option>
                          </select>
                        </Field>
                        {data["student.dmc_digilocker_status"] === "no" && (
                          <Field label="Reason for not having DMC DigiLocker Document" required>
                            <input
                              type="text"
                              name="student.dmc_digilocker_reason"
                              value={data["student.dmc_digilocker_reason"] || ""}
                              onChange={onChange}
                              placeholder="Enter reason"
                              className={inputCls}
                            />
                          </Field>
                        )}
                      </div>
                      {data["student.dmc_digilocker_status"] !== "no" && (
                        <div>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {Array.from({ length: digilockerDmcCount }, (_, i) => (
                              <div key={`digilocker-dmc-${i + 1}`}>
                                <FileInput
                                  label={`DigiLocker Verified DMC ${i + 1}`}
                                  name={`student.digilocker_dmc_${i + 1}`}
                                  files={files}
                                  existingFiles={existingFiles}
                                  onChange={onFileChange}
                                  required={i === 0}
                                  isCorrectionTarget={correctionFields.includes(`student.digilocker_dmc_${i + 1}`)}
                                />
                                <FilePill
                                  name={`student.digilocker_dmc_${i + 1}`}
                                  files={files}
                                  existingFiles={existingFiles}
                                />
                              </div>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => setDigilockerDmcCount((c) => c + 1)}
                            className="mt-3 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                          >
                            + Add another DigiLocker DMC
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

        {/* Academic documents — based on highest qualification */}
        {(isTwelfthPassQualification(qualification) ||
          isGraduateQualification(qualification)) && (
            <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Academic Documents
              </p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <FileInput
                    label="10th Marksheet"
                    name="student.tenth"
                    files={files}
                    existingFiles={existingFiles}
                    onChange={onFileChange}
                    required
                    isCorrectionTarget={correctionFields.includes("student.tenth")}
                  />
                  <FilePill name="student.tenth" files={files} existingFiles={existingFiles} />
                </div>

                {isTwelfthPassQualification(qualification) && (
                  <div>
                    <FileInput
                      label="12th Marksheet"
                      name="student.twelfth"
                      files={files}
                      existingFiles={existingFiles}
                      onChange={onFileChange}
                      required
                      isCorrectionTarget={correctionFields.includes("student.twelfth")}
                    />
                    <FilePill name="student.twelfth" files={files} existingFiles={existingFiles} />
                  </div>
                )}

                {isGraduateQualification(qualification) && (
                  <>
                    <Field label="12th or Diploma" required>
                      <select
                        name="student.higher_secondary_type"
                        value={data["student.higher_secondary_type"]}
                        onChange={onChange}
                        className={selectCls}
                      >
                        <option value="12th">12th Marksheet</option>
                        <option value="diploma">Diploma</option>
                      </select>
                    </Field>
                    <Field label="Additional Qualification">
                      <select
                        name="student.additional_qualification"
                        value={data["student.additional_qualification"]}
                        onChange={onChange}
                        className={selectCls}
                      >
                        <option value="">None</option>
                        <option value="iti">ITI</option>
                        <option value="polytechnic">Polytechnic Diploma</option>
                        <option value="vocational">Vocational Certificate</option>
                        <option value="skill">
                          Skill Development Certificate
                        </option>
                        <option value="other">Other</option>
                      </select>
                    </Field>

                    {data["student.additional_qualification"] && (
                      <div>
                        <FileInput
                          label="Upload Additional Qualification Certificate"
                          name="student.additional_qualification_certificate"
                          files={files}
                          existingFiles={existingFiles}
                          onChange={onFileChange}
                          isCorrectionTarget={correctionFields.includes("student.additional_qualification_certificate")}
                        />
                        <FilePill
                          name="student.additional_qualification_certificate"
                          files={files}
                          existingFiles={existingFiles}
                        />
                      </div>
                    )}
                    <div>
                      {data["student.higher_secondary_type"] === "diploma" ? (
                        <>
                          <FileInput
                            label="Diploma"
                            name="student.diploma"
                            files={files}
                            existingFiles={existingFiles}
                            onChange={onFileChange}
                            required
                            isCorrectionTarget={correctionFields.includes("student.diploma")}
                          />
                          <FilePill name="student.diploma" files={files} existingFiles={existingFiles} />
                        </>
                      ) : (
                        <>
                          <FileInput
                            label="12th Marksheet"
                            name="student.twelfth"
                            files={files}
                            existingFiles={existingFiles}
                            onChange={onFileChange}
                            required
                            isCorrectionTarget={correctionFields.includes("student.twelfth")}
                          />
                          <FilePill name="student.twelfth" files={files} existingFiles={existingFiles} />
                        </>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                        DMC Uploads
                      </p>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {Array.from({ length: dmcCount }, (_, i) => (
                          <div key={`dmc-${i + 1}`}>
                            <FileInput
                              label={`DMC ${i + 1}`}
                              name={`student.dmc_${i + 1}`}
                              files={files}
                              existingFiles={existingFiles}
                              onChange={onFileChange}
                              required
                              isCorrectionTarget={correctionFields.includes(`student.dmc_${i + 1}`)}
                            />
                            <FilePill
                              name={`student.dmc_${i + 1}`}
                              files={files}
                              existingFiles={existingFiles}
                            />
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setDmcCount((c) => c + 1)}
                        className="mt-3 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                      >
                        + Add another DMC
                      </button>
                    </div>
                    <div>
                      <FileInput
                        label="Bachelor's Degree"
                        name="student.degree"
                        files={files}
                        existingFiles={existingFiles}
                        onChange={onFileChange}
                        required
                        isCorrectionTarget={correctionFields.includes("student.degree")}
                      />
                      <FilePill name="student.degree" files={files} existingFiles={existingFiles} />
                    </div>
                    {isPostGraduateQualification(qualification) && (
                      <div>
                        <FileInput
                          label="Post Graduate / Master's Degree"
                          name="student.post_graduation_degree"
                          files={files}
                          existingFiles={existingFiles}
                          onChange={onFileChange}
                          required
                          isCorrectionTarget={correctionFields.includes("student.post_graduation_degree")}
                        />
                        <FilePill
                          name="student.post_graduation_degree"
                          files={files}
                          existingFiles={existingFiles}
                        />
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

        {/* Experience — graduates / post-grad only */}
        {isGraduateQualification(qualification) && (
          <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <Field label="Experience Status">
              <select
                name="student.experience_status"
                value={data["student.experience_status"]}
                onChange={onChange}
                className={selectCls}
              >
                <option value="no">No experience</option>
                <option value="have">I have experience</option>
              </select>
            </Field>
            {data["student.experience_status"] === "have" && (
              <div className="mt-4">
                <FileInput
                  label="Experience Letter"
                  name="student.experience_letter"
                  files={files}
                  existingFiles={existingFiles}
                  onChange={onFileChange}
                  required
                  isCorrectionTarget={correctionFields.includes("student.experience_letter")}
                />
                <FilePill name="student.experience_letter" files={files} existingFiles={existingFiles} />
              </div>
            )}
            {data["student.experience_status"] === "no" && (
              <p className="mt-3 text-xs font-medium text-slate-500">
                No experience letter upload required.
              </p>
            )}
          </div>
        )}
        <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <Field label="Offer Letter Status" required>
            <select
              name="student.offer_letter_status"
              value={data["student.offer_letter_status"]}
              onChange={onChange}
              className={selectCls}
            >
              <option value="applied">
                Applied (offer letter not received yet)
              </option>
              <option value="have">I have the offer letter</option>
            </select>
          </Field>
          {data["student.offer_letter_status"] === "have" && (
            <div className="mt-4">
              <FileInput
                label="Upload Offer Letter"
                name="student.offer_letter"
                files={files}
                existingFiles={existingFiles}
                onChange={onFileChange}
                required
                isCorrectionTarget={correctionFields.includes("student.offer_letter")}
              />
              <FilePill name="student.offer_letter" files={files} existingFiles={existingFiles} />
            </div>
          )}
          {data["student.offer_letter_status"] === "applied" && (
            <p className="mt-3 text-xs font-medium text-slate-500">
              No upload needed for now. You may share your offer letter later
              once you receive it.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {baseDocs.map((doc, index) => {
            if (doc.type === "heading") {
              return (
                <div key={index} className="sm:col-span-2 mt-6 mb-2">
                  <div className="border-t border-slate-200 pt-4">
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                      Family Member Documents
                    </p>

                    <p className="text-xs text-slate-500">
                      Please upload the required documents for the student's
                      father and mother.
                    </p>
                  </div>
                </div>
              );
            }

            return (
              <div key={doc.name}>
                <FileInput
                  label={doc.label}
                  name={doc.name}
                  files={files}
                  existingFiles={existingFiles}
                  onChange={onFileChange}
                  required={doc.required}
                  isCorrectionTarget={correctionFields.includes(doc.name)}
                />
                <FilePill name={doc.name} files={files} existingFiles={existingFiles} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Academic */}
      {/* Family */}
      <div>
        <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          Family Details
        </p>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {/*
          FIX-4: father_mobile & mother_mobile are collected here but are NOT fields
          in the current Django StudentDetails model. They will be ignored by the
          serializer unless corresponding model fields are added via migration.
          TODO: Add `father_mobile` and `mother_mobile` CharField to StudentDetails.
        */}
          <Field label="Father Mobile" required>
            <input
              name="student.father_mobile"
              value={data["student.father_mobile"]}
              onChange={onChange}
              className={inputCls}
            />
          </Field>
          <Field label="Father email" required>
            <input
              name="student.father_email"
              value={data["student.father_email"]}
              onChange={onChange}
              className={inputCls}
            />
          </Field>
          {isAbroad && (
            <>
              <Field label="Mother Mobile" required>
                <input
                  name="student.mother_mobile"
                  value={data["student.mother_mobile"]}
                  onChange={onChange}
                  className={inputCls}
                />
              </Field>
              <Field label="Mother email" required>
                <input
                  name="student.mother_email"
                  value={data["student.mother_email"]}
                  onChange={onChange}
                  className={inputCls}
                />
              </Field>
            </>
          )}
          {isAbroad && (
            <>
              <Field label="Grandmother Name">
                <input
                  name="student.grandmother"
                  value={data["student.grandmother"]}
                  onChange={onChange}
                  className={inputCls}
                />
              </Field>
              <Field label="Granny Name">
                <input
                  name="student.granny"
                  value={data["student.granny"]}
                  onChange={onChange}
                  className={inputCls}
                />
              </Field>
            </>
          )}
        </div>
      </div>

      {/* References — only for Abroad */}
      {!isDomestic && (
        <div>
          <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            References
          </p>
          <div className="space-y-6">
            <div>
              <p className="mb-3 text-xs font-semibold text-slate-600">
                Reference 1
              </p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <Field label="Name" required>
                  <input
                    name="student.ref1_name"
                    value={data["student.ref1_name"]}
                    onChange={onChange}
                    className={inputCls}
                    placeholder="Full name"
                  />
                </Field>
                <Field label="Mobile Number" required>
                  <input
                    name="student.ref1_mobile"
                    value={data["student.ref1_mobile"]}
                    onChange={onChange}
                    className={inputCls}
                    placeholder="10-digit number"
                  />
                </Field>
                <Field label="Email" required>
                  <input
                    type="email"
                    name="student.ref1_email"
                    value={data["student.ref1_email"]}
                    onChange={onChange}
                    className={inputCls}
                    placeholder="email@example.com"
                  />
                </Field>
                <Field label="Address" className="sm:col-span-3" required>
                  <input
                    name="student.ref1_address"
                    value={data["student.ref1_address"]}
                    onChange={onChange}
                    className={inputCls}
                    placeholder="Full address"
                  />
                </Field>
              </div>
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold text-slate-600">
                Reference 2
              </p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <Field label="Name" required>
                  <input
                    name="student.ref2_name"
                    value={data["student.ref2_name"]}
                    onChange={onChange}
                    className={inputCls}
                    placeholder="Full name"
                  />
                </Field>
                <Field label="Mobile Number" required>
                  <input
                    name="student.ref2_mobile"
                    value={data["student.ref2_mobile"]}
                    onChange={onChange}
                    className={inputCls}
                    placeholder="10-digit number"
                  />
                </Field>
                <Field label="Email" required>
                  <input
                    type="email"
                    name="student.ref2_email"
                    value={data["student.ref2_email"]}
                    onChange={onChange}
                    className={inputCls}
                    placeholder="email@example.com"
                  />
                </Field>
                <Field label="Address" className="sm:col-span-3" required>
                  <input
                    name="student.ref2_address"
                    value={data["student.ref2_address"]}
                    onChange={onChange}
                    className={inputCls}
                    placeholder="Full address"
                  />
                </Field>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Documents */}

      {loanType !== "domestic" && !cibilVerified && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-700">
          ⚠ Student credit verification is pending separate processing.
        </div>
      )}
    </div>
  );
};

// ─── Step: Co-Applicant ───────────────────────────────────────────────────────

const StepCoApplicant = ({
  onRemoveExtraFiles,
  data,
  files,
  existingFiles = {},
  correctionFields = [],
  onChange,
  onFileChange,
  onCheckCoCibil,
  coCibilLoading,
  coCibilVerified,
  bankVerified,
  onBankVerified,
  applicationId,
  autoCibilLoading,
  autoCibilError,
  loanType,
  bankPayload,
}) => {
  const coTypes = normalizeCoApplicantTypes(data.co_applicant_type);
  const isDomestic = loanType === "domestic";
  const extraCoApplicants = Array.isArray(data.co_applicants) ? data.co_applicants : [];
  const updateExtraCoApplicant = (index, field, value) => {
    const next = extraCoApplicants.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [field]: value } : item,
    );
    onChange({ target: { name: "co_applicants", value: next } });
  };
  const addExtraCoApplicant = () => {
    onChange({
      target: {
        name: "co_applicants",
        value: [
          ...extraCoApplicants,
          {
            relation: "",
            type: normalizeCoApplicantTypes(data.co_applicant_type)[0] || "salaried",
            mobile: "",
            email: "",
            pan_number: "",
            cibil_score: "",
            year_of_job: "",
            designation: "",
            employee_id: "",
            year_of_business: "",
            office_address: "",
            business_address: "",
            pension_slip_status: "no",
          },
        ],
      },
    });
  };
  const removeExtraCoApplicant = (index) => {
    const removedIndex = index + 1;
    onChange({
      target: {
        name: "co_applicants",
        value: extraCoApplicants.filter((_, itemIndex) => itemIndex !== index),
      },
    });
    onRemoveExtraFiles((items) => Object.fromEntries(Object.entries(items).flatMap(([key, value]) => {
      const match = key.match(/^coapplicants\[(\d+)\]\.(.+)$/);
      if (!match) return [[key, value]];
      const fileIndex = Number(match[1]);
      if (fileIndex === removedIndex) return [];
      return [[`coapplicants[${fileIndex > removedIndex ? fileIndex - 1 : fileIndex}].${match[2]}`, value]];
    })));
  };

  // FIX-7: guard — should never render with coType='none' (buildSteps prevents it)
  // but defensive null/none check prevents a charAt crash
  if (!coTypes.length) return null;

  const typeDocFields = {
    salaried: [
      {
        label: "Bank Statement(8 Month Latest Bank Statement)",
        name: "coapplicant.bank_statement",
      },
      { label: "ITR(3 Year Latest)", name: "coapplicant.itr" },
      {
        label: "Salary Slip(3 Month Latest Salary Slips)",
        name: "coapplicant.salary_slip",
      },
    ],
    agriculture: [
      {
        label: "Bank Statement(8 Month Latest Bank Statement)",
        name: "coapplicant.bank_statement",
      },
      { label: "ITR(3 Year Latest)", name: "coapplicant.itr" },
      { label: "J Form(3 Year Latest)", name: "coapplicant.j_form" },
      { label: "MSME/GST", name: "coapplicant.gst" },
      // { label: 'Income Certificate', name: 'coapplicant.income_certificate' },
    ],
    pension: [
      {
        label: "Bank Statement(8 Month Latest Bank Statement)",
        name: "coapplicant.bank_statement",
      },
      { label: "ITR(3 Year Latest)", name: "coapplicant.itr" },
      { label: "PPO Letter", name: "coapplicant.ppo" },
    ],
    business: [
      { label: "Bank Statement", name: "coapplicant.bank_statement" },
      { label: "ITR(3Year)", name: "coapplicant.itr" },
      { label: "GST / MSME", name: "coapplicant.gst" },
      { label: "Business Photos", name: "coapplicant.business_photos" },
    ],
    others: [
      { label: "Bank Statement", name: "coapplicant.bank_statement" },
      { label: "ITR", name: "coapplicant.itr" },
    ],
  };
  const typeDocs = coTypes
    .flatMap((type) => typeDocFields[type] || [])
    .filter(
      (field, index, fields) =>
        fields.findIndex((item) => item.name === field.name) === index,
    );
  const typeLabel = coTypes
    .map((type) => type.charAt(0).toUpperCase() + type.slice(1))
    .join(", ");

  return (
    <div className="space-y-6">
      {/* Type badge */}
      <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
        Type: {typeLabel}
      </div>

      {/* Contact */}
      <div>
        <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          Contact & Identity
        </p>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <Field label="Mobile" required>
            <input
              name="coapplicant.mobile"
              value={data["coapplicant.mobile"]}
              onChange={onChange}
              className={inputCls}
              placeholder="10-digit number"
            />
          </Field>
          <Field label="Email" required>
            <input
              type="email"
              name="coapplicant.email"
              value={data["coapplicant.email"]}
              onChange={onChange}
              className={inputCls}
              placeholder="coapplicant@email.com"
            />
          </Field>
          <Field label="PAN Number" required>
            <input
              name="coapplicant.pan_number"
              value={data["coapplicant.pan_number"]}
              onChange={onChange}
              className={inputCls}
              placeholder="ABCDE1234F"
              maxLength={10}
              required
              style={{ textTransform: "uppercase" }}
            />
            {autoCibilLoading && !isDomestic && (
              <p className="mt-2 text-xs font-bold text-indigo-500">
                Checking CIBIL score... Rs. {CIBIL_SCORE_CHECK_CHARGE} will be charged per hit.
              </p>
            )}
            {!isDomestic && (
              <p className="mt-2 text-xs font-bold text-slate-400">
                Credit checks are pending separate verification. No fee is charged for review.
              </p>
            )}
            {autoCibilError && !isDomestic && (
              <p className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600">
                {autoCibilError}
              </p>
            )}
            {!autoCibilLoading &&
              !autoCibilError &&
              data["coapplicant.cibil_score"] &&
              !isDomestic && (
                <div
                  className={`mt-2 rounded-lg border px-3 py-2 text-xs font-bold ${Number(data["coapplicant.cibil_score"]) >= 680
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-rose-200 bg-rose-50 text-rose-600"
                    }`}
                >
                  CIBIL Score: {data["coapplicant.cibil_score"]} -{" "}
                  {Number(data["coapplicant.cibil_score"]) >= 680
                    ? "You are eligible."
                    : "You are not eligible."}
                </div>
              )}
          </Field>
          {coTypes.includes("salaried") && (
            <>
              <Field label="Year of Job" required>
                <input
                  type="number"
                  name="coapplicant.year_of_job"
                  value={data["coapplicant.year_of_job"]}
                  onChange={onChange}
                  className={inputCls}
                  placeholder="e.g. 2025"
                  min="0"
                />
              </Field>
              <Field label="Designation" required>
                <input
                  name="coapplicant.designation"
                  value={data["coapplicant.designation"]}
                  onChange={onChange}
                  className={inputCls}
                  placeholder="Job designation"
                />
              </Field>
              <Field label="Employee ID(if have)">
                <input
                  name="coapplicant.employee_id"
                  value={data["coapplicant.employee_id"]}
                  onChange={onChange}
                  className={inputCls}
                  placeholder="Employee ID"
                />
              </Field>
            </>
          )}
          {coTypes.includes("agriculture") && (
            <Field label="Year of Business" required>
              <input
                type="number"
                name="coapplicant.year_of_business"
                value={data["coapplicant.year_of_business"]}
                onChange={onChange}
                className={inputCls}
                placeholder="e.g. 2020"
                min="0"
              />
            </Field>
          )}

          {coTypes.includes("business") && (
            <Field label="Business Address" className="sm:col-span-3" required>
              <input
                name="coapplicant.business_address"
                value={data["coapplicant.business_address"]}
                onChange={onChange}
                className={inputCls}
                placeholder="Business address"
              />
            </Field>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-dashed border-indigo-200 bg-indigo-50/40 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-black text-slate-900">Additional Co-Applicants</p>
          </div>
          <button
            type="button"
            onClick={addExtraCoApplicant}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-black uppercase tracking-wider text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="mr-1 inline-block h-4 w-4" aria-hidden="true" /> Add Co-Applicant
          </button>
        </div>

        {extraCoApplicants.length > 0 && (
          <div className="mt-4 space-y-4">
            {extraCoApplicants.map((coApplicant, index) => (
              <div key={`extra-coapplicant-${index}`} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-500">
                    Co-Applicant {index + 2}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeExtraCoApplicant(index)}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-black uppercase text-rose-700 transition hover:bg-rose-100"
                  >
                    <Trash2 className="mr-1 inline-block h-3 w-3" aria-hidden="true" /> Remove
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <Field label="Co-Applicant Relation" required>
                    <select
                      value={coApplicant.relation || ""}
                      onChange={(event) => updateExtraCoApplicant(index, "relation", event.target.value)}
                      className={selectCls}
                    >
                      <option value="">Select relation</option>
                      {getCoApplicantRelationOptions(data.highest_qualification).map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Co-Applicant Type" required>
                    <select
                      value={coApplicant.type || formatCoApplicantTypes(data.co_applicant_type)}
                      onChange={(event) => updateExtraCoApplicant(index, "type", event.target.value)}
                      className={selectCls}
                    >
                      {coApplicantTypeOptions.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Mobile" required>
                    <input
                      value={coApplicant.mobile || ""}
                      onChange={(event) => updateExtraCoApplicant(index, "mobile", event.target.value.replace(/\D/g, "").slice(0, 10))}
                      className={inputCls}
                      placeholder="10-digit number"
                    />
                  </Field>
                  <Field label="Email" required>
                    <input
                      type="email"
                      value={coApplicant.email || ""}
                      onChange={(event) => updateExtraCoApplicant(index, "email", event.target.value)}
                      className={inputCls}
                      placeholder="coapplicant@email.com"
                    />
                  </Field>
                  <Field label="PAN Number" required>
                    <input
                      value={coApplicant.pan_number || ""}
                      onChange={(event) => updateExtraCoApplicant(index, "pan_number", event.target.value.toUpperCase().slice(0, 10))}
                      className={inputCls}
                      placeholder="ABCDE1234F"
                      maxLength={10}
                      style={{ textTransform: "uppercase" }}
                    />
                  </Field>
                  {normalizeCoApplicantTypes(coApplicant.type || data.co_applicant_type).includes("salaried") && (
                    <>
                      <Field label="Year of Job">
                        <input type="number" value={coApplicant.year_of_job || ""} onChange={(event) => updateExtraCoApplicant(index, "year_of_job", event.target.value)} className={inputCls} />
                      </Field>
                      <Field label="Designation">
                        <input value={coApplicant.designation || ""} onChange={(event) => updateExtraCoApplicant(index, "designation", event.target.value)} className={inputCls} />
                      </Field>
                      <Field label="Employee ID(if have)">
                        <input value={coApplicant.employee_id || ""} onChange={(event) => updateExtraCoApplicant(index, "employee_id", event.target.value)} className={inputCls} />
                      </Field>
                    </>
                  )}
                  {normalizeCoApplicantTypes(coApplicant.type || data.co_applicant_type).includes("agriculture") && (
                    <Field label="Year of Business">
                      <input type="number" value={coApplicant.year_of_business || ""} onChange={(event) => updateExtraCoApplicant(index, "year_of_business", event.target.value)} className={inputCls} />
                    </Field>
                  )}
                  {normalizeCoApplicantTypes(coApplicant.type || data.co_applicant_type).includes("business") && (
                    <Field label="Business Address" className="sm:col-span-3">
                      <input value={coApplicant.business_address || ""} onChange={(event) => updateExtraCoApplicant(index, "business_address", event.target.value)} className={inputCls} />
                    </Field>
                  )}
                </div>
                {normalizeCoApplicantTypes(coApplicant.type || data.co_applicant_type).includes("pension") && (
                  <div className="mt-5">
                    <Field label="Pension Slip" required>
                      <select
                        value={coApplicant.pension_slip_status || "no"}
                        onChange={(event) => updateExtraCoApplicant(index, "pension_slip_status", event.target.value)}
                        className={selectCls}
                      >
                        <option value="no">Don't have pension slip</option>
                        <option value="have">I have pension slip</option>
                      </select>
                    </Field>
                  </div>
                )}
                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {[
                    ...buildCoApplicantDocs(coApplicant.type || data.co_applicant_type, `coapplicants[${index + 1}]`),
                    ...(!isDomestic ? [{ label: "PAN Card back", name: `coapplicants[${index + 1}].pan_back`, required: true }] : []),
                    ...(normalizeCoApplicantTypes(coApplicant.type || data.co_applicant_type).includes("pension") && coApplicant.pension_slip_status === "have"
                      ? [{ label: "Upload Pension Slip", name: `coapplicants[${index + 1}].pension_slip`, required: true }]
                      : []),
                  ].map(({ label, name, required }) => (
                    <div key={name}>
                      <FileInput
                        label={label}
                        name={name}
                        files={files}
                        existingFiles={existingFiles}
                        onChange={onFileChange}
                        required={required}
                        isCorrectionTarget={correctionFields.includes(name)}
                      />
                      <FilePill name={name} files={files} existingFiles={existingFiles} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {coTypes.includes("pension") && (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <Field label="Pension Slip" required>
            <select
              name="coapplicant.pension_slip_status"
              value={data["coapplicant.pension_slip_status"]}
              onChange={onChange}
              className={selectCls}
            >
              <option value="no">Don't have pension slip</option>
              <option value="have">I have pension slip</option>
            </select>
          </Field>
          {data["coapplicant.pension_slip_status"] === "have" && (
            <div className="mt-4">
              <FileInput
                label="Upload Pension Slip"
                name="coapplicant.pension_slip"
                files={files}
                existingFiles={existingFiles}
                onChange={onFileChange}
                required
                isCorrectionTarget={correctionFields.includes("coapplicant.pension_slip")}
              />
              <FilePill name="coapplicant.pension_slip" files={files} existingFiles={existingFiles} />
            </div>
          )}
        </div>
      )}

      {/* Bank Statement */}

      <FileInput name="coapplicant.bank_statement" label="Bank statement" files={files} existingFiles={existingFiles} onChange={onFileChange}/>

      {/* Documents */}
      <div>
        <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          Identity Documents
        </p>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {[
            {
              label: "Photo(Passport size)",
              name: "coapplicant.photo_passport",
              required: true,
            },
            {
              label: "Aadhaar Front",
              name: "coapplicant.aadhaar_front",
              required: true,
            },
            {
              label: "Aadhaar Back",
              name: "coapplicant.aadhaar_back",
              required: true,
            },
            {
              label: "PAN Card front",
              name: "coapplicant.pan",
              required: true,
            },
            // PAN Card back only required for Abroad
            ...(!isDomestic ? [{ label: "PAN Card back", name: "coapplicant.pan_back", required: true }] : []),
            ...typeDocs.map((doc) => ({ ...doc, required: true })),
          ].map(({ label, name, required }) => (
            <div key={name}>
              <FileInput
                label={label}
                name={name}
                files={files}
                existingFiles={existingFiles}
                onChange={onFileChange}
                required={required}
                isCorrectionTarget={correctionFields.includes(name)}
              />
              <FilePill name={name} files={files} existingFiles={existingFiles} />
            </div>
          ))}
        </div>
      </div>

      {(!coCibilVerified || !bankVerified) && !isDomestic && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <span className="text-amber-500">⚠</span>
          <p className="text-xs font-semibold text-amber-700">
            {!coCibilVerified
              ? "Co-applicant credit verification (score ≥ 680) and bank analysis remain pending."
              : "Bank Statement Analysis is mandatory. Complete it to proceed to the next step."}
          </p>
        </div>
      )}
    </div>
  );
};

// ─── Step: Spouse ─────────────────────────────────────────────────────────────

const StepSpouse = ({ data, files, existingFiles = {}, correctionFields = [], onChange, onFileChange }) => (
  <div className="space-y-6">
    {/* FIX-8: clarifying info badge — HusbandDetails is for married applicants */}
    <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
      <span className="text-blue-400">ℹ</span>
      <p className="text-xs font-semibold text-blue-600">
        This section collects details for the applicant's spouse / marriage
        record.
      </p>
    </div>

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field label="Spouse Mobile" required>
        <input
          type="text"
          name="husband.mobile"
          value={data["husband.mobile"]}
          onChange={onChange}
          className={inputCls}
          placeholder="Spouse mobile number"
        />
      </Field>
    </div>

    <div>
      <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
        Documents
      </p>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {[
          {
            label: "Marriage Certificate",
            name: "husband.marriage_certificate",
            required: true,
          },
          {
            label: "Spouse Docs",
            name: "husband.husband_docs",
            required: true,
          },
          { label: "Father Docs", name: "husband.father_docs", required: true },
          { label: "Mother Docs", name: "husband.mother_docs", required: true },
          {
            label: "Address Proof",
            name: "husband.address_proof",
            required: true,
          },
        ].map(({ label, name, required }) => (
          <div key={name}>
            <FileInput
              label={label}
              name={name}
              files={files}
              existingFiles={existingFiles}
              onChange={onFileChange}
              required={required}
              isCorrectionTarget={correctionFields.includes(name)}
            />
            <FilePill name={name} files={files} existingFiles={existingFiles} />
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── Step: Loan Type ───────────────────────────────────────────────────────

const StepLoanType = ({ loanType, onChange }) => {
  const options = [
    {
      value: "domestic",
      label: "Domestic Education Loan",
      desc: "For studies within India",
      icon: (
        <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
        </svg>
      ),
    },
    {
      value: "abroad",
      label: "Abroad Education Loan",
      desc: "For studies outside India",
      icon: (
        <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          Select Loan Type
        </p>
        <p className="mb-5 text-xs text-slate-500">
          Choose the type of education loan you are applying for.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {options.map((opt) => {
          const isSelected = loanType === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() =>
                onChange({ target: { name: "loan_type", value: opt.value } })
              }
              className={[
                "relative flex flex-col items-center gap-3 rounded-2xl border-2 p-6 text-center transition-all duration-200",
                isSelected
                  ? "border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-100"
                  : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50",
              ].join(" ")}
            >
              {isSelected && (
                <span className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-white">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              )}
              <div className={[
                "flex h-14 w-14 items-center justify-center rounded-xl transition-colors",
                isSelected ? "bg-indigo-100 text-indigo-600" : "bg-slate-100 text-slate-400",
              ].join(" ")}>
                {opt.icon}
              </div>
              <div>
                <p className={[
                  "text-sm font-black",
                  isSelected ? "text-indigo-700" : "text-slate-700",
                ].join(" ")}>
                  {opt.label}
                </p>
                <p className="mt-1 text-xs text-slate-400">{opt.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ─── Step: Application Source ─────────────────────────────────────────────────

const StepProperty = ({ data, files, existingFiles = {}, correctionFields = [], onChange, onFileChange }) => {
  const noProperty = data["property.no_property"];

  return (
    <div className="space-y-6">
      {/* Loan Security Type — radio pill style */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          Loan Security
        </p>
        <div className="grid grid-cols-2 gap-4">
          {/* Secured */}
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="radio"
              name="property.no_property"
              checked={!data["property.no_property"]}
              onChange={() =>
                onChange({
                  target: {
                    name: "property.no_property",
                    type: "checkbox",
                    checked: false,
                  },
                })
              }
              className="mt-0.5 h-4 w-4 accent-indigo-600 cursor-pointer"
            />
            <div>
              <p className="text-sm font-bold text-slate-800">Secured Loan</p>
            </div>
          </label>

          {/* Unsecured */}
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="radio"
              name="property.no_property"
              checked={!!data["property.no_property"]}
              onChange={() =>
                onChange({
                  target: {
                    name: "property.no_property",
                    type: "checkbox",
                    checked: true,
                  },
                })
              }
              className="mt-0.5 h-4 w-4 accent-indigo-600 cursor-pointer"
            />
            <div>
              <p className="text-sm font-bold text-slate-800">Unsecured Loan</p>
            </div>
          </label>
        </div>
      </div>

      <div className={noProperty ? "pointer-events-none opacity-50" : ""}>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Owner Name" required>
            <input
              type="text"
              name="property.owner_name"
              value={data["property.owner_name"]}
              onChange={onChange}
              className={inputCls}
              placeholder="Property owner name"
            />
          </Field>
          <Field label="Owner's Father Name" required>
            <input
              type="text"
              name="property.owner_father"
              value={data["property.owner_father"]}
              onChange={onChange}
              className={inputCls}
              placeholder="Owner's father name"
            />
          </Field>
          <Field label="Type of property">
            <select
              name="property.location"
              value={data["property.location"]}
              onChange={onChange}
              className={selectCls}
            >
              <option value="Plot">Vacant Plot</option>
              <option value="commercial">Commercial</option>
              <option value="Resdential">Resdential</option>
            </select>
          </Field>
          <Field label="Area (Sq Ft)" required>
            <input
              type="number"
              step="0.01"
              name="property.area_sqft"
              value={data["property.area_sqft"]}
              onChange={onChange}
              className={inputCls}
              placeholder="e.g. 1200.00"
            />
          </Field>
          <Field label="Valuation (₹)" required>
            <input
              type="number"
              step="0.01"
              name="property.valuation"
              value={data["property.valuation"]}
              onChange={onChange}
              className={inputCls}
              placeholder="Market value"
            />
          </Field>
          <Field label="Remark">
            <input
              type="text"
              name="property.remark"
              value={data["property.remark"]}
              onChange={onChange}
              className={inputCls}
              placeholder="Any remarks"
            />
          </Field>
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition hover:bg-slate-100">
          <input
            type="checkbox"
            name="property.loan_on_property"
            checked={data["property.loan_on_property"]}
            onChange={onChange}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
          />
          <span className="text-sm font-semibold text-slate-700">
            Existing loan on this property?
          </span>
        </label>

        {data["property.loan_on_property"] && (
          <Field label="Loan Details" required>
            <input
              type="text"
              name="property.loan_details"
              value={data["property.loan_details"]}
              onChange={onChange}
              className={inputCls}
              placeholder="Bank name, outstanding amount, etc."
            />
          </Field>
        )}

        <div>
          <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Documents
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {[
              {
                label: "Property Documents",
                name: "property.documents",
                required: true,
              },
              {
                label: "Property Photos",
                name: "property.photos",
                required: true,
              },
            ].map(({ label, name, required }) => (
              <div key={name}>
                <FileInput
                  label={label}
                  name={name}
                  files={files}
                  existingFiles={existingFiles}
                  onChange={onFileChange}
                  required={required}
                  isCorrectionTarget={correctionFields.includes(name)}
                />
                <FilePill name={name} files={files} existingFiles={existingFiles} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Step: Review ─────────────────────────────────────────────────────────────

const ReviewRow = ({ label, value, format }) => {
  const raw = format ? format(value) : value;
  const displayValue = Array.isArray(raw) ? raw.join(", ") : raw;

  return displayValue !== "" &&
    displayValue !== null &&
    displayValue !== undefined ? (
    <div className="flex justify-between border-b border-slate-100 py-1.5 text-sm last:border-0">
      <span className="text-slate-400">{label}</span>
      <span className="max-w-[60%] truncate text-right font-semibold text-slate-800">
        {String(displayValue)}
      </span>
    </div>
  ) : null;
};

const ReviewSection = ({ title, items, data }) => (
  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
    <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
      {title}
    </p>
    {items.map(([label, key, format]) => (
      <ReviewRow key={key} label={label} value={data[key]} format={format} />
    ))}
  </div>
);

const StepReview = ({ data, files, existingFiles = {}, otpVerified, loanType }) => {
  const isAbroad = loanType === "abroad";

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
        ✓ Please review your details before submitting.{" "}
        {Object.keys(files).length > 0 &&
          `${Object.keys(files).length} file(s) attached.`}
      </div>

      {/* OTP Verification Status */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-900 mb-2">🔐 OTP Verification Status:</p>
        <p className="text-xs text-amber-700">
          {otpVerified ? (
            <span className="text-emerald-600 font-bold">✓ Both agent and student OTP verified</span>
          ) : (
            "This review submission does not verify OTPs. Verification is pending."
          )}
        </p>
      </div>
      <ReviewSection
        title="Basic Details"
        data={data}
        items={[
          ["Name", "name"],
          ["Loan Amount", "loan_amount"],
          ["Course", "course"],
          ...(isAbroad ? [["Country", "country"]] : []),
          ["Loan Type", "loan_type", (v) => (v === "domestic" ? "Domestic" : "Abroad")],
          ["Gender", "gender"],
          ["Marital Status", "marital_status"],
          ["Co-Applicant", "co_applicant_type"],
          ["Co-Applicant Relation", "co_applicant_relation"],
        ]}
      />
      <ReviewSection
        title="Student"
        data={data}
        items={[
          ["Email", "student.email"],
          ["Mobile", "student.mobile"],
          ...(isAbroad ? [["PAN", "student.pan_number"]] : []),
          ...(isAbroad ? [["CIBIL Score", "student.cibil_score"]] : []),
          ["Academic Score", "student.score"],
          ["Father Mobile", "student.father_mobile"],
          ["Mother Mobile", "student.mother_mobile"],
          ["Ref 1 Name", "student.ref1_name"],
          ["Ref 1 Mobile", "student.ref1_mobile"],
          ["Ref 1 Email", "student.ref1_email"],
          ["Ref 2 Name", "student.ref2_name"],
          ["Ref 2 Mobile", "student.ref2_mobile"],
          ["Ref 2 Email", "student.ref2_email"],
          [
            "Offer Letter",
            "student.offer_letter_status",
            (v) =>
              ({
                applied: "Applied (not received yet)",
                have: "Have offer letter",
              })[v] || v,
          ],
          ...(isGraduateQualification(data.highest_qualification)
            ? [
              [
                "12th / Diploma",
                "student.higher_secondary_type",
                (v) => (v === "diploma" ? "Diploma" : "12th Marksheet"),
              ],
              [
                "Experience",
                "student.experience_status",
                (v) => (v === "have" ? "Has experience" : "No experience"),
              ],
            ]
            : []),
        ]}
      />
      {hasCoApplicant(data.co_applicant_type) && (
        <ReviewSection
          title="Co-Applicant"
          data={data}
          items={[
            ["Email", "coapplicant.email"],
            ["Mobile", "coapplicant.mobile"],
            ["PAN", "coapplicant.pan_number"],
            ["CIBIL Score", "coapplicant.cibil_score"],
            ...(normalizeCoApplicantTypes(data.co_applicant_type).includes(
              "salaried",
            )
              ? [
                ["Year of Job", "coapplicant.year_of_job"],
                ["Designation", "coapplicant.designation"],
              ]
              : []),
            ...(normalizeCoApplicantTypes(data.co_applicant_type).includes(
              "agriculture",
            )
              ? [["Year of Business", "coapplicant.year_of_business"]]
              : []),
            ...(!normalizeCoApplicantTypes(data.co_applicant_type).includes(
              "pension",
            )
              ? [["Office Address", "coapplicant.office_address"]]
              : []),
            ...(normalizeCoApplicantTypes(data.co_applicant_type).includes(
              "pension",
            )
              ? [
                [
                  "Pension Slip",
                  "coapplicant.pension_slip_status",
                  (v) =>
                    v === "have" ? "Have pension slip" : "No pension slip",
                ],
              ]
              : []),
          ]}
        />
      )}
      {hasCoApplicant(data.co_applicant_type) && (data.co_applicants || []).map((coApplicant, index) => (
        <ReviewSection
          key={`review-coapplicant-${index}`}
          title={`Co-Applicant ${index + 2}`}
          data={coApplicant}
          items={[
            ["Relation", "relation"], ["Type", "type"],
            ["Mobile", "mobile"], ["Email", "email"], ["PAN", "pan_number"],
            ["Year of Job", "year_of_job"], ["Designation", "designation"],
            ["Employee ID", "employee_id"], ["Year of Business", "year_of_business"],
            ["Business Address", "business_address"], ["Pension Slip", "pension_slip_status"],
          ]}
        />
      ))}
      {data.marital_status === "married" && (
        <ReviewSection title="Spouse" data={data} items={[["Mobile", "husband.mobile"]]} />
      )}
      {/* Property section only for Abroad */}
      {isAbroad && (
        <ReviewSection
          title="Property"
          data={data}
          items={
            data["property.no_property"]
              ? [
                [
                  "Has Property",
                  "property.no_property",
                  (v) => (v ? "No" : "Yes"),
                ],
              ]
              : [
                [
                  "Has Property",
                  "property.no_property",
                  (v) => (v ? "No" : "Yes"),
                ],
                ["Owner Name", "property.owner_name"],
                ["Owner's Father", "property.owner_father"],
                ["Location", "property.location"],
                ["Area (sqft)", "property.area_sqft"],
                ["Valuation", "property.valuation"],
                [
                  "Loan on Property",
                  "property.loan_on_property",
                  (v) => (v ? "Yes" : "No"),
                ],
                ["Loan Details", "property.loan_details"],
                ["Remark", "property.remark"],
              ]
          }
        />
      )}
      {(Object.keys(files).length > 0 || Object.keys(existingFiles).length > 0) && (
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Uploaded Documents
          </p>
          <div className="space-y-1">
            {Object.entries(files).map(([key, file]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-3 border-b border-slate-100 py-2 text-sm last:border-0"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-700">
                    {formatFileFieldLabel(key)}
                  </p>
                  <p className="truncate text-xs text-slate-400">{file.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openFilePreview(file)}
                  className="shrink-0 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600 transition hover:bg-indigo-100"
                >
                  View
                </button>
              </div>
            ))}
            {Object.entries(existingFiles)
              .filter(([key]) => !files[key])
              .map(([key, url]) => {
                const fullUrl = url.startsWith("http")
                  ? url
                  : `${import.meta.env.VITE_EDU_LOAN_API_BASE_URL?.replace(/\/api\/?$/, "") || portalApi.slice(0,-4)}${url}`;
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-3 border-b border-slate-100 py-2 text-sm last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-700">
                        {formatFileFieldLabel(key)}
                      </p>
                      <p className="truncate text-xs text-sky-500">Previously uploaded</p>
                    </div>
                    <a
                      href={fullUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-600 transition hover:bg-sky-100"
                    >
                      View
                    </a>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};

const InteractiveImageCropModal = ({ file, onCancel, onSave }) => {
  const [image, setImage] = useState(""); const [crop, setCrop] = useState({ x: 0, y: 0 }); const [zoom, setZoom] = useState(1); const [rotation, setRotation] = useState(0); const [area, setArea] = useState(null);
  useEffect(() => { const url = URL.createObjectURL(file); setImage(url); return () => URL.revokeObjectURL(url); }, [file]);
  const complete = async () => { const img = new Image(); img.src = image; await new Promise((resolve) => { img.onload = resolve; }); const canvas = document.createElement("canvas"); canvas.width = area?.width || 1200; canvas.height = area?.height || 1200; const ctx = canvas.getContext("2d"); ctx.translate(canvas.width / 2, canvas.height / 2); ctx.rotate((rotation * Math.PI) / 180); ctx.translate(-canvas.width / 2, -canvas.height / 2); ctx.drawImage(img, -(area?.x || 0), -(area?.y || 0)); canvas.toBlob((blob) => onSave(new File([blob], file.name.replace(/\.[^.]+$/, "") + "-cropped.jpg", { type: "image/jpeg" })), "image/jpeg", 0.92); };
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4"><div className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl"><div className="flex items-center justify-between"><h3 className="text-lg font-black text-slate-900">Crop image</h3><button type="button" onClick={onCancel} className="text-sm font-bold text-slate-500">Cancel</button></div><p className="mt-1 text-xs text-slate-500">Drag the image and adjust every crop edge or corner. Use the grid to align the document.</p><div className="relative mt-4 h-[55vh] min-h-[320px] overflow-hidden rounded-xl bg-slate-950"><Cropper image={image} crop={crop} zoom={zoom} rotation={rotation} aspect={undefined} showGrid={true} onCropChange={setCrop} onCropComplete={(_, pixels) => setArea(pixels)} onZoomChange={setZoom} /></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold text-slate-500">Zoom<input type="range" min="1" max="4" step="0.05" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="mt-2 w-full" /></label><label className="text-xs font-bold text-slate-500">Rotate<input type="range" min="-180" max="180" step="1" value={rotation} onChange={(e) => setRotation(Number(e.target.value))} className="mt-2 w-full" /></label></div><button type="button" onClick={complete} className="mt-4 w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-black text-white">Use cropped image</button></div></div>;
};


export default function Education({submit}) {
  const [data,setData]=useState({...INITIAL_EDU_FORM_DATA,application_mode:"via_agent"})
  const [files,setFiles]=useState({}),[cropFile,setCropFile]=useState(null)
  const [currentStepId,setCurrentStepId]=useState("loan_type")
  const [consent,setConsent]=useState(false),[busy,setBusy]=useState(false)
  const existingFiles={}
  const steps=buildSteps(data.co_applicant_type,data.marital_status,data.loan_type,false,false,"via_agent",true)
  const currentIndex=steps.findIndex(step=>step.id===currentStepId)
  const Step={loan_type:StepLoanType,basic:StepBasic,student:StepStudent,coapplicant:StepCoApplicant,
    spouse:StepSpouse,property:StepProperty,review:StepReview}[currentStepId]
  function pending(){toast("Credit verification is separate from company review.")}
  const handleTextChange = (e) => {
    setConsent(false)
    const { name, value, type, checked, multiple, options } = e.target;
    setData((prev) => {
      let nextValue = type === "checkbox" ? checked : value;

      if (
        ["pan", "student.pan_number", "coapplicant.pan_number"].includes(name)
      ) {
        nextValue = String(nextValue).toUpperCase();
      }

      if (
        [
          "mobile",
          "student.mobile",
          "coapplicant.mobile",
          "husband.mobile",
        ].includes(name)
      ) {
        nextValue = String(nextValue).replace(/\D/g, "").slice(0, 10);
      }

      if (name === "co_applicant_type" && multiple) {
        const selected = Array.from(options)
          .filter((option) => option.selected)
          .map((option) => option.value);
        const selectedTypes = selected.filter(
          (typeValue) => typeValue !== "none",
        );
        const hadCoApplicant = hasCoApplicant(prev.co_applicant_type);

        if (!selected.length || (selected.includes("none") && hadCoApplicant)) {
          nextValue = "none";
        } else {
          nextValue = selectedTypes.length ? selectedTypes : "none";
        }
      }

      if (name === "co_applicant_type") {
        const types = normalizeCoApplicantTypes(nextValue);
        const next = { ...prev, [name]: nextValue };
        if (!types.includes("salaried")) {
          next["coapplicant.year_of_job"] = "";
          next["coapplicant.designation"] = "";
        }
        if (!types.includes("agriculture")) {
          next["coapplicant.year_of_business"] = "";
        }
        if (types.includes("pension")) {
          next["coapplicant.office_address"] = "";
        }
        if (!types.includes("pension")) {
          next["coapplicant.pension_slip_status"] = "no";
        }
        return next;
      }

      if (
        name === "highest_qualification" &&
        !isGraduateQualification(nextValue)
      ) {
        return {
          ...prev,
          [name]: nextValue,
          "student.experience_status": "no",
        };
      }

      if (name === "property.no_property" && nextValue === true) {
        return {
          ...prev,
          "property.no_property": true,
          "property.owner_name": "",
          "property.owner_father": "",
          "property.loan_on_property": false,
          "property.loan_details": "",
          "property.area_sqft": "",
          "property.valuation": "",
          "property.remark": "",
        };
      }

      // Clear country when switching to domestic
      if (name === "loan_type" && nextValue === "domestic") {
        return { ...prev, [name]: nextValue, country: "" };
      }

      return { ...prev, [name]: nextValue };
    });

    // Reset student verifications when identity fields change
    if (["student.pan_number", "student.mobile"].includes(name)) {

    }
    // Reset co-applicant verifications when identity fields change
    if (["coapplicant.pan_number", "coapplicant.mobile"].includes(name)) {




    }
    // If co-applicant type changes, clear all co-applicant gates
    if (name === "co_applicant_type") {




      let types = normalizeCoApplicantTypes(value);
      if (multiple) {
        const selected = Array.from(options)
          .filter((option) => option.selected)
          .map((option) => option.value)
          .filter((typeValue) => typeValue !== "none");
        types = selected.length ? selected : [];
      }
      if (!types.includes("pension")) {
        setFiles((prev) => {
          if (!prev["coapplicant.pension_slip"]) return prev;
          const { "coapplicant.pension_slip": _, ...rest } = prev;
          return rest;
        });
      }
    }
    // Clear offer letter file when user no longer has the document
    if (name === "student.offer_letter_status" && value !== "have") {
      setFiles((prev) => {
        if (!prev["student.offer_letter"]) return prev;
        const { "student.offer_letter": _, ...rest } = prev;
        return rest;
      });
    }
    // Clear experience letter when user has no experience
    if (name === "student.experience_status" && value !== "have") {
      setFiles((prev) => {
        if (!prev["student.experience_letter"]) return prev;
        const { "student.experience_letter": _, ...rest } = prev;
        return rest;
      });
    }
    // Clear 12th/diploma file when switching higher secondary type
    if (name === "student.higher_secondary_type") {
      setFiles((prev) => {
        const dropKey =
          value === "diploma" ? "student.twelfth" : "student.diploma";
        if (!prev[dropKey]) return prev;
        const { [dropKey]: _, ...rest } = prev;
        return rest;
      });
    }
    // Clear academic files when qualification changes
    if (name === "highest_qualification") {
      setFiles((prev) => {
        const next = { ...prev };
        ["student.twelfth", "student.diploma", "student.degree"].forEach(
          (key) => {
            delete next[key];
          },
        );
        if (value === "12th") {
          delete next["student.degree"];
        }
        if (value !== "Post Graduation") {
          delete next["student.post_graduation_degree"];
        }
        if (!isGraduateQualification(value)) {
          delete next["student.experience_letter"];
        }
        Object.keys(next).forEach((key) => {
          if (key.startsWith("student.dmc_")) delete next[key];
        });
        return next;
      });
    }
    // Clear pension slip when user no longer has it
    if (name === "coapplicant.pension_slip_status" && value !== "have") {
      setFiles((prev) => {
        if (!prev["coapplicant.pension_slip"]) return prev;
        const { "coapplicant.pension_slip": _, ...rest } = prev;
        return rest;
      });
    }
    // Clear property fields/files when user has no property
    if (name === "property.no_property" && checked) {
      setFiles((prev) => {
        if (!prev["property.documents"] && !prev["property.photos"])
          return prev;
        const {
          "property.documents": _,
          "property.photos": __,
          ...rest
        } = prev;
        return rest;
      });
    }
    // Clear loan-type-specific files when switching to domestic
    if (name === "loan_type" && value === "domestic") {
      setFiles((prev) => {
        const next = { ...prev };
        [
          "student.passport",
          "student.mother_photo",
          "student.mother_adhar",
          "student.mother_pan",
          "student.mother_pan_back",
          "property.documents",
          "property.photos",
        ].forEach((k) => delete next[k]);
        return next;
      });
    }
  };

  const handleFileChange = (e) => {
    setConsent(false)
    const { name, files: f } = e.target;
    if (f.length > 0) {
      const file = f[0];
      if (file.type.startsWith("image/")) setCropFile({ field: name, file });
      else setFiles((prev) => ({ ...prev, [name]: file }));
      e.target.value = "";
    }
  };
  // Helper: Check if a document exists (either newly uploaded or already on server)
  const hasDocument = (fieldName) => {
    return files[fieldName] || existingFiles[fieldName];
  };

  const goNext = () => {
    const isDomestic = data.loan_type === "domestic";
    if (currentStepId === "loan_type") {
      if (!data.loan_type || !["domestic", "abroad"].includes(data.loan_type)) {
        toast.error("Please select a Loan Type before continuing.");
        return;
      }
    }
    // ── 0b. Application Source Step ──────────────────────────────────────────
    if (currentStepId === "basic") {
      if (!data.name?.trim()) {
        toast.error("Applicant Name is required.");
        return;
      }
      if (!data.mobile || !/^[0-9]{10}$/.test(data.mobile)) {
        toast.error("A valid 10-digit Mobile Number is required.");
        return;
      }
      if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        toast.error("A valid Email Address is required.");
        return;
      }
      if (data.loan_type !== "domestic" && (!data.pan || !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(data.pan))) {
        toast.error("A valid PAN Number is required (e.g. ABCDE1234F).");
        return;
      }
      if (!data.highest_qualification) {
        toast.error("Highest Qualification is required.");
        return;
      }
      if (
        !data.loan_amount ||
        isNaN(parseFloat(data.loan_amount)) ||
        parseFloat(data.loan_amount) <= 0
      ) {
        toast.error("Loan Amount (> 0) is required.");
        return;
      }
      if (!data.course?.trim()) {
        toast.error("Course / Programme is required.");
        return;
      }
      // Country of Study required only for Abroad
      if (data.loan_type === "abroad" && !data.country) {
        toast.error("Country of Study is required for Abroad applications.");
        return;
      }
      if (
        hasCoApplicant(data.co_applicant_type) &&
        !data.co_applicant_relation
      ) {
        toast.error("Co-Applicant Relation is required.");
        return;
      }
    }

    // ── 2. Student Step ──────────────────────────────────────────────────────
    if (currentStepId === "student") {
      const studentScore = Number(data["student.cibil_score"] || 0);
      // if (!studentScore || studentScore < STUDENT_CIBIL_MIN_SCORE) {
      //   toast.error(
      //     studentScore
      //       ? `You are not eligible. Student CIBIL score must be at least ${STUDENT_CIBIL_MIN_SCORE}.`
      //       : "Student credit verification is pending separate processing.",
      //   );
      //   return;
      // }
      if (
        !data["student.father_mobile"] ||
        !/^[0-9]{10}$/.test(data["student.father_mobile"])
      ) {
        toast.error("Father Mobile Number (10 digits) is required.");
        return;
      }
      if (
        !data["student.father_email"] ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data["student.father_email"])
      ) {
        toast.error("Father Email Address is required.");
        return;
      }
      // Mother mobile/email only required for Abroad
      if (data.loan_type === "abroad") {
        if (
          !data["student.mother_mobile"] ||
          !/^[0-9]{10}$/.test(data["student.mother_mobile"])
        ) {
          toast.error("Mother Mobile Number (10 digits) is required.");
          return;
        }
        if (
          !data["student.mother_email"] ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data["student.mother_email"])
        ) {
          toast.error("Mother Email Address is required.");
          return;
        }
      }
      // Reference validation — only for Abroad loans
      if (data.loan_type !== "domestic") {
        if (!data["student.ref1_name"]?.trim()) {
          toast.error("Reference 1 Name is required.");
          return;
        }
        if (
          !data["student.ref1_mobile"] ||
          !/^[0-9]{10}$/.test(data["student.ref1_mobile"])
        ) {
          toast.error("Reference 1 Mobile Number (10 digits) is required.");
          return;
        }
        if (
          !data["student.ref1_email"] ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data["student.ref1_email"])
        ) {
          toast.error("Reference 1 Email is required.");
          return;
        }
        if (!data["student.ref1_address"]?.trim()) {
          toast.error("Reference 1 Address is required.");
          return;
        }
        if (!data["student.ref2_name"]?.trim()) {
          toast.error("Reference 2 Name is required.");
          return;
        }
        if (
          !data["student.ref2_mobile"] ||
          !/^[0-9]{10}$/.test(data["student.ref2_mobile"])
        ) {
          toast.error("Reference 2 Mobile Number (10 digits) is required.");
          return;
        }
        if (
          !data["student.ref2_email"] ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data["student.ref2_email"])
        ) {
          toast.error("Reference 2 Email is required.");
          return;
        }
        if (!data["student.ref2_address"]?.trim()) {
          toast.error("Reference 2 Address is required.");
          return;
        }
      }

      // Offer letter
      if (
        data["student.offer_letter_status"] === "have" &&
        !hasDocument("student.offer_letter")
      ) {
        toast.error("Offer Letter upload is required.");
        return;
      }

      // DigiLocker Verified Documents
      const q = data.highest_qualification;
      if (isTwelfthPassQualification(q) || isGraduateQualification(q)) {
        if (data["student.tenth_digilocker_status"] === "no") {
          if (!String(data["student.tenth_digilocker_reason"] || "").trim()) {
            toast.error("Please enter a reason for not having 10th DigiLocker Verified Document.");
            return;
          }
        } else if (!hasDocument("student.tenth_digilocker_doc")) {
          toast.error("10th DigiLocker Verified Document upload is required.");
          return;
        }
      }
      if (
        isTwelfthPassQualification(q) ||
        (isGraduateQualification(q) && data["student.higher_secondary_type"] !== "diploma")
      ) {
        if (data["student.twelfth_digilocker_status"] === "no") {
          if (!String(data["student.twelfth_digilocker_reason"] || "").trim()) {
            toast.error("Please enter a reason for not having 12th DigiLocker Verified Document.");
            return;
          }
        } else if (!hasDocument("student.twelfth_digilocker_doc")) {
          toast.error("12th DigiLocker Verified Document upload is required.");
          return;
        }
      }
      if (isGraduateQualification(q)) {
        if (data["student.degree_digilocker_status"] === "no") {
          if (!String(data["student.degree_digilocker_reason"] || "").trim()) {
            toast.error("Please enter a reason for not having Graduation DigiLocker Verified Document.");
            return;
          }
        } else if (!hasDocument("student.degree_digilocker_doc")) {
          toast.error("Graduation DigiLocker Verified Document upload is required.");
          return;
        }
        if (data["student.dmc_digilocker_status"] === "no") {
          if (!String(data["student.dmc_digilocker_reason"] || "").trim()) {
            toast.error("Please enter a reason for not having DMC DigiLocker Verified Document.");
            return;
          }
        } else if (!hasDocument("student.digilocker_dmc_1")) {
          toast.error("DigiLocker Verified DMC 1 upload is required.");
          return;
        }
      }

      // Academic docs
      if (!hasDocument("student.tenth")) {
        toast.error("Student 10th Marksheet upload is required.");
        return;
      }
      if (isTwelfthPassQualification(q) && !hasDocument("student.twelfth")) {
        toast.error("Student 12th Marksheet upload is required.");
        return;
      }
      if (isGraduateQualification(q)) {
        const hsType = data["student.higher_secondary_type"];
        if (hsType === "diploma" && !hasDocument("student.diploma")) {
          toast.error("Student Diploma certificate upload is required.");
          return;
        }
        if (hsType !== "diploma" && !hasDocument("student.twelfth")) {
          toast.error("Student 12th Marksheet upload is required.");
          return;
        }
        if (!hasDocument("student.dmc_1")) {
          toast.error("Student DMC 1 marksheet upload is required.");
          return;
        }
        if (!hasDocument("student.degree")) {
          toast.error(
            "Student Bachelor's Degree certificate upload is required.",
          );
          return;
        }
        if (
          isPostGraduateQualification(q) &&
          !hasDocument("student.post_graduation_degree")
        ) {
          toast.error(
            "Student Post Graduate Degree certificate upload is required.",
          );
          return;
        }
        if (
          data["student.experience_status"] === "have" &&
          !hasDocument("student.experience_letter")
        ) {
          toast.error("Student Experience Letter upload is required.");
          return;
        }
      }

      // Base identity docs — Domestic: single Aadhaar, no mother docs; Abroad: full
      const baseUploads = [
        ["student.photo", "Student Passport Photo"],
        ["student.aadhaar_front", "Student Aadhaar Card"],
        ...(data.loan_type === "abroad" ? [["student.aadhaar_back", "Student Aadhaar Back"]] : []),
        ["student.pan", "Student PAN Card"],
        // PAN Card back & Electricity Bill only required for Abroad
        ...(data.loan_type === "abroad"
          ? [
            ["student.pan_back", "Student PAN Card Back"],
            ["student.electricity_bill", "Electricity Bill / Address Proof"],
          ]
          : []),
        ["student.father_photo", "Father Passport Photo"],
        ["student.father_adhar", "Father Aadhaar Card"],
        ["student.father_pan", "Father PAN Card"],
        ...(data.loan_type === "abroad"
          ? [
            ["student.mother_photo", "Mother Passport Photo"],
            ["student.mother_adhar", "Mother Aadhaar Card"],
            ["student.mother_pan", "Mother PAN Card"],
          ]
          : []),
      ];
      for (const [name, label] of baseUploads) {
        if (!hasDocument(name)) {
          toast.error(`"${label}" document upload is required.`);
          return;
        }
      }
    }

    // ── 3. Co-Applicant Step ─────────────────────────────────────────────────
    if (
      currentStepId === "coapplicant" &&
      hasCoApplicant(data.co_applicant_type)
    ) {
      if (
        !data["coapplicant.mobile"] ||
        !/^[0-9]{10}$/.test(data["coapplicant.mobile"])
      ) {
        toast.error("Co-Applicant Mobile Number (10 digits) is required.");
        return;
      }
      if (
        !data["coapplicant.email"] ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data["coapplicant.email"])
      ) {
        toast.error("Co-Applicant Email Address is required.");
        return;
      }
      if (
        !data["coapplicant.pan_number"] ||
        !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(data["coapplicant.pan_number"])
      ) {
        toast.error("Co-Applicant PAN Number is required (e.g. ABCDE1234F).");
        return;
      }

      const coTypes = normalizeCoApplicantTypes(data.co_applicant_type);
      if (coTypes.includes("salaried")) {
        if (!data["coapplicant.year_of_job"]) {
          toast.error("Co-Applicant Year of Job is required.");
          return;
        }
        if (!data["coapplicant.designation"]?.trim()) {
          toast.error("Co-Applicant Designation is required.");
          return;
        }
      }
      if (
        coTypes.includes("agriculture") &&
        !data["coapplicant.year_of_business"]
      ) {
        toast.error("Co-Applicant Year of Agriculture/Business is required.");
        return;
      }
      if (
        coTypes.includes("business") &&
        !data["coapplicant.business_address"]?.trim()
      ) {
        toast.error("Co-Applicant Business Address is required.");
        return;
      }

      // if (!bankStatementVerified) {
      //   toast.error("Co-Applicant Bank Statement Analysis must be verified before proceeding.");
      //   return;
      // }

      // Identity docs
      const coBaseUploads = [
        ["coapplicant.photo_passport", "Co-Applicant Photo (Passport size)"],
        ["coapplicant.aadhaar_front", "Co-Applicant Aadhaar Front"],
        ["coapplicant.aadhaar_back", "Co-Applicant Aadhaar Back"],
        ["coapplicant.pan", "Co-Applicant PAN Card"],
      ];
      for (const [name, label] of coBaseUploads) {
        if (!hasDocument(name)) {
          toast.error(`"${label}" document upload is required.`);
          return;
        }
      }

      // Type-specific income docs
      const typeDocMap = {
        salaried: [
          ["coapplicant.bank_statement", "Bank Statement"],
          ["coapplicant.itr", "ITR (3 Years)"],
          ["coapplicant.salary_slip", "Salary Slip"],
        ],
        agriculture: [
          ["coapplicant.bank_statement", "Bank Statement"],
          ["coapplicant.itr", "ITR (3 Years)"],
          ["coapplicant.j_form", "J Form"],
          ["coapplicant.gst", "MSME/GST"],
        ],
        pension: [
          ["coapplicant.bank_statement", "Bank Statement"],
          ["coapplicant.itr", "ITR (3 Years)"],
          ["coapplicant.ppo", "PPO Letter"],
        ],
        business: [
          ["coapplicant.bank_statement", "Bank Statement"],
          ["coapplicant.itr", "ITR (3 Years)"],
          ["coapplicant.gst", "GST/MSME"],
          ["coapplicant.business_photos", "Business Photos"],
        ],
        others: [
          ["coapplicant.bank_statement", "Bank Statement"],
          ["coapplicant.itr", "ITR"],
        ],
      };
      const seen = new Set();
      for (const type of coTypes) {
        for (const [name, label] of typeDocMap[type] || []) {
          if (seen.has(name)) continue;
          seen.add(name);
          if (!hasDocument(name)) {
            toast.error(`Co-Applicant income doc "${label}" is required.`);
            return;
          }
        }
      }

      if (
        coTypes.includes("pension") &&
        data["coapplicant.pension_slip_status"] === "have" &&
        !hasDocument("coapplicant.pension_slip")
      ) {
        toast.error("Co-Applicant Pension Slip upload is required.");
        return;
      }
      const extraCoApplicants = Array.isArray(data.co_applicants) ? data.co_applicants : [];
      for (let index = 0; index < extraCoApplicants.length; index += 1) {
        const coApplicant = extraCoApplicants[index] || {};
        const labelPrefix = `Co-Applicant ${index + 2}`;
        const indexedPrefix = `coapplicants[${index + 1}]`;
        const extraTypes = normalizeCoApplicantTypes(coApplicant.type || data.co_applicant_type);
        if (!coApplicant.relation) {
          toast.error(`${labelPrefix} Relation is required.`);
          return;
        }
        if (!extraTypes.length) {
          toast.error(`${labelPrefix} Type is required.`);
          return;
        }
        if (!coApplicant.mobile || !/^[0-9]{10}$/.test(coApplicant.mobile)) {
          toast.error(`${labelPrefix} Mobile Number (10 digits) is required.`);
          return;
        }
        if (!coApplicant.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(coApplicant.email)) {
          toast.error(`${labelPrefix} Email Address is required.`);
          return;
        }
        if (!coApplicant.pan_number || !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(coApplicant.pan_number)) {
          toast.error(`${labelPrefix} PAN Number is required (e.g. ABCDE1234F).`);
          return;
        }
        if (extraTypes.includes("salaried") && !coApplicant.year_of_job) {
          toast.error(`${labelPrefix} Year of Job is required.`);
          return;
        }
        if (extraTypes.includes("salaried") && !coApplicant.designation?.trim()) {
          toast.error(`${labelPrefix} Designation is required.`);
          return;
        }
        if (extraTypes.includes("agriculture") && !coApplicant.year_of_business) {
          toast.error(`${labelPrefix} Year of Agriculture/Business is required.`);
          return;
        }
        if (extraTypes.includes("business") && !coApplicant.business_address?.trim()) {
          toast.error(`${labelPrefix} Business Address is required.`);
          return;
        }
        const extraRequiredDocs = [
          ...buildCoApplicantDocs(coApplicant.type || data.co_applicant_type, indexedPrefix),
          ...(!isDomestic ? [{ label: "PAN Card back", name: `${indexedPrefix}.pan_back` }] : []),
          ...(extraTypes.includes("pension") && coApplicant.pension_slip_status === "have"
            ? [{ label: "Pension Slip", name: `${indexedPrefix}.pension_slip` }]
            : []),
        ];
        for (const { name, label } of extraRequiredDocs) {
          if (!hasDocument(name)) {
            toast.error(`${labelPrefix} document "${label}" is required.`);
            return;
          }
        }
      }
    }

    // ── 4. Spouse Step ───────────────────────────────────────────────────────
    if (currentStepId === "spouse" && data.marital_status === "married") {
      if (
        !data["husband.mobile"] ||
        !/^[0-9]{10}$/.test(data["husband.mobile"])
      ) {
        toast.error("Spouse Mobile Number (10 digits) is required.");
        return;
      }
      const spouseDocs = [
        ["husband.marriage_certificate", "Marriage Certificate"],
        ["husband.husband_docs", "Spouse Docs"],
        ["husband.father_docs", "Father Docs"],
        ["husband.mother_docs", "Mother Docs"],
        ["husband.address_proof", "Address Proof"],
      ];
      for (const [name, label] of spouseDocs) {
        if (!hasDocument(name)) {
          toast.error(`Spouse document "${label}" upload is required.`);
          return;
        }
      }
    }

    // ── 5. Property Step ─────────────────────────────────────────────────────
    if (currentStepId === "property" && !data["property.no_property"]) {
      if (!data["property.owner_name"]?.trim()) {
        toast.error("Property Owner Name is required.");
        return;
      }
      if (!data["property.owner_father"]?.trim()) {
        toast.error("Property Owner's Father Name is required.");
        return;
      }
      if (
        !data["property.area_sqft"] ||
        isNaN(parseFloat(data["property.area_sqft"])) ||
        parseFloat(data["property.area_sqft"]) <= 0
      ) {
        toast.error("Property Area (Sq Ft) is required.");
        return;
      }
      if (
        !data["property.valuation"] ||
        isNaN(parseFloat(data["property.valuation"])) ||
        parseFloat(data["property.valuation"]) <= 0
      ) {
        toast.error("Property Valuation is required.");
        return;
      }
      if (
        data["property.loan_on_property"] &&
        !data["property.loan_details"]?.trim()
      ) {
        toast.error("Existing Loan Details are required.");
        return;
      }
      if (!hasDocument("property.documents")) {
        toast.error("Property Documents upload is required.");
        return;
      }
      if (!hasDocument("property.photos")) {
        toast.error("Property Photos upload is required.");
        return;
      }
    }

    if (currentIndex < steps.length - 1) {

      setCurrentStepId(steps[currentIndex + 1].id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentStepId(steps[currentIndex - 1].id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  async function send(){
    setBusy(true)
    try{await submit(data,files)}catch(e){toast.error(e.message)}finally{setBusy(false)}
  }
  return <div className="mx-auto max-w-5xl">
    {cropFile && <InteractiveImageCropModal file={cropFile.file} onCancel={()=>setCropFile(null)}
      onSave={file=>{setFiles(prev=>({...prev,[cropFile.field]:file}));setCropFile(null)}}/>}
        {/* Progress bar */}
        <div className="mb-8">
          <div className="relative flex items-center justify-between">
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-200" />
            <div
              className="absolute top-4 left-0 h-0.5 bg-indigo-500 transition-all duration-500"
              style={{
                width: `${(currentIndex / Math.max(steps.length - 1, 1)) * 100}%`,
              }}
            />
            {steps.map((step, idx) => {
              const isDone = idx < currentIndex;
              const isCurrent = idx === currentIndex;
              return (
                <div
                  key={step.id}
                  className="relative z-10 flex flex-col items-center gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => isDone && !busy && setCurrentStepId(step.id)}
                    className={[
                      "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-black transition-all duration-300",
                      isDone
                        ? "border-indigo-500 bg-indigo-500 text-white cursor-pointer hover:bg-indigo-600"
                        : isCurrent
                          ? "border-indigo-500 bg-white text-indigo-600 shadow-md shadow-indigo-100 scale-110"
                          : "border-slate-200 bg-white text-slate-300 cursor-default",
                    ].join(" ")}
                  >
                    {isDone ? "✓" : idx + 1}
                  </button>
                  <span
                    className={[
                      "hidden whitespace-nowrap text-[10px] font-bold sm:block",
                      isCurrent
                        ? "text-indigo-600"
                        : isDone
                          ? "text-slate-400"
                          : "text-slate-300",
                    ].join(" ")}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card */}
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl shadow-slate-200/50">
          {/* Card Header */}
          {/* Card Header */}
          <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-5">
            {currentIndex > 0 && (
              <button
                type="button"
                disabled={busy} onClick={goPrev}
                className="mb-3 inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors"
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Back to {steps[currentIndex - 1]?.label}
              </button>
            )}
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-black text-white shadow-sm shadow-indigo-200">
                {currentIndex + 1}
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900">
                  {steps[currentIndex]?.label}
                </h2>
                <p className="text-xs text-slate-400">
                  Step {currentIndex + 1} of {steps.length}
                </p>
              </div>

            </div>
          </div>
          <div className="p-5">
            
              <Step data={data} files={files} existingFiles={existingFiles} loanType={data.loan_type}
                onChange={handleTextChange} onFileChange={handleFileChange} onRemoveExtraFiles={setFiles}
                onCheckCibil={pending} onCheckCoCibil={pending}/>
            
            {currentStepId==="review" && <label className="block mt-6 rounded-xl bg-indigo-50 p-5 font-semibold">
              <input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I confirm the details and authorization to share these documents with my company for review.
            </label>}
          </div>
          <div className="flex justify-between border-t border-slate-100 p-5">
            <button disabled={!currentIndex||busy} onClick={goPrev}>Back</button>
            <button disabled={busy||(currentStepId==="review"&&!consent)}
              className="px-6 py-3 rounded-xl text-white bg-indigo-600 disabled:opacity-50 font-semibold"
              onClick={currentStepId==="review"?send:goNext}>{currentStepId==="review"?"Submit for review":"Continue"}</button>
          </div>
        </div>
      </div>
}
