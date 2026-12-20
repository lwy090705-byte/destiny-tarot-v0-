import type { HomeEditorialContent } from '../types'

export const homeEditorialVi: HomeEditorialContent = {
  about: {
    heading: 'Destiny & Tarot là dịch vụ gì?',
    paragraphs: [
      'Destiny & Tarot là dịch vụ bói toán tập hợp trên cùng một màn hình phần luận giải saju phương Đông, vận may hôm nay, trải bài tarot, độ hợp nhau của hai người và phân tích tính cách MBTI, tất cả dựa trên ngày sinh của bạn.',
      'Bạn không cần tự đọc một bảng lịch phức tạp. Chỉ cần nhập tên và ngày sinh, ứng dụng sẽ trình bày bốn trụ của saju cùng sự cân bằng của năm hành, rồi chia dòng chảy trong ngày thành vận tổng quát, tài lộc, sự nghiệp, tình duyên, quan hệ xã hội và sức khỏe. Với tarot, bạn tự chọn một, ba hoặc năm lá trong bộ 78 lá; với độ hợp nhau, ứng dụng đặt hai ngày sinh cạnh nhau và xem lần lượt tình cảm, duyên phận và tin cậy.',
      'Bạn có thể bắt đầu ngay mà không cần đăng ký, và hồ sơ đã nhập được lưu trên thiết bị này cho lần truy cập sau. Mọi kết quả là nội dung tham khảo dựa trên các phương pháp luận giải truyền thống.',
    ],
  },
  howTo: {
    heading: 'Cách sử dụng',
    intro: 'Chọn mục bạn muốn, sau đó nhập thông tin hoặc chọn các mục mà màn hình yêu cầu.',
    steps: [
      {
        title: 'Chọn mục',
        body: "Ở các danh mục phía trên màn hình, chọn Cung hoàng đạo (Big 3) × Ngũ hành, Saju phương Đông, vận mệnh hôm nay, hợp tuổi, tarot, MBTI hoặc giải mộng. Lần đầu truy cập, vận mệnh hôm nay được chọn sẵn.",
      },
      {
        title: 'Nhập thông tin cơ bản',
        body: 'Nhập tên và ngày sinh. Với ngày sinh, chọn lịch dương hoặc âm theo đúng ngày sinh thật, và thêm giờ sinh nếu bạn biết. Nếu không biết giờ, chọn “Không rõ (tính không có trụ giờ)”.',
      },
      {
        title: 'Phân tích và xem kết quả',
        body: 'Nhấn Phân tích để xem kết quả. Hồ sơ đã lưu vẫn còn cho lần truy cập sau, nên bạn có thể mở lại kết quả của cùng một người hoặc đổi ngày và mục để xem mới.',
      },
      {
        title: 'Rút bài tarot',
        body: "Với tarot, trước tiên chọn chủ đề tình yêu, tiền bạc, sự nghiệp hoặc sức khỏe, rồi chọn trải 1, 3 hoặc 5 lá. Nhập trăn trở một dòng và bật tùy chọn lá ngược để đọc sâu hơn; tự chọn bài từ 78 lá.",
      },
      {
        title: 'Độ hợp nhau và MBTI',
        body: 'Với độ hợp nhau, chọn hai hồ sơ đã lưu hoặc nhập trực tiếp thông tin của cả hai người. Với MBTI, trả lời 12 câu hỏi rồi sẽ có kiểu tính cách và phần luận giải.',
      },
    ],
    note: 'Kết quả chỉ mang tính tham khảo và có thể khác với tình huống thực tế của bạn.',
  },
  features: {
    heading: 'Mỗi tính năng cho thấy gì',
    intro: "Từ Cung hoàng đạo (Big 3) × Ngũ hành, Saju phương Đông, vận mệnh hôm nay, hợp tuổi, tarot đến MBTI, giải mộng và số may mắn hằng tuần — xem nhanh mọi tính năng chính.",
    items: [
      {
        icon: '🌙',
        title: 'Saju phương Đông',
        summary: 'Phân tích tính cách và vận tài lộc, sự nghiệp, tình duyên dựa trên ngày sinh của bạn.',
        detail:
          'Hiển thị bốn trụ — năm, tháng, ngày và giờ — cùng sự phân bố của năm hành, để bạn thấy ngay hành nào đang tác động mạnh nhất.',
        href: '/guide',
        linkLabel: 'Đọc hướng dẫn saju và vận may',
      },
      {
        icon: '☀️',
        title: 'Vận may hôm nay',
        summary: 'Phân tích vận may hôm nay và dòng chảy trong ngày dựa trên ngày sinh của bạn.',
        detail:
          'Tách riêng vận tổng quát, tài lộc, sự nghiệp, tình duyên, quan hệ và sức khỏe, đồng thời cho biết màu và con số may mắn trong ngày.',
        href: '/guide',
        linkLabel: 'Cách dùng vận may hôm nay',
      },
      {
        icon: '🔮',
        title: 'Tarot',
        summary: 'Luận giải tình huống hiện tại và những khả năng trong tương lai qua các lá tarot.',
        detail:
          "Chọn chủ đề tình yêu, tiền bạc, sự nghiệp hoặc sức khỏe, rồi tự chọn 1, 3 hoặc 5 lá trong 78 lá để xem luận giải. Hỗ trợ nhập trăn trở một dòng và lá ngược.",
        href: '/tarot-guide',
        linkLabel: 'Đọc hướng dẫn nhập môn tarot',
      },
      {
        icon: '💕',
        title: 'Độ hợp nhau',
        summary: 'Phân tích xu hướng và độ hợp nhau của hai người dựa trên ngày sinh.',
        detail:
          'Bên cạnh điểm tổng quát, xem riêng độ hợp về tình cảm, duyên phận và tin cậy, rồi tóm tắt dòng chảy của mối quan hệ, điểm mạnh, điều cần lưu ý và lời khuyên cho tương lai.',
        href: '/guide',
        linkLabel: 'Cách xem độ hợp nhau',
      },
      {
        icon: '🧩',
        title: 'MBTI',
        summary: 'Phân tích kiểu tính cách và đặc điểm qua các câu hỏi.',
        detail:
          'Trả lời 12 câu hỏi để xem kiểu tính cách cùng đặc điểm, điểm mạnh và điểm yếu, phong cách tình yêu, xu hướng nghề nghiệp và độ hợp MBTI.',
        href: '/guide',
        linkLabel: 'Cách dùng kết quả MBTI',
      },
      {
        icon: "🌌",
        title: "Cung hoàng đạo (Big 3) × Ngũ hành",
        summary: "Luận giải giao thoa Mặt Trời, Mặt Trăng, Cung mọc với Ngũ hành.",
        detail: "Xem Big 3 phương Tây và Ngũ hành phương Đông qua 20 tổ hợp, lưu thành thẻ và so sánh độ hợp với bạn bè.",
        href: "/zodiac-guide",
        linkLabel: "Xem cẩm nang cung hoàng đạo",
      },
      {
        icon: "💭",
        title: "Giải mộng",
        summary: "Biểu tượng và điềm lành dữ theo con vật, tiền bạc, thiên nhiên, con người, tình huống, địa điểm.",
        detail: "Tìm 156 mục giải mộng theo từ khóa và bộ lọc chủ đề, và xem vận mộng hôm nay miễn phí.",
        href: "/dreams",
        linkLabel: "Xem từ điển giấc mơ",
      },
      {
        icon: "🎰",
        title: "Số may mắn hằng tuần",
        summary: "Số may mắn tuần này rút bằng máy quay 3D.",
        detail: "Chọn Lotto 6/45 Hàn Quốc, Xổ số Hưu trí 720+, Powerball Mỹ hoặc Mega Millions để rút miễn phí; 10 lần gần nhất chỉ lưu trên thiết bị này. Không bảo đảm trúng thưởng.",
        href: "/guide#lucky-numbers",
        linkLabel: "Xem cách dùng số may mắn",
      },
    ],
  },
  faq: {
    heading: 'Câu hỏi thường gặp',
    intro: 'Đây là những câu hỏi người mới dùng hay thắc mắc nhất.',
    items: [
      {
        question: 'Nên chọn lịch dương hay lịch âm?',
        answer:
          'Hãy chọn loại lịch của đúng ngày bạn sinh ra. Trên màn hình nhập, bạn có thể chọn dương lịch hoặc âm lịch; lựa chọn được lưu cùng ngày sinh và được tính đến khi tạo kết quả saju, vận may. Mỗi hồ sơ người thân có thể chọn loại lịch riêng.',
      },
      {
        question: 'Nếu không biết giờ sinh thì sao?',
        answer:
          'Chọn “Không rõ (tính không có trụ giờ)” ở mục giờ. Khi đó phần phân tích bỏ trụ giờ và dùng ba trụ năm, tháng, ngày. Nếu biết giờ, có cả trụ giờ sẽ cho kết quả bốn trụ chi tiết hơn.',
      },
      {
        question: 'Có cần đăng ký hay đăng nhập không?',
        answer:
          'Bạn dùng được ngay mà không cần đăng ký. Hồ sơ đã nhập được giữ trong bộ nhớ trình duyệt của thiết bị này và tiếp tục ở lần truy cập sau. Nếu đổi thiết bị hoặc xóa bộ nhớ trình duyệt, bạn sẽ phải nhập lại hồ sơ.',
      },
      {
        question: 'Phân tích có tốn điểm không?',
        answer:
          'Mỗi lần phân tích saju, vận may, tarot, độ hợp nhau hoặc MBTI dùng 10 điểm. Điểm có thể kiếm bằng điểm danh ở màn hình hồ sơ (20 điểm mỗi ngày), xem quảng cáo và nạp Pi ở cửa hàng điểm. Khi đang dùng gói cao cấp, tarot, độ hợp nhau và vận may xem được mà không trừ điểm.',
      },
      {
        question: 'Có thể xem saju cho nhiều người không?',
        answer:
          'Có. Lưu nhiều hồ sơ trong thông tin cơ bản rồi chọn người muốn xem trong danh sách. Bạn có thể xem lần lượt saju của người thân hoặc người yêu, hoặc chọn hai hồ sơ đã lưu để xem độ hợp nhau.',
      },
      {
        question: 'Rút bài tarot như thế nào?',
        answer:
          'Chọn chủ đề, sau đó chọn trải một lá hoặc ba lá và tự chọn bài trong những lá đã trải. Với trải ba lá, lá thứ nhất đặt ở vị trí quá khứ, lá thứ hai hiện tại và lá thứ ba tương lai.',
      },
      {
        question: 'Kết quả không khớp với tình huống thực tế.',
        answer:
          'Kết quả vận may và tarot là nội dung tham khảo được tạo từ cách tính saju truyền thống và biểu tượng của các lá bài. Chúng không định đoạt tương lai và không phù hợp làm căn cứ cho những quyết định quan trọng như y tế, pháp lý hay đầu tư. Hãy dùng chúng như một góc nhìn để nhìn lại hiện tại của mình.',
      },
      {
        question: 'Có dùng được trên điện thoại không?',
        answer:
          'Dịch vụ là trang web được thiết kế cho màn hình di động nên chạy trực tiếp trên trình duyệt điện thoại. Bạn cũng có thể mở trong Pi Browser, và tính năng “Thêm vào màn hình chính” của trình duyệt cho phép mở như một ứng dụng.',
      },
    ],
  },
  related: {
    heading: 'Hướng dẫn nên đọc thêm',
    items: [
      {
        href: '/guide',
        title: 'Hướng dẫn dùng saju và vận may',
        description: 'Âm dương ngũ hành, mười thiên can và mười hai địa chi, bốn trụ và cách dùng vận may hôm nay.',
      },
      {
        href: '/tarot-guide',
        title: 'Hướng dẫn nhập môn tarot',
        description: 'Biểu tượng của 22 lá Major Arcana và cách đọc trải ba lá quá khứ–hiện tại–tương lai.',
      },
      {
        href: '/announcements',
        title: 'Thông báo',
        description: 'Xem tin về tính năng mới và cập nhật dịch vụ.',
      },
      {
        href: '/support',
        title: 'Ủng hộ và liên hệ',
        description: 'Cách ủng hộ dịch vụ và liên hệ với người vận hành.',
      },
      {
        href: '/privacy',
        title: 'Chính sách quyền riêng tư',
        description: 'Xem thông tin bạn nhập được xử lý thế nào.',
      },
      {
        href: '/terms',
        title: 'Điều khoản sử dụng',
        description: 'Những cam kết cơ bản khi dùng dịch vụ.',
      },
    ],
  },
  footer: {
    disclaimer: 'Kết quả vận may, saju và tarot là nội dung tham khảo dựa trên luận giải truyền thống và không bảo đảm tương lai.',
    copyright: '© 2026 Destiny & Tarot',
  },
}
