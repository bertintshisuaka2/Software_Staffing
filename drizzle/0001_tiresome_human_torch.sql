CREATE TABLE `agencies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`website` varchar(500),
	`careersUrl` varchar(500),
	`phone` varchar(50),
	`email` varchar(320),
	`contactForm` varchar(500),
	`services` text,
	`specialties` text,
	`tier` enum('tier1','tier2','tier3') DEFAULT 'tier2',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agencies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`agencyId` int NOT NULL,
	`position` varchar(255),
	`status` enum('not_applied','applied','in_progress','interview','offer','rejected','accepted') NOT NULL DEFAULT 'not_applied',
	`appliedDate` timestamp,
	`lastContactDate` timestamp,
	`nextFollowUpDate` timestamp,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `applications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `generatedProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`agencyId` int NOT NULL,
	`applicationId` int,
	`profileContent` text NOT NULL,
	`generatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `generatedProfiles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `resumes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`fullName` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(50),
	`location` varchar(255),
	`summary` text,
	`skills` text,
	`experience` text,
	`education` text,
	`certifications` text,
	`linkedinUrl` varchar(500),
	`portfolioUrl` varchar(500),
	`githubUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `resumes_id` PRIMARY KEY(`id`)
);
