import React, { useState } from "react";
import {
  User, MapPin, Briefcase, Building2, Users, FileText,
  ChevronRight, ChevronLeft, Upload, CheckCircle2, AlertCircle,
  CreditCard, Phone, Home, Banknote, ShieldCheck, Plus, X
} from "lucide-react";
import toast from "react-hot-toast";

/* ────────────────────────────────────────
   Reusable UI Components (same as PLLeadForm)
   ──────────────────────────────────────── */

const Field = ({ label, required, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);

const Input = ({ label, required, ...props }) => (
  <Field label={label} required={required}>
    <input
      {...props}
      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white
                 focus:ring-2 focus:ring-[#22c55e]/30 focus:border-[#22c55e]
                 hover:border-gray-300 transition-all duration-200 outline-none"
    />
  </Field>
);

const Select = ({ label, required, options, ...props }) => (
  <Field label={label} required={required}>
    <select
      {...props}
      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white
                 focus:ring-2 focus:ring-[#22c55e]/30 focus:border-[#22c55e]
                 hover:border-gray-300 transition-all duration-200 outline-none"
    >
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  </Field>
);

const SectionCard = ({ title, icon: Icon, children, className = "" }) => (
  <div className={`bg-white border border-gray-100 rounded-xl p-6 shadow-sm ${className}`}>
    <div className="flex items-center gap-2 mb-5 pb-3 border-b border-gray-100">
      {Icon && <Icon size={18} className="text-[#22c55e]" />}
      <h4 className="text-base font-semibold text-gray-800">{title}</h4>
    </div>
    {children}
  </div>
);

/* ────────────────────────────────────────
   Steps
   ──────────────────────────────────────── */

const STEPS = [
  { id: 1, label: "Applicant", icon: User },
  { id: 2, label: "Business", icon: Building2 },
  { id: 3, label: "Loan & Bank", icon: Banknote },
  { id: 4, label: "Documents", icon: FileText },
  { id: 5, label: "Review", icon: CheckCircle2 },
];

/* ────────────────────────────────────────
   Main Component
   ──────────────────────────────────────── */

const BusinessLoanForm = ({submit,view}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [response, setResponse] = useState(null);
  const [message, setMessage] = useState('');



  // ── Documents state ──
  const [documents, setDocuments] = useState({
    photo: null, aadhaar_front: null, aadhaar_back: null,
    pan: null, itr: null, bankStatement: null, businessPhoto: null,
  });

  // ── Form state (snake_case to match backend BL payload) ──
  const [formData, setFormData] = useState({
    full_name: "",
    mobile: "",
    email: "",
    pan: "",
    aadhar: "",
    dob: "",
    loan_amount: "",
    father_name: "",
    mother_name: "",
    selected_bank_id: "",

    addresses: [
      { address_line1: "", city: "", state: "", pincode: "", address_type: "PERMANENT" },
    ],

    companyDetails: {
      name: "",
      gstNo: "",
      natureOfBusiness: "",
      udyam: "",
      doi: "",
      emailId: "",
      isRentedOffice: false,
      addresses: [
        { addressLine1: "", addressLine2: "", addressLine3: "", locality: "", landmark: "", city: "", state: "", pincode: "", addressType: "OFFICE" },
      ],
    },

    personalReferences: [
      { name: "", phoneNo: { countrycode: "+91", phoneNumber: "" }, addresses: [{ addressLine1: "", city: "", state: "", pincode: "", addressType: "PERMANENT" }] },
    ],

    tradeReferences: [
      { companyName: "", name: "", phoneNo: { countrycode: "+91", phoneNumber: "" }, addresses: [{ addressLine1: "", city: "", state: "", pincode: "", addressType: "OFFICE" }] },
    ],
  });

  /* ── Handlers ── */
  const handleChange = (e, section = null) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (section === "companyDetails") {
        return { ...prev, companyDetails: { ...prev.companyDetails, [name]: value } };
      }
      return { ...prev, [name]: value };
    });
  };

  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value === "" ? "" : Number(value) }));
  };

  const handleNestedChange = (e, section, refIndex = null, addressIndex, field) => {
    const { value } = e.target;
    setFormData((prev) => {
      const newData = JSON.parse(JSON.stringify(prev));
      if (section === "addresses") {
        newData.addresses[addressIndex][field] = value;
      } else if (section === "companyDetails") {
        newData.companyDetails.addresses[addressIndex][field] = value;
      } else if (section === "personalReferences" || section === "tradeReferences") {
        newData[section][refIndex].addresses[addressIndex][field] = value;
      }
      return newData;
    });
  };

  const addAddress = (section, refIndex = null) => {
    setFormData((prev) => {
      const newData = JSON.parse(JSON.stringify(prev));
      if (section === "addresses") {
        newData.addresses.push({ address_line1: "", city: "", state: "", pincode: "", address_type: "PERMANENT" });
      } else if (section === "companyDetails") {
        newData.companyDetails.addresses.push({ addressLine1: "", addressLine2: "", addressLine3: "", locality: "", landmark: "", city: "", state: "", pincode: "", addressType: "OFFICE" });
      } else if (section === "personalReferences" || section === "tradeReferences") {
        newData[section][refIndex].addresses.push({ addressLine1: "", city: "", state: "", pincode: "", addressType: section === "personalReferences" ? "PERMANENT" : "OFFICE" });
      }
      return newData;
    });
  };

  const removeAddress = (section, refIndex = null, addressIndex) => {
    setFormData((prev) => {
      const newData = JSON.parse(JSON.stringify(prev));
      if (section === "addresses") {
        if (newData.addresses.length > 1) newData.addresses.splice(addressIndex, 1);
      } else if (section === "companyDetails") {
        if (newData.companyDetails.addresses.length > 1) newData.companyDetails.addresses.splice(addressIndex, 1);
      } else if (section === "personalReferences" || section === "tradeReferences") {
        if (newData[section][refIndex].addresses.length > 1) newData[section][refIndex].addresses.splice(addressIndex, 1);
      }
      return newData;
    });
  };

  const addReference = (section) => {
    const newRef = section === "personalReferences"
      ? { name: "", phoneNo: { countrycode: "+91", phoneNumber: "" }, addresses: [{ addressLine1: "", city: "", state: "", pincode: "", addressType: "PERMANENT" }] }
      : { companyName: "", name: "", phoneNo: { countrycode: "+91", phoneNumber: "" }, addresses: [{ addressLine1: "", city: "", state: "", pincode: "", addressType: "OFFICE" }] };
    setFormData((prev) => ({ ...prev, [section]: [...prev[section], newRef] }));
  };

  const removeReference = (section, index) => {
    if (formData[section].length <= 1) return;
    setFormData((prev) => ({ ...prev, [section]: prev[section].filter((_, i) => i !== index) }));
  };

  /* ── Document upload ── */
  const DocUploadCard = ({ label, fileKey }) => (
    <div className={`relative border-2 border-dashed rounded-xl p-5 text-center transition-all duration-200
      ${documents[fileKey] ? 'border-[#22c55e] bg-[#f0fdf4]' : 'border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-white'}`}>
      {documents[fileKey] ? (
        <>
          <CheckCircle2 size={28} className="mx-auto text-[#22c55e] mb-2" />
          <p className="text-sm font-medium text-gray-800 truncate max-w-full px-2">{documents[fileKey].name}</p>
          <p className="text-xs text-gray-500 mt-1">{(documents[fileKey].size / 1024 / 1024).toFixed(2)} MB</p>
          <button type="button" onClick={() => setDocuments(prev => ({ ...prev, [fileKey]: null }))} className="mt-2 text-xs text-red-500 hover:text-red-700 font-medium">Remove</button>
        </>
      ) : (
        <>
          <Upload size={24} className="mx-auto text-gray-400 mb-2" />
          <p className="text-sm font-medium text-gray-700">{label}</p>
          <p className="text-xs text-gray-400 mt-1">JPG, PNG, PDF (max 5MB)</p>
        </>
      )}
      <input
        type="file"
        accept="image/*,.pdf"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={(e) => {
          const file = e.target.files?.[0] || null;
          if (file && file.size > 5 * 1024 * 1024) { toast.error(`${label} file too large (max 5MB)`); return; }
          if (file && !["image/jpeg", "image/png", "application/pdf"].includes(file.type)) { toast.error(`${label}: only JPG, PNG, PDF allowed`); return; }
          setDocuments(prev => ({ ...prev, [fileKey]: file }));
        }}
      />
    </div>
  );

  /* ── Submit ── */
  const handleSubmit = async () => {
    // Validate required docs
    const requiredDocs = ["photo", "aadhaar_front", "aadhaar_back", "pan", "itr", "bankStatement", "businessPhoto"];
    const missing = requiredDocs.filter(k => !documents[k]);
    if (missing.length > 0) {
      toast.error("Please upload all required business documents.");
      setCurrentStep(4);
      return;
    }

    if (!formData.full_name || !formData.mobile || !formData.email || !formData.pan || !formData.dob || !formData.loan_amount) {
      toast.error("Please fill all required fields");
      setCurrentStep(1);
      return;
    }

    setSubmitting(true);
    setResponse(null);

    try { await submit(formData, documents) }
    catch (err) { toast.error(err.message) }
    finally { setSubmitting(false) }
  }

  const nextStep = () => {
    if (currentStep === 1 && (!formData.full_name || !formData.mobile || !formData.pan)) {
      toast.error("Please fill required fields (Name, Mobile, PAN)");
      return;
    }
    if (currentStep < 5) setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  /* ── Render steps ── */
  const renderStep1 = () => (
    <SectionCard title="Main Applicant Details" icon={User}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <Input label="Full Name" name="full_name" value={formData.full_name} onChange={handleChange} required placeholder="Full name" />
        <Input label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required placeholder="email@example.com" />
        <Input label="Mobile Number" name="mobile" type="tel" value={formData.mobile} onChange={handleChange} required placeholder="10-digit mobile" maxLength={10} />
        <Input label="PAN Number" name="pan" value={formData.pan} onChange={handleChange} required placeholder="ABCDE1234F" maxLength={10} style={{ textTransform: "uppercase" }} />
        <Input label="Aadhaar Number" name="aadhar" value={formData.aadhar} onChange={handleChange} placeholder="12-digit Aadhaar" maxLength={12} />
        <Input label="Date of Birth" name="dob" type="date" value={formData.dob} onChange={handleChange} required />
        <Input label="Father's Name" name="father_name" value={formData.father_name} onChange={handleChange} placeholder="Father's name" />
        <Input label="Mother's Name" name="mother_name" value={formData.mother_name} onChange={handleChange} placeholder="Mother's name" />
      </div>
    </SectionCard>
  );

  const renderStep2 = () => (
    <div className="space-y-5">
      <SectionCard title="Business Details" icon={Building2}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input label="Business Name" name="name" value={formData.companyDetails.name} onChange={(e) => handleChange(e, "companyDetails")} required placeholder="Business name" />
          <Input label="Nature of Business" name="natureOfBusiness" value={formData.companyDetails.natureOfBusiness} onChange={(e) => handleChange(e, "companyDetails")} required placeholder="e.g. Retail, Manufacturing" />
          <Input label="GST Number" name="gstNo" value={formData.companyDetails.gstNo} onChange={(e) => handleChange(e, "companyDetails")} placeholder="GST number" style={{ textTransform: "uppercase" }} />
          <Input label="Date of Incorporation" name="doi" type="date" value={formData.companyDetails.doi} onChange={(e) => handleChange(e, "companyDetails")} required />
        </div>
      </SectionCard>

      <SectionCard title="Business Addresses" icon={Home}>
        {formData.companyDetails.addresses.map((addr, idx) => (
          <div key={idx} className="bg-gray-50 rounded-xl p-5 border border-gray-200 mb-5 relative">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select label="Address Type" value={addr.addressType || "OFFICE"} onChange={(e) => handleNestedChange(e, "companyDetails", null, idx, "addressType")}
                options={[{ value: "OFFICE", label: "Office" }, { value: "REGISTERED", label: "Registered" }]} />
              <div className="md:col-span-2">
                <Input label="Address Line 1" value={addr.addressLine1} onChange={(e) => handleNestedChange(e, "companyDetails", null, idx, "addressLine1")} placeholder="Address line 1" />
              </div>
              <Input label="City" value={addr.city} onChange={(e) => handleNestedChange(e, "companyDetails", null, idx, "city")} placeholder="City" />
              <Input label="State" value={addr.state} onChange={(e) => handleNestedChange(e, "companyDetails", null, idx, "state")} placeholder="State" />
              <Input label="Pincode" value={addr.pincode} onChange={(e) => handleNestedChange(e, "companyDetails", null, idx, "pincode")} placeholder="Pincode" />
            </div>
            {formData.companyDetails.addresses.length > 1 && (
              <button type="button" onClick={() => removeAddress("companyDetails", null, idx)} className="absolute top-4 right-4 text-red-500 hover:text-red-700"><X size={18} /></button>
            )}
          </div>
        ))}
        <button type="button" onClick={() => addAddress("companyDetails")} className="flex items-center gap-1 text-[#22c55e] hover:text-[#16a34a] font-medium text-sm">
          <Plus size={16} /> Add Address
        </button>
      </SectionCard>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-5">
      <SectionCard title="Loan & Bank" icon={Banknote}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input label="Loan Amount (₹)" name="loan_amount" type="number" value={formData.loan_amount} onChange={handleNumberChange} required placeholder="0" />
          <Field label="Preferred Bank" required>
            <input className="w-full border rounded-lg p-3" name="selected_bank_id" value={formData.selected_bank_id} onChange={handleChange}/>
          </Field>
        </div>
      </SectionCard>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-5">
      <SectionCard title="Required Documents" icon={FileText}>
        <p className="text-sm text-gray-500 mb-5">
          Upload clear, legible scans or photos. Accepted formats: JPG, PNG, PDF (max 5MB each).
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <DocUploadCard label="Customer Photo" fileKey="photo" />
          <DocUploadCard label="Aadhaar Front" fileKey="aadhaar_front" />
          <DocUploadCard label="Aadhaar Back" fileKey="aadhaar_back" />
          <DocUploadCard label="PAN Card" fileKey="pan" />
          <DocUploadCard label="ITR" fileKey="itr" />
          <DocUploadCard label="Bank Statement" fileKey="bankStatement" />
          <DocUploadCard label="Business Photo" fileKey="businessPhoto" />
        </div>
      </SectionCard>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-5">
      <SectionCard title="Applicant Summary" icon={User}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div><span className="text-gray-500">Full Name:</span> <span className="font-medium ml-1">{formData.full_name || "—"}</span></div>
          <div><span className="text-gray-500">Mobile:</span> <span className="font-medium ml-1">{formData.mobile || "—"}</span></div>
          <div><span className="text-gray-500">Email:</span> <span className="font-medium ml-1">{formData.email || "—"}</span></div>
          <div><span className="text-gray-500">PAN:</span> <span className="font-medium ml-1">{formData.pan?.toUpperCase() || "—"}</span></div>
          <div><span className="text-gray-500">Aadhaar:</span> <span className="font-medium ml-1">{formData.aadhar || "—"}</span></div>
          <div><span className="text-gray-500">DOB:</span> <span className="font-medium ml-1">{formData.dob || "—"}</span></div>
          <div><span className="text-gray-500">Father:</span> <span className="font-medium ml-1">{formData.father_name || "—"}</span></div>
          <div><span className="text-gray-500">Mother:</span> <span className="font-medium ml-1">{formData.mother_name || "—"}</span></div>
        </div>
      </SectionCard>

      <SectionCard title="Business Summary" icon={Building2}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div><span className="text-gray-500">Business Name:</span> <span className="font-medium ml-1">{formData.companyDetails.name || "—"}</span></div>
          <div><span className="text-gray-500">Nature:</span> <span className="font-medium ml-1">{formData.companyDetails.natureOfBusiness || "—"}</span></div>
          <div><span className="text-gray-500">GST:</span> <span className="font-medium ml-1">{formData.companyDetails.gstNo || "—"}</span></div>
          <div><span className="text-gray-500">Incorporation:</span> <span className="font-medium ml-1">{formData.companyDetails.doi || "—"}</span></div>
          <div><span className="text-gray-500">Addresses:</span> <span className="font-medium ml-1">{formData.companyDetails.addresses.length}</span></div>
        </div>
      </SectionCard>

      <SectionCard title="Loan & Bank Summary" icon={Banknote}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div><span className="text-gray-500">Loan Amount:</span> <span className="font-medium ml-1">₹{Number(formData.loan_amount || 0).toLocaleString('en-IN')}</span></div>
          <div><span className="text-gray-500">Preferred Bank:</span> <span className="font-medium ml-1">{formData.selected_bank_id || 'Not selected'}</span></div>
        </div>
      </SectionCard>

      <SectionCard title="Documents Summary" icon={FileText}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div><span className="text-gray-500">Uploaded:</span> <span className="font-medium ml-1">{Object.values(documents).filter(Boolean).length} / 7</span></div>
          <div><span className="text-gray-500">Photo:</span> <span className="font-medium ml-1">{documents.photo ? "✅" : "❌"}</span></div>
          <div><span className="text-gray-500">Aadhaar F/B:</span> <span className="font-medium ml-1">{documents.aadhaar_front && documents.aadhaar_back ? "✅" : "❌"}</span></div>
          <div><span className="text-gray-500">PAN:</span> <span className="font-medium ml-1">{documents.pan ? "✅" : "❌"}</span></div>
          <div><span className="text-gray-500">ITR:</span> <span className="font-medium ml-1">{documents.itr ? "✅" : "❌"}</span></div>
          <div><span className="text-gray-500">Bank Stmt:</span> <span className="font-medium ml-1">{documents.bankStatement ? "✅" : "❌"}</span></div>
          <div><span className="text-gray-500">Business Photo:</span> <span className="font-medium ml-1">{documents.businessPhoto ? "✅" : "❌"}</span></div>
        </div>
      </SectionCard>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      case 5: return renderStep5();
      default: return null;
    }
  };

  /* ────────────────────────────────────────
     Main JSX
     ──────────────────────────────────────── */

  return (
    <div className="min-h-screen bg-[#f5f6fa]">
      <div className="flex">

        <div className="flex-1 max-w-5xl mx-auto px-4 py-6 sm:px-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Create Business Loan Lead</h1>
              <p className="text-sm text-gray-500 mt-1">Fill in the details below to submit an application for review</p>
            </div>
            <button onClick={view}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              View My Leads
            </button>
          </div>

          {/* Progress Stepper */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
            <div className="flex items-center justify-between">
              {STEPS.map((step, idx) => {
                const StepIcon = step.icon;
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;
                return (
                  <React.Fragment key={step.id}>
                    <button
                      onClick={() => { if (step.id < currentStep) setCurrentStep(step.id); }}
                      className={`flex flex-col items-center gap-1.5 transition-all duration-200 cursor-pointer ${isActive ? 'scale-105' : ''}`}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-200
                        ${isCompleted ? 'bg-[#22c55e] text-white shadow-md shadow-[#22c55e]/30'
                          : isActive ? 'bg-gray-900 text-white shadow-lg shadow-gray-900/30'
                            : 'bg-gray-100 text-gray-400'}`}>
                        {isCompleted ? <CheckCircle2 size={18} /> : <StepIcon size={16} />}
                      </div>
                      <span className={`text-xs font-medium hidden sm:block transition-colors
                        ${isActive ? 'text-gray-900' : isCompleted ? 'text-[#22c55e]' : 'text-gray-400'}`}>
                        {step.label}
                      </span>
                    </button>
                    {idx < STEPS.length - 1 && (
                      <div className={`flex-1 h-0.5 mx-2 rounded-full transition-colors duration-300 ${currentStep > step.id ? 'bg-[#22c55e]' : 'bg-gray-100'}`} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Message Banner */}
          {message && (
            <div className={`flex items-center gap-2 p-4 mb-6 rounded-xl text-sm font-medium ${message.includes('success') || message.includes('Success') ? 'bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0]' : 'bg-red-50 text-red-700 border border-red-100'}`}>
              {message.includes('success') || message.includes('Success') ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
              {message}
            </div>
          )}

          {/* Step Content */}
          <div className="mb-6">{renderCurrentStep()}</div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
            <button onClick={prevStep} disabled={currentStep === 1}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft size={16} /> Previous
            </button>

            {currentStep < 5 ? (
              <button onClick={nextStep}
                className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
                style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}>
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={submitting}
                className="flex items-center gap-2 px-8 py-2.5 text-sm font-semibold text-white rounded-lg transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}>
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>Submit Application <CheckCircle2 size={16} /></>
                )}
              </button>
            )}
          </div>

          {/* Response Section */}
          {response && (
            <div className={`mb-8 p-6 rounded-2xl ${response.type === "success" ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}>
              <h4 className={`font-bold text-lg mb-3 ${response.type === "success" ? "text-green-800" : "text-red-800"}`}>
                {response.type === "success" ? "✅ Application Submitted Successfully!" : "❌ Submission Failed"}
              </h4>
              <pre className="bg-white p-4 rounded-xl text-xs overflow-auto max-h-60 border border-gray-200">
                {JSON.stringify(response.data, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BusinessLoanForm;