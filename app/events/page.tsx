import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";
import { connection } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/operations";
import { Suspense } from "react";
import { EventSupportForm } from "@/components/events/event-support-form";
import { VolunteerForm } from "@/components/events/volunteer-form";

export default function EventsPage() {
  return (
    <PublicShell title="Events workforce support" description="Coordinate people and operational support for events.">
      <Card className="max-w-2xl p-6"><h2 className="font-bold text-[#123B75]">Available support areas</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[#64748B]"><li>Volunteers and ushers</li><li>Registration workers</li><li>Event assistants</li><li>Preparation support</li><li>Workforce scheduling and coordination</li></ul></Card>
      <EventSupportForm />
      <Suspense fallback={<Card className="mt-5 p-6" aria-busy="true">Loading published events...</Card>}>
        <PublishedEvents />
      </Suspense>
    </PublicShell>
  );
}

async function PublishedEvents() {
  await connection();
  let events: Array<{ _id: unknown; name: string; date: Date; location: string; description?: string }> = [];
  try {
    await connectToDatabase();
    events = await Event.find({ status: "PUBLISHED" }).sort({ date: 1 }).lean() as typeof events;
  } catch (error) {
    if (process.env.MONGODB_URI) throw error;
  }
  if (!events.length) return <Card className="mt-5 p-6"><h2 className="font-bold text-[#123B75]">Published events</h2><p className="mt-2 text-sm text-[#64748B]">No events are currently published.</p></Card>;
  return <div className="mt-5 grid gap-4 md:grid-cols-2">{events.map((event) => <Card key={String(event._id)} className="p-5"><h2 className="font-bold text-[#123B75]">{event.name}</h2><p className="mt-2 text-sm text-[#64748B]">{event.location} · {event.date.toLocaleDateString()}</p>{event.description ? <p className="mt-2 text-sm leading-6 text-[#64748B]">{event.description}</p> : null}<VolunteerForm eventId={String(event._id)} /></Card>)}</div>;
}
