'use client';

import { CaptionPlugin } from '@platejs/caption/react';
import { ImagePlugin } from '@platejs/media/react';
import { KEYS } from 'platejs';
import { toast } from 'sonner';

import { ImageElement } from '@/@common/@shadcn-ui/plate-editor/media-image-node';

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

function getDataUrlSize(dataUrl: string) {
  const base64Start = dataUrl.indexOf(',');

  if (base64Start === -1) return dataUrl.length;

  return Math.ceil((dataUrl.length - base64Start - 1) * 0.75);
}

function arrayBufferToDataUrl(buffer: ArrayBuffer) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(reader.error ?? new Error('Không thể đọc ảnh.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(new Blob([buffer], { type: 'image/png' }));
  });
}

async function uploadLocalImage(data: ArrayBuffer | string) {
  const size = typeof data === 'string' ? getDataUrlSize(data) : data.byteLength;

  if (size > MAX_IMAGE_SIZE) {
    toast.error('Ảnh không được vượt quá 2 MB.');
    throw new Error('Image exceeds the 2 MB limit.');
  }

  return typeof data === 'string' ? data : arrayBufferToDataUrl(data);
}

export const ImageKit = [
  ImagePlugin.configure({
    options: {
      uploadImage: uploadLocalImage,
    },
    render: {
      node: ImageElement,
    },
  }),
  CaptionPlugin.configure({
    options: {
      query: {
        allow: [KEYS.img],
      },
    },
  }),
];
