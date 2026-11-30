# Hỏi đáp & Thảo luận (Q&A)

Tài liệu ôn nhanh gồm **3 câu hỏi thảo luận trên Slide 23** và **15 câu hỏi kỹ thuật thường gặp** bám sát code và số liệu đo trong Pokédex Lab. Mỗi câu mở bằng **chốt ý ngắn gọn**, sau đó là căn cứ kỹ thuật và đánh đổi thực tế.

---

## Phần 1 · 3 câu hỏi thảo luận trên Slide 23

### 1. Chọn SSR / SSG và đặt ranh giới `'use client'` thế nào để tránh phình JS?

- **Chốt nhanh:** Chọn **CSR / SSR / SSG** dựa vào *độ mới và tính cá nhân hóa của dữ liệu*; còn **`'use client'`** chỉ đặt sát những nhánh giao diện thật sự cần state hoặc tương tác.
- **Chiến lược render theo từng loại trang:**
  - **SSG (hoặc SSG kèm ISR):** Hợp với trang nội dung dùng chung, ít đổi (giới thiệu, tài liệu, danh mục công khai) — HTML tạo sẵn lúc build, phát từ CDN nên TTFB và TBT thấp nhất.
  - **SSR:** Dùng khi trang bắt buộc có HTML mới ở từng request, phụ thuộc phiên người dùng hoặc dữ liệu đổi liên tục. Cần kiểm soát độ trễ DB/API vì server chậm sẽ kéo LCP tăng theo.
  - **CSR:** Hợp với dashboard hoặc màn hình nhiều state sau đăng nhập, ít cần SEO. Cần thiết kế rõ skeleton, loading, error và cache.
- **Ranh giới `'use client'`:** Giữ phần đọc dữ liệu (`getPokemon()` ở `app/components/page.tsx`, `app/labs/js-after/page.tsx`), giữ bí mật và UI tĩnh trong **Server Component** (tốn `0 KB` JS xuống browser); chỉ gắn `'use client'` quanh phần tối thiểu cần `useState`, event handler hay Web API (như `components/pokedex-filter.tsx`, `components/labs/js-after-launcher.tsx`).

### 2. Đặt `next/dynamic()`, lazy load và `React.memo` thế nào để không tối ưu sai chỗ?

- **Chốt nhanh:** Chỉ hoãn tài nguyên **ngoài màn hình đầu** bằng `dynamic()` / lazy load; ưu tiên tải sớm tài nguyên **LCP**; và chỉ bọc `React.memo` cho component nặng hay bị render lặp với cùng props.
- **Tách `dynamic()` & Lazy load đúng chỗ:**
  - Tách `next/dynamic(..., { ssr: false })` cho widget/dataset nặng chưa cần ngay lúc vừa vào trang — ở `/labs/js-after`, tách bảng 151 loài giúp giảm **42% JS** (`255,4 → 148,4 kB`), giảm **75% TBT** (`370 → 91 ms`), nâng Performance `91 → 100`.
  - Lazy load ảnh nằm dưới màn hình (`/lazy-load`), nhưng **tuyệt đối không** lazy load ảnh banner đầu trang — ngược lại cần render ở Server Component kèm WebP và `<Image priority>` (`/labs/banner-after` giảm LCP `2.166 → 1.808 ms`, giữ `CLS = 0`).
- **Dùng `React.memo` có chọn lọc:** Không bọc tràn lan vì so sánh nông (shallow compare) cũng tốn chi phí; đồng thời nếu component cha tạo object hoặc hàm mới mỗi lần render (không dùng `useCallback`/`useMemo`) thì `React.memo` vẫn chạy lại như thường (như `PerformanceExperiments` phải bọc `onMemo` bằng `useCallback`).

### 3. Kết hợp Lab Data (Lighthouse) và Field Data ngoài thực tế ra sao?

