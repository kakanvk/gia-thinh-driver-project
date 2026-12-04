import { BaseLinkPlugin } from '@platejs/link';

import { LinkElementStatic } from '@/@common/@shadcn-ui/plate-editor/link-node-static';

export const BaseLinkKit = [BaseLinkPlugin.withComponent(LinkElementStatic)];
