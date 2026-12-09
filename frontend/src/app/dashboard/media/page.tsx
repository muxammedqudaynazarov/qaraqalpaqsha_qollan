"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProviders";
import { MediaUpload } from "@/components/admin/editor/MediaPicker";
import { btn, Notice, Pager } from "@/components/admin/ui";
import { AdminApiError } from "@/lib/admin/client";
import { useMediaPage } from "@/lib/admin/queries";
import { t } from "@/lib/i18n/kaa";

export default function MediaPage() {
  const { client } = useAdmin();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const media = useMediaPage(page);

  async function remove(id: number) {
    setError(null);
    try {
      await client.del(`/media/${id}`);
      await queryClient.invalidateQueries({ queryKey: ["media"] });
    } catch (e) {
      setError(e instanceof AdminApiError ? e.message : t.auth.generic);
    }
  }

  return (
    <section>
      <h1 className="mb-5 text-2xl font-extrabold">{t.admin.media.title}</h1>
      <MediaUpload />
      {error && <div className="mt-4"><Notice kind="error">{error}</Notice></div>}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {media.data?.data.map((m) => (
          <figure key={m.id} className="overflow-hidden rounded-xl border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin oldindan ko'rish */}
            <img src={m.url} alt="" loading="lazy" className="aspect-video w-full bg-surface object-cover" />
            <figcaption className="flex items-center justify-between gap-2 px-2 py-1.5 text-xs">
              <span className="truncate text-muted" title={m.original_name}>{m.original_name}</span>
              <button type="button" className={btn.small} onClick={() => window.confirm(t.admin.confirmDelete) && remove(m.id)}>{t.admin.delete}</button>
            </figcaption>
          </figure>
        ))}
      </div>
      {media.data?.data.length === 0 && <p className="mt-4 text-muted">{t.admin.empty}</p>}
      <Pager meta={media.data?.meta} onPage={setPage} />
    </section>
  );
}