- **Chốt nhanh:** Dùng **Lab Data** lúc phát triển/CI để so Trước–Sau công bằng, và theo dõi **Field Data** trên production để nắm trải nghiệm thật của người dùng (đặc biệt là **INP**).
- **Lab Data (`pnpm benchmark` / Lighthouse):** Chạy trong môi trường mô phỏng cố định (Chrome headless 158, Lighthouse 13.6.0, preset mobile, RTT 150 ms, 1638,4 Kbit/s, CPU chậm 4x, cache lạnh). Giúp tái lập công bằng mọi thay đổi code, nhưng benchmark navigation tự động **không thu được INP**.
- **Field Data (CrUX / thư viện `web-vitals` / RUM):** Lấy số liệu từ máy, trình duyệt và mạng thật của người dùng ở mốc **p75** (đảm bảo ít nhất 75% lượt truy cập đạt chuẩn). Phản ánh đúng độ trễ tương tác **INP**, cache ấm/lạnh và thiết bị yếu mà phòng lab không mô phỏng hết.

---

## Phần 2 · 15 câu hỏi kỹ thuật về kiến trúc & demo

1. **Ở route `/csr`, quá trình tải dữ liệu diễn ra ra sao và HTML đầu tiên chứa gì?**
   - **Trả lời:** Server chỉ trả khung layout và skeleton; danh sách Pokémon chỉ xuất hiện sau khi JS tải về và gọi API.
   - **Trong code:** `app/csr/page.tsx` render `CsrPokedex` (Client Component). Khi JS chạy, TanStack Query gọi `GET /api/pokemon`, nhận JSON rồi dựng 9 thẻ Pokémon lên DOM.

2. **Vì sao View Page Source của `/csr` vẫn có khung skeleton — vậy có mâu thuẫn với CSR không?**
   - **Trả lời:** Không. Next.js prerender sẵn phần vỏ giao diện tĩnh (tiêu đề, khung skeleton) để người dùng đỡ thấy màn hình trắng hoàn toàn.
   - **Bản chất:** Dữ liệu nghiệp vụ chính vẫn hoàn toàn trống trong HTML ban đầu và chỉ được fetch/render phía browser sau khi chạy JavaScript.

3. **Ở `/ssr`, Server Component gọi HTTP `/api/pokemon` hay đọc dữ liệu trực tiếp?**
   - **Trả lời:** Đọc trực tiếp trên server, không tự gọi HTTP qua mạng nội bộ.
   - **Trong code:** `app/ssr/page.tsx` gọi thẳng `getPokemon()` (`lib/pokemon-server.ts`) đọc tệp `lib/pokemon.json`. Endpoint `/api/pokemon` chỉ phục vụ browser ở `/csr` và bài thử nghiệm cache tại `/performance`.

4. **Cấu hình nào bắt buộc `/ssr` chạy mỗi request còn `/ssg` tạo HTML sẵn khi build?**
   - **Trả lời:** Dùng route segment config `dynamic` (và `revalidate`).
   - **Trong code:** `app/ssr/page.tsx` đặt `export const dynamic = 'force-dynamic'`; còn `app/ssg/page.tsx` đặt `export const dynamic = 'force-static'` và `export const revalidate = false` để sinh file tĩnh `.next/server/app/ssg.html` lúc `pnpm build`.

5. **Nếu dữ liệu trong `lib/pokemon.json` thay đổi, `/ssg` có tự cập nhật không?**
   - **Trả lời:** Không tự đổi với cấu hình demo hiện tại (`revalidate = false`), cho tới lần build lại kế tiếp; trong khi `/ssr` và `/api/pokemon` cập nhật ngay khi tải lại trang.
   - **Trên production:** Bật **ISR** (`revalidate` theo giây hoặc revalidate theo tag/on-demand) để vừa phục vụ nhanh như SSG vừa tự làm mới HTML ngầm theo chu kỳ.

