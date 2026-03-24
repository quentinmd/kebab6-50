import { Kebab, Review } from "@prisma/client";

import { KebabItem, ReviewItem } from "@/types/kebab";

export function toReviewItem(review: Review): ReviewItem {
  return {
    id: review.id,
    userName: review.userName,
    rating: review.rating,
    comment: review.comment,
    createdAt: review.createdAt.toISOString(),
  };
}

export function toKebabItem(kebab: Kebab & { reviews?: Review[] }): KebabItem {
  return {
    id: kebab.id,
    osmRef: kebab.osmRef,
    source: kebab.source,
    name: kebab.name,
    address: kebab.address,
    city: kebab.city,
    region: kebab.region,
    price: Number(kebab.price),
    priceVerified: kebab.priceVerified,
    imageUrl: kebab.imageUrl,
    description: kebab.description,
    latitude: kebab.latitude,
    longitude: kebab.longitude,
    avgRating: kebab.avgRating,
    reviewCount: kebab.reviewCount,
    isValidated: kebab.isValidated,
    isFlagged: kebab.isFlagged,
    createdAt: kebab.createdAt.toISOString(),
    reviews: kebab.reviews?.map(toReviewItem),
  };
}
