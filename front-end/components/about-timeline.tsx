import { ScrollReveal } from "@/components/scroll-reveal"
import { TimelineGallery } from "@/components/timeline-gallery"

const milestones = [
  {
    year: "2016",
    title: "Khởi đầu từ sân tập lái ô tô",
    text: "Sân tập còn nhỏ, số lượng giáo viên và học viên còn hạn chế.",
    images: [
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/5a281b1c-3599-4a7f-88e5-49ae874ebe91.webp",
        alt: "Đội ngũ giáo viên và xe tập lái Gia Thịnh",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/2482f87f-c428-4577-9d3a-a2e5a11f64cd.webp",
        alt: "Dàn xe tập lái ô tô tại sân tập",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/5cb0789d-1dd4-4a97-98ae-a10bd3cb464a.webp",
        alt: "Nơi tiếp nhận hồ sơ học lái xe ô tô",
      },
    ],
  },
  {
    year: "2024",
    title: "Đội ngũ lớn mạnh, xe đời mới",
    text: "Đội ngũ giáo viên ngày càng đông và chất lượng, số lượng học viên tăng lên, xe tập lái đời mới hơn.",
    images: [
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/42803fcf-2bfe-462a-869e-a8b492f8bc1c.webp",
        alt: "Đội xe tải và xe con tập lái của trung tâm",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/191edc62-6b39-4af2-af65-edc8c3986b60.webp",
        alt: "Dàn xe tải tập lái",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/c3826493-3d0d-485a-a9aa-f1b0dfd08288.webp",
        alt: "Bãi xe tập lái ô tô đời mới",
      },
    ],
  },
  {
    year: "2025",
    title: "Sân thi sát hạch 2 bánh đầu tiên",
    text: "Mở sân thi sát hạch 2 bánh hạng A1, A đầu tiên tại TP. Vĩnh Long, đáp ứng nhu cầu lớn và cấp thiết của người dân.",
    images: [
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/c3c25a7b-c399-4cb8-a4e9-f9f8f02f786e.webp",
        alt: "Sân sát hạch xe máy hạng A1",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/72362158-7d80-4ccf-85e1-280285f19dd5.webp",
        alt: "Sân sát hạch hạng A1 nhìn từ trên cao",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/45a12547-9799-4dc9-a542-098d37289c81.webp",
        alt: "Lớp học lý thuyết đông học viên",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/4b860acd-ff83-4199-851f-347bdbfec204.webp",
        alt: "Sân sát hạch xe 2 bánh",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/ddea663e-c760-4452-9242-4fddc93a1595.webp",
        alt: "Khu vực chờ thi của thí sinh",
      },
    ],
  },
  {
    year: "2025",
    title: "Chi nhánh Gia Thịnh Vũng Liêm",
    text: "Tiếp tục mở thêm Chi nhánh Gia Thịnh Vũng Liêm, chuyên thi sát hạch GPLX 2 bánh hạng A và A1.",
    images: [
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/8644e1f1-72cc-4450-80d5-d29d4fcfaf69.webp",
        alt: "Thí sinh thi sát hạch xe máy tại chi nhánh Vũng Liêm",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/d073dbef-6afe-4641-b887-2cde9fad41ac.webp",
        alt: "Sân sát hạch A1 chi nhánh Vũng Liêm nhìn từ trên cao",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/bb1ffe7a-2d96-42b5-b4ae-16104a22c578.webp",
        alt: "Học viên ôn lý thuyết tại hội trường chi nhánh Vũng Liêm",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/8490743b-22d6-4498-b90a-aba14e7fbd22.webp",
        alt: "Chi nhánh Gia Thịnh Vũng Liêm và sân tập hạng A1",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/ae51c90d-65ee-434e-8a95-f9179d8a4c36.webp",
        alt: "Thí sinh làm thủ tục dự thi sát hạch tại Vũng Liêm",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/64b16d00-b6e5-4dc1-a880-e1dcaaf9a060.webp",
        alt: "Thí sinh chờ đến lượt thi sát hạch tại Vũng Liêm",
      },
    ],
  },
  {
    year: "2026–2027",
    title: "Sân sát hạch GPLX loại 1",
    text: "Xây dựng và hoàn thiện sân sát hạch GPLX loại 1 ngay tại trung tâm tỉnh Vĩnh Long, đầy đủ các hạng từ thấp đến cao.",
    images: [
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/1b987729-e49f-4599-98d1-7d333fd04727.webp",
        alt: "Bãi xe tập lái của trung tâm",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/376029af-5c74-45a5-9e82-3bccead0ea1c.webp",
        alt: "Toàn cảnh sân tập nhìn từ trên cao",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/e6e4e483-c57e-474c-b396-3f17da10628e.webp",
        alt: "Toàn cảnh sân tập và bãi xe nhìn từ trên cao",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/4a824b9b-72cd-4d45-9746-ef125c9d8f8b.webp",
        alt: "Văn phòng tiếp nhận hồ sơ Trung tâm đào tạo và sát hạch lái xe Gia Thịnh",
      },
      {
        src: "https://storage.googleapis.com/gia-thinh-media-storage-dev/2026/12/f4881a96-b531-49f5-9d7a-9e034d11184b.webp",
        alt: "Xe tập lái ô tô đời mới tại nhà xe",
      },
    ],
  },
]

