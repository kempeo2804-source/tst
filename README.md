# TST Education V4 — hướng dẫn triển khai
Prototype độc lập phục vụ thực tập, không phải website hoặc hệ thống tài khoản chính thức của TST. Chỉ sử dụng dữ liệu thử nghiệm. Ảnh minh họa AI từ V3; biểu tượng chứng chỉ là biểu tượng chung, không phải logo chính thức.

## 1. Supabase
1. Tạo project mới tại https://supabase.com/dashboard. Không dùng database thật của TST.
2. SQL Editor → New query → dán toàn bộ `schema.sql` → Run một lần. SQL tạo profiles, programmes, requests, favourites, trigger và RLS.
3. Project Settings / API hoặc Connect: lấy Project URL và publishable key (hoặc anon key cũ). Điền vào `assets/config.js`. Không dùng service_role hoặc secret key. Public key được phép xuất hiện ở frontend.
4. Authentication → Providers → Email: bật email/password, giữ xác nhận email. Nếu gửi mail bị giới hạn, cấu hình SMTP riêng hoặc tạo tài khoản thử nghiệm bằng Dashboard.
5. Authentication → URL Configuration: Site URL là URL GitHub Pages của bạn, ví dụ https://USERNAME.github.io/tst-education-v4/ . Thêm Redirect URLs chính xác cho dashboard.html và reset.html trên URL đó. Nếu chạy local, thêm URL localhost tương ứng.
6. Đăng ký hai tài khoản thử nghiệm, xác nhận email. Authentication → Users lấy UUID của tài khoản quản trị. SQL Editor chạy `update public.profiles set role='admin' where id='UUID_THAT';` (thay UUID). Không cấp quyền admin cho tài khoản công khai. Đăng nhập lại, mở admin.html.

## 2. GitHub Pages
Giải nén ZIP. Upload nội dung bên trong (index.html, assets, các trang HTML, .nojekyll) vào root repository public. Settings → Pages → Deploy from a branch → main → /(root) → Save. Không upload bất kỳ secret nào. Nếu dùng repo V3, thay file cũ bằng bản mới; giữ nguyên URL. Có thể dùng VS Code Live Server để xem local; không mở file:// khi kiểm thử module đăng nhập.

## 3. Google Sites
Pages → + → Full page embed → dán URL GitHub Pages → Preview → Publish sau khi kiểm tra. Nếu phiên đăng nhập hoặc email reset gặp vấn đề trong iframe, mở trực tiếp URL GitHub Pages ở tab riêng. Không nhập thông tin cá nhân thật vào prototype.

## 4. Kiểm thử bắt buộc sau cấu hình
- User A đăng ký, xác nhận email, đăng nhập, sửa hồ sơ, lưu/xóa yêu thích, gửi yêu cầu đăng ký.
- User B không nhìn thấy hồ sơ/yêu cầu của A; truy cập admin.html phải bị từ chối. Thử gọi API cập nhật role/status bằng user thường phải thất bại.
- Admin xem danh sách tài khoản, chỉnh tên/trạng thái chương trình trong portal, duyệt/từ chối yêu cầu. User A thấy trạng thái mới.
- Đăng xuất, đặt lại mật khẩu qua email, kiểm tra mobile và iframe Google Sites.
- Danh mục marketing là HTML tĩnh kế thừa V3; thay đổi chương trình trong admin chỉ tác động danh mục portal/đăng ký, không tự sửa HTML. Không có thanh toán, LMS, xóa tài khoản hoặc quản lý mật khẩu người khác. Quản trị role qua SQL Editor.
- Nội dung chương trình kế thừa V3, chưa xác minh lại toàn bộ; trang thiếu dữ liệu ghi rõ cần xác nhận. Liên kết Official website giữ nguyên mục đích.
