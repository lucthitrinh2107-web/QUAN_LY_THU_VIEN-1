// navigation.js: điều hướng và xác thực người dùng.
/*
FILE: navigation.js
CHỨC NĂNG: ĐIỀU HƯỚNG VÀ QUẢN LÝ TÀI KHOẢN
CÁC CÔNG VIỆC CHÍNH:
1. Chuyển trang và chuyển tab quản lý sách.
2. Mở biểu mẫu thêm sách.
3. Xử lý đăng nhập, đăng ký và đăng xuất.
4. Hiển thị thông tin và phân quyền người dùng.
5. Ẩn hoặc hiện chức năng quản trị.
6. Lưu dữ liệu và cập nhật giao diện.
*/
// Điều hướng trang và tab quản lý sách.
function moTrang(trang) {
  document.querySelectorAll(".page").forEach(muc => muc.classList.remove("active"));
  document.querySelectorAll(".menu").forEach(muc => muc.classList.remove("active"));
  document.getElementById(trang).classList.add("active");
  document.querySelector('[data-page="' + trang + '"]').classList.add("active");
  document.getElementById("pageTitle").textContent = TIEU_DE_TRANG[trang];
  hienThiTatCa();
}
document.querySelectorAll(".menu").forEach(mucMenu => {
  mucMenu.addEventListener("click", () => moTrang(mucMenu.dataset.page));
});
function moTrangQuanLy(trang, maTab, nutThaoTac) {
  moTrang(trang);
  if (maTab) moTabSach(maTab);
  if (nutThaoTac === "add") moHopThoai("books");
}

function moTabSach(maTab) {
  document.querySelectorAll(".book-tab, .book-tab-panel")
    .forEach(muc => muc.classList.remove("active"));
  document.querySelector('[data-book-tab="' + maTab + '"]').classList.add("active");
  document.getElementById(maTab).classList.add("active");
}

