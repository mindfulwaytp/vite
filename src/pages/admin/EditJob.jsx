import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { deleteDoc, doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuthUser } from "../../hooks/useAuthUser";
import SEO from "../../components/SEO";
import BioEditor from "../../components/admin/BioEditor";

const FIELDS = ["title", "location", "type", "summary", "applyUrl", "body"];

function formFromJob(job) {
  const form = { hidden: Boolean(job.hidden) };
  for (const key of FIELDS) form[key] = job[key] || "";
  return form;
}

function storedValues(form) {
  const values = { hidden: form.hidden };
  for (const key of FIELDS) values[key] = form[key].trim();
  return values;
}

function TextInput({ id, label, hint, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="block font-semibold text-gray-900">
        {label}
      </label>
      {hint && <p className="text-sm text-gray-500 mt-0.5">{hint}</p>}
      <input id={id} {...props} className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2" />
    </div>
  );
}

export default function EditJob() {
  const { id } = useParams();
  const { user, profile, loading, profileLoading } = useAuthUser();
  const isAdmin = profile?.isActive && profile.role === "admin";
  const navigate = useNavigate();

  const [job, setJob] = useState(undefined); // undefined while loading, null if missing
  const [loadError, setLoadError] = useState(null);
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | saving | saved | error
  const [saveError, setSaveError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState("idle"); // idle | deleting | error

  useEffect(() => {
    if (!isAdmin) return;
    getDoc(doc(db, "jobs", id))
      .then((snap) => {
        if (!snap.exists()) return setJob(null);
        const data = { id: snap.id, ...snap.data() };
        setJob(data);
        const initial = formFromJob(data);
        setForm(initial);
        setSaved(storedValues(initial));
      })
      .catch((err) => {
        console.error("Could not load job:", err);
        setLoadError(err);
      });
  }, [isAdmin, id]);

  // Only the fields that changed, so two people editing different parts don't undo each other.
  const changes = useMemo(() => {
    if (!form || !saved) return {};
    const current = storedValues(form);
    return Object.fromEntries(Object.entries(current).filter(([key, value]) => value !== saved[key]));
  }, [form, saved]);
  const dirty = Object.keys(changes).length > 0;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (loading) return <div className="pt-32 px-6 text-gray-600">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (profileLoading) return <div className="pt-32 px-6 text-gray-600">Loading profile…</div>;
  if (!isAdmin) return <Navigate to="/join-our-team" replace />;

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setStatus("idle");
  };
  const setText = (key) => (e) => set(key)(e.target.value);

  const titleMissing = form && !form.title.trim();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!dirty || titleMissing) return;
    setStatus("saving");
    try {
      await updateDoc(doc(db, "jobs", id), {
        ...changes,
        updatedAt: serverTimestamp(),
        updatedBy: user.email || user.uid,
      });
      setSaved((s) => ({ ...s, ...changes }));
      setJob((j) => ({ ...j, ...changes }));
      setStatus("saved");
    } catch (err) {
      console.error("Could not save job:", err);
      setSaveError(
        err.code === "permission-denied"
          ? "You don’t have permission to change job listings."
          : "Couldn’t save. Check your connection and try again."
      );
      setStatus("error");
    }
  }

  async function handleDelete() {
    setDeleteStatus("deleting");
    try {
      await deleteDoc(doc(db, "jobs", id));
      navigate("/admin/jobs", { replace: true });
    } catch (err) {
      console.error("Could not delete job:", err);
      setDeleteStatus("error");
    }
  }

  return (
    <div className="bg-[#f3f6f9] text-gray-800 min-h-screen pb-28">
      <SEO title={job ? `Edit ${job.title}` : "Edit Job"} description="" />
      <Helmet>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="max-w-3xl mx-auto px-6 md:px-8 pt-32">
        <Link to="/admin/jobs" className="text-sm text-sky-700 hover:underline">
          ← All jobs
        </Link>

        {loadError && <p className="mt-6 text-red-700">Couldn’t load this job ({loadError.code || loadError.message}).</p>}
        {!loadError && job === undefined && <p className="mt-6 text-gray-600">Loading job…</p>}
        {job === null && <p className="mt-6 text-gray-600">No job listing with the id “{id}”.</p>}

        {job && form && (
          <form onSubmit={handleSubmit}>
            <div className="flex items-start justify-between gap-4 mt-3 mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{job.title || "Untitled job"}</h1>
                <p className="text-sm text-gray-500 mt-1">Web address: /join-our-team/{id}</p>
              </div>
              {!job.hidden && (
                <Link
                  to={`/join-our-team/${id}`}
                  className="shrink-0 text-sm rounded-lg px-3 py-1.5 border border-gray-300 hover:bg-white"
                >
                  View listing
                </Link>
              )}
            </div>

            <label
              className={`flex items-start gap-3 rounded-2xl border px-6 md:px-8 py-4 mb-6 ${
                form.hidden ? "bg-amber-50 border-amber-200" : "bg-white border-gray-200"
              }`}
            >
              <input
                type="checkbox"
                checked={!form.hidden}
                onChange={(e) => set("hidden")(!e.target.checked)}
                className="mt-1 h-4 w-4"
              />
              <span>
                <span className="block font-semibold text-gray-900">Show on the site</span>
                <span className="block text-sm text-gray-600">
                  {form.hidden
                    ? "Hidden from Join Our Team. Fill in the listing, then check this and save."
                    : "Listed on Join Our Team. Uncheck when the position is filled; you can reopen it later without retyping anything."}
                </span>
              </span>
            </label>

            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 px-6 md:px-8 py-6 space-y-5">
              <TextInput
                id="title"
                label="Title"
                value={form.title}
                onChange={setText("title")}
                hint={titleMissing ? undefined : "Changing it doesn’t change the web address."}
              />
              {titleMissing && <p className="text-sm text-red-700 -mt-3">A title is required.</p>}
              <div className="grid gap-5 sm:grid-cols-2">
                <TextInput
                  id="location"
                  label="Location"
                  value={form.location}
                  onChange={setText("location")}
                  placeholder="Remote (WA) | U-District"
                />
                <TextInput
                  id="type"
                  label="Hours"
                  value={form.type}
                  onChange={setText("type")}
                  placeholder="Part-Time or Full-Time"
                />
              </div>
              <div>
                <label htmlFor="summary" className="block font-semibold text-gray-900">
                  Summary
                </label>
                <p className="text-sm text-gray-500 mt-0.5">
                  One sentence for the listing card. Search engines show it under the link too.
                </p>
                <textarea
                  id="summary"
                  rows={2}
                  value={form.summary}
                  onChange={setText("summary")}
                  className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>
              <TextInput
                id="applyUrl"
                label="Application form link"
                type="url"
                value={form.applyUrl}
                onChange={setText("applyUrl")}
                hint="Where “Apply Now” goes, usually a Jotform."
              />
            </section>

            <section className="bg-white rounded-2xl shadow-sm border border-gray-200 px-6 md:px-8 py-6 mt-6">
              <p id="body-label" className="block font-semibold text-gray-900">
                Description
              </p>
              <p id="body-hint" className="text-sm text-gray-500 mt-0.5">
                Use Heading for sections like Benefits or Salary Range. This is how it will look on the listing.
              </p>
              <BioEditor
                id="body"
                value={form.body}
                onChange={set("body")}
                labelledBy="body-label"
                describedBy="body-hint"
                headings
              />
            </section>

            <section className="rounded-2xl border border-red-200 bg-white px-6 md:px-8 py-6 mt-6">
              <h2 className="font-semibold text-gray-900">Delete listing</h2>
              <p className="text-sm text-gray-600 mt-1">
                Deletes this listing for good. If you might hire for it again, uncheck “Show on the site” instead.
              </p>
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="mt-4 rounded-lg border border-red-300 text-red-700 px-4 py-2 font-medium hover:bg-red-50"
                >
                  Delete listing…
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3 mt-4">
                  <span className="text-sm text-gray-700">Delete “{job.title}”?</span>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleteStatus === "deleting"}
                    className="rounded-lg bg-red-700 text-white px-4 py-2 font-medium hover:bg-red-800 disabled:opacity-50"
                  >
                    {deleteStatus === "deleting" ? "Deleting…" : "Yes, delete it"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-50"
                  >
                    Keep it
                  </button>
                </div>
              )}
              {deleteStatus === "error" && (
                <p className="text-sm text-red-700 mt-2">Couldn’t delete. Check your connection and try again.</p>
              )}
            </section>

            <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-gray-200">
              <div className="max-w-3xl mx-auto px-6 md:px-8 py-3 flex items-center justify-end gap-4">
                <p className="text-sm text-gray-600" role="status">
                  {status === "saving" && "Saving…"}
                  {status === "saved" && <span className="text-emerald-700">Saved. Live on the site now.</span>}
                  {status === "error" && <span className="text-red-700">{saveError}</span>}
                  {status === "idle" && dirty && "Unsaved changes"}
                </p>
                <button
                  type="submit"
                  disabled={!dirty || titleMissing || status === "saving"}
                  className="rounded-lg bg-sky-700 text-white px-5 py-2 font-medium hover:bg-sky-800 disabled:opacity-50"
                >
                  Save changes
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
