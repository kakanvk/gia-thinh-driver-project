'use client';

import * as React from 'react';

import { insertImage } from '@platejs/media';
import { ImageIcon, LinkIcon, UploadIcon } from 'lucide-react';
import { useEditorRef } from 'platejs/react';
import { toast } from 'sonner';

import { Button } from '@/@common/@shadcn-ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/@common/@shadcn-ui/dropdown-menu';
import { Input } from '@/@common/@shadcn-ui/input';

import {
  ToolbarSplitButton,
  ToolbarSplitButtonPrimary,
  ToolbarSplitButtonSecondary,
} from './toolbar';

const ACCEPTED_IMAGE_TYPES = [
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/webp',
];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(reader.error ?? new Error('Không thể đọc ảnh.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

function isValidImageUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ImageUploadToolbarButton() {
  const editor = useEditorRef();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [imageUrl, setImageUrl] = React.useState('');

  const openFilePicker = () => inputRef.current?.click();

  const handleFile = async (file?: File) => {
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error('Chỉ hỗ trợ ảnh JPEG, PNG, WebP hoặc GIF.');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error('Ảnh không được vượt quá 2 MB.');
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      insertImage(editor, dataUrl, { select: true });
      editor.tf.focus();
      toast.success('Đã chèn ảnh vào nội dung.');
    } catch {
      toast.error('Không thể đọc ảnh đã chọn.');
    }
  };

  const handleInsertUrl = () => {
    const normalizedUrl = imageUrl.trim();

    if (!isValidImageUrl(normalizedUrl)) {
      toast.error('Vui lòng nhập URL ảnh http hoặc https hợp lệ.');
      return;
    }

    insertImage(editor, normalizedUrl, { select: true });
    setDialogOpen(false);
    setImageUrl('');
    editor.tf.focus();
  };

  return (
    <>
      <ToolbarSplitButton
        pressed={menuOpen}
        tooltip="Chèn ảnh"
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setMenuOpen(true);
          }
        }}
      >
        <ToolbarSplitButtonPrimary onClick={openFilePicker}>
          <ImageIcon />
        </ToolbarSplitButtonPrimary>

        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen} modal={false}>
          <DropdownMenuTrigger asChild>
            <ToolbarSplitButtonSecondary />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" alignOffset={-32}>
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={openFilePicker}>
                <UploadIcon />
                Tải từ máy tính
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setDialogOpen(true)}>
                <LinkIcon />
                Chèn bằng URL
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </ToolbarSplitButton>

      <input
        ref={inputRef}
        className="hidden"
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        type="file"
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              handleInsertUrl();
            }}
          >
            <DialogHeader>
              <DialogTitle>Chèn ảnh bằng URL</DialogTitle>
              <DialogDescription>
                Nhập đường dẫn công khai đến ảnh cần chèn vào nội dung.
              </DialogDescription>
            </DialogHeader>
            <Input
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="https://example.com/image.png"
              type="url"
              autoFocus
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Hủy
              </Button>
              <Button type="submit">Chèn ảnh</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
