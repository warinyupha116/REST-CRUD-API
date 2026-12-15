CREATE TABLE `bookings` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `room` VARCHAR(20) NOT NULL,
    `bookedBy` VARCHAR(100) NOT NULL,
    `date` VARCHAR(10) NOT NULL,
    `startHour` INTEGER NOT NULL,
    `hours` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `bookings` (`id`, `room`, `bookedBy`, `date`, `startHour`, `hours`)
VALUES
    (1, 'R301', 'Somchai Jaidee', '2026-12-05', 9, 2),
    (2, 'R302', 'Alice Johnson', '2026-12-05', 13, 3),
    (3, 'R401', 'Kanokwan Poonsuk', '2026-12-06', 10, 1),
    (4, 'R402', 'Bob Smith', '2026-12-07', 15, 2),
    (5, 'R301', 'Nina Brown', '2026-12-08', 8, 4),
    (6, 'R302', 'David Chen', '2026-12-08', 14, 2),
    (7, 'R401', 'Maria Garcia', '2026-12-09', 11, 3),
    (8, 'R402', 'James Wilson', '2026-12-09', 16, 4),
    (9, 'R301', 'Priya Patel', '2026-12-10', 10, 2),
    (10, 'R302', 'Alex Kim', '2026-12-10', 12, 4);
