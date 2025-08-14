import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  Link, 
  Image,
  Quote,
  Code,
  AlignLeft,
  AlignCenter,
  AlignRight
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function RichTextEditor({ 
  value, 
  onChange, 
  placeholder = "Tulis konten di sini...",
  className = ""
}: RichTextEditorProps) {
  const [content, setContent] = useState(value);

  useEffect(() => {
    setContent(value);
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    onChange(newContent);
  };

  const insertText = (before: string, after: string = "") => {
    const textarea = document.querySelector('[data-rich-text-editor]') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    
    const newText = content.substring(0, start) + before + selectedText + after + content.substring(end);
    
    setContent(newText);
    onChange(newText);
    
    // Restore focus and selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
    }, 0);
  };

  const toolbar = [
    { icon: Bold, action: () => insertText("**", "**"), title: "Bold" },
    { icon: Italic, action: () => insertText("*", "*"), title: "Italic" },
    { icon: Underline, action: () => insertText("<u>", "</u>"), title: "Underline" },
    { icon: Quote, action: () => insertText("> "), title: "Quote" },
    { icon: Code, action: () => insertText("`", "`"), title: "Code" },
    { icon: List, action: () => insertText("- "), title: "Bullet List" },
    { icon: ListOrdered, action: () => insertText("1. "), title: "Numbered List" },
    { icon: Link, action: () => insertText("[", "](url)"), title: "Link" },
    { icon: Image, action: () => insertText("![alt](", ")"), title: "Image" },
  ];

  return (
    <div className={`border border-slate-300 rounded-lg ${className}`}>
      {/* Toolbar */}
      <div className="border-b border-slate-300 p-3 bg-slate-50 flex flex-wrap gap-1">
        {toolbar.map((tool, index) => (
          <Button
            key={index}
            type="button"
            variant="ghost"
            size="sm"
            onClick={tool.action}
            title={tool.title}
            className="h-8 w-8 p-0"
          >
            <tool.icon className="h-4 w-4" />
          </Button>
        ))}
      </div>
      
      {/* Editor */}
      <textarea
        data-rich-text-editor
        value={content}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full p-4 border-0 rounded-b-lg focus:ring-0 focus:outline-none resize-none"
        rows={12}
        style={{ minHeight: "200px" }}
      />
      
      {/* Footer */}
      <div className="border-t border-slate-300 p-2 bg-slate-50 text-xs text-slate-500 flex justify-between">
        <span>Mendukung Markdown syntax</span>
        <span>{content.length} karakter</span>
      </div>
    </div>
  );
}
