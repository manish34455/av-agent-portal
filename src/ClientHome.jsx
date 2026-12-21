// Client Home/LAP intake. Only the company review endpoint receives attachments.
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  Check,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Edit2,
  Eye,
  FileText,
  Filter,
  Home,
  Mail,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Trash2,
  Upload,
  X,
  ExternalLink,
  User,
  Phone,
  Clock,
  ShieldCheck,
  AlertCircle,
  FileCheck,
  MessageSquare,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";
const API_BASE_URL = import.meta.env.VITE_BASE_URL || "";

const LOAN_TYPES = [
  { value: "home_loan", label: "Home Loan" },
  { value: "lap_loan", label: "LAP Loan" },
  { value: "purchase_loan", label: "Purchase Loan" },
];

export const HOME_LAP_FIELDS = [
  { key: "applicant_name", label: "Applicant Name", required: true, icon: User },
  { key: "mobile", label: "Mobile Number", required: true, icon: Phone },
  { key: "email", label: "Email", icon: Mail },
  { key: "loan_amount", label: "Required Loan Amount" },
  { key: "property_location", label: "Property Location" },
  { key: "owner_contact_no", label: "Owner Contact No." },
  { key: "owner_email", label: "Owner Email" },
  { key: "guarantor_mobile_number", label: "Guarantor Mobile Number" },
];

export const HOME_LAP_DOCUMENT_FIELDS = [
  { key: "property_owner_photo", label: "Property Owner Passport Size Photo", required: true },
  { key: "owner_aadhaar_card", label: "Owner Aadhaar Card" },
  { key: "owner_pan_card", label: "Owner PAN Card" },
  { key: "one_year_bank_statement", label: "1 Year Bank Statement" },
  { key: "itr", label: "ITR" },
  { key: "salary_slip", label: "Salary Slip" },
  { key: "msme_business_profile", label: "MSME / Business Profile" },
  { key: "registry_doc", label: "Registry Doc of Plot" },
  { key: "electricity_bill", label: "Electricity Bill" },
  { key: "guarantor_aadhaar_card", label: "Guarantor Aadhaar Card" },
  { key: "guarantor_pan_card", label: "Guarantor PAN Card" },
  { key: "guarantor_passport_photo", label: "Guarantor Passport Photo" },
];

const PURCHASE_DOCUMENT_FIELDS = [
  { key: "advance_payment_baiyana_doc", label: "Advance Payment / Baiyana Doc" },
  { key: "softcopy_registry", label: "Softcopy of Registry" },
  { key: "purchase_electricity_bill", label: "Purchase Electricity Bill" },
];

export const getHomeLapDocumentFields = (loanType) =>
  loanType === "purchase_loan"
    ? [...PURCHASE_DOCUMENT_FIELDS, ...HOME_LAP_DOCUMENT_FIELDS]
    : HOME_LAP_DOCUMENT_FIELDS;

const createAdditionalDocument = () => {
  const id = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return { id, name: "", file_key: `additional_document_${id}` };
};

const normalizeAdditionalDocuments = (documents) =>
  Array.isArray(documents)
    ? documents.filter((doc) => doc && typeof doc === "object" && doc.file_key)
    : [];

const getFileNameFromPath = (value = "") => {
  const cleanValue = String(value).split("?")[0].split("#")[0];
  return decodeURIComponent(cleanValue.split("/").filter(Boolean).pop() || "");
};

