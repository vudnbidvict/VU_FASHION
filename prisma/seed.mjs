// Sample catalogue for VU FASHION. Safe to re-run: rows are upserted by slug.
// Images are placeholders from Unsplash (free licence) - replace them in /admin.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
// Placeholder photos (Unsplash licence), self-hosted in public/images so the
// site does not depend on a third-party image host.
const img = (id) => `/images/${id}.jpg`;

const collections = [
  {
    slug: "lua-ngoc",
    nameVi: "Lụa Ngọc",
    nameEn: "Pearl Silk",
    seasonVi: "Thu Đông 2026",
    seasonEn: "Autumn Winter 2026",
    descVi:
      "Màu men ngọc của gốm cổ, lụa tơ tằm dệt tay và những chuỗi ngọc trai dài. Lụa Ngọc kể lại chiếc áo dài như một vật gia truyền: cổ cao, tay xếp ly, đường may giấu kín.",
    descEn:
      "The celadon glaze of old ceramics, hand-loomed mulberry silk and long ropes of pearls. Pearl Silk retells the áo dài as an heirloom: high collars, pleated sleeves, hidden seams.",
    coverImage: img("1772443325326-37a7286c807c"),
    sortOrder: 1,
  },
  {
    slug: "dem-nhung",
    nameVi: "Đêm Nhung",
    nameEn: "Velvet Night",
    seasonVi: "Dạ hội 2026",
    seasonEn: "Evening 2026",
    descVi:
      "Nhung đỏ rượu, crêpe đen và lụa trắng điêu khắc. Những thiết kế dạ hội được dựng trên người mẫu thật, mỗi chiếc cần từ 120 đến 300 giờ làm tay.",
    descEn:
      "Wine velvet, black crêpe and sculpted white silk. Evening pieces draped on a live model, each taking 120 to 300 hours of handwork.",
    coverImage: img("1773574488220-569921a63d39"),
    sortOrder: 2,
  },
  {
    slug: "may-do",
    nameVi: "May Đo",
    nameEn: "Tailoring",
    seasonVi: "Thường trực",
    seasonEn: "Permanent",
    descVi:
      "Len Ý, lụa lạc đà và satin cà phê. Bộ sưu tập may đo thường trực, có thể đặt riêng theo số đo tại atelier Hà Nội.",
    descEn:
      "Italian wool, camel silk and coffee satin. Our permanent tailoring line, available made-to-measure at the Hanoi atelier.",
    coverImage: img("1788999423198-d53358fa9ae0"),
    sortOrder: 3,
  },
];

