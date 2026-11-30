# Kịch bản thuyết trình · Rendering, Core Web Vitals & Tối ưu Lighthouse

**Thời lượng gợi ý:** 18–20 phút trình bày, sau đó hỏi đáp. Dùng deck `Seminar_05_Frontend_Roadmap_Tieng_Viet_Da_Chinh_Sua.pptx` ở thư mục gốc, cạnh `README.md`. Nội dung bám sát cấu trúc **Mở đầu → Phần 1: Rendering & Components → Phần 2: Chỉ số & Tối ưu Lighthouse → Q&A**. Toàn bộ slide được giữ tối giản thành từ khóa và số liệu làm điểm tựa; phần **Nói** dưới đây diễn giải trọn vẹn mạch ý tự nhiên để thuyết trình trôi chảy, kết hợp demo trực tiếp tại [http://localhost:3000](http://localhost:3000) ở các slide có nhãn **DEMO** (`8, 11, 16, 17, 18, 20, 21`).

## Chuẩn bị trước buổi nói

1. Từ thư mục project, chạy `pnpm build`, rồi `pnpm start` (hoặc `pnpm exec next start -p 3000`). Dùng [http://localhost:3000](http://localhost:3000) làm địa chỉ gốc. Bắt buộc dùng bản production build để đối chiếu đúng HTML gốc, thẻ `<link rel="preload">` và tab Network.
2. Mở sẵn các trang demo (hoặc bấm trực tiếp từ [Trang chủ](http://localhost:3000/) / thanh link dưới các slide **DEMO**):
   - Rendering & Components: [/csr](http://localhost:3000/csr) · [/ssr](http://localhost:3000/ssr) · [/ssg](http://localhost:3000/ssg) · [/visualizer](http://localhost:3000/visualizer) · [/components](http://localhost:3000/components)
   - Benchmark & Tối ưu: [/benchmark](http://localhost:3000/benchmark) · [/benchmark#before-after](http://localhost:3000/benchmark#before-after) · [/labs/js-before](http://localhost:3000/labs/js-before) · [/labs/js-after](http://localhost:3000/labs/js-after) · [/labs/banner-before](http://localhost:3000/labs/banner-before) · [/labs/banner-after](http://localhost:3000/labs/banner-after) · [/lazy-load](http://localhost:3000/lazy-load) · [/performance](http://localhost:3000/performance)
3. Mở sẵn Chrome DevTools tại tab **Network**; bật **Disable cache** khi cần kiểm chứng lần tải mới. Trong IDE, mở sẵn `app/ssr/page.tsx`, `app/ssg/page.tsx`, `app/components/page.tsx`, `components/pokedex-filter.tsx`, `app/labs/js-after/page.tsx`, `app/labs/banner-after/page.tsx`.
4. Bảng số liệu trên [/benchmark](http://localhost:3000/benchmark) và trong slide được đo thực tế từ bản production ngày **27/11/2026** bằng `pnpm benchmark` (Chrome headless, Lighthouse 13.6.0, preset mobile). Nếu sửa code hoặc đo lại trên máy khác, chạy `pnpm benchmark` trước khi cập nhật số.

## Lời dẫn theo slide

### Slide 1 · Mở đầu · 0:00–0:30

**Nói:** “Chào mọi người. Hôm nay mình đại diện cho nhóm — gồm mình là Thái Ngọc Linh và bạn Vương An Khang — trình bày chuyên đề **Lộ trình Frontend** cùng ứng dụng thực hành **Pokédex Lab**. Trọng tâm của buổi hôm nay xoay quanh bài toán làm sao chọn đúng chiến lược **Rendering**, hiểu đúng bộ chỉ số **Core Web Vitals** và tối ưu hiệu năng web có số liệu **Lighthouse** kiểm chứng rõ ràng.”

### Slide 2 · Nội dung trình bày · 0:30–1:00

**Nói:** “Để mọi người dễ theo dõi trong khoảng 18–20 phút, bài nói gồm ba phần chính rồi đến phần hỏi đáp: Mở đầu nêu nhanh bài toán hiệu năng; Phần 1 đi qua cơ chế **Rendering & Components** kèm demo trực tiếp CSR, SSR, SSG; Phần 2 đào sâu **Core Web Vitals**, các kỹ thuật giảm JS, tối ưu ảnh, cache, `React.memo` và đối chiếu số **Lighthouse Trước / Sau** sửa code; cuối cùng là phần **Q&A** trao đổi thêm.”

### Slide 3 · Bài toán: Tối ưu hiệu năng Web · 1:00–1:35

**Nói:** “Bắt đầu từ bài toán thực tế trên ba cột của slide: Cột **Vấn đề** — các chỉ số tải và tương tác kém (**LCP chậm, TBT cao**) vì HTML trả muộn, JS quá nặng, ảnh tải lớn hoặc gọi API thừa; Cột **Giải pháp** — chọn đúng chiến lược render rồi tập trung tối ưu trực diện vào JS, ảnh, cache và re-render; và Cột **Đo kiểm** — mọi tối ưu đều chứng minh bằng con số **Lighthouse Trước / Sau** trên ứng dụng Pokédex Lab.”

### Slide 4 · Phân loại rendering theo 2 trục · 1:35–2:10

**Nói:** “Đi vào Phần 1, khi lựa chọn kiến trúc render trong Next.js, thay vì nhớ rời rạc từng tên gọi, mình chỉ cần tách theo đúng hai trục trên màn hình. **Trục 1 là nơi tạo HTML**: tạo ở trình duyệt phía Client hay dựng sẵn trên Server. **Trục 2 là thời điểm dựng HTML**: dựng một lần lúc build hay dựng mới ở từng request. Ghép hai trục lại ta có ngay công thức bên dưới: **CSR** chạy hoàn toàn ở Client; **SSR** dựng trên Server ở từng request; còn **SSG** dựng trên Server từ lúc build. Bây giờ mình đi nhanh ưu nhược điểm từng kiểu.”

### Slide 5 · CSR: dữ liệu hiện sau JavaScript · 2:10–2:45

**Nói:** “Đầu tiên là **CSR (Client-Side Rendering)**. Nhìn theo sơ đồ: server chỉ trả khung HTML rỗng kèm file JavaScript; trình duyệt phải tải và chạy JS rồi mới gọi API vẽ dữ liệu lên màn hình. **Ưu điểm** là server cực nhẹ và UI tương tác mượt mà. **Nhược điểm** là HTML ban đầu trống và người dùng phải đợi cả JS lẫn API nên LCP dễ chậm. Do đó CSR hợp nhất cho dashboard nội bộ, ứng dụng sau đăng nhập hoặc widget nhiều state, ít cần SEO.”

### Slide 6 · SSR: HTML theo từng request · 2:45–3:25

**Nói:** “Ngược lại, muốn HTML vừa xuống tới nơi đã có đầy đủ nội dung thì ta dùng **SSR (Server-Side Rendering)**. Với mỗi request gửi lên, server đọc dữ liệu rồi dựng HTML hoàn chỉnh trả về ngay. **Ưu điểm** là HTML đủ nội dung nên rất tốt cho SEO và cá nhân hóa theo phiên người dùng. **Nhược điểm** là server tốn CPU mỗi lượt truy cập, và nếu API phía sau chậm thì thời gian phản hồi cũng bị kéo theo. SSR phù hợp cho trang cần SEO mà dữ liệu đổi liên tục.”

### Slide 7 · SSG: HTML tạo khi build · 3:25–4:05

**Nói:** “Còn với những trang nội dung chung ít đổi, không cần dựng lại theo từng request thì ta chọn **SSG (Static Site Generation)**. Toàn bộ trang HTML được tạo sẵn một lần khi đóng gói build và đưa thẳng lên CDN. **Ưu điểm** là tốc độ phản hồi nhanh nhất, server nhàn và TBT rất thấp. **Nhược điểm** là nội dung giữ nguyên đến lần build tiếp theo, muốn cập nhật linh hoạt cần bật thêm ISR. SSG lý tưởng cho blog, tài liệu, landing page hoặc danh mục công khai.”

### Slide 8 · So sánh nhanh: CSR, SSR và SSG & Demo 1 · 4:05–6:00

**Nói:** “Nhìn bảng tổng hợp năm tiêu chí trên slide: CSR, SSR và SSG khác nhau cốt lõi ở HTML đầu tiên, thời điểm render, khả năng SEO, tốc độ hiển thị và gánh nặng server. Mình mở trực tiếp ứng dụng Pokédex Lab để đối chiếu HTML gốc (View Page Source) và tab Network của cả ba chế độ này.”

**Demo (khoảng 2 phút):** Mở [/csr](http://localhost:3000/csr), bật DevTools tab **Network** lọc **Fetch/XHR** và tải lại để chỉ rõ request `/api/pokemon` chỉ chạy sau khi có JS. Sang [/ssr](http://localhost:3000/ssr) và [/ssg](http://localhost:3000/ssg), mở **View Page Source** tìm `data-pokemon-id="25"` để chứng minh dữ liệu đã nằm sẵn trong HTML đầu trước khi JS chạy. Sau đó mở [/visualizer](http://localhost:3000/visualizer) hoặc đối chiếu nhanh trong IDE `force-dynamic` ở `app/ssr/page.tsx` và `force-static` ở `app/ssg/page.tsx`.

### Slide 9 · Khi nào dùng CSR, SSR hay SSG? · 6:00–6:35

**Nói:** “Từ phần demo vừa rồi, mình chốt lại ba gợi ý chọn nhanh trên màn hình: dùng **CSR** cho màn hình quản trị sau đăng nhập ít cần SEO; chọn **SSR** khi cần dữ liệu mới và cá nhân hóa ở từng request; ưu tiên **SSG** cho tốc độ và SEO tối đa qua CDN. Và thông điệp dưới cùng rất quan trọng: trong cùng một ứng dụng Next.js, hoàn toàn có thể kết hợp cả ba kiểu linh hoạt cho từng route khác nhau.”

### Slide 10 · Server và Client Components · 6:35–7:15

**Nói:** “Bên cạnh thời điểm tạo HTML, Next.js App Router còn cho phép quyết định component chạy ở **Server** hay **Client**. Mặc định **Server Component** chạy hoàn toàn trên máy chủ, đọc trực tiếp dữ liệu, giữ bí mật và tốn **0 KB JS** gửi xuống trình duyệt. Còn **Client Component** đánh dấu `'use client'` để chạy state, nút bấm và Web API — nhưng hễ đặt ranh giới quá rộng thì gói JS sẽ phình to theo. Vì vậy nguyên tắc là thu gọn phần `'use client'` nhỏ nhất có thể.”

### Slide 11 · Khi nào dùng Server / Client? & Demo · 7:15–8:25

**Nói:** “Trên sơ đồ là cách tách chuẩn: component cha `<Page />` nằm trên máy chủ gọi `loadData()`, còn nhánh `<Filter />` cần gõ tìm kiếm mới đặt ở Client. Mình mở route [/components](http://localhost:3000/components) để đối chiếu cấu trúc code thực tế.”

**Demo (khoảng 1 phút):** Mở [/components](http://localhost:3000/components) song song với `app/components/page.tsx` và `components/pokedex-filter.tsx`. Chỉ rõ `getPokemon()` chạy trên server và `'use client'` chỉ bao quanh `PokedexFilter`. Bấm thử nút **HTML ban đầu** để thấy danh sách đã hiện sẵn trong HTML nhưng ô lọc bị khóa trước khi hydrate, rồi chuyển sang **Sau hydration** và gõ `"Pikachu"` để minh họa phần tương tác hoạt động ngay trên trình duyệt.

### Slide 12 · Hydration: Gắn tương tác cho HTML · 8:25–9:00

**Nói:** “Một câu hỏi quen thuộc khi tách Client Component: vậy lúc mới tải trang giao diện có bị trắng như CSR không? Câu trả lời là không, nhờ quy trình **Hydration** ba bước trên slide: Bước **01**, Server trả sẵn HTML để người dùng nhìn thấy giao diện ngay; Bước **02**, trình duyệt tải gói JS tương ứng và gắn các bộ xử lý sự kiện; Bước **03**, UI đồng bộ hoàn tất và sẵn sàng tương tác. Tuy nhiên thanh cảnh báo bên dưới là cầu nối sang Phần 2: nếu gói JS quá nặng, Hydration bị chậm sẽ khiến trang nhìn thấy nút mà bấm đơ — đẩy **TBT** và **INP** lên cao.”

### Slide 13 · Core Web Vitals: 3 chỉ số cốt lõi · 9:00–9:50

**Nói:** “Sang Phần 2, để đo hiệu năng chuẩn xác thay vì cảm tính, mình dựa theo bộ ba **Core Web Vitals**: Thứ nhất **LCP (Largest Contentful Paint)** đo thời gian khối nội dung lớn nhất hiện ra — ngưỡng tốt dưới **2,5 giây**; Thứ hai **INP (Interaction to Next Paint)** đo độ trễ phản hồi khi bấm phím hay click — cần dưới **200 ms**; Thứ ba **CLS (Cumulative Layout Shift)** đo mức nhảy lệch bố cục khi tải — phải dưới **0,1**. Ở thanh dưới cùng, khi đo tự động trong Lab bằng Lighthouse không có người bấm thật, nhóm theo dõi thêm **FCP (First Contentful Paint)**, **TBT (Total Blocking Time)** để phản ánh độ nghẽn JS, và **tổng dung lượng JS**.”

### Slide 14 · Lab Data và Field Data · 9:50–10:25

**Nói:** “Để có được các con số vừa nêu, ta có hai nguồn đo trên slide là **Lab Data** và **Field Data** — hiểu đơn giản là *đo mô phỏng trước khi phát hành* và *đo ngoài thực tế*. Bên trái là **Lab Data**: dùng Lighthouse hoặc DevTools chạy trong điều kiện máy và mạng cố định. Vì mọi thông số giống hệt nhau, cách này rất công bằng để biết sau khi sửa code web nhanh hơn bao nhiêu — nên toàn bộ phần đo Trước/Sau hôm nay đều dùng Lab Data. Còn bên phải là **Field Data**: thu thập từ máy và mạng thật của người dùng khi chạy production qua Chrome (CrUX) hoặc thư viện `web-vitals`, thường lấy ngưỡng **p75** nghĩa là đảm bảo ít nhất 75% lượt truy cập đạt chuẩn. Chỉ có dữ liệu thật này mới đo chính xác được **INP** từ thao tác bấm, gõ thật của người dùng. Và để kết quả **Lab Data với Lighthouse** chính xác nhất, mình xem qua ba quy chuẩn đo ở slide kế tiếp.”

### Slide 15 · Quy chuẩn đo Lighthouse công bằng · 10:25–10:55

**Nói:** “Để bảng số đo Lighthouse đáng tin cậy và không bị sai số ngẫu nhiên, tụi mình giữ chặt ba điều kiện trên slide: chạy đo trên **production build** ở chế độ **Mobile chuẩn**, lặp **3 lượt liên tiếp** rồi lấy **trung vị (median)**, và đo trên **cùng tập dữ liệu 9 Pokémon Kanto** cho toàn bộ các kịch bản.”

### Slide 16 · Demo 1 · Kết quả Lighthouse: CSR, SSR, SSG · 10:55–12:10

**Nói:** “Áp dụng quy chuẩn vừa rồi, mọi người nhìn bảng số liệu Lighthouse thực tế cho ba kiểu render: **CSR** tốn nhiều JS nhất (**183,6 kB**, 15 request) do gánh thêm TanStack Query và gọi API, kéo **TBT lên 121 ms**. **SSR** và **SSG** cùng gọn xuống còn **139,3 kB** (10 request); trong đó **SSG** đạt TBT thấp nhất chỉ **80 ms** và điểm Performance tròn **100**, còn **SSR** ở bài test cục bộ đọc dữ liệu tại chỗ nên cho FCP/LCP đạt **607 ms** và cả ba giữ **CLS = 0**. Mình mở [/benchmark](http://localhost:3000/benchmark) xem chi tiết.”

**Demo (khoảng 1 phút):** Mở [/benchmark](http://localhost:3000/benchmark), chỉ vào biểu đồ LCP và bảng tổng quan của CSR, SSR, SSG. Giải thích nhanh: CSR nặng JS và nhiều request hơn vì tải thêm thư viện fetch client và gọi `/api/pokemon`, còn SSR đọc fixture cục bộ tại chỗ nên có FCP/LCP thấp (`607 ms`), nhưng thực tế tải lớn SSG vẫn ổn định nhất nhờ CDN.

### Slide 17 · Giảm JS ban đầu & Lazy load · 12:10–13:50

**Nói:** “Từ bảng đo đó, hướng tối ưu đầu tiên là cắt giảm JavaScript tải ban đầu và hoãn tải phần chưa nằm trong tầm mắt. Slide chia làm ba việc chính: giữ UI tĩnh ở **Server Component** (0 KB JS); tách các module nặng như biểu đồ phân tích 151 loài bằng **`next/dynamic()`** để bấm mở mới nạp chunk JS; và **lazy load** ảnh nằm phía dưới màn hình, đồng thời nhớ không lazy load ảnh banner đầu để bảo vệ LCP. Giờ mình mở Network kiểm chứng trực tiếp.”

**Demo A · Giảm JS với `dynamic()` (khoảng 1 phút):** Mở DevTools → tab **Network**, bật **Disable cache** và chọn lọc **JS**. Mở [http://localhost:3000/labs/js-before](http://localhost:3000/labs/js-before), bấm **F5 (Tải lại)** rồi chỉ xuống **thanh tổng kết ở đáy Network**: tổng JS tải ngay lúc đầu lên tới khoảng **255 kB** vì gói phân tích 151 loài bị gộp sẵn. Chuyển sang [http://localhost:3000/labs/js-after](http://localhost:3000/labs/js-after) và bấm **F5 (Tải lại)**: tổng JS ban đầu giảm xuống chỉ còn khoảng **148 kB** (giảm ~42%). Tiếp theo bấm nút **Clear (`🚫`)** trên Network cho sạch danh sách, rồi cuộn xuống bấm **Tải và mở phân tích 151 Pokémon** — ngay lập tức chỉ có đúng một chunk `.js` mới được nạp thêm theo nhu cầu.

**Demo B · Lazy load ảnh khi cuộn (khoảng 35 giây):** Chuyển sang [http://localhost:3000/lazy-load](http://localhost:3000/lazy-load), trong DevTools đổi bộ lọc từ **JS** sang **Img**, bấm **Clear (`🚫`)** rồi **F5 (Tải lại)** — chỉ ảnh đầu tiên ở màn hình trên tải trước. Sau đó cuộn **bên trong khung thư viện ảnh** để thấy `rendering-lab.webp` và `benchmark-lab.webp` chỉ bắt đầu tải khi lọt vào vùng nhìn thấy.

### Slide 18 · Tối ưu ảnh & Tải sớm banner (`priority`) · 13:50–14:55

**Nói:** “Nếu JS thừa cần hoãn lại, thì bức ảnh banner chính đầu trang — thứ thường quyết định LCP — lại phải tải càng sớm càng tốt. Ba kỹ thuật trên màn hình là: gắn `priority` trên `<Image>` để chèn preload ngay trong thẻ `<head>`; chuyển PNG sang **WebP** giúp dung lượng giảm gần **97%** (từ **989 KB còn 30,6 KB**); và luôn khai báo `width / height` để giữ sẵn chỗ, giữ **CLS = 0**. Mình xem ngay khác biệt trên Waterfall Network.”

**Demo (khoảng 1 phút):** Trong DevTools tab **Network**, chuyển bộ lọc về **All** (giữ **Disable cache**) để nhìn trọn thứ tự tải HTML, script và ảnh. Mở [http://localhost:3000/labs/banner-before](http://localhost:3000/labs/banner-before) và bấm **F5**: trong cột Waterfall, ảnh PNG nặng (`banner-kanto-raw.png`, ~989 KB) mãi tới sau các file JS mới bắt đầu tải. Chuyển sang [http://localhost:3000/labs/banner-after](http://localhost:3000/labs/banner-after) rồi bấm **F5**: ảnh WebP gọn nhẹ (`banner-kanto.webp`, ~30,6 KB) được ưu tiên `High` và tải ngay đầu danh sách ngay sau document HTML.

### Slide 19 · Cache đa tầng & Quản lý Server State · 14:55–15:35

**Nói:** “Để tối ưu cả những lần quay lại trang mà không gọi mạng dư thừa, mình áp dụng **Cache đa tầng**: ở tầng Build & CDN có file tĩnh SSG và `Cache-Control` / `ETag`; còn với dữ liệu API động phía client — tức **Server State** nằm ngoài UI dễ bị cũ hoặc lỗi — tụi mình dùng **TanStack Query** để cache trên RAM theo `queryKey`, giữ dữ liệu tươi trong `staleTime` 60 giây và chủ động quản lý trạng thái loading, lỗi hay retry.”

### Slide 20 · React.memo & Kiểm soát re-render · 15:35–16:55

**Nói:** “Điểm tối ưu cuối cùng nằm ở vòng đời render trong React: mặc định khi state ở component cha đổi, component con vẫn chạy lại dù props truyền vào không đổi. Giải pháp là dùng `React.memo` để so sánh nông props cũ và mới — giống nhau thì giữ nguyên UI cũ. Nhưng lưu ý không nên bọc tràn lan mọi chỗ, vì phép so sánh cũng tốn chi phí và nếu cha tạo object hay hàm mới mỗi lần render thì `React.memo` không phát huy tác dụng. Mình mở [/performance](http://localhost:3000/performance) kiểm chứng cả `React.memo` lẫn cache Server State.”

**Demo A · Đối chiếu `React.memo` (khoảng 35 giây):** Trên [/performance](http://localhost:3000/performance), nhìn vào khung **Memoization** bên phải (hai ô ban đầu đều ở `1 lần commit`). Bấm **Tăng bộ đếm cha** 2 lần: chỉ state đếm của component cha đổi nên ô **Component thường** tăng lên `2` rồi `3 lần commit`, còn ô **Có React.memo** nhận cùng props cũ nên đứng yên ở `1 lần commit`. Sau đó bấm **Đổi khu khảo sát**: lần này prop khu vực đổi (`1 → 2`) nên cả hai ô cùng tăng thêm `1` (`4` và `2 lần commit`) và cập nhật chỉ số giả lập mới.

**Demo B · Cache & xử lý lỗi với TanStack Query (khoảng 45 giây):** Mở DevTools tab **Network**, đổi bộ lọc sang **Fetch/XHR** rồi bấm **Clear (`🚫`)** để xóa request `/api/pokemon` lúc mới vào trang. Kéo xuống mục **Server state với TanStack Query**: (1) bấm **Ẩn danh sách** rồi bấm **Mở lại danh sách** trong vòng 60 giây (`staleTime`) — danh sách hiện lại tức thì từ cache, dòng trạng thái ghi **Có dữ liệu trong cache** và tab Network **không phát sinh request mới nào**; (2) bấm **Gọi lại API** — ép gửi ngay một request `GET /api/pokemon` (`200`) xuất hiện trên Network; (3) bấm **Mô phỏng lỗi API** — Network báo request `/api/pokemon?loi=1` lỗi **`503`** và UI hiện thông báo lỗi kèm nút **Thử lại**, cuối cùng bấm **Khôi phục API** để khôi phục danh sách.

### Slide 21 · Demo 2 · Lighthouse thay đổi trước & sau sửa code · 16:55–18:05

**Nói:** “Nhìn vào hai bảng số liệu đối chiếu Trước và Sau sửa code trên màn hình: Ở **thí nghiệm 1 (Tối ưu JS)**, lượng JS giảm **42%** từ **255,4 kB xuống 148,4 kB**, kéo thời gian chặn luồng chính **TBT giảm 75%** từ **370 ms còn 91 ms** và điểm Performance vọt từ **91 lên tròn 100**. Ở **thí nghiệm 2 (Banner priority & WebP)**, cùng lượng JS khoảng 146 kB nhưng **LCP giảm 358 ms** (từ **2.166 ms còn 1.808 ms**, nhanh hơn **17%**), giữ **CLS = 0** và điểm Performance đạt **100**. Mình mở [/benchmark#before-after](http://localhost:3000/benchmark#before-after) để xem đầy đủ cả 6 chỉ số.”

**Demo (khoảng 1 phút):** Mở [/benchmark#before-after](http://localhost:3000/benchmark#before-after), rà nhanh qua đủ 6 chỉ số `Performance`, `LCP`, `CLS`, `TBT`, `FCP`, `Dung lượng JS` ở hai bảng Trước/Sau; có thể bấm trực tiếp vào link từng bảng trên slide sang [/labs/js-before](http://localhost:3000/labs/js-before), [/labs/js-after](http://localhost:3000/labs/js-after), [/labs/banner-before](http://localhost:3000/labs/banner-before), [/labs/banner-after](http://localhost:3000/labs/banner-after) nếu cần xem lại.

### Slide 22 · Tổng kết: Tối ưu hiệu năng Web · 18:05–18:50

**Nói:** “Khép lại toàn bộ bài nói, bốn ô tổng kết trên slide cũng là bốn nguyên tắc thực hành cốt lõi: Một là chọn đúng kiến trúc render **SSG / SSR / CSR** cho từng trang và giữ phần tĩnh ở Server Component; Hai là tập trung tối ưu đúng điểm nghẽn qua **tách JS `dynamic()`, lazy load, WebP và `priority` banner**; Ba là giảm gọi mạng và render thừa bằng **CDN, TanStack Query và `React.memo`** đúng chỗ; Và bốn là luôn đo đạc công bằng bằng **Lighthouse Trước/Sau** trong Lab kết hợp **Field Data** ngoài thực tế — đúng với tinh thần **kiến trúc đúng, tối ưu trọng tâm và đo lường thực chứng**.”

### Slide 23 · Q&A · Hỏi đáp & Thảo luận · 18:50–20:00

**Nói:** “Phần trình bày của tụi mình xin phép dừng ở đây. Cảm ơn mọi người đã theo dõi xuyên suốt từ phần chọn cách render cho tới các bước tối ưu và đo đạc chỉ số Lighthouse. Trên màn hình là ba câu hỏi gợi mở xoay quanh chọn ranh giới `'use client'`, thời điểm tách `dynamic()` hay dùng `React.memo`, và cách kết hợp Lab với Field data — mời mọi người đặt câu hỏi và trao đổi thêm ạ!”

## Khi demo không ra đúng dấu vết

- Nếu DevTools không hiện lại chunk `dynamic()` hoặc ảnh ở [/lazy-load](http://localhost:3000/lazy-load), kiểm tra đã bật **Disable cache** khi DevTools đang mở và bấm `F5`; riêng [/lazy-load](http://localhost:3000/lazy-load) cần cuộn *bên trong khung thư viện ảnh*.
- Nếu CSR hết skeleton quá nhanh trên local, bật Network throttling (ví dụ *Slow 3G*) để quan sát rõ chuỗi request và waterfall banner `before` vs `after`.
- Nếu cần đo lại toàn bộ số liệu sau khi chỉnh sửa code, chạy `pnpm benchmark` (cần cài Chrome/Chromium trên máy local).

## Tài liệu đối chiếu

- [Next.js: Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Next.js: Image Optimization & `priority`](https://nextjs.org/docs/app/api-reference/components/image)
- [Next.js: Lazy Loading](https://nextjs.org/docs/app/guides/lazy-loading)
- [Web Vitals](https://web.dev/articles/vitals)
- [Lighthouse Performance Scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring)
