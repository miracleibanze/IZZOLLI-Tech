"use client";

import { useEffect, useState } from "react";

type NotificationItem = {
  _id: string;
  title: string;
  message: string;
  readAt?: string;
};

export function NotificationMenu() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/notifications?unread=true", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => setItems((payload.data?.items ?? []).map((item: NotificationItem & { _id: unknown }) => ({ ...item, _id: String(item._id) }))))
      .catch(() => setItems([]));
  }, []);

  async function markRead(id: string) {
    const response = await fetch(`/api/notifications/${id}/read`, { method: "POST" });
    if (response.ok) setItems((current) => current.filter((item) => item._id !== id));
  }

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((current) => !current)} className="relative min-h-10 rounded-lg px-3 text-sm font-semibold text-[#475569] hover:bg-[#F1F5F9]" aria-expanded={open}>Notifications{items.length ? <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-[#155EEF] px-1 text-[10px] text-white">{items.length}</span> : null}</button>
      {open ? (
        <div className="absolute right-0 z-20 mt-2 w-80 max-w-[calc(100vw-2.5rem)] rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-lg">
          {items.length === 0 ? <p className="p-2 text-sm text-[#64748B]">No unread notifications.</p> : <div className="space-y-2">{items.map((item) => <button key={item._id} type="button" onClick={() => markRead(item._id)} className="block w-full rounded-lg p-3 text-left hover:bg-[#F8FAFC]"><span className="block text-sm font-semibold text-[#334155]">{item.title}</span><span className="mt-1 block text-xs leading-5 text-[#64748B]">{item.message}</span></button>)}</div>}
        </div>
      ) : null}
    </div>
  );
}
