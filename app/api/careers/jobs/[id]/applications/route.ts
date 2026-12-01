import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { jobApplicationSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Job, JobApplication } from "@/models/operations";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Job ID is invalid.");
    const parsed = jobApplicationSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const job = await Job.findOne({ _id: id, status: "PUBLISHED", deadline: { $gt: new Date() } }).select("_id");
    if (!job) throw new ApiError(404, "JOB_NOT_AVAILABLE", "This job is not available.");
    const application = await JobApplication.create({
      jobId: job._id,
      applicantDetails: {
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
      },
      education: parsed.data.education,
      experience: parsed.data.experience,
      publicDocumentUrl: parsed.data.publicDocumentUrl || undefined,
      coverLetter: parsed.data.coverLetter,
      answers: parsed.data.answers,
      statusHistory: [{ status: "RECEIVED", changedAt: new Date() }],
    });
    return successResponse({ applicationId: application._id.toString() }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
