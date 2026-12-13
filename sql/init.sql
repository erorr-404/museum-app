
CREATE DATABASE IF NOT EXISTS `museum_is`;
USE `museum_is`;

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
    `uploaded_by` INT UNSIGNED NOT NULL,
    `is_public` BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (`id`),
    CONSTRAINT `chk_files_size_positive` CHECK (`size_bytes` > 0),
    CONSTRAINT `chk_files_is_public` CHECK (`is_public` IN (0, 1))
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Positions` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(40) NOT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_positions_title` (`title`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Photos are optional. The Python application validates their MIME types.
-- To delete an attached file, first clear or replace its photo references.
CREATE TABLE `Workers` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `photo_id` INT UNSIGNED NULL,
    `first_name` VARCHAR(20) NOT NULL,
    `second_name` VARCHAR(20) NOT NULL,
    `fathers_name` VARCHAR(20) NULL,
    `date_of_birth` DATE NOT NULL,
    `number` VARCHAR(20) NOT NULL,
    `position_id` INT UNSIGNED NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_workers_number` (`number`),
    CONSTRAINT `fk_workers_photo` FOREIGN KEY (`photo_id`)
        REFERENCES `Files` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_workers_position` FOREIGN KEY (`position_id`)
        REFERENCES `Positions` (`id`) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Accounts` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `login` VARCHAR(32) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    -- NULL disables password login until a hash is provisioned.
    `password_hash` VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NULL,
    `worker_id` INT UNSIGNED NOT NULL,
    `can_manage_workers` BOOLEAN NOT NULL DEFAULT FALSE,
    `can_manage_positions` BOOLEAN NOT NULL DEFAULT FALSE,
    `can_manage_accounts` BOOLEAN NOT NULL DEFAULT FALSE,
    `can_manage_halls` BOOLEAN NOT NULL DEFAULT FALSE,
    `can_manage_exhibits` BOOLEAN NOT NULL DEFAULT FALSE,
    -- Includes the links in Exhibition_exhibits.
    `can_manage_exhibitions` BOOLEAN NOT NULL DEFAULT FALSE,
    `can_manage_tickets` BOOLEAN NOT NULL DEFAULT FALSE,
    `can_manage_files` BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_accounts_login` (`login`),
    CONSTRAINT `fk_accounts_worker` FOREIGN KEY (`worker_id`)
        REFERENCES `Workers` (`id`) ON DELETE RESTRICT,
    CONSTRAINT `chk_is_active` CHECK (
        `is_active` in (0, 1)
    ),
    CONSTRAINT `chk_accounts_permissions` CHECK (
        `can_manage_workers` IN (0, 1)
        AND `can_manage_positions` IN (0, 1)
        AND `can_manage_accounts` IN (0, 1)
        AND `can_manage_halls` IN (0, 1)
        AND `can_manage_exhibits` IN (0, 1)
        AND `can_manage_exhibitions` IN (0, 1)
        AND `can_manage_tickets` IN (0, 1)
        AND `can_manage_files` IN (0, 1)
    )
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- Accounts references Workers, which already references Files.
ALTER TABLE `Files`
    ADD CONSTRAINT `fk_files_uploaded_by` FOREIGN KEY (`uploaded_by`)
        REFERENCES `Accounts` (`id`) ON DELETE RESTRICT;

CREATE TABLE `Sessions` (
    `token_hash` BINARY(32) NOT NULL,
    `account_id` INT UNSIGNED NOT NULL,
    `expires_at` DATETIME(6) NOT NULL,

    PRIMARY KEY (`token_hash`),
    KEY `ix_sessions_expiry` (`expires_at`),

    CONSTRAINT `fk_sessions_account`
        FOREIGN KEY (`account_id`) REFERENCES `Accounts` (`id`)
        ON DELETE CASCADE
) ENGINE = InnoDB;

CREATE TABLE `Halls` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `photo_id` INT UNSIGNED NULL,
    `name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(500) NOT NULL,
    `responsible_id` INT UNSIGNED NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_halls_name` (`name`),
    CONSTRAINT `fk_halls_photo` FOREIGN KEY (`photo_id`)
        REFERENCES `Files` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_halls_responsible` FOREIGN KEY (`responsible_id`)
        REFERENCES `Workers` (`id`) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Exhibits` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `photo_id` INT UNSIGNED NULL,
    `name` VARCHAR(150) NOT NULL,
    `description` VARCHAR(500) NOT NULL DEFAULT '',
    `period` VARCHAR(100) NOT NULL,
    `condition` ENUM('Потребує реставрації', 'Задовільний', 'Хороший', 'Відмінний') NOT NULL,
    `hall_id` INT UNSIGNED NOT NULL,
    `responsible_id` INT UNSIGNED NULL,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_exhibits_photo` FOREIGN KEY (`photo_id`)
        REFERENCES `Files` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT `fk_exhibits_hall` FOREIGN KEY (`hall_id`)
        REFERENCES `Halls` (`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_exhibits_responsible` FOREIGN KEY (`responsible_id`)
        REFERENCES `Workers` (`id`) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE `Exhibitions` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `photo_id` INT UNSIGNED NULL,
    `title` VARCHAR(150) NOT NULL,
    `description` VARCHAR(500) NOT NULL DEFAULT '',
    `start_date` DATE NOT NULL,
    `end_date` DATE NOT NULL,
    `responsible_id` INT UNSIGNED NULL,
    PRIMARY KEY (`id`),
    CONSTRAINT `chk_exhibitions_date_range` CHECK (`end_date` >= `start_date`),
    CONSTRAINT `fk_exhibitions_photo` FOREIGN KEY (`photo_id`)
        REFERENCES `Files` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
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
    `exhibition_id` INT UNSIGNED NULL,
    `issued_by` INT UNSIGNED NOT NULL,
    `category` ENUM('Дорослий', 'Студент', 'Дитячий', 'Пільговий') NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `purchased_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `activated_at` DATETIME NULL,
    `refunded_at` DATETIME NULL,
    `status` ENUM('purchased', 'used', 'refunded') NOT NULL,
    PRIMARY KEY (`id`),
    CONSTRAINT `chk_tickets_price_nonnegative` CHECK (`price` >= 0),
    CONSTRAINT `fk_tickets_exhibition` FOREIGN KEY (`exhibition_id`)
        REFERENCES `Exhibitions` (`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_tickets_issued_by` FOREIGN KEY (`issued_by`)
        REFERENCES `Workers` (`id`) ON DELETE RESTRICT
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

-- The initial admin needs a worker because Accounts.worker_id is mandatory.
-- These worker values are placeholders. The number is reserved for bootstrap.
-- The admin has full permissions and password login is disabled until
-- password_hash is set to an Argon2id hash generated outside this file.
-- Provision with a parameterized UPDATE through an administrative script,
-- or replace the placeholder in this SQL template using a trusted SQL client:
-- UPDATE `Accounts` SET `password_hash` = '<encoded Argon2id hash>'
-- WHERE `login` = 'admin' AND `password_hash` IS NULL;
START TRANSACTION;

INSERT INTO `Workers` (`first_name`, `second_name`, `date_of_birth`, `number`)
VALUES ('Системний', 'Адміністратор', '1900-01-01', 'bootstrap-admin');

SET @museumis_admin_worker_id = LAST_INSERT_ID();

INSERT INTO `Accounts` (
    `login`,
    `password_hash`,
    `worker_id`,
    `can_manage_workers`,
    `can_manage_positions`,
    `can_manage_accounts`,
    `can_manage_halls`,
    `can_manage_exhibits`,
    `can_manage_exhibitions`,
    `can_manage_tickets`,
    `can_manage_files`
) VALUES (
    'admin',
    '$argon2id$v=19$m=65536,t=3,p=4$m1U4ZxB/ZH+V8f5jpEKkfQ$BHBwLqBJSy9MArbFFSweF1O1z0LLHtCfF12152f3GsA', -- THIS IS TEMPORARY PASSWORD
    @museumis_admin_worker_id,
    TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE
);

COMMIT;
