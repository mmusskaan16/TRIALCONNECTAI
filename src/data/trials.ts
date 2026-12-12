export interface ClinicalTrial {
  nctId: string;
  title: string;
  shortTitle: string;
  condition: string;
  category: 'Oncology' | 'Endocrinology' | 'Neurology' | 'Cardiology' | 'Immunology' | 'Respiratory';
  phase: 'Phase 1' | 'Phase 2' | 'Phase 3' | 'Phase 4';
  status: 'Recruiting' | 'Active, not recruiting' | 'Enrolling by invitation';
  studyType: 'Interventional' | 'Observational';
  sponsor: string;
  location: string;
  remoteAvailable: boolean;
  enrollment: number;
  estimatedCompletion: string;
  ageRange: string;
  biomarkers: string[];
  plainSummary: string;
  primaryOutcome: string;
  inclusionCriteria: string[];
  exclusionCriteria: string[];
  baseMatchScore: number;
}

export interface UserClinicalProfile {
  conditionFocus?: string;
  ageGroup?: string;
  biomarkerNotes?: string;
  locationCity?: string;
  travelRadiusMiles?: number;
}

export const CLINICAL_TRIALS: ClinicalTrial[] = [
  {
    nctId: 'NCT06241890',
    title: 'Precision GLP-1/GIP Dual Agonist Evaluation in Adults With Uncontrolled Type 2 Diabetes',
    shortTitle: 'Dual Incretin Therapy for Type 2 Diabetes (HbA1c ≥ 7.5%)',
    condition: 'Type 2 Diabetes Mellitus',
    category: 'Endocrinology',
    phase: 'Phase 3',
    status: 'Recruiting',
    studyType: 'Interventional',
    sponsor: 'Pacific Endocrine Research Consortium',
    location: 'Boston, MA · Chicago, IL · Remote Tele-Visits',
    remoteAvailable: true,
    enrollment: 640,
    estimatedCompletion: 'November 2027',
    ageRange: '18 to 75 Years',
    biomarkers: ['HbA1c 7.5%–10.5%', 'eGFR ≥ 45 mL/min', 'BMI ≥ 25 kg/m²'],
    plainSummary:
      'This Phase 3 study evaluates a once-weekly dual-hormone therapy designed to lower blood sugar (HbA1c) and support cardiometabolic health in adults whose Type 2 diabetes is not fully controlled with metformin alone.',
    primaryOutcome: 'Change in HbA1c from baseline to Week 40 compared with standard therapy.',
    inclusionCriteria: [
      'Diagnosed with Type 2 diabetes for at least 6 months',
      'Screening HbA1c between 7.5% and 10.5%',
      'Stable dose of metformin or SGLT2 inhibitor for 90 days',
      'Adults aged 18 to 75 years',
    ],
    exclusionCriteria: [
      'History of Type 1 diabetes or diabetic ketoacidosis',
      'Severe gastroparesis or acute pancreatitis within 12 months',
      'Estimated GFR below 45 mL/min/1.73m²',
    ],
    baseMatchScore: 94,
  },
  {
    nctId: 'NCT06198432',
    title: 'Targeted Bispecific Antibody Plus Osimertinib in EGFR-Mutant Non-Small Cell Lung Cancer',
    shortTitle: 'EGFR-Mutant NSCLC Targeted Immunotherapy Combination',
    condition: 'Non-Small Cell Lung Cancer (NSCLC)',
    category: 'Oncology',
    phase: 'Phase 2',
    status: 'Recruiting',
    studyType: 'Interventional',
    sponsor: 'Thoracic Oncology Cooperative Network',
    location: 'Houston, TX · New York, NY · Seattle, WA',
    remoteAvailable: false,
    enrollment: 280,
    estimatedCompletion: 'June 2028',
    ageRange: '18 Years and older',
    biomarkers: ['EGFR Exon 19del / L858R', 'ECOG 0–1', 'ctDNA Clearance'],
    plainSummary:
      'Researchers are testing whether pairing an investigational bispecific antibody with standard oral EGFR therapy helps prevent resistance and extends progression-free survival in Stage IIIB/IV lung cancer.',
    primaryOutcome: 'Objective response rate (ORR) and progression-free survival at 18 months.',
    inclusionCriteria: [
      'Confirmed locally advanced or metastatic NSCLC with EGFR Exon 19 deletion or L858R mutation',
      'ECOG performance status of 0 or 1',
      'Adequate organ and bone marrow function',
    ],
    exclusionCriteria: [
      'Prior systemic immunotherapy for metastatic disease',
      'Uncontrolled symptomatic brain metastases',
      'Active interstitial lung disease or pneumonitis',
    ],
    baseMatchScore: 89,
  },
  {
    nctId: 'NCT06310544',
    title: 'Anti-Tau Monoclonal Therapy in Early Symptomatic Alzheimer’s Disease (CLEAR-MIND)',
    shortTitle: 'Early-Stage Alzheimer’s Disease Cognitive Preservation Trial',
    condition: 'Early Alzheimer’s Disease & Mild Cognitive Impairment',
    category: 'Neurology',
    phase: 'Phase 3',
    status: 'Recruiting',
    studyType: 'Interventional',
    sponsor: 'National Neurosciences Collaborative',
    location: 'San Francisco, CA · Rochester, MN · Miami, FL',
    remoteAvailable: true,
    enrollment: 820,
    estimatedCompletion: 'March 2029',
    ageRange: '55 to 85 Years',
    biomarkers: ['Amyloid PET Positive', 'Plasma p-Tau217', 'MMSE 22–28'],
    plainSummary:
      'The CLEAR-MIND study investigates a monthly infusion aimed at clearing phosphorylated tau protein tangles in adults experiencing early memory changes or mild cognitive impairment.',
    primaryOutcome: 'Change on the Integrated Alzheimer’s Disease Rating Scale (iADRS) at 76 weeks.',
    inclusionCriteria: [
      'Age 55 to 85 years with gradual progressive memory change over ≥ 6 months',
      'Confirmed amyloid positivity via PET scan or CSF/blood biomarker',
      'Available study partner who has regular contact with the participant',
    ],
    exclusionCriteria: [
      'Significant stroke or vascular dementia on baseline MRI',
      'Current use of strong anticoagulants with bleeding risk',
      'Uncontrolled psychiatric illness within past 6 months',
    ],
    baseMatchScore: 87,
  },
  {
    nctId: 'NCT06277115',
    title: 'RNA Interference Therapy Targeting Lipoprotein(a) to Reduce Major Cardiovascular Events',
    shortTitle: 'Lp(a) Lowering Study for Elevated Cardiovascular Risk',
    condition: 'Elevated Lipoprotein(a) & Atherosclerotic Heart Disease',
    category: 'Cardiology',
    phase: 'Phase 3',
    status: 'Recruiting',
    studyType: 'Interventional',
    sponsor: 'Vascular Prevention Institute',
    location: 'Cleveland, OH · Atlanta, GA · Remote Labs Supported',
    remoteAvailable: true,
    enrollment: 1450,
    estimatedCompletion: 'December 2028',
    ageRange: '40 to 80 Years',
    biomarkers: ['Lp(a) ≥ 150 nmol/L', 'LDL-C Controlled on Statin'],
    plainSummary:
      'High Lipoprotein(a) is an inherited cholesterol particle that raises heart attack and stroke risk. This trial tests a twice-yearly siRNA injection designed to reduce Lp(a) levels by over 80%.',
    primaryOutcome: 'Time to first major adverse cardiovascular event (MACE).',
    inclusionCriteria: [
      'Fasting Lipoprotein(a) ≥ 150 nmol/L (or ≥ 70 mg/dL)',
      'History of myocardial infarction, coronary revascularization, or peripheral artery disease',
      'Stable lipid-lowering therapy for at least 8 weeks',
    ],
    exclusionCriteria: [
      'Recent acute coronary syndrome within 60 days',
      'NYHA Class IV heart failure',
      'Active liver disease with transaminases > 3x ULN',
    ],
    baseMatchScore: 91,
  },
  {
    nctId: 'NCT06154298',
    title: 'Selective TYK2 Inhibitor for Moderate-to-Severe Ulcerative Colitis and Crohn’s Disease',
    shortTitle: 'Oral Selective TYK2 Therapy in Inflammatory Bowel Disease',
    condition: 'Ulcerative Colitis & Crohn’s Disease',
    category: 'Immunology',
    phase: 'Phase 2',
    status: 'Recruiting',
    studyType: 'Interventional',
    sponsor: 'Autoimmune Therapeutics Alliance',
    location: 'San Diego, CA · Philadelphia, PA · Hybrid Telehealth',
    remoteAvailable: true,
    enrollment: 360,
    estimatedCompletion: 'September 2027',
    ageRange: '18 to 70 Years',
    biomarkers: ['Fecal Calprotectin ≥ 250 µg/g', 'CRP Elevated'],
    plainSummary:
      'An oral, once-daily targeted pill that selectively calms IL-23 and Type I interferon inflammatory pathways without broad immune suppression.',
    primaryOutcome: 'Clinical remission at Week 12 based on Mayo / CDAI endoscopy subscores.',
    inclusionCriteria: [
      'Confirmed moderate-to-severe Ulcerative Colitis or Crohn’s disease for ≥ 3 months',
      'Inadequate response or intolerance to conventional or biologic therapy',
      'Adults aged 18 to 70 years',
    ],
    exclusionCriteria: [
      'Active enteric infection or Clostridioides difficile at screening',
      'History of bowel perforation or imminent need for surgery',
      'Live vaccine administered within 4 weeks of baseline',
    ],
    baseMatchScore: 84,
  },
  {
    nctId: 'NCT06290341',
    title: 'Inhaled Biologic Triple-Modulator Study in Eosinophilic Severe Asthma',
    shortTitle: 'Targeted Biologic Therapy for Severe Eosinophilic Asthma',
    condition: 'Severe Eosinophilic Asthma',
    category: 'Respiratory',
    phase: 'Phase 2',
    status: 'Enrolling by invitation',
    studyType: 'Interventional',
    sponsor: 'Pulmonary Innovation Center',
    location: 'Denver, CO · Baltimore, MD · Remote Spirometry',
    remoteAvailable: true,
    enrollment: 220,
    estimatedCompletion: 'April 2027',
    ageRange: '18 to 75 Years',
    biomarkers: ['Blood Eosinophils ≥ 300 cells/µL', 'FeNO ≥ 25 ppb', 'FEV1 45%–80%'],
    plainSummary:
      'Evaluates a gentle dry-powder inhaled biologic designed to block airway inflammation directly in the lungs, reducing exacerbations and oral steroid dependence.',
    primaryOutcome: 'Annualized rate of clinically significant asthma exacerbations over 52 weeks.',
    inclusionCriteria: [
      'Physician-diagnosed asthma for ≥ 12 months requiring medium-to-high dose ICS-LABA',
      'At least 2 exacerbations in the past year',
      'Blood eosinophil count ≥ 300 cells/µL at screening',
    ],
    exclusionCriteria: [
      'Current smoker or > 10 pack-year smoking history',
      'Primary diagnosis of COPD or cystic fibrosis',
      'Recent respiratory infection requiring antibiotics within 4 weeks',
    ],
    baseMatchScore: 82,
  },
  {
    nctId: 'NCT06341902',
    title: 'Long-Term Digital Continuous Glucose & Retinal Biomarker Registry in Diabetes',
    shortTitle: 'Observational Biomarker & CGM Outcomes Study in Diabetes',
    condition: 'Type 1 & Type 2 Diabetes Complications',
    category: 'Endocrinology',
    phase: 'Phase 4',
    status: 'Recruiting',
    studyType: 'Observational',
    sponsor: 'Metabolic Health Data Cooperative',
    location: 'Fully Remote / Home Kit · Nationwide US',
    remoteAvailable: true,
    enrollment: 2500,
    estimatedCompletion: 'August 2028',
    ageRange: '18 Years and older',
    biomarkers: ['HbA1c Tracked', 'CGM Time-in-Range'],
    plainSummary:
      'An observational registry tracking how continuous glucose monitoring (CGM) time-in-range patterns relate to long-term eye and kidney protection. No experimental drug is given.',
    primaryOutcome: 'Correlation between 90-day CGM time-in-range and microvascular stability over 24 months.',
    inclusionCriteria: [
      'Adults diagnosed with Type 1 or Type 2 diabetes',
      'Willing to share CGM data or use study-provided sensor',
      'Access to smartphone or computer for quarterly check-ins',
    ],
    exclusionCriteria: [
      'Unable to provide informed consent',
      'Expected relocation outside coverage region within 6 months',
    ],
    baseMatchScore: 95,
  },
  {
    nctId: 'NCT06211088',
    title: 'BRCA1/2 & HRD Personalized PARP Combination Study in Triple-Negative Breast Cancer',
    shortTitle: 'Biomarker-Guided PARP Therapy for BRCA-Positive Breast Cancer',
    condition: 'Triple-Negative Breast Cancer (BRCA1/2)',
    category: 'Oncology',
    phase: 'Phase 3',
    status: 'Active, not recruiting',
    studyType: 'Interventional',
    sponsor: 'Precision Women’s Oncology Group',
    location: 'Los Angeles, CA · Ann Arbor, MI · Durham, NC',
    remoteAvailable: false,
    enrollment: 510,
    estimatedCompletion: 'January 2028',
    ageRange: '18 Years and older',
    biomarkers: ['Germline BRCA1/2+', 'HRD Score ≥ 42'],
    plainSummary:
      'Compares an oral DNA-repair inhibitor combination against standard chemotherapy in patients with BRCA-mutated or homologous recombination deficient breast cancer.',
    primaryOutcome: 'Invasive disease-free survival (iDFS) at 36 months.',
    inclusionCriteria: [
      'Histologically confirmed invasive breast cancer with germline BRCA1/2 mutation',
      'Completed primary surgical resection or neoadjuvant assessment',
      'ECOG status 0 or 1',
    ],
    exclusionCriteria: [
      'Prior treatment with a PARP inhibitor',
      'Active secondary malignancy within 3 years',
      'Severe hematologic cytopenia',
    ],
    baseMatchScore: 79,
  },
];

