import { QuantizerCelebi, Score, hexFromArgb } from '@material/material-color-utilities'

// Same working size and ranking as the original local Material You picker.
export function palette(rgba: Uint8ClampedArray): string[] {
  const pixels: number[] = []
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] !== 255) continue
    pixels.push((0xff000000 | rgba[i] << 16 | rgba[i + 1] << 8 | rgba[i + 2]) >>> 0)
  }
  if (!pixels.length) throw Error('没有不透明像素')
  // Transparent sentinel instead of an unrelated default blue for neutral photos.
  const counts = QuantizerCelebi.quantize(pixels, 128)
  const ranked = Score.score(counts, { desired: 5, fallbackColorARGB: 0 }).filter(c => c !== 0)
  if (!ranked.length) throw Error('未找到适合的彩色主色')
  return ranked.map(c => hexFromArgb(c >>> 0))
}

export async function extract(file: File): Promise<string[]> {
  if (!file.type.startsWith('image/')) throw Error('请选择图片文件')
  // createImageBitmap takes a local Blob directly: no URLs, network or disk cache.
  const bitmap = await createImageBitmap(file).catch(() => { throw Error('图片读取失败') })
  try {
    const scale = 128 / Math.max(bitmap.width, bitmap.height)
    const canvas = document.createElement('canvas')
    const w = canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    const h = canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw Error('无法读取图片像素')
    ctx.drawImage(bitmap, 0, 0, w, h)
    return palette(ctx.getImageData(0, 0, w, h).data)
  } finally { bitmap.close() }
}
