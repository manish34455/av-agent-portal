// Static demo data + application form definitions for the agent portal.
// Field format: [key, label, type, options, required]  types: t tel email pan date n s f
export const fm = n => '₹' + Number(n).toLocaleString('en-IN')
export const ST = ['Submitted', 'Under Review', 'Sent to Banker', 'Sanctioned', 'Disbursed']
export const badge = s => {
  s = String(s).toLowerCase()
  if (/fail|reject|sent back|missed|lost|low|negative|not picked/.test(s)) return 'bg-red-50 text-red-600 border-red-200'
  if (/disburs|sanction|success|paid|verified|signed|active|done|high|converted|positive/.test(s)) return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  if (/submitted|review|banker|pending|due|today|progress/.test(s)) return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-blue-50 text-blue-700 border-blue-200'
}
const Y = ['Yes', 'No'], MS = ['Single', 'Married', 'Divorced']
const ID = (p = '') => [[p + 'name', 'Full name', 't', 0, 1], [p + 'mobile', 'Mobile number', 'tel', 0, 1], [p + 'pan', 'PAN', 'pan', 0, 1], [p + 'email', 'Email', 'email']]
const ADDR = [['addr', 'Address line 1', 't', 0, 1], ['city', 'City', 't', 0, 1], ['state', 'State', 's', ['Punjab', 'Haryana', 'Delhi', 'Himachal', 'Rajasthan'], 1], ['pin', 'Pincode', 'n', 0, 1]]
const HOME_DOCS = ['Owner passport photo', 'Owner Aadhaar card', 'Owner PAN card', '1 year bank statement', 'ITR', 'Salary slip', 'Electricity bill']
const LAP_DOCS = ['MSME / business profile', 'Registry doc of plot', 'Guarantor Aadhaar card', 'Guarantor PAN card']
const PUR_DOCS = ['Advance payment / baiyana doc', 'Softcopy of registry', 'Purchase electricity bill']