export function computePersonalizedMatchScore(
  trial: ClinicalTrial,
  profile?: UserClinicalProfile | null
): { score: number; reasons: string[] } {
  if (!profile) {
    return {
      score: trial.baseMatchScore,
      reasons: ['Baseline clinical criteria alignment', `${trial.status} status`],
    };
  }

  let score = trial.baseMatchScore - 10;
  const reasons: string[] = [];

  const focus = (profile.conditionFocus || '').trim().toLowerCase();
  const biomarkers = (profile.biomarkerNotes || '').trim().toLowerCase();
  const city = (profile.locationCity || '').trim().toLowerCase();

  if (focus) {
    const haystack = `${trial.condition} ${trial.category} ${trial.plainSummary} ${trial.title}`.toLowerCase();
    const tokens = focus.split(/[\s,]+/).filter((t) => t.length >= 3);
    const matched = tokens.some((t) => haystack.includes(t));
    if (matched) {
      score += 12;
      reasons.push(`Matches your condition focus (${profile.conditionFocus})`);
    } else {
      score -= 8;
    }
  }

  if (biomarkers) {
    const bioHaystack = `${trial.biomarkers.join(' ')} ${trial.inclusionCriteria.join(' ')}`.toLowerCase();
    const bioTokens = biomarkers.split(/[\s,]+/).filter((t) => t.length >= 2);
    if (bioTokens.some((t) => bioHaystack.includes(t))) {
      score += 8;
      reasons.push('Aligns with your biomarker notes');
    }
  }

  if (trial.remoteAvailable) {
    score += 4;
    reasons.push('Remote / tele-visit participation supported');
  } else if (city && trial.location.toLowerCase().includes(city)) {
    score += 6;
    reasons.push(`Site available near ${profile.locationCity}`);
  }

  if (trial.status === 'Recruiting') {
    score += 3;
    reasons.push('Actively recruiting participants');
  }

  const clamped = Math.max(42, Math.min(99, Math.round(score)));
  if (reasons.length === 0) {
    reasons.push('General demographic & study eligibility fit');
  }

  return { score: clamped, reasons };
}
