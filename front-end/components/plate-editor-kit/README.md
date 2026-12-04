# Plate Editor Kit

Gói mang đi (portable) chứa **toàn bộ cấu hình Plate editor** đang dùng trong `365Trade.admin`, giữ **nguyên cấu trúc đường dẫn** để import không phải sửa gì khi copy sang project khác.

- Framework: [Plate](https://platejs.org) (nền tảng Slate) — bản `platejs@53`
- Style: Tailwind CSS v4 + shadcn/ui (style `new-york`, base color `slate`, icon `lucide`)
- Gồm: plugin kits (business config) + component node/toolbar + các primitive shadcn/phụ thuộc tối thiểu

---

## 1. Nội dung gói

```
plate-editor-kit/
├── README.md
├── styles/
│   └── plate-theme.css                         # token CSS cần cho editor
├── examples/
│   ├── editor-test.tsx                         # ví dụ lắp ráp editor
│   └── editor-test-toolbar.tsx                 # ví dụ toolbar (fixed + floating)
└── src/                                        # ❗ copy nguyên cây này vào src/ của project đích
    ├── @common/
    │   ├── @components/editor/plugins/         # 21 file "kit" cấu hình plugin Plate
    │   │   ├── align-kit.tsx / align-base-kit.tsx
    │   │   ├── autoformat-kit.tsx
    │   │   ├── basic-nodes-kit.tsx (+ basic-blocks-*, basic-marks-*)
    │   │   ├── font-kit.tsx / font-base-kit.tsx
    │   │   ├── image-kit.tsx
    │   │   ├── indent-kit.tsx / indent-base-kit.tsx
    │   │   ├── line-height-kit.tsx / line-height-base-kit.tsx
    │   │   ├── link-kit.tsx / link-base-kit.tsx
    │   │   ├── list-kit.tsx / list-base-kit.tsx
    │   │   └── table-kit.tsx / table-base-kit.tsx
    │   └── @shadcn-ui/
    │       ├── plate-editor/                   # 43 file UI node + toolbar của Plate
    │       ├── button.tsx
    │       ├── checkbox.tsx
    │       ├── dropdown-menu.tsx
    │       ├── input.tsx
    │       ├── popover.tsx
    │       ├── separator.tsx
    │       └── tooltip.tsx
    ├── components/ui/
    │   └── dialog.tsx                          # dùng bởi image-upload-toolbar-button
    └── lib/
        ├── utils.ts                            # cn()
        └── suggestion.ts                       # inlineSuggestionVariants
```

> **Quan trọng:** đọc mục 7 để hiểu vì sao phải giữ đúng các đường dẫn `@common/...` và `components/ui/dialog.tsx`.

---

## 2. Cách tích hợp (5 bước)

### Bước 1 — Copy file
Copy **toàn bộ nội dung thư mục `src/`** của gói vào `src/` của project đích (giữ nguyên cây):

```
plate-editor-kit/src/@common/...   ➜   <project>/src/@common/...
plate-editor-kit/src/components/ui/dialog.tsx ➜ <project>/src/components/ui/dialog.tsx
plate-editor-kit/src/lib/...        ➜   <project>/src/lib/...
```

Nếu project đích đã có `src/lib/utils.ts` (`cn`) hoặc `button.tsx`, `dropdown-menu.tsx`... thì có thể **bỏ qua** các file trùng và chỉ giữ những file còn thiếu.

### Bước 2 — Cấu hình path alias
Code dùng alias `@/*` trỏ về `src/*`. Thêm vào `tsconfig` của project đích:

```jsonc
// tsconfig.app.json (hoặc tsconfig.json)
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] }
  }
}
```

Và trong bundler (Vite):

```ts
// vite.config.ts
import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
});
```

### Bước 3 — Cài dependencies
Xem danh sách đầy đủ ở mục 3.

### Bước 4 — Thêm CSS token
Copy nội dung `styles/plate-theme.css` vào file CSS toàn cục (nơi có `@import "tailwindcss"`).

### Bước 5 — Dùng editor
Tham khảo `examples/editor-test.tsx`. Tóm tắt:

```tsx
import { Plate, usePlateEditor } from 'platejs/react';

import { AlignKit } from '@/@common/@components/editor/plugins/align-kit';
import { AutoformatKit } from '@/@common/@components/editor/plugins/autoformat-kit';
import { BasicNodesKit } from '@/@common/@components/editor/plugins/basic-nodes-kit';
import { FontKit } from '@/@common/@components/editor/plugins/font-kit';
import { ImageKit } from '@/@common/@components/editor/plugins/image-kit';
import { LineHeightKit } from '@/@common/@components/editor/plugins/line-height-kit';
import { LinkKit } from '@/@common/@components/editor/plugins/link-kit';
import { ListKit } from '@/@common/@components/editor/plugins/list-kit';
import { TableKit } from '@/@common/@components/editor/plugins/table-kit';
import { Editor, EditorContainer } from '@/@common/@shadcn-ui/plate-editor/editor';

const editor = usePlateEditor({
  plugins: [
    ...BasicNodesKit, ...AlignKit, ...ListKit, ...FontKit,
    ...ImageKit, ...LineHeightKit, ...LinkKit, ...TableKit, ...AutoformatKit,
  ],
});

<Plate editor={editor}>
  <EditorContainer>
    <Editor variant="none" placeholder="Nhập nội dung..." />
  </EditorContainer>
</Plate>
```

---

## 3. Dependencies cần cài

```bash
npm install \
  platejs@^53.3.7 \
  @platejs/basic-nodes@^53.0.0 \
  @platejs/basic-styles@^53.0.0 \
  @platejs/caption@^53.0.0 \
  @platejs/code-block@^53.0.0 \
  @platejs/dnd@^53.0.0 \
  @platejs/floating@^53.0.0 \
  @platejs/indent@^53.0.0 \
  @platejs/link@^53.3.5 \
  @platejs/list@^53.1.3 \
  @platejs/media@^53.1.4 \
  @platejs/resizable@^53.0.0 \
  @platejs/selection@^53.1.6 \
  @platejs/table@^53.0.9 \
  @udecode/cn@^52.3.4 \
  @dnd-kit/core@^6.3.1 @dnd-kit/modifiers@^9.0.0 @dnd-kit/sortable@^10.0.0 @dnd-kit/utilities@^3.2.2 \
  radix-ui@^1.6.0 \
  @radix-ui/react-slot@^1.2.4 @radix-ui/react-separator@^1.1.8 \
  @radix-ui/react-tooltip@^1.2.8 @radix-ui/react-dialog@^1.1.15 @radix-ui/react-dropdown-menu@^2.1.16 \
  class-variance-authority@^0.7.1 clsx@^2.1.1 tailwind-merge@^3.4.0 \
  lucide-react@^0.553.0 sonner@^2.0.7 lodash@^4.18.1

npm install -D @types/lodash@^4.17.25
```

Bắt buộc project phải có sẵn:
- `react@^19` + `react-dom@^19`
- `tailwindcss@^4` (+ plugin Vite `@tailwindcss/vite`)

| Nhóm | Vì sao cần |
|------|-----------|
| `platejs`, `@platejs/*` | Lõi editor + các plugin |
| `@udecode/cn` | helper `createPrimitiveComponent`, `useComposedRef` |
| `@dnd-kit/*` | peer của `@platejs/dnd` (kéo thả block/ảnh) |
| `radix-ui`, `@radix-ui/react-*` | primitive của checkbox/dropdown/popover/tooltip/dialog/separator |
| `class-variance-authority`, `clsx`, `tailwind-merge` | `cva` + `cn()` |
| `lucide-react` | icon |
| `sonner` | toast (image-kit, image-upload) |
| `lodash` | `debounce` trong font-color-toolbar-button |

---

## 4. CSS Theme

Nội dung `styles/plate-theme.css` (bổ sung vào CSS gốc):

```css
@import "tailwindcss";

@theme inline {
  --color-highlight: var(--highlight);
  /* tuỳ chọn: token "brand" mà editor có tham chiếu (bg-brand, ring-brand, caret-brand...) */
  --color-brand: var(--brand);
}

:root {
  /* dùng đúng giá trị của 365Trade.admin */
  --highlight: oklch(0.852 0.199 91.936);
  /* tuỳ chọn: chỉ đặt nếu muốn các class bg-brand/caret-brand có màu */
  --brand: oklch(0.62 0.19 259);
}

.dark {
  --highlight: oklch(0.852 0.199 91.936);
  --brand: oklch(0.62 0.19 259);
}
```

Ghi chú:
- `--highlight` / `--color-highlight`: bắt buộc (highlight-node, nav-target dùng).
- `--brand` / `--color-brand`: **trong project gốc không định nghĩa**, nên các class `bg-brand/25`, `caret-brand`, `ring-brand` hiện là no-op. Muốn giống hệt hành vi gốc thì có thể bỏ qua; muốn có màu thì đặt như trên.
- `font-heading`: heading-node dùng `font-heading` — project gốc cũng không định nghĩa nên là no-op. Có thể map font riêng nếu muốn.

---

## 5. shadcn registry (tuỳ chọn)

Giữ nguyên cấu hình trong `components.json` của project gốc:

```jsonc
{
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "iconLibrary": "lucide",
  "tailwind": { "baseColor": "slate", "cssVariables": true },
  "aliases": {
    "components": "@/@common/@components",
    "ui": "@/@common/@shadcn-ui",
    "utils": "@/lib/utils",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {
    "@plate": "https://platejs.org/r/{name}.json"
  }
}
```

Nhờ vậy có thể cập nhật/thêm component Plate bằng:

```bash
npx shadcn@latest add @plate/editor
```

---

## 6. Cách dùng toolbar mẫu

`examples/editor-test-toolbar.tsx` export sẵn:
- `EditorFixedToolbar` — thanh công cụ cố định (undo/redo, block type, mark, màu, align, list, link, ảnh, bảng...)
- `EditorFloatingToolbar` — thanh nổi khi bôi đen

Mẫu lắp ráp nằm ở `examples/editor-test.tsx`. Copy 2 file vào cùng một thư mục (vì `editor-test.tsx` import `./editor-test-toolbar`), rồi điều chỉnh theo nhu cầu.

---

## 7. Vì sao phải giữ nguyên đường dẫn?

Các file Plate đang import theo **path tuyệt đối qua alias `@/`**, cụ thể:

| Import trong file | Cần có trong project đích |
|-------------------|---------------------------|
| `@/@common/@shadcn-ui/plate-editor/...` | thư mục `plate-editor/` (đã gói) |
| `@/@common/@components/editor/plugins/...` | thư mục `plugins/` (đã gói) |
| `@/@common/@shadcn-ui/{button,checkbox,dropdown-menu,input,popover,separator,tooltip}` | 7 file primitive (đã gói) |
| `@/lib/utils` (`cn`) | `src/lib/utils.ts` (đã gói) |
| `@/lib/suggestion` (`inlineSuggestionVariants`) | `src/lib/suggestion.ts` (đã gói) |
| `@/components/ui/dialog` | `src/components/ui/dialog.tsx` (đã gói) |

> Lưu ý bất đối xứng: `image-upload-toolbar-button.tsx` import Dialog từ `@/components/ui/dialog` (khác nhóm `@/@common/@shadcn-ui/...`). Vì vậy gói giữ nguyên ở `src/components/ui/dialog.tsx`. Nếu project đích đặt dialog ở chỗ khác, chỉ cần sửa 1 dòng import trong file đó.

Nếu **không** muốn giữ cấu trúc `@common`, bạn có thể dùng find/replace để đổi alias, nhưng như vậy sẽ lệch so với bản gốc.

---

## 8. Tóm tắt nhanh

1. Copy `plate-editor-kit/src/*` ➜ `src/*` của project đích.
2. Thêm alias `@/*` ➜ `src/*`.
3. Cài dependencies (mục 3).
4. Thêm CSS token (mục 4).
5. Tham khảo `examples/editor-test.tsx` để dùng.

Tổng: **76 file** (43 UI Plate + 21 plugin kit + 7 shadcn primitive + 1 dialog + 2 lib + 2 example).
