<?php
$configs = [
    ['host' => '127.0.0.1', 'port' => '3306'],
    ['host' => 'localhost', 'port' => '3306'],
    ['host' => '127.0.0.1', 'port' => '3307'],
    ['host' => 'localhost', 'port' => '3307'],
];

foreach ($configs as $cfg) {
    try {
        $dsn = "mysql:host={$cfg['host']};port={$cfg['port']};charset=utf8mb4";
        $pdo = new PDO($dsn, 'root', '', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        echo "SUCCESS: {$cfg['host']}:{$cfg['port']}\n";
    } catch (PDOException $e) {
        echo "FAILED: {$cfg['host']}:{$cfg['port']} - " . $e->getMessage() . "\n";
    }
}
?>
