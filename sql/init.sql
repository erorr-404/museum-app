-- MuseumIS / Краєзнавчий музей
-- Схема для Percona Server for MySQL 8.0.16+ / 8.4 (InnoDB)
-- Джерело: "Схема бази даних(1).md" (28 таблиць)
-- Скрипт призначено для запуску на порожній схемі БД.
--
-- Свідомі виправлення описок із документа:
--   Workers.id_посади                 -> position_id
--   Exhibits.respondible_id          -> responsible_id
--   Exhibitions.datatime_*           -> datetime_*
--   Tickets.datatime_purchase        -> datetime_purchase
--   Tickets.activation_datatime      -> activation_datetime
--   Condition_report_files.field_id  -> file_id
--   Preservation_methods.id, Files.id позначено PK (у нотатках помилково FK)
--
-- Неоднозначність у джерелі:
--   Condition_reports.report_file   = необов'язковий ОСНОВНИЙ файл звіту;
--   Condition_report_files          = всі прикріплені файли звіту.
--   Цю інтерпретацію потрібно узгодити на рівні PHP, інакше є дублювання.
--
-- MySQL CHECK не може перевіряти дані інших таблиць. Розрахунок ціни
-- та вибір надбавок за часом виконувати на рівні застосунку/транзакції.

CREATE DATABASE IF NOT EXISTS museum_is
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE museum_is;

-- --------------------------------------------------------------------
-- 1. Персонал та користувачі ІС
-- --------------------------------------------------------------------

