# Sample image inventory

All three individual Unsplash pages below were reviewed on 2026-10-17 and explicitly identify the images as free under the [Unsplash License](https://unsplash.com/license). These are free Unsplash photographs, not Unsplash+ assets. The license permits downloading, modifying, and using the images; its restrictions include selling substantially unmodified images and compiling a competing image service. The original license remains applicable to these copies.

The photographs are **layout samples**, not Hoàng’s photos, university, venue, or memories. The Stanford and Lake Como locations describe the source images only. They must never be inferred as the event venue. Every photo has a visible “Ảnh mẫu · Unsplash” badge, caption attribution, and sample-specific alt text. No memory dates have been added.

| Local asset                    | Photographer and verified source                                                                                                                       | License                                          | Modifications                                                                                                            |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `public/photos/courtyard.webp` | [Alban (@caufeux), Courtyard with arched walkway and palm trees](https://unsplash.com/photos/courtyard-with-arched-walkway-and-palm-trees-C1sreZSCk5o) | [Unsplash License](https://unsplash.com/license) | Center-cropped/resized to 1000 × 1250, WebP, quality 78. CSS saturation 65%; mobile uses an additional 4:4.5 frame crop. |
| `public/photos/books.webp`     | [Claudia Wolff, Pile of assorted-color books](https://unsplash.com/photos/pile-of-assorted-color-books-MiJTU6lqksg)                                    | [Unsplash License](https://unsplash.com/license) | Center-cropped/resized to 1000 × 750, WebP, quality 78. CSS saturation 65%; tablet/mobile frame crops vary.              |
| `public/photos/archway.webp`   | [Chris Boland, A view of a courtyard through an archway](https://unsplash.com/photos/a-view-of-a-courtyard-through-an-archway-K7HkxnJbWok)             | [Unsplash License](https://unsplash.com/license) | Center-cropped/resized to 800 × 1000, WebP, quality 78. CSS saturation 65%; tablet/mobile frame crops vary.              |

Downloads use the source-linked Unsplash CDN, with `fm=webp&fit=crop&w=…&h=…&q=78`:

- Courtyard: `https://images.unsplash.com/photo-1772546392361-fb834b2ee9f2`
- Books: `https://images.unsplash.com/photo-1520467795206-62e33627e6ce`
- Archway: `https://images.unsplash.com/photo-1734173071981-b16ee4f9867f`

No image generation, compositing, or fabricated personal scenes were used. CSS controls framing, borders, and muted color. Responsive crops do not imply image content is part of the host’s personal history.

To replace a sample, obtain an approved photo and permission, optimize a local copy, and update the matching entry in `src/data/photos.ts`, including dimensions and truthful Vietnamese alt text. Review all four viewport sizes. Replace the generic caption with an approved caption; add a memory date only if supplied. Update this inventory with the new photographer, permission, source, and modifications. Remove that photo’s sample labeling only when it is genuinely a final approved asset; do not remove the site-wide preview status during Phase 1.
