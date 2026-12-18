CREATE TABLE `facts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`person` integer NOT NULL,
	`label` integer NOT NULL,
	`value` text NOT NULL,
	FOREIGN KEY (`person`) REFERENCES `people`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`label`) REFERENCES `labels`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `owner` ON `facts` (`person`);--> statement-breakpoint
CREATE INDEX `label` ON `facts` (`label`);--> statement-breakpoint
CREATE TABLE `labels` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	CONSTRAINT "labels_required" CHECK(length(trim("labels"."name"))>0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `labels_unique` ON `labels` (lower("name"));--> statement-breakpoint
CREATE TABLE `links` (
	`note` integer NOT NULL,
	`tag` integer NOT NULL,
	PRIMARY KEY(`note`, `tag`),
	FOREIGN KEY (`note`) REFERENCES `notes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tag`) REFERENCES `tags`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `tag` ON `links` (`tag`);--> statement-breakpoint
CREATE TABLE `notes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`person` integer NOT NULL,
	`title` text DEFAULT '' NOT NULL,
	`body` text NOT NULL,
	`at` integer NOT NULL,
	FOREIGN KEY (`person`) REFERENCES `people`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "body_required" CHECK(length(trim("notes"."body"))>0)
);
--> statement-breakpoint
CREATE INDEX `history` ON `notes` (`person`,`at`);--> statement-breakpoint
CREATE TABLE `people` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`birthday` text DEFAULT '' NOT NULL,
	`category` text DEFAULT '' NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`photo` text DEFAULT '' NOT NULL,
	`star` integer DEFAULT 0 NOT NULL,
	`created` integer NOT NULL,
	CONSTRAINT "name_required" CHECK(length(trim("people"."name"))>0)
);
--> statement-breakpoint
CREATE TABLE `tags` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	CONSTRAINT "tags_required" CHECK(length(trim("tags"."name"))>0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tags_unique` ON `tags` (lower("name"));