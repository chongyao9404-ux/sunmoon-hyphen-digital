"use client";

import Image from "@tiptap/extension-image";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";
import { MediaPicker } from "./MediaPicker";

/** 視覺化文字編輯器（儲存時伺服器端會再以白名單清理 HTML） */
export function RichTextEditor({ value, onChange, label }: { value: string; onChange: (html: string) => void; label: string }) {
  const [picker, setPicker] = useState(false);
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        codeBlock: false,
        link: { openOnClick: false, autolink: true, protocols: ["http", "https", "mailto", "tel"], HTMLAttributes: { rel: "noopener noreferrer" } },
      }),
      Image.configure({ inline: false }),
    ],
    content: value || "",
    editorProps: { attributes: { "aria-label": label, role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  const e = editor;
  const state = e
    ? {
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        underline: e.isActive("underline"),
        h2: e.isActive("heading", { level: 2 }),
        h3: e.isActive("heading", { level: 3 }),
        bullet: e.isActive("bulletList"),
        ordered: e.isActive("orderedList"),
        quote: e.isActive("blockquote"),
        link: e.isActive("link"),
      }
    : null;

  if (!editor || !state) return <div className="adm-rte adm-rte-content"><div className="adm-muted" style={{ padding: 12 }}>載入編輯器…</div></div>;

  const btn = (key: keyof NonNullable<typeof state> | null, text: string, title: string, run: () => void) => (
    <button type="button" title={title} aria-label={title} aria-pressed={key ? state[key] : undefined} onMouseDown={(e) => e.preventDefault()} onClick={run}>
      {text}
    </button>
  );

  return (
    <div className="adm-rte">
      <div className="adm-rte-toolbar" role="toolbar" aria-label={`${label}格式工具`}>
        {btn("bold", "B", "粗體", () => editor.chain().focus().toggleBold().run())}
        {btn("italic", "I", "斜體", () => editor.chain().focus().toggleItalic().run())}
        {btn("underline", "U", "底線", () => editor.chain().focus().toggleUnderline().run())}
        {btn("h2", "H2", "大標題", () => editor.chain().focus().toggleHeading({ level: 2 }).run())}
        {btn("h3", "H3", "小標題", () => editor.chain().focus().toggleHeading({ level: 3 }).run())}
        {btn("bullet", "• 清單", "項目清單", () => editor.chain().focus().toggleBulletList().run())}
        {btn("ordered", "1. 清單", "編號清單", () => editor.chain().focus().toggleOrderedList().run())}
        {btn("quote", "❝", "引言", () => editor.chain().focus().toggleBlockquote().run())}
        {btn("link", "🔗 連結", "插入或移除連結", () => {
          if (editor.isActive("link")) {
            editor.chain().focus().unsetLink().run();
            return;
          }
          const url = window.prompt("請輸入連結網址（https://… 或 /contact）");
          if (!url) return;
          if (!/^(https?:\/\/|mailto:|tel:|\/)/.test(url)) {
            window.alert("連結需以 https://、mailto:、tel: 或 / 開頭");
            return;
          }
          editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
        })}
        {btn(null, "🖼 圖片", "插入圖片", () => setPicker(true))}
        {btn(null, "—", "分隔線", () => editor.chain().focus().setHorizontalRule().run())}
        {btn(null, "↶", "復原", () => editor.chain().focus().undo().run())}
        {btn(null, "↷", "重做", () => editor.chain().focus().redo().run())}
      </div>
      <div className="adm-rte-content">
        <EditorContent editor={editor} />
      </div>
      <MediaPicker
        open={picker}
        onClose={() => setPicker(false)}
        onPick={(m) => {
          setPicker(false);
          editor.chain().focus().setImage({ src: m.url, alt: m.alt || "" }).run();
        }}
      />
    </div>
  );
}
