import ReactMarkdown, { type Components } from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

const externalLink = /^https?:\/\//;
const components: Components = {
  h1({ children }) {
    return <h2>{children}</h2>;
  },
  a({ href, children, ...rest }) {
    const external = typeof href === "string" && externalLink.test(href);

    return (
      <a
        href={href}
        {...rest}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  },
};
const remarkPlugins = [remarkMath];
const rehypePlugins = [rehypeKatex];

export function LessonMarkdown({ content }: { content: string }) {
  return (
    <ReactMarkdown
      components={components}
      remarkPlugins={remarkPlugins}
      rehypePlugins={rehypePlugins}
      skipHtml
    >
      {content}
    </ReactMarkdown>
  );
}