export const WIZ = {
  pl: { t: 'Personal Loan', ic: 'User', c: 'from-violet-500 to-indigo-600', d: 'Salaried applicants · 6 steps', amt: 'amt', nm: d => `${d.fn} ${d.ln}`, prod: () => 'Personal Loan',
    steps: () => [
      { t: 'Profile', f: [['emp', 'Employment type', 's', ['Salaried', 'Self Employed'], 1], ['case', 'Case type', 's', ['Fresh Case', 'BT (Bank Transfer) Case'], 1], ['sal', 'Monthly salary (₹)', 'n', 0, 1]], gate: d => d.emp && d.emp !== 'Salaried' ? 'Personal Loan is open to salaried applicants only. Use the Business Loan form for self-employed customers.' : null },
      { t: 'Applicant', f: [['fn', 'First name', 't', 0, 1], ['ln', 'Last name', 't', 0, 1], ['mobile', 'Mobile number', 'tel', 0, 1], ['pan', 'PAN', 'pan', 0, 1], ['aadhaar', 'Aadhaar number', 'n', 0, 1], ['email', 'Email', 'email'], ['dob', 'Date of birth', 'date', 0, 1], ['father', "Father's name", 't'], ['mother', "Mother's name", 't'], ['ms', 'Marital status', 's', MS]] },
      { t: 'Address', f: [...ADDR, ['res', 'Residence type', 's', ['Owned', 'Rented', 'Parental']], ['yrs', 'Years at address', 'n']] },
      { t: 'Loan & Employment', f: [['amt', 'Loan amount (₹)', 'n', 0, 1], ['ten', 'Tenure', 's', ['12 months', '24 months', '36 months', '48 months', '60 months'], 1], ['pur', 'Purpose', 's', ['Medical', 'Wedding', 'Travel', 'Home renovation', 'Debt consolidation']], ['co', 'Company name', 't', 0, 1], ['des', 'Designation', 't'], ['exp', 'Total experience (years)', 'n'], ['oemail', 'Official email', 'email']] },
      { t: 'Company & Reference', f: [['caddr', 'Company address', 't', 0, 1], ['r1n', 'Reference 1 name', 't', 0, 1], ['r1m', 'Reference 1 mobile', 'tel', 0, 1], ['r2n', 'Reference 2 name', 't'], ['r2m', 'Reference 2 mobile', 'tel']] },
      { t: 'Documents', f: ['PAN card', 'Aadhaar front and back', 'Last 3 salary slips', '6 month bank statement', 'Passport size photo'].map(x => ['d_' + x, x, 'f', 0, 1]) },
    ] },
  bl: { t: 'Business Loan', ic: 'Building2', c: 'from-blue-500 to-cyan-600', d: 'Self-employed and MSME · 5 steps', amt: 'amt', nm: d => d.name, prod: () => 'Business Loan',
    steps: () => [
      { t: 'Applicant', f: [...ID(), ['aadhaar', 'Aadhaar number', 'n', 0, 1], ['father', "Father's name", 't'], ['mother', "Mother's name", 't']] },
      { t: 'Business', f: [['bn', 'Business name', 't', 0, 1], ['nat', 'Nature of business', 's', ['Retail', 'Manufacturing', 'Services', 'Trading'], 1], ['gst', 'GST number', 't'], ['off', 'Premises', 's', ['Office', 'Registered', 'Home-based']], ...ADDR, ['vin', 'Business vintage (years)', 'n', 0, 1]] },
      { t: 'Loan & Bank', f: [['amt', 'Loan amount (₹)', 'n', 0, 1], ['ten', 'Tenure', 's', ['12 months', '24 months', '36 months', '60 months'], 1], ['turn', 'Annual turnover (₹)', 'n', 0, 1], ['bank', 'Primary bank', 's', ['HDFC', 'ICICI', 'SBI', 'Axis', 'PNB'], 1], ['emi', 'Existing EMIs (₹/month)', 'n']] },
      { t: 'Documents', f: ['GST certificate', '12 month bank statement', 'ITR (2 years)', 'Business proof', 'PAN card', 'Aadhaar card'].map(x => ['d_' + x, x, 'f', 0, 1]) },
    ] },
  edu: { t: 'Education Loan', ic: 'GraduationCap', c: 'from-emerald-500 to-teal-600', d: 'Domestic and Abroad · up to 8 steps', amt: 'amt', nm: d => d.name, prod: d => `Education · ${d.lt}`,
    steps: d => [
      { t: 'Loan Type', f: [['lt', 'Where will the student study?', 's', ['Domestic', 'Abroad'], 1]] },
      { t: 'Application Source', f: [['src', 'Lead source', 's', ['Walk-in', 'Referral', 'Social media', 'Online captured'], 1], ['rn', 'Reference name', 't'], ['rm', 'Reference mobile', 'tel']] },
      { t: 'Basic Details', f: [['name', 'Student name', 't', 0, 1], ['dob', 'Date of birth', 'date', 0, 1], ['mobile', 'Mobile number', 'tel', 0, 1], ['email', 'Email', 'email'], ['pan', 'PAN', 'pan'], ['qual', 'Highest qualification', 's', ['12th', 'Graduation', 'Post-graduation'], 1], ['course', 'Course', 't', 0, 1], ...(d.lt === 'Abroad' ? [['country', 'Country', 's', ['Canada', 'UK', 'USA', 'Australia', 'Germany'], 1]] : []), ['amt', 'Loan amount (₹)', 'n', 0, 1], ['ms', 'Marital status', 's', MS, 1]] },
      { t: 'Student', f: [['fm', "Father's mobile", 'tel', 0, 1], ['fpan', "Father's PAN", 'pan'], ['mm', "Mother's mobile", 'tel'], ['p10', '10th percentage', 'n', 0, 1], ['p12', '12th percentage', 'n', 0, 1], ['offer', 'Offer letter', 's', ['Received', 'Applied', 'Not applied'], 1], ['r1', 'Reference 1 name', 't'], ['r1m', 'Reference 1 mobile', 'tel']] },
      { t: 'Co-Applicant', cibil: 1, f: [['rel', 'Relation with student', 's', ['Father', 'Mother', 'Brother', 'Uncle'], 1], ['cn', 'Co-applicant name', 't', 0, 1], ['cm', 'Mobile number', 'tel', 0, 1], ['cpan', 'PAN', 'pan', 0, 1], ['occ', 'Occupation', 's', ['Salaried', 'Business', 'Pensioner'], 1], ['yj', 'Years in job / business', 'n'], ['cdes', 'Designation', 't']] },
      ...(d.ms === 'Married' ? [{ t: 'Spouse', f: [['sn', 'Spouse name', 't', 0, 1], ['sm', 'Spouse mobile', 'tel', 0, 1]] }] : []),
      ...(d.lt === 'Abroad' ? [{ t: 'Property', f: [['po', 'Property owner name', 't', 0, 1], ['pl', 'Loan already on property?', 's', Y], ['pa', 'Area (sq ft)', 'n'], ['pv', 'Valuation (₹)', 'n', 0, 1], ['ploc', 'Location', 't', 0, 1]] }] : []),
    ] },
  home: { t: 'Home / LAP / Purchase', ic: 'Home', c: 'from-amber-500 to-orange-600', d: 'Document checklist changes by loan type', amt: 'amt', nm: d => d.name, prod: d => d.lt,
    steps: d => [
      { t: 'Applicant Info', f: [['lt', 'Loan type', 's', ['Home Loan', 'LAP Loan', 'Purchase Loan'], 1], ...ID(), ['amt', 'Required loan amount (₹)', 'n', 0, 1], ['ploc', 'Property location', 't', 0, 1], ['oc', 'Property owner contact', 'tel'], ['gm', 'Guarantor mobile', 'tel']] },
      { t: 'Required Documents', f: [...HOME_DOCS, ...(d.lt === 'LAP Loan' ? LAP_DOCS : []), ...(d.lt === 'Purchase Loan' ? PUR_DOCS : [])].map(x => ['d_' + x, x, 'f', 0, 1]) },
      { t: 'Remarks', f: [['rem', 'Notes for manager / bank dispatch', 't']] },
    ] },
  mud: { t: 'Mudra Loan', ic: 'Store', c: 'from-rose-500 to-pink-600', d: 'Shishu · Kishor · Tarun', amt: 'amt', nm: d => d.name, prod: d => `Mudra · ${d.cat}`,
    steps: () => [
      { t: 'Applicant', f: [...ID(), ['aadhaar', 'Aadhaar number', 'n', 0, 1], ['cat', 'Mudra category', 's', ['Shishu (up to ₹50k)', 'Kishor (₹50k–5L)', 'Tarun (₹5L–10L)'], 1]] },
      { t: 'Business', f: [['bn', 'Business name', 't', 0, 1], ['nat', 'Nature of business', 's', ['Shop / Retail', 'Manufacturing', 'Services', 'Agri-allied'], 1], ['vin', 'Business vintage (years)', 'n'], ...ADDR] },
      { t: 'Loan', f: [['amt', 'Loan amount (₹)', 'n', 0, 1], ['pur', 'Purpose', 's', ['Working capital', 'Machinery', 'Shop setup'], 1]] },
      { t: 'Documents', f: ['Aadhaar card', 'PAN card', 'Business proof', '6 month bank statement', 'Passport size photo'].map(x => ['d_' + x, x, 'f', 0, 1]) },
    ] },
}
const NM = ['Gurpreet Singh', 'Anjali Verma', 'Rajesh Kumar', 'Sunita Devi', 'Mandeep Kaur', 'Vikram Malhotra', 'Kiran Bedi', 'Amit Chauhan', 'Simran Arora', 'Harjot Gill', 'Pooja Rani', 'Navdeep Sandhu']
const SEED = [['pl', 'Personal Loan', 'HDFC', 4], ['edu', 'Education · Abroad', 'Credila', 2], ['home', 'Home Loan', 'Piramal', 3], ['bl', 'Business Loan', 'ICICI', 1], ['mud', 'Mudra · Kishor', 'PNB', 4], ['edu', 'Education · Domestic', 'SBI', 1], ['home', 'LAP Loan', 'Aditya Birla', 2], ['pl', 'Personal Loan', 'Axis', 0], ['bl', 'Business Loan', 'Bajaj Finserv', 3], ['home', 'Purchase Loan', 'LIC Housing', 1], ['mud', 'Mudra · Shishu', 'SBI', 0], ['edu', 'Education · Abroad', 'Auxilo', 2]]
export const LEADS = SEED.map(([w, p, b, s], i) => ({ id: `AP-${2040 - i}`, w, name: NM[i], mobile: `+91 9${100000000 + i * 48271 % 899999999}`, prod: p, bank: b, amt: (180 + i * 215) * 1000, stage: s, back: i === 3, src: [1, 11].includes(i) ? 'chatbot' : [2, 6, 9].includes(i) ? 'call' : 'self', date: `${String(9 - i % 9).padStart(2, '0')} Dec 2026`, note: i === 3 ? 'Banker query: 6-month bank statement is unclear. Please re-upload a clean PDF.' : '' }))
export const FOLLOW = NM.slice(0, 7).map((n, i) => [n, `+91 9${100000000 + i * 48271 % 899999999}`, ['Collect bank statement', 'Share sanction letter', 'Co-applicant CIBIL pending', 'Explain EMI options', 'Confirm property valuation', 'Call back after 5 PM', 'Send agreement for eSign'][i], ['Today', 'Today', 'Today', 'Tomorrow', 'Tomorrow', 'Today', '11 Dec 2026'][i], ['Education Loan', 'Home Loan', 'Education Loan', 'Personal Loan', 'LAP Loan', 'Business Loan', 'Mudra'][i]])
export const COMM = NM.slice(0, 8).map((n, i) => [`AP-${2040 - i}`, n, ['Home Loan', 'Education Loan', 'Personal Loan', 'Business Loan'][i % 4], ['Piramal', 'SBI', 'HDFC', 'ICICI'][i % 4], (400 + i * 190) * 1000, ['1.5%', '1.2%', '2.0%', '1.0%'][i % 4], 6000 + i * 1850, ['Paid', 'Pending', 'Paid', 'Paid'][i % 4]])
export const TX = [['Wallet top-up (Razorpay)', 10000], ['CIBIL Report', -45], ['CIBIL Report', -45], ['Wallet top-up (Razorpay)', 5000], ['CIBIL Hard Pull', -90]].map(([svc, amt], i) => ({ id: `TXN${48200 + i}`, svc, amt, date: `${9 - i} Dec 2026` }))

