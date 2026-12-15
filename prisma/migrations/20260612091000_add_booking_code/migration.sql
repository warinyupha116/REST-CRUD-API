ALTER TABLE `bookings`
    ADD COLUMN `bookingCode` VARCHAR(20) NULL;

UPDATE `bookings`
SET `bookingCode` = CONCAT('BK-', LPAD(`id`, 4, '0'))
WHERE `bookingCode` IS NULL;

ALTER TABLE `bookings`
    MODIFY `bookingCode` VARCHAR(20) NOT NULL;

CREATE UNIQUE INDEX `bookings_bookingCode_key`
    ON `bookings`(`bookingCode`);
