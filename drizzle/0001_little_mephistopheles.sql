CREATE TABLE `email_sequences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`step` int NOT NULL,
	`delayDays` int NOT NULL,
	`subject` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `email_sequences_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`location` varchar(255),
	`eventDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lead_emails` (
	`id` int AUTO_INCREMENT NOT NULL,
	`leadId` int NOT NULL,
	`step` int NOT NULL,
	`subject` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`scheduledAt` bigint NOT NULL,
	`sentAt` bigint,
	`status` enum('pending','sent','failed') NOT NULL DEFAULT 'pending',
	CONSTRAINT `lead_emails_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lead_sms` (
	`id` int AUTO_INCREMENT NOT NULL,
	`leadId` int NOT NULL,
	`step` int NOT NULL,
	`message` text NOT NULL,
	`scheduledAt` bigint NOT NULL,
	`sentAt` bigint,
	`status` enum('pending','sent','failed') NOT NULL DEFAULT 'pending',
	CONSTRAINT `lead_sms_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`firstName` varchar(100) NOT NULL,
	`lastName` varchar(100),
	`phone` varchar(30) NOT NULL,
	`email` varchar(320) NOT NULL,
	`status` enum('new','nurturing','booked','client','lost') NOT NULL DEFAULT 'new',
	`eventId` int,
	`tags` json DEFAULT ('[]'),
	`notes` text,
	`serviceInterest` varchar(255),
	`nurtureStartedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sms_sequences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`step` int NOT NULL,
	`delayDays` int NOT NULL,
	`message` text NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sms_sequences_id` PRIMARY KEY(`id`)
);
