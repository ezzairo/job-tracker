import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { X } from "lucide-react";
import { api, ApiError } from "./api";
import { emptyApplication, statuses } from "./types";
import type { Application, ApplicationInput } from "./types";

interface Props {
  application: Application | null;
  initialFocus?: "company" | "follow_up_on";
  onClose: () => void;
  onSaved: (application: Application) => void;
}
export default function ApplicationForm({
  application,
  initialFocus = "company",
  onClose,
  onSaved,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [input, setInput] = useState<ApplicationInput>(
    application ?? { ...emptyApplication },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string[]>>({});
  useEffect(() => {
    dialog.current?.showModal();
    dialog.current
      ?.querySelector<HTMLInputElement>(`#${initialFocus}`)
      ?.focus();
  }, [initialFocus]);
  function update(key: keyof ApplicationInput, value: string) {
    setInput((previous) => ({ ...previous, [key]: value }));
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setFields({});
    try {
      const cleaned = Object.fromEntries(
        Object.entries(input)
          .filter(([key]) => key !== "id")
          .map(([key, value]) => [
            key,
            typeof value === "string" ? value.trim() || null : value,
          ]),
      ) as ApplicationInput;
      onSaved(await api.save(cleaned, application?.id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save this application.",
      );
      if (err instanceof ApiError) setFields(err.fields);
    } finally {
      setBusy(false);
    }
  }
  function field(
    name: keyof ApplicationInput,
    title: string,
    type = "text",
    required = false,
    maxLength = 255,
  ) {
    return (
      <div className="col-sm-6">
        <label className="form-label" htmlFor={name}>
          {title}
          {required && " *"}
        </label>
        <input
          autoFocus={name === initialFocus}
          id={name}
          className={`form-control ${fields[name] ? "is-invalid" : ""}`}
          type={type}
          value={input[name] ?? ""}
          onChange={(e) => update(name, e.target.value)}
          required={required}
          maxLength={maxLength}
          aria-describedby={fields[name] ? `${name}-error` : undefined}
        />
        {fields[name] && (
          <div className="invalid-feedback" id={`${name}-error`}>
            {fields[name][0]}
          </div>
        )}
      </div>
    );
  }
  return (
    <dialog
      ref={dialog}
      className="application-dialog"
      aria-labelledby="form-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="dialog-heading">
        <div>
          <div className="eyebrow">YOUR NEXT OPPORTUNITY</div>
          <h2 id="form-title">
            {application ? "Edit application" : "New application"}
          </h2>
        </div>
        <button
          type="button"
          className="icon-button"
          aria-label="Close form"
          disabled={busy}
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          <div className="row g-3">
            {field("company", "Company", "text", true)}
            {field("position", "Job title", "text", true)}
            {field("location", "Location")}
            {field("job_url", "Job link", "url", false, 2048)}
            <div className="col-sm-6">
              <label className="form-label" htmlFor="status">
                Status
              </label>
              <select
                id="status"
                className="form-select"
                value={input.status}
                onChange={(e) => update("status", e.target.value)}
              >
                {statuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>
            {field("applied_on", "Application date", "date")}
            {field("follow_up_on", "Follow-up date", "date")}
            <div className="col-12">
              <label className="form-label" htmlFor="notes">
                Notes
              </label>
              <textarea
                id="notes"
                className="form-control"
                rows={4}
                maxLength={5000}
                placeholder="Contact person, requirements, or interview preparation…"
                value={input.notes ?? ""}
                onChange={(e) => update("notes", e.target.value)}
              />
              {fields.notes && <p className="text-danger">{fields.notes[0]}</p>}
            </div>
          </div>
        </fieldset>
        {error && (
          <div className="alert alert-danger mt-3" role="alert">
            {error}
          </div>
        )}
        <div className="dialog-actions">
          <button
            type="button"
            className="btn btn-light"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Save application"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
