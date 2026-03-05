<?php
$passwords = ['', 'root', 'admin', '1234', 'password', 'root123', 'admin123', 'santhosh', 'santhosh123'];
$host = '127.0.0.1';
$user = 'root';
$dbname = 'guvi_task';

foreach ($passwords as $pw) {
    try {
        $pdo = new PDO("mysql:host=$host;dbname=$dbname", $user, $pw);
        echo "SUCCESS: $pw\n";
        exit(0);
    } catch (PDOException $e) {
        // echo "FAILED: $pw\n";
    }
}
echo "ALL_FAILED\n";
exit(1);
?>
