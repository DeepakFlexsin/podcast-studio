import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { cn } from "@/lib/utils";

/*
 * Article body. Raw HTML in the Markdown is NOT rendered (react-markdown
 * default), so content is safe even if pasted from elsewhere. Headings get
 * ids (rehype-slug) that match the table of contents from lib/blog.
 */
const components: Components = {
  a: ({ href = "", children, ...rest }) =>
    href.startsWith("/") || href.startsWith("#") ? (
      <Link href={href} {...rest}>
        {children}
      </Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    ),
  img: ({ src, alt = "", title }) =>
    typeof src === "string" && src ? (
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary author-supplied image URLs */}
        <img src={src} alt={alt} loading="lazy" decoding="async" />
        {title && <figcaption>{title}</figcaption>}
      </figure>
    ) : null,
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
  // The page title is the only H1; demote any "# " in the body.
  h1: ({ children, ...rest }) => <h2 {...rest}>{children}</h2>,
};

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-article", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
