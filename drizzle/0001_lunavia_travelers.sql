CREATE TABLE lunavia_reviews (
 id TEXT PRIMARY KEY, request_key TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL, rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
 comment TEXT NOT NULL, lang TEXT NOT NULL, created TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','published','hidden'))
);
--> statement-breakpoint
CREATE INDEX lunavia_reviews_visibility ON lunavia_reviews(status,created);
--> statement-breakpoint
CREATE TABLE lunavia_media (
 id TEXT PRIMARY KEY, mime TEXT NOT NULL, size INTEGER NOT NULL,
 fr TEXT NOT NULL, ar TEXT NOT NULL, created TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('staging','published','hidden'))
);
--> statement-breakpoint
CREATE TABLE lunavia_profile (id INTEGER PRIMARY KEY CHECK(id=1), instagram TEXT NOT NULL);
