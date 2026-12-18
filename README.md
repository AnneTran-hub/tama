# TaMa – Quản lý môn học, bài tập và hạn nộp cho sinh viên

**TaMa** (Task Manager) là một website giúp sinh viên quản lý **môn học**, **bài tập** của từng môn và **hạn nộp**.
Ứng dụng chạy hoàn toàn trên trình duyệt (Single Page Application), dữ liệu lưu trong `localStorage`, không cần máy chủ hay đăng nhập.

Đồ án cuối kỳ môn **Chuyên đề Front-End**.

## Chức năng chính

| Trang | Đường dẫn | Chức năng |
|---|---|---|
| Tổng quan | `/` | vòng tròn % hoàn thành, 4 ô thống kê (tổng, hoàn thành, sắp đến hạn, quá hạn), thanh phân bố trạng thái, tiến độ từng môn, 6 bài sắp đến hạn |
| Bài tập | `/tasks` | Thêm / sửa / xóa bài tập, đổi trạng thái; tìm kiếm không cần dấu; lọc theo môn, trạng thái, ưu tiên, hạn nộp; sắp xếp; xem dạng **Bảng Kanban** hoặc **Danh sách** |
| Môn học | `/subjects` | Thêm / sửa / xóa môn học (tên không trùng, 8 màu nhận diện), tiến độ từng môn |
| Lịch | `/calendar` | Lịch tháng hiển thị bài tập theo ngày hạn nộp, thêm bài vào ngày đang chọn |
| Cài đặt | `/settings` | Giao diện sáng/tối, tiếng Việt/tiếng Anh, bật nhắc hạn, xuất/nhập file JSON, nạp dữ liệu mẫu, xóa toàn bộ |
| 404 | đường dẫn sai | Trang "Không tìm thấy" |

Ngoài ra:
- **Đếm ngược hạn nộp từng giây**; nhãn đổi màu khi còn ≤ 3 ngày hoặc đã quá hạn.
- **Nhắc hạn**: khi bài chạm mốc còn 24 giờ, còn 1 giờ hoặc quá hạn → hiện toast và thông báo của trình duyệt.
- **Hoàn tác**: xóa bài tập, xóa môn học, xóa toàn bộ đều có nút "Hoàn tác" trong toast.
- **Hộp xác nhận** trước các thao tác lớn (xóa môn còn bài tập, nhập file, nạp dữ liệu mẫu, xóa toàn bộ).
- **Kiểm tra hợp lệ** form: báo lỗi ngay dưới từng ô.
- **Tự lưu**: mọi thay đổi được lưu ngay vào `localStorage`, chân trang hiện "Đã lưu lúc …".
- **Responsive**: dùng được trên điện thoại (sidebar chuyển lên đầu trang).

## Công nghệ

| Công nghệ | Dùng để |
|---|---|
| **Vue 3** (Options API, file `.vue`) | Xây dựng giao diện theo component |
| **Vue Router 4** | Chuyển trang không tải lại (5 trang + 404) |
| **Bootstrap 5.3** (chỉ CSS) + **Bootstrap Icons** | Lưới, nút, form, modal; chế độ tối bằng `data-bs-theme` |
| **Vite** | Chạy thử (dev server) và đóng gói (build) |
| **Vitest** + jsdom | Kiểm thử tự động phần logic (26 test) |
| `localStorage`, Notification API, Blob / FileReader | Lưu dữ liệu, thông báo, xuất/nhập file |

## Cách chạy

Yêu cầu: đã cài **Node.js** (bản 20.19 trở lên, hoặc 22 trở lên).

```bash
cd tama
npm install        # cài thư viện (chỉ cần làm 1 lần)
npm run dev        # chạy thử → mở http://localhost:5173
```

Các lệnh khác:

```bash
npm test           # chạy 26 test
npm run build      # đóng gói ra thư mục dist/
npm run preview    # xem thử bản đã đóng gói
```

Lần đầu mở app sẽ có sẵn **dữ liệu mẫu** để xem thử. Có thể xóa đi ở trang **Cài đặt**.

## Cấu trúc thư mục

