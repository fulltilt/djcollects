import type { Metadata } from "next";
import { Suspense } from "react";
import { verifyUnsubscribeToken } from "@/lib/unsubscribe";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({
  params,
}: PageProps<"/unsubscribe/[token]">) {
  return (
    <Suspense
      fallback={
        <section className="mx-auto w-full max-w-xl px-5 py-16 sm:py-24">
          <p className="text-stone-600">Loading unsubscribe page…</p>
        </section>
      }
    >
      <UnsubscribeContent params={params} />
    </Suspense>
  );
}

async function UnsubscribeContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const valid = verifyUnsubscribeToken(token) !== null;

  return (
    <section className="mx-auto w-full max-w-xl px-5 py-16 sm:py-24">
      <p className="text-sm font-semibold uppercase tracking-widest text-emerald-800">
        DJCollects
      </p>
      <h1 className="mt-3 text-3xl font-semibold">
        {valid
          ? "Unsubscribe from email updates"
          : "This unsubscribe link is invalid"}
      </h1>
      {valid ? (
        <>
          <p className="mt-4 text-stone-600">
            Confirm below to remove this address from the DJCollects email list.
          </p>
          <form action="/api/unsubscribe" method="post" className="mt-8">
            <input type="hidden" name="token" value={token} />
            <button
              type="submit"
              className="rounded bg-stone-900 px-5 py-3 font-medium text-white hover:bg-stone-700"
            >
              Confirm unsubscribe
            </button>
          </form>
        </>
      ) : (
        <p className="mt-4 text-stone-600">
          The link may be incomplete or altered. Contact support if you need
          help.
        </p>
      )}
    </section>
  );
}
