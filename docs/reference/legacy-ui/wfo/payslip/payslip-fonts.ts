/** Noto Sans Regular and Bold for the rupee sign, looked up in ./assets. Absent files are fine: the PDF falls back to Helvetica and 'Rs.'. */
const files = import.meta.glob('./assets/NotoSans-{Regular,Bold}.ttf', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
export const notoRegular: string | undefined = files['./assets/NotoSans-Regular.ttf']
export const notoBold: string | undefined = files['./assets/NotoSans-Bold.ttf']
export const fontsAvailable = Boolean(notoRegular && notoBold)
