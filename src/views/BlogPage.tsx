import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { crumbs, ForGoogle } from '@/components/homeCity'
import { Motion } from '@/components/homeCity/Motion'
import { Photo } from '@/components/homeCity/parts'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import RichText from '@/components/RichText'
import { intlLocale, type Locale, localizeHref, pick } from '@/i18n'
import { Link } from '@/i18n/client'
import { languageAlternates, siteTitle } from '@/i18n/meta'
import { setRequestLocale } from '@/i18n/server'
import type { Media, Post } from '@/payload-types'
import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

/* Pushpodhara: the blog, /blog and /blog/<slug>, English and Bangla. Articles: Admin → Posts. */

type Card = Pick<Post, 'id' | 'title' | 'slug' | 'publishedAt' | 'heroImage' | 'meta'>

const allPosts = cache(async (locale: Locale): Promise<Card[]> => {
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 200,
    locale,
    overrideAccess: false,
    pagination: false,
    sort: '-publishedAt',
    select: { title: true, slug: true, publishedAt: true, heroImage: true, meta: true },
  })
  return docs as Card[]
})

const Day: React.FC<{ iso?: string | null; locale: Locale }> = ({ iso, locale }) =>
  iso ? (
    <time dateTime={iso}>
      {new Date(iso).toLocaleDateString(intlLocale(locale), {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Dhaka',
      })}
    </time>
  ) : null

const Cards: React.FC<{ posts: Card[]; locale: Locale }> = ({ posts, locale }) => (
  <ul className="cp-posts">
    {posts.map((p) => (
      <li key={p.id}>
        <Link href={`/blog/${p.slug}`}>
          <span className="cp-post-p">
            <Photo image={p.heroImage} size="(max-width: 900px) 100vw, 900px" />
          </span>
          <span>
            <h2>{p.title}</h2>
            {p.meta?.description && <p>{p.meta.description}</p>}
            <Day iso={p.publishedAt} locale={locale} />
          </span>
        </Link>
      </li>
    ))}
  </ul>
)

const TEXT = (locale: Locale) => {
  const t = pick(locale)
  return {
    name: t('Blog', 'ব্লগ'),
    title: t('Land buying guides for Bangladesh', 'জমি কেনার গাইড'),
    description: t(
      'Short, clear guides from Pushpodhara: how to check land papers in Bangladesh, katha and bigha, and what to look at on a site visit.',
      'পুষ্পধারার সহজ গাইড: জমির কাগজ কীভাবে যাচাই করবেন, কাঠা ও বিঘার হিসাব, আর সাইট দেখতে গিয়ে কী কী খেয়াল করবেন।',
    ),
  }
}

export async function BlogPage({ locale }: { locale: Locale }) {
  setRequestLocale(locale)
  const t = pick(locale)
  const posts = await allPosts(locale)
  return (
    <main>
      <ForGoogle data={[crumbs(locale, [[TEXT(locale).name, '/blog']])]} />
      <Motion />
      <section className="cp-top">
        <div className="cp-top-t">
          <h1>{t('Before you buy land', 'জমি কেনার আগে')}</h1>
          <p className="ct-text">
            {t(
              'Short guides to papers, sizes and site visits, for buyers in Bangladesh and abroad.',
              'কাগজপত্র, জমির মাপ আর সাইট দেখা নিয়ে সহজ গাইড। দেশের ও প্রবাসের ক্রেতাদের জন্য।',
            )}
          </p>
        </div>
      </section>
      {posts.length ? (
        <Cards locale={locale} posts={posts} />
      ) : (
        <p className="cp-posts">
          {t('The first article is on its way.', 'প্রথম লেখাটি শিগগিরই আসছে।')}
        </p>
      )}
    </main>
  )
}

export const blogMetadata = (locale: Locale): Metadata => {
  const x = TEXT(locale)
  return {
    title: siteTitle(x.title, locale),
    description: x.description,
    openGraph: mergeOpenGraph({
      title: siteTitle(x.title, locale),
      description: x.description,
      url: localizeHref('/blog', locale),
    }),
    alternates: languageAlternates('/blog', locale),
  }
}

const postBySlug = cache(async (slug: string, locale: Locale) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    locale,
    overrideAccess: draft,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  return docs[0] || null
})

export async function PostPage({ slug, locale }: { slug: string; locale: Locale }) {
  setRequestLocale(locale)
  const t = pick(locale)
  const { isEnabled: draft } = await draftMode()
  const name = decodeURIComponent(slug)
  const url = `/blog/${name}`
  const post = await postBySlug(name, locale)
  if (!post) return <PayloadRedirects url={url} />
  const others = (await allPosts(locale)).filter((p) => p.id !== post.id).slice(0, 2)
  const image =
    post.heroImage && typeof post.heroImage === 'object' ? (post.heroImage as Media) : null
  return (
    <main className="cp-article">
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      <ForGoogle
        data={[
          crumbs(locale, [
            [TEXT(locale).name, '/blog'],
            [post.title, url],
          ]),
          {
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.meta?.description || undefined,
            datePublished: post.publishedAt || undefined,
            dateModified: post.updatedAt,
            inLanguage: locale,
            image: image?.url ? new URL(image.url, getServerSideURL()).href : undefined,
            author: { '@type': 'Organization', name: 'Pushpodhara Properties Ltd.' },
            publisher: { '@type': 'Organization', name: 'Pushpodhara Properties Ltd.' },
          },
        ]}
      />
      <Motion />
      <header className={`cp-top ${image ? 'photo' : ''}`}>
        <h1>{post.title}</h1>
        <p className="cp-top-m">
          <Link className="ct-link" href="/blog">
            {t('All guides', 'সব গাইড')}
          </Link>
          <Day iso={post.publishedAt} locale={locale} />
        </p>
        {image && (
          <div className="cp-top-p">
            <Photo image={image} priority size="100vw" />
          </div>
        )}
      </header>
      <div className="ct-sec cp-text">
        <RichText data={post.content} enableGutter={false} enableProse={false} />
      </div>
      {others.length > 0 && (
        <>
          <h2 className="cp-after">{t('Read next', 'আরও পড়ুন')}</h2>
          <Cards locale={locale} posts={others} />
        </>
      )}
    </main>
  )
}

export const postMetadata = async (slug: string, locale: Locale): Promise<Metadata> => {
  const name = decodeURIComponent(slug)
  const post = await postBySlug(name, locale)
  return {
    ...(await generateMeta({ doc: post, locale })),
    alternates: languageAlternates(`/blog/${name}`, locale),
  }
}

export const postStaticParams = async () => (await allPosts('en')).map(({ slug }) => ({ slug }))
