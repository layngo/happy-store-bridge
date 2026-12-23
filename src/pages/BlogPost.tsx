import { Link, useParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { PageSeo } from "@/components/PageSeo";
import { BLOG_POSTS, articleJsonLd, blogArticleHtml, blogPostImage, blogPostPath } from "@/lib/blog";
import NotFound from "./NotFound";

export default function BlogPost() {
  const { slug } = useParams();
  const post = BLOG_POSTS.find((item) => item.slug === slug);
  if (!post) return <NotFound />;

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <PageSeo title={post.title} description={post.metaDescription} pathname={blogPostPath(post)}
        type="article" image={blogPostImage(post)} jsonLd={articleJsonLd(post)} />
      <Header />
      <main id="main-content" className="container max-w-3xl py-10 flex-1">
        <Link to="/blog" className="text-muted-foreground underline">Back to blog</Link>
        <article className="mt-8">
          <h1 className="font-heading text-3xl md:text-4xl font-bold mb-8 break-words">{post.title}</h1>
          {post.image && <img src={post.image} alt="" className="w-full h-auto mb-8" />}
          <div className="break-words leading-relaxed" dangerouslySetInnerHTML={{ __html: blogArticleHtml(post) }} />
        </article>
        <section aria-label="Related products" className="mt-12 border-t border-border pt-8">
          <h2 className="font-heading text-2xl font-semibold mb-4">Related products</h2>
          <ul className="space-y-3">{post.relatedProducts.map((product) => <li key={product.handle}>
            <Link to={`/product/${product.handle}`} className="underline">{product.title}</Link>
          </li>)}</ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}