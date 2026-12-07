-- CreateTable
CREATE TABLE "Faq" (
    "id" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "page" TEXT NOT NULL DEFAULT 'home',
    "published" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Faq_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Post" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "coverUrl" TEXT,
    "coverAlt" TEXT,
    "category" TEXT NOT NULL DEFAULT 'Guides',
    "tags" TEXT NOT NULL DEFAULT '',
    "author" TEXT NOT NULL DEFAULT '',
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "focusKeyword" TEXT,
    "canonicalUrl" TEXT,
    "noindex" BOOLEAN NOT NULL DEFAULT false,
    "readMinutes" INTEGER NOT NULL DEFAULT 1,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Post_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Faq_page_published_order_idx" ON "Faq"("page", "published", "order");

-- CreateIndex
CREATE UNIQUE INDEX "Post_slug_key" ON "Post"("slug");

-- CreateIndex
CREATE INDEX "Post_published_publishedAt_idx" ON "Post"("published", "publishedAt");

-- Data: move the home page FAQs (previously hard-coded) into the table.
INSERT INTO "Faq" ("id", "question", "answer", "page", "published", "order", "updatedAt") VALUES
  ('faq_home_0', 'How does booking a celebrity work?', 'Send us your brief: product, goal, budget and dates. We shortlist suitable talent, confirm availability and rates, negotiate the contract and coordinate the shoot or appearance. You deal with one team from brief to final report.', 'home', true, 0, CURRENT_TIMESTAMP),
  ('faq_home_1', 'Are the people on your roster really available?', 'Every public profile is listed with the talent''s permission. Availability depends on dates and schedules, so we confirm it for your specific campaign before you commit to anything.', 'home', true, 1, CURRENT_TIMESTAMP),
  ('faq_home_2', 'How much does a celebrity brand promotion cost?', 'It ranges from under ₹1 lakh for a creator collaboration to many lakhs for a film star ambassador deal. Share your budget and we''ll find the best fit.', 'home', true, 2, CURRENT_TIMESTAMP),
  ('faq_home_3', 'What kind of software do you build?', 'Web applications, SaaS products, mobile apps (iOS and Android), e-commerce stores, admin dashboards and AI integrations. We handle design, development, testing, launch and ongoing support.', 'home', true, 3, CURRENT_TIMESTAMP),
  ('faq_home_4', 'How long does a software project take?', 'A marketing website takes 2–4 weeks. An MVP web or mobile app usually takes 8–14 weeks. You get a clear timeline and a fixed quote before we start.', 'home', true, 4, CURRENT_TIMESTAMP),
  ('faq_home_5', 'Can you do both for the same brand?', 'That''s our sweet spot. We build your product or store and launch it with the right famous face, so the tech and the campaign are planned together.', 'home', true, 5, CURRENT_TIMESTAMP);
