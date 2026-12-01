import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { dynamicSubmissionSchema } from "@/lib/auth/validation";
import { validateDynamicAnswers, type DynamicField } from "@/lib/admissions/dynamic-validation";
import { connectToDatabase } from "@/lib/mongodb";
import {
  AdmissionApplication,
  DynamicForm,
  DynamicFormSubmission,
} from "@/models/admissions";

export async function GET(request: Request) {
  try {
    const principal = await requireCurrentPrincipal();
    await connectToDatabase();
    const applicationId = new URL(request.url).searchParams.get("applicationId");
    if (!applicationId || !Types.ObjectId.isValid(applicationId)) {
      throw new ApiError(400, "INVALID_ID", "Application ID is required.");
    }
    const application = await AdmissionApplication.findOne({
      _id: applicationId,
      studentId: principal._id,
    }).select("_id");
    if (!application) throw new ApiError(404, "APPLICATION_NOT_FOUND", "Application not found.");
    const items = await DynamicFormSubmission.find({
      contextType: "AdmissionApplication",
      contextId: application._id,
      studentId: principal._id,
    }).sort({ createdAt: -1 }).lean();
    return successResponse({ items });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    if (principal.accountType !== "STUDENT") {
      throw new ApiError(403, "FORBIDDEN", "Student access is required.");
    }
    const parsed = dynamicSubmissionSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const form = await DynamicForm.findOne({
      _id: parsed.data.formId,
      scope: "ADMISSIONS",
      status: "PUBLISHED",
    }).lean();
    if (!form) throw new ApiError(404, "FORM_NOT_AVAILABLE", "Published admissions form not found.");

    const exactSnapshot = (form.fields as unknown as DynamicField[]).map((field) => ({
      id: field.id,
      type: field.type,
      label: field.label,
      description: field.description,
      placeholder: field.placeholder,
      required: field.required,
      options: field.options,
      order: field.order,
      validationRules: field.validationRules,
    })) as DynamicField[];
    const validatedAnswers = validateDynamicAnswers(exactSnapshot, parsed.data.answers);

    const applicationId = new URL(request.url).searchParams.get("applicationId");
    if (!applicationId || !Types.ObjectId.isValid(applicationId)) {
      throw new ApiError(400, "INVALID_ID", "Application ID is required.");
    }
    const application = await AdmissionApplication.findOne({
      _id: applicationId,
      studentId: principal._id,
    }).select("_id");
    if (!application) throw new ApiError(404, "APPLICATION_NOT_FOUND", "Application not found.");

    const previous = await DynamicFormSubmission.findOne({
      formId: form._id,
      contextType: "AdmissionApplication",
      contextId: application._id,
      studentId: principal._id,
    }).sort({ createdAt: -1 }).select("status");
    if (previous?.status === "SUBMITTED" && !parsed.data.submit) {
      throw new ApiError(409, "SUBMISSION_ALREADY_SUBMITTED", "This submitted form must receive a correction request before resubmission.");
    }

    const submission = await DynamicFormSubmission.create({
      formId: form._id,
      formVersion: form.version,
      studentId: principal._id,
      contextType: "AdmissionApplication",
      contextId: application._id,
      exactSchemaSnapshot: exactSnapshot,
      answers: validatedAnswers,
      status: parsed.data.submit ? "SUBMITTED" : "DRAFT",
      submittedAt: parsed.data.submit ? new Date() : undefined,
    });
    return successResponse({ submission }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
