"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyleKit } from "@tiptap/extension-text-style";
import { toHtml } from "@/lib/richtext-shared";

const SIZES = [
  { label: "Pequeño", v: "0.875rem" },
  { label: "Normal", v: "" },
  { label: "Grande", v: "1.35rem" },
  { label: "Muy grande", v: "1.8rem" },
  { label: "Enorme", v: "2.4rem" },
];
const COLORS = ["#111111", "#6b6560", "#b3261e", "#c2570c", "#1d6b3f", "#1f4fa3", "#6a2c91"];

const btn = (on: boolean) =>
  `h-9 min-w-9 border px-2 text-sm ${on ? "border-black bg-black text-white" : "border-neutral-300 bg-white hover:border-black"}`;

export default function RichTextEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: false, bulletList: false, orderedList: false, listItem: false, blockquote: false, code: false, codeBlock: false, horizontalRule: false, strike: false, link: false }),
      TextStyleKit.configure({ fontFamily: false, lineHeight: false, backgroundColor: false }),
    ],
    content: toHtml(value),
    editorProps: { attributes: { class: "min-h-40 px-3 py-2.5 text-base leading-relaxed focus:outline-none [&_p]:mb-3" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: !!e?.isActive("bold"),
      italic: !!e?.isActive("italic"),
      underline: !!e?.isActive("underline"),
      size: (e?.getAttributes("textStyle").fontSize as string) ?? "",
      color: (e?.getAttributes("textStyle").color as string) ?? "",
    }),
  });

  const st = state ?? { bold: false, italic: false, underline: false, size: "", color: "" };
  if (!editor) return <div className="min-h-40 border border-neutral-300 bg-white" />;
  const run = () => editor.chain().focus();

  return (
    <div className="border border-neutral-300 bg-white focus-within:border-black">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-neutral-200 bg-neutral-50 p-2">
        <select
          aria-label="Tamaño"
          className="h-9 border border-neutral-300 bg-white px-2 text-sm"
          value={st.size}
          onChange={(e) => (e.target.value ? run().setFontSize(e.target.value).run() : run().unsetFontSize().run())}
        >
          {SIZES.map((s) => (
            <option key={s.label} value={s.v}>{s.label}</option>
          ))}
        </select>
        <button type="button" aria-label="Negrita" className={`${btn(st.bold)} font-bold`} onClick={() => run().toggleBold().run()}>B</button>
        <button type="button" aria-label="Cursiva" className={`${btn(st.italic)} italic`} onClick={() => run().toggleItalic().run()}>I</button>
        <button type="button" aria-label="Subrayado" className={`${btn(st.underline)} underline`} onClick={() => run().toggleUnderline().run()}>U</button>
        <span className="mx-1 h-6 w-px bg-neutral-300" />
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Color ${c}`}
            onClick={() => run().setColor(c).run()}
            className={`h-7 w-7 border ${st.color.toLowerCase() === c ? "ring-2 ring-black ring-offset-1" : "border-neutral-300"}`}
            style={{ background: c }}
          />
        ))}
        <label className="flex h-7 w-7 cursor-pointer items-center justify-center border border-neutral-300 bg-white text-xs" title="Otro color">
          +
          <input type="color" className="sr-only" onChange={(e) => run().setColor(e.target.value).run()} />
        </label>
        <button type="button" className="h-9 border border-neutral-300 bg-white px-2 text-xs hover:border-black" onClick={() => run().unsetColor().unsetFontSize().unsetAllMarks().run()}>
          Quitar formato
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
