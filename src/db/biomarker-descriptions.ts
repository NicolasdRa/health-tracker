export const BIOMARKER_DESCRIPTIONS: Record<string, string> = {
  // CBC
  leukocytes:
    "White blood cells. Elevated in infection, inflammation, or leukemia; low in immune suppression or marrow failure.",
  erythrocytes:
    "Red blood cell count. Low in anemia or bleeding; high with dehydration, smoking, or polycythemia.",
  hemoglobin:
    "Oxygen-carrying protein in red cells. Low values mean anemia; high with dehydration or chronic hypoxia.",
  hematocrit:
    "Volume fraction of blood that is red cells. Low in anemia, high with dehydration or polycythemia.",
  mcv: "Average red cell volume. Low = microcytic (iron deficiency, thalassemia), high = macrocytic (B12/folate deficiency, alcohol).",
  mch: "Average hemoglobin per red cell. Mirrors MCV; low in iron deficiency, high in macrocytic anemias.",
  mchc: "Hemoglobin concentration inside a red cell. Low in iron deficiency; high points to spherocytosis or lab artifact.",
  rdw: "Variation in red cell size. Elevated RDW flags mixed or evolving anemias before MCV changes.",
  platelets:
    "Clotting cells. Low raises bleeding risk, high suggests inflammation, iron deficiency, or myeloproliferative disease.",
  reticulocytes:
    "Young red cells released from marrow. High = marrow responding to blood loss/anemia; low = marrow not keeping up.",
  "ret-he":
    "Hemoglobin in reticulocytes. Early indicator of functional iron deficiency before hemoglobin drops.",

  // Differential blood count
  "neutrophils-pct":
    "Neutrophils as fraction of leukocytes. Rise in bacterial infection and inflammation; low in some viral infections or marrow suppression.",
  "neutrophils-abs":
    "Absolute neutrophil count. <1500/µl raises infection risk; <500/µl is severe neutropenia.",
  "lymphocytes-pct":
    "Lymphocyte fraction. High in viral infections; low in stress, steroids, or HIV.",
  "lymphocytes-abs":
    "Absolute lymphocyte count. Persistent lymphocytosis or lymphopenia warrants further workup.",
  "monocytes-pct":
    "Monocyte fraction. Elevated in chronic infections, autoimmune disease, or recovery from neutropenia.",
  "monocytes-abs":
    "Absolute monocyte count. Sustained elevation can indicate chronic inflammation or hematologic disease.",
  "eosinophils-pct":
    "Eosinophil fraction. Elevated with allergies, parasites, drug reactions, or eosinophilic disorders.",
  "eosinophils-abs":
    "Absolute eosinophil count. >500/µl is eosinophilia; investigate allergens, parasites, or drugs first.",
  "basophils-pct":
    "Basophil fraction. Usually very low; elevations suggest chronic myeloid disease or hypersensitivity.",
  "basophils-abs":
    "Absolute basophil count. Persistent elevation is uncommon but meaningful — warrants hematologic review.",
  "band-cells":
    'Immature band neutrophils ("left shift"). Elevated fraction suggests marrow responding to acute infection or stress.',

  // Diabetes
  "hba1c-percent":
    "Average blood glucose over ~3 months. Target typically <5.7%; diabetes diagnosed ≥6.5%.",
  "hba1c-ifcc":
    "Same as HbA1c but in IFCC units (mmol/mol). International standardized scale; <39 normal, ≥48 diabetic.",
  "mean-glucose":
    "Estimated average glucose derived from HbA1c. Useful cross-check with fasting and post-meal readings.",
  "plasma-glucose-fasting":
    "Glucose after overnight fast. 70–100 mg/dl normal; 100–125 prediabetes; ≥126 mg/dl diabetes on repeat.",

  // Electrolytes
  sodium:
    "Main extracellular electrolyte. Abnormalities usually reflect water balance, not sodium intake, and affect nerve function.",
  potassium:
    "Critical for heart and muscle function. Very high or very low levels can cause dangerous arrhythmias.",
  chloride: "Tracks sodium; helps interpret acid-base balance and hydration status.",
  calcium:
    "Total serum calcium. Altered by parathyroid disease, vitamin D, cancer, and kidney disease.",
  "calcium-albumin-corrected":
    "Calcium adjusted for albumin — more accurate when albumin is abnormal, since half of calcium is protein-bound.",
  phosphate:
    "Mineral linked to bone and energy (ATP). Elevated in kidney disease; low with refeeding, alcoholism, hyperparathyroidism.",
  "calcium-phosphate-product":
    "Calcium × phosphate. High values raise risk of soft-tissue calcification, especially in chronic kidney disease.",

  // Kidney
  "creatinine-serum":
    "Muscle breakdown product cleared by kidneys. Rises as kidney function falls; muscle mass and diet affect baseline.",
  "creatinine-urine":
    "Concentration of creatinine in urine. Used to normalize spot-urine analytes (protein, albumin, drugs).",
  "egfr-ckd-epi":
    "Estimated glomerular filtration rate by CKD-EPI formula. >90 normal; <60 for ≥3 months defines chronic kidney disease.",
  "egfr-mdrd":
    "Older eGFR formula based on creatinine. Less accurate at high GFR than CKD-EPI but still reported by many labs.",
  "egfr-cystatin-c":
    "eGFR from cystatin C — independent of muscle mass. Useful when creatinine-based eGFR is unreliable.",
  urea: "Protein breakdown product. Elevated in dehydration, high-protein diet, GI bleeding, or kidney dysfunction.",
  "uric-acid":
    "End-product of purine metabolism. High levels trigger gout and correlate with metabolic syndrome.",
  "cystatin-c":
    "Kidney filtration marker made by all cells — not affected by muscle mass, so complements creatinine.",

  // Liver / Pancreas / Muscle
  ast: "Enzyme released from damaged liver, heart, or muscle. Less liver-specific than ALT; AST>ALT can suggest alcohol or cirrhosis.",
  alt: "Liver-specific enzyme. Elevated with hepatocyte injury from viral hepatitis, fatty liver, drugs, or alcohol.",
  ggt: "Sensitive liver/bile-duct enzyme. Raised by alcohol, biliary obstruction, fatty liver, and many medications.",
  alp: "Enzyme from liver, bile ducts, and bone. Elevated in cholestasis, bone growth/turnover, or bone metastases.",
  ldh: "Nonspecific cell-turnover marker. Elevated in hemolysis, tissue damage, tumors, or intense exercise.",
  "bilirubin-total":
    "Heme breakdown product processed by liver. Elevated in liver disease, bile-duct obstruction, or hemolysis; Gilbert's syndrome causes benign mild rises.",
  ck: "Muscle enzyme. Rises after exertion or injury; very high levels can signal rhabdomyolysis or cardiac events.",
  "troponin-t":
    "Cardiac muscle protein. High-sensitivity assay detects myocardial injury at very low levels; values above ~14 ng/l warrant cardiac workup.",
  lipase: "Pancreatic enzyme. Markedly elevated in acute pancreatitis; more specific than amylase.",

  // Lipids
  "cholesterol-total":
    "Sum of all cholesterol particles. Useful as a screen; LDL and HDL breakdown matters more for risk.",
  hdl: '"Good" cholesterol — carries cholesterol back to liver. Higher is protective; <40 mg/dl raises cardiovascular risk.',
  ldl: '"Bad" cholesterol — drives plaque formation. Target depends on cardiovascular risk; <100 mg/dl optimal.',
  "ldl-hdl-ratio":
    "Atherogenic ratio. Lower is better; elevated ratio signals cardiovascular risk beyond absolute LDL.",
  "non-hdl":
    "All non-HDL cholesterol (LDL + VLDL + remnants). Often a better risk marker than LDL alone, especially in metabolic syndrome.",
  triglycerides:
    "Circulating fats. Elevated in insulin resistance, alcohol use, and poor metabolic control; very high can cause pancreatitis.",

  // Proteins
  "albumin-serum":
    "Main plasma protein, made by liver. Low in malnutrition, liver disease, nephrotic syndrome, or inflammation.",
  "total-protein":
    "Albumin + globulins. Abnormal values point to liver, kidney, or immune system issues.",

  // Iron
  iron: "Circulating serum iron. Fluctuates daily; interpret alongside ferritin and transferrin saturation, not in isolation.",
  ferritin:
    "Body's iron storage protein. Low = iron deficiency; high in inflammation, liver disease, or iron overload.",
  transferrin:
    "Iron transport protein. Elevated in iron deficiency (body makes more to scavenge iron), low in inflammation.",
  "transferrin-saturation":
    "Percent of transferrin carrying iron. <20% suggests deficiency, >45% suggests overload.",

  // Urinalysis
  "urine-ph":
    "Acidity of urine. Persistent extremes suggest kidney stones, renal tubular acidosis, or urinary tract infection.",
  "urine-ketones":
    "Fat breakdown products in urine. Positive in fasting, low-carb diets, or diabetic ketoacidosis.",
  "urine-glucose":
    "Glucose spilled into urine. Usually negative; positive when blood glucose exceeds ~180 mg/dl.",
  "urine-protein":
    "Dipstick protein screen. Persistent positive indicates kidney disease, hypertension, or diabetic nephropathy.",
  "urine-urobilinogen":
    "Bilirubin breakdown. Elevated in hemolysis or liver disease; absent in complete bile duct obstruction.",
  "urine-bilirubin":
    "Direct bilirubin in urine. Positive only in liver disease or bile duct obstruction — never normal.",
  "urine-nitrite":
    "Positive when gut-derived bacteria reduce nitrate in urine — a fast screen for urinary tract infection.",
  "urine-leukocytes":
    "White cells in urine. Suggest urinary tract infection, inflammation, or stones.",
  "urine-bacteria":
    "Direct detection of bacteria in urine. Supports UTI diagnosis alongside symptoms and culture.",
  "urine-erythrocytes":
    "Red cells in urine. Can indicate infection, stones, trauma, or glomerular disease.",
  "urine-creatinine":
    "Used to normalize other urine analytes; also reflects muscle mass and urine concentration.",
  "urine-total-protein":
    "Quantitative urine protein. Elevated values confirm and measure the severity of dipstick positives.",
  "urine-protein-creatinine-ratio":
    "Protein normalized to creatinine in a spot urine. Estimates 24-hour protein without a timed collection.",
  "urine-albumin":
    "Urine albumin concentration. Early marker of diabetic and hypertensive kidney damage.",
  "urine-albumin-creatinine-ratio":
    "ACR — best screen for early kidney damage. ≥30 mg/g defines albuminuria.",
  "urine-alpha1-microglobulin":
    "Small protein filtered and reabsorbed by kidney tubules. Elevated values flag tubular dysfunction.",
  "urine-alpha1-mg-crea-ratio":
    "Alpha-1 microglobulin normalized to creatinine — more robust spot measure of tubular damage.",
  "urine-specific-gravity":
    "Urine concentration vs water. Low in overhydration or diabetes insipidus; high in dehydration or heavy solute load.",
  "urine-dipstick-status":
    'Overall dipstick result ("normal" / "abnormal"). Summary of the multi-analyte reagent-strip screen.',
  "urine-ng-pcr":
    "Molecular detection of Neisseria gonorrhoeae from urine. Most sensitive STI screen — a negative PCR effectively rules out active gonorrhea.",
  "urine-ct-pcr":
    "Molecular detection of Chlamydia trachomatis from urine. Preferred STI screen; sensitive in asymptomatic infections.",

  // Inflammation
  crp: "Acute-phase protein from liver. Rises rapidly in infection, inflammation, or tissue injury; trends matter.",

  // Hormones / Vitamins
  tsh: "Thyroid-stimulating hormone. High = underactive thyroid; low = overactive thyroid. Most sensitive first-line test.",
  pth: "Parathyroid hormone. Regulates calcium; abnormalities point to primary, secondary, or tertiary hyperparathyroidism.",
  "vitamin-d":
    "25-hydroxyvitamin D — best reflection of stores. <20 µg/l is deficient; supports bone, immune, and muscle health.",

  // Immunology
  "rheumatoid-factor":
    "Autoantibody against IgG. Present in rheumatoid arthritis, Sjögren's, and some infections; not disease-specific.",
  aso: "Antibody to streptococcal toxin. Recent rise supports post-streptococcal conditions (rheumatic fever, glomerulonephritis).",
  iga: "Main mucosal antibody. Low in selective IgA deficiency; high in liver disease, infections, IgA nephropathy.",
  igg: "Main long-term antibody class. Low = immunodeficiency; high in chronic infections, autoimmune, myeloma.",
  igm: "Early-response antibody. High in acute infections or Waldenström macroglobulinemia; low in immunodeficiency.",
  "c3-complement":
    "Complement protein. Consumed in active autoimmune disease — low C3 suggests SLE or glomerulonephritis.",
  "c4-complement":
    "Complement protein. Low levels often accompany C3 drop and point to immune-complex disease.",
  "gbm-antibody":
    "Anti-glomerular basement membrane antibody. Positive in Goodpasture syndrome — rapidly progressive kidney/lung disease.",
  "c-anca":
    "Cytoplasmic anti-neutrophil antibodies. Strongly associated with granulomatosis with polyangiitis (GPA).",
  "p-anca":
    "Perinuclear ANCA. Associated with microscopic polyangiitis, eosinophilic GPA, and ulcerative colitis.",
  "anti-dsdna":
    "Antibody to double-stranded DNA. Highly specific for systemic lupus erythematosus (SLE) and its flares.",
  ana: "Antinuclear antibodies — broad autoimmunity screen. Positive pattern guides workup for lupus, Sjögren's, scleroderma.",
  "ss-a-ro-ab":
    "Anti-SS-A (Ro) antibody. Marker for Sjögren's syndrome and lupus; also associated with neonatal lupus and congenital heart block.",
  "pla2r-ab":
    "Autoantibody against the PLA2 receptor. Specific marker of primary membranous nephropathy.",

  // Serum electrophoresis
  "elpho-albumin-pct":
    "Albumin as a percentage of total serum protein. Low fraction suggests nephrotic or liver disease.",
  "elpho-albumin-abs":
    "Albumin expressed as g/dl from electrophoresis. Cross-check with direct albumin measurement.",
  "elpho-a1-pct":
    "Alpha-1 globulin fraction. Elevated in acute inflammation; low in alpha-1 antitrypsin deficiency.",
  "elpho-a1-abs": "Absolute alpha-1 globulin in g/dl from electrophoresis.",
  "elpho-a2-pct":
    "Alpha-2 globulin fraction (includes haptoglobin, ceruloplasmin). Rises in inflammation, nephrotic syndrome.",
  "elpho-a2-abs": "Absolute alpha-2 globulin in g/dl.",
  "elpho-beta-pct":
    "Beta globulin fraction (transferrin, complement). Alterations often reflect iron status or inflammation.",
  "elpho-beta-abs": "Absolute beta globulin in g/dl.",
  "elpho-gamma-pct":
    "Gamma globulin fraction — mostly antibodies. Monoclonal spikes suggest myeloma; broad rise = chronic infection.",
  "elpho-gamma-abs": "Absolute gamma globulin in g/dl.",

  // Infection
  hbsag:
    "Hepatitis B surface antigen. Positive indicates active hepatitis B infection (acute or chronic).",
  "hcv-antibody":
    "Antibody to hepatitis C. Positive means current or past exposure; PCR for viral RNA confirms active infection.",
  "hiv-antibody":
    "Combined HIV antigen/antibody screen (4th-gen). Negative rules out infection beyond the window period (~6 weeks post-exposure).",
  "sars-cov-2-pcr":
    "PCR detection of SARS-CoV-2 RNA from a nasopharyngeal swab. Positive confirms active infection; sensitivity highest in first 7 days of symptoms.",

  // Prostate
  psa: "Prostate-specific antigen. Elevated by BPH, prostatitis, and prostate cancer alike — trend over time matters more than a single value.",
};
