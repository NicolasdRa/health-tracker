/**
 * Per-category metadata shared between the dashboard and /categories/:slug.
 * `family` drives the color accent — grouping 20 categories into 8 body-system
 * families keeps the palette restrained while still giving each category a
 * perceivable identity. Family hues are chosen to avoid the status colors
 * (--status-high at hue 30, --status-low at 230) so the dots never read
 * as flag indicators.
 */

export type CategoryFamily =
  | "blood"
  | "heart"
  | "metabolic"
  | "organ"
  | "hormone"
  | "immune"
  | "biochem"
  | "nutrient"
  | "default";

export type CategoryMeta = {
  title: string;
  blurb: string;
  family: CategoryFamily;
};

export const CATEGORY_META: Record<string, CategoryMeta> = {
  cbc: {
    title: "Complete Blood Count",
    blurb:
      "Cell populations in whole blood — red cells, white cells, platelets, and their indices.",
    family: "blood",
  },
  differential: {
    title: "White Cell Differential",
    blurb: "Breakdown of white blood cell sub-populations.",
    family: "blood",
  },
  cardiac: {
    title: "Cardiac Markers",
    blurb: "Heart-injury enzymes and high-sensitivity troponin.",
    family: "heart",
  },
  lipids: {
    title: "Lipids",
    blurb: "Cholesterol fractions and triglycerides — cardiovascular risk signal.",
    family: "heart",
  },
  diabetes: {
    title: "Diabetes / Glucose",
    blurb: "Glucose metabolism and long-term glycaemic control.",
    family: "metabolic",
  },
  iron: {
    title: "Iron Metabolism",
    blurb: "Iron stores, transport, and functional availability.",
    family: "metabolic",
  },
  muscle: {
    title: "Muscle Markers",
    blurb: "Enzymes released from skeletal and cardiac muscle on injury.",
    family: "metabolic",
  },
  kidney: {
    title: "Kidney Function",
    blurb: "Filtration rate and waste-product clearance markers.",
    family: "organ",
  },
  liver: {
    title: "Liver Function",
    blurb: "Enzymes and proteins that reflect hepatocyte health and biliary flow.",
    family: "organ",
  },
  pancreas: {
    title: "Pancreas",
    blurb: "Exocrine pancreatic enzymes.",
    family: "organ",
  },
  prostate: {
    title: "Prostate",
    blurb: "Prostate-specific antigen and related markers.",
    family: "organ",
  },
  hormones: {
    title: "Hormones",
    blurb: "Endocrine signalling molecules — thyroid, adrenal, reproductive axes.",
    family: "hormone",
  },
  immunology: {
    title: "Immunology",
    blurb: "Antibodies, autoantibodies, and immune-system markers.",
    family: "immune",
  },
  inflammation: {
    title: "Inflammation",
    blurb: "Acute-phase reactants and inflammatory markers.",
    family: "immune",
  },
  electrolytes: {
    title: "Electrolytes",
    blurb: "Dissolved salts regulating fluid balance, nerve, and muscle function.",
    family: "biochem",
  },
  proteins: {
    title: "Proteins",
    blurb: "Total protein, albumin, and related transport molecules.",
    family: "biochem",
  },
  electrophoresis: {
    title: "Protein Electrophoresis",
    blurb: "Serum protein fractions separated by electrical mobility.",
    family: "biochem",
  },
  urine: {
    title: "Urinalysis",
    blurb: "Biomarkers measured in urine — glucose, protein, pH, and qualitative tests.",
    family: "biochem",
  },
  vitamins: {
    title: "Vitamins",
    blurb: "Fat- and water-soluble vitamin levels.",
    family: "nutrient",
  },
  uncategorized: {
    title: "Uncategorized",
    blurb: "Biomarkers not yet assigned to a canonical category.",
    family: "default",
  },
};

export const familyFor = (slug: string): CategoryFamily => CATEGORY_META[slug]?.family ?? "default";

/**
 * Returns the CSS custom property reference for a given family. The tokens
 * themselves are defined per-theme in app.css, so this just resolves the name.
 */
export const familyVar = (family: CategoryFamily) => `var(--fam-${family})`;
