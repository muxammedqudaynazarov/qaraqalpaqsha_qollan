<?php

namespace Database\Seeders;

use App\Models\SqlDataset;
use Illuminate\Database\Seeder;

class SqlDatasetSeeder extends Seeder
{
    public function run(): void
    {
        SqlDataset::updateOrCreate(['slug' => 'student'], [
            'title' => 'Studentler',
            'description' => 'student kestesi: atı, familiyası, tuwılǵan jılı, toparı hám ortasha balı.',
            'is_active' => true,
            'setup_sql' => <<<'SQL'
CREATE TABLE student (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ati VARCHAR(50) NOT NULL,
    familiyasi VARCHAR(50) NOT NULL,
    tuwilgan_jili INT,
    topari VARCHAR(20),
    ortasha_ball DECIMAL(3,1)
);
INSERT INTO student (ati, familiyasi, tuwilgan_jili, topari, ortasha_ball) VALUES
    ('Aydana', 'Qudaybergenova', 2005, 'IT-101', 4.6),
    ('Bekzat', 'Ótepov', 2004, 'IT-101', 4.1),
    ('Gúlnaz', 'Jumabaeva', 2006, 'IT-102', 4.8),
    ('Dawlet', 'Seytjanov', 2005, 'IT-102', 3.9),
    ('Ernazar', 'Allambergenov', 2004, 'IT-101', 4.3),
    ('Zamira', 'Tájimuratova', 2006, 'IT-103', 4.9),
    ('Islam', 'Nurlanov', 2005, 'IT-103', 3.7),
    ('Mádina', 'Erejepova', 2005, 'IT-102', 4.4);
SQL,
        ]);
    }
}