CREATE TABLE Positions (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    title VARCHAR(120) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT chk_positions_title CHECK (CHAR_LENGTH(TRIM(title)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Workers (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    surname VARCHAR(100) NOT NULL,
    fathers_name VARCHAR(100) NULL,
    phone_number VARCHAR(32) NULL,
    date_of_birth DATE NULL,
    position_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    KEY idx_workers_position (position_id),
    CONSTRAINT fk_workers_position FOREIGN KEY (position_id)
        REFERENCES Positions(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_workers_name CHECK (CHAR_LENGTH(TRIM(name)) > 0),
    CONSTRAINT chk_workers_surname CHECK (CHAR_LENGTH(TRIM(surname)) > 0),
    CONSTRAINT chk_workers_phone CHECK (
        phone_number IS NULL OR CHAR_LENGTH(TRIM(phone_number)) BETWEEN 7 AND 32
    )
) ENGINE = InnoDB;

CREATE TABLE Users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    login VARCHAR(100) NOT NULL,
    pwd_hash VARCHAR(255) NOT NULL,
    worker_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_login (login),
    UNIQUE KEY uq_users_worker (worker_id),
    CONSTRAINT fk_users_worker FOREIGN KEY (worker_id)
        REFERENCES Workers(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_users_active CHECK (is_active IN (0, 1)),
    CONSTRAINT chk_users_login CHECK (CHAR_LENGTH(TRIM(login)) > 0),
    CONSTRAINT chk_users_hash CHECK (CHAR_LENGTH(TRIM(pwd_hash)) >= 20)
) ENGINE = InnoDB;

CREATE TABLE Permissions (
    user_id INT UNSIGNED NOT NULL,
    manage_users BOOLEAN NOT NULL DEFAULT FALSE,
    manage_workers BOOLEAN NOT NULL DEFAULT FALSE,
    manage_exhibits BOOLEAN NOT NULL DEFAULT FALSE,
    manage_collections BOOLEAN NOT NULL DEFAULT FALSE,
    manage_locations BOOLEAN NOT NULL DEFAULT FALSE,
    manage_files BOOLEAN NOT NULL DEFAULT FALSE,
    manage_exhibitions BOOLEAN NOT NULL DEFAULT FALSE,
    create_condition_reports BOOLEAN NOT NULL DEFAULT FALSE,
    manage_restorations BOOLEAN NOT NULL DEFAULT FALSE,
    sell_tickets BOOLEAN NOT NULL DEFAULT FALSE,
    activate_tickets BOOLEAN NOT NULL DEFAULT FALSE,
    refund_tickets BOOLEAN NOT NULL DEFAULT FALSE,
    manage_pricing BOOLEAN NOT NULL DEFAULT FALSE,
    view_statistics BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (user_id),
    CONSTRAINT fk_permissions_user FOREIGN KEY (user_id)
        REFERENCES Users(id) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT chk_permissions_flags CHECK (
        manage_users IN (0, 1)
        AND manage_workers IN (0, 1)
        AND manage_exhibits IN (0, 1)
        AND manage_collections IN (0, 1)
        AND manage_locations IN (0, 1)
        AND manage_files IN (0, 1)
        AND manage_exhibitions IN (0, 1)
        AND create_condition_reports IN (0, 1)
        AND manage_restorations IN (0, 1)
        AND sell_tickets IN (0, 1)
        AND activate_tickets IN (0, 1)
        AND refund_tickets IN (0, 1)
        AND manage_pricing IN (0, 1)
        AND view_statistics IN (0, 1)
    )
) ENGINE = InnoDB;

-- --------------------------------------------------------------------
-- 2. Довідники експонатів, локації та файли
-- --------------------------------------------------------------------

CREATE TABLE Exhibits_states (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    title VARCHAR(120) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_exhibits_states_title (title),
    CONSTRAINT chk_exhibits_states_title CHECK (CHAR_LENGTH(TRIM(title)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Preservation_methods (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    title VARCHAR(160) NOT NULL,
    content TEXT NULL,
    PRIMARY KEY (id),
    CONSTRAINT chk_preservation_methods_title CHECK (CHAR_LENGTH(TRIM(title)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Restoration_statuses (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_restoration_status_title (title),
    CONSTRAINT chk_restoration_status_title CHECK (CHAR_LENGTH(TRIM(title)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Location_types (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_location_types_title (title),
    CONSTRAINT chk_location_types_title CHECK (CHAR_LENGTH(TRIM(title)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Locations (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `type` INT UNSIGNED NOT NULL,
    title VARCHAR(160) NOT NULL,
    description TEXT NULL,
    size DECIMAL(12, 2) NULL COMMENT 'Одиницю вимірювання size треба узгодити: м2 або інша',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    responsible INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    KEY idx_locations_type (`type`),
    KEY idx_locations_responsible (responsible),
    CONSTRAINT fk_locations_type FOREIGN KEY (`type`)
        REFERENCES Location_types(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_locations_responsible FOREIGN KEY (responsible)
        REFERENCES Workers(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_locations_title CHECK (CHAR_LENGTH(TRIM(title)) > 0),
    CONSTRAINT chk_locations_size CHECK (size IS NULL OR size > 0),
    CONSTRAINT chk_locations_active CHECK (is_active IN (0, 1))
) ENGINE = InnoDB;

CREATE TABLE Exhibits (
    inventory_number VARCHAR(64) NOT NULL,
    title VARCHAR(200) NOT NULL,
    date_received DATE NOT NULL,
    current_location INT UNSIGNED NOT NULL,
    description TEXT NULL,
    historical_period VARCHAR(160) NULL,
    preservation_method_id INT UNSIGNED NULL,
    preservation_notes TEXT NULL,
    notes TEXT NULL,
    responsible_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (inventory_number),
    KEY idx_exhibits_location (current_location),
    KEY idx_exhibits_preservation (preservation_method_id),
    KEY idx_exhibits_responsible (responsible_id),
    KEY idx_exhibits_title (title),
    CONSTRAINT fk_exhibits_location FOREIGN KEY (current_location)
        REFERENCES Locations(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_exhibits_preservation FOREIGN KEY (preservation_method_id)
        REFERENCES Preservation_methods(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_exhibits_responsible FOREIGN KEY (responsible_id)
        REFERENCES Workers(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_exhibits_inventory CHECK (CHAR_LENGTH(TRIM(inventory_number)) > 0),
    CONSTRAINT chk_exhibits_title CHECK (CHAR_LENGTH(TRIM(title)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Files (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    file_path VARCHAR(1024) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(120) NOT NULL,
    size_bytes BIGINT UNSIGNED NOT NULL,
    uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    uploaded_by INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    KEY idx_files_uploaded_by (uploaded_by),
    CONSTRAINT fk_files_uploaded_by FOREIGN KEY (uploaded_by)
        REFERENCES Users(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_files_path CHECK (CHAR_LENGTH(TRIM(file_path)) > 0),
    CONSTRAINT chk_files_name CHECK (CHAR_LENGTH(TRIM(original_name)) > 0),
    CONSTRAINT chk_files_mime CHECK (CHAR_LENGTH(TRIM(mime_type)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Exhibit_file_roles (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_exhibit_file_roles_title (title),
    CONSTRAINT chk_exhibit_file_roles_title CHECK (CHAR_LENGTH(TRIM(title)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Exhibit_files (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    exhibit_id VARCHAR(64) NOT NULL,
    file_id BIGINT UNSIGNED NOT NULL,
    file_role_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_exhibit_files_triplet (exhibit_id, file_id, file_role_id),
    KEY idx_exhibit_files_file (file_id),
    KEY idx_exhibit_files_role (file_role_id),
    CONSTRAINT fk_exhibit_files_exhibit FOREIGN KEY (exhibit_id)
        REFERENCES Exhibits(inventory_number) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT fk_exhibit_files_file FOREIGN KEY (file_id)
        REFERENCES Files(id) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT fk_exhibit_files_role FOREIGN KEY (file_role_id)
        REFERENCES Exhibit_file_roles(id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB;

-- --------------------------------------------------------------------
-- 3. Стан експонатів, реставрації, колекції
-- --------------------------------------------------------------------

CREATE TABLE Condition_reports (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    author INT UNSIGNED NOT NULL,
    inspection_date DATE NOT NULL,
    uploaded_datetime DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    state_id INT UNSIGNED NOT NULL,
    exhibit VARCHAR(64) NOT NULL,
    report_file BIGINT UNSIGNED NULL COMMENT 'Необов’язковий основний файл звіту',
    summary TEXT NOT NULL,
    PRIMARY KEY (id),
    KEY idx_condition_reports_author (author),
    KEY idx_condition_reports_state (state_id),
    KEY idx_condition_reports_exhibit_date (exhibit, inspection_date),
    KEY idx_condition_reports_file (report_file),
    CONSTRAINT fk_condition_reports_author FOREIGN KEY (author)
        REFERENCES Workers(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_condition_reports_state FOREIGN KEY (state_id)
        REFERENCES Exhibits_states(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_condition_reports_exhibit FOREIGN KEY (exhibit)
        REFERENCES Exhibits(inventory_number) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_condition_reports_file FOREIGN KEY (report_file)
        REFERENCES Files(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_condition_reports_dates CHECK (
        DATE(uploaded_datetime) >= inspection_date
    ),
    CONSTRAINT chk_condition_reports_summary CHECK (CHAR_LENGTH(TRIM(summary)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Condition_report_files (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    report_id BIGINT UNSIGNED NOT NULL,
    file_id BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_condition_report_files_pair (report_id, file_id),
    KEY idx_condition_report_files_file (file_id),
    CONSTRAINT fk_condition_report_files_report FOREIGN KEY (report_id)
        REFERENCES Condition_reports(id) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT fk_condition_report_files_file FOREIGN KEY (file_id)
        REFERENCES Files(id) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB;

CREATE TABLE Restorations (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    exhibit VARCHAR(64) NOT NULL,
    planned_start DATE NOT NULL,
    planned_end DATE NOT NULL,
    actual_start DATE NULL,
    actual_end DATE NULL,
    estimated_cost DECIMAL(12, 2) NULL,
    actual_cost DECIMAL(12, 2) NULL,
    status INT UNSIGNED NOT NULL,
    description TEXT NOT NULL,
    notes TEXT NULL,
    priority TINYINT UNSIGNED NOT NULL DEFAULT 0,
    responsible_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    KEY idx_restorations_exhibit (exhibit),
    KEY idx_restorations_status (status),
    KEY idx_restorations_responsible (responsible_id),
    KEY idx_restorations_priority (priority),
    CONSTRAINT fk_restorations_exhibit FOREIGN KEY (exhibit)
        REFERENCES Exhibits(inventory_number) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_restorations_status FOREIGN KEY (status)
        REFERENCES Restoration_statuses(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_restorations_responsible FOREIGN KEY (responsible_id)
        REFERENCES Workers(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_restorations_planned_dates CHECK (planned_end >= planned_start),
    CONSTRAINT chk_restorations_actual_dates CHECK (
        actual_end IS NULL OR (actual_start IS NOT NULL AND actual_end >= actual_start)
    ),
    CONSTRAINT chk_restorations_estimated_cost CHECK (
        estimated_cost IS NULL OR estimated_cost >= 0
    ),
    CONSTRAINT chk_restorations_actual_cost CHECK (
        actual_cost IS NULL OR actual_cost >= 0
    ),
    CONSTRAINT chk_restorations_priority CHECK (priority BETWEEN 0 AND 10),
    CONSTRAINT chk_restorations_description CHECK (CHAR_LENGTH(TRIM(description)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Collections (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT NULL,
    PRIMARY KEY (id),
    CONSTRAINT chk_collections_title CHECK (CHAR_LENGTH(TRIM(title)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Collection_to_exhibit_bonds (
    collection INT UNSIGNED NOT NULL,
    exhibit VARCHAR(64) NOT NULL,
    PRIMARY KEY (collection, exhibit),
    KEY idx_collection_bonds_exhibit (exhibit),
    CONSTRAINT fk_collection_bonds_collection FOREIGN KEY (collection)
        REFERENCES Collections(id) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT fk_collection_bonds_exhibit FOREIGN KEY (exhibit)
        REFERENCES Exhibits(inventory_number) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB;

-- --------------------------------------------------------------------
-- 4. Виставки та їхній склад
-- --------------------------------------------------------------------

CREATE TABLE Exhibitions (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    datetime_start DATETIME NOT NULL,
    datetime_end DATETIME NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NULL,
    responsible_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    KEY idx_exhibitions_responsible (responsible_id),
    KEY idx_exhibitions_dates (datetime_start, datetime_end),
    CONSTRAINT fk_exhibitions_responsible FOREIGN KEY (responsible_id)
        REFERENCES Workers(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_exhibitions_dates CHECK (datetime_end > datetime_start),
    CONSTRAINT chk_exhibitions_title CHECK (CHAR_LENGTH(TRIM(title)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Exhibition_to_exhibit_bonds (
    exhibition_id INT UNSIGNED NOT NULL,
    exhibit_id VARCHAR(64) NOT NULL,
    PRIMARY KEY (exhibition_id, exhibit_id),
    KEY idx_exhibition_exhibits_exhibit (exhibit_id),
    CONSTRAINT fk_exhibition_exhibits_exhibition FOREIGN KEY (exhibition_id)
        REFERENCES Exhibitions(id) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT fk_exhibition_exhibits_exhibit FOREIGN KEY (exhibit_id)
        REFERENCES Exhibits(inventory_number) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB;

CREATE TABLE Exhibitions_to_location_bonds (
    exhibition_id INT UNSIGNED NOT NULL,
    location_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (exhibition_id, location_id),
    KEY idx_exhibition_locations_location (location_id),
    CONSTRAINT fk_exhibition_locations_exhibition FOREIGN KEY (exhibition_id)
        REFERENCES Exhibitions(id) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT fk_exhibition_locations_location FOREIGN KEY (location_id)
        REFERENCES Locations(id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB;

-- --------------------------------------------------------------------
-- 5. Ціноутворення та квитки
-- --------------------------------------------------------------------

CREATE TABLE Ticket_statuses (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_ticket_statuses_title (title),
    CONSTRAINT chk_ticket_statuses_title CHECK (CHAR_LENGTH(TRIM(title)) > 0)
) ENGINE = InnoDB;

CREATE TABLE Ticket_types (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    value DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_ticket_types_title (title),
    CONSTRAINT chk_ticket_types_title CHECK (CHAR_LENGTH(TRIM(title)) > 0),
    CONSTRAINT chk_ticket_types_value CHECK (value >= 0)
) ENGINE = InnoDB;

CREATE TABLE Ticket_day_prices (
    day TINYINT UNSIGNED NOT NULL COMMENT '0 = понеділок, 6 = неділя; MySQL WEEKDAY()',
    value DECIMAL(10, 2) NOT NULL DEFAULT 0,
    PRIMARY KEY (day),
    CONSTRAINT chk_ticket_day_prices_day CHECK (day BETWEEN 0 AND 6)
    -- value може бути від'ємним: це знижка за день тижня.
) ENGINE = InnoDB;

CREATE TABLE Access_types (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    exhibition_id INT UNSIGNED NULL COMMENT 'NULL = загальний вхід (або інша непов’язана з виставкою послуга)',
    value DECIMAL(10, 2) NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_access_types_exhibition (exhibition_id),
    CONSTRAINT fk_access_types_exhibition FOREIGN KEY (exhibition_id)
        REFERENCES Exhibitions(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_access_types_title CHECK (CHAR_LENGTH(TRIM(title)) > 0),
    CONSTRAINT chk_access_types_value CHECK (value >= 0)
) ENGINE = InnoDB;

CREATE TABLE Surcharges (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `type` VARCHAR(120) NOT NULL,
    value DECIMAL(10, 2) NOT NULL,
    time_from TIME NULL,
    time_to TIME NULL,
    PRIMARY KEY (id),
    CONSTRAINT chk_surcharges_type CHECK (CHAR_LENGTH(TRIM(`type`)) > 0),
    CONSTRAINT chk_surcharges_value CHECK (value >= 0),
    CONSTRAINT chk_surcharges_time_pair CHECK (
        (time_from IS NULL AND time_to IS NULL)
        OR (time_from IS NOT NULL AND time_to IS NOT NULL AND time_from <> time_to)
    )
    -- time_from > time_to допускається для інтервалів через північ.
) ENGINE = InnoDB;

CREATE TABLE Tickets (
    number BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    status INT UNSIGNED NOT NULL,
    datetime_purchase DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    valid_until DATETIME NOT NULL,
    activation_datetime DATETIME NULL,
    ticket_type INT UNSIGNED NOT NULL,
    access_type INT UNSIGNED NOT NULL,
    visit_datetime DATETIME NOT NULL,
    free_concession BOOLEAN NOT NULL DEFAULT FALSE,
    sold_price DECIMAL(10, 2) NOT NULL,
    transaction_id VARCHAR(128) NULL,
    email VARCHAR(254) NULL,
    gender ENUM('male', 'female', 'other') NULL,
    age TINYINT UNSIGNED NULL,
    PRIMARY KEY (number),
    KEY idx_tickets_status (status),
    KEY idx_tickets_ticket_type (ticket_type),
    KEY idx_tickets_access_type (access_type),
    KEY idx_tickets_visit_datetime (visit_datetime),
    KEY idx_tickets_transaction_id (transaction_id),
    CONSTRAINT fk_tickets_status FOREIGN KEY (status)
        REFERENCES Ticket_statuses(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_tickets_type FOREIGN KEY (ticket_type)
        REFERENCES Ticket_types(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT fk_tickets_access FOREIGN KEY (access_type)
        REFERENCES Access_types(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT chk_tickets_free_concession CHECK (free_concession IN (0, 1)),
    CONSTRAINT chk_tickets_sold_price CHECK (sold_price >= 0),
    CONSTRAINT chk_tickets_free_price CHECK (
        free_concession = 0 OR sold_price = 0
    ),
    CONSTRAINT chk_tickets_valid_until CHECK (valid_until >= datetime_purchase),
    CONSTRAINT chk_tickets_visit_datetime CHECK (
        visit_datetime >= datetime_purchase AND visit_datetime <= valid_until
    ),
    CONSTRAINT chk_tickets_activation_datetime CHECK (
        activation_datetime IS NULL OR
        (activation_datetime >= datetime_purchase AND activation_datetime <= valid_until)
    ),
    CONSTRAINT chk_tickets_age CHECK (age IS NULL OR age BETWEEN 0 AND 120),
    CONSTRAINT chk_tickets_email CHECK (
        email IS NULL OR
        REGEXP_LIKE(email, '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$', 'c')
    )
) ENGINE = InnoDB;

CREATE TABLE Surcharges_to_tickets_bonds (
    ticket_number BIGINT UNSIGNED NOT NULL,
    surcharge_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (ticket_number, surcharge_id),
    KEY idx_ticket_surcharges_surcharge (surcharge_id),
    CONSTRAINT fk_ticket_surcharges_ticket FOREIGN KEY (ticket_number)
        REFERENCES Tickets(number) ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT fk_ticket_surcharges_surcharge FOREIGN KEY (surcharge_id)
        REFERENCES Surcharges(id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB;

CREATE OR REPLACE VIEW Exhibits_view AS
SELECT
    e.*,
    l.title AS current_location_title,
    CONCAT_WS(' ', w.surname, w.name, w.fathers_name)
        AS responsible_name,
    pm.title AS preservation_method_title
FROM Exhibits AS e
JOIN Locations AS l
    ON l.id = e.current_location
JOIN Workers AS w
    ON w.id = e.responsible_id
LEFT JOIN Preservation_methods AS pm
    ON pm.id = e.preservation_method_id;

