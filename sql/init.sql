-- MuseumIS — Percona Server for MySQL 8.4.
-- Execute in the database selected by MYSQL_DATABASE in Docker Compose,
-- or select the target database in the SQL client before running this file.
SET NAMES utf8mb4;

CREATE TABLE `Files` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `mime` VARCHAR(24) COLLATE utf8mb4_0900_bin NOT NULL,
    `file_path` VARCHAR(100) NOT NULL,
    `original_name` VARCHAR(50) NOT NULL,
    `size_bytes` INT NOT NULL,
    `uploaded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    -- Part of the composite key that distinguishes photos from other files.
    `is_photo` TINYINT UNSIGNED GENERATED ALWAYS AS (
        `mime` IN ('image/png', 'image/jpeg', 'image/webp')
    ) STORED,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_files_id_is_photo` (`id`, `is_photo`),
    CONSTRAINT `chk_files_size_positive` CHECK (`size_bytes` > 0)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Positions` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(40) NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_positions_title` (`title`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- A NULL photo is optional. A non-NULL photo must reference (id, 1) in Files.
-- To delete an attached file, first clear or replace its photo references.
CREATE TABLE `Workers` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `photo` INT UNSIGNED NULL,
    `first_name` VARCHAR(20) NOT NULL,
    `second_name` VARCHAR(20) NOT NULL,
    `fathers_name` VARCHAR(20) NULL,
    `date_of_birth` DATE NOT NULL,
    `number` VARCHAR(20) NOT NULL,
    `position_id` INT UNSIGNED NULL,
    `photo_required_flag` TINYINT UNSIGNED GENERATED ALWAYS AS (1) STORED,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_workers_number` (`number`),
    CONSTRAINT `fk_workers_photo` FOREIGN KEY (`photo`, `photo_required_flag`)
        REFERENCES `Files` (`id`, `is_photo`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_workers_position` FOREIGN KEY (`position_id`)
        REFERENCES `Positions` (`id`) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Halls` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `photo` INT UNSIGNED NULL,
    `name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(500) NOT NULL,
    `responsible_id` INT UNSIGNED NULL,
    `photo_required_flag` TINYINT UNSIGNED GENERATED ALWAYS AS (1) STORED,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_halls_name` (`name`),
    CONSTRAINT `fk_halls_photo` FOREIGN KEY (`photo`, `photo_required_flag`)
        REFERENCES `Files` (`id`, `is_photo`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_halls_responsible` FOREIGN KEY (`responsible_id`)
        REFERENCES `Workers` (`id`) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Exhibits` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `photo` INT UNSIGNED NULL,
    `name` VARCHAR(150) NOT NULL,
    `period` VARCHAR(100) NOT NULL,
    `condition` ENUM('Потребує реставрації', 'Задовільний', 'Хороший', 'Відмінний') NOT NULL,
    `hall_id` INT UNSIGNED NOT NULL,
    `responsible_id` INT UNSIGNED NULL,
    `photo_required_flag` TINYINT UNSIGNED GENERATED ALWAYS AS (1) STORED,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_exhibits_photo` FOREIGN KEY (`photo`, `photo_required_flag`)
        REFERENCES `Files` (`id`, `is_photo`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_exhibits_hall` FOREIGN KEY (`hall_id`)
        REFERENCES `Halls` (`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_exhibits_responsible` FOREIGN KEY (`responsible_id`)
        REFERENCES `Workers` (`id`) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Exhibitions` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `photo` INT UNSIGNED NULL,
    `title` VARCHAR(150) NOT NULL,
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `responsible_id` INT UNSIGNED NULL,
    `photo_required_flag` TINYINT UNSIGNED GENERATED ALWAYS AS (1) STORED,
    PRIMARY KEY (`id`),
    CONSTRAINT `chk_exhibitions_date_range` CHECK (`end_date` >= `start_date`),
    CONSTRAINT `fk_exhibitions_photo` FOREIGN KEY (`photo`, `photo_required_flag`)
        REFERENCES `Files` (`id`, `is_photo`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_exhibitions_responsible` FOREIGN KEY (`responsible_id`)
        REFERENCES `Workers` (`id`) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Exhibition_exhibits` (
    `exhibit_id` INT UNSIGNED NOT NULL,
    `exhibition_id` INT UNSIGNED NOT NULL,
    PRIMARY KEY (`exhibit_id`, `exhibition_id`),
    CONSTRAINT `fk_exhibition_exhibits_exhibit` FOREIGN KEY (`exhibit_id`)
        REFERENCES `Exhibits` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_exhibition_exhibits_exhibition` FOREIGN KEY (`exhibition_id`)
        REFERENCES `Exhibitions` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Tickets` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `exhibition_id` INT UNSIGNED NOT NULL,
    `issued_by` INT UNSIGNED NOT NULL,
    `category` ENUM('Дорослий', 'Студент', 'Дитячий', 'Пільговий') NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `purchased_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `status` ENUM('purchased', 'used', 'refunded') NOT NULL,
    PRIMARY KEY (`id`),
    CONSTRAINT `chk_tickets_price_nonnegative` CHECK (`price` >= 0),
    CONSTRAINT `fk_tickets_exhibition` FOREIGN KEY (`exhibition_id`)
        REFERENCES `Exhibitions` (`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_tickets_issued_by` FOREIGN KEY (`issued_by`)
        REFERENCES `Workers` (`id`) ON DELETE RESTRICT
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

