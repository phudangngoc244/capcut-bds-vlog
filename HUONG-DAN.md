# Skill dựng video CapCut BĐS: hướng dẫn

Gói này giúp Claude dựng video dọc 9:16 kiểu vlog bất động sản trực tiếp trong CapCut, như video Solar Park 902. Claude làm được:

- cắt ghép footage
- chèn ảnh tư liệu
- thêm chuyển cảnh và chữ động (chữ to nằm sau người dẫn, tự co cho không tràn khung)
- tạo giọng đọc nam bằng tính năng chuyển văn bản thành giọng nói của CapCut
- giảm nhạc nền khi có giọng
- thêm tiếng động
- tạo cảnh AI, ví dụ toà nhà rơi xuống

## Cài lên máy mới

1. Lấy gói về máy mới bằng một trong hai cách:
   - Chép **cả thư mục** `SKILL DỰNG CAPCUT BDS`, đặt ở đâu cũng được.
   - Tải từ GitHub (repo private, đăng nhập tài khoản phudangngoc244). Trên GitHub bấm **Code → Download ZIP** rồi giải nén, hoặc dùng lệnh `git clone https://github.com/phudangngoc244/capcut-bds-vlog.git`. Bản trên GitHub không có model Whisper (1,6 GB); `CAI-DAT.bat` sẽ hỏi để tải.
2. Cài **CapCut desktop**, mở lên một lần và đăng nhập.
3. Cài **Claude**: app Claude desktop, dùng tab Code, hoặc Claude Code CLI.
4. Bấm đúp **`CAI-DAT.bat`**. Script sẽ:
   - kiểm tra hoặc cài Node.js và ffmpeg (hỏi trước khi cài)
   - chép skill vào `%USERPROFILE%\.claude\skills\capcut-bds-vlog`
   - cài các font SVN dùng cho tiêu đề
   - nhận model Whisper trong thư mục `models\`, nếu thiếu thì hỏi để tải 1,6 GB
5. Chạy lại `CAI-DAT.bat` mỗi khi cập nhật gói. Bản trong thư mục này là bản gốc.

## Dùng

Mở Claude Code trong thư mục dự án video, nơi có thư mục footage, video mẫu và kịch bản. Sau đó nói, ví dụ:

> Dựng video CapCut theo skill capcut-bds-vlog. Footage ở thư mục Footage, video mẫu ở thư mục Video mẫu, kịch bản ở link Google Sheet …, project CapCut tên "ABC 1203". Thêm giọng đọc nam, nhạc nhỏ lại chỗ có giọng.

Claude sẽ xin quyền điều khiển CapCut. Bạn không bấm vào CapCut trong lúc Claude làm. Các bước diễn ra như sau:

1. Xem footage và đọc lời thoại.
2. Rút gọn kịch bản thành các câu đọc.
3. Tạo giọng đọc trong CapCut.
4. Dựng file project.
5. Tách nền người dẫn.
6. Kiểm tra lại.

Bạn chỉ cần xem kết quả, góp ý, rồi tự xuất video.

## Lưu ý

- Mỗi project nên được tạo sẵn trong CapCut. Có thể để trống, chỉ cần có tên.
- Khi Claude ghi project, phải **đóng màn hình chỉnh sửa** của project đó; để ở màn hình chính CapCut là được.
- Mỗi lần ghi, bản cũ được sao lưu tự động vào `<thư mục project CapCut>\_claude_backups\`.
- Hiệu ứng có nhãn PRO cần tài khoản CapCut Pro mới xuất được. Mặc định Claude ưu tiên hiệu ứng miễn phí.
- Tách nền, tạo giọng đọc và tạo AI phải bấm trong CapCut, nên Claude cần quyền điều khiển máy. Tạo video AI tốn credit CapCut: mô hình Seedance 2.0 Fast khoảng 65 credit mỗi video.
- Gói được làm và kiểm tra với **CapCut 9.9**. Nếu bản CapCut mới đổi cấu trúc project, hãy nhờ Claude xem lại `reference/draft-format.md`.

## Trong gói có gì

| Thư mục | Nội dung |
|---|---|
| `capcut-bds-vlog/SKILL.md` | Quy trình cho Claude |
| `capcut-bds-vlog/reference/` | Quy tắc phong cách, các lỗi đã gặp, thao tác giao diện CapCut, cấu trúc file project |
| `capcut-bds-vlog/scripts/` | Thư viện dựng project và các công cụ: quét footage, nhận dạng giọng nói, tạo giọng đọc, cài project, kiểm tra |
| `capcut-bds-vlog/assets/` | Project mẫu, danh mục hiệu ứng (tên → ID), 11 tiếng động và 1 bản nhạc, 3 font SVN |
| `capcut-bds-vlog/examples/solar-park-902/` | Bản dựng Solar Park 902 hoàn chỉnh để làm mẫu |
| `models/` | Model Whisper nhận dạng tiếng Việt (1,6 GB, có thể xoá; setup sẽ tải lại) |