export function AboutTimeline() {
  return (
    <div className="mx-auto max-w-6xl">
      <ScrollReveal className="mx-auto max-w-2xl text-center">
        <p className="mb-4 font-hand text-3xl font-semibold text-primary sm:text-4xl">
          Về Gia Thịnh
        </p>
        <h2 className="text-3xl font-extrabold tracking-tight text-balance text-navy sm:text-4xl">
          Từ một sân tập ô tô nhỏ đến nơi học viên gửi trọn niềm tin từ các hạng
          bằng 2 bánh, 4 bánh và nâng hạng GPLX
        </h2>
        <p className="mt-5 leading-7 text-muted-foreground">
          Không học mẹo đối phó kỳ thi. Gia Thịnh dạy hiểu luật, lái an toàn và
          bình tĩnh xử lý tình huống thật.
        </p>
      </ScrollReveal>

      <div className="relative mt-14">
        {/* Trục timeline giữa */}
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-4 w-px bg-gradient-to-b from-primary/40 via-primary/20 to-primary/5 md:left-1/2"
        />
        <ol className="flex flex-col gap-12 md:gap-0">
          {milestones.map((item, index) => {
            const left = index % 2 === 0
            return (
              <li
                key={`${item.year}-${item.title}`}
                className="relative md:grid md:grid-cols-2 md:gap-16 md:pb-14 md:last:pb-0"
              >
                {/* Chấm mốc */}
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 left-4 z-10 -translate-x-1/2 md:top-1.5 md:left-1/2"
                >
                  <span className="relative grid size-4 place-items-center">
                    <span className="absolute inset-0 animate-ping rounded-full bg-primary/25 [animation-duration:2.2s]" />
                    <span className="relative size-4 rounded-full border-[3px] border-primary bg-background shadow-[0_0_0_4px_color-mix(in_oklch,var(--primary)_12%,transparent)]" />
                  </span>
                </span>

                <ScrollReveal
                  className={`pl-12 md:pl-0 ${
                    left
                      ? "md:order-1 md:pr-4 md:text-right"
                      : "md:order-2 md:col-start-2 md:pl-4 md:text-left"
                  }`}
                  delay={0.05 * (index % 2)}
                >
                  <span
                    className={`flex items-center gap-3 ${
                      left ? "md:justify-end" : "md:justify-start"
                    }`}
                  >
                    {left ? (
                      <>
                        <span
                          aria-hidden="true"
                          className="hidden h-px w-10 shrink-0 bg-gradient-to-l from-primary/50 to-primary/10 md:block md:w-14"
                        />
                        <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary/[0.07] px-3.5 py-1 text-[13px] font-extrabold tracking-[0.18em] text-primary tabular-nums">
                          {item.year}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary/[0.07] px-3.5 py-1 text-[13px] font-extrabold tracking-[0.18em] text-primary tabular-nums">
                          {item.year}
                        </span>
                        <span
                          aria-hidden="true"
                          className="hidden h-px w-10 shrink-0 bg-gradient-to-r from-primary/50 to-primary/10 md:block md:w-14"
                        />
                      </>
                    )}
                  </span>
                  <h3 className="mt-3 text-xl font-extrabold text-navy">
                    {item.title}
                  </h3>
                  <p
                    className={`mt-2 max-w-md text-sm leading-6 text-muted-foreground ${left ? "md:ml-auto" : "md:mr-auto"}`}
                  >
                    {item.text}
                  </p>
                  <TimelineGallery
                    images={item.images}
                    className={`mt-5 md:hidden ${left ? "md:ml-auto" : ""}`}
                  />
                </ScrollReveal>

                <ScrollReveal
                  className={`hidden md:block ${
                    left
                      ? "md:order-2 md:pl-4"
                      : "md:order-1 md:col-start-1 md:row-start-1 md:pr-4 md:text-right"
                  }`}
                  delay={0.12}
                >
                  <TimelineGallery images={item.images} zoom />
                </ScrollReveal>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
