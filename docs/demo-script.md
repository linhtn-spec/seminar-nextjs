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

**Nói:** “Chào mọi người. Mình là **Thái Ngọc Linh**, hôm nay cùng bạn **Vương An Khang** chia sẻ chuyên đề **Lộ trình Frontend** qua ứng dụng thực hành **Pokédex Lab**. Chắc hẳn ai làm web cũng từng gặp cảnh bấm vào một trang mà chờ mãi mới lên nội dung, hoặc thấy nút rõ ràng rồi mà bấm bị khựng — trải nghiệm đó khiến người dùng thoát trang rất nhanh. Hôm nay tụi mình sẽ đi đúng theo ba chữ **Hiểu đúng – Làm nhanh – Đo chuẩn**: chọn đúng cách render từ gốc, nắm bản chất Core Web Vitals, rồi tối ưu có số đo **Lighthouse** kiểm chứng rõ ràng.”

### Slide 2 · Nội dung trình bày · 0:30–1:00

**Nói:** “Bài chia sẻ gói gọn trong khoảng 18–20 phút theo đúng trình tự mình xử lý hiệu năng trong dự án thật. Phần mở đầu sẽ chốt nhanh bài toán và khung 2 trục phân loại render để khỏi nhớ máy móc. Phần 1 giải quyết gốc rễ kiến trúc với **CSR, SSR, SSG**, ranh giới **Server/Client Components** và **Hydration**. Phần 2 là trọng tâm thực chiến: đo và tối ưu **Core Web Vitals** từ giảm JS, ảnh, cache tới re-render rồi đối chiếu số **Lighthouse Trước/Sau**. Cuối buổi mình dành thời gian cho phần **Q&A** để cả phòng cùng trao đổi.”

### Slide 3 · Bài toán: Tối ưu hiệu năng Web · 1:00–1:35

**Nói:** “Trước khi đi sâu vào kỹ thuật, mình thống nhất bài toán ở đúng ba cột trên màn hình. Một trang web có chỉ số tải kém — phổ biến nhất là **LCP chậm** và **TBT tăng cao** — thường xuất phát từ ba thủ phạm: gói JS quá nặng, ảnh chưa tối ưu hoặc gọi API thừa. Vì vậy thay vì sửa mò từng dòng, giải pháp bài bản gồm hai vế: **chọn kiểu render hợp lý** ngay từ đầu, rồi **tối ưu trúng** vào JS, ảnh và cache. Quan trọng nhất là mọi thay đổi đều được **đo kiểm bằng Lighthouse** qua 3 kiểu render lẫn bảng Trước/Sau sửa code. Để chọn render chuẩn ngay bước đầu, mình qua Slide 4 với hai trục phân loại.”

### Slide 4 · Phân loại rendering theo 2 trục · 1:35–2:10

**Nói:** “Nhắc tới CSR, SSR hay SSG trong Next.js, nếu chỉ học thuộc tên viết tắt thì rất dễ lẫn. Cách nhớ nhanh và chắc nhất là tách theo đúng hai câu hỏi trên màn hình: **ai là người tạo HTML** — trình duyệt phía Client hay máy chủ Server? Và **dựng HTML vào lúc nào** — dựng sẵn từ lúc build hay mỗi lượt có request mới dựng? Ghép hai trục này lại ra ngay công thức ở dải dưới: **CSR là Client**, **SSR là Server cộng Request**, còn **SSG là Server cộng Build**. Bây giờ mình lướt nhanh từng kiểu xem ngoài thực tế đánh đổi ra sao.”

### Slide 5 · CSR: dữ liệu hiện sau JavaScript · 2:10–2:45

**Nói:** “Đầu tiên là **CSR** — tức trình duyệt tự gánh toàn bộ. Như sơ đồ trên slide, server chỉ trả về khung HTML gần như rỗng kèm gói JavaScript; trình duyệt phải tải JS, chạy xong rồi mới gọi API lấy dữ liệu về vẽ giao diện. Đánh đổi rất rõ: ưu điểm là **server nhẹ** và các thao tác sau khi tải rất mượt, nhưng lần mở đầu người dùng phải đợi kép — vừa chờ tải JS vừa chờ API nên **LCP dễ chậm**, kèm bất lợi về SEO. Vì vậy CSR hợp nhất với màn hình dashboard sau đăng nhập, hoặc các **widget nhiều state** tương tác liên tục như bộ lọc hay biểu đồ động. Vậy còn những trang công khai cần SEO, không thể bắt người dùng nhìn khung trắng đợi API thì sao? Lúc đó mình đẩy việc dựng HTML lên máy chủ với **SSR**.”

