<?php
require_once 'vendor/autoload.php';
if (class_exists('MongoDB\Client')) {
    echo "EXISTS\n";
} else {
    echo "MISSING\n";
}
?>
