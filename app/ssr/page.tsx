import { PokemonList } from '../../components/pokemon-list'
import { RenderingPage } from '../../components/rendering-page'
import { getPokemon } from '../../lib/pokemon-server'

/**
 * Demo Slide 8 — SSR (Server-Side Rendering):
 * Ép server tạo HTML mới cho mỗi request thay vì xuất sẵn lúc build,
 * giúp View Page Source vẫn có `data-pokemon-id` với dữ liệu luôn mới nhất.
 */
// Tắt render tĩnh: Next.js luôn chạy lại Server Component này mỗi khi có request tới `/ssr`.
export const dynamic = 'force-dynamic'

/** Render danh sách 9 Pokémon trên server theo từng lượt truy cập; client không gọi `/api/pokemon`. */
export default async function Page() {
  // Mỗi request đều gọi lại `getPokemon()` trên server -> dữ liệu mới tức thì, đổi lại tốn CPU nếu tải lớn.
  return <RenderingPage strategy="SSR"><PokemonList pokemon={await getPokemon()} /></RenderingPage>
}
