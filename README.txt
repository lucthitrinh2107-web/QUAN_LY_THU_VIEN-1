HỆ THỐNG QUẢN LÝ THƯ VIỆN (HTML / CSS / JAVASCRIPT)

1. Cách dùng:
- Đây là ứng dụng web tĩnh. Có thể đưa toàn bộ thư mục lên dịch vụ hosting tĩnh để nhận đường liên kết HTTPS; không cần server riêng.
- Khi đưa lên hosting, chọn thư mục gốc có index.html, style.css, js, images và db.json.
- Cần mở bằng HTTPS hoặc localhost (không mở trực tiếp bằng đường dẫn file) vì đăng nhập dùng Web Crypto và db.json được tải bằng fetch.

2. Lưu và chuyển dữ liệu:
- Dữ liệu mẫu được nạp lần đầu từ db.json. Sau đó, thay đổi được lưu trong LocalStorage của trình duyệt và máy hiện tại.
- Mỗi máy tính hoặc trình duyệt có dữ liệu riêng; ứng dụng không tự đồng bộ giữa các máy.
- Để chuyển dữ liệu sang máy khác, dùng "Lưu tệp JSON" ở máy cũ rồi "Nhập JSON" ở máy mới.
- Phiên đăng nhập không nằm trong tệp JSON; sau khi nhập JSON, nếu tài khoản đang dùng không còn trong dữ liệu thì phải đăng nhập lại.

Lưu ý bảo mật:
- Đây là web chạy hoàn toàn ở trình duyệt, không có xác thực phía máy chủ nên KHÔNG an toàn tuyệt đối: ai mở công cụ nhà phát triển đều có thể sửa dữ liệu. Chỉ dùng cho mục đích trình diễn/học tập, không lưu thông tin nhạy cảm.
- Mật khẩu được băm SHA-256 kèm salt, không lưu chữ thường. Phiên đăng nhập chỉ nằm trong sessionStorage (đóng tab là đăng xuất).
- Tài khoản quản trị mặc định: admin. Mật khẩu được cấp riêng, không ghi trong tài liệu này; hãy đặt mật khẩu mới trước khi công khai.
- Cách đặt mật khẩu admin mới: mở web, bấm F12 > Console, chạy:
  (async()=>{const m=prompt("Mật khẩu mới");const s=taoMuoi();console.log(JSON.stringify({salt:s,passwordHash:await bamMatKhau(m,s)}))})()
  rồi dán salt và passwordHash vào tài khoản admin trong db.json và trong js/data.js (mục users của DU_LIEU_MAC_DINH).
- Tài khoản đăng ký mới chỉ có quyền xem. Để cấp quyền quản trị: "Lưu tệp JSON", sửa "role": "user" thành "admin" cho tài khoản đó, rồi "Nhập JSON".

3. Phân quyền:
- Khách và người dùng thường: xem thống kê, tra cứu, in danh sách.
- Quản trị viên: thêm, sửa, xóa, lập phiếu mượn, xác nhận thu phạt, trả sách, lưu/nhập JSON.

4. Chức năng:
- Thống kê tổng quan và biểu đồ.
- Quản lý Sách, Thể loại, Nhà xuất bản (thêm, sửa, xóa, in danh sách). Trang Độc giả chỉ xem và in; độc giả mới (kèm khoa, ngành mới nếu cần) được thêm khi lập phiếu mượn.
- Không cho xóa dữ liệu đang được dùng (sách/độc giả có phiếu mượn, thể loại/NXB đang gắn với sách).
- Lập phiếu mượn (kiểm tra tồn kho, ngày hẹn trả) và trả sách; sách quá hạn phạt 5.000 đồng/ngày và phải thu phạt trước khi trả.
- In phiếu thống kê sách đã mượn của từng độc giả.