6. **Server/Client Components (RSC) khác gì SSR/SSG — có dùng chung trên 1 trang được không?**
   - **Trả lời:** Có, vì đây là hai trục quyết định độc lập nhau.
   - **Phân biệt nhanh:** `CSR / SSR / SSG` quyết định **thời điểm tạo HTML** (ở browser, từng request, hay lúc build); còn `Server / Client Component` quyết định **code chạy ở đâu** (chỉ ở server tốn `0 KB` JS hay gửi xuống browser). Một route `SSR` hoặc `SSG` vẫn render sẵn HTML ban đầu cho cả Server lẫn Client Component (`PokedexFilter`).

7. **Nếu tắt JavaScript trên trình duyệt khi mở `/components`, có thấy danh sách Pokémon không?**
   - **Trả lời:** Có, danh sách vẫn hiển thị đầy đủ ngay từ HTML đầu tiên.
   - **Giới hạn khi tắt JS:** Phần tương tác của Client Component `PokedexFilter` (gõ ô tìm kiếm, chọn bộ lọc hệ) sẽ không phản hồi vì không có JavaScript chạy để xử lý state và sự kiện.

8. **Hydration là gì và vì sao có khoảnh khắc thấy nút nhưng bấm chưa ăn?**
   - **Trả lời:** Hydration là bước React trên browser đối chiếu DOM từ HTML sẵn có rồi gắn state và `event listener` cho Client Component.
   - **Trong demo:** Vì HTML được vẽ ra trước khi chunk JS tải và hydrate xong, mắt thấy nút trước một nhịp ngắn. Route `/components` (`PokedexFilter`) minh họa rõ hai pha này bằng nút chuyển **HTML ban đầu** và **Sau hydration**.

9. **Vì sao tách `PokedexAnalyticsHeavy` bằng `next/dynamic(..., { ssr: false })` giảm mạnh cả JS lẫn TBT?**
   - **Trả lời:** Vì loại bỏ toàn bộ mã tính toán và dữ liệu 151 loài khỏi gói tải ban đầu, giữ trang chính làm **Server Component (`0 KB` JS)**.
   - **Số đo thực tế:** Ở `/labs/js-before`, `JsBeforeClient` đóng gói đồng bộ dữ liệu 151 loài (`lib/kanto-telemetry.json`) khiến bundle nặng `261.525 B` (`255,4 kB`) và chạy đồng bộ đẩy `TBT` lên `370 ms`. Ở `/labs/js-after`, tách qua `JsAfterLauncher` kéo bundle xuống `151.958 B` (`-42%`), `TBT` còn `91 ms` (`-75%`) và Performance đạt `100`.

10. **Vì sao banner đầu trang phải gắn `priority` + WebP thay vì để `loading="lazy"` mặc định?**
    - **Trả lời:** Banner nằm ngay màn hình đầu là phần tử **LCP** — trì hoãn nó bằng `loading="lazy"` hay đợi Client hydrate (`BannerBeforeClient`) khiến trình duyệt tải ảnh sau cùng, làm LCP rất chậm.
    - **Giải pháp (`/labs/banner-after`):** Render banner bằng Server Component dùng ảnh WebP gọn (~`30,6 KB` so với PNG ~`989 KB`), khai báo đủ `width/height` giữ khung (`CLS = 0`) và gắn `<Image priority fetchPriority="high" />` để Next.js chèn `<link rel="preload" as="image">` ngay trong `<head>`, giúp LCP giảm `2.165,9 → 1.808,1 ms` (`-17%`).

