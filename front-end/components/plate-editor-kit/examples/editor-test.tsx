import type { Value } from "platejs";
import { RotateCcw } from "lucide-react";
import { Plate, usePlateEditor } from "platejs/react";
import { toast } from "sonner";

import { AlignKit } from "@/@common/@components/editor/plugins/align-kit";
import { AutoformatKit } from "@/@common/@components/editor/plugins/autoformat-kit";
import { BasicNodesKit } from "@/@common/@components/editor/plugins/basic-nodes-kit";
import { FontKit } from "@/@common/@components/editor/plugins/font-kit";
import { ImageKit } from "@/@common/@components/editor/plugins/image-kit";
import { LineHeightKit } from "@/@common/@components/editor/plugins/line-height-kit";
import { LinkKit } from "@/@common/@components/editor/plugins/link-kit";
import { ListKit } from "@/@common/@components/editor/plugins/list-kit";
import { TableKit } from "@/@common/@components/editor/plugins/table-kit";
import { Button } from "@/@common/@shadcn-ui/button";
import { Editor, EditorContainer } from "@/@common/@shadcn-ui/plate-editor/editor";

import {
  EditorFixedToolbar,
  EditorFloatingToolbar,
} from "./editor-test-toolbar";

const STORAGE_KEY = "plate-editor-test";

const initialValue: Value = [
  {
    type: "h1",
    children: [{ text: "Plate Editor Playground" }],
  },
  {
    type: "p",
    children: [
      { text: "Đây là trang thử nghiệm " },
      { text: "Plate editor", bold: true },
      {
        text: ". Hãy chọn văn bản và thử các công cụ định dạng, danh sách, liên kết và bảng.",
      },
    ],
  },
  {
    type: "blockquote",
    children: [{ text: "Nội dung được tự động lưu vào localStorage." }],
  },
  {
    type: "p",
    children: [
      {
        text: "Gõ #, >, -, 1. hoặc [] ở đầu dòng để thử Markdown shortcuts và autoformat.",
      },
    ],
  },
];

let storageWarningShown = false;

function saveStoredValue(value: Value) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    storageWarningShown = false;
  } catch {
    if (!storageWarningShown) {
      toast.error("Không thể lưu nội dung: dung lượng localStorage đã đầy.");
      storageWarningShown = true;
    }
  }
}

function loadStoredValue(): Value {
  try {
    const savedValue = localStorage.getItem(STORAGE_KEY);

    if (!savedValue) return initialValue;

    const parsedValue: unknown = JSON.parse(savedValue);
    return Array.isArray(parsedValue) ? (parsedValue as Value) : initialValue;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return initialValue;
  }
}

export default function EditorTestPage() {
  const editor = usePlateEditor({
    plugins: [
      ...BasicNodesKit,
      ...AlignKit,
      ...ListKit,
      ...FontKit,
      ...ImageKit,
      ...LineHeightKit,
      ...LinkKit,
      ...TableKit,
      ...AutoformatKit,
    ],
    value: () => loadStoredValue(),
  });

  const handleReset = () => {
    editor.tf.setValue(initialValue);
    saveStoredValue(initialValue);
    editor.tf.focus();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Plate Editor Playground</h1>
          <p className="text-sm text-muted-foreground">
            Bộ editor thử nghiệm dùng feature kits và component chính thức của
            Plate.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleReset}>
          <RotateCcw />
          Đặt lại nội dung
        </Button>
      </div>

      <div className="overflow-hidden rounded-md border bg-background">
          <Plate
            editor={editor}
            onValueChange={({ value: nextValue }) => {
              saveStoredValue(nextValue);
            }}
          >
            <EditorFixedToolbar />
            <EditorContainer className="min-h-[520px] max-h-[calc(100vh-230px)]">
              <Editor
                variant="none"
                className="min-h-[520px] px-8 py-6"
                placeholder="Nhập nội dung để bắt đầu..."
              />
            </EditorContainer>
            <EditorFloatingToolbar />
          </Plate>
      </div>
    </div>
  );
}
