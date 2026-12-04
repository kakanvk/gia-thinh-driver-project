"use client"

import * as React from "react"
import type { Value } from "platejs"
import { ImageIcon } from "lucide-react"
import { CaptionPlugin } from "@platejs/caption/react"
import { ImagePlugin } from "@platejs/media/react"
import { KEYS } from "platejs"
import { Plate, useEditorRef, usePlateEditor } from "platejs/react"

import { MediaPicker } from "@/components/admin/media/media-picker"
import {
  EditorFixedToolbar,
  EditorFloatingToolbar,
} from "@/components/editor/editor-toolbar"
import { AlignKit } from "@/components/editor/plugins/align-kit"
import { AutoformatKit } from "@/components/editor/plugins/autoformat-kit"
import { BasicNodesKit } from "@/components/editor/plugins/basic-nodes-kit"
import { FontKit } from "@/components/editor/plugins/font-kit"
import { LineHeightKit } from "@/components/editor/plugins/line-height-kit"
import { LinkKit } from "@/components/editor/plugins/link-kit"
import { ListKit } from "@/components/editor/plugins/list-kit"
import { TableKit } from "@/components/editor/plugins/table-kit"
import { PostImageElement } from "@/components/post-image-element"
import { Editor, EditorContainer } from "@/components/ui/editor"
import { ToolbarButton } from "@/components/ui/toolbar"
import type { MediaItem } from "@/lib/admin/types"
import { cn } from "@/lib/utils"

const EMPTY_VALUE: Value = [{ type: "p", children: [{ text: "" }] }]

// Ảnh trong nội dung chỉ lấy từ kho media (backend từ chối data: URL và
// kiểm mediaId tồn tại khi lưu bài)
function ImageInsertButton() {
  const editor = useEditorRef()
  const [open, setOpen] = React.useState(false)

  function insertImage(media: MediaItem) {
    editor.tf.insertNodes(
      [
        {
          type: KEYS.img,
          url: media.url,
          mediaId: media.id,
          caption: [{ text: "" }],
          children: [{ text: "" }],
        },
        { type: "p", children: [{ text: "" }] },
      ] as never,
      { select: true }
    )
  }

  return (
    <>
      <ToolbarButton
        aria-label="Chèn ảnh"
        tooltip="Chèn ảnh"
        onClick={() => setOpen(true)}
      >
        <ImageIcon />
      </ToolbarButton>
      <MediaPicker
        open={open}
        onOpenChange={setOpen}
        kind="image"
        title="Chèn ảnh vào bài viết"
        onSelect={insertImage}
      />
    </>
  )
}

type AdminPostEditorProps = {
  value: Value
  onChange: (value: Value) => void
  invalid?: boolean
}

export function AdminPostEditor({
  value,
  onChange,
  invalid = false,
}: AdminPostEditorProps) {
  // Giá trị editor phát ra gần nhất: value khác nó nghĩa là form đặt lại từ ngoài
  const emitted = React.useRef<Value>(value)
  const editor = usePlateEditor({
    plugins: [
      ...BasicNodesKit,
      ...AlignKit,
      ...ListKit,
      ...FontKit,
      ...LineHeightKit,
      ...LinkKit,
      ...TableKit,
      ...AutoformatKit,
      ImagePlugin.withComponent(PostImageElement),
      CaptionPlugin.configure({
        options: { query: { allow: [KEYS.img] } },
      }),
    ],
    value: value.length > 0 ? value : EMPTY_VALUE,
  })

  React.useEffect(() => {
    if (value === emitted.current) return
    emitted.current = value
    editor.tf.setValue(value.length > 0 ? value : EMPTY_VALUE)
  }, [editor, value])

  return (
    <div
      data-invalid={invalid}
      className={cn(
        "overflow-hidden rounded-md border border-input bg-background focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
        invalid && "border-destructive ring-3 ring-destructive/20"
      )}
    >
      <Plate
        editor={editor}
        onValueChange={({ value: next }) => {
          emitted.current = next
          onChange(next)
        }}
      >
        <EditorFixedToolbar imageButton={<ImageInsertButton />} />
        <EditorContainer className="max-h-140 min-h-80">
          <Editor
            variant="none"
            aria-invalid={invalid}
            aria-describedby={invalid ? "post-content-error" : undefined}
            placeholder="Bắt đầu viết nội dung bài viết..."
            className="min-h-80 px-4 py-3 text-[13px] leading-6"
          />
        </EditorContainer>
        <EditorFloatingToolbar />
      </Plate>
    </div>
  )
}
