import React, { useState } from 'react';
import toast from 'react-hot-toast';
import {
  User, MapPin, Briefcase, Building2, Users, FileText,
  ChevronRight, ChevronLeft, Upload, CheckCircle2, AlertCircle,
  CreditCard, Phone, Mail, Calendar, Home, Banknote
} from 'lucide-react';

/* ────────────────────────────────────────
   Reusable Input Components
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
   Step Definitions
   ──────────────────────────────────────── */

const STEPS = [
  { id: 1, label: "Profile", icon: User },
  { id: 2, label: "Applicant", icon: User },
  { id: 3, label: "Address", icon: MapPin },
  { id: 4, label: "Loan & Employment", icon: Briefcase },
  { id: 5, label: "Company & Reference", icon: Building2 },
  { id: 6, label: "Documents", icon: FileText },
];

/* ────────────────────────────────────────
   Main Component
   ──────────────────────────────────────── */

const PLLeadForm = ({submit,view}) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [currentStep, setCurrentStep] = useState(1);


  // ── Profile selection (Salaried / Self Employed) ──
  const [profileType, setProfileType] = useState("Salaried");
  const handleProfileChange = (e) => {
    const v = e.target.value;
    setProfileType(v);
    setFormData(prev => ({
      ...prev,
      employeeType: v,
      caseType: v === "Salaried" ? prev.caseType || "FRESH" : "",
    }));
  };

  const [documents, setDocuments] = useState({
    photo: null, pan: null, aadhar: null,
    salarySlip: null, udhyam: null, bankStatement: null, soa: null
  });

  const [selectedBank, setSelectedBank] = useState("");

  const [formData, setFormData] = useState({
    firstName: '', lastName: '', panNo: '', aadharNo: '',
    dobYear: '', dobMonth: '', dobDay: '',
    fatherName: '', motherName: '', mobile: '',
    personalEmail: '', workEmail: '', maritalStatus: 'Single',
    employeeType: 'Salaried', designation: '', department: '',
    caseType: 'FRESH',
    grossIncome: '', loanAmount: '', loanTenure: '', experience: '',

    permanentAddressLine1: '', permanentCity: '', permanentState: '', permanentPincode: '',
    residentialAddressLine1: '', residentialCity: '', residentialState: '', residentialPincode: '',
    officeAddressLine1: '', officeCity: '', officeState: '', officePincode: '',

    companyName: '', orgType: '', companyCategory: '', industryType: '',
    companyAddressLine1: '', companyCity: '', companyState: '', companyPincode: '',

    refName: '', refPhone: '',
    refAddressLine1: '', refCity: '', refState: '', refPincode: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const isBusinessUser = formData.employeeType === "Self Employed" || formData.employeeType === "Business";


  /* ── Document Upload ── */
  const DocUploadCard = ({ label, icon, required, fileKey }) => (
    <div className={`relative border-2 border-dashed rounded-xl p-5 text-center transition-all duration-200
      ${documents[fileKey]
        ? 'border-[#22c55e] bg-[#f0fdf4]'
        : 'border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-white'
      }`}>
      {documents[fileKey] ? (
        <>
          <CheckCircle2 size={28} className="mx-auto text-[#22c55e] mb-2" />
          <p className="text-sm font-medium text-gray-800 truncate max-w-full px-2">
            {documents[fileKey].name}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {(documents[fileKey].size / 1024 / 1024).toFixed(2)} MB
          </p>
          <button
            type="button"
            onClick={() => setDocuments(prev => ({ ...prev, [fileKey]: null }))}
            className="mt-2 text-xs text-red-500 hover:text-red-700 font-medium"
          >
            Remove
          </button>
        </>
      ) : (
        <>
          <Upload size={24} className="mx-auto text-gray-400 mb-2" />
          <p className="text-sm font-medium text-gray-700">
            {label} {required && <span className="text-red-500">*</span>}
          </p>
          <p className="text-xs text-gray-400 mt-1">JPG, PNG, PDF (max 5MB)</p>
        </>
      )}
      <input
        type="file"
        accept="image/*,.pdf"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={(e) => {
          const file = e.target.files?.[0] || null;
          if (file && file.size > 5 * 1024 * 1024) {
            toast.error(`${label} file too large (max 5MB)`);
            return;
          }
          if (file && !["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
            toast.error(`${label}: only JPG, PNG, PDF allowed`);
            return;
          }
          setDocuments(prev => ({ ...prev, [fileKey]: file }));
        }}
      />
    </div>
  );

  /* ── Submit Handler ── */
  const handleSubmit = async () => {
    if (!documents.photo || !documents.pan || !documents.aadhar) {
      toast.error("Photo, PAN and Aadhaar are required");
      setCurrentStep(6);
      return;
    }

    if (profileType === "Salaried" && formData.caseType === "BT" && !documents.soa) {
      toast.error("Statement of Account is required for BT case");
      setCurrentStep(6);
      return;
    }

    const year = parseInt(formData.dobYear);
    const month = parseInt(formData.dobMonth);
    const day = parseInt(formData.dobDay);
    if (!year || !month || !day) {
      toast.error("Please enter a valid Date of Birth");
      setCurrentStep(2);
      return;
    }

    setLoading(true);
    setMessage('');

    try { await submit({...formData,profileType,selectedBank}, documents) }
    catch (err) { toast.error(err.message) }
    finally { setLoading(false) }
  }

  const nextStep = () => {
    // Profile step (1): only Salaried can proceed
    if (currentStep === 1) {
      if (profileType === "Self Employed") {
        toast.error("Personal Loan (Standard) is currently not available for Self Employed profile.");
        return;
      }
      if (!formData.grossIncome || Number(formData.grossIncome) <= 0) {
        toast.error("Please enter your monthly salary to proceed.");
        return;
      }
    }
    if (currentStep === 2 && (!formData.firstName || !formData.lastName || !formData.mobile || !formData.panNo)) {
      toast.error("Please fill required fields (Name, Mobile, PAN)");
      return;
    }
    if (currentStep < 6) setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  /* ────────────────────────────────────────
     Render Steps
     ──────────────────────────────────────── */

  const renderStepProfile = () => (
    <SectionCard title="Select Your Profile" icon={User}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Select
          label="Profile Type"
          value={profileType}
          onChange={handleProfileChange}
          options={[
            { value: "Salaried", label: "Salaried" },
            { value: "Self Employed", label: "Self Employed" },
          ]}
        />

        {profileType === "Salaried" ? (
          <>
            <Select
              label="Case Type"
              name="caseType"
              value={formData.caseType}
              onChange={handleChange}
              required
              options={[
                { value: "FRESH", label: "Fresh Case" },
                { value: "BT", label: "BT (Bank Transfer) Case" },
              ]}
            />
            <Input
              label="Monthly Salary (₹)"
              name="grossIncome"
              type="number"
              value={formData.grossIncome}
              onChange={handleChange}
              required
              placeholder="Enter monthly salary"
            />
          </>
        ) : (
          <div className="md:col-span-2 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-center gap-2 text-amber-700 font-semibold mb-2">
              <AlertCircle size={20} />
              Currently Not Available for this profile
            </div>
            <p className="text-sm text-amber-700/80">
              The Personal Loan (Standard) journey is currently available only for <strong>Salaried</strong> applicants.
              Please contact your salesperson for assistance.
            </p>
          </div>
        )}
      </div>
    </SectionCard>
  );

  const renderStep1 = () => (
    <SectionCard title="Personal Information" icon={User}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <Input label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} required placeholder="Enter first name" />
        <Input label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} required placeholder="Enter last name" />
        <Input label="Mobile" name="mobile" type="tel" value={formData.mobile} onChange={handleChange} required placeholder="10-digit mobile" />
        <Input label="PAN Number" name="panNo" value={formData.panNo} onChange={handleChange} required placeholder="ABCDE1234F" style={{ textTransform: 'uppercase' }} />
        <Input label="Aadhaar Number" name="aadharNo" value={formData.aadharNo} onChange={handleChange} placeholder="12-digit Aadhaar" />
        <Input label="Personal Email" name="personalEmail" type="email" value={formData.personalEmail} onChange={handleChange} placeholder="email@example.com" />
        <Input label="Work Email" name="workEmail" type="email" value={formData.workEmail} onChange={handleChange} placeholder="work@company.com" />

        {/* DOB */}
        <div className="lg:col-span-2">
          <Field label="Date of Birth" required>
            <div className="grid grid-cols-3 gap-3">
              <input type="number" name="dobYear" placeholder="YYYY" value={formData.dobYear} onChange={handleChange} required
                className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-[#22c55e]/30 focus:border-[#22c55e] outline-none" />
              <input type="number" name="dobMonth" placeholder="MM" value={formData.dobMonth} onChange={handleChange} required
                className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-[#22c55e]/30 focus:border-[#22c55e] outline-none" />
              <input type="number" name="dobDay" placeholder="DD" value={formData.dobDay} onChange={handleChange} required
                className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-[#22c55e]/30 focus:border-[#22c55e] outline-none" />
            </div>
          </Field>
        </div>

        <Input label="Father's Name" name="fatherName" value={formData.fatherName} onChange={handleChange} placeholder="Father's name" />
        <Input label="Mother's Name" name="motherName" value={formData.motherName} onChange={handleChange} placeholder="Mother's name" />
        <Select label="Marital Status" name="maritalStatus" value={formData.maritalStatus} onChange={handleChange}
          options={[
            { value: "Single", label: "Single" },
            { value: "Married", label: "Married" },
            { value: "Divorced", label: "Divorced" },
            { value: "Widowed", label: "Widowed" },
          ]}
        />
      </div>
    </SectionCard>
  );

  const renderStep2 = () => (
    <div className="space-y-5">
      <SectionCard title="Permanent Address" icon={Home}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <Input label="Address Line" name="permanentAddressLine1" value={formData.permanentAddressLine1} onChange={handleChange} placeholder="House No, Street, Area" />
          </div>
          <Input label="City" name="permanentCity" value={formData.permanentCity} onChange={handleChange} placeholder="City" />
          <Input label="State" name="permanentState" value={formData.permanentState} onChange={handleChange} placeholder="State" />
          <Input label="Pincode" name="permanentPincode" value={formData.permanentPincode} onChange={handleChange} placeholder="6-digit pincode" />
        </div>
      </SectionCard>

      <SectionCard title="Residential Address" icon={Home}>
        <p className="text-xs text-gray-400 -mt-2 mb-4">Leave blank to use Permanent Address</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <Input label="Address Line" name="residentialAddressLine1" value={formData.residentialAddressLine1} onChange={handleChange} placeholder="House No, Street, Area" />
          </div>
          <Input label="City" name="residentialCity" value={formData.residentialCity} onChange={handleChange} placeholder="City" />
          <Input label="State" name="residentialState" value={formData.residentialState} onChange={handleChange} placeholder="State" />
          <Input label="Pincode" name="residentialPincode" value={formData.residentialPincode} onChange={handleChange} placeholder="6-digit pincode" />
        </div>
      </SectionCard>

      <SectionCard title="Office Address" icon={Building2}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <Input label="Office Address Line" name="officeAddressLine1" value={formData.officeAddressLine1} onChange={handleChange} placeholder="Office address" />
          </div>
          <Input label="City" name="officeCity" value={formData.officeCity} onChange={handleChange} placeholder="City" />
          <Input label="State" name="officeState" value={formData.officeState} onChange={handleChange} placeholder="State" />
          <Input label="Pincode" name="officePincode" value={formData.officePincode} onChange={handleChange} placeholder="6-digit pincode" />
        </div>
      </SectionCard>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-5">
      <SectionCard title="Loan Details" icon={Banknote}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Input label="Loan Amount (₹)" name="loanAmount" type="number" value={formData.loanAmount} onChange={handleChange} required placeholder="0" />
          <Input label="Tenure (Months)" name="loanTenure" type="number" value={formData.loanTenure} onChange={handleChange} placeholder="12" />
        </div>
      </SectionCard>

      <SectionCard title="Employment Details" icon={Briefcase}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Input label="Designation" name="designation" value={formData.designation} onChange={handleChange} placeholder="Job title" />
          <Input label="Department" name="department" value={formData.department} onChange={handleChange} placeholder="Department" />
          <Input label="Experience (Years)" name="experience" type="number" value={formData.experience} onChange={handleChange} placeholder="Years of experience" />
        </div>
      </SectionCard>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-5">
      <SectionCard title="Company Details" icon={Building2}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input label="Company Name" name="companyName" value={formData.companyName} onChange={handleChange} placeholder="Company name" />
          <Input label="Organization Type" name="orgType" value={formData.orgType} onChange={handleChange} placeholder="e.g. Pvt Ltd" />
          <Input label="Company Category" name="companyCategory" value={formData.companyCategory} onChange={handleChange} placeholder="Category" />
          <Input label="Industry Type" name="industryType" value={formData.industryType} onChange={handleChange} placeholder="e.g. IT, Manufacturing" />
          <div className="md:col-span-2">
            <Input label="Company Address" name="companyAddressLine1" value={formData.companyAddressLine1} onChange={handleChange} placeholder="Company address" />
          </div>
          <Input label="City" name="companyCity" value={formData.companyCity} onChange={handleChange} placeholder="City" />
          <Input label="State" name="companyState" value={formData.companyState} onChange={handleChange} placeholder="State" />
          <Input label="Pincode" name="companyPincode" value={formData.companyPincode} onChange={handleChange} placeholder="Pincode" />
        </div>
      </SectionCard>

      <SectionCard title="Personal Reference" icon={Users}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Input label="Reference Name" name="refName" value={formData.refName} onChange={handleChange} placeholder="Full name" />
          <Input label="Reference Phone" name="refPhone" type="tel" value={formData.refPhone} onChange={handleChange} placeholder="10-digit phone" />
          <div className="md:col-span-2">
            <Input label="Reference Address" name="refAddressLine1" value={formData.refAddressLine1} onChange={handleChange} placeholder="Address (optional)" />
          </div>
          <Input label="City" name="refCity" value={formData.refCity} onChange={handleChange} placeholder="City" />
          <Input label="State" name="refState" value={formData.refState} onChange={handleChange} placeholder="State" />
          <Input label="Pincode" name="refPincode" value={formData.refPincode} onChange={handleChange} placeholder="Pincode" />
        </div>
      </SectionCard>

      <SectionCard title="Bank Selection" icon={CreditCard}>
        <Input label="Preferred Bank" name="selectedBank" value={selectedBank} onChange={e=>setSelectedBank(e.target.value)} />
      </SectionCard>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-5">
      <SectionCard title="Required Documents" icon={FileText}>
        <p className="text-sm text-gray-500 mb-5">
          Upload clear, legible scans or photos. Accepted formats: JPG, PNG, PDF (max 5MB each).
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <DocUploadCard label="Photo" icon={Upload} required fileKey="photo" />
          <DocUploadCard label="PAN Card" icon={CreditCard} required fileKey="pan" />
          <DocUploadCard label="Aadhaar Card" icon={User} required fileKey="aadhar" />
          <DocUploadCard label="Salary Slip" icon={Briefcase} fileKey="salarySlip" />
          <DocUploadCard label="Bank Statement" icon={Banknote} fileKey="bankStatement" />
          {formData.caseType === "BT" && (
            <DocUploadCard label="SOA (Statement of Account)" icon={FileText} required fileKey="soa" />
          )}
          {isBusinessUser && (
            <DocUploadCard label="Udyam Certificate" icon={Building2} required fileKey="udhyam" />
          )}
        </div>
      </SectionCard>

      {/* Summary */}
      <SectionCard title="Application Summary" icon={CheckCircle2}>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div><span className="text-gray-500">Name:</span> <span className="font-medium ml-1">{formData.firstName} {formData.lastName}</span></div>
          <div><span className="text-gray-500">Mobile:</span> <span className="font-medium ml-1">{formData.mobile}</span></div>
          <div><span className="text-gray-500">PAN:</span> <span className="font-medium ml-1">{formData.panNo?.toUpperCase()}</span></div>
          <div><span className="text-gray-500">Loan Amount:</span> <span className="font-medium ml-1">₹{Number(formData.loanAmount || 0).toLocaleString('en-IN')}</span></div>
          <div><span className="text-gray-500">Income:</span> <span className="font-medium ml-1">₹{Number(formData.grossIncome || 0).toLocaleString('en-IN')}</span></div>
          <div><span className="text-gray-500">Case Type:</span> <span className="font-medium ml-1">{formData.caseType === "BT" ? "BT (Bank Transfer)" : "Fresh Case"}</span></div>
          <div><span className="text-gray-500">Bank:</span> <span className="font-medium ml-1">{selectedBank || 'Not selected'}</span></div>
          <div><span className="text-gray-500">Documents:</span> <span className="font-medium ml-1">{Object.values(documents).filter(Boolean).length} uploaded</span></div>
        </div>
      </SectionCard>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1: return renderStepProfile();
      case 2: return renderStep1();
      case 3: return renderStep2();
      case 4: return renderStep3();
      case 5: return renderStep4();
      case 6: return renderStep5();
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

          {/* ── Header ── */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Create Personal Loan Lead</h1>
              <p className="text-sm text-gray-500 mt-1">Fill in the details below to submit an application for review</p>
            </div>
            <button
              onClick={view}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg
                         hover:bg-gray-50 transition-colors"
            >
              View My Leads
            </button>
          </div>

          {/* ── Progress Stepper ── */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
            <div className="flex items-center justify-between">
              {STEPS.map((step, idx) => {
                const StepIcon = step.icon;
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;

                return (
                  <React.Fragment key={step.id}>
                    <button
                      onClick={() => {
                        if (step.id < currentStep) setCurrentStep(step.id);
                      }}
                      className={`flex flex-col items-center gap-1.5 transition-all duration-200 cursor-pointer
                        ${isActive ? 'scale-105' : ''}`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-200
                        ${isCompleted
                          ? 'bg-[#22c55e] text-white shadow-md shadow-[#22c55e]/30'
                          : isActive
                            ? 'bg-gray-900 text-white shadow-lg shadow-gray-900/30'
                            : 'bg-gray-100 text-gray-400'
                        }`}>
                        {isCompleted ? <CheckCircle2 size={18} /> : <StepIcon size={16} />}
                      </div>
                      <span className={`text-xs font-medium hidden sm:block transition-colors
                        ${isActive ? 'text-gray-900' : isCompleted ? 'text-[#22c55e]' : 'text-gray-400'}`}>
                        {step.label}
                      </span>
                    </button>
                    {idx < STEPS.length - 1 && (
                      <div className={`flex-1 h-0.5 mx-2 rounded-full transition-colors duration-300
                        ${currentStep > step.id ? 'bg-[#22c55e]' : 'bg-gray-100'}`} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* ── Message Banner ── */}
          {message && (
            <div className={`flex items-center gap-2 p-4 mb-6 rounded-xl text-sm font-medium ${
              message.includes('success') || message.includes('Success')
                ? 'bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0]'
                : 'bg-red-50 text-red-700 border border-red-100'
            }`}>
              {message.includes('success') || message.includes('Success')
                ? <CheckCircle2 size={18} />
                : <AlertCircle size={18} />}
              {message}
            </div>
          )}

          {/* ── Step Content ── */}
          <div className="mb-6">
            {renderCurrentStep()}
          </div>

          {/* ── Navigation Buttons ── */}
          <div className="flex items-center justify-between bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-50 border border-gray-200
                         rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} /> Previous
            </button>

            {currentStep < 6 ? (
              <button
                onClick={nextStep}
                disabled={currentStep === 1 && profileType === "Self Employed"}
                className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white rounded-lg
                           transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
              >
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-8 py-2.5 text-sm font-semibold text-white rounded-lg
                           transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Application <CheckCircle2 size={16} />
                  </>
                )}
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default PLLeadForm;