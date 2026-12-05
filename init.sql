-- Users table
CREATE TABLE IF NOT EXISTS "User" (
  id TEXT PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  handle VARCHAR(255),
  "avatarUrl" TEXT,
  level INTEGER DEFAULT 1,
  "postsMade" INTEGER DEFAULT 0,
  "isStaff" BOOLEAN DEFAULT FALSE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Brand Profiles
CREATE TABLE IF NOT EXISTS "BrandProfile" (
  id TEXT PRIMARY KEY,
  "userId" TEXT UNIQUE NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "brandNiche" TEXT,
  "differentiator" TEXT,
  "idealFollower" TEXT,
  "painPoint" TEXT,
  "coreOffer" TEXT,
  result TEXT,
  proof TEXT,
  "originStory" TEXT,
  "beforeAfter" TEXT,
  "audienceLanguage" TEXT,
  "brandVoice" TEXT,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sequences
CREATE TABLE IF NOT EXISTS "Sequence" (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  goal VARCHAR(255),
  description TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Templates
CREATE TABLE IF NOT EXISTS "Template" (
  id VARCHAR(50) PRIMARY KEY,
  "trendNumber" INTEGER,
  title VARCHAR(255),
  date DATE,
  format VARCHAR(50),
  pillar VARCHAR(50),
  description TEXT,
  "compositionGuide" TEXT,
  "textOnScreen" TEXT,
  "suggestedAudio" TEXT[],
  "nicheExamples" TEXT[],
  "captionVariants" TEXT[],
  "isTrending" BOOLEAN DEFAULT FALSE,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "Template_isTrending_idx" ON "Template"("isTrending");

-- Scraped Videos
CREATE TABLE IF NOT EXISTS "ScrapedVideo" (
  id VARCHAR(255) PRIMARY KEY,
  account VARCHAR(255) NOT NULL,
  "videoUrl" TEXT NOT NULL,
  views INTEGER,
  likes INTEGER,
  comments INTEGER,
  "accountFollowers" INTEGER,
  caption TEXT,
  audio VARCHAR(255),
  "postedAt" TIMESTAMP,
  "scrapedAt" TIMESTAMP NOT NULL,
  status VARCHAR(50),
  source VARCHAR(50),
  "pushedTemplateId" VARCHAR(50),
  score DECIMAL(5, 2),
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "ScrapedVideo_status_idx" ON "ScrapedVideo"(status);
CREATE INDEX IF NOT EXISTS "ScrapedVideo_createdAt_idx" ON "ScrapedVideo"("createdAt");
CREATE INDEX IF NOT EXISTS "ScrapedVideo_account_idx" ON "ScrapedVideo"(account);

-- Levels
CREATE TABLE IF NOT EXISTS "Level" (
  id INTEGER PRIMARY KEY,
  level INTEGER UNIQUE NOT NULL,
  "postsRequired" INTEGER,
  title VARCHAR(255),
  reward TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User Posts
CREATE TABLE IF NOT EXISTS "UserPost" (
  id TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "postedAt" TIMESTAMP NOT NULL,
  platform VARCHAR(50),
  "externalPostId" VARCHAR(255),
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "UserPost_userId_idx" ON "UserPost"("userId");
CREATE INDEX IF NOT EXISTS "UserPost_postedAt_idx" ON "UserPost"("postedAt");
