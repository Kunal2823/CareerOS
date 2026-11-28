"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { profileFieldsFilled } from "@/engine";
import { ROLES } from "@/data/taxonomy";
import { engineInput } from "@/lib/career/reducer";
import { useCareer } from "../CareerProvider";
import { ErrorBanner, Notice, PageHead } from "../parts";

export function Profile() {
  const { state, model, now, dispatch, pending } = useCareer();
  const p = state.profile;
  const [saved, setSaved] = useState(false);
  const fields = profileFieldsFilled(engineInput(state, now).profile, model.active, model.levels);

  return (
    <div>
      <PageHead title="Profile" lead="These fields feed Profile Strength and choose the role every gap is measured against." />
      <ErrorBanner />
      <div className="grid gap-10 lg:grid-cols-12">
        <form
          key={JSON.stringify(p)}
          className="space-y-4 lg:col-span-7"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const str = (k: string) => (String(f.get(k) ?? "").trim() || null);
            const hours = Number(f.get("weeklyHours"));
            const ok = await dispatch({
              kind: "setProfile",
              data: {
                displayName: String(f.get("displayName") ?? "").trim(),
                headline: str("headline"),
                education: str("education"),
                targetRoleId: str("targetRoleId"),
                weeklyHours: Number.isFinite(hours) && hours > 0 ? Math.round(hours) : null,
              },
            });
            setSaved(ok);
          }}
          onChange={() => setSaved(false)}
        >
          <label className="block">
            <span className="label">Name to show</span>
            <input name="displayName" className="field mt-1" maxLength={80} defaultValue={p.displayName} />
          </label>
          <label className="block">
            <span className="label">Headline</span>
            <input name="headline" className="field mt-1" maxLength={140} defaultValue={p.headline ?? ""} placeholder="For example: Final year CS student building backend systems" />
          </label>
          <label className="block">
            <span className="label">Education</span>
            <input name="education" className="field mt-1" maxLength={140} defaultValue={p.education ?? ""} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="label">Target role</span>
              <select name="targetRoleId" className="field mt-1" defaultValue={p.targetRoleId ?? ""}>
                <option value="">Not set</option>
                {ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label">Hours per week</span>
              <input name="weeklyHours" type="number" min={1} max={60} className="field mt-1" defaultValue={p.weeklyHours ?? ""} />
            </label>
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" className="btn btn-primary" disabled={pending}>
              Save profile
            </button>
            {saved && (
              <span role="status" className="text-sm text-pos">
                Saved
              </span>
            )}
          </div>
          <Notice>Name, school and location are never score inputs. Only whether a field is filled counts, for Profile Strength.</Notice>
        </form>

        <aside className="lg:col-span-5">
          <p className="label">Profile Strength fields</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {fields.map((f) => (
              <li key={f.field} className="flex items-center gap-2">
                {f.filled ? <Check aria-hidden size={15} className="text-pos" /> : <X aria-hidden size={15} className="text-muted" />}
                <span className={f.filled ? "" : "text-muted"}>
                  {f.field}
                  <span className="sr-only">{f.filled ? ", filled" : ", missing"}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="num mt-3 text-sm text-muted">
            {fields.filter((f) => f.filled).length} of 8 filled = {(100 * fields.filter((f) => f.filled).length) / 8}
          </p>
        </aside>
      </div>
    </div>
  );
}
