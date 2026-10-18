export type SamplePhoto = {
  id: string
  src: string
  width: number
  height: number
  alt: string
  caption: string
  photographer: string
  source: string
}

export const photos: SamplePhoto[] = [
  {
    id: 'courtyard',
    src: '/photos/graduation-fit.png',
    width: 1000,
    height: 1250,
    alt: 'Ảnh mẫu: sân trong với hàng cột vòm bằng đá và cây cọ, chụp bởi Alban.',
    caption: 'Khoảng sân & những vòm nắng',
    photographer: 'Alban',
    source:
      '/photos/graduation-fit.png',
  },
  {
    id: 'books',
    src: '/photos/books.webp',
    width: 1000,
    height: 750,
    alt: 'Ảnh mẫu: những chồng sách nhiều màu trên nền trung tính, chụp bởi Claudia Wolff.',
    caption: 'Những trang sách',
    photographer: 'Claudia Wolff',
    source:
      'https://unsplash.com/photos/pile-of-assorted-color-books-MiJTU6lqksg',
  },
  {
    id: 'archway',
    src: '/photos/archway.webp',
    width: 800,
    height: 1000,
    alt: 'Ảnh mẫu: nhìn qua một mái vòm ra sân vườn ở Lake Como, chụp bởi Chris Boland.',
    caption: 'Một khung cửa mở',
    photographer: 'Chris Boland',
    source:
      'https://unsplash.com/photos/a-view-of-a-courtyard-through-an-archway-K7HkxnJbWok',
  },
]
