<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Vocabulary;

class VocabularySeeder extends Seeder
{
    public function run()
    {
        $vocabularies = [
            [
                'word' => 'Ameliorate',
                'type' => 'verb',
                'definition' => 'To make something bad or unsatisfactory better.',
                'example' => 'The reform did much to ameliorate living standards.',
                'synonyms' => ['improve', 'enhance', 'better'],
                'category' => 'Academic',
            ],
            [
                'word' => 'Proliferate',
                'type' => 'verb',
                'definition' => 'To increase rapidly in numbers; multiply.',
                'example' => 'Small businesses have proliferated in the last ten years.',
                'synonyms' => ['multiply', 'mushroom', 'expand'],
                'category' => 'Academic',
            ],
            [
                'word' => 'Eloquent',
                'type' => 'adjective',
                'definition' => 'Fluent or persuasive in speaking or writing.',
                'example' => 'An eloquent speech that inspired the audience.',
                'synonyms' => ['fluent', 'articulate', 'expressive'],
                'category' => 'Communication',
            ],
            [
                'word' => 'Extrovert',
                'type' => 'noun',
                'definition' => 'An outgoing, socially confident person.',
                'example' => 'As an extrovert, she loves meeting new people.',
                'synonyms' => ['outgoing', 'sociable', 'gregarious'],
                'category' => 'Personality',
            ],
            [
                'word' => 'Mitigate',
                'type' => 'verb',
                'definition' => 'Make less severe, serious, or painful.',
                'example' => 'He wanted to mitigate misery in the world.',
                'synonyms' => ['alleviate', 'reduce', 'diminish'],
                'category' => 'Academic',
            ],
            [
                'word' => 'Lucrative',
                'type' => 'adjective',
                'definition' => 'Producing a great deal of profit.',
                'example' => 'A lucrative career as a software engineer.',
                'synonyms' => ['profitable', 'gainful', 'rewarding'],
                'category' => 'Business',
            ],
            [
                'word' => 'Inevitable',
                'type' => 'adjective',
                'definition' => 'Certain to happen; unavoidable.',
                'example' => 'War was inevitable.',
                'synonyms' => ['unavoidable', 'inescapable', 'certain'],
                'category' => 'General',
            ],
            [
                'word' => 'Empathy',
                'type' => 'noun',
                'definition' => 'The ability to understand and share the feelings of another.',
                'example' => 'She had a lot of empathy for her patients.',
                'synonyms' => ['understanding', 'compassion'],
                'category' => 'People',
            ],
        ];

        foreach ($vocabularies as $vocab) {
            Vocabulary::create($vocab);
        }
    }
}
