import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect } from 'react';

function TipTapEditor({ content = '', onChange }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: content || '<p></p>',
    onUpdate: ({ editor }) => {
      if (onChange) onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content || '<p></p>');
    }
  }, [content, editor]);

  if (!editor) return null;

  return (
    <div className="tiptap-wrap">
      <div className="tiptap-toolbar mb-2 d-flex flex-wrap gap-1">
        <button type="button" className={`btn btn-sm ${editor.isActive('bold') ? 'btn-gold' : 'btn-outline-gold'}`}
          onClick={() => editor.chain().focus().toggleBold().run()}>B</button>
        <button type="button" className={`btn btn-sm ${editor.isActive('italic') ? 'btn-gold' : 'btn-outline-gold'}`}
          onClick={() => editor.chain().focus().toggleItalic().run()}><em>I</em></button>
        <button type="button" className={`btn btn-sm ${editor.isActive('heading', { level: 2 }) ? 'btn-gold' : 'btn-outline-gold'}`}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
        <button type="button" className={`btn btn-sm ${editor.isActive('bulletList') ? 'btn-gold' : 'btn-outline-gold'}`}
          onClick={() => editor.chain().focus().toggleBulletList().run()}>• Lista</button>
        <button type="button" className="btn btn-sm btn-outline-gold"
          onClick={() => editor.chain().focus().undo().run()}>↩</button>
      </div>
      <div
        className="tiptap-editor form-control p-2"
        style={{ minHeight: 120, background: '#1c1c20', border: '1px solid #2a2a2e', borderRadius: 8 }}
        onClick={() => editor.chain().focus().run()}
      >
        <EditorContent editor={editor} />
      </div>
      <style>{`
        .tiptap-editor .ProseMirror { outline: none; min-height: 100px; color: #f5f5f5; }
        .tiptap-editor .ProseMirror p { margin: 0.4em 0; }
        .tiptap-editor .ProseMirror ul { padding-left: 1.2rem; }
      `}</style>
    </div>
  );
}

export default TipTapEditor;