const products = [
  // Lụa Ngọc
  {
    slug: "ao-dai-rem-to", collection: "lua-ngoc", lookNumber: 1, featured: true,
    nameVi: "Áo dài Rèm Tơ", nameEn: "Silk Veil áo dài",
    category: "aodai", price: 24000000, sizes: "XS,S,M,L", stock: 4,
    materialVi: "Lụa tơ tằm Vạn Phúc, khuy ngọc trai", materialEn: "Van Phuc mulberry silk, pearl buttons",
    descVi: "Cổ cao 4 cm, tà dài chạm gót, nhuộm màu men ngọc bằng lá chàm và vỏ cây. Lớp lót lụa mỏng giúp tà áo rơi thẳng khi bước.",
    descEn: "A 4 cm high collar and floor-grazing panels, dyed celadon with indigo leaf and bark. A fine silk lining keeps the panels falling straight as you walk.",
    images: [img("1772443325326-37a7286c807c"), img("1772443325236-f2bdeff469e1")],
  },
  {
    slug: "ao-dai-suong-som", collection: "lua-ngoc", lookNumber: 2, featured: true,
    nameVi: "Áo dài Sương Sớm", nameEn: "Morning Mist áo dài",
    category: "aodai", price: 18500000, sizes: "XS,S,M,L", stock: 6,
    materialVi: "Lụa tơ tằm, thêu chỉ tơ", materialEn: "Mulberry silk, silk-thread embroidery",
    descVi: "Tay áo xếp ba tầng ly, thêu chìm hoa văn sóng nước cùng màu nền. Chỉ nhìn thấy khi ánh sáng chiếu nghiêng.",
    descEn: "Three-tier pleated sleeves with tone-on-tone wave embroidery that only shows when light falls across it.",
    images: [img("1772443324096-1b1fadcc15e3"), img("1772443324964-074a1bc4db99")],
  },
  {
    slug: "ao-dai-quat-nan", collection: "lua-ngoc", lookNumber: 3,
    nameVi: "Áo dài Quạt Nan", nameEn: "Fan Rib áo dài",
    category: "aodai", price: 19800000, sizes: "XS,S,M,L,XL", stock: 5,
    materialVi: "Lụa gấm hoa chìm", materialEn: "Silk damask",
    descVi: "Gấm hoa chìm dệt trên khung gỗ, cổ đứng viền tay. Phối cùng quần lụa trắng ngà.",
    descEn: "Damask woven on a wooden loom with a hand-finished stand collar. Paired with ivory silk trousers.",
    images: [img("1772443324573-d3484e88666a")],
  },
  {
    slug: "ao-dai-hien-nha", collection: "lua-ngoc", lookNumber: 4,
    nameVi: "Áo dài Hiên Nhà", nameEn: "Veranda áo dài",
    category: "aodai", price: 21000000, sizes: "S,M,L", stock: 3,
    materialVi: "Lụa đũi, tay lỡ", materialEn: "Raw silk, three-quarter sleeves",
    descVi: "Lụa đũi có độ sần tự nhiên, dáng suông, tay lỡ. Mặc được cả ngày thường lẫn tiệc trà.",
    descEn: "Naturally textured raw silk in a straight cut with three-quarter sleeves. Made for everyday wear and afternoon tea alike.",
    images: [img("1772443326289-8e1b89fc4af5")],
  },
  {
    slug: "chuoi-ngoc-bien-dong", collection: "lua-ngoc", lookNumber: 5,
    nameVi: "Chuỗi ngọc Biển Đông", nameEn: "East Sea pearl rope",
    category: "accessory", price: 12500000, sizes: "ONE", stock: 8,
    materialVi: "Ngọc trai nước mặn Hạ Long, khoá bạc 925", materialEn: "Ha Long saltwater pearls, 925 silver clasp",
    descVi: "Chuỗi dài 120 cm, có thể quấn hai vòng. Mỗi viên ngọc được thắt nút lụa riêng.",
    descEn: "A 120 cm rope that can be worn doubled. Every pearl is individually silk-knotted.",
    images: [img("1772443325918-40e31193ef8f")],
  },
  // Đêm Nhung
  {
    slug: "dam-thap-nen", collection: "dem-nhung", lookNumber: 1, featured: true,
    nameVi: "Đầm Thắp Nến", nameEn: "Candlelight gown",
    category: "evening", price: 48000000, sizes: "XS,S,M", stock: 2,
    materialVi: "Nhung lụa, đính lông vũ", materialEn: "Silk velvet, feather appliqué",
    descVi: "Corset dựng bằng xương mềm, phần ngực đính lông vũ nhuộm tay. 180 giờ làm thủ công.",
    descEn: "A soft-boned corset with hand-dyed feather appliqué at the bodice. 180 hours of handwork.",
    images: [img("1773574488221-08b2883a1c80"), img("1773574488220-569921a63d39")],
  },
  {
    slug: "dam-muc-tau", collection: "dem-nhung", lookNumber: 2, featured: true,
    nameVi: "Đầm Mực Tàu", nameEn: "Ink gown",
    category: "evening", price: 32000000, sizes: "XS,S,M,L", stock: 4,
    materialVi: "Crêpe đen, thắt lưng xích bạc", materialEn: "Black crêpe, silver chain belt",
    descVi: "Dáng cột ôm sát, găng lưới dài và thắt lưng xích bạc đúc thủ công tại Huế.",
    descEn: "A column silhouette with long mesh gloves and a silver chain belt hand-cast in Huế.",
    images: [img("1793390631686-3cb889242dd4")],
  },
  {
    slug: "dam-hoang-hon-den", collection: "dem-nhung", lookNumber: 3,
    nameVi: "Đầm Hoàng Hôn Đen", nameEn: "Black Dusk gown",
    category: "evening", price: 56000000, sizes: "S,M,L", stock: 1,
    materialVi: "Taffeta lụa", materialEn: "Silk taffeta",
    descVi: "Tay phồng kiến trúc và đuôi cá xoè rộng 2 m. Chỉ may theo đơn đặt.",
    descEn: "Architectural puff sleeves and a two-metre mermaid flare. Made to order only.",
    images: [img("1764998112464-f293be747d84")],
  },
  {
    slug: "dam-hoa-su", collection: "dem-nhung", lookNumber: 4,
    nameVi: "Đầm Hoa Sứ", nameEn: "Frangipani gown",
    category: "evening", price: 42000000, sizes: "XS,S,M", stock: 2,
    materialVi: "Lụa satin trắng ngà", materialEn: "Ivory silk satin",
    descVi: "Bông hoa sứ được tạo hình bằng tay từ chính vải thân đầm, đặt lệch trên hông.",
    descEn: "A frangipani hand-sculpted from the gown's own fabric, set off-centre at the hip.",
    images: [img("1737188550207-df877c6392dc")],
  },
  // May Đo
  {
    slug: "suit-dong-ho", collection: "may-do", lookNumber: 1, featured: true,
    nameVi: "Bộ suit Đồng Hồ", nameEn: "Clockwork suit",
    category: "tailoring", price: 36000000, sizes: "XS,S,M,L,XL", stock: 5,
    materialVi: "Len Ý pha cashmere", materialEn: "Italian wool-cashmere",
    descVi: "Vai rộng, ve áo lớn, quần ống suông cạp cao. Có thể đặt may theo số đo.",
    descEn: "Broad shoulders, wide lapels and high-waisted straight trousers. Available made-to-measure.",
    images: [img("1788999423198-d53358fa9ae0")],
  },
  {
    slug: "bo-lua-cat", collection: "may-do", lookNumber: 2,
    nameVi: "Bộ lụa Cát", nameEn: "Sand silk set",
    category: "tailoring", price: 27500000, sizes: "S,M,L", stock: 4,
    materialVi: "Lụa lạc đà", materialEn: "Camel silk",
    descVi: "Áo khoác buông vai và quần ống rộng cùng chất liệu, mặc rời hoặc đi cùng bộ.",
    descEn: "A dropped-shoulder jacket and wide trousers in the same silk, worn together or apart.",
    images: [img("1668952135120-7d997b1b3778")],
  },
  {
    slug: "khoac-mua-phun", collection: "may-do", lookNumber: 3,
    nameVi: "Áo khoác Mưa Phùn", nameEn: "Drizzle coat",
    category: "outerwear", price: 31000000, sizes: "S,M,L,XL", stock: 3,
    materialVi: "Len dạ xám tro", materialEn: "Ash-grey wool felt",
    descVi: "Áo khoác dáng trench không đai, cổ bẻ rộng, lót lụa in hoạ tiết mưa.",
    descEn: "A beltless trench with a wide collar, lined in silk printed with rain.",
    images: [img("1613915617430-8ab0fd7c6baf")],
  },
  {
    slug: "dam-ca-phe", collection: "may-do", lookNumber: 4,
    nameVi: "Đầm Cà Phê", nameEn: "Coffee dress",
    category: "dress", price: 16800000, sizes: "XS,S,M,L", stock: 6,
    materialVi: "Satin lụa nâu", materialEn: "Brown silk satin",
    descVi: "Cổ đứng, tay dài bồng nhẹ, chân váy xoè. Màu nâu được nhuộm từ vỏ cà phê.",
    descEn: "Stand collar, softly full sleeves and a swinging skirt. The brown is dyed from coffee husks.",
    images: [img("1704775986112-281c826c3ebd")],
  },
];

async function main() {
  const idBySlug = {};
  for (const c of collections) {
    const row = await prisma.collection.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
    idBySlug[c.slug] = row.id;
  }
  for (const { collection, images, ...p } of products) {
    const data = { ...p, images: JSON.stringify(images), collectionId: idBySlug[collection] };
    await prisma.product.upsert({ where: { slug: p.slug }, update: data, create: data });
  }
  console.log(`[seed] ${collections.length} collections, ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
