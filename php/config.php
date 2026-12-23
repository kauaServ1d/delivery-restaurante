<?php
/**
 * Configuração da conexão com o MySQL (OPCIONAL).
 *
 * O front-end funciona sem servidor, usando localStorage (modo demo).
 * Esta pasta só é necessária se você quiser ligar o projeto a um banco
 * de dados real, por exemplo rodando no XAMPP.
 *
 * Ajuste os dados abaixo conforme o seu ambiente local.
 * Nunca publique senhas reais em um repositório público.
 */

declare(strict_types=1);

function getConnection(): PDO
{
    $host = getenv('DB_HOST') ?: 'localhost';
    $dbname = getenv('DB_NAME') ?: 'delivery_restaurante';
    $user = getenv('DB_USER') ?: 'root';
    $password = getenv('DB_PASSWORD') ?: '';

    $dsn = "mysql:host={$host};dbname={$dbname};charset=utf8mb4";

    return new PDO($dsn, $user, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
}
