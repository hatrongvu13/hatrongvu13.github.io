// =====================================================================
//  THÔNG TIN THIỆP CƯỚI: chỉ cần sửa file này.
//  Các dòng có ghi "sample" là dữ liệu mẫu, hãy thay bằng thông tin thật.
// =====================================================================
export const CONFIG = {
  groom: {
    name: "Vũ",
    full: "Hà Trọng Vũ",
    father: "Hà Trọng Sơn",
    mother: "Võ Thị Luyến",
    address: "Số 00, Đường Mẫu, Xã Mẫu, Tỉnh Mẫu", // sample
  },
  bride: {
    name: "Vân",
    full: "Nguyễn Thị Mỹ Vân",
    father: "Nguyễn Văn Thuận",
    mother: "Lô Thị Hạnh",
    address: "Số 00, Đường Mẫu, Xã Mẫu, Tỉnh Mẫu", // sample
  },

  // Giờ làm lễ, theo ISO 8601 kèm múi giờ (+07:00 là giờ Việt Nam). sample
  date: "2026-12-20T10:00:00+07:00",
  timezone: "Asia/Ho_Chi_Minh",
  // Ngày âm lịch, ghi tay cho chính xác. sample
  lunar: "nhằm ngày 01 tháng 11 năm Bính Ngọ",

  venue: {
    name: "Tư gia nhà trai", // sample
    address: "Số 00, Đường Mẫu, Xã Mẫu, Tỉnh Mẫu", // sample
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Vi%E1%BB%87t+Nam", // sample
    dresscode: "Lịch sự, ưu tiên tông đỏ, vàng hoặc kem",
  },

  // Lịch trình trong ngày (hiển thị dạng git log). sample
  schedule: [
    { time: "08:00", title: "Lễ Vu Quy tại nhà gái" },
    { time: "10:00", title: "Lễ Thành Hôn tại nhà trai" },
    { time: "11:30", title: "Tiệc mừng thân mật" },
    { time: "14:00", title: "Tiễn khách, hẹn gặp lại" },
  ],

  // Chuyện tình, in trong mặt trong của thiệp (tối đa 4 mục). sample
  story: [
    { hash: "a1b2c3d", date: "2020.09", msg: "lần đầu gặp nhau" },
    { hash: "7e4f9a2", date: "2021.02", msg: "chính thức hẹn hò" },
    { hash: "c0de5ab", date: "2025.12", msg: "lễ dạm ngõ" },
    { hash: "f0re7er", date: "2026.12", msg: "về chung một nhà" },
  ],

  rsvp: {
    deadlineLabel: "10.12.2026",  // sample
    email: "xacnhan@example.com", // sample
    zaloPhone: "",                // ví dụ "0900000000"; để trống nếu không dùng
    formUrl: "",                  // nếu có Google Form, dán link vào đây
  },

  hashtag: "#VuVaVan2026",
  closing: "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi.",
};
