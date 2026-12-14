# Product description format

Paste this into Claude when you need a description for a new product, then paste Claude's answer straight into the
**Description** box in Admin → Products.

## Prompt to paste to Claude

```
Write a product description for <product name + details: what it is, how many pages, size, file type, age range, theme>
using the format in docs/product-description-format.md. Only use the facts I gave you. Do not invent specs,
reviews, awards or guarantees.
```

## The format (exact rules)

1. Start with a **1-2 sentence intro paragraph**. No heading above it.
2. Then **3-5 sections**. Each one is `## Section heading` followed by either a short paragraph (2-3 sentences) or bullet lines.
3. Bullets are written `- **Short label:** benefit sentence`. The label is 4 words or fewer. Use 4-8 bullets per list.
4. Leave a **blank line** between blocks (intro, each heading, each list, each paragraph).
5. Plain text only: no HTML, no emojis, no markdown other than `##`, `-` and `**`.
6. Keep every claim true to the product information given. Never invent sizes, page counts, reviews or guarantees.

Sections that usually fit this store (pick the ones that apply):

- **What's included** (pages, files, formats)
- **Details / specs** (size, file type, print settings)
- **Who it's for / gift ideas** (ages, classrooms, parties, rainy days)
- **How it works** (buy or download, print, color)
- **Printing tips / care** (paper, printer, reuse), and **Help** (what to do if a file does not open)

## Example (copy the style, not the facts)

```
Bring a little ocean magic to rainy afternoons with this printable set of ten sea creature coloring pages. Each page has bold outlines that are easy for small hands to color.

## What's included
- **10 coloring pages:** Whales, turtles, jellyfish, seahorses and more, one animal per page.
- **Instant PDF:** Download straight after checkout, no waiting for delivery.
- **Print at home:** Prints on standard US Letter or A4 paper.
- **Print again and again:** Print as many copies as you need for your own home or classroom.

## Who it's for
- **Young children:** Thick lines and big shapes are easy to color inside.
- **Classrooms:** Handy for quiet time or a unit on ocean animals.
- **Party favors:** Print a stack for a beach or ocean themed party.
- **Gift ideas:** Pair with a box of crayons for a ready-made gift.

## How it works
Complete checkout, then download your PDF from the confirmation page. Print at actual size and start coloring.

## Printing tips
- **Paper:** Plain printer paper works. Thicker paper handles markers better.
- **Scaling:** Choose "Actual size" so nothing is cropped.
- **Colors:** Crayons, colored pencils and washable markers all work well.
```