### Slide 6 · SSR: HTML theo từng request · 2:45–3:25

**Nói:** “Với **SSR**, toàn bộ việc dựng trang đảo ngược lên máy chủ: cứ có request tới là server lấy dữ liệu mới nhất, ghép sẵn HTML đầy đủ rồi trả về, nên trình duyệt nhận xong là hiện nội dung ngay — cực kỳ tốt cho SEO và cá nhân hóa. Tất nhiên phần đánh đổi cũng đi thẳng vào hạ tầng: lượt truy cập càng đông server càng **tốn CPU**, và API phía sau mà chậm thì kéo **LCP tăng** theo ngay lập tức. Cho nên SSR dành đúng cho trang đòi hỏi **dữ liệu luôn mới** hoặc thay đổi theo từng **user / session**. Nhưng hãy nghĩ tới một trường hợp rất quen: nếu 10.000 người cùng mở một bài tin tức giống hệt nhau, chẳng lẽ server cứ lặp lại việc ghép cái HTML y hệt đó 10.000 lần? Rất lãng phí tài nguyên — và đó chính là lý do **SSG** ra đời.”

### Slide 7 · SSG: HTML tạo khi build · 3:25–4:05

**Nói:** “Ở **SSG** (*Static Site Generation*), toàn bộ việc đọc dữ liệu và xuất sẵn file HTML được làm gọn một lần duy nhất lúc build đóng gói, rồi đẩy hết file tĩnh lên **CDN** — tức mạng lưới máy chủ đặt rải gần người dùng. Ai vào trang thì trạm CDN gần nhất phát ngay file HTML sẵn có về, không phải chờ server gốc tính lại nên tốc độ cực nhanh, trình duyệt cũng đỡ gánh JS vẽ lại khung trang nên **TBT rất thấp**. Hạn chế duy nhất là nội dung nằm tĩnh tới lần build kế tiếp. Khi cần cập nhật định kỳ mà không muốn build lại cả hệ thống, mình bật cơ chế **ISR** (*Incremental Static Regeneration* — tái tạo trang tĩnh ở chế độ nền): chỉ cần hẹn chu kỳ làm mới, chẳng hạn 60 giây, người dùng vẫn nhận ngay bản tĩnh sẵn trên CDN cho mượt, còn quá hạn đó server tự âm thầm dựng lại bản mới ở phía sau cho lượt tiếp theo. Vì thế với blog, tài liệu (docs), landing page hay danh mục ít đổi, SSG gần như là lựa chọn mặc định. Lý thuyết ba kiểu tới đây là đủ — giờ mình nhìn bảng tổng hợp và mở trình duyệt kiểm chứng tận mắt.”

### Slide 8 · So sánh nhanh: CSR, SSR và SSG & Demo 1 · 4:05–6:00

**Nói:** “Bảng này gom lại năm tiêu chí cốt lõi để mọi người dễ đối chiếu nhanh: HTML ban đầu, thời điểm render, SEO, tốc độ hiển thị và chi phí server. Để không dừng ở lý thuyết trên slide, mình mở thẳng Pokédex Lab kiểm tra hai dấu vết rõ nhất: mã HTML gốc trong **View Page Source** và request ở tab **Network** của cả CSR, SSR lẫn SSG.”

