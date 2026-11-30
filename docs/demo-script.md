# Kịch bản thuyết trình · Rendering, Core Web Vitals & Tối ưu Lighthouse

**Thời lượng gợi ý:** 18–20 phút trình bày, sau đó hỏi đáp. Dùng deck `Seminar_05_Frontend_Roadmap_Tieng_Viet_Da_Chinh_Sua.pptx` ở thư mục gốc, cạnh `README.md`. Lời dẫn được viết theo văn phong chia sẻ kinh nghiệm tự nhiên để bạn nói trôi chảy, nhấn đúng chỗ đắt giá mà không cần đọc lại chữ trên slide; các phần **Demo** gắn link trực tiếp tới ứng dụng chạy tại [http://localhost:3000](http://localhost:3000) ở những slide có nhãn **DEMO** (`8, 11, 16, 17, 18, 20, 21`).

## Chuẩn bị trước buổi nói

1. Từ thư mục project, chạy `pnpm build`, rồi `pnpm start` (hoặc `pnpm exec next start -p 3000`). Dùng [http://localhost:3000](http://localhost:3000) làm địa chỉ gốc. Bắt buộc dùng bản production build để đối chiếu đúng HTML gốc, thẻ `<link rel="preload">` và tab Network.
2. Mở sẵn các trang demo (hoặc bấm trực tiếp từ [Trang chủ](http://localhost:3000/) / thanh link dưới các slide **DEMO**):
   - Rendering & Components: [/csr](http://localhost:3000/csr) · [/ssr](http://localhost:3000/ssr) · [/ssg](http://localhost:3000/ssg) · [/visualizer](http://localhost:3000/visualizer) · [/components](http://localhost:3000/components)
   - Benchmark & Tối ưu: [/benchmark](http://localhost:3000/benchmark) · [/benchmark#before-after](http://localhost:3000/benchmark#before-after) · [/labs/js-before](http://localhost:3000/labs/js-before) · [/labs/js-after](http://localhost:3000/labs/js-after) · [/labs/banner-before](http://localhost:3000/labs/banner-before) · [/labs/banner-after](http://localhost:3000/labs/banner-after) · [/lazy-load](http://localhost:3000/lazy-load) · [/performance](http://localhost:3000/performance)
3. Mở sẵn Chrome DevTools tại tab **Network**; bật **Disable cache** khi cần kiểm chứng lần tải mới. Trong IDE, mở sẵn `app/ssr/page.tsx`, `app/ssg/page.tsx`, `app/components/page.tsx`, `components/pokedex-filter.tsx`, `app/labs/js-after/page.tsx`, `app/labs/banner-after/page.tsx`.
4. Bảng số liệu trên [/benchmark](http://localhost:3000/benchmark) và trong slide được đo thực tế từ bản production ngày **27/11/2026** bằng `pnpm benchmark` (Chrome headless, Lighthouse 13.6.0, preset mobile). Nếu sửa code hoặc đo lại trên máy khác, chạy `pnpm benchmark` trước khi cập nhật số.

## Lời dẫn theo slide

### Slide 1 · Mở đầu · 0:00–0:30

**Nói:** “Chào mọi người. Mình là Thái Ngọc Linh, hôm nay sẽ đại diện nhóm cùng bạn Vương An Khang chia sẻ chuyên đề **Lộ trình Frontend** qua ứng dụng thực hành **Pokédex Lab**. Chắc hẳn ai làm web cũng từng gặp cảnh bấm vào một trang mà chờ mãi chưa lên nội dung, hoặc thấy nút rõ ràng rồi mà bấm bị khựng — cảm giác cực kỳ khó chịu. Chiều nay tụi mình sẽ đi đúng tinh thần **hiểu đúng, làm nhanh, đo chuẩn**: chọn đúng cách render, nắm rõ Core Web Vitals và tối ưu hiệu năng có số đo **Lighthouse** kiểm chứng đàng hoàng.”

### Slide 2 · Nội dung trình bày · 0:30–1:00

**Nói:** “Bài nói gói gọn trong khoảng 18–20 phút theo đúng trình tự xử lý bài toán ngoài thực tế: mở đầu nắm nhanh xem mình cần tối ưu chỉ số nào; Phần 1 từ slide 5 tới 12 làm rõ bản chất **CSR, SSR, SSG**, ranh giới **Server/Client Components** và **Hydration**; Phần 2 từ slide 13 tới 22 mới là trọng tâm thực chiến — đi sâu **Core Web Vitals**, bóc tách từ giảm JS, tối ưu ảnh, cache tới re-render rồi đối chiếu số **Lighthouse Trước/Sau**; cuối cùng là phần **Q&A** để mọi người trao đổi.”

### Slide 3 · Bài toán: Tối ưu hiệu năng Web · 1:00–1:35

**Nói:** “Trước khi lao vào kỹ thuật, mình thống nhất bài toán ở ba điểm chính trên màn hình. Thực tế một trang web có chỉ số tải kém — hay gặp nhất là **LCP chậm** và **TBT tăng cao** — thường do gói JS nặng, ảnh kích thước lớn hoặc gọi API thừa. Vậy giải pháp không phải sửa mò từng dòng, mà là **chọn đúng kiểu render** từ gốc rồi **tối ưu trúng** vào JS, ảnh, cache — và quan trọng nhất là mọi thứ đều **đo kiểm bằng Lighthouse** qua 3 kiểu render lẫn Trước/Sau sửa code. Mình bắt đầu luôn Phần 1 với câu chuyện phân loại rendering.”

### Slide 4 · Phân loại rendering theo 2 trục · 1:35–2:10

**Nói:** “Nhắc tới CSR, SSR hay SSG trong Next.js, nhiều người hay học thuộc từng chữ viết tắt nên rất dễ rối. Mẹo gọn nhất là tách theo đúng hai câu hỏi trên màn hình: **ai là người vẽ HTML** — máy của người dùng hay máy chủ? Và **vẽ vào lúc nào** — vẽ sẵn từ lúc build hay mỗi lượt có người vào mới vẽ? Ghép hai trục đó lại ra ngay ba kiểu quen thuộc ở dải bên dưới. Giờ mình lướt nhanh từng kiểu xem đánh đổi ngoài thực tế ra sao.”

### Slide 5 · CSR: dữ liệu hiện sau JavaScript · 2:10–2:45

**Nói:** “Đầu tiên là **CSR** — tức là trình duyệt tự lo hết. Như sơ đồ trên slide, server chỉ trả về cái khung HTML gần như trống kèm gói JS; trình duyệt phải tải JS, chạy xong rồi mới gọi API lấy dữ liệu về vẽ lên màn hình. Làm kiểu này server rất nhẹ và tương tác mượt mà lắm, nhưng đổi lại người dùng vào trang lần đầu phải đợi hơi lâu — vừa chờ tải JS vừa chờ API nên **LCP dễ chậm** và không lợi cho SEO. Vì vậy CSR hợp nhất cho màn hình dashboard sau đăng nhập, hoặc những **widget nhiều state** tương tác liên tục như bộ lọc hay biểu đồ động. Thế còn những trang công khai cần SEO và không thể bắt người dùng nhìn khung trắng đợi API thì sao? Lúc đó mình đẩy việc dựng HTML lên server với **SSR**.”

### Slide 6 · SSR: HTML theo từng request · 2:45–3:25

**Nói:** “Ở **SSR**, luồng chạy đảo ngược lên máy chủ: cứ có request tới là server lấy dữ liệu mới nhất, ghép sẵn HTML đầy đủ rồi mới trả về, nên trình duyệt nhận xong là thấy nội dung ngay — rất lợi cho SEO và cá nhân hóa. Tất nhiên cái gì cũng có giá của nó: lượt truy cập càng đông server càng tốn CPU, API phía sau mà chậm là kéo **LCP tăng** theo ngay. Nên SSR hợp cho trang cần dữ liệu luôn mới hoặc hiển thị riêng theo từng **user / session**. Khoan đã — nghĩ thử một tình huống rất đời thường nhé: nếu 10.000 người cùng vào đọc một bài tin tức giống hệt nhau, chẳng lẽ server cứ ngồi ghép lại cái HTML đó 10.000 lần? Nghe hơi phí tài nguyên đúng không ạ? Đó chính là lý do mình cần **SSG**.”

### Slide 7 · SSG: HTML tạo khi build · 3:25–4:05

**Nói:** “Với **SSG** (*Static Site Generation*), toàn bộ việc đọc dữ liệu và tạo sẵn file HTML làm gọn một lần ngay lúc build đóng gói, rồi đẩy thẳng lên **CDN** — tức mạng lưới máy chủ đặt rải gần người dùng. Ai vào trang thì trạm CDN gần nhất phát ngay file HTML có sẵn về, không phải chờ server gốc tính lại nên tốc độ cực nhanh, trình duyệt cũng đỡ gánh JS vẽ lại khung trang nên **TBT rất thấp**. Đổi lại, nội dung sẽ nằm tĩnh tới lần build sau. Nếu cần cập nhật định kỳ mà ngại build lại cả hệ thống, mình bật thêm **ISR** (*Incremental Static Regeneration* — tái tạo trang tĩnh ở chế độ nền): chỉ cần hẹn chu kỳ làm mới, chẳng hạn 60 giây, người dùng vẫn nhận ngay bản tĩnh sẵn trên CDN cho mượt, còn quá hạn đó server tự âm thầm dựng lại bản mới ở phía sau cho lượt tiếp theo. Nên với blog, tài liệu (docs), landing page hay danh mục ít đổi, SSG là lựa chọn mặc định. Giờ mình qua bảng tổng kết và mở trình duyệt lên soi tận mắt xem cả ba khác nhau cỡ nào.”

### Slide 8 · So sánh nhanh: CSR, SSR và SSG & Demo 1 · 4:05–6:00

**Nói:** “Trên màn hình là bảng tóm lại năm tiêu chí cốt lõi để mọi người dễ đối chiếu: HTML ban đầu, thời điểm render, SEO, tốc độ hiển thị và chi phí server. Bây giờ mình mở thẳng Pokédex Lab lên xem HTML gốc trong View Page Source và tab Network của CSR, SSR, SSG khác nhau rõ rệt cỡ nào.”

**Demo (khoảng 2 phút):** Mở [/csr](http://localhost:3000/csr), bật DevTools tab **Network** lọc **Fetch/XHR** và tải lại để chỉ rõ request `/api/pokemon` chỉ chạy sau khi có JS. Sang [/ssr](http://localhost:3000/ssr) và [/ssg](http://localhost:3000/ssg), mở **View Page Source** tìm `data-pokemon-id="25"` để chứng minh dữ liệu đã nằm sẵn trong HTML đầu trước khi JS chạy. Sau đó mở [/visualizer](http://localhost:3000/visualizer) hoặc đối chiếu nhanh trong IDE `force-dynamic` ở `app/ssr/page.tsx` và `force-static` ở `app/ssg/page.tsx`.

### Slide 9 · Khi nào dùng CSR, SSR hay SSG? · 6:00–6:35

**Nói:** “Nhìn tận mắt lúc nãy là thấy rõ ngay: không có chiến lược nào hoàn hảo cho mọi chỗ cả — màn hình nội bộ sau login thì cứ CSR, trang cần SEO mà dữ liệu đổi liên tục dùng SSR, còn nội dung tĩnh ít đổi ưu tiên SSG. Quan trọng là trong cùng một project Next.js mình kết hợp cả ba linh hoạt từng trang một. Nhưng chọn đúng *lúc nào tạo HTML* mới là nửa đầu câu chuyện; trong Next.js App Router còn một thứ nữa cực dễ làm phình gói JS tải xuống — đó là ranh giới **Server Component** và **Client Component**.”

### Slide 10 · Server và Client Components · 6:35–7:15

**Nói:** “Theo mặc định, component trong Next.js chạy hoàn toàn trên Server — đọc DB trực tiếp, giữ bí mật API key an toàn, mà sướng nhất là tốn **0 KB JavaScript** gửi xuống trình duyệt. Chỉ chỗ nào cần nút bấm, ô lọc, form — tức là có **state, `useEffect` hay Web API** của trình duyệt — thì mới gắn `'use client'`. Ngoài dự án thật mình gặp rất nhiều trường hợp quen tay đặt `'use client'` ngay ở `page.tsx` bọc tuốt bên ngoài chỉ vì một ô tìm kiếm nhỏ xíu bên trong — thế là kéo cả đống logic tĩnh xuống thành JS hết. Nguyên tắc vàng ở đây rất đơn giản: **đẩy `'use client'` xuống sát phần tương tác nhất có thể**.”

### Slide 11 · Khi nào dùng Server / Client? & Demo · 7:15–8:25

**Nói:** “Nhìn vào cây thành phần này là thấy cách chia việc rất sạch: phần `<Page />` trên Server đảm nhiệm việc tải dữ liệu và giữ bí mật khóa API hay logic nhạy cảm ở phía máy chủ, rồi chỉ truyền mảng kết quả xuống đúng nhánh `<Filter />` nhỏ ở Client — nơi cần state, sự kiện và Web API của trình duyệt để lọc tìm kiếm. Mình mở route `/components` ra để vừa xem cấu trúc code vừa thử ngay thời điểm trước và sau khi JS chạy.”

**Demo (khoảng 1 phút):** Mở [/components](http://localhost:3000/components) song song với `app/components/page.tsx` và `components/pokedex-filter.tsx`. Chỉ rõ `getPokemon()` chạy trên server và `'use client'` chỉ bao quanh `PokedexFilter`. Bấm thử nút **HTML ban đầu** để thấy danh sách đã hiện sẵn trong HTML nhưng ô lọc bị khóa trước khi hydrate, rồi chuyển sang **Sau hydration** và gõ `"Pikachu"` để minh họa phần tương tác hoạt động ngay trên trình duyệt.

### Slide 12 · Hydration: Gắn tương tác cho HTML · 8:25–9:00

**Nói:** “Cái thao tác chuyển giữa *HTML ban đầu* với *Sau hydration* mà mọi người vừa thấy trên demo chính là cơ chế **Hydration**. Server gửi sẵn HTML xuống để vừa mở trang người dùng không phải nhìn màn hình trắng; nhưng ngay tích tắc đầu khi JS chưa tải xong, nút bấm chưa có sự kiện nên chưa bấm được. Tới khi trình duyệt nạp JS xong và gắn event handler vào từng nút thì giao diện mới phản hồi bình thường. Và nhìn dòng cảnh báo đỏ dưới đáy — đây chính là cầu nối sang Phần 2: nếu gói JS gửi xuống quá nặng, quá trình Hydration bị nghẽn thì người dùng thấy nút rõ ràng mà bấm không ăn, đẩy **TBT** và **INP** tăng vọt.”

### Slide 13 · Core Web Vitals: 3 chỉ số cốt lõi · 9:00–9:50

**Nói:** “Sang Phần 2, để không nói chuyện hiệu năng theo cảm tính kiểu 'em thấy nó nhanh lên rồi', Google chuẩn hóa thành bộ ba **Core Web Vitals** gắn đúng với ba cảm nhận của người dùng: Mở trang lên có thấy phần nội dung chính nhanh không? Đó là **LCP (*Largest Contentful Paint*)**, dưới 2,5 giây là đạt. Bấm nút hay gõ phím có phản hồi ngay không? Đó là **INP (*Interaction to Next Paint*)**, cần dưới 200 mili giây. Và trang đang tải có bị nhảy chữ xô lệch bố cục không? Là **CLS (*Cumulative Layout Shift*)**, giữ dưới 0,1. Còn dải dưới cùng, khi mình chạy Lighthouse tự động thì chưa có tay người bấm thật để đo INP, nên tụi mình xem thêm **FCP (*First Contentful Paint*)**, **TBT (*Total Blocking Time*)** để soi xem JS có đang chặn luồng chính lúc tải trang không, cộng thêm dung lượng JS.”

### Slide 14 · Lab Data và Field Data · 9:50–10:25

**Nói:** “Chỗ này mình cần phân biệt nhanh hai nguồn lấy số là **Lab Data** và **Field Data** — hiểu nôm na là *đo mô phỏng khi code* với *đo ngoài thực tế*. Lab Data dùng Lighthouse hay DevTools chạy trên cấu hình máy và mạng cố định sẵn; nhờ điều kiện giống hệt nhau nên cực kỳ công bằng để so sánh xem sửa đoạn code vừa rồi có làm web nhanh hơn thật không — đó là lý do phần demo hôm nay dùng Lab Data. Còn lên production, Field Data mới là số liệu từ máy và mạng thật của người dùng qua Chrome (CrUX) hoặc thư viện `web-vitals`, thường lấy mốc **p75** nghĩa là bảo đảm ít nhất 75% lượt truy cập đạt ngưỡng tốt — và chỉ dữ liệu thật này mới đo chuẩn được **INP** từ thao tác thật của người dùng. Giờ để chạy Lab Data với Lighthouse sao cho chuẩn xác, mình xem ba quy chuẩn ở slide kế tiếp.”

### Slide 15 · Quy chuẩn đo Lighthouse công bằng · 10:25–10:55

**Nói:** “Muốn so sánh số đo Lighthouse cho công bằng thì tuyệt đối đừng đo trên dev server hay chạy một lượt rồi chốt ngay — `next dev` vừa gánh hot-reload vừa chưa nén bundle hay dựng sẵn HTML tĩnh giống lúc chạy thật. Nên nhóm mình giữ đúng ba quy chuẩn trên màn hình: một là chỉ đo bản **production build** ở **chế độ Mobile chuẩn**, vì chế độ này giả lập mạng chậm kèm **CPU yếu đi 4 lần** — đủ khắc nghiệt để lộ rõ nút thắt JS hay ảnh nặng, chứ đo Desktop máy khỏe quá thì chưa tối ưu cũng dễ chạm 99–100, không thấy khác biệt. Hai là chạy lặp **3 lượt liên tiếp rồi lấy trung vị** cho hết nhiễu. Và ba là giữ cố định **đúng 9 Pokémon Kanto** làm dữ liệu chung. Áp dụng đúng ba quy chuẩn đó, đây là bảng số liệu tụi mình thu được.”

### Slide 16 · Demo 1 · Kết quả Lighthouse: CSR, SSR, SSG · 10:55–12:10

**Nói:** “Mọi người nhìn thẳng vào bảng số liệu này là thấy câu chuyện rất rõ. Bên CSR phải gánh **183,6 kB JS** qua **15 request** vì tải thêm TanStack Query và tự gọi API lấy danh sách, nên thời gian chặn luồng chính **TBT vọt lên 121 ms**. Trong khi đó SSR và SSG gọn hẳn xuống còn **139,3 kB** với **10 request**; riêng **SSG đạt điểm Performance tròn 100 và TBT thấp nhất chỉ 80 ms**. Ở bài test cục bộ này SSR đọc tệp JSON trực tiếp tại máy nên FCP/LCP rất nhanh (**607 ms**), còn ngoài production nếu SSR phải đợi DB chậm thì LCP tăng theo ngay — còn SSG trên CDN vẫn ổn định nhất. Mình mở nhanh trang `/benchmark` xem biểu đồ trước khi bắt tay vào tối ưu các điểm nghẽn này.”

**Demo (khoảng 1 phút):** Mở [/benchmark](http://localhost:3000/benchmark), chỉ vào biểu đồ LCP và bảng tổng quan của CSR, SSR, SSG. Giải thích nhanh: CSR nặng JS và nhiều request hơn vì tải thêm thư viện fetch client và gọi `/api/pokemon`, còn SSR đọc fixture cục bộ tại chỗ nên có FCP/LCP thấp (`607 ms`), nhưng thực tế tải lớn ở production SSG vẫn ổn định nhất nhờ CDN.

### Slide 17 · Giảm JS ban đầu & Lazy load (Hạ TBT) · 12:10–13:50

**Nói:** “Từ bảng đo vừa rồi lộ rõ nguyên nhân đầu tiên cần xử lý là **tải thừa JS và tài nguyên khi mới mở trang**. Cách làm gọn ở đây gồm ba bước: những danh sách tĩnh không tương tác giữ nguyên ở **Server Component** cho tốn 0 KB JS; mấy phần nặng nhưng ít ai bấm xem ngay — ví dụ bảng phân tích 151 loài Pokémon — dùng **`next/dynamic()`** tách thành chunk rời, khi nào người dùng bấm mở mới nạp; và tương tự cho ảnh nằm tít dưới màn hình thì **lazy load** theo cuộn chuột, nhưng nhớ tuyệt đối đừng lazy load cái ảnh banner đầu trang kẻo tự tay kéo chậm LCP. Giờ mình bật DevTools lên xem trực tiếp trên Network luôn.”

**Demo A · Giảm JS với `dynamic()` (khoảng 1 phút):** Mở DevTools → tab **Network**, bật **Disable cache** và chọn lọc **JS**. Mở [http://localhost:3000/labs/js-before](http://localhost:3000/labs/js-before), bấm **F5 (Tải lại)** rồi chỉ xuống **thanh tổng kết ở đáy Network**: tổng JS tải ngay lúc đầu lên tới khoảng **255 kB** vì gói phân tích 151 loài bị gộp sẵn. Chuyển sang [http://localhost:3000/labs/js-after](http://localhost:3000/labs/js-after) và bấm **F5 (Tải lại)**: tổng JS ban đầu giảm xuống chỉ còn khoảng **148 kB** (giảm ~42%). Tiếp theo bấm nút **Clear (`🚫`)** trên Network cho sạch danh sách, rồi cuộn xuống bấm **Tải và mở phân tích 151 Pokémon** — ngay lập tức chỉ có đúng một chunk `.js` mới được nạp thêm theo nhu cầu.

**Demo B · Lazy load ảnh khi cuộn (khoảng 35 giây):** Chuyển sang [http://localhost:3000/lazy-load](http://localhost:3000/lazy-load), trong DevTools đổi bộ lọc từ **JS** sang **Img**, bấm **Clear (`🚫`)** rồi **F5 (Tải lại)** — chỉ ảnh đầu tiên ở màn hình trên tải trước. Sau đó cuộn **bên trong khung thư viện ảnh** để thấy `rendering-lab.webp` và `benchmark-lab.webp` chỉ bắt đầu tải khi lọt vào vùng nhìn thấy.

### Slide 18 · Tối ưu ảnh & Banner priority (Giảm LCP · CLS = 0) · 13:50–14:55

**Nói:** “Thấy rõ chưa ạ: JS thừa và ảnh ở dưới thì hoãn lại, nhưng với chính tấm **banner ngay đầu màn hình** — thứ quyết định chỉ số **LCP** — lại phải kéo về càng sớm càng tốt. Một lỗi ngoài thực tế rất hay gặp là để banner PNG nặng gần một megabyte mà quên gắn `priority`, thành ra trình duyệt tải xong hết JS mới lọ mọ tải banner. Mình xử lý gọn bằng ba cách: gắn **`priority`** lên `<Image>` để Next.js tự chèn thẻ preload ngay trong `<head>`, nén từ PNG **989 KB** xuống WebP còn **30,6 KB** (nhẹ đi gần **97%**), và khai báo đủ `width`, `height` giữ chỗ sẵn nên **CLS = 0**. Xem cột Waterfall trên Network là thấy sự khác biệt tức thì.”

**Demo (khoảng 1 phút):** Trong DevTools tab **Network**, chuyển bộ lọc về **All** (giữ **Disable cache**) để nhìn trọn thứ tự tải HTML, script và ảnh. Mở [http://localhost:3000/labs/banner-before](http://localhost:3000/labs/banner-before) và bấm **F5**: trong cột Waterfall, ảnh PNG nặng (`banner-kanto-raw.png`, ~989 KB) mãi tới sau các file JS mới bắt đầu tải. Chuyển sang [http://localhost:3000/labs/banner-after](http://localhost:3000/labs/banner-after) rồi bấm **F5**: ảnh WebP gọn nhẹ (`banner-kanto.webp`, ~30,6 KB) được ưu tiên `High` và tải ngay đầu danh sách ngay sau document HTML.

### Slide 19 · Cache đa tầng & Server State (Giảm Request) · 14:55–15:35

**Nói:** “Nãy giờ mình lo tối ưu cho **lần đầu mở trang**. Thế còn lúc người dùng đóng mở lại danh sách hay chuyển trang thì sao để không phải gửi đi gọi lại cùng một dữ liệu? Câu trả lời nằm ở **Cache đa tầng** gồm hai lớp rõ ràng. Ở lớp mạng bên ngoài, trang tĩnh dựng sẵn bằng SSG mình đặt trên **CDN** — mạng máy chủ đặt gần khu vực người dùng nhất, giúp giảm mạnh thời gian chờ byte phản hồi đầu tiên (**TTFB — *Time to First Byte***). Đi kèm là hai quy tắc HTTP quen thuộc: **`Cache-Control`** giống như *hạn sử dụng*, dặn trình duyệt và CDN cứ lấy bản cũ dùng lại trong thời gian còn hạn mà khỏi hỏi lại server; còn **`ETag`** giống như *mã vân tay kiểm tra phiên bản* — khi hết hạn, trình duyệt gửi mã này lên kiểm tra nhanh, nếu server báo nội dung chưa đổi thì dùng lại bản cũ luôn, đỡ mất công tải lại cả gói lớn. Còn ở lớp thứ hai trong trình duyệt với dữ liệu động lấy từ API — gọi là **Server State** vì dữ liệu gốc nằm ở server, có thể cũ đi hoặc rớt mạng — tụi mình dùng **TanStack Query**. Thư viện gắn cho mỗi API một nhãn tên (**`queryKey`**) để lưu tạm kết quả vào RAM trình duyệt và đặt độ tươi (**`staleTime`**) là **60 giây**: trong 1 phút đó người dùng ẩn rồi mở lại là hiện ngay tức thì mà không phát sinh request mới, đồng thời lo sẵn trạng thái loading, báo lỗi hay thử lại. Nhưng chưa hết — nhiều khi chẳng gọi API nào mà UI vẫn khựng, lý do nằm ở Slide 20.”

### Slide 20 · React.memo & Kiểm soát re-render (Giảm TBT) · 15:35–16:55

**Nói:** “Lý do nằm ngay bên trong vòng đời React: mặc định hễ state của component cha đổi là đám component con bên dưới cứ vẽ lại hết, dù props truyền cho nó không hề đổi. Nếu component con nặng nề, mấy lượt render thừa đó tốn CPU và kéo **TBT** tăng lên. Bọc **`React.memo`** giúp React so sánh nhanh props cũ và mới: giống nhau thì giữ nguyên UI cũ cho nhẹ máy. Tuy nhiên một kinh nghiệm thực tế là **đừng bọc `React.memo` tràn lan** mọi chỗ — vì việc so sánh props cũng tốn chi phí, mà hễ cha tạo mới object hay arrow function mỗi lần render thì `React.memo` vẫn vẽ lại như thường. Mình qua thẳng trang `/performance` để test trực tiếp luôn cả hai phần: ở trên là đối chiếu re-render với `React.memo`, còn ngay bên dưới là cơ chế cache 60 giây của TanStack Query vừa nhắc ở slide trước.”

**Demo A · Đối chiếu `React.memo` (khoảng 35 giây):** Trên [/performance](http://localhost:3000/performance), nhìn vào khung **Memoization** bên phải (hai ô ban đầu đều ở `1 lần commit`). Bấm **Tăng bộ đếm cha** 2 lần: chỉ state đếm của component cha đổi nên ô **Component thường** tăng lên `2` rồi `3 lần commit`, còn ô **Có React.memo** nhận cùng props cũ nên đứng yên ở `1 lần commit`. Sau đó bấm **Đổi khu khảo sát**: lần này prop khu vực đổi (`1 → 2`) nên cả hai ô cùng tăng thêm `1` (`4` và `2 lần commit`) và cập nhật chỉ số giả lập mới.

**Demo B · Cache & xử lý lỗi với TanStack Query (khoảng 45 giây):** Mở DevTools tab **Network**, đổi bộ lọc sang **Fetch/XHR** rồi bấm **Clear (`🚫`)** để xóa request `/api/pokemon` lúc mới vào trang. Kéo xuống mục **Server state với TanStack Query**: (1) bấm **Ẩn danh sách** rồi bấm **Mở lại danh sách** trong vòng 60 giây (`staleTime`) — danh sách hiện lại tức thì từ cache, dòng trạng thái ghi **Có dữ liệu trong cache** và tab Network **không phát sinh request mới nào**; (2) bấm **Gọi lại API** — ép gửi ngay một request `GET /api/pokemon` (`200`) xuất hiện trên Network; (3) bấm **Mô phỏng lỗi API** — Network báo request `/api/pokemon?loi=1` lỗi **`503`** và UI hiện thông báo lỗi kèm nút **Thử lại**, cuối cùng bấm **Khôi phục API** để khôi phục danh sách.

### Slide 21 · Demo 2 · Lighthouse thay đổi trước & sau sửa code · 16:55–18:05

**Nói:** “Vậy sau toàn bộ những thay đổi đó, Lighthouse trả lời thế nào? Nhìn thẳng vào hai bảng số liệu đối chiếu trên màn hình là thấy ngay. Ở thí nghiệm tách JS với `dynamic()`, lượng JavaScript giảm **42%** từ **255,4 xuống 148,4 kB**, đặc biệt thời gian chặn luồng chính **TBT rớt tới 75%** từ **370 ms còn 91 ms**, kéo điểm Performance từ **91 vọt thẳng lên 100**. Còn ở thí nghiệm banner `priority` và WebP, JS lẫn FCP và TBT gần như giữ nguyên, nhưng **LCP giảm được 358 ms** — từ **2.166 xuống còn 1.808 ms** (nhanh hơn **17%**), **CLS giữ tròn 0**, và điểm Performance nhích nốt từ **99 lên trọn 100 (+1 điểm)**. Mình mở `/benchmark#before-after` rà nhanh đủ 6 chỉ số trực tiếp trước khi chốt lại bài.”

**Demo (khoảng 1 phút):** Mở [/benchmark#before-after](http://localhost:3000/benchmark#before-after), rà nhanh qua đủ 6 chỉ số `Performance`, `LCP`, `CLS`, `TBT`, `FCP`, `Dung lượng JS` ở hai bảng Trước/Sau; có thể bấm trực tiếp vào link từng bảng trên slide sang [/labs/js-before](http://localhost:3000/labs/js-before), [/labs/js-after](http://localhost:3000/labs/js-after), [/labs/banner-before](http://localhost:3000/labs/banner-before), [/labs/banner-after](http://localhost:3000/labs/banner-after) nếu cần đối chiếu sâu.

### Slide 22 · Tổng kết: Tối ưu hiệu năng Web · 18:05–18:50

**Nói:** “Tóm lại buổi hôm nay nằm gọn ở đúng bốn điểm trên màn hình để mọi người mang về áp dụng ngay: chọn kiến trúc render đúng cho từng trang và giữ phần tĩnh ở Server với 0 KB JS; tách JS phụ bằng `dynamic()`, lazy load ảnh dưới màn hình còn banner đầu gắn WebP + `priority` giữ CLS bằng 0; tận dụng CDN, TanStack Query 60 giây và `React.memo` đúng chỗ để giảm request lẫn render thừa; và cuối cùng luôn đo Lighthouse Lab Trước/Sau kết hợp theo dõi dữ liệu người dùng thật **Field / RUM** ngoài production — đúng tinh thần **kiến trúc đúng, tối ưu trọng tâm và đo lường thực chứng**.”

### Slide 23 · Q&A · Hỏi đáp & Thảo luận · 18:50–20:00

**Nói:** “Phần chia sẻ của tụi mình xin phép dừng ở đây. Cảm ơn mọi người đã kiên nhẫn lắng nghe và theo dõi các demo. Trên màn hình có ba câu hỏi gợi mở khá hay về chuyện chọn SSR/SSG và ranh giới `'use client'`, đặt `dynamic()` với `memo` ra sao, và cách kết hợp Lab với Field data — giờ xin mời cả phòng cùng trao đổi và đặt câu hỏi ạ!”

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
