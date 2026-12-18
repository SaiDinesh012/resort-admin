"use client";

import dynamic from "next/dynamic";
import type { CKEditorFieldProps } from "@/components/admin/CKEditorField";

const DynamicCKEditor = dynamic(() => import("@/components/admin/CKEditorField"), {
  ssr: false,
  loading: () => (
    <div className="border border-border rounded-lg bg-background/60 p-4 text-xs text-warm-gray min-h-[180px] flex items-center justify-center">
      Loading Rich Text Editor (CKEditor 5)...
    </div>
  ),
});

export function RichTextEditor(props: CKEditorFieldProps) {
  return <DynamicCKEditor {...props} />;
}
