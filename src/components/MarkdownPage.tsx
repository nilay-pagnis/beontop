import fs from "fs";
import path from "path";
import { SiteChrome } from "@/components/SiteChrome";

function readMarkdown(name: string) {
  const file = path.join(process.cwd(), "content", `${name}.md`);
  return fs.readFileSync(file, "utf8");
}

function MarkdownPage({ name, title }: { name: string; title: string }) {
  const raw = readMarkdown(name);
  const lines = raw.split("\n");
  return (
    <SiteChrome>
      <div className="mx-auto w-full max-w-2xl py-12">
        <article className="bento-tile-static p-6 sm:p-8 space-y-4">
          <h1 className="sr-only">{title}</h1>
          {lines.map((line, i) => {
            if (line.startsWith("# "))
              return (
                <h1 key={i} className="text-4xl font-black tracking-tight text-foreground">
                  {line.slice(2)}
                </h1>
              );
            if (line.startsWith("## "))
              return (
                <h2 key={i} className="pt-4 text-xl font-extrabold text-foreground">
                  {line.slice(3)}
                </h2>
              );
            if (line.startsWith("- "))
              return (
                <li key={i} className="ml-5 list-disc leading-relaxed text-muted">
                  {line.slice(2)}
                </li>
              );
            if (/^\d+\.\s/.test(line))
              return (
                <li key={i} className="ml-5 list-decimal leading-relaxed text-muted">
                  {line.replace(/^\d+\.\s/, "")}
                </li>
              );
            if (!line.trim()) return <div key={i} className="h-2" />;
            return (
              <p key={i} className="leading-relaxed text-muted">
                {line}
              </p>
            );
          })}
        </article>
      </div>
    </SiteChrome>
  );
}

export default MarkdownPage;
