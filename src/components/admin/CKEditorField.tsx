"use client";

import React, { useMemo } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  Essentials,
  Paragraph,
  Heading,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Link,
  List,
  Alignment,
  BlockQuote,
  Table,
  TableToolbar,
  TableProperties,
  TableCellProperties,
  Image,
  ImageCaption,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  ImageInsert,
  ImageResize,
  HorizontalLine,
  SourceEditing,
  Undo,
  Indent,
  IndentBlock,
  Autoformat,
  PasteFromOffice,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";
import { uploadImageFile } from "@/lib/mediaUpload";

export interface CKEditorFieldProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  uploadCategory?: string;
}

class S3UploadAdapter {
  private loader: any;
  private category: string;

  constructor(loader: any, category: string) {
    this.loader = loader;
    this.category = category;
  }

  async upload() {
    const file: File = await this.loader.file;
    const uploaded = await uploadImageFile(file, { category: this.category });
    return {
      default: uploaded.url,
    };
  }

  abort() {}
}

export default function CKEditorField({
  value,
  onChange,
  placeholder = "Write rich content here...",
  minHeight = 220,
  uploadCategory = "resort",
}: CKEditorFieldProps) {
  const editorConfig = useMemo(
    () => ({
      licenseKey: "GPL",
      plugins: [
        Essentials,
        Paragraph,
        Heading,
        Bold,
        Italic,
        Underline,
        Strikethrough,
        Link,
        List,
        Alignment,
        BlockQuote,
        Table,
        TableToolbar,
        TableProperties,
        TableCellProperties,
        Image,
        ImageCaption,
        ImageStyle,
        ImageToolbar,
        ImageUpload,
        ImageInsert,
        ImageResize,
        HorizontalLine,
        SourceEditing,
        Undo,
        Indent,
        IndentBlock,
        Autoformat,
        PasteFromOffice,
      ],
      toolbar: {
        items: [
          "undo",
          "redo",
          "|",
          "heading",
          "|",
          "bold",
          "italic",
          "underline",
          "strikethrough",
          "|",
          "alignment",
          "|",
          "bulletedList",
          "numberedList",
          "outdent",
          "indent",
          "|",
          "link",
          "insertImage",
          "insertTable",
          "blockQuote",
          "horizontalLine",
          "|",
          "sourceEditing",
        ],
        shouldNotGroupWhenFull: true,
      },
      heading: {
        options: [
          { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
          { model: "heading2", view: "h2", title: "Heading 2", class: "ck-heading_heading2" },
          { model: "heading3", view: "h3", title: "Heading 3", class: "ck-heading_heading3" },
          { model: "heading4", view: "h4", title: "Heading 4", class: "ck-heading_heading4" },
        ],
      },
      image: {
        toolbar: [
          "imageStyle:inline",
          "imageStyle:block",
          "imageStyle:side",
          "|",
          "toggleImageCaption",
          "imageTextAlternative",
        ],
      },
      table: {
        contentToolbar: [
          "tableColumn",
          "tableRow",
          "mergeTableCells",
          "tableProperties",
          "tableCellProperties",
        ],
      },
      link: {
        addTargetToExternalLinks: true,
        defaultProtocol: "https://",
      },
      placeholder,
    }),
    [placeholder]
  );

  return (
    <div
      className="royalgrandin-ckeditor border border-border rounded-lg overflow-hidden bg-white"
      style={{ ["--ck-min-height" as any]: `${minHeight}px` }}
    >
      <style>{`
        .royalgrandin-ckeditor .ck-editor__editable_inline {
          min-height: ${minHeight}px;
          max-height: 520px;
          font-size: 0.875rem;
          line-height: 1.65;
          color: #1c1917;
        }
        .royalgrandin-ckeditor .ck.ck-toolbar {
          border-top: none !important;
          border-left: none !important;
          border-right: none !important;
          background: #faf8f5 !important;
        }
        .royalgrandin-ckeditor .ck.ck-editor__main > .ck-editor__editable {
          border: none !important;
          box-shadow: none !important;
        }
      `}</style>
      <CKEditor
        editor={ClassicEditor}
        config={editorConfig as any}
        data={value || ""}
        onReady={(editor) => {
          const fileRepo = editor.plugins.get("FileRepository") as any;
          fileRepo.createUploadAdapter = (loader: any) =>
            new S3UploadAdapter(loader, uploadCategory);
        }}
        onChange={(_event, editor) => {
          const data = editor.getData();
          onChange(data);
        }}
      />
    </div>
  );
}
