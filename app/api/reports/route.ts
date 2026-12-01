import { ApiError, errorResponse, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { AdmissionApplication } from "@/models/admissions";
import { Enrollment, Payment, AssignmentSubmission } from "@/models/learning";
import { Business, BusinessRequest, Meeting } from "@/models/operations";
import { Job, JobApplication } from "@/models/operations";

export async function GET() {
  try {
    await requirePermission("reports.read");
    await connectToDatabase();
    const [
      admissionsByStatus,
      activeEnrollments,
      pendingPayments,
      pendingGrading,
      businesses,
      businessRequests,
      meetings,
      publishedJobs,
      careerApplications,
    ] = await Promise.all([
      AdmissionApplication.aggregate([{ $group: { _id: "$assistanceStatus", count: { $sum: 1 } } }]),
      Enrollment.countDocuments({ status: "ACTIVE" }),
      Payment.countDocuments({ status: "PENDING" }),
      AssignmentSubmission.countDocuments({ gradeStatus: "PENDING" }),
      Business.countDocuments(),
      BusinessRequest.countDocuments({ status: { $in: ["REQUESTED", "UNDER_REVIEW"] } }),
      Meeting.countDocuments({ status: { $in: ["REQUESTED", "CONFIRMED", "RESCHEDULED"] } }),
      Job.countDocuments({ status: "PUBLISHED" }),
      JobApplication.countDocuments(),
    ]);
    return successResponse({
      admissionsByStatus,
      activeEnrollments,
      pendingPayments,
      pendingGrading,
      businesses,
      openBusinessRequests: businessRequests,
      meetings,
      publishedJobs,
      careerApplications,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
