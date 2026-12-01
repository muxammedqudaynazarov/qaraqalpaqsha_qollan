<?php

namespace Database\Seeders;

use App\Models\Language;
use Illuminate\Database\Seeder;

class LanguageSeeder extends Seeder
{
    public const LANGUAGES = [
        ['html', 'HTML', 'Veb-betlerdiń strukturası hám mazmunı', 'Frontend', '<p>Sálem!</p>'],
        ['css', 'CSS', 'Betlerdiń kórinisi, reńleri hám jaylasıwı', 'Frontend', 'color: teal;'],
        ['javascript', 'JavaScript', 'Betke interaktivlik hám logika qosıw', 'Frontend', 'console.log("Sálem!");'],
        ['php', 'PHP', 'Server tárepindegi programmalastırıw', 'Backend', 'echo "Sálem!";'],
        ['csharp', 'C#', '.NET platformasında qosımshalar jaratıw', '.NET', 'Console.Write("Sálem!");'],
        ['cpp', 'C++', 'Tez isleytuǵın programmalar hám oyınlar', 'Sistemalıq', 'std::cout << "Sálem!";'],
        ['python', 'Python', 'Ańsat sintaksis, keń múmkinshilikler', 'Ulıwma', 'print("Sálem!")'],
        ['sql', 'SQL', 'Maǵlıwmatlar bazası menen islew', 'Bazalar', 'SELECT * FROM student;'],
    ];

    public function run(): void
    {
        foreach (self::LANGUAGES as $order => [$slug, $name, $description, $category, $snippet]) {
            Language::updateOrCreate(['slug' => $slug], [
                'name' => $name,
                'short_description' => $description,
                'category_label' => $category,
                'sample_snippet' => $snippet,
                'sort_order' => $order + 1,
                'is_published' => true,
            ]);
        }
    }
}
