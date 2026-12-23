import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { PageSeo } from "@/components/PageSeo";
import { BLOG_DESCRIPTION, BLOG_POSTS, BLOG_TITLE, blogPostPath } from "@/lib/blog";
import { itemListJsonLd } from "@/lib/siteSeo";

export default function Blog() {
  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <PageSeo title={BLOG_TITLE} description={BLOG_DESCRIPTION} pathname="/blog"
        jsonLd={itemListJsonLd(BLOG_TITLE, BLOG_POSTS.map((post) => ({ name: post.title, url: blogPostPath(post) })))} />
      <Header />
      <main id="main-content" className="container max-w-3xl py-10 flex-1">
        <h1 className="font-heading text-3xl md:text-4xl font-bold mb-8">{BLOG_TITLE}</h1>
        {BLOG_POSTS.length === 0 ? <p className="text-muted-foreground">No articles published yet.</p> : (
          <ul className="space-y-8">
            {BLOG_POSTS.map((post) => <li key={post.slug} className="border-b border-border pb-8">
              <h2 className="font-heading text-2xl font-semibold"><Link to={blogPostPath(post)} className="hover:underline">{post.title}</Link></h2>
              <p className="mt-3 text-muted-foreground">{post.metaDescription}</p>
              <Link to={blogPostPath(post)} className="mt-4 inline-block underline">Read article<span className="sr-only">: {post.title}</span></Link>
            </li>)}
          </ul>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}