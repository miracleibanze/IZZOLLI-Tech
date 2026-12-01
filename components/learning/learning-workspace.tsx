"use client";

import { useEffect, useState } from "react";

type Lesson = { _id: string; title: string; summary?: string; textContent?: string; externalResourceLinks?: Array<{ label: string; url: string }> };
type Assignment = { _id: string; title: string; instructions: string; dueAt?: string; totalMarks: number };
type Quiz = { _id: string; title: string; attemptsAllowed: number; durationMinutes?: number };

export function LearningWorkspace({ courseId }: { courseId: string }) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetch(`/api/learning/courses/${courseId}/content`, { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => {
        if (!payload.success) throw new Error(payload.error?.message);
        setLessons((payload.data.lessons ?? []).map((item: Lesson & { _id: unknown }) => ({ ...item, _id: String(item._id) })));
        setAssignments((payload.data.assignments ?? []).map((item: Assignment & { _id: unknown }) => ({ ...item, _id: String(item._id) })));
        setQuizzes((payload.data.quizzes ?? []).map((item: Quiz & { _id: unknown }) => ({ ...item, _id: String(item._id) })));
      })
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Unable to load course content."));
  }, [courseId]);

  async function submitAssignment(assignmentId: string) {
    setError("");
    setSuccess("");
    const response = await fetch(`/api/learning/assignments/${assignmentId}/submissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to submit assignment.");
    else setSuccess("Assignment submitted.");
  }

  async function startQuiz(quizId: string) {
    setError("");
    setSuccess("");
    const response = await fetch(`/api/learning/quizzes/${quizId}/attempt`, { method: "POST" });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to start quiz.");
    else setSuccess(`Quiz attempt started. It expires at ${new Date(payload.data.expiresAt).toLocaleString()}.`);
  }

  async function completeLesson(lessonId: string) {
    setError("");
    const response = await fetch("/api/learning/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to record lesson completion.");
  }

  return (
    <div className="space-y-6">
      {error ? <p role="alert" className="rounded-lg bg-[#FFF7ED] p-3 text-sm text-[#9A4D00]">{error}</p> : null}
      {success ? <p role="status" className="rounded-lg bg-[#EFF6FF] p-3 text-sm text-[#123B75]">{success}</p> : null}
      <section>
        <h2 className="text-lg font-bold text-[#123B75]">Lessons</h2>
        <div className="mt-3 space-y-3">
          {lessons.length === 0 ? <p className="text-sm text-[#64748B]">No published lessons are available.</p> : lessons.map((lesson) => (
            <article key={lesson._id} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h3 className="font-semibold text-[#0F172A]">{lesson.title}</h3>
              {lesson.summary ? <p className="mt-2 text-sm text-[#64748B]">{lesson.summary}</p> : null}
              {lesson.textContent ? <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#475569]">{lesson.textContent}</p> : null}
              {lesson.externalResourceLinks?.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="mt-3 mr-3 inline-block text-sm font-semibold text-[#155EEF]">{link.label}</a>)}
              <button type="button" onClick={() => completeLesson(lesson._id)} className="mt-4 min-h-10 rounded-lg border border-[#CBD5E1] px-4 text-sm font-semibold text-[#155EEF]">Mark completed</button>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2 className="text-lg font-bold text-[#123B75]">Assignments</h2>
        <div className="mt-3 space-y-3">
          {assignments.length === 0 ? <p className="text-sm text-[#64748B]">No assignments are available.</p> : assignments.map((assignment) => (
            <article key={assignment._id} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h3 className="font-semibold text-[#0F172A]">{assignment.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#64748B]">{assignment.instructions}</p>
              <textarea placeholder="Your answer" value={typeof answers[assignment._id] === "string" ? String(answers[assignment._id]) : ""} onChange={(event) => setAnswers((current) => ({ ...current, [assignment._id]: event.target.value }))} rows={5} className="mt-3 w-full rounded-lg border border-[#CBD5E1] px-3 py-2" />
              <button type="button" onClick={() => submitAssignment(assignment._id)} className="mt-3 min-h-10 rounded-lg bg-[#155EEF] px-4 text-sm font-semibold text-white">Submit text answer</button>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2 className="text-lg font-bold text-[#123B75]">Quizzes</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {quizzes.length === 0 ? <p className="text-sm text-[#64748B]">No quizzes are available.</p> : quizzes.map((quiz) => (
            <article key={quiz._id} className="rounded-xl border border-[#E2E8F0] bg-white p-5">
              <h3 className="font-semibold text-[#0F172A]">{quiz.title}</h3>
              <p className="mt-2 text-sm text-[#64748B]">{quiz.attemptsAllowed} attempt(s){quiz.durationMinutes ? ` · ${quiz.durationMinutes} minutes` : ""}</p>
              <button type="button" onClick={() => startQuiz(quiz._id)} className="mt-3 min-h-10 rounded-lg bg-[#155EEF] px-4 text-sm font-semibold text-white">Start attempt</button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
