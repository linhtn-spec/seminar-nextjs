# Kịch bản thuyết trình · Rendering, tối ưu hiệu năng và kiểm thử component

**Thời lượng gợi ý:** 23–25 phút trình bày, sau đó hỏi đáp. Dùng deck `Seminar_05_Frontend_Roadmap_Tieng_Viet_Da_Chinh_Sua.pptx` ở thư mục gốc, cạnh `README.md`. Nội dung bám sát cấu trúc **Mở đầu → Phần 1: Rendering → Phần 2: Chỉ số, Tối ưu & Kiểm thử → Q&A**. Vì trên slide đã cô đọng tối đa thành từ khóa và bảng số liệu, phần **Nói** dưới đây giải thích trọn vẹn mạch ý theo ngôn ngữ nói tự nhiên, rõ câu chuyển tiếp giữa các slide; phần **Demo** gắn link trực tiếp tới ứng dụng chạy tại [http://localhost:3000](http://localhost:3000) ở các slide có nhãn **DEMO** (`8, 11, 16, 17, 18, 20, 21, 26`).

## Chuẩn bị trước buổi nói

1. Từ thư mục project, chạy `pnpm build`, rồi `pnpm start` (hoặc `pnpm exec next start -p 3000`). Dùng [http://localhost:3000](http://localhost:3000) làm địa chỉ gốc. Bắt buộc dùng bản production build để đối chiếu đúng HTML gốc, thẻ `<link rel="preload">` và tab Network.
2. Mở sẵn các trang demo (hoặc bấm trực tiếp từ [Trang chủ](http://localhost:3000/) / thanh link dưới các slide **DEMO**):
   - Rendering & Components: [/csr](http://localhost:3000/csr) · [/ssr](http://localhost:3000/ssr) · [/ssg](http://localhost:3000/ssg) · [/visualizer](http://localhost:3000/visualizer) · [/components](http://localhost:3000/components)
   - Benchmark & Tối ưu: [/benchmark](http://localhost:3000/benchmark) · [/benchmark#before-after](http://localhost:3000/benchmark#before-after) · [/labs/js-before](http://localhost:3000/labs/js-before) · [/labs/js-after](http://localhost:3000/labs/js-after) · [/labs/banner-before](http://localhost:3000/labs/banner-before) · [/labs/banner-after](http://localhost:3000/labs/banner-after) · [/lazy-load](http://localhost:3000/lazy-load) · [/performance](http://localhost:3000/performance)
   - Kiểm thử: [/tests](http://localhost:3000/tests)
3. Mở sẵn Chrome DevTools tại tab **Network**; bật **Disable cache** khi cần kiểm chứng lần tải mới. Trong IDE, mở sẵn `app/ssr/page.tsx`, `app/ssg/page.tsx`, `app/components/page.tsx`, `components/pokedex-filter.tsx`, `app/labs/js-after/page.tsx`, `app/labs/banner-after/page.tsx`, `tests/tasks.test.tsx`.
4. **Lưu ý kịch bản test:** Case *thêm nhiệm vụ mới* đang cố tình thất bại vì form cho lưu tên rỗng (`lib/tasks.ts` chưa kiểm tra tối thiểu 1 ký tự), còn test yêu cầu thông báo `"Tên nhiệm vụ là bắt buộc."`. Khi chạy `pnpm test` hoặc mở [/tests](http://localhost:3000/tests), kết quả chuẩn bị sẵn là **1 đạt, 1 thất bại** để minh họa khả năng bắt lỗi sớm.
5. Bảng số liệu trên [/benchmark](http://localhost:3000/benchmark) và trong slide được đo thực tế từ bản production ngày **27/11/2026** bằng `pnpm benchmark` (Chrome headless, Lighthouse 13.6.0, preset mobile). Nếu sửa code hoặc đo lại trên máy khác, chạy `pnpm benchmark` trước khi cập nhật số.

## Lời dẫn theo slide

### Slide 1 · Mở đầu · 0:00–0:30

**Nói:** “Chào mọi người. Hôm nay mình đại diện cho nhóm — gồm mình là Thái Ngọc Linh và bạn Vương An Khang — trình bày chuyên đề **Lộ trình Frontend** cùng ứng dụng thực hành **Pokédex Lab**. Trọng tâm của buổi hôm nay xoay quanh một bài toán rất thực tế khi xây web hiện đại: chọn đúng chiến lược **Rendering**, tối ưu tải trang có số liệu **Lighthouse** kiểm chứng, và dùng **Component Test** để giữ code an toàn lâu dài.”

### Slide 2 · Nội dung trình bày · 0:30–1:00

**Nói:** “Để mọi người dễ theo dõi trong khoảng 25 phút, bố cục bài nói chia làm bốn chặng rõ ràng: Phần **Mở đầu** nêu bài toán thực tế; **Phần 1** mổ xẻ cơ chế **Rendering & Components** kèm demo trực tiếp CSR, SSR, SSG; **Phần 2** đi vào **Core Web Vitals**, các kỹ thuật giảm JS, tối ưu ảnh, cache, memo, đối chiếu số Lighthouse trước và sau sửa code rồi chốt bằng **Component Test AAA**; và cuối cùng là phần **Q&A** trao đổi thêm.”

### Slide 3 · Bài toán: Hiệu năng & Chất lượng code · 1:00–1:40

**Nói:** “Đi vào bài toán mở đầu, vì sao tụi mình gộp cả hiệu năng lẫn kiểm thử vào cùng một chủ đề? Nhìn qua ba cột trên slide: cột thứ nhất là **Vấn đề** thường gặp — web chậm vì JS nặng, ảnh lớn, thiếu cache, và rất dễ gãy tính năng mỗi khi sửa code vì thiếu test; cột thứ hai là **Giải pháp** — chọn đúng kiểu render kết hợp tối ưu JS, ảnh và viết test tự động; cột thứ ba là **Đo kiểm** — mọi tối ưu đều không nói suông mà kiểm chứng bằng số liệu Lighthouse trước và sau khi sửa code trên ứng dụng mẫu Pokédex Lab.”

### Slide 4 · Phân loại rendering theo 2 trục · 1:40–2:15

**Nói:** “Bắt đầu Phần 1, khi học hay chọn kiến trúc render trong Next.js, nhiều người hay gộp chung các khái niệm lại. Thực ra chỉ cần tách theo đúng hai trục độc lập trên slide. **Trục 1 là nơi tạo HTML**: tạo ngay tại trình duyệt phía Client hay dựng sẵn trên Server. **Trục 2 là thời điểm dựng HTML**: dựng một lần duy nhất lúc build hay dựng tươi theo từng request. Khi ghép hai trục này lại ta có ngay ba chiến lược quen thuộc: **CSR** chạy hoàn toàn ở Client; **SSR** dựng trên Server theo từng request; còn **SSG** dựng trên Server ngay từ lúc build. Giờ mình đi lần lượt từng kiểu kèm ưu nhược điểm cụ thể.”

### Slide 5 · CSR: dữ liệu hiện sau JavaScript · 2:15–2:55

**Nói:** “Kiểu đầu tiên là **CSR (Client-Side Rendering)**. Nhìn vào sơ đồ trên màn hình: khi người dùng vào trang, server chỉ trả về khung HTML gần như trống kèm file JavaScript; trình duyệt phải tải JS, chạy React rồi mới gọi API lấy dữ liệu về để vẽ danh sách. **Ưu điểm** là server rất nhẹ, không tốn CPU dựng HTML và cực mượt cho thao tác phức tạp trên UI. **Nhược điểm** là lần tải đầu trình duyệt vừa đợi JS vừa đợi API nên nội dung hiện muộn, ảnh hưởng trực tiếp tới chỉ số LCP. Vì vậy CSR phù hợp nhất cho dashboard nội bộ, trang sau đăng nhập hoặc các widget nhiều trạng thái.”

### Slide 6 · SSR: HTML theo từng request · 2:55–3:35

**Nói:** “Ngược lại, nếu không muốn người dùng nhìn khung trống chờ API, ta chuyển việc dựng HTML lên **SSR (Server-Side Rendering)**. Ở mỗi request gửi tới, máy chủ đọc dữ liệu xong, lắp ghép thành HTML đầy đủ rồi mới gửi xuống trình duyệt. **Ưu điểm** là HTML vừa tới nơi đã có sẵn nội dung, cực kỳ có lợi cho SEO và dễ cá nhân hóa theo từng tài khoản. **Nhược điểm** là tốn tài nguyên CPU cho mỗi lượt truy cập; hễ API hay database phía sau chậm thì trang trả HTML cũng chậm theo. Nên SSR hợp cho các trang cần SEO nhưng dữ liệu đổi liên tục hoặc phụ thuộc từng phiên đăng nhập.”

### Slide 7 · SSG: HTML tạo khi build · 3:35–4:15

**Nói:** “Thế còn những trang mà mọi người đều nhìn thấy nội dung giống nhau thì sao? Khi đó mình không cần render lặp lại từng request nữa mà dùng **SSG (Static Site Generation)**. Như sơ đồ bên trái, toàn bộ file HTML được tạo sẵn một lần ngay lúc build và đẩy lên CDN; khi người dùng vào chỉ việc phát thẳng file tĩnh. **Ưu điểm** là tốc độ phản hồi nhanh nhất và luồng chính trình duyệt cực nhẹ. **Nhược điểm** là nội dung giữ nguyên tới lần build tiếp theo, nếu cần cập nhật định kỳ thì kết hợp thêm ISR. SSG là lựa chọn số một cho blog, tài liệu, landing page hoặc danh mục ít thay đổi.”

### Slide 8 · So sánh nhanh: CSR, SSR và SSG & Demo 1 · 4:15–6:15

**Nói:** “Tóm gọn lại cả ba kiểu qua bảng so sánh trên slide ở năm tiêu chí: HTML ban đầu, thời điểm render, SEO, tốc độ hiển thị và chi phí server. Cùng một trang Pokédex, CSR gửi khung rỗng rồi chờ JS gọi API, còn SSR và SSG đều trả HTML có sẵn dữ liệu — chỉ khác lúc tạo là theo từng request hay từ lúc build. Bây giờ mình chuyển sang Pokédex Lab để kiểm chứng trực tiếp sự khác nhau trong HTML gốc và tab Network.”

**Demo (khoảng 2 phút):** Mở [/csr](http://localhost:3000/csr), bật DevTools tab **Network** lọc **Fetch/XHR** và tải lại để chỉ rõ request `/api/pokemon` chỉ chạy sau khi JS thực thi. Tiếp theo mở [/ssr](http://localhost:3000/ssr) và [/ssg](http://localhost:3000/ssg), bấm **View Page Source** tìm `data-pokemon-id="25"` để chứng minh dữ liệu đã có sẵn trong HTML đầu ngay trước khi JS chạy. Sau đó mở [/visualizer](http://localhost:3000/visualizer) hoặc đối chiếu nhanh trong IDE `force-dynamic` ở `app/ssr/page.tsx` và `force-static` ở `app/ssg/page.tsx`.

### Slide 9 · Khi nào dùng CSR, SSR hay SSG? · 6:15–6:50

**Nói:** “Qua phần demo vừa rồi, mình rút gọn quy tắc chọn kiến trúc thành ba gợi ý trên slide: dùng **CSR** cho màn hình quản trị sau đăng nhập, ít cần SEO; dùng **SSR** khi bắt buộc vừa có SEO vừa cập nhật dữ liệu mới theo từng người dùng; và ưu tiên **SSG** cho nội dung ít đổi để đạt tốc độ cao nhất qua CDN. Điểm quan trọng ở dòng ghi chú dưới cùng: một dự án hoàn toàn không cần ép chọn một kiểu cho tất cả, mà kết hợp linh hoạt từng trang một.”

### Slide 10 · Server và Client Components · 6:50–7:30

**Nói:** “Sau khi quyết định lúc nào tạo HTML, câu hỏi tiếp theo trong Next.js App Router là đặt mã component ở **Server** hay **Client**. Theo mặc định, **Server Component** chạy hoàn toàn trên máy chủ, đọc trực tiếp database hay giữ bí mật API key và tuyệt đối **không tốn một byte JS nào** gửi xuống trình duyệt. Ngược lại, **Client Component** đánh dấu `'use client'` để dùng được state, sự kiện bấm nút hay Web API — nhưng nếu bọc quá rộng, toàn bộ cây con bên dưới cũng kéo JS xuống theo. Vì vậy nguyên tắc là giữ tối đa phần tĩnh trên Server và chỉ gắn `'use client'` đúng những phần cần tương tác.”

### Slide 11 · Khi nào dùng Server / Client? & Demo · 7:30–8:45

**Nói:** “Để hình dung ranh giới này trong code thật, mọi người nhìn mô hình trên slide: `<Page />` ở máy chủ chỉ làm nhiệm vụ `loadData()` rồi truyền xuống nhánh `<Filter />` ở Client để xử lý tìm kiếm. Giữ nhánh Client càng gọn thì gói JS gửi về càng nhỏ. Mình mở route [/components](http://localhost:3000/components) để đối chiếu cấu trúc code thực tế.”

**Demo (khoảng 1 phút):** Mở [/components](http://localhost:3000/components) song song với `app/components/page.tsx` và `components/pokedex-filter.tsx`. Chỉ rõ `getPokemon()` chạy trên server và `'use client'` chỉ bao quanh `PokedexFilter`. Gõ tìm kiếm trực tiếp trên màn hình để minh họa phần tương tác chạy mượt tại trình duyệt.

### Slide 12 · Hydration: Biến HTML tĩnh thành UI tương tác · 8:45–9:20

**Nói:** “Nghe tới đây thường có bạn thắc mắc: nếu bộ lọc là Client Component, vậy lúc trang mới mở nó có bị trắng trơn chờ JS như CSR không? Câu trả lời là không, nhờ cơ chế **Hydration** gồm ba bước trên màn hình: Bước **01**, Server trả sẵn HTML để người dùng thấy ngay giao diện; Bước **02**, trình duyệt nạp gói JavaScript tương ứng và dựng lại cây trạng thái; Bước **03**, React gắn xong các bộ lắng nghe sự kiện để nút bấm phản hồi bình thường. Tuy nhiên mọi người nhìn thanh cảnh báo màu đỏ bên dưới: nếu gói JS gửi xuống quá nặng, bước Hydration này sẽ làm nghẽn trình duyệt, khiến trang nhìn thấy nút mà bấm chưa ăn — đó cũng là cầu nối trực tiếp sang Phần 2 về đo đạc chỉ số và tối ưu.”

### Slide 13 · Core Web Vitals: 3 chỉ số cốt lõi · 9:20–10:15

**Nói:** “Bước sang Phần 2, để đánh giá trải nghiệm người dùng bằng số liệu cụ thể thay vì cảm giác, tụi mình bám theo bộ ba **Core Web Vitals** của Google. Thứ nhất là **LCP (Largest Contentful Paint)**: đo thời gian từ lúc mở trang tới khi phần tử lớn nhất — thường là ảnh banner hay khối tiêu đề — hiển thị xong, mức tốt dưới **2,5 giây**. Thứ hai là **INP (Interaction to Next Paint)**: đo độ trễ phản hồi khi người dùng bấm hoặc gõ phím, cần dưới **200 ms**. Thứ ba là **CLS (Cumulative Layout Shift)**: đo độ xê dịch khung hình gây giật trang lúc tải, phải dưới **0,1** nhờ khóa sẵn kích thước `width` và `height`. Ngoài ra trong thực hành Lab khi chạy Lighthouse tự động không có người bấm thật, nhóm đo kèm **FCP (First Contentful Paint)**, **TBT (Total Blocking Time)** để thay mặt cho độ nghẽn JS tương tác, và **tổng dung lượng JS** tải về.”

### Slide 14 · Lab Data và Field Data: đo khi nào? · 10:15–10:50

**Nói:** “Khi thu thập các chỉ số đó, mình cần phân biệt rõ hai nguồn dữ liệu trên slide. Bên trái là **Lab Data**: đo trong môi trường mô phỏng với mạng và cấu hình máy cố định bằng Lighthouse hay DevTools. Vì điều kiện giống hệt nhau nên Lab Data rất lý tưởng để đối chiếu công bằng trước và sau mỗi lần sửa code trong buổi demo hôm nay. Bên phải là **Field Data**: thu thập từ người dùng thật ở bách phân vị thứ 75 (`p75`) qua CrUX hoặc thư viện `web-vitals`. Khi lên production có đủ lượng truy cập, bắt buộc phải theo dõi thêm Field Data vì chỉ nó mới đo được chính xác INP và tốc độ mạng thực tế.”

### Slide 15 · Quy chuẩn đo Lighthouse công bằng · 10:50–11:20

**Nói:** “Để kết quả đo Lighthouse trong Lab đáng tin cậy và không bị nhiễu khi so sánh, nhóm áp dụng đúng ba quy chuẩn trên màn hình: Một là chỉ đo trên bản **production build** ở chế độ **Mobile chuẩn** — tuyệt đối không đo lúc đang chạy dev server; Hai là mỗi route chạy lặp **3 lượt liên tiếp** rồi lấy **trung vị (median)** để loại sai số ngẫu nhiên; Ba là cố định **cùng tập dữ liệu 9 Pokémon Kanto** cho mọi bài test từ CSR, SSR, SSG đến các cặp Trước/Sau.”

### Slide 16 · Demo 1 · Kết quả Lighthouse: CSR, SSR, SSG · 11:20–12:35

**Nói:** “Áp dụng bộ tiêu chuẩn vừa nêu lên Pokédex 9 loài, đây là bảng số liệu thực tế tụi mình đo được. Nhìn dòng dưới cùng, **CSR** phải tải **183,6 kB** JS qua 15 request vì gánh thêm TanStack Query và gọi API, kéo **TBT lên 121 ms** và **LCP ở 758 ms**. Trong khi đó **SSR** và **SSG** gọn xuống còn **139,3 kB** JS với 10 request; **SSG** đạt TBT thấp nhất chỉ **80 ms** và điểm Performance tròn **100**, còn **SSR** ở môi trường cục bộ này đọc fixture trực tiếp nên có **FCP/LCP chỉ 607 ms** và cả ba cùng giữ **CLS = 0**. Mình mở trang [/benchmark](http://localhost:3000/benchmark) để đối chiếu bảng chi tiết.”

**Demo (khoảng 1 phút):** Mở [/benchmark](http://localhost:3000/benchmark), chỉ vào biểu đồ LCP và bảng tổng quan của CSR, SSR, SSG. Giải thích nhanh: CSR nặng JS và nhiều request hơn do bundle thêm thư viện client + gọi `/api/pokemon`, còn SSR đọc fixture cục bộ tại chỗ nên có FCP/LCP thấp (`607 ms`), nhưng ở tải cao thực tế SSG vẫn ổn định nhất nhờ phát từ CDN.

### Slide 17 · Giảm JavaScript ban đầu & Lazy load · 12:35–14:15

**Nói:** “Nhìn từ kết quả vừa rồi, cách tối ưu rõ ràng nhất là cắt giảm lượng JS phải tải ngay lúc mới vào trang và không tải sớm những tài nguyên người dùng chưa cuộn tới. Slide tóm tắt ba bước hành động: Cột **01**, giữ tối đa UI tĩnh ở Server Component để tốn 0 KB JS; Cột **02**, tách những module nặng ít dùng ngay như biểu đồ phân tích 151 loài ra bằng `next/dynamic()` để bấm mở mới nạp chunk; Cột **03**, dùng **lazy load** cho danh sách ảnh nằm sâu phía dưới màn hình, nhưng nhớ chừa ảnh banner chính ở đầu trang ra kẻo tự làm chậm LCP. Mình mở DevTools quan sát trực tiếp hiệu quả trên tab Network.”

**Demo A · Giảm JS với `dynamic()` (khoảng 1 phút):** Mở DevTools → tab **Network**, bật **Disable cache** và chọn bộ lọc **JS**. Mở [http://localhost:3000/labs/js-before](http://localhost:3000/labs/js-before), bấm **F5 (Tải lại)** rồi chỉ xuống **thanh tổng kết ở đáy Network**: tổng JS tải ngay lúc đầu lên tới khoảng **255 kB** vì gói phân tích 151 loài bị gộp sẵn vào bundle. Chuyển sang [http://localhost:3000/labs/js-after](http://localhost:3000/labs/js-after) và bấm **F5 (Tải lại)**: tổng JS ban đầu giảm xuống chỉ còn khoảng **148 kB** (giảm ~42%). Tiếp theo bấm nút **Clear (`🚫`)** trên Network cho sạch danh sách, rồi cuộn xuống bấm **Tải và mở phân tích 151 Pokémon** — ngay lập tức đúng một chunk `.js` mới được nạp thêm theo nhu cầu.

**Demo B · Lazy load ảnh khi cuộn (khoảng 35 giây):** Chuyển sang [http://localhost:3000/lazy-load](http://localhost:3000/lazy-load), trong DevTools đổi bộ lọc từ **JS** sang **Img**, bấm **Clear (`🚫`)** rồi **F5 (Tải lại)** — chỉ ảnh đầu tiên trong vùng nhìn thấy tải trước. Sau đó cuộn **bên trong khung thư viện ảnh** để thấy `rendering-lab.webp` và `benchmark-lab.webp` chỉ bắt đầu tải khi lọt vào màn hình.

### Slide 18 · Tối ưu ảnh & Tải sớm banner (`priority`) · 14:15–15:20

**Nói:** “Trái ngược với JS phụ cần trì hoãn, tấm ảnh banner đầu trang — chính là thành phần quyết định chỉ số LCP — lại cần kéo về càng sớm càng tốt. Ba điểm cốt lõi trên slide gồm: Thứ nhất, gắn `priority` cho `<Image>` của banner đầu để Next.js tự chèn thẻ preload ngay trong `<head>`; Thứ hai, chuyển định dạng từ PNG sang WebP giúp nén dung lượng giảm gần **97%**, từ **989 KB còn 30,6 KB**; Thứ ba, khai báo rõ `width / height` để giữ khung chỗ trước, triệt tiêu dịch chuyển bố cục giữ **CLS = 0**. Mình xem ngay sự khác biệt thứ tự tải trên biểu đồ Waterfall.”

**Demo (khoảng 1 phút):** Trong DevTools tab **Network**, chuyển bộ lọc về **All** (giữ **Disable cache**) để nhìn trọn thứ tự tải HTML, script và ảnh. Mở [http://localhost:3000/labs/banner-before](http://localhost:3000/labs/banner-before) và bấm **F5**: trong cột Waterfall, ảnh PNG nặng (`banner-kanto-raw.png`, ~989 KB) mãi tới sau các file JS mới bắt đầu tải. Chuyển sang [http://localhost:3000/labs/banner-after](http://localhost:3000/labs/banner-after) rồi bấm **F5**: ảnh WebP gọn nhẹ (`banner-kanto.webp`, ~30,6 KB) được ưu tiên `High` và tải ngay đầu danh sách ngay sau document HTML.

### Slide 19 · Cache đa tầng & Quản lý Server State · 15:20–16:00

**Nói:** “Ngoài tối ưu tải JS và ảnh lần đầu, làm sao để lần mở lại hoặc chuyển qua lại giữa các màn hình không phải gọi lại API thừa thãi? Giải pháp là **Cache đa tầng** như ba cột trên màn hình: Ở tầng Build & CDN, trang SSG kết hợp `Cache-Control` và `ETag` phục vụ tức thì từ edge; Còn ở phía trình duyệt với dữ liệu từ API — tức **Server State** nằm ngoài phạm vi kiểm soát của UI nên có thể cũ hoặc lỗi mạng — tụi mình dùng **TanStack Query** để lưu cache trên RAM theo `queryKey`, giữ dữ liệu tươi trong `staleTime` 60 giây, đồng thời chuẩn hóa các trạng thái loading, lỗi và thử lại.”

### Slide 20 · React.memo & Kiểm soát re-render · 16:00–17:20

**Nói:** “Mảnh ghép tối ưu cuối cùng nằm ở bên trong vòng đời React là kiểm soát **re-render** bằng `React.memo`. Như cột đầu trên slide: mặc định khi state của component cha thay đổi, toàn bộ component con đều bị vẽ lại dù dữ liệu props truyền xuống chẳng đổi gì. Giải pháp ở cột thứ hai là bọc `React.memo` để React so sánh nông props cũ và mới — nếu giống nhau thì giữ nguyên UI cũ, bỏ qua bước render lại. Tuy nhiên cột thứ ba nhắc một lưu ý thực tế: không nên bọc `React.memo` tràn lan mọi nơi, vì bản thân phép so sánh cũng tốn chi phí, và nếu cha tạo object hay hàm mới mỗi lượt render thì `React.memo` vẫn mất tác dụng nếu thiếu `useCallback` hoặc `useMemo`. Giờ mình mở trang [/performance](http://localhost:3000/performance) để xem cả thí nghiệm `React.memo` lẫn cache Server State.”

**Demo A · Đối chiếu `React.memo` (khoảng 35 giây):** Trên [/performance](http://localhost:3000/performance), nhìn vào khung **Memoization** bên phải (hai ô ban đầu đều ở `1 lần commit`). Bấm **Tăng bộ đếm cha** 2 lần: chỉ state đếm của component cha đổi nên ô **Component thường** nhảy lên `2` rồi `3 lần commit`, còn ô **Có React.memo** nhận cùng props nên đứng yên ở `1 lần commit`. Sau đó bấm **Đổi khu khảo sát**: lúc này prop khu vực đổi (`1 → 2`) nên cả hai ô cùng cập nhật tăng thêm `1` (`4` và `2 lần commit`).

**Demo B · Cache & xử lý lỗi với TanStack Query (khoảng 45 giây):** Mở DevTools tab **Network**, đổi bộ lọc sang **Fetch/XHR** rồi bấm **Clear (`🚫`)** để xóa request `/api/pokemon` lúc mới vào trang. Kéo xuống mục **Server state với TanStack Query**: (1) bấm **Ẩn danh sách** rồi **Mở lại danh sách** trong vòng 60 giây (`staleTime`) — danh sách hiện lại tức thì từ RAM, trạng thái ghi **Có dữ liệu trong cache** và Network **không phát sinh request mới nào**; (2) bấm **Gọi lại API** — ép gửi ngay một request `GET /api/pokemon` (`200`) xuất hiện trên Network; (3) bấm **Mô phỏng lỗi API** — Network báo request `/api/pokemon?loi=1` lỗi **`503`** và UI hiện thông báo lỗi kèm nút **Thử lại**, cuối cùng bấm **Khôi phục API** để khôi phục danh sách.

### Slide 21 · Demo 2 · Lighthouse thay đổi trước & sau sửa code · 17:20–18:30

**Nói:** “Tổng kết hiệu quả thực tế sau khi áp dụng đồng bộ các kỹ thuật vừa rồi, mọi người xem hai bảng đối chiếu Trước/Sau ngay trên slide. Ở **bảng 1 (Tối ưu JS)**: dung lượng JS giảm **42%** từ **255,4 kB** còn **148,4 kB**, kéo thời gian chặn luồng chính **TBT giảm 75%** từ **370 ms xuống 91 ms**, đưa điểm Performance từ **91 lên 100**. Ở **bảng 2 (Banner priority & WebP)**: dung lượng JS gần như giữ nguyên (~146 kB), nhưng nhờ WebP nhẹ và preload đúng thứ tự, **LCP rút ngắn 358 ms** (từ **2.166 ms còn 1.808 ms**, nhanh hơn **17%**), giữ **CLS = 0** và điểm Performance đạt **100**. Mình mở [/benchmark#before-after](http://localhost:3000/benchmark#before-after) để xem đầy đủ cả sáu chỉ số.”

**Demo (khoảng 1 phút):** Mở [/benchmark#before-after](http://localhost:3000/benchmark#before-after), rà nhanh qua đủ 6 chỉ số `Performance`, `LCP`, `CLS`, `TBT`, `FCP`, `Dung lượng JS` ở hai bảng Trước/Sau; có thể bấm trực tiếp từ link trên slide sang [/labs/js-before](http://localhost:3000/labs/js-before), [/labs/js-after](http://localhost:3000/labs/js-after), [/labs/banner-before](http://localhost:3000/labs/banner-before), [/labs/banner-after](http://localhost:3000/labs/banner-after) nếu khán giả muốn xem lại.

### Slide 22 · Vấn đề khi không viết test · 18:30–19:05

**Nói:** “Đến đây bài toán hiệu năng đã có giải pháp và số liệu chứng minh rõ ràng. Nhưng nhìn vào bốn ô trên slide — khi tối ưu hóa đòi hỏi tách Server/Client Component hay chuyển đổi `dynamic()` liên tục, nếu thiếu kiểm thử tự động đội ngũ sẽ gặp bốn vấn đề lớn: một là phải bấm kiểm tra thủ công lại từ đầu mỗi lần sửa; hai là dễ sinh lỗi hồi quy làm gãy luồng đang chạy tốt; ba là tâm lý ngại refactor dù biết code cần gọn hơn; và bốn là tốn thời gian lặp đi lặp lại việc test cũ thay vì phát triển tính năng mới. Đó là lý do tối ưu hiệu năng bắt buộc phải đi cùng **test tự động**.”

### Slide 23 · Component Test là gì? · 19:05–19:40

**Nói:** “Trong các tầng kiểm thử giao diện, **Component Test** là điểm cân bằng rất hiệu quả. Ba dòng trên màn hình tóm gọn bản chất của nó: Đối tượng kiểm tra là từng component kèm logic trạng thái đi chung; Cách làm là render ra DOM ảo rồi gõ chữ, bấm nút giống hệt thao tác người dùng; và Mục tiêu chỉ khẳng định giao diện hiển thị ra ngoài đúng kỳ vọng, hoàn toàn độc lập với chi tiết code viết bên trong.”

### Slide 24 · Bộ công cụ: Vitest + Testing Library · 19:40–20:10

**Nói:** “Để chạy Component Test nhanh và gọn trong dự án Next.js, tụi mình kết hợp ba công cụ trên màn hình: **Vitest** làm test runner chạy cực nhanh theo hệ Vite cùng hàm khẳng định `expect()`; **React Testing Library (RTL)** để tìm nút bấm, ô nhập theo `role` và nhãn chữ đúng như người dùng nhìn thấy (kết hợp `userEvent` mô phỏng thao tác gõ/bấm thật); và **jsdom** tạo DOM ảo ngay trên Node.js giúp toàn bộ bộ test chạy tự động trên máy hoặc CI/CD trong vài giây mà không cần bật trình duyệt.”

### Slide 25 · Cấu trúc test chuẩn: Arrange · Act · Assert · 20:10–20:45

**Nói:** “Để mỗi file test đọc vào là hiểu ngay kịch bản, nhóm viết thống nhất theo mẫu ba bước **AAA**. Bước 1 — **Arrange**: dựng sẵn component, props và trạng thái ban đầu; Bước 2 — **Act**: thực hiện hành động của người dùng như nhập form hay bấm nút; Bước 3 — **Assert**: đối chiếu kết quả thực tế hiện lên giao diện với kỳ vọng — hễ sai lệch là báo chính xác dòng bị gãy. Giờ mình chạy thử trực tiếp ngay trên bộ test của Pokédex Lab.”

### Slide 26 · Demo Test: 1 Đạt · 1 Thất bại có chủ đích · 20:45–22:00

**Nói:** “Trên màn hình là hai kịch bản test cho module **Quản lý nhiệm vụ** ngay tại trang chủ Pokédex Lab. **Case 1** kiểm tra chức năng *Tìm kiếm nhiệm vụ theo tên* đang chạy **Đạt (Pass)** bình thường. Còn ở **Case 2** kiểm tra *Thêm nhiệm vụ mới*, tụi mình cố tình giữ lại một lỗi thực tế trong schema `lib/tasks.ts`: form cho phép bấm lưu ngay cả khi bỏ trống tên nhiệm vụ mà không hiện cảnh báo. Nhờ có bài test chạy theo AAA, hệ thống tự động bắt được lỗi ngay ở dòng Assert thứ 35 thay vì để lọt lên production.”

**Demo (khoảng 1 phút 15 giây):** Mở [/tests](http://localhost:3000/tests), bấm **Chạy tất cả test** để thấy kết quả **1 đạt, 1 thất bại**. Mở chi tiết case *thêm nhiệm vụ mới* để chỉ rõ thông báo lỗi tại dòng `tests/tasks.test.tsx:35`, sau đó mở file `tests/tasks.test.tsx` trong IDE đối chiếu nhanh ba khối comment `// ARRANGE`, `// ACT (1)` và `// ASSERT (1)` đang bắt đúng lỗi thiếu validation.

### Slide 27 · Tổng kết: Hiệu năng & Chất lượng code · 22:00–22:45

**Nói:** “Tổng kết toàn bộ chuyên đề qua bốn mảnh ghép trên màn hình: Bước 1, chọn đúng mô hình **CSR / SSR / SSG** và giữ phần tĩnh ở Server Component; Bước 2, tối ưu trọng tâm vào **giảm JS, `dynamic()`, ảnh WebP + `priority` và cache Server State**; Bước 3, mọi chỉnh sửa đều đo bằng **Lighthouse Trước/Sau** ở Lab kết hợp **Field Data** khi lên production; và Bước 4, dùng **Component Test theo chuẩn AAA** để tự tin refactor mà không lo hồi quy. Khi ghép lại, mình đạt được cả hai mục tiêu: **hiệu năng đo được bằng con số** và **chất lượng code bền vững**.”

### Slide 28 · Q&A · Hỏi đáp & Thảo luận · 22:45–24:00

**Nói:** “Phần trình bày của tụi mình đến đây xin phép khép lại. Cảm ơn mọi người đã theo dõi từ phần kiến trúc render, thực hành đo Lighthouse cho tới kiểm thử tự động. Trên slide là ba câu hỏi gợi mở về ranh giới `'use client'`, kết hợp Lab & Field data cũng như ưu tiên viết Component Test — rất mong nhận được câu hỏi và trao đổi thêm từ mọi người ạ!”

## Khi demo không ra đúng dấu vết

- Nếu DevTools không hiện lại chunk `dynamic()` hoặc ảnh ở [/lazy-load](http://localhost:3000/lazy-load), kiểm tra đã bật **Disable cache** khi DevTools đang mở và bấm `F5`; riêng [/lazy-load](http://localhost:3000/lazy-load) cần cuộn *bên trong khung thư viện ảnh*.
- Nếu CSR hết skeleton quá nhanh trên local, bật Network throttling (ví dụ *Slow 3G*) để quan sát rõ chuỗi request và waterfall banner `before` vs `after`.
- Nếu [/tests](http://localhost:3000/tests) báo lỗi 403 khi chạy, kiểm tra trình duyệt đang truy cập đúng qua `http://localhost:3000` (hoặc `127.0.0.1:3000`). Trạng thái kỳ vọng khi demo vẫn là **1 đạt, 1 thất bại có chủ đích**.
- Nếu cần đo lại toàn bộ số liệu sau khi chỉnh sửa code, chạy `pnpm benchmark` (cần cài Chrome/Chromium trên máy local).

## Tài liệu đối chiếu

- [Next.js: Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Next.js: Image Optimization & `priority`](https://nextjs.org/docs/app/api-reference/components/image)
- [Next.js: Lazy Loading](https://nextjs.org/docs/app/guides/lazy-loading)
- [Web Vitals](https://web.dev/articles/vitals)
- [Lighthouse Performance Scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring)
