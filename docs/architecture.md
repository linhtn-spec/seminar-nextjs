# Kiến trúc dự án

App Router định tuyến theo thư mục trong `app/`. Layout của các trang dùng chung sidebar. Mỗi route tải dữ liệu theo yêu cầu của riêng nó. TypeScript strict, schema Zod và lockfile pnpm giữ hợp đồng dữ liệu và phiên bản nhất quán.

| Luồng | Nguồn và nơi xử lý |
| --- | --- |
| CSR | Client Component → TanStack Query → Route Handler → fixture trên server |
| SSR | Server Component đọc fixture mỗi request |
| SSG | Server Component đọc fixture trong quá trình build |
| Components | Server Component truyền mảng đã đọc qua props của Client Component |
| Benchmark | Script → Next.js production → Lighthouse → JSON và Markdown |

`components/pokemon-list.tsx` dùng chung markup hiển thị Pokémon. Khi được import bởi Client Component, module tham gia client graph. Khi SSR hoặc SSG import trực tiếp từ trang server, module được chạy trên server.

Pokédex dùng fixture tĩnh và API chỉ đọc tại local để các lượt đo Lighthouse giữa CSR, SSR, SSG và cặp Trước/Sau tái lập ổn định trên cùng tập dữ liệu.
