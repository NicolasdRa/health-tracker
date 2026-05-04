import { z } from "zod";

export const MeasurementInput = z.object({
  biomarker: z
    .string()
    .min(1)
    .describe("Canonical slug OR a lab's raw name (will be matched via aliases)"),
  valueNumeric: z.number().nullish(),
  valueText: z.string().nullish(),
  unit: z.string().nullish(),
  refLow: z.number().nullish(),
  refHigh: z.number().nullish(),
  refText: z.string().nullish(),
  flag: z.enum(["low", "normal", "high", "abnormal"]).nullish(),
  specimen: z.string().nullish(),
  rawLine: z.string().nullish(),
});

export const TestIngestInput = z.object({
  sampledAt: z
    .string()
    .datetime({ offset: true })
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
  issuedAt: z
    .string()
    .datetime({ offset: true })
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/))
    .nullish(),
  labName: z.string().nullish(),
  orderingPhysician: z.string().nullish(),
  sourceFile: z.string().nullish(),
  notes: z.string().nullish(),
  measurements: z.array(MeasurementInput).min(1),
});

export type TestIngestPayload = z.infer<typeof TestIngestInput>;
export type MeasurementPayload = z.infer<typeof MeasurementInput>;