const resolveDocumentUrl = (url = "") => {
  if (!url) return "";
  const value = String(url);
  if (/^(https?:|blob:|data:)/i.test(value)) return value;
  const base = API_BASE_URL.replace(/\/api\/?$/, "").replace(/\/+$/, "");
  const normalized = value.replace(/^\/api\/media\//, "/media/");
  if (!base) return normalized;
  return `${base}${normalized.startsWith("/") ? normalized : `/${normalized}`}`;
};

const normalizeDocumentInfo = (raw) => {
  if (!raw) return { name: "", url: "" };
  if (raw instanceof File) return { name: raw.name, url: "" };
  if (typeof raw === "string") {
    const looksLikeUrl = /^(https?:|blob:|data:|\/|media\/)/i.test(raw);
    return {
      name: looksLikeUrl ? getFileNameFromPath(raw) || "Uploaded document" : raw,
      url: looksLikeUrl ? raw : "",
    };
  }

  const url = raw.url || raw.href || raw.file_url || raw.file || raw.path || raw.document_url || "";
  const name =
    raw.name ||
    raw.file_name ||
    raw.filename ||
    raw.original_name ||
    (url ? getFileNameFromPath(url) : "") ||
    raw.label ||
    "";

  return { name, url };
};

const getDocumentValue = (record = {}, fieldKey) =>
  record?.documents?.[fieldKey] ||
  record?.form_data?.documents?.[fieldKey] ||
  record?.form_data?.[fieldKey] ||
  record?.[fieldKey] ||
  null;

const clearPreviewUrls = (previewUrls = {}) => {
  Object.values(previewUrls).forEach((url) => URL.revokeObjectURL(url));
  return {};
};


export function HomeLapLoanApplication({initialData,agentSubmit}){
  const [data,setData]=useState(initialData)
  const [files, setFiles] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [filePreviewUrls, setFilePreviewUrls] = useState({});
  const filePreviewUrlsRef = useRef({});

  useEffect(() => {
    filePreviewUrlsRef.current = filePreviewUrls;
  }, [filePreviewUrls]);

  useEffect(() => {
    return () => {
      clearPreviewUrls(filePreviewUrlsRef.current);
    };
  }, []);

  const [fieldErrors, setFieldErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});

  const documentFields = useMemo(() => getHomeLapDocumentFields(data.loan_type), [data.loan_type]);
  const additionalDocuments = useMemo(() => normalizeAdditionalDocuments(data.additional_documents), [data.additional_documents]);

  const validateApplicantField = (key, value) => {
    const str = String(value || "").trim();

    if (key === "applicant_name") {
      if (!str) return "Applicant name is required.";
      if (str.length < 3) return "Applicant name must be at least 3 characters long.";
    }

    if (key === "mobile") {
      if (!str) return "Mobile number is required.";
      if (!/^\d{10}$/.test(str)) return "Mobile number must be a valid 10-digit number.";
    }

    if (key === "email" && str) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) return "Please enter a valid email address.";
    }

    if (key === "owner_contact_no" && str) {
      if (!/^\d{10}$/.test(str)) return "Owner contact number must be a valid 10-digit number.";
    }

    if (key === "owner_email" && str) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) return "Please enter a valid owner email address.";
    }

    if (key === "guarantor_mobile_number" && str) {
      if (!/^\d{10}$/.test(str)) return "Guarantor mobile number must be a valid 10-digit number.";
    }

    if (key === "loan_amount" && str) {
      const num = Number(str.replace(/,/g, ""));
      if (isNaN(num) || num <= 0) return "Please enter a valid loan amount.";
    }

    return "";
  };

  const validateAllApplicantInfo = (formData) => {
    const errs = {};
    HOME_LAP_FIELDS.forEach((field) => {
      const err = validateApplicantField(field.key, formData[field.key]);
      if (err) errs[field.key] = err;
    });
    return errs;
  };

  const updateField = (key, value) => {
    setData((prev) => {
      const next = { ...prev, [key]: value };
      if (touchedFields[key] || fieldErrors[key]) {
        const err = validateApplicantField(key, value);
        setFieldErrors((prevErrs) => ({ ...prevErrs, [key]: err }));
      }
      return next;
    });
  };

  const handleFieldBlur = (key) => {
    setTouchedFields((prev) => ({ ...prev, [key]: true }));
    const err = validateApplicantField(key, data[key]);
    setFieldErrors((prev) => ({ ...prev, [key]: err }));
  };

  const handleAddAdditionalDocument = () => {
    updateField("additional_documents", [...additionalDocuments, createAdditionalDocument()]);
  };

  const handleAdditionalDocumentName = (docId, name) => {
    updateField(
      "additional_documents",
      additionalDocuments.map((doc) => (doc.id === docId ? { ...doc, name } : doc))
    );
  };

  const handleRemoveAdditionalDocument = (docId) => {
    const target = additionalDocuments.find((doc) => doc.id === docId);
    if (target?.file_key) {
      setFiles((prev) => {
        const next = { ...prev };
        delete next[target.file_key];
        return next;
      });
    }
    updateField(
      "additional_documents",
      additionalDocuments.filter((doc) => doc.id !== docId)
    );
  };

  const handleDocumentChange = async (fieldKey, file) => {
    const nextFiles = { ...files, [fieldKey]: file || null };
    setFiles(nextFiles);
    setFilePreviewUrls((prev) => {
      if (prev[fieldKey]) URL.revokeObjectURL(prev[fieldKey]);
      const next = { ...prev };
      if (file) {
        next[fieldKey] = URL.createObjectURL(file);
      } else {
        delete next[fieldKey];
      }
      return next;
    });

  }
  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateAllApplicantInfo(data);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      const allTouched = {};
      Object.keys(validationErrors).forEach((k) => (allTouched[k] = true));
      setTouchedFields((prev) => ({ ...prev, ...allTouched }));

      const firstError = Object.values(validationErrors)[0];
      toast.error(firstError);
      return;
    }


    try {
      setSubmitting(true)
      await agentSubmit(data,files)
    } catch(err){
      toast.error(err?.message || "Failed to submit Home/LAP application");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="min-h-screen bg-slate-100/60 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Top Header Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 text-white shadow-xl">
          <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-lg ring-4 ring-white/10">
                <Home size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {data.loan_type==="lap_loan"?"LAP":"Home"} Loan Application
                  </h1>
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
                    <Sparkles size={12} /> Live Form
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Send your application to your company for review.
                </p>
              </div>
            </div>

          </div>
        </div>
        {/* Applicant Information Section */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <User size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Applicant Information</h2>
              <p className="text-xs text-slate-500">Provide primary contact and loan details.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Loan Type <span className="text-rose-500">*</span>
              </label>
              <select
                disabled value={data.loan_type || "home_loan"}
                onChange={(event) => updateField("loan_type", event.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm font-semibold text-slate-800 outline-none transition-all focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              >
                {LOAN_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {HOME_LAP_FIELDS.map((field) => {
              const hasError = Boolean(fieldErrors[field.key]);
              return (
                <div key={field.key} className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    {field.label} {field.required && <span className="text-rose-500">*</span>}
                  </label>
                  <input
                    type={field.key.includes("email") ? "email" : field.key.includes("mobile") || field.key.includes("contact") || field.key.includes("amount") ? "text" : "text"}
                    value={data[field.key] || ""}
                    onChange={(event) => updateField(field.key, event.target.value)}
                    onBlur={() => handleFieldBlur(field.key)}
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                    className={`h-11 w-full rounded-xl border px-3.5 text-sm font-semibold text-slate-800 outline-none transition-all placeholder:text-slate-400 placeholder:font-normal ${
                      hasError
                        ? "border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
                        : "border-slate-200 bg-slate-50/50 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    }`}
                  />
                  {hasError && (
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-rose-500 mt-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors[field.key]}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Documents Upload Section */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
              <FileText size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Required Document Uploads</h2>
              <p className="text-xs text-slate-500">Upload mandatory client documentation for lead review.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {documentFields.map((field) => {
              const savedDoc = normalizeDocumentInfo(getDocumentValue(data, field.key));
              const selectedFile = files[field.key];
              const documentName = selectedFile?.name || savedDoc.name;
              const documentUrl = selectedFile ? filePreviewUrls[field.key] : resolveDocumentUrl(savedDoc.url);
              const isUploaded = Boolean(documentName);

              return (
                <div
                  key={field.key}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-all ${
                    isUploaded
                      ? "border-emerald-200 bg-emerald-50/20"
                      : "border-slate-200/80 bg-slate-50/40 hover:bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                      {field.label} {field.required && <span className="text-rose-500">*</span>}
                    </span>
                    {isUploaded ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        <CheckCircle2 size={11} /> Attached
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-slate-400">Pending</span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <label className="relative flex-1 cursor-pointer">
                      <input
                        type="file"
                        onChange={(event) => handleDocumentChange(field.key, event.target.files?.[0] || null)}
                        className="sr-only"
                      />
                      <div className="flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors">
                        <Upload size={13} className="text-slate-500" />
                        <span>{isUploaded ? "Replace File" : "Choose File"}</span>
                      </div>
                    </label>

                    {documentUrl ? (
                      <a
                        href={documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex h-9 items-center gap-1 rounded-xl border border-emerald-200 bg-white px-3 text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition-colors shadow-2xs shrink-0"
                      >
                        <ExternalLink size={13} />
                        <span>View</span>
                      </a>
                    ) : null}
                  </div>

                  {documentName && (
                    <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-emerald-800 bg-white/80 border border-emerald-100 rounded-lg p-2 overflow-hidden">
                      <FileCheck size={14} className="shrink-0 text-emerald-600" />
                      <span className="truncate text-[11px] font-semibold">{documentName}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Other Documents Sub-section */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Other Documents</h3>
                <p className="text-xs text-slate-500">Add extra case-specific documents with their document name.</p>
              </div>
              <button
                type="button"
                onClick={handleAddAdditionalDocument}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors shadow-2xs"
              >
                <Plus size={14} />
                Add Document
              </button>
            </div>

            <div className="space-y-3">
              {additionalDocuments.map((doc) => {
                const savedDoc = normalizeDocumentInfo(getDocumentValue(data, doc.file_key));
                const selectedFile = files[doc.file_key];
                const documentName = selectedFile?.name || savedDoc.name;
                const documentUrl = selectedFile ? filePreviewUrls[doc.file_key] : resolveDocumentUrl(savedDoc.url);

                return (
                  <div key={doc.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 shadow-2xs">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Document Name
                        </label>
                        <input
                          type="text"
                          value={doc.name || ""}
                          onChange={(event) => handleAdditionalDocumentName(doc.id, event.target.value)}
                          placeholder="e.g. Property tax receipt"
                          className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/10"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Upload File
                        </label>
                        <label className="relative block cursor-pointer">
                          <input
                            type="file"
                            onChange={(event) => handleDocumentChange(doc.file_key, event.target.files?.[0] || null)}
                            className="sr-only"
                          />
                          <div className="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50">
                            <Upload size={13} />
                            <span>{documentName ? "Replace File" : "Choose File"}</span>
                          </div>
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        {documentUrl && (
                          <a
                            href={documentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-9 items-center gap-1 rounded-xl border border-emerald-200 bg-white px-3 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                          >
                            <ExternalLink size={13} />
                            View
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveAdditionalDocument(doc.id)}
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 text-xs font-bold text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      </div>
                    </div>

                    {documentName && (
                      <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
                        <span className="truncate">{documentName}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Remarks Section */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm">
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Application Remarks / Operational Notes
            </label>
            <textarea
              value={data.remarks || ""}
              onChange={(event) => updateField("remarks", event.target.value)}
              rows={3}
              placeholder="Add any specific notes or context for the manager or bank dispatch..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm font-medium text-slate-800 outline-none transition-all focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 placeholder:text-slate-400"
            />
          </div>
        </section>

        {/* Action Footer */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 px-7 text-sm font-bold text-white shadow-md hover:from-emerald-700 hover:to-teal-800 transition-all disabled:opacity-50 active:scale-98"
          >
            <CheckCircle2 size={18} />
            {submitting ? "Sending Application..." : "Send to Salesperson"}
          </button>
        </div>

      </div>
    </form>
  );
};
