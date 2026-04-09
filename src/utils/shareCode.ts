import type { Board } from '../types';

export function encodeBoard(board: Board): string {
  const json = JSON.stringify(board);
  const bytes = new TextEncoder().encode(json);
  // gzip-like compression via btoa
  return btoa(String.fromCharCode(...bytes));
}

export function decodeBoard(code: string): Board | null {
  try {
    const binary = atob(code);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as Board;
  } catch {
    return null;
  }
}

export function buildShareUrl(board: Board): string {
  const code = encodeBoard(board);
  const url = new URL(window.location.href);
  url.searchParams.set('board', code);
  return url.toString();
}

export function loadBoardFromUrl(): Board | null {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('board');
  if (!code) return null;
  return decodeBoard(code);
}
