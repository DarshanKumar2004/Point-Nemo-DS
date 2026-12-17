// Reviews shown on the site. Static hosting has no database, so reviews live here.
// Add only genuine customer reviews (e.g. exported from Wix or collected by email), one object each:
// { id, product_id: "ai-voice-sticker-printer", rating: 1-5, title, body, author_name, created_date: "2027-01-05" }
// While the list is empty for a product, the review section and every star rating stay hidden.
export const REVIEWS = [];