```
tama/
├── index.html              Trang HTML duy nhất, có <div id="app"> để Vue gắn vào
├── package.json            Tên thư viện + các lệnh npm
├── vite.config.js          Cấu hình Vite và Vitest
├── public/                 File tĩnh: favicon, font Inter
├── tests/                  Kiểm thử tự động
│   ├── task.test.js            lọc, sắp xếp, thống kê, kiểm tra hợp lệ
│   ├── deadline.test.js        tình trạng hạn, đếm ngược, mốc nhắc, lưới lịch
│   └── storage.test.js         thêm/sửa/xóa, hoàn tác, tự lưu, xuất/nhập
└── src/
    ├── main.js             Điểm khởi động: tạo app, gắn router, chạy đồng hồ + nhắc hạn
    ├── App.vue             Khung chung: sidebar + nội dung trang + hộp thoại + toast
    ├── router.js           Bảng đường dẫn → trang
    ├── style.css           Màu sắc, biến CSS, kiểu dùng chung
    │
    ├── storage.js          KHO DỮ LIỆU: đọc/ghi localStorage, thêm/sửa/xóa/hoàn tác, xuất/nhập
    ├── task.js             Quy tắc bài tập: lọc, sắp xếp, thống kê, kiểm tra hợp lệ
    ├── subject.js          Quy tắc môn học: bảng màu, kiểm tra hợp lệ
    ├── deadline.js         Ngày giờ: đồng hồ, tình trạng hạn, đếm ngược, lưới lịch
    ├── reminders.js        Nhắc hạn (kiểm tra mỗi 15 giây)
    ├── language.js         Hàm dịch t() và định dạng ngày theo ngôn ngữ
    ├── ui.js               Trạng thái giao diện dùng chung: toast, hộp xác nhận, hộp thoại bài tập
    ├── sample.js           Dữ liệu mẫu
    ├── locales/            Câu chữ: vi.js (tiếng Việt), en.js (tiếng Anh)
    │
    ├── views/              Các TRANG (mỗi trang ứng với 1 đường dẫn)
    │   ├── DashboardPage.vue   Tổng quan
    │   ├── TasksPage.vue       Bài tập
    │   ├── SubjectsPage.vue    Môn học
    │   ├── CalendarPage.vue    Lịch
    │   ├── SettingsPage.vue    Cài đặt
    │   └── NotFoundPage.vue    404
    │
    └── components/         Các KHỐI GIAO DIỆN dùng lại
        ├── AppSidebar.vue      Menu bên trái, nút đổi ngôn ngữ / sáng-tối
        ├── PageHeader.vue      Tiêu đề đầu trang
        ├── AppModal.vue        Khung hộp thoại chung
        ├── ConfirmModal.vue    Hộp xác nhận "Đồng ý / Hủy"
        ├── TaskForm.vue        Hộp thoại thêm/sửa bài tập
        ├── SubjectForm.vue     Hộp thoại thêm/sửa môn học
        ├── TaskFilters.vue     Thanh tìm kiếm, lọc, sắp xếp
        ├── TaskColumn.vue      1 cột của bảng Kanban
        ├── TaskItem.vue        Thẻ 1 bài tập
        ├── DeadlineBadge.vue   Nhãn đếm ngược hạn nộp
        └── ToastHost.vue       Nơi hiện các toast
```

**Nguyên tắc chia file:**
- File `.js` trong `src/` chỉ chứa **dữ liệu và logic**, không chứa HTML, nên dễ đọc và dễ test.
- File `.vue` trong `views/` và `components/` lo **hiển thị**: lấy dữ liệu, gọi hàm logic, vẽ ra giao diện.

## Luồng chạy

```
index.html
  └─ main.js        createApp(App) → gắn router → mount("#app") → startClock() → startReminders()
       └─ App.vue   AppSidebar + <router-view> + TaskForm/ConfirmModal (khi mở) + ToastHost
            └─ router.js chọn trang theo đường dẫn → views/*.vue → dùng components/*.vue
```

Dữ liệu chạy một chiều:

```
Người dùng bấm nút trong component
  → gọi hàm trong storage.js (saveTask, deleteTask, …)
  → store (reactive) thay đổi
  → Vue tự vẽ lại mọi trang đang dùng dữ liệu đó
  → watch(store) tự ghi vào localStorage
```

Ví dụ **đổi trạng thái bài tập** sang "Hoàn thành":

1. `TaskItem.vue` gọi `saveTask({ id, status: "done" })`.
2. `storage.js` cập nhật bài tập trong `store`.
3. `TasksPage` tính lại `list` (computed), nên thẻ tự chuyển sang cột "Hoàn thành". Ô thống kê ở sidebar và trang Tổng quan cũng tự cập nhật.
4. `watch(store)` lưu vào `localStorage`, chân trang đổi giờ "Đã lưu lúc …".

## Mô hình dữ liệu

Toàn bộ dữ liệu là một object, lưu trong `localStorage` với khóa `tama-data`:

```js
{
  subjects: [{ id, name, teacher, color }],                     // color: 1–8
  tasks:    [{ id, title, subjectId, description,
               priority, status, deadline, createdAt }],         // priority: high|medium|low, status: todo|doing|done
  settings: { theme, lang, remind }                              // theme: light|dark, lang: vi|en
}
```

Một môn học có nhiều bài tập (liên kết bằng `task.subjectId`). Xóa môn học thì xóa luôn các bài tập của môn đó.

## Kiểm thử

```bash
npm test
```

Có 26 test, chia làm 3 file, kiểm tra phần logic quan trọng nhất:
- **lọc và sắp xếp**: tìm kiếm không dấu, kết hợp nhiều điều kiện lọc;
- **thống kê**;
- **kiểm tra hợp lệ**: tên quá ngắn, hạn ở quá khứ, tên môn trùng;
- **tính hạn nộp và đếm ngược**;
- **thêm/sửa/xóa + hoàn tác**;
- **tự lưu**;
- **xuất/nhập file**.

## Hướng phát triển

- Đăng nhập và đồng bộ dữ liệu lên máy chủ (Firebase / Supabase) để dùng trên nhiều thiết bị.
- Kéo – thả thẻ giữa các cột Kanban.
- Nhắc hạn cả khi đã đóng trang (Service Worker, PWA).
- Bài tập lặp lại hằng tuần, chia nhỏ bài tập thành checklist.
- Biểu đồ thống kê theo tuần / tháng.
- Đồng bộ với Google Calendar.