11. **Cache của TanStack Query khác gì HTTP/Static cache (`Cache-Control`, `ETag`, CDN)?**
    - **HTTP / Static Cache (tầng mạng & CDN):** Lưu file HTML tĩnh (`/ssg`) hoặc response HTTP tại trình duyệt/CDN để giảm TTFB. `Cache-Control` quy định *thời hạn dùng lại mà không hỏi server*; còn `ETag` là *mã vân tay phiên bản* để kiểm tra khi hết hạn (nếu chưa đổi, server trả `304` thay vì gửi lại dữ liệu).
    - **TanStack Query Cache (tầng RAM ứng dụng):** Lưu JSON theo `queryKey` trong bộ nhớ JS runtime (trình duyệt), giữ tươi theo `staleTime` (`60s` ở `/performance`) để đóng mở lại danh sách ngay lập tức không gọi lại API, đồng thời quản lý `loading`, `error`, `retry` và refetch chủ động.

12. **Có nên bọc `React.memo` cho tất cả component để tối ưu hiệu năng?**
    - **Trả lời:** Không — bọc tràn lan vừa tốn chi phí so sánh props, vừa dễ vô hiệu hóa nếu prop thay tham chiếu liên tục.
    - **Cơ chế & bẫy hay gặp:** `React.memo` chỉ bỏ qua render khi *tất cả props giống nhau theo so sánh nông* và state nội bộ không đổi. Nếu component cha tạo mới object hoặc callback mỗi lần render (thiếu `useMemo`/`useCallback`), phép so sánh vẫn báo khác và component con vẫn vẽ lại.

13. **Lazy loading (`next/dynamic`, trì hoãn tải ảnh) có đánh đổi gì và khi nào tránh dùng?**
    - **Đánh đổi:** Giảm tải khi mở trang lần đầu, nhưng ngay lần đầu người dùng bấm mở widget hoặc cuộn tới ảnh mới bắt đầu tải chunk/ảnh nên có độ trễ nhỏ (loading state).
    - **Khi nào tránh:** Không bao giờ lazy load thành phần hiển thị ngay trong khung nhìn đầu tiên (đặc biệt ảnh banner LCP hay nút thao tác chính).

14. **Vì sao bảng Lighthouse chỉ có `TBT` mà không có `INP` — `TBT` có thay thế được `INP` không?**
    - **Trả lời:** Không — hai chỉ số đo hai pha khác nhau, `TBT` chỉ dùng để cảnh báo sớm.
    - **Khác biệt:** **TBT** đo thời gian luồng chính bị JS chặn *lúc tải trang ban đầu* trong lab (không cần người bấm); còn **INP** đo độ trễ phản hồi thật khi người dùng *click hoặc gõ phím* xuyên suốt phiên dùng, bắt buộc phải đo bằng Chrome Performance trace hoặc Field Data.

15. **Số đo ngày 27/11/2026 cho thấy SSR có LCP thấp hơn SSG (`606,5 ms` vs `755,9 ms`) — vậy SSR luôn nhanh hơn SSG?**
    - **Trả lời:** Không. Con số này đúng trong điều kiện benchmark local đọc tệp JSON nhỏ tại chỗ (`chrome 158`, `lighthouse 13.6.0`, median 3 lượt preset mobile):
      - **Render (`9 Pokémon`):** `/ssr` (`606,5 ms` LCP, `101 ms` TBT, `142.659 B`, điểm `99`); `/ssg` (`755,9 ms` LCP, `80 ms` TBT, `142.659 B`, điểm `100`); `/csr` (`757,9 ms` LCP, `121 ms` TBT, `187.969 B` / `15 req`, điểm `99`).
      - **Before / After:** `dynamic()` nâng Performance `91 → 100`, giảm TBT `370 → 91 ms` (`-75%`), JS `261.525 → 151.958 B` (`-42%`); Banner `priority` + WebP nâng Performance `99 → 100`, giảm LCP `2.165,9 → 1.808,1 ms` (`-17%`), `CLS = 0`.
    - **Kết luận thực tế:** Trên production khi nhiều người truy cập hoặc SSR phải đợi query DB/API từ xa, TTFB và LCP của SSR sẽ tăng vọt, trong khi file tĩnh **SSG phát qua CDN** luôn giữ tốc độ ổn định nhất.
