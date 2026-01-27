import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

const AIMessage = ({ text, isUser }) => (
  <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
    <div
      className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
        isUser
          ? "bg-indigo-600 text-white rounded-tr-none"
          : "bg-white text-slate-700 border border-slate-200 rounded-tl-none"
      }`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-lg font-semibold mb-2">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base font-semibold mb-2">{children}</h2>
          ),
          p: ({ children }) => (
            <p className="mb-2 leading-relaxed">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold">{children}</strong>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 mb-2">{children}</ul>
          ),
          li: ({ children }) => (
            <li className="mb-1">{children}</li>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 underline"
            >
              {children}
            </a>
          ),
          code: ({ children }) => (
            <code className="bg-slate-100 px-1 rounded text-xs">
              {children}
            </code>
          )
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  </div>
);

export default AIMessage;
