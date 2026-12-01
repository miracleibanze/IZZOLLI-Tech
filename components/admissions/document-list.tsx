"use client";

import { useEffect, useState } from "react";

type DocumentItem = {
  _id: string;
  label: string;
  instructions?: string;
  externalUrl?: string;
  providedNote?: string;
  status: string;
};

export function DocumentChecklist({ applicationId }: { applicationId: string }) {
  const [items, setItems] = useState<DocumentItem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/admissions/applications/${applicationId}/documents`, { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => {
        setItems((payload.data?.items ?? []).map((item: DocumentItem & { _id: unknown }) => ({ ...item, _id: String(item._id) })));
      })
      .catch(() => setError("Unable to load document requirements."));
  }, [applicationId]);

  async function provide(documentId: string, externalUrl: string, providedNote: string) {
    setError("");
    const response = await fetch(`/api/admissions/applications/${applicationId}/documents?documentId=${documentId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ externalUrl: externalUrl || undefined, providedNote }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error?.message ?? "Unable to save the document status.");
      return;
    }
    setItems((current) => current.map((item) => item._id === documentId ? payload.data.document : item));
  }

  return (
    <div className="space-y-3">
      {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
      {items.map((item) => (
        <DocumentItem key={item._id} item={item} onSave={provide} />
      ))}
    </div>
  );
}

function DocumentItem({
  item,
  onSave,
}: {
  item: DocumentItem;
  onSave: (documentId: string, externalUrl: string, providedNote: string) => Promise<void>;
}) {
  const [externalUrl, setExternalUrl] = useState(item.externalUrl ?? "");
  const [providedNote, setProvidedNote] = useState(item.providedNote ?? "");
  return (
    <div className="rounded-xl border border-[#E2E8F0] p-4">
      <p className="text-sm font-semibold text-[#334155]">{item.label}</p>
      {item.instructions ? <p className="mt-1 text-xs leading-5 text-[#64748B]">{item.instructions}</p> : null}
      <p className="mt-2 text-xs font-semibold text-[#155EEF]">{item.status.replaceAll("_", " ")}</p>
      <label className="mt-3 block text-xs font-semibold text-[#475569]">
        External document link
        <input value={externalUrl} onChange={(event) => setExternalUrl(event.target.value)} type="url" className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3" />
      </label>
      <label className="mt-3 block text-xs font-semibold text-[#475569]">
        Manual note
        <textarea value={providedNote} onChange={(event) => setProvidedNote(event.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-[#CBD5E1] px-3 py-2" />
      </label>
      <button type="button" onClick={() => onSave(item._id, externalUrl, providedNote)} className="mt-3 min-h-10 rounded-lg bg-[#155EEF] px-4 text-xs font-semibold text-white">Mark provided</button>
    </div>
  );
}
