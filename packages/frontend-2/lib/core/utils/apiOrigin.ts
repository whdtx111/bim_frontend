// 保证 apiOrigin 是绝对地址
export function ensureAbsoluteApiOrigin(apiOrigin: string): string {
  if (apiOrigin.startsWith('http')) return apiOrigin
  if (typeof window !== 'undefined') {
    return window.location.origin + apiOrigin
  }
  // SSR fallback，按需修改
  return 'http://127.0.0.1:3000' + apiOrigin
}
