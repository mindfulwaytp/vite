import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";
import { BIO_CLASSES, BIO_TAGS, JOB_CLASSES, JOB_TAGS, bioToHtml } from "../../lib/providerBio";

function ToolbarButton({ onClick, active, label, children }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()} // keep the selection in the editor
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={`min-w-9 px-2 py-1 text-sm rounded border transition ${
        active ? "bg-sky-700 text-white border-sky-700" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
      }`}
    >
      {children}
    </button>
  );
}

/**
 * Rich text editing for a provider bio, or (with headings) a job description.
 * Only what those need: paragraphs, bold, italic, underline, lists and links, plus
 * section headings for jobs. Reads either bio shape (see providerBio.js) and
 * reports HTML, or "" when empty.
 */
export default function BioEditor({ id, value, onChange, labelledBy, describedBy, headings = false }) {
  const tags = headings ? JOB_TAGS : BIO_TAGS;
  const toHtml = (text) => bioToHtml(text, tags);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: headings ? { levels: [2] } : false,
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
          HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
        },
      }),
    ],
    content: toHtml(value),
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        ...(labelledBy && { "aria-labelledby": labelledBy }),
        ...(describedBy && { "aria-describedby": describedBy }),
        class: `${headings ? JOB_CLASSES : BIO_CLASSES} min-h-[320px] px-4 py-3 focus:outline-none`,
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  // Follow changes made outside the editor (e.g. the form reloading after a save).
  useEffect(() => {
    if (!editor) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if ((value || "") !== current && toHtml(value) !== current) {
      editor.commands.setContent(toHtml(value), { emitUpdate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, editor]);

  if (!editor) return null;

  function setLink() {
    const previous = editor.getAttributes("link").href;
    const url = window.prompt("Link address (leave blank to remove the link)", previous || "https://");
    if (url === null) return;
    const chain = editor.chain().focus().extendMarkRange("link");
    const href = url.trim();
    if (href === "" || href === "https://") {
      chain.unsetLink().run();
      return;
    }
    // "psychologytoday.com/…" is how people type addresses; the link tool rejects
    // it without a scheme, so add one. Email addresses become mailto: links.
    const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(href)
      ? href
      : href.includes("@") && !href.includes("/")
        ? `mailto:${href}`
        : `https://${href}`;
    chain.setLink({ href: withScheme }).run();
  }

  return (
    <div className="mt-2 border border-gray-300 rounded-lg overflow-hidden bg-white focus-within:ring-2 focus-within:ring-sky-500">
      <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1 p-2 border-b border-gray-200 bg-gray-50">
        {headings && (
          <>
            <ToolbarButton
              label="Section heading"
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              active={editor.isActive("heading", { level: 2 })}
            >
              Heading
            </ToolbarButton>
            <span className="w-px bg-gray-300 mx-1" aria-hidden="true" />
          </>
        )}
        <ToolbarButton label="Bold" onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")}>
          <span className="font-bold">B</span>
        </ToolbarButton>
        <ToolbarButton label="Italic" onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")}>
          <span className="italic">I</span>
        </ToolbarButton>
        <ToolbarButton label="Underline" onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")}>
          <span className="underline">U</span>
        </ToolbarButton>
        <span className="w-px bg-gray-300 mx-1" aria-hidden="true" />
        <ToolbarButton label="Bulleted list" onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")}>
          • List
        </ToolbarButton>
        <ToolbarButton label="Numbered list" onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")}>
          1. List
        </ToolbarButton>
        <span className="w-px bg-gray-300 mx-1" aria-hidden="true" />
        <ToolbarButton label="Link" onClick={setLink} active={editor.isActive("link")}>
          Link
        </ToolbarButton>
        <span className="w-px bg-gray-300 mx-1" aria-hidden="true" />
        <ToolbarButton label="Undo" onClick={() => editor.chain().focus().undo().run()} active={false}>
          ↶
        </ToolbarButton>
        <ToolbarButton label="Redo" onClick={() => editor.chain().focus().redo().run()} active={false}>
          ↷
        </ToolbarButton>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
