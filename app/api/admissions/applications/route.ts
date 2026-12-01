import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { admissionApplicationSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { AdmissionApplication, University, UniversityProgram } from "@/models/admissions";

export async function GET() {
  try {
    const principal = await requireCurrentPrincipal();
    if (principal.accountType !== "STUDENT") {
      throw new ApiError(403, "FORBIDDEN", "Student access is required.");
    }
    await connectToDatabase();
    const items = await AdmissionApplication.find({ studentId: principal._id })
      .populate("universityId", "name country")
      .populate("programId", "name studyLevel")
      .sort({ createdAt: -1 })
      .lean();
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
    if (!principal.memberships.includes("ADMISSIONS")) {
      throw new ApiError(403, "ADMISSIONS_MEMBERSHIP_REQUIRED", "Your account is not enrolled for admissions assistance.");
    }
    const parsed = admissionApplicationSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const university = await University.findById(parsed.data.universityId).select("_id");
    const program = await UniversityProgram.findOne({
      _id: parsed.data.programId,
      universityId: parsed.data.universityId,
    }).select("_id");
    if (!university || !program) {
      throw new ApiError(404, "UNIVERSITY_PROGRAM_NOT_FOUND", "The selected university or program was not found.");
    }
    const application = await AdmissionApplication.create({
      studentId: principal._id,
      universityId: new Types.ObjectId(parsed.data.universityId),
      programId: new Types.ObjectId(parsed.data.programId),
      cycleId: parsed.data.cycleId ? new Types.ObjectId(parsed.data.cycleId) : undefined,
      notes: parsed.data.notes,
      statusHistory: [{
        fromStatus: null,
        toStatus: "REQUESTED",
        changedBy: principal._id,
        note: "Admissions assistance requested.",
      }],
    });
    return successResponse({ application }, 201);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      return errorResponse(new ApiError(409, "APPLICATION_EXISTS", "This admissions application already exists."));
    }
    return errorResponse(error);
  }
}