export const CAP_ST = ['Not Updated', 'Positive', 'Upcoming', 'Call Not Picked', 'Negative', 'Converted']
const bot = (c, co, a) => [['bot', 'Hi! I am the study-abroad loan assistant. Which course are you planning?'], ['me', c], ['bot', 'Which country or university?'], ['me', co], ['bot', 'Roughly how much loan do you need?'], ['me', a], ['bot', 'Thanks! Please upload your documents here. An advisor will call you shortly.']]
const cb = (id, name, mob, course, country, lt, amt, docs, status, date) => ({ id, src: 'chatbot', w: 'edu', name, mobile: mob, title: `${course}${country ? ' · ' + country : ''}`, lt, amt, docs, status, date, chat: bot(course, country || 'India (domestic)', `₹${(amt / 100000).toFixed(0)} lakh`), pre: { lt, name, mobile: mob.replace('+91 ', ''), course, ...(country ? { country } : {}), amt: String(amt), src: 'Online captured' } })
const cc = (id, name, mob, w, title, amt, dur, time, sum, pre, status, date) => ({ id, src: 'call', w, name, mobile: mob, title, amt, docs: [0, 0], status, date, call: { dur, time, sum }, pre: { mobile: mob.replace('+91 ', ''), ...pre } })
export const CAPS = [
  cb('CB-501', 'Aarav Mehta', '+91 9876501234', 'MS Computer Science', 'Canada', 'Abroad', 2500000, [3, 6], 'Not Updated', '09 Dec 2026'),
  cb('CB-502', 'Kavya Nair', '+91 9876502345', 'MBA', 'UK', 'Abroad', 3200000, [6, 6], 'Positive', '09 Dec 2026'),
  cb('CB-503', 'Ishaan Gill', '+91 9876503456', 'B.Tech Mechanical', '', 'Domestic', 1200000, [1, 6], 'Upcoming', '08 Dec 2026'),
  cb('CB-504', 'Riya Sharma', '+91 9876504567', 'MS Mechanical', 'Germany', 'Abroad', 2800000, [0, 6], 'Call Not Picked', '08 Dec 2026'),
  cb('CB-505', 'Tanvi Joshi', '+91 9876505678', 'Data Science', 'Australia', 'Abroad', 3000000, [5, 6], 'Converted', '07 Dec 2026'),
  cc('CC-701', 'Sandeep Kumar', '+91 9812301111', 'home', 'Home Loan', 3500000, '3m 42s', '09 Dec, 10:12 AM', 'Customer wants a ₹35L home loan for a flat in Ludhiana. Salary ₹95k/month. Asked about processing fee and tenure. Documents not shared yet.', { lt: 'Home Loan', name: 'Sandeep Kumar', amt: '3500000', ploc: 'Ludhiana' }, 'Not Updated', '09 Dec 2026'),
  cc('CC-702', 'Neelam Rani', '+91 9812302222', 'pl', 'Personal Loan', 400000, '2m 10s', '09 Dec, 11:30 AM', 'Needs ₹4L for a wedding. Salaried at a private school. Wants a call back tomorrow after 5 PM.', { fn: 'Neelam', ln: 'Rani', amt: '400000' }, 'Positive', '09 Dec 2026'),
  cc('CC-703', 'Balwinder Singh', '+91 9812303333', 'bl', 'Business Loan', 1500000, '4m 05s', '08 Dec, 04:45 PM', 'Runs a wholesale shop, turnover about ₹60L a year. Needs working capital. Has GST and 12 months of statements.', { name: 'Balwinder Singh', amt: '1500000' }, 'Upcoming', '08 Dec 2026'),
  cc('CC-704', 'Harleen Kaur', '+91 9812304444', 'edu', 'Education Loan · Abroad', 2200000, '5m 20s', '07 Dec, 12:10 PM', 'Daughter has an offer letter for MS in the UK. Father is the co-applicant, salaried. Asked about collateral-free options.', { lt: 'Abroad', name: 'Harleen Kaur', amt: '2200000', country: 'UK', src: 'Walk-in' }, 'Not Updated', '07 Dec 2026'),
]
