import type { GuideEditorialContent } from '../types'

export const guideEditorialVi: GuideEditorialContent = {
  nav: {
    backHome: '← Trang chủ',
    pageTitle: 'Hướng dẫn dùng saju và vận may',
  },
  hero: {
    title: 'Hướng dẫn dùng saju và vận may',
    intro:
      'Phần saju phương Đông và vận may hôm nay của Destiny & Tarot theo cách luận giải truyền thống, đọc năm, tháng, ngày và giờ sinh thành tám chữ. Trang này dành cho những ai thấy các thuật ngữ trên màn hình kết quả còn xa lạ: từ saju là gì đến cách tận dụng vận may hôm nay, mọi thứ được trình bày lần lượt. Không có một cách duy nhất đúng để luận giải kết quả, nhưng biết các khái niệm cơ bản sẽ giúp bạn đọc ra nhiều hơn.',
  },
  toc: {
    heading: 'Mục lục',
    ariaLabel: 'Mục lục',
    items: [
      { href: '#what-is-saju', label: 'Saju là gì' },
      { href: '#stems-branches', label: 'Thiên can và địa chi, khung xương của tám chữ' },
      { href: '#five-elements', label: 'Âm dương ngũ hành và sự cân bằng' },
      { href: '#read-result', label: 'Thứ tự đọc kết quả saju' },
      { href: '#daily-fortune', label: 'Cách dùng vận may hôm nay' },
      { href: '#compatibility', label: 'Cách đọc kết quả độ hợp nhau' },
      { href: '#input-tips', label: 'Mẹo nhập liệu để có kết quả chính xác' },
      { href: '#misconceptions', label: 'Những hiểu lầm thường gặp' },
    ],
  },
  pillars: [
    {
      name: 'Trụ năm',
      meaning: 'Ảnh hưởng của tổ tiên, thời thơ ấu',
      body: 'Khí của năm sinh, tượng trưng cho không khí gia đình và môi trường những năm đầu đời.',
    },
    {
      name: 'Trụ tháng',
      meaning: 'Ảnh hưởng của cha mẹ, đời sống xã hội',
      body: 'Khí của tháng sinh, tượng trưng cho vai trò và các mối quan hệ của bạn ngoài xã hội từ tuổi trẻ.',
    },
    {
      name: 'Trụ ngày',
      meaning: 'Vận mệnh của bản thân, quan trọng nhất',
      body: 'Khí của ngày sinh; trong saju đây là vị trí thể hiện chính bạn một cách trực tiếp nhất.',
    },
    {
      name: 'Trụ giờ',
      meaning: 'Ảnh hưởng của con cái, tuổi già',
      body: 'Khí của giờ sinh, tượng trưng cho dòng chảy nửa cuối cuộc đời và quan hệ với thế hệ sau như con cái, học trò.',
    },
  ],
  fiveElements: {
    caption: 'Tính khí và biểu tượng của từng hành trong ngũ hành',
    headers: ['Hành', 'Tính khí', 'Màu', 'Con số', 'Hướng'],
    rows: [
      { name: 'Mộc', nature: 'Tăng trưởng, sáng tạo, kiên nhẫn', color: 'Xanh lá, xanh dương', numbers: '3, 8', direction: 'Đông' },
      { name: 'Hỏa', nature: 'Đam mê, nghệ thuật, năng động', color: 'Đỏ, tím', numbers: '2, 7', direction: 'Nam' },
      { name: 'Thổ', nature: 'Ổn định, tin cậy, hòa giải', color: 'Vàng, nâu', numbers: '5, 10', direction: 'Trung tâm' },
      { name: 'Kim', nature: 'Quyết đoán, công bằng, phong thái', color: 'Trắng, vàng kim', numbers: '4, 9', direction: 'Tây' },
      { name: 'Thủy', nature: 'Trí tuệ, cảm xúc, giao tiếp, thích nghi', color: 'Đen, xanh dương', numbers: '1, 6', direction: 'Bắc' },
    ],
  },
  chapters: {
    whatIsSaju: {
      heading: '1. Saju là gì',
      paragraphs: [
        'Saju là hệ thống luận giải truyền thống phương Đông, ghi năm, tháng, ngày và giờ sinh của một người bằng hai chữ cho mỗi mục, tạo thành tám chữ. Bốn trụ cho nó tên gọi saju, tám chữ cho nó tên gọi palja, và gộp lại gọi là saju-palja.',
        'Mỗi trụ gồm một thiên can đại diện cho khí trời và một địa chi đại diện cho khí đất. Dù sinh cùng năm, tháng, ngày và giờ khác nhau sẽ làm tám chữ khác đi, nên saju hiện ra khác nhau ở mỗi người.',
        'Destiny & Tarot hiển thị nguyên bốn trụ này trên màn hình kết quả. Nếu không biết giờ sinh và chọn “Không rõ (tính không có trụ giờ)”, trụ giờ được bỏ ra và phần luận giải dùng ba trụ.',
      ],
    },
    stemsBranches: {
      heading: '2. Thiên can và địa chi, khung xương của tám chữ',
      paragraphs: [
        'Thiên can có mười: 甲 (giáp), 乙 (ất), 丙 (bính), 丁 (đinh), 戊 (mậu), 己 (kỷ), 庚 (canh), 辛 (tân), 壬 (nhâm) và 癸 (quý). Chúng ghép đôi và được xếp vào năm khí mộc, hỏa, thổ, kim, thủy; 甲, 丙, 戊, 庚, 壬 là dương, còn 乙, 丁, 己, 辛, 癸 là âm.',
        'Địa chi có mười hai: 子 (tý), 丑 (sửu), 寅 (dần), 卯 (mão), 辰 (thìn), 巳 (tỵ), 午 (ngọ), 未 (mùi), 申 (thân), 酉 (dậu), 戌 (tuất) và 亥 (hợi). Đây là những chữ quen thuộc với mười hai con giáp, và mỗi chữ mang theo mùa, khung giờ và tính chất của một hành.',
        'Thiên can và địa chi lần lượt ghép thành 60 tổ hợp, gọi là vòng lục thập hoa giáp. Chính vòng này khiến cách tính năm trong saju cứ 60 năm lại quay về.',
        'Giờ sinh được chia thành các canh hai tiếng gọi là sizin. Có mười hai canh, từ giờ tý (23–1 giờ), giờ sửu (1–3 giờ), giờ dần (3–5 giờ) và tiếp theo, và phần chọn giờ của Destiny & Tarot cũng dùng các canh này. Nếu không biết chính xác giờ, nên chọn “Không rõ” thay vì đoán.',
      ],
    },
    fiveElements: {
      heading: '3. Âm dương ngũ hành và sự cân bằng',
      paragraphs: [
        'Âm và dương là hai tính chất đối lập nhưng luôn đi cùng nhau, như đêm và ngày, trăng và mặt trời. Trong saju, trạng thái không nghiêng về bên nào được coi là cân bằng; khi một bên mạnh, người ta luận rằng tính khí đó thể hiện rõ trong thái độ sống.',
        'Ngũ hành là mộc, hỏa, thổ, kim, thủy. Quan hệ nuôi dưỡng nhau gọi là tương sinh: mộc sinh hỏa, hỏa sinh thổ, thổ sinh kim, kim sinh thủy, thủy lại sinh mộc. Ngược lại, quan hệ chế ngự để giữ cân bằng gọi là tương khắc: mộc khắc thổ, thổ khắc thủy, thủy khắc hỏa, hỏa khắc kim, kim khắc mộc.',
        'Trong kết quả saju, Destiny & Tarot hiển thị phân bố ngũ hành của tám chữ bằng biểu đồ cột, chỉ ra hành mạnh nhất là “hành chính” và giải thích biểu tượng của nó. Màu sắc, con số, hướng và tính khí gắn với mỗi hành theo truyền thống như sau.',
      ],
      note: 'Màu sắc, con số và hướng là biểu tượng truyền thống. Chỉ cần xem như một tham khảo nhẹ trong đời sống.',
    },
    readResult: {
      heading: '4. Thứ tự đọc kết quả saju',
      intro: 'Nếu thấy màn hình kết quả dài, hãy đọc theo thứ tự dưới đây.',
      steps: [
        {
          title: 'Trước tiên xem bốn trụ',
          body: 'Xem thiên can và địa chi nào nằm ở trụ năm, tháng, ngày và giờ. Trụ ngày thể hiện bạn trực tiếp nhất, nên hãy xem nó đầu tiên.',
        },
        {
          title: 'Xem phân bố ngũ hành',
          body: 'Kiểm tra năm khí có đều không, hành nào nhiều bất thường và hành nào gần như vắng mặt. Sự lệch bản thân nó không tốt cũng không xấu.',
        },
        {
          title: 'Đọc biểu tượng của hành chính',
          body: 'Xem tính khí, màu, con số và hướng của hành mạnh nhất. Điều này giúp hiểu điểm mạnh và năng lượng của bạn đang hướng về đâu.',
        },
        {
          title: 'Đọc chậm phần luận giải tiếp theo',
          body: 'Các mục tính cách, tài lộc, sự nghiệp, tình duyên là luận giải tạo từ việc kết hợp các trụ và ngũ hành. Thay vì coi những câu khẳng định là kết luận, hãy chú ý những từ khóa lặp lại.',
        },
        {
          title: 'Ghi lại và xem lại',
          body: 'Đọc trong liên hệ với nỗi băn khoăn hiện tại sẽ cụ thể hơn nhiều. Khi đọc lại cùng kết quả sau một thời gian, vài phần sẽ trông khác đi.',
        },
      ],
    },
    dailyFortune: {
      heading: '5. Cách dùng vận may hôm nay',
      paragraphs: [
        'Vận may hôm nay chia dòng chảy trong ngày thành sáu lĩnh vực dựa trên ngày sinh. Vận tổng quát nói về không khí cả ngày, tài lộc về các quyết định liên quan tiền bạc, sự nghiệp về công việc và thành quả, tình duyên về các mối quan hệ gần gũi, quan hệ xã hội về giao tiếp giữa người với người, và sức khỏe về trạng thái thân và tâm.',
        'Màu và con số may mắn hiển thị bên cạnh là những yếu tố có thể tham khảo nhẹ khi bắt đầu ngày. Điều quan trọng là câu chữ hơn là điểm số. Ví dụ nếu vận tài lộc thấp, hãy tìm một câu có thể hành động được, như “hôm nay hoãn khoản chi lớn và làm trước việc cần kiểm tra”.',
        'Ghi lại vận may vài ngày sẽ thấy quy luật: ngày nào, lĩnh vực nào khiến bạn khó khăn hơn. Vận may hữu ích nhất khi được dùng như một thói quen nhỏ để sắp xếp ngày, hơn là như lời dự báo.',
      ],
    },
    compatibility: {
      heading: '6. Cách đọc kết quả độ hợp nhau',
      paragraphs: [
        'Độ hợp nhau đặt ngày sinh của hai người cạnh nhau và xem xu hướng tính cách cùng dòng chảy của mối quan hệ. Kết quả hiển thị điểm tổng quát cùng độ hợp về tình cảm, duyên phận và tin cậy riêng biệt.',
        'Điểm chỉ là tóm tắt. Đọc thêm phần phân tích dòng chảy quan hệ, độ hợp tính cách, điểm mạnh và điều cần lưu ý, hướng đi và lời khuyên cho tương lai thì mới có ích cho quan hệ thật. Hãy xem mục điểm thấp như danh sách điều cả hai nên chú ý.',
        'Độ hợp nhau nên được dùng làm chất liệu để hiểu khác biệt và bắt đầu cuộc trò chuyện, hơn là công cụ đánh giá đối phương.',
      ],
    },
    inputTips: {
      heading: '7. Mẹo nhập liệu để có kết quả chính xác',
      tips: [
        'Nhập ngày sinh theo đúng ngày sinh thật và cẩn thận đừng đổi lẫn dương lịch với âm lịch. Lựa chọn lịch được tính đến trong kết quả.',
        'Giờ sinh được chọn trong các canh hai tiếng. Nếu không biết chính xác, chọn “Không rõ (tính không có trụ giờ)”.',
        'Tên không dùng trực tiếp trong kết quả nhưng cần để phân biệt hồ sơ. Lưu chung hồ sơ của người thân hoặc người yêu sẽ tiện hơn.',
        'Có thể lưu nhiều hồ sơ, và thông tin của hồ sơ đang chọn được dùng nguyên vẹn cho từng phân tích. Hãy kiểm tra tên để không nhầm với kết quả của người khác.',
        'Hồ sơ đã lưu được giữ trong bộ nhớ trình duyệt của thiết bị này. Nếu đổi thiết bị hoặc xóa bộ nhớ, bạn sẽ phải nhập lại.',
      ],
    },
    misconceptions: {
      heading: '8. Những hiểu lầm thường gặp',
      items: [
        {
          question: 'Người có cùng saju thì cuộc đời cũng giống nhau?',
          answer:
            'Không. Saju chỉ là khung sắp xếp khí của thời điểm sinh, còn cuộc sống thực tế thay đổi theo gia đình, môi trường, lựa chọn và nỗ lực. Nên hiểu rằng cùng saju là chia sẻ một điểm xuất phát với xu hướng tương tự.',
        },
        {
          question: 'Có khí xấu trong saju thì có chuyện xấu?',
          answer:
            'Sự lệch của ngũ hành là đặc điểm, không phải tốt hay xấu. Khí mạnh có thể dùng làm điểm mạnh, khí yếu có thể bù đắp bằng sự hỗ trợ xung quanh và thói quen. Đừng coi câu chữ trong kết quả là phán quyết.',
        },
        {
          question: 'Vận may có định đoạt tương lai không?',
          answer:
            'Không. Vận may và tarot là tài liệu tham khảo giúp nhìn trạng thái hiện tại từ góc khác. Với những quyết định mà kết quả quan trọng như y tế, pháp lý hay đầu tư, hãy ưu tiên kiểm chứng sự thật và ý kiến chuyên gia.',
        },
      ],
    },
  },
  related: {
    heading: 'Đọc tiếp',
    items: [
      { href: '/tarot-guide', title: 'Hướng dẫn nhập môn tarot', description: '22 lá Major Arcana và cách đọc trải ba lá' },
      { href: '/', title: 'Về trang chủ', description: 'Saju, vận may, tarot, độ hợp nhau và MBTI trong một cái nhìn' },
      { href: '/announcements', title: 'Thông báo', description: 'Tin cập nhật dịch vụ' },
      { href: '/support', title: 'Ủng hộ và liên hệ', description: 'Liên hệ người vận hành' },
      { href: '/privacy', title: 'Chính sách quyền riêng tư', description: 'Cách xử lý thông tin bạn nhập' },
      { href: '/terms', title: 'Điều khoản sử dụng', description: 'Cam kết khi dùng dịch vụ' },
    ],
  },
  footerNote:
    'Nội dung trang này là tài liệu tham khảo nhằm giới thiệu các khái niệm cơ bản của mệnh lý truyền thống, và kết quả vận may không bảo đảm tương lai.',
}
