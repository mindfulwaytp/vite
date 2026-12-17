import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { doc, runTransaction, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuthUser } from "../../hooks/useAuthUser";
import SEO from "../../components/SEO";
import { DEFAULT_APPLY_URL, JOB_BOARD_DOC, fetchJobBoardNote, fetchJobs, jobSlug } from "../../lib/jobs";

const errorText = (err) =>
  err?.code === "permission-denied"
    ? "You don’t have permission to change job listings."
    : "Couldn’t save. Check your connection and try again.";

function BoardNote({ initial, currentUser }) {
  const [note, setNote] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [status, setStatus] = useState("idle"); // idle | saving | saved | error
  const [error, setError] = useState("");

  async function save(e) {
    e.preventDefault();
    setStatus("saving");
    try {
      const value = note.trim();
      await setDoc(
        doc(db, ...JOB_BOARD_DOC),
        { note: value, updatedAt: serverTimestamp(), updatedBy: currentUser.email || currentUser.uid },
        { merge: true }
      );
      setSaved(value);
      setNote(value);
      setStatus("saved");
    } catch (err) {
      console.error("Could not save note:", err);
      setError(errorText(err));
      setStatus("error");
    }
  }

  return (
    <form onSubmit={save} className="bg-white rounded-2xl shadow-sm border border-gray-200 px-6 md:px-8 py-5 mb-6">
      <label htmlFor="boardNote" className="block font-semibold text-gray-900">
        Note above the listings
      </label>
      <p className="text-sm text-gray-500 mt-0.5">
        For news that applies to everything, like which internship terms are full. Leave it blank to show nothing.
      </p>
      <textarea
        id="boardNote"
        rows={3}
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          setStatus("idle");
        }}
        className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2"
      />
      <div className="flex items-center gap-3 mt-2">
        <button
          type="submit"
          disabled={note.trim() === saved || status === "saving"}
          className="rounded-lg bg-sky-700 text-white px-4 py-2 font-medium hover:bg-sky-800 disabled:opacity-50"
        >
          {status === "saving" ? "Saving…" : "Save note"}
        </button>
        {status === "saved" && <span className="text-sm text-emerald-700">Saved. Live on the site now.</span>}
        {status === "error" && <span className="text-sm text-red-700">{error}</span>}
      </div>
    </form>
  );
}

function AddJob({ jobs, currentUser }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  const trimmed = title.trim().replace(/\s+/g, " ");
  const id = jobSlug(trimmed);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!id) return;
    setError("");
    setAdding(true);
    try {
      const ref = doc(db, "jobs", id);
      const order = Math.max(-1, ...jobs.map((j) => j.order ?? -1)) + 1;
      await runTransaction(db, async (tx) => {
        if ((await tx.get(ref)).exists()) throw new Error("exists");
        // Starts hidden so a half-written listing never shows on the site.
        tx.set(ref, {
          title: trimmed,
          location: jobs[0]?.location || "",
          type: "",
          summary: "",
          body: "",
          applyUrl: DEFAULT_APPLY_URL,
          order,
          hidden: true,
          updatedAt: serverTimestamp(),
          updatedBy: currentUser.email || currentUser.uid,
        });
      });
      navigate(`/admin/jobs/${id}`);
    } catch (err) {
      console.error("Could not add job:", err);
      setError(
        err.message === "exists"
          ? `There’s already a listing at /join-our-team/${id}. Open it below, or use a different title.`
          : errorText(err)
      );
      setAdding(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-200 px-6 md:px-8 py-5 mb-6">
      <label htmlFor="newJobTitle" className="block font-semibold text-gray-900">
        Add a job
      </label>
      <p className="text-sm text-gray-500 mt-0.5">
        The title sets the listing’s web address{id ? <> (/join-our-team/{id})</> : null}. You can change the
        title later, but the address stays. New listings start hidden until you’ve filled them in.
      </p>
      <div className="flex flex-col sm:flex-row gap-2 mt-3">
        <input
          id="newJobTitle"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError("");
          }}
          placeholder="e.g. Couples Therapist"
          autoComplete="off"
          className="flex-1 min-w-0 rounded-lg border border-gray-300 px-3 py-2"
        />
        <button
          type="submit"
          disabled={!id || adding}
          className="rounded-lg bg-sky-700 text-white px-4 py-2 font-medium hover:bg-sky-800 disabled:opacity-50"
        >
          {adding ? "Adding…" : "Add job"}
        </button>
      </div>
      {error && <p className="text-sm text-red-700 mt-2">{error}</p>}
    </form>
  );
}

