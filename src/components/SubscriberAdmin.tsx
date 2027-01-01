"use client";

import { useState } from "react";

type Subscriber = {
  email: string;
  source: string;
  createdAt: string;
  welcomeNumber: number | null;
};
type Method = "GET" | "POST" | "PUT" | "DELETE";

export function SubscriberAdmin() {
  const [token, setToken] = useState("");
  const [draftToken, setDraftToken] = useState("");
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingEmail, setEditingEmail] = useState<string | null>(null);

  async function request(
    path: string,
    method: Method = "GET",
    body?: object,
    authToken = token,
  ) {
    const response = await fetch(path, {
      method,
      headers: {
        Authorization: `Bearer ${authToken}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401) signOut();
      throw new Error(data.error ?? "Request failed.");
    }
    if (Array.isArray(data)) setSubscribers(data as Subscriber[]);
    return data;
  }

  async function load(authToken = token) {
    if (!authToken) return;
    setLoading(true);
    setMessage("");
    try {
      await request("/api/admin/subscribers", "GET", undefined, authToken);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not load subscribers.",
      );
    } finally {
      setLoading(false);
    }
  }

  function signOut() {
    setToken("");
    setSubscribers([]);
  }

  async function signIn(event: {
    preventDefault: () => void;
    currentTarget: HTMLFormElement;
  }) {
    event.preventDefault();
    const enteredToken = draftToken.trim();
    if (!enteredToken) return;
    setToken(enteredToken);
    await load(enteredToken);
  }

  async function mutate(method: Method, body: object) {
    setLoading(true);
    setMessage("");
    try {
      await request("/api/admin/subscribers", method, body);
      setEditingEmail(null);
      setMessage("Subscriber list updated.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not update subscribers.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <section className="mx-auto w-full max-w-lg px-5 py-16 sm:py-24">
        <p className="text-sm font-semibold uppercase tracking-widest text-emerald-800">
          DJCollects / Admin
        </p>
        <h1 className="mt-3 text-3xl font-semibold">Subscriber list</h1>
        <p className="mt-3 text-stone-600">
          Enter the ADMIN_TOKEN configured on the server.
        </p>
        <form onSubmit={signIn} className="mt-8 flex flex-col gap-3">
          <label htmlFor="admin-token" className="text-sm font-medium">
            Admin token
          </label>
          <input
            id="admin-token"
            type="password"
            autoComplete="current-password"
            value={draftToken}
            onChange={(event) => setDraftToken(event.target.value)}
            className="rounded border border-stone-300 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-700"
            required
          />
          <button
            type="submit"
            className="self-start rounded bg-stone-900 px-4 py-2 font-medium text-white disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Checking…" : "Open subscriber list"}
          </button>
        </form>
        {message && (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {message}
          </p>
        )}
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-5">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-800">
            DJCollects / Admin
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Subscriber list</h1>
          <p className="mt-2 text-sm text-stone-600">
            {subscribers.length} subscribers
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="rounded border border-stone-400 px-3 py-2 text-sm font-medium hover:bg-stone-100 disabled:opacity-60"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={signOut}
            className="rounded border border-stone-400 px-3 py-2 text-sm font-medium hover:bg-stone-100"
          >
            Sign out
          </button>
        </div>
      </div>

      <form
        className="flex flex-col gap-3 border-b border-stone-200 py-5 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const email = form.get("email");
          if (typeof email !== "string") return;
          void mutate("POST", { email });
          event.currentTarget.reset();
        }}
      >
        <label htmlFor="new-subscriber" className="sr-only">
          New subscriber email
        </label>
        <input
          id="new-subscriber"
          name="email"
          type="email"
          maxLength={254}
          required
          placeholder="Add an email address"
          className="min-w-0 flex-1 rounded border border-stone-300 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-700"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-emerald-800 px-4 py-2 font-medium text-white hover:bg-emerald-900 disabled:opacity-60"
        >
          Add subscriber
        </button>
      </form>

      {message && (
        <output className="block py-3 text-sm text-stone-700">{message}</output>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-stone-300 text-xs uppercase tracking-wider text-stone-600">
              <th className="py-3 pr-4 font-semibold">Email</th>
              <th className="py-3 pr-4 font-semibold">Welcome number</th>
              <th className="py-3 pr-4 font-semibold">Source</th>
              <th className="py-3 pr-4 font-semibold">Joined</th>
              <th className="py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {subscribers.map((subscriber) => (
              <tr
                key={subscriber.email}
                className="border-b border-stone-200 align-middle"
              >
                <td className="py-3 pr-4">
                  {editingEmail === subscriber.email ? (
                    <form
                      className="flex gap-2"
                      onSubmit={(event) => {
                        event.preventDefault();
                        const form = new FormData(event.currentTarget);
                        const email = form.get("email");
                        if (typeof email !== "string") return;
                        void mutate("PUT", {
                          currentEmail: subscriber.email,
                          email,
                        });
                      }}
                    >
                      <input
                        name="email"
                        type="email"
                        defaultValue={subscriber.email}
                        maxLength={254}
                        required
                        aria-label="Updated email address"
                        className="min-w-0 rounded border border-stone-300 px-2 py-1"
                      />
                      <button
                        type="submit"
                        className="font-medium text-emerald-800"
                      >
                        Save
                      </button>
                    </form>
                  ) : (
                    subscriber.email
                  )}
                </td>
                <td className="py-3 pr-4 font-semibold tabular-nums">
                  {subscriber.welcomeNumber === null
                    ? "Not saved"
                    : `#${subscriber.welcomeNumber}`}
                </td>
                <td className="py-3 pr-4">{subscriber.source}</td>
                <td className="py-3 pr-4">
                  {new Date(subscriber.createdAt).toLocaleDateString()}
                </td>
                <td className="py-3 text-right">
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingEmail(subscriber.email)}
                      className="font-medium underline underline-offset-2"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Remove ${subscriber.email} from the list?`,
                          )
                        ) {
                          void mutate("DELETE", { email: subscriber.email });
                        }
                      }}
                      className="font-medium text-red-700 underline underline-offset-2"
                    >
                      Remove
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!subscribers.length && !loading && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-stone-600">
                  No subscribers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
