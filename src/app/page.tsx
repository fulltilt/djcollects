import Image from "next/image";
import Link from "next/link";
import { formatPrice, products } from "@/lib/products";
import { formatDate, getAllPosts } from "@/lib/blog";
import { SubscribeForm } from "@/components/SubscribeForm";
import { WhyDJCollects } from "@/components/WhyDJCollects";

export default function Home() {
  const featured = products[0];
  const posts = getAllPosts().slice(0, 3);

  return (
    <>
      <section className="bg-linear-to-b from-stone-100 to-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-6 py-8 md:grid-cols-2 md:gap-12 md:py-14">
          <div className="order-1">
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-800">
              Just released · Japanese MEGA expansion M7
            </p>

            <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-tight tracking-tight text-stone-900 md:text-5xl lg:text-6xl">
              Aura Seeker has arrived.
            </h1>

            <p className="mt-4 max-w-lg text-lg leading-relaxed text-stone-600">
              Discover Japan&apos;s latest MEGA expansion, with sealed Pokémon
              TCG finds sourced from Japan and packed with care.
            </p>

            <div id="join" className="mt-6 max-w-lg scroll-mt-24">
              <p className="mb-3 text-sm font-semibold text-stone-900">
                Get release and restock updates
              </p>
              <SubscribeForm source="home" />
              <p className="mt-2 text-xs text-stone-500">
                Occasional product updates. Unsubscribe anytime.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center rounded-full bg-stone-900 px-6 py-3 font-semibold text-white transition hover:bg-stone-700"
              >
                Shop Japanese TCG
                <span aria-hidden="true" className="ml-2">
                  →
                </span>
              </Link>

              <Link
                href="/about"
                className="inline-flex items-center justify-center rounded-full border border-stone-300 px-6 py-3 font-medium text-stone-800 transition hover:bg-stone-100"
              >
                Our Story
              </Link>
            </div>
          </div>

          <div className="order-2 flex items-center justify-center overflow-hidden rounded-3xl bg-emerald-50 px-6 py-5 ring-1 ring-emerald-900/10">
            <Image
              src="/upcoming/m7-aura-seeker-pack.webp"
              alt="Aura Seeker Japanese Pokémon TCG MEGA expansion booster pack"
              width={483}
              height={939}
              priority
              sizes="(min-width: 768px) 40vw, 80vw"
              className="h-[300px] w-auto object-contain md:h-[420px]"
            />
          </div>
        </div>
      </section>

      {featured && (
        <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <div className="grid items-center gap-10 overflow-hidden rounded-3xl border border-stone-200 bg-white p-6 md:grid-cols-2 md:gap-14 md:p-10">
            {/* Product image */}
            <Link
              href={`/products/${featured.slug}`}
              className="group block overflow-hidden rounded-2xl bg-stone-50"
            >
              {featured.images[0] && (
                <Image
                  src={featured.images[0].src}
                  alt={featured.images[0].alt}
                  width={800}
                  height={800}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="aspect-square w-full object-contain p-6 transition duration-300 group-hover:scale-105 md:p-10"
                />
              )}
            </Link>

            {/* Product details */}
            <div>
              <p className="text-sm font-medium uppercase tracking-widest text-stone-500">
                Featured product
              </p>

              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-stone-900 md:text-4xl">
                {featured.name}
              </h2>

              <p className="mt-4 text-lg leading-relaxed text-stone-600">
                {featured.tagline}
              </p>

              <p className="mt-6 text-2xl font-semibold text-stone-900">
                {formatPrice(featured.priceCents)}
              </p>

              {featured.features.length > 0 && (
                <ul className="mt-6 space-y-3">
                  {featured.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-stone-600"
                    >
                      <span aria-hidden="true" className="mt-1 text-stone-900">
                        ✓
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href={`/products/${featured.slug}`}
                  className="inline-flex items-center justify-center rounded-full bg-stone-900 px-7 py-4 font-semibold text-white transition hover:bg-stone-700"
                >
                  View Product
                  <span aria-hidden="true" className="ml-2">
                    →
                  </span>
                </Link>

                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center rounded-full border border-stone-300 px-7 py-4 font-medium text-stone-800 transition hover:bg-stone-50"
                >
                  Browse All Products
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <WhyDJCollects />

      {posts.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-widest text-stone-500">
                From the DJCollects Blog
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-stone-900 md:text-4xl">
                Notes from the collecting world.
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-stone-600">
                Explore Japanese Pokémon sets, collecting tips, and the story
                behind DJCollects.
              </p>
            </div>

            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-stone-900 transition hover:text-stone-500"
            >
              View all articles
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-stone-300 hover:shadow-lg"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium uppercase tracking-wider text-stone-500">
                    DJCollects Journal
                  </span>
                  <time
                    dateTime={post.date}
                    className="shrink-0 text-xs text-stone-500"
                  >
                    {formatDate(post.date)}
                  </time>
                </div>

                <h3 className="mt-5 text-xl font-semibold leading-snug tracking-tight text-stone-900 transition group-hover:text-stone-600">
                  {post.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-600">
                  {post.excerpt}
                </p>

                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-stone-900">
                  Read article
                  <span
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                  >
                    →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
