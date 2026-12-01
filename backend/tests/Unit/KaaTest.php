<?php

use App\Support\Kaa;

describe('normalize', function () {
    it('lowercases and strips Karakalpak diacritics', function () {
        expect(Kaa::normalize('Ózgeriwshiler hám maǵlıwmat túrleri'))
            ->toBe('ozgeriwshiler ham magliwmat turleri');
    });

    it('handles uppercase Karakalpak letters', function () {
        expect(Kaa::normalize('ÁǴÍŃÓÚ'))->toBe('aginou');
    });

    it('removes apostrophe variants used in o\' and g\'', function () {
        expect(Kaa::normalize("o'zgaruvchi g‘alaba"))->toBe('ozgaruvchi galaba');
    });

    it('collapses whitespace', function () {
        expect(Kaa::normalize("  Kóp   bos\tjoy "))->toBe('kop bos joy');
    });
});

describe('slug', function () {
    it('builds an ASCII slug from Karakalpak text', function () {
        expect(Kaa::slug('Ózgeriwshiler hám maǵlıwmat túrleri'))
            ->toBe('ozgeriwshiler-ham-magliwmat-turleri');
    });

    it('maps C++ and C# to cpp and csharp', function () {
        expect(Kaa::slug('C++ sabaqlıǵı'))->toBe('cpp-sabaqligi');
        expect(Kaa::slug('C# tilinde LINQ'))->toBe('csharp-tilinde-linq');
    });

    it('drops markup characters', function () {
        expect(Kaa::slug('<a> tegi'))->toBe('a-tegi');
    });
});
