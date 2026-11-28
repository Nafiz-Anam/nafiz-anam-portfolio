-- Blog SEO metadata fixes. Idempotent. Layout title template already appends " | Nafiz Anam",
-- so stored seoTitle must not carry the brand suffix (it rendered twice).
BEGIN;
UPDATE "BlogPost" SET "seoTitle" = regexp_replace("seoTitle", '\s*[|—–-]\s*Nafiz Anam\s*$', '') WHERE "seoTitle" ~ 'Nafiz Anam\s*$';
UPDATE "BlogPost" SET "seoTitle"='WooCommerce Checkout Problems: 9 Issues That Cost Orders',
  "seoDescription"='Troubleshoot WooCommerce checkout problems: payment failures, slow checkout, shipping errors, plugin conflicts and abandoned carts, with fixes for each.'
  WHERE slug='woocommerce-checkout-problems' AND ("seoTitle" IS NULL OR "seoTitle"='');
UPDATE "BlogPost" SET "seoTitle"='The Hidden Technical Costs of a Growing WooCommerce Store',
  "seoDescription"='A growing WooCommerce store quietly accrues technical costs. See how performance, tracking, plugins, hosting and security affect ecommerce growth.'
  WHERE slug='hidden-technical-costs-growing-woocommerce-store';
UPDATE "BlogPost" SET "seoTitle"='Do You Need a Full-Time CTO or Better Technical Judgment?'
  WHERE slug='do-you-need-a-full-time-cto';
UPDATE "BlogPost" SET "seoDescription"='Not every manual task is worth automating with AI. Learn how to tell which AI automation projects pay for themselves before you build one.'
  WHERE slug='whats-actually-worth-automating-with-ai';
COMMIT;
