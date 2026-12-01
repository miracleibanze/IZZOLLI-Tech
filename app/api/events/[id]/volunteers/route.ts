import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { volunteerApplicationSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Event, VolunteerApplication } from "@/models/operations";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Event ID is invalid.");
    const parsed = volunteerApplicationSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const event = await Event.findOne({ _id: id, status: "PUBLISHED" }).select("_id registrationDeadline");
    if (!event) throw new ApiError(404, "EVENT_NOT_AVAILABLE", "Event not found.");
    if (event.registrationDeadline && event.registrationDeadline.getTime() < Date.now()) throw new ApiError(409, "REGISTRATION_CLOSED", "Volunteer registration is closed.");
    const application = await VolunteerApplication.create({
      eventId: event._id,
      applicantDetails: {
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
      },
      skills: parsed.data.skills,
      availability: parsed.data.availability,
    });
    return successResponse({ applicationId: application._id.toString() }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
