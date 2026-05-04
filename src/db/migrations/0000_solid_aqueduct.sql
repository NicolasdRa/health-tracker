CREATE TABLE `biomarkers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`default_unit` text,
	`aliases` text DEFAULT '[]',
	`description` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `biomarkers_slug_idx` ON `biomarkers` (`slug`);--> statement-breakpoint
CREATE INDEX `biomarkers_category_idx` ON `biomarkers` (`category`);--> statement-breakpoint
CREATE TABLE `lab_tests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`sampled_at` integer NOT NULL,
	`issued_at` integer,
	`lab_name` text,
	`ordering_physician` text,
	`source_file` text,
	`notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `lab_tests_sampled_at_idx` ON `lab_tests` (`sampled_at`);--> statement-breakpoint
CREATE TABLE `measurements` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`test_id` integer NOT NULL,
	`biomarker_id` integer NOT NULL,
	`value_numeric` real,
	`value_text` text,
	`unit` text,
	`ref_low` real,
	`ref_high` real,
	`ref_text` text,
	`flag` text,
	`specimen` text,
	`raw_line` text,
	FOREIGN KEY (`test_id`) REFERENCES `lab_tests`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`biomarker_id`) REFERENCES `biomarkers`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `measurements_test_idx` ON `measurements` (`test_id`);--> statement-breakpoint
CREATE INDEX `measurements_biomarker_idx` ON `measurements` (`biomarker_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `measurements_test_biomarker_idx` ON `measurements` (`test_id`,`biomarker_id`);