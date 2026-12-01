import { z } from "zod";
import { ApiError } from "@/lib/api";

export type DynamicField = {
  id: string;
  type: string;
  label: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
  order: number;
  validationRules?: {
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
  };
};

export function validateDynamicAnswers(
  fields: readonly DynamicField[],
  answers: unknown,
): Record<string, unknown> {
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    throw new ApiError(422, "VALIDATION_ERROR", "Answers must be submitted as an object.");
  }

  const submitted = answers as Record<string, unknown>;
  const result: Record<string, unknown> = {};

  for (const field of [...fields].sort((left, right) => left.order - right.order)) {
    const raw = submitted[field.id];
    const missing =
      raw === undefined ||
      raw === null ||
      (typeof raw === "string" && raw.trim().length === 0) ||
      (Array.isArray(raw) && raw.length === 0);

    if (missing) {
      if (field.required) {
        throw new ApiError(
          422,
          "REQUIRED_FIELD",
          `${field.label} is required.`,
        );
      }
      continue;
    }

    const rules = field.validationRules ?? {};
    switch (field.type) {
      case "SHORT_TEXT":
      case "LONG_TEXT":
        if (typeof raw !== "string") {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} must be text.`);
        }
        let text = raw.trim();
        if (rules.minLength && text.length < rules.minLength) {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} is too short.`);
        }
        if (rules.maxLength && text.length > rules.maxLength) {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} is too long.`);
        }
        result[field.id] = text;
        break;
      case "EMAIL":
        if (typeof raw !== "string" || !z.string().email().safeParse(raw.trim()).success) {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} must be a valid email.`);
        }
        result[field.id] = raw.trim();
        break;
      case "PHONE":
        if (typeof raw !== "string" || raw.trim().length > 32) {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} must be a valid phone value.`);
        }
        result[field.id] = raw.trim();
        break;
      case "NUMBER":
        if (typeof raw !== "number" || !Number.isFinite(raw)) {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} must be a number.`);
        }
        if (rules.min !== undefined && raw < rules.min) {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} is below the minimum.`);
        }
        if (rules.max !== undefined && raw > rules.max) {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} is above the maximum.`);
        }
        result[field.id] = raw;
        break;
      case "DATE":
        if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} must be a valid date.`);
        }
        result[field.id] = raw;
        break;
      case "URL":
        if (
          typeof raw !== "string" ||
          !/^https?:\/\//i.test(raw.trim())
        ) {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} must be an HTTP or HTTPS link.`);
        }
        try {
          const url = new URL(raw.trim());
          if (url.protocol !== "http:" && url.protocol !== "https:") {
            throw new Error();
          }
        } catch {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} must be a valid URL.`);
        }
        result[field.id] = raw.trim();
        break;
      case "SELECT":
      case "RADIO":
        if (typeof raw !== "string" || !(field.options ?? []).includes(raw)) {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} contains an invalid option.`);
        }
        result[field.id] = raw;
        break;
      case "CHECKBOX":
      case "YES_NO":
        if (typeof raw !== "boolean") {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} must be yes or no.`);
        }
        result[field.id] = raw;
        break;
      case "MULTI_SELECT":
        if (
          !Array.isArray(raw) ||
          raw.some((value) => typeof value !== "string" || !(field.options ?? []).includes(value))
        ) {
          throw new ApiError(422, "VALIDATION_ERROR", `${field.label} contains an invalid option.`);
        }
        result[field.id] = raw;
        break;
      case "DESCRIPTION":
        continue;
      default:
        throw new ApiError(422, "VALIDATION_ERROR", `${field.label} has an unsupported field type.`);
    }
  }

  return result;
}
