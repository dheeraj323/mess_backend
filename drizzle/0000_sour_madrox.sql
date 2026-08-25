-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TABLE `audit_log_table` (
	`audit_log_id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`actor_user_id` bigint unsigned,
	`action` varchar(255) NOT NULL,
	`booking_id` bigint unsigned,
	`ip_address` varchar(45),
	`metadata` json,
	`created_at` timestamp NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `audit_log_table_audit_log_id` PRIMARY KEY(`audit_log_id`)
);
--> statement-breakpoint
CREATE TABLE `meal_booking_table` (
	`meal_booking_id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`user_id` bigint unsigned NOT NULL,
	`meal_id` bigint unsigned NOT NULL,
	`payment_id` bigint unsigned,
	`active_meal_date` date NOT NULL,
	`token_qr` text,
	`token_hash` varchar(255),
	`token_status` enum('used','unused','expired') NOT NULL DEFAULT 'unused',
	`used_at` timestamp,
	`created_at` timestamp NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` timestamp NOT NULL DEFAULT (CURRENT_TIMESTAMP) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `meal_booking_table_meal_booking_id` PRIMARY KEY(`meal_booking_id`)
);
--> statement-breakpoint
CREATE TABLE `meal_settings_table` (
	`meal_id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`meal_type` enum('breakfast','lunch','snacks','dinner') NOT NULL,
	`meal_date` date NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`booking_start_at` datetime NOT NULL,
	`booking_end_at` datetime NOT NULL,
	`meal_start_at` datetime NOT NULL,
	`meal_end_at` datetime NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` timestamp NOT NULL DEFAULT (CURRENT_TIMESTAMP) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `meal_settings_table_meal_id` PRIMARY KEY(`meal_id`)
);
--> statement-breakpoint
CREATE TABLE `payment_table` (
	`payment_id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`user_id` bigint unsigned NOT NULL,
	`meal_id` bigint unsigned NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`payment_method` enum('online','cash') NOT NULL,
	`payment_status` enum('pending','success','failed','refunded') NOT NULL DEFAULT 'pending',
	`gateway_order_id` varchar(255),
	`gateway_payment_id` varchar(255),
	`payment_date` timestamp DEFAULT (CURRENT_TIMESTAMP),
	`created_at` timestamp NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` timestamp NOT NULL DEFAULT (CURRENT_TIMESTAMP) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `payment_table_payment_id` PRIMARY KEY(`payment_id`),
	CONSTRAINT `uk_payment_gateway_order_id` UNIQUE(`gateway_order_id`)
);
--> statement-breakpoint
CREATE TABLE `users_table` (
	`user_id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`roll_number` varchar(50),
	`auth_user_id` varchar(255) NOT NULL,
	`email` varchar(255),
	`phone_number` varchar(20) NOT NULL,
	`photo_url` text,
	`hostel` varchar(100),
	`room` varchar(50),
	`role` enum('admin','staff','student') NOT NULL DEFAULT 'student',
	`status` enum('active','inactive','suspended') NOT NULL DEFAULT 'active',
	`created_at` timestamp NOT NULL DEFAULT (CURRENT_TIMESTAMP),
	`updated_at` timestamp NOT NULL DEFAULT (CURRENT_TIMESTAMP) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `users_table_user_id` PRIMARY KEY(`user_id`),
	CONSTRAINT `uk_users_auth_user_id` UNIQUE(`auth_user_id`),
	CONSTRAINT `uk_users_phone_number` UNIQUE(`phone_number`),
	CONSTRAINT `uk_users_roll_number` UNIQUE(`roll_number`)
);
--> statement-breakpoint
ALTER TABLE `audit_log_table` ADD CONSTRAINT `fk_audit_log_meal_booking_table` FOREIGN KEY (`booking_id`) REFERENCES `meal_booking_table`(`meal_booking_id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `audit_log_table` ADD CONSTRAINT `fk_audit_log_users_table` FOREIGN KEY (`actor_user_id`) REFERENCES `users_table`(`user_id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `meal_booking_table` ADD CONSTRAINT `fk_meal_booking_meal_settings_table` FOREIGN KEY (`meal_id`) REFERENCES `meal_settings_table`(`meal_id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `meal_booking_table` ADD CONSTRAINT `fk_meal_booking_payment_table` FOREIGN KEY (`payment_id`) REFERENCES `payment_table`(`payment_id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `meal_booking_table` ADD CONSTRAINT `fk_meal_booking_users_table` FOREIGN KEY (`user_id`) REFERENCES `users_table`(`user_id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `payment_table` ADD CONSTRAINT `fk_payment_meal_settings_table` FOREIGN KEY (`meal_id`) REFERENCES `meal_settings_table`(`meal_id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `payment_table` ADD CONSTRAINT `fk_payment_users_table` FOREIGN KEY (`user_id`) REFERENCES `users_table`(`user_id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX `idx_audit_actor_user_id` ON `audit_log_table` (`actor_user_id`);--> statement-breakpoint
CREATE INDEX `idx_audit_booking_id` ON `audit_log_table` (`booking_id`);--> statement-breakpoint
CREATE INDEX `idx_booking_user_id` ON `meal_booking_table` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_booking_meal_id` ON `meal_booking_table` (`meal_id`);--> statement-breakpoint
CREATE INDEX `idx_booking_payment_id` ON `meal_booking_table` (`payment_id`);--> statement-breakpoint
CREATE INDEX `idx_booking_active_date` ON `meal_booking_table` (`active_meal_date`);--> statement-breakpoint
CREATE INDEX `idx_meal_date_type` ON `meal_settings_table` (`meal_date`,`meal_type`);--> statement-breakpoint
CREATE INDEX `idx_payment_user_id` ON `payment_table` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_payment_meal_id` ON `payment_table` (`meal_id`);
*/