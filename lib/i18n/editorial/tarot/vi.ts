import type { TarotGuideEditorialContent } from '../types'

export const tarotGuideEditorialVi: TarotGuideEditorialContent = {
  nav: {
    backHome: '← Trang chủ',
    pageTitle: 'Hướng dẫn nhập môn tarot',
  },
  hero: {
    title: 'Hướng dẫn nhập môn tarot',
    intro:
      'Tarot là công cụ giúp bạn nhìn tình huống hiện tại từ một góc khác qua những biểu tượng mang trong 78 lá bài. Trang này giải thích bộ bài được cấu tạo thế nào, mỗi lá trong 22 lá Major Arcana nói điều gì, và nên đọc trải ba lá trong Destiny & Tarot ra sao. Người lần đầu trải bài đọc theo thứ tự sẽ thấy việc luận giải dễ hơn nhiều.',
  },
  toc: {
    heading: 'Mục lục',
    ariaLabel: 'Mục lục',
    items: [
      { href: '#what-is-tarot', label: 'Bộ bài tarot được cấu tạo thế nào' },
      { href: '#major-arcana', label: 'Biểu tượng của 22 lá Major Arcana' },
      { href: '#minor-arcana', label: 'Cách đọc Minor Arcana' },
      { href: '#three-card', label: 'Cách luận trải ba lá quá khứ–hiện tại–tương lai' },
      { href: '#good-questions', label: 'Cách đặt câu hỏi hay' },
      { href: '#how-to-draw', label: 'Cách rút bài trong Destiny & Tarot' },
      { href: '#attitude', label: 'Thái độ với tarot' },
    ],
  },
  majorArcana: [
    { number: 0, name: 'Kẻ Khờ', keyword: 'Khởi đầu, tự do, khả năng mới' },
    { number: 1, name: 'Nhà Ảo Thuật', keyword: 'Ý chí, sáng tạo, sức mạnh để làm' },
    { number: 2, name: 'Nữ Tư Tế', keyword: 'Trực giác, bí mật, tiếng nói bên trong' },
    { number: 3, name: 'Nữ Hoàng', keyword: 'Sung túc, chăm sóc, quả ngọt sáng tạo' },
    { number: 4, name: 'Hoàng Đế', keyword: 'Trật tự, trách nhiệm, nền tảng vững chắc' },
    { number: 5, name: 'Giáo Hoàng', keyword: 'Truyền thống, học hỏi, người cố vấn' },
    { number: 6, name: 'Đôi Tình Nhân', keyword: 'Lựa chọn, quan hệ, giá trị chung' },
    { number: 7, name: 'Cỗ Xe', keyword: 'Tiến lên, ý chí, kiểm soát hướng tới mục tiêu' },
    { number: 8, name: 'Sức Mạnh', keyword: 'Can đảm, kiên nhẫn, thắng lợi nhẹ nhàng' },
    { number: 9, name: 'Ẩn Sĩ', keyword: 'Chiêm nghiệm, giữ khoảng cách, thời gian một mình' },
    { number: 10, name: 'Bánh Xe Số Phận', keyword: 'Bước ngoặt, dòng chảy, giai đoạn lặp lại' },
    { number: 11, name: 'Công Lý', keyword: 'Cân bằng, phán đoán, trách nhiệm và hậu quả' },
    { number: 12, name: 'Người Bị Treo', keyword: 'Dừng lại, góc nhìn khác, chờ đợi' },
    { number: 13, name: 'Thần Chết', keyword: 'Kết thúc và khởi đầu, thay đổi, dọn dẹp' },
    { number: 14, name: 'Tiết Độ', keyword: 'Hòa chỉnh, cân bằng, hồi phục cần thời gian' },
    { number: 15, name: 'Ác Quỷ', keyword: 'Bám chấp, cám dỗ, thói quen cần thoát ra' },
    { number: 16, name: 'Tòa Tháp', keyword: 'Thay đổi đột ngột, sụp đổ, tái thiết' },
    { number: 17, name: 'Vì Sao', keyword: 'Hy vọng, hồi phục, ánh sáng từ tương lai xa' },
    { number: 18, name: 'Mặt Trăng', keyword: 'Lo lắng, rối loạn, điều không nhìn thấy' },
    { number: 19, name: 'Mặt Trời', keyword: 'Niềm vui, thành tựu, câu trả lời rõ ràng' },
    { number: 20, name: 'Phán Xét', keyword: 'Thức tỉnh, tiếng gọi, thu dọn chuyện cũ' },
    { number: 21, name: 'Thế Giới', keyword: 'Hoàn thành, hội nhập, kết thúc một chu kỳ' },
  ],
  suits: [
    {
      name: 'Cốc (Cups)',
      theme: 'Cảm xúc và quan hệ',
      body: 'Nhóm này nói về những điều làm trái tim rung động: tình cảm, tình bạn và tình yêu, an ủi và mất mát. Cốc đầy đọc là cảm xúc dồi dào, cốc rỗng là lúc lòng cần khoảng trống.',
    },
    {
      name: 'Tiền (Pentacles)',
      theme: 'Tiền bạc và đời sống',
      body: 'Nhóm này nói về những gì hữu hình: thu chi, công việc và thành quả, sức khỏe và nền tảng sinh hoạt. Nhiều thông điệp nói về chuẩn bị thực tế và sự bền bỉ.',
    },
    {
      name: 'Kiếm (Swords)',
      theme: 'Suy nghĩ và phán đoán',
      body: 'Nhóm này nói về việc của cái đầu: ý tưởng, trò chuyện, xung đột và quyết định. Sắc bén bao nhiêu thì cũng mang theo căng thẳng và hiểu lầm bấy nhiêu.',
    },
    {
      name: 'Gậy (Wands)',
      theme: 'Đam mê và hành động',
      body: 'Nhóm này nói về lực đưa thân và tâm tiến lên: động lực, thử thách, sáng tạo và trưởng thành. Nhiều lá nói về khởi đầu và sức đẩy.',
    },
  ],
  chapters: {
    whatIsTarot: {
      heading: '1. Bộ bài tarot được cấu tạo thế nào',
      paragraphs: [
        'Một bộ tarot có 78 lá. Bộ chia thành 22 lá Major Arcana nói về những dòng chảy lớn của đời sống và 56 lá Minor Arcana nói về các tình huống cụ thể thường ngày. Destiny & Tarot cũng dùng đúng 78 lá này.',
        'Major Arcana được đánh số từ 0 Kẻ Khờ đến 21 Thế Giới. Vì tượng trưng cho những giai đoạn lớn và các bước trưởng thành, khi lá Major xuất hiện trong trải bài, chủ đề được coi là quan trọng và kéo dài hơn.',
        'Minor Arcana chia thành bốn bộ Cốc, Tiền, Kiếm và Gậy; mỗi bộ có các lá số từ Át đến 10 cùng bốn lá nhân vật là Page, Knight, Queen và King, tức 14 lá mỗi bộ và tổng cộng 56 lá.',
      ],
    },
    majorArcana: {
      heading: '2. Biểu tượng của 22 lá Major Arcana',
      intro:
        'Một hai từ bên cạnh tên lá là chủ đề chính mà lá đó thường truyền tải. Khi luận giải, hãy mở rộng từ khóa đó cho phù hợp với câu hỏi.',
      note: 'Tên lá theo tên hiển thị trong Destiny & Tarot. Lá số 12 theo truyền thống được gọi là Người Bị Treo (The Hanged Man).',
    },
    minorArcana: {
      heading: '3. Cách đọc Minor Arcana',
      paragraphs: [
        'Trong Minor Arcana, bộ cho biết chủ đề và con số cho biết giai đoạn của chủ đề đó. Nắm tính cách bốn bộ trước sẽ khiến 56 lá dễ hiểu hơn nhiều.',
      ],
      numbersParagraph:
        'Con số được đọc như dòng chảy từ khởi đầu đến hoàn tất. Át là hạt giống mới; 2 và 3 là cân bằng và mở rộng; 4 và 5 là ổn định và chao đảo; 6 và 7 là hồi phục và lựa chọn; 8 và 9 là tập trung và chín muồi; 10 là hoàn tất một chu kỳ. Page, Knight, Queen và King không cho thấy tình huống mà là thái độ của người trong tình huống đó.',
    },
    threeCard: {
      heading: '4. Cách luận trải ba lá quá khứ–hiện tại–tương lai',
      intro:
        'Trải ba lá là cách bày phổ biến nhất. Ở Destiny & Tarot cũng vậy, khi rút ba lá, lá thứ nhất đọc là quá khứ, lá thứ hai là hiện tại và lá thứ ba là tương lai. Mấu chốt là luận riêng ba lá rồi nối chúng thành một câu chuyện.',
      labels: { past: 'Quá khứ', present: 'Hiện tại', future: 'Tương lai' },
      meanings: {
        past: 'Bối cảnh tạo nên tình huống hiện tại. Hãy xem điều đã qua nhưng vẫn còn ảnh hưởng, và những lựa chọn bạn đã lặp lại.',
        present: 'Vị trí bạn đang đứng. Nó cho thấy cảm xúc và tình huống của bạn, cùng tính chất của quyết định bạn vừa đưa ra.',
        future:
          'Khả năng xuất hiện nếu dòng chảy hiện tại tiếp diễn. Không phải kết quả cố định, mà là hướng đi có thể thay đổi nếu bạn đổi lựa chọn ngay bây giờ.',
      },
      example:
        'Ví dụ quá khứ ra Ẩn Sĩ, hiện tại ra Cỗ Xe, tương lai ra Vì Sao, có thể đọc như sau: bạn đã dành một thời gian suy nghĩ một mình và sắp xếp lòng mình (quá khứ), nay đã định hướng và bắt đầu bước đi (hiện tại), và bước đi đó có thể dẫn tới hồi phục và hy vọng (tương lai). Lúc này tự hỏi “mình đang đánh xe về phía nào?” sẽ khiến phần luận giải cụ thể hơn nhiều.',
    },
    goodQuestions: {
      heading: '5. Cách đặt câu hỏi hay',
      intro:
        'Câu trả lời của tarot giống hình dạng câu hỏi. Cùng một lá bài, câu hỏi khác sẽ kể câu chuyện hoàn toàn khác. Chỉ cần giữ năm điều dưới đây là chất lượng luận giải đã khác.',
      items: [
        'Mỗi lần chỉ hỏi một chủ đề. Gộp tình yêu và việc đổi việc vào một câu thì lá bài không thể nói đang nói về bên nào.',
        'Hỏi về quá trình thay vì có hay không. “Mình có thể làm gì cho mối quan hệ này?” hữu ích hơn nhiều so với “Người đó có thích mình không?”.',
        'Đặt thời hạn. Thêm khoảng thời gian như “trong ba tháng tới” sẽ làm phần luận giải cụ thể hơn.',
        'Tập trung vào lựa chọn của bạn hơn là lòng người khác. Câu hỏi quyết định ý muốn của người khác thay họ khó có ích dù có câu trả lời.',
        'Hỏi về điều bạn có thể kiểm soát bây giờ. Hỏi thái độ sắp tới tốt hơn hỏi cách thay đổi điều đã qua.',
      ],
    },
    howToDraw: {
      heading: '6. Cách rút bài trong Destiny & Tarot',
      paragraphs: [
        'Trong ứng dụng, chọn mục tarot rồi chọn chủ đề trong tình duyên, tài lộc, sự nghiệp và sức khỏe. Tiếp đó chọn trải một lá hoặc ba lá và tự chọn lá bài khiến bạn chú ý trong các lá đã trải.',
        'Trải một lá phù hợp để xem thông điệp cốt lõi về điều bạn quan tâm nhất lúc này, còn trải ba lá phù hợp để xem dòng chảy quá khứ, hiện tại và tương lai. Viết câu hỏi thành một câu trước khi chọn bài sẽ khiến kết quả rõ ràng hơn nhiều.',
        'Mỗi lần luận tarot dùng 10 điểm, và khi đang dùng gói cao cấp có thể xem mà không trừ điểm. Điểm có thể kiếm bằng điểm danh, xem quảng cáo và nạp Pi ở cửa hàng điểm.',
      ],
    },
    attitude: {
      heading: '7. Thái độ với tarot',
      paragraphs: [
        'Tarot không định đoạt tương lai. Điều lá bài cho thấy là dòng chảy hiện tại và khả năng mở ra nếu dòng chảy đó tiếp diễn. Cùng một lá, kết quả vẫn khác theo lựa chọn sau đó.',
        'Nếu vì lo lắng mà hỏi đi hỏi lại cùng một câu, lo lắng sẽ quyết định câu trả lời trước cả lá bài. Sau khi luận xong, hãy chọn một việc: “vậy hôm nay mình thử làm gì?”. Tarot không phải công cụ quyết định thay bạn mà là công cụ giúp bạn chuẩn bị để quyết định.',
        'Với những vấn đề mà kết quả quan trọng như y tế, pháp lý hay đầu tư, hãy luôn ưu tiên ý kiến chuyên gia và kiểm chứng sự thật.',
      ],
    },
  },
  related: {
    heading: 'Đọc tiếp',
    items: [
      { href: '/guide', title: 'Hướng dẫn dùng saju và vận may', description: 'Âm dương ngũ hành, bốn trụ và cách dùng vận may hôm nay' },
      { href: '/', title: 'Về trang chủ', description: 'Tarot, saju, vận may, độ hợp nhau và MBTI trong một cái nhìn' },
      { href: '/announcements', title: 'Thông báo', description: 'Tin cập nhật dịch vụ' },
      { href: '/support', title: 'Ủng hộ và liên hệ', description: 'Liên hệ người vận hành' },
      { href: '/privacy', title: 'Chính sách quyền riêng tư', description: 'Cách xử lý thông tin bạn nhập' },
      { href: '/terms', title: 'Điều khoản sử dụng', description: 'Cam kết khi dùng dịch vụ' },
    ],
  },
  footerNote:
    'Nội dung trang này là tài liệu tham khảo nhằm giới thiệu biểu tượng cơ bản của tarot và cách luận giải, và kết quả luận bài không bảo đảm tương lai.',
}
