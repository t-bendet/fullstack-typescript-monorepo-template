import { prisma } from "../index.js";

const catalog = [
  {
    category: "Headphones",
    src: "https://i.ibb.co/6r3M9v9/image-category-thumbnail-headphones.png",
    product: "Headphones",
    description: "High-quality wireless headphones with excellent sound.",
    price: 299,
  },
  {
    category: "Earphones",
    src: "https://i.ibb.co/9Z0BpQC/image-category-thumbnail-earphones.png",
    product: "Earphones",
    description: "Compact earphones with noise cancellation.",
    price: 199,
  },
  {
    category: "Speakers",
    src: "https://i.ibb.co/xfMTGtm/image-category-thumbnail-speakers.png",
    product: "Speaker",
    description: "Premium portable speaker with rich bass.",
    price: 499,
  },
] as const;

export default async function seedCatalog() {
  for (const { category, src, product, price, description } of catalog) {
    const { id } = await prisma.category.upsert({
      where: { name: category },
      create: {
        name: category,
        thumbnail: {
          src,
          altText: category,
          ariaLabel: `${category} thumbnail`,
        },
      },
      update: {},
    });

    const name = `Sample ${product}`;
    const slug = `sample-${product.toLowerCase()}`;
    await prisma.product.upsert({
      where: { slug },
      create: {
        categoryId: id,
        name,
        cartLabel: name,
        slug,
        price,
        description,
        images: {
          thumbnail: {
            src: `https://placehold.co/600x400/png?text=${product}`,
            altText: `Sample ${product.toLowerCase()} thumbnail`,
            ariaLabel: `${name} product image`,
          },
        },
      },
      update: {},
    });
  }
}