**Demo (khoảng 2 phút):** Mở [/csr](http://localhost:3000/csr), bật DevTools tab **Network** lọc **Fetch/XHR** và tải lại để chỉ rõ request `/api/pokemon` chỉ chạy sau khi có JS. Sang [/ssr](http://localhost:3000/ssr) và [/ssg](http://localhost:3000/ssg), mở **View Page Source** tìm `data-pokemon-id="25"` để chứng minh dữ liệu đã nằm sẵn trong HTML đầu trước khi JS chạy. Sau đó mở [/visualizer](http://localhost:3000/visualizer) hoặc đối chiếu nhanh trong IDE `force-dynamic` ở `app/ssr/page.tsx` và `force-static` ở `app/ssg/page.tsx`.

### Slide 9 · Khi nào dùng CSR, SSR hay SSG? · 6:00–6:35

**Nói:** “Qua phần demo vừa rồi có thể chốt gọn theo hai câu hỏi thực tế: trang có **cần SEO** không, và **tính chất tương tác hay độ mới dữ liệu** ra sao? Nếu màn hình **tương tác cao nhưng ít cần SEO** — như dashboard, app sau login hay các widget lọc, biểu đồ động — thì dùng **CSR** cho nhẹ server. Nếu **cần SEO và nội dung phải mới theo từng lượt truy cập**, chẳng hạn dựng lại theo từng request hay cá nhân hóa theo user, lúc đó chọn **SSR**. Còn với trang công khai **cần SEO mà nội dung ít thay đổi** như blog, docs hay landing page, mình dựng sẵn HTML qua **SSG** và đẩy lên CDN để phục vụ nhanh nhất. Điểm hay của Next.js là cho phép kết hợp linh hoạt cả ba ngay trong cùng một app theo từng trang. Tuy nhiên chọn đúng *lúc nào tạo HTML* mới là nửa đầu câu chuyện — trong App Router còn một chỗ rất dễ làm phình gói JavaScript tải xuống, đó là ranh giới giữa **Server Component** và **Client Component**.”

### Slide 10 · Server và Client Components · 6:35–7:15

**Nói:** “Theo mặc định, mọi component trong Next.js đều là **Server Component** — chạy hoàn toàn trên máy chủ, đọc DB trực tiếp, giữ bí mật API key an toàn, và điểm ăn tiền nhất là tốn đúng **0 KB JavaScript** gửi xuống trình duyệt. Chỉ chỗ nào cần nút bấm, ô lọc hay form — tức là có **state, `useEffect` hoặc Web API** của trình duyệt — thì mới đánh dấu `'use client'`. Ngoài dự án thật mình gặp rất nhiều bạn quen tay đặt `'use client'` ngay từ file `page.tsx` ngoài cùng chỉ vì một ô tìm kiếm nhỏ xíu bên trong, vô tình kéo cả phần tĩnh thành JS hết. Nguyên tắc vàng ở đây rất gọn: **đẩy `'use client'` xuống sát phần tương tác nhất có thể**.”

### Slide 11 · Khi nào dùng Server / Client? & Demo · 7:15–8:25

**Nói:** “Áp dụng đúng nguyên tắc đó vào màn hình Pokédex, cây thành phần trên slide được tách rất sạch: phần `<Page />` trên Server đảm nhiệm việc tải dữ liệu và giữ bí mật khóa API hay logic nhạy cảm ở phía máy chủ, rồi chỉ truyền mảng kết quả xuống đúng nhánh `<Filter />` nhỏ ở Client — nơi cần state, sự kiện và Web API của trình duyệt để lọc tìm kiếm. Mình mở route `/components` ra để đối chiếu code thực tế và thử luôn giao diện ở hai thời điểm trước và sau khi JS chạy.”

**Demo (khoảng 1 phút):** Mở [/components](http://localhost:3000/components) song song với `app/components/page.tsx` và `components/pokedex-filter.tsx`. Chỉ rõ `getPokemon()` chạy trên server và `'use client'` chỉ bao quanh `PokedexFilter`. Bấm thử nút **HTML ban đầu** để thấy danh sách đã hiện sẵn trong HTML nhưng ô lọc bị khóa trước khi hydrate, rồi chuyển sang **Sau hydration** và gõ `"Pikachu"` để minh họa phần tương tác hoạt động ngay trên trình duyệt.

### Slide 12 · Hydration: Gắn tương tác cho HTML · 8:25–9:00

**Nói:** “Khoảnh khắc chuyển từ *HTML ban đầu* sang *Sau hydration* mọi người vừa thấy trên demo chính là cơ chế **Hydration** gồm ba bước trên màn hình. Bước 1 server trả HTML sẵn để người dùng thấy ngay giao diện chứ không nhìn màn hình trắng; nhưng tích tắc đầu khi JS chưa nạp xong thì nút bấm chưa gắn sự kiện nên chưa phản hồi. Bước 2 và bước 3 trình duyệt tải xong gói JS rồi gắn event handler vào từng phần tử, lúc này trang mới tương tác trọn vẹn. Và hãy chú ý dòng cảnh báo đỏ bên dưới — đây là cầu nối sang Phần 2: nếu gói JS gửi xuống quá nặng làm Hydration kéo dài, người dùng thấy nút rõ ràng mà bấm bị đơ, đẩy **TBT** và **INP** tăng vọt.”

### Slide 13 · Core Web Vitals: 3 chỉ số cốt lõi · 9:00–9:50

**Nói:** “Bước sang Phần 2, để đánh giá hiệu năng bằng con số thay vì cảm tính kiểu 'mở thấy cũng nhanh', Google chuẩn hóa thành bộ ba **Core Web Vitals** gắn trực tiếp với ba trải nghiệm của người dùng. Thứ nhất, mở trang lên có thấy phần nội dung chính nhanh không? Đó là **LCP (*Largest Contentful Paint*)**, cần giữ **dưới 2,5 giây**. Thứ hai, bấm nút hay gõ phím có phản hồi tức thì không? Đó là **INP (*Interaction to Next Paint*)**, ngưỡng tốt là **dưới 200 mili giây**. Thứ ba, trang đang tải có bị nhảy chữ xô lệch bố cục không? Là **CLS (*Cumulative Layout Shift*)**, giữ **dưới 0,1**. Còn ở dải bên dưới, vì chạy Lighthouse tự động không có người thật bấm để đo INP, nên mình theo dõi thêm **FCP (*First Contentful Paint*)**, **TBT (*Total Blocking Time*)** để bắt bệnh nghẽn JS lúc tải trang, cùng dung lượng JavaScript. Nhưng đo những số này ở đâu cho đáng tin? Câu trả lời nằm ở hai nguồn dữ liệu trên Slide 14.”

### Slide 14 · Lab Data và Field Data · 9:50–10:25

**Nói:** “Muốn đọc số liệu hiệu năng cho đúng, mình cần tách bạch hai nguồn là **Lab Data** và **Field Data** — hiểu nôm na là *đo mô phỏng trong phòng lab* với *đo ngoài thực tế*. **Lab Data** dùng Lighthouse hay DevTools chạy trên cấu hình máy và mạng cố định sẵn; nhờ điều kiện giống hệt nhau nên cực kỳ công bằng để so sánh xem sửa đoạn code vừa rồi có giúp web nhanh hơn thật không — đó là lý do các bài đo hôm nay dùng Lab Data. Còn khi đưa lên production, **Field Data** mới là số liệu phản ánh máy và mạng thật của người dùng qua Chrome (**CrUX**) hoặc thư viện `web-vitals`, thường lấy phân vị **p75** tức bảo đảm ít nhất 75% lượt truy cập đạt chuẩn tốt — và chỉ dữ liệu thực tế này mới đo chuẩn được **INP** từ thao tác bấm thật. Vậy để chạy Lab Data bằng Lighthouse sao cho công bằng và không bị nhiễu, mình khóa chặt ba quy chuẩn ở Slide 15.”

### Slide 15 · Quy chuẩn đo Lighthouse công bằng · 10:25–10:55

**Nói:** “Nhiều bạn hay test nhầm bằng cách đo thẳng trên `next dev` hoặc chạy Lighthouse đúng một lượt rồi chốt số — làm vậy rất thiếu chính xác vì dev server vừa gánh hot-reload vừa chưa nén bundle hay xuất HTML tĩnh giống lúc chạy thật. Nên nhóm mình khóa đúng ba quy chuẩn trên màn hình: một là chỉ đo bản **production build** ở **chế độ Mobile chuẩn**, vì chế độ này giả lập mạng chậm kèm **CPU yếu đi 4 lần** — đủ khắc nghiệt để lộ rõ nút thắt JS hay ảnh nặng, chứ đo Desktop máy khỏe quá thì chưa tối ưu cũng dễ chạm 99–100, không thấy khác biệt. Hai là chạy lặp **3 lượt liên tiếp rồi lấy trung vị** cho hết nhiễu dao động CPU. Và ba là giữ cố định **đúng 9 Pokémon Kanto** làm mẫu dữ liệu chung. Giữ đúng ba điều kiện đó, đây là kết quả đo thực tế của ba kiểu render.”

### Slide 16 · Demo 1 · Kết quả Lighthouse: CSR, SSR, SSG · 10:55–12:10

**Nói:** “Nhìn thoáng qua bảng số liệu trên màn hình, cả ba kiểu đều đạt **99–100 điểm Performance** và giữ **CLS = 0**, vì bộ mẫu chỉ có 9 Pokémon gọn nhẹ kèm khung giữ chỗ sẵn. Nhưng soi kỹ xuống hai hàng cuối là thấy rõ cái giá của kiến trúc: bên **CSR** phải gánh **183,6 kB JavaScript** qua **15 request** vì tải thêm TanStack Query và tự gọi API lấy danh sách, đẩy thời gian chặn luồng chính **TBT lên tới 121 ms**. Trong khi đó **SSR** và **SSG** gọn hơn hẳn với **139,3 kB** và **10 request**; riêng **SSG đạt trọn 100 điểm cùng TBT thấp nhất chỉ 80 ms**. Còn một điểm rất hay ở dòng **FCP / LCP**: sao SSR lại ra **607 ms**, nhanh hơn cả **756 ms** của SSG? Vì đây là bài đo một người dùng trên máy local, SSR đọc thẳng tệp JSON tại chỗ; còn ra production khi nhiều user cùng truy cập hay server phải đợi database chậm, LCP của SSR sẽ đội lên ngay — lúc đó **SSG phát qua CDN** vẫn nhanh và ổn định nhất. Giờ mình mở nhanh trang `/benchmark` xem biểu đồ trực quan, rồi sang Slide 17 xử lý hai thứ làm ứng dụng thật chậm đi nhiều nhất: **JS dư thừa** và **tài nguyên tải đầu trang**.”

**Demo (khoảng 1 phút):** Mở [/benchmark](http://localhost:3000/benchmark), chỉ vào biểu đồ cột **LCP** (*Nội dung lớn nhất xuất hiện sau bao lâu?*) và bảng **Tổng quan tải trang** (`Điểm / 100` và `Request`); bấm mở nhanh mục **Xem đầy đủ 8 chỉ số CSR / SSR / SSG** để đối chiếu dung lượng JS (`187.969 B` ở CSR vs `142.659 B` ở SSR/SSG) và TBT (`121 ms` vs `80 ms`). Nhắc thêm ghi chú ngay dưới biểu đồ LCP: CSR đạt `758 ms` vì Lighthouse đo tiêu đề trang đã có sẵn trong HTML đầu, còn thời điểm thẻ Pokédex thật hiện ra phụ thuộc request `/api/pokemon`.

### Slide 17 · Giảm JS ban đầu & Lazy load (Hạ TBT) · 12:10–13:50

**Nói:** “Từ bảng đo vừa rồi, câu hỏi đặt ra là: làm sao cắt bớt lượng **JS và tài nguyên tải thừa** ngay lúc người dùng mới mở trang? Mình đi đúng theo ba bước trên màn hình. Bước 1 là **thu gọn phía Client**: phần danh sách tĩnh không có tương tác cứ giữ nguyên ở **Server Component** cho tốn **0 KB JS**, chỉ tách đúng nhánh cần bấm lọc ra Client thay vì bọc `'use client'` tràn lan cả trang. Bước 2 là **tách bằng `next/dynamic()`** kèm `ssr: false`: những khối nặng nhưng ít người mở ngay — như bảng phân tích 151 loài Pokémon — mình tách thành chunk riêng để không dựng lúc tải HTML đầu, chỉ khi nào người dùng bấm xem mới nạp về, nhờ vậy kéo giảm mạnh cả **JS size lẫn TBT**. Bước 3 là **lazy load ảnh** bên dưới màn hình: cuộn tới đâu tải tới đó để nhường băng thông cho màn hình đầu, nhưng nhớ nguyên tắc sống còn là **tuyệt đối không lazy load tấm banner đầu trang** kẻo tự làm chậm LCP. Bây giờ mình mở DevTools tab Network kiểm chứng trực tiếp cả `dynamic()` lẫn lazy load ảnh.”

**Demo A · Giảm JS với `dynamic()` (khoảng 1 phút):** Mở DevTools → tab **Network**, bật **Disable cache** và chọn lọc **JS**. Mở [http://localhost:3000/labs/js-before](http://localhost:3000/labs/js-before), bấm **F5 (Tải lại)** rồi chỉ xuống **thanh tổng kết ở đáy Network**: tổng JS tải ngay lúc đầu lên tới khoảng **255 kB** vì gói phân tích 151 loài bị gộp sẵn. Chuyển sang [http://localhost:3000/labs/js-after](http://localhost:3000/labs/js-after) (hoặc bấm nút **Sau (After)** trên giao diện) và bấm **F5 (Tải lại)**: tổng JS ban đầu rớt xuống chỉ còn khoảng **148 kB** (giảm ~42%). Tiếp theo bấm nút **Clear (`🚫`)** trên Network cho sạch danh sách, rồi cuộn xuống bấm **Tải và mở phân tích 151 Pokémon** — ngay lập tức chỉ có đúng một chunk `.js` mới được nạp thêm theo nhu cầu.

**Demo B · Lazy load ảnh khi cuộn (khoảng 35 giây):** Chuyển sang [http://localhost:3000/lazy-load](http://localhost:3000/lazy-load), trong DevTools đổi bộ lọc từ **JS** sang **Img**, bấm **Clear (`🚫`)** rồi **F5 (Tải lại)** — cả giao diện báo **1/3 ảnh đã tải** lẫn Network chỉ hiện mỗi ảnh đầu tiên `kanto.webp`. Sau đó cuộn **bên trong khung thư viện ảnh** để thấy số đếm tăng lên **3/3 ảnh đã tải** cùng lúc `rendering-lab.webp` và `benchmark-lab.webp` mới bắt đầu tải khi lọt vào vùng nhìn thấy.

### Slide 18 · Tối ưu ảnh & Banner priority (Giảm LCP · CLS = 0) · 13:50–14:55

**Nói:** “Như vậy các phần phụ và ảnh bên dưới đã được hoãn lại hợp lý; ngược lại với tấm **banner ngay đầu màn hình** — chính là phần tử quyết định **LCP** — mình phải ưu tiên kéo về càng sớm càng tốt. Một lỗi ngoài thực tế rất hay bị bỏ sót là giữ file PNG gần một megabyte mà quên gắn `priority`, khiến trình duyệt tải xong hết script mới lọ mọ đi tải banner. Cách khắc phục rất gọn với ba điểm trên slide: gắn **`priority`** lên `<Image>` để Next.js tự chèn preload ngay trong `<head>`, nén từ PNG **989 KB** sang WebP còn **30,6 KB** (nhẹ đi gần **97%**), và khai báo đủ **`width` / `height`** khóa khung trước nên **CLS = 0**. Mình mở Waterfall trên Network xem thứ tự ưu tiên thay đổi rõ rệt ra sao.”

**Demo (khoảng 1 phút):** Trong DevTools tab **Network**, chuyển bộ lọc về **All** (giữ **Disable cache**) để nhìn trọn thứ tự tải HTML, script và ảnh. Mở [http://localhost:3000/labs/banner-before](http://localhost:3000/labs/banner-before) và bấm **F5**: trong cột Waterfall, ảnh PNG nặng (`banner-kanto-raw.png`, ~989 KB) mãi tới sau các file JS mới bắt đầu tải. Chuyển sang [http://localhost:3000/labs/banner-after](http://localhost:3000/labs/banner-after) rồi bấm **F5**: ảnh WebP gọn nhẹ (`banner-kanto.webp`, ~30,6 KB) được ưu tiên `High` và tải ngay đầu danh sách ngay sau document HTML.

### Slide 19 · Cache đa tầng & Server State (Giảm Request) · 14:55–15:35

**Nói:** “Tới đây mình đã giải quyết gọn lần mở trang đầu tiên. Nhưng khi người dùng đóng mở lại danh sách hay chuyển trang qua lại, làm sao để tránh gọi đi gọi lại cùng một dữ liệu? Câu trả lời nằm ở **Cache đa tầng** gồm hai lớp. Lớp ngoài mạng là trang tĩnh SSG đặt trên **CDN** gần người dùng giúp giảm mạnh thời gian chờ byte đầu tiên (**TTFB**), đi kèm hai cơ chế HTTP: **`Cache-Control`** giống như *hạn sử dụng*, cho phép dùng ngay bản cache khi còn hạn mà khỏi hỏi server; còn khi hết hạn, **`ETag`** đóng vai trò *mã vân tay kiểm tra phiên bản* — nếu server xác nhận nội dung chưa đổi thì dùng lại bản cũ luôn, đỡ tải lại cả gói lớn. Ở lớp thứ hai trong trình duyệt với dữ liệu động từ API — gọi là **Server State** vì dễ cũ hoặc lỗi mạng — tụi mình dùng **TanStack Query**: gắn cho mỗi API một nhãn **`queryKey`** để lưu tạm vào RAM trình duyệt với độ tươi **`staleTime` 60 giây**, giúp mở lại trong 1 phút không phát sinh request mới và lo gọn luôn loading, báo lỗi hay retry. Nhưng ngay cả khi chẳng gọi thêm API nào, giao diện vẫn có thể bị khựng — lý do nằm ở Slide 20.”

### Slide 20 · React.memo & Kiểm soát re-render (Giảm TBT) · 15:35–16:55

**Nói:** “Lý do nằm ngay ở cơ chế render mặc định của React: hễ state của component cha thay đổi là toàn bộ component con bên dưới tự vẽ lại hết, dù props truyền xuống không hề đổi. Với component con nặng, những lượt vẽ thừa đó đốt CPU và làm tăng **TBT**. Bọc **`React.memo`** giúp React so sánh nông props cũ và mới: còn giống nhau thì giữ nguyên UI cũ cho nhẹ luồng chính. Tuy nhiên kinh nghiệm thực tế là **đừng bọc `React.memo` tràn lan** mọi chỗ — vì bản thân phép so sánh cũng tốn chi phí, mà hễ cha tạo mới object hay arrow function mỗi lần render thì `React.memo` vẫn chạy lại như thường. Giờ mình sang thẳng trang `/performance` để thử thực tế cả hai cơ chế: phía trên là đối chiếu re-render với `React.memo`, còn bên dưới là cache 60 giây của TanStack Query.”

**Demo A · Đối chiếu `React.memo` (khoảng 35 giây):** Trên [/performance](http://localhost:3000/performance), nhìn vào khung **Memoization** bên phải (hai ô ban đầu đều ở `1 lần commit`). Bấm **Tăng bộ đếm cha** 2 lần: chỉ state đếm của component cha đổi nên ô **Component thường** tăng lên `2` rồi `3 lần commit`, còn ô **Có React.memo** nhận cùng props cũ nên đứng yên ở `1 lần commit`. Sau đó bấm **Đổi khu khảo sát**: lần này prop khu vực đổi (`1 → 2`) nên cả hai ô cùng tăng thêm `1` (`4` và `2 lần commit`) và cập nhật chỉ số giả lập mới.

**Demo B · Cache & xử lý lỗi với TanStack Query (khoảng 45 giây):** Mở DevTools tab **Network**, đổi bộ lọc sang **Fetch/XHR** rồi bấm **Clear (`🚫`)** để xóa request `/api/pokemon` lúc mới vào trang. Kéo xuống mục **Server state với TanStack Query**: (1) bấm **Ẩn danh sách** rồi bấm **Mở lại danh sách** trong vòng 60 giây (`staleTime`) — danh sách hiện lại tức thì từ cache, dòng trạng thái ghi **Có dữ liệu trong cache** và tab Network **không phát sinh request mới nào**; (2) bấm **Gọi lại API** — ép gửi ngay một request `GET /api/pokemon` (`200`) xuất hiện trên Network; (3) bấm **Mô phỏng lỗi API** — Network báo request `/api/pokemon?loi=1` lỗi **`503`** và UI hiện thông báo lỗi kèm nút **Thử lại**, cuối cùng bấm **Khôi phục API** để khôi phục danh sách.

### Slide 21 · Demo 2 · Lighthouse thay đổi trước & sau sửa code · 16:55–18:05

**Nói:** “Sau khi đi qua tất cả kỹ thuật trên, câu hỏi quan trọng nhất là: **Lighthouse chấm thay đổi bao nhiêu?** Nhìn thẳng vào hai bảng Trước/Sau trên màn hình là có câu trả lời ngay. Ở thí nghiệm tách JS với `dynamic()`, dung lượng JavaScript giảm **42%** từ **255,4 xuống 148,4 kB**, kéo thời gian chặn luồng chính **TBT rớt tới 75%** từ **370 ms còn 91 ms**, đưa điểm Performance từ **91 vọt thẳng lên 100**. Còn ở thí nghiệm banner `priority` và WebP, JS lẫn FCP và TBT gần như giữ nguyên, nhưng **LCP giảm được 358 ms** — từ **2.166 xuống còn 1.808 ms** (nhanh hơn **17%**), **CLS giữ tròn 0**, và điểm Performance nhích nốt từ **99 lên trọn 100 (+1 điểm)**. Mình mở trang `/benchmark#before-after` rà nhanh đủ 6 chỉ số trực tiếp trước khi chốt lại bài.”

**Demo (khoảng 1 phút):** Mở [/benchmark#before-after](http://localhost:3000/benchmark#before-after), rà nhanh qua đủ 6 chỉ số `Performance`, `LCP`, `CLS`, `TBT`, `FCP`, `Dung lượng JS` ở hai bảng Trước/Sau; có thể bấm trực tiếp vào link từng bảng trên slide sang [/labs/js-before](http://localhost:3000/labs/js-before), [/labs/js-after](http://localhost:3000/labs/js-after), [/labs/banner-before](http://localhost:3000/labs/banner-before), [/labs/banner-after](http://localhost:3000/labs/banner-after) nếu cần đối chiếu sâu.

### Slide 22 · Tổng kết: Tối ưu hiệu năng Web · 18:05–18:50

**Nói:** “Để tóm gọn lại toàn bộ buổi hôm nay thành checklist mang về áp dụng ngay, mọi người chỉ cần nhớ bốn bước trên màn hình. Một là chọn kiến trúc render **SSG / SSR / CSR** đúng từng trang và giữ phần UI tĩnh ở Server với **0 KB JS**. Hai là tách JS phụ bằng **`dynamic()`**, lazy load ảnh bên dưới, còn banner đầu dùng WebP + `priority` giữ **CLS = 0**. Ba là tận dụng **CDN**, **TanStack Query 60 giây** và **`React.memo`** đúng chỗ để triệt tiêu request lẫn render thừa. Và bốn là luôn đo **Lighthouse Lab Trước/Sau** kết hợp theo dõi dữ liệu người dùng thật **Field / RUM** ngoài production — giữ đúng công thức **Kiến trúc đúng × Tối ưu trọng tâm × Đo lường thực chứng**.”

### Slide 23 · Q&A · Hỏi đáp & Thảo luận · 18:50–20:00

**Nói:** “Phần trình bày của tụi mình tới đây là trọn vẹn. Xin cảm ơn mọi người đã lắng nghe và đồng hành qua các phần demo thực tế. Trên màn hình có sẵn ba chủ đề gợi mở xoay quanh chuyện chọn SSR/SSG và ranh giới `'use client'`, cách đặt `dynamic()` với `memo`, và kinh nghiệm kết hợp Lab với Field data — giờ xin mời cả phòng đặt câu hỏi để tụi mình cùng trao đổi sâu hơn ạ!”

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
