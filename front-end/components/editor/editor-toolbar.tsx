'use client';

import * as React from 'react';

import type { TElement } from 'platejs';

import {
  Baseline,
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Highlighter,
  Italic,
  Keyboard,
  Minus,
  PaintBucket,
  Pilcrow,
  Quote,
  Redo2,
  Strikethrough,
  Subscript,
  Superscript,
  Underline,
  Undo2,
} from 'lucide-react';
import { KEYS } from 'platejs';
import {
  useEditorRef,
  useEditorSelector,
  useSelectionFragmentProp,
} from 'platejs/react';

import { AlignToolbarButton } from '@/components/ui/align-toolbar-button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FixedToolbar } from '@/components/ui/fixed-toolbar';
import { FloatingToolbar } from '@/components/ui/floating-toolbar';
import { FontColorToolbarButton } from '@/components/ui/font-color-toolbar-button';
import { FontSizeToolbarButton } from '@/components/ui/font-size-toolbar-button';
import {
  IndentToolbarButton,
  OutdentToolbarButton,
} from '@/components/ui/indent-toolbar-button';
import { LineHeightToolbarButton } from '@/components/ui/line-height-toolbar-button';
import { LinkToolbarButton } from '@/components/ui/link-toolbar-button';
import {
  BulletedListToolbarButton,
  NumberedListToolbarButton,
  TodoListToolbarButton,
} from '@/components/ui/list-toolbar-button';
import { MarkToolbarButton } from '@/components/ui/mark-toolbar-button';
import { TableToolbarButton } from '@/components/ui/table-toolbar-button';
import {
  ToolbarButton,
  ToolbarGroup,
  ToolbarMenuGroup,
} from '@/components/ui/toolbar';

const blockItems = [
  { icon: Pilcrow, label: 'Đoạn văn', value: KEYS.p },
  { icon: Heading1, label: 'Tiêu đề 1', value: 'h1' },
  { icon: Heading2, label: 'Tiêu đề 2', value: 'h2' },
  { icon: Heading3, label: 'Tiêu đề 3', value: 'h3' },
  { icon: Heading4, label: 'Tiêu đề 4', value: 'h4' },
  { icon: Heading5, label: 'Tiêu đề 5', value: 'h5' },
  { icon: Heading6, label: 'Tiêu đề 6', value: 'h6' },
  { icon: Quote, label: 'Trích dẫn', value: KEYS.blockquote },
] as const;

function BlockTypeToolbarButton() {
  const editor = useEditorRef();
  const [open, setOpen] = React.useState(false);
  const value = useSelectionFragmentProp({
    defaultValue: KEYS.p,
    getProp: (node) => (node as TElement).type,
  });
  const selectedItem =
    blockItems.find((item) => item.value === value) ?? blockItems[0];
  const SelectedIcon = selectedItem.icon;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger
        render={
          <ToolbarButton
            className="min-w-[132px]"
            pressed={open}
            tooltip="Kiểu khối"
            isDropdown
          >
            <SelectedIcon />
            <span>{selectedItem.label}</span>
          </ToolbarButton>
        }
      />
      <DropdownMenuContent align="start" className="min-w-48">
        <ToolbarMenuGroup
          label="Chuyển thành"
          value={value ?? KEYS.p}
          onValueChange={(type) => {
            editor.tf.setNodes({ type });
          }}
        >
          {blockItems.map(({ icon: Icon, label, value: itemValue }) => (
            <DropdownMenuRadioItem key={itemValue} value={itemValue}>
              <Icon />
              {label}
            </DropdownMenuRadioItem>
          ))}
        </ToolbarMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UndoToolbarButton() {
  const editor = useEditorRef();
  const disabled = useEditorSelector(
    (currentEditor) => currentEditor.history.undos.length === 0,
    []
  );

  return (
    <ToolbarButton
      disabled={disabled}
      tooltip="Hoàn tác (Ctrl+Z)"
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => editor.undo()}
    >
      <Undo2 />
    </ToolbarButton>
  );
}