export default function ManageJobs() {
  const { user, profile, loading, profileLoading } = useAuthUser();
  const isAdmin = profile?.isActive && profile.role === "admin";

  const [jobs, setJobs] = useState(null);
  const [note, setNote] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [moveError, setMoveError] = useState("");
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([fetchJobs({ includeHidden: true }), fetchJobBoardNote()])
      .then(([list, boardNote]) => {
        setJobs(list);
        setNote(boardNote);
      })
      .catch((err) => {
        console.error("Could not load jobs:", err);
        setLoadError(err);
      });
  }, [isAdmin]);

  if (loading) return <div className="pt-32 px-6 text-gray-600">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (profileLoading) return <div className="pt-32 px-6 text-gray-600">Loading profile…</div>;
  if (!isAdmin) return <Navigate to="/join-our-team" replace />;

  // Swaps two neighbours' order values, so the rest of the list is untouched.
  async function move(index, delta) {
    const a = jobs[index];
    const b = jobs[index + delta];
    if (!b) return;
    setMoving(true);
    setMoveError("");
    try {
      const orderA = a.order ?? index;
      const orderB = b.order ?? index + delta;
      const batch = writeBatch(db);
      batch.update(doc(db, "jobs", a.id), { order: orderB });
      batch.update(doc(db, "jobs", b.id), { order: orderA });
      await batch.commit();
      const next = [...jobs];
      next[index] = { ...b, order: orderA };
      next[index + delta] = { ...a, order: orderB };
      setJobs(next);
    } catch (err) {
      console.error("Could not reorder jobs:", err);
      setMoveError(errorText(err));
    } finally {
      setMoving(false);
    }
  }

  return (
    <div className="bg-[#f3f6f9] text-gray-800 min-h-screen pb-16">
      <SEO title="Manage Jobs" description="" />
      <Helmet>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="max-w-3xl mx-auto px-6 md:px-8 pt-32">
        <Link to="/admin" className="text-sm text-sky-700 hover:underline">
          ← Admin
        </Link>
        <div className="flex items-start justify-between gap-4 mt-3 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Jobs</h1>
            <p className="text-gray-600 mt-1">
              Changes show on Join Our Team as soon as you save. Use the arrows to change the order listings
              appear in.
            </p>
          </div>
          <Link
            to="/join-our-team"
            className="shrink-0 text-sm rounded-lg px-3 py-1.5 border border-gray-300 hover:bg-white"
          >
            View page
          </Link>
        </div>

        {loadError && (
          <p className="mb-6 text-red-700">Couldn’t load jobs ({loadError.code || loadError.message}).</p>
        )}
        {!loadError && !jobs && <p className="text-gray-600">Loading jobs…</p>}

        {jobs && (
          <>
            <BoardNote initial={note} currentUser={user} />
            <AddJob jobs={jobs} currentUser={user} />

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 px-6 md:px-8 py-2">
              {jobs.length === 0 && <p className="py-6 text-gray-600">No job listings yet.</p>}
              {moveError && <p className="pt-4 text-sm text-red-700">{moveError}</p>}
              <ul className="divide-y divide-gray-100">
                {jobs.map((job, i) => (
                  <li key={job.id} className="flex items-center gap-3 py-4">
                    <div className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => move(i, -1)}
                        disabled={i === 0 || moving}
                        aria-label={`Move ${job.title} up`}
                        className="px-2 text-gray-500 hover:text-sky-700 disabled:opacity-30"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        onClick={() => move(i, 1)}
                        disabled={i === jobs.length - 1 || moving}
                        aria-label={`Move ${job.title} down`}
                        className="px-2 text-gray-500 hover:text-sky-700 disabled:opacity-30"
                      >
                        ▼
                      </button>
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link to={`/admin/jobs/${job.id}`} className="font-semibold text-gray-900 hover:text-sky-700">
                        {job.title}
                      </Link>
                      {job.hidden && (
                        <span className="ml-2 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs text-amber-800">
                          Hidden
                        </span>
                      )}
                      {job.summary && <p className="text-sm text-gray-500 mt-0.5 truncate">{job.summary}</p>}
                    </div>
                    <Link to={`/admin/jobs/${job.id}`} className="shrink-0 text-sm text-sky-700 hover:underline">
                      Edit
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
