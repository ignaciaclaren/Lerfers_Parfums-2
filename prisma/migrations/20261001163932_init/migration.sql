-- CreateTable
CREATE TABLE `usuario` (
    `rut_usuario` VARCHAR(20) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `nombre_usuario` VARCHAR(100) NOT NULL,
    `telefono_celular` VARCHAR(20) NULL,
    `email` VARCHAR(100) NULL,
    `tipo_usuario` VARCHAR(20) NOT NULL,

    PRIMARY KEY (`rut_usuario`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `producto` (
    `cod_producto` VARCHAR(20) NOT NULL,
    `nom_producto` VARCHAR(100) NOT NULL,
    `inspiracion` VARCHAR(150) NOT NULL,
    `precio` INTEGER NOT NULL,
    `activo` INTEGER NOT NULL DEFAULT 1,

    PRIMARY KEY (`cod_producto`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