document.querySelectorAll(".book-tab").forEach(the => {
  the.addEventListener("click", () => moTabSach(the.dataset.bookTab));
});
// Đăng nhập, đăng ký và phân quyền nút quản trị.
function hienThiDangNhap() {
  const thongTinNguoiDung = document.getElementById("sidebarUserInfo");
  const nhanVaiTro = document.getElementById("topbarRoleBadge");
  const cacNutTaiKhoan = document.getElementById("authActions");
  const cacNutJSON = document.getElementById("jsonActions");
  const nguoiDung = trangThaiUngDung.nguoiDungHienTai;
  const nutDangXuat = '<button class="btn btn-red" onclick="dangXuat()">🚪 Đăng xuất</button>';

  if (laQuanTriVien()) {
    let html = "👤 <strong>";
    html += thoatKyTuHTML(nguoiDung.fullName);
    html += "</strong><br><small>Quyền: Quản trị viên</small>";
    thongTinNguoiDung.innerHTML = html;
    nhanVaiTro.textContent = "Chế độ: Quản trị viên";
    nhanVaiTro.className = "role-badge admin";
    cacNutTaiKhoan.innerHTML = nutDangXuat;
    cacNutJSON.style.display = "flex";
  } else if (nguoiDung) {
    thongTinNguoiDung.innerHTML = "👤 <strong>" + thoatKyTuHTML(nguoiDung.fullName) +
      "</strong><br><small>Quyền: Người dùng (chỉ xem)</small>";
    nhanVaiTro.textContent = "Chế độ: Chỉ xem";
    nhanVaiTro.className = "role-badge";
    cacNutTaiKhoan.innerHTML = nutDangXuat;
    cacNutJSON.style.display = "none";
  } else {
    thongTinNguoiDung.innerHTML = "🌐 <strong>Người dùng vãng lai</strong><br><small>Chỉ xem và tra cứu</small>";
    nhanVaiTro.textContent = "Chế độ: Chỉ xem";
    nhanVaiTro.className = "role-badge";
    let html = '<button class="btn btn-blue" onclick="moHopThoaiDangNhap(\'login\')">Đăng nhập</button>';
    html += '<button class="btn btn-outline" onclick="moHopThoaiDangNhap(\'register\')">Đăng ký</button>';
    cacNutTaiKhoan.innerHTML = html;
    cacNutJSON.style.display = "none";
  }
  document.querySelectorAll(".admin-only").forEach(muc => {
    muc.style.display = laQuanTriVien() ? "" : "none";
  });
}
function moHopThoaiDangNhap(cheDo) {
  trangThaiUngDung.cheDoXacThuc = cheDo;
  document.getElementById("authForm").reset();
  if (cheDo === "register") {
    document.getElementById("authFullNameGroup").style.display = "grid";
    document.getElementById("authModalTitle").textContent = "Đăng ký tài khoản";
    document.getElementById("authSubmitBtn").textContent = "Đăng ký";
  } else {
    document.getElementById("authFullNameGroup").style.display = "none";
    document.getElementById("authModalTitle").textContent = "Đăng nhập hệ thống";
    document.getElementById("authSubmitBtn").textContent = "Đăng nhập";
  }
  document.getElementById("authModal").classList.add("show");
}
function dongHopThoaiDangNhap() {
  document.getElementById("authModal").classList.remove("show");
}
function chuyenCheDoDangNhap(cheDo) {
  moHopThoaiDangNhap(cheDo);
}
function dangXuat() {
  trangThaiUngDung.nguoiDungHienTai = null;
  luuPhien();
  luuDuLieu();
  hienThiTatCa();
}
document.getElementById("authForm").addEventListener("submit", async suKien => {
  suKien.preventDefault();
  if (!duLieuDaSanSang) {
    return hienThongBao("Dữ liệu chưa sẵn sàng. Hãy tải lại trang.");
  }
  if (!window.crypto || !crypto.subtle) {
    return hienThongBao("Cần mở web bằng HTTPS (hoặc localhost) để đăng nhập an toàn.");
  }
  const cheDo = trangThaiUngDung.cheDoXacThuc;
  const tenDangNhap = document.getElementById("authUsername").value.trim();
  const matKhau = document.getElementById("authPassword").value.trim();
  const hoTen = document.getElementById("authFullName").value.trim();
  const timTaiKhoan = () => coSoDuLieu.users.find(nguoiDung =>
    String(nguoiDung.username || "").trim().toLocaleLowerCase() === tenDangNhap.toLocaleLowerCase());
  let taiKhoan = null;
  let taiKhoanMoi = null;

  try {
    if (cheDo === "register") {
      if (!tenDangNhap || !matKhau || !hoTen) return hienThongBao("Nhập đầy đủ thông tin.");
      if (matKhau.length < 8) return hienThongBao("Mật khẩu tối thiểu 8 ký tự.");
      if (timTaiKhoan()) return hienThongBao("Tên đăng nhập đã tồn tại.");
      const muoi = taoMuoi();
      // Tài khoản đăng ký mới chỉ có quyền xem; quyền admin phải do quản trị viên cấp.
      taiKhoanMoi = {
        username: tenDangNhap, fullName: hoTen, role: "user",
        salt: muoi, passwordHash: await bamMatKhau(matKhau, muoi)
      };
      taiKhoan = taiKhoanMoi;
      coSoDuLieu.users.push(taiKhoanMoi);
    } else {
      taiKhoan = timTaiKhoan();
      let hopLe = false;
      if (taiKhoan && taiKhoan.passwordHash) {
        hopLe = (await bamMatKhau(matKhau, taiKhoan.salt)) === taiKhoan.passwordHash;
      } else if (taiKhoan && taiKhoan.password !== undefined &&
                 String(taiKhoan.password).trim() === matKhau) {
        // Tài khoản cũ lưu mật khẩu chữ thường: tự nâng cấp sang dạng băm.
        taiKhoan.salt = taoMuoi();
        taiKhoan.passwordHash = await bamMatKhau(matKhau, taiKhoan.salt);
        delete taiKhoan.password;
        hopLe = true;
      }
      if (!hopLe) return hienThongBao("Sai tên đăng nhập hoặc mật khẩu.");
    }
  } catch (loi) {
    return hienThongBao("Không xử lý được mật khẩu trên trình duyệt này.");
  }

  trangThaiUngDung.nguoiDungHienTai = {
    username: taiKhoan.username, fullName: taiKhoan.fullName, role: taiKhoan.role
  };
  const daLuu = await luuDuLieu();
  if (!daLuu && taiKhoanMoi) {
    coSoDuLieu.users = coSoDuLieu.users.filter(nguoiDung => nguoiDung !== taiKhoanMoi);
    trangThaiUngDung.nguoiDungHienTai = null;
    return;
  }
  luuPhien();
  dongHopThoaiDangNhap();
  hienThiTatCa();
  if (!daLuu) {
    hienThongBao("Đăng nhập được nhưng chưa lưu được dữ liệu trên trình duyệt.");
  } else if (taiKhoanMoi) {
    hienThongBao("Đăng ký thành công. Tài khoản chỉ có quyền xem; cần quản trị viên cấp quyền.");
  } else {
    hienThongBao("Thành công.");
  }
});
