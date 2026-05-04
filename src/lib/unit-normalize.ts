type Rule = { from: string; to: string; factor: number };

const RULES: Record<string, Rule[]> = {
  leukocytes: [
    { from: "/nl", to: "/µl", factor: 1000 },
    { from: "Gpt/l", to: "/µl", factor: 1000 },
    { from: "G/l", to: "/µl", factor: 1000 },
    { from: "1000/µl", to: "/µl", factor: 1000 },
  ],
  erythrocytes: [
    { from: "/pl", to: "Tpt/l", factor: 1 },
    { from: "T/l", to: "Tpt/l", factor: 1 },
    { from: "Mill/µl", to: "Tpt/l", factor: 1 },
  ],
  platelets: [
    { from: "/nl", to: "Gpt/l", factor: 1 },
    { from: "G/l", to: "Gpt/l", factor: 1 },
    { from: "1000/µl", to: "Gpt/l", factor: 1 },
  ],
  hematocrit: [
    { from: "l/l", to: "%", factor: 100 },
    { from: "L/L", to: "%", factor: 100 },
  ],
  psa: [
    { from: "µg/l", to: "ng/ml", factor: 1 },
    { from: "ug/l", to: "ng/ml", factor: 1 },
  ],
};

export type NormalizableFields = {
  valueNumeric?: number | null;
  unit?: string | null;
  refLow?: number | null;
  refHigh?: number | null;
};

export type NormalizedFields = {
  unit: string | null;
  valueNumeric: number | null;
  refLow: number | null;
  refHigh: number | null;
};

export function normalizeMeasurement(slug: string, m: NormalizableFields): NormalizedFields {
  const passthrough: NormalizedFields = {
    unit: m.unit ?? null,
    valueNumeric: m.valueNumeric ?? null,
    refLow: m.refLow ?? null,
    refHigh: m.refHigh ?? null,
  };
  if (!m.unit) return passthrough;
  const rule = RULES[slug]?.find((r) => r.from === m.unit);
  if (!rule) return passthrough;
  const f = rule.factor;
  return {
    unit: rule.to,
    valueNumeric: m.valueNumeric != null ? m.valueNumeric * f : null,
    refLow: m.refLow != null ? m.refLow * f : null,
    refHigh: m.refHigh != null ? m.refHigh * f : null,
  };
}
