import { PokemonList } from '../../components/pokemon-list'
import { RenderingPage } from '../../components/rendering-page'
import { getPokemon } from '../../lib/pokemon-server'

/**
 * Demo Slide 8 — SSG (Static Site Generation):
 * Ép tạo HTML tĩnh đúng 1 lần lúc `pnpm build`, giúp View Page Source
 * thấy sẵn `data-pokemon-id` trước khi JS chạy mà không tốn CPU mỗi request.
 */
// Bắt buộc dựng tĩnh khi build; mọi lượt truy cập sau dùng chung file HTML đã xuất sẵn.
export const dynamic = 'force-static'
// Giữ nguyên bản tĩnh tới lần build kế tiếp (đặt số giây nếu muốn bật ISR cập nhật ngầm).
export const revalidate = false

/** Render danh sách 9 Pokémon ngay lúc build; client không gọi `/api/pokemon`. */
export default async function Page() {
  // Chạy trên server ở bước build: dữ liệu được nhúng thẳng vào HTML trả về cho CDN/trình duyệt.
  return <RenderingPage strategy="SSG"><PokemonList pokemon={await getPokemon()} /></RenderingPage>
}