function RedoToolbarButton() {
  const editor = useEditorRef();
  const disabled = useEditorSelector(
    (currentEditor) => currentEditor.history.redos.length === 0,
    []
  );

  return (
    <ToolbarButton
      disabled={disabled}
      tooltip="Làm lại (Ctrl+Shift+Z)"
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => editor.redo()}
    >
      <Redo2 />
    </ToolbarButton>
  );
}

function DividerToolbarButton() {
  const editor = useEditorRef();

  return (
    <ToolbarButton
      tooltip="Chèn đường phân cách"
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => {
        editor.tf.insertNodes([
          { type: KEYS.hr, children: [{ text: '' }] },
          { type: KEYS.p, children: [{ text: '' }] },
        ]);
        editor.tf.focus();
      }}
    >
      <Minus />
    </ToolbarButton>
  );
}

function CoreMarkButtons() {
  return (
    <>
      <MarkToolbarButton nodeType="bold" tooltip="In đậm (Ctrl+B)">
        <Bold />
      </MarkToolbarButton>
      <MarkToolbarButton nodeType="italic" tooltip="In nghiêng (Ctrl+I)">
        <Italic />
      </MarkToolbarButton>
      <MarkToolbarButton nodeType="underline" tooltip="Gạch chân (Ctrl+U)">
        <Underline />
      </MarkToolbarButton>
      <MarkToolbarButton nodeType="strikethrough" tooltip="Gạch ngang">
        <Strikethrough />
      </MarkToolbarButton>
      <MarkToolbarButton nodeType="code" tooltip="Mã nội tuyến (Ctrl+E)">
        <Code />
      </MarkToolbarButton>
      <MarkToolbarButton nodeType="highlight" tooltip="Tô sáng">
        <Highlighter />
      </MarkToolbarButton>
    </>
  );
}

export function EditorFixedToolbar({
  imageButton,
}: {
  imageButton?: React.ReactNode;
}) {
  return (
    <FixedToolbar className="flex-wrap justify-start gap-y-1">
      <ToolbarGroup>
        <UndoToolbarButton />
        <RedoToolbarButton />
      </ToolbarGroup>
      <ToolbarGroup>
        <BlockTypeToolbarButton />
        <FontSizeToolbarButton />
      </ToolbarGroup>
      <ToolbarGroup>
        <CoreMarkButtons />
        <MarkToolbarButton nodeType="subscript" tooltip="Chỉ số dưới">
          <Subscript />
        </MarkToolbarButton>
        <MarkToolbarButton nodeType="superscript" tooltip="Chỉ số trên">
          <Superscript />
        </MarkToolbarButton>
        <MarkToolbarButton nodeType="kbd" tooltip="Phím bàn phím">
          <Keyboard />
        </MarkToolbarButton>
      </ToolbarGroup>
      <ToolbarGroup>
        <FontColorToolbarButton nodeType="color" tooltip="Màu chữ">
          <Baseline />
        </FontColorToolbarButton>
        <FontColorToolbarButton nodeType="backgroundColor" tooltip="Màu nền chữ">
          <PaintBucket />
        </FontColorToolbarButton>
      </ToolbarGroup>
      <ToolbarGroup>
        <AlignToolbarButton />
        <LineHeightToolbarButton />
        <OutdentToolbarButton />
        <IndentToolbarButton />
      </ToolbarGroup>
      <ToolbarGroup>
        <BulletedListToolbarButton />
        <NumberedListToolbarButton />
        <TodoListToolbarButton />
      </ToolbarGroup>
      <ToolbarGroup>
        <LinkToolbarButton />
        {imageButton}
        <DividerToolbarButton />
        <TableToolbarButton />
      </ToolbarGroup>
    </FixedToolbar>
  );
}

export function EditorFloatingToolbar() {
  return (
    <FloatingToolbar>
      <CoreMarkButtons />
      <LinkToolbarButton />
    </FloatingToolbar>
  );
}
