<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/** Avval saqlangan "12", "9.5" kabi versiyalarga "+" qo'shiladi (endi tizim o'zi qo'shadi). */
return new class extends Migration
{
    public function up(): void
    {
        DB::table('reference_entries')->whereNotNull('browser_support')->orderBy('id')->each(function ($row) {
            $support = json_decode($row->browser_support, true);
            if (! is_array($support)) {
                return;
            }
            $fixed = array_map(fn ($v) => is_string($v) && preg_match('/^\d{1,3}(\.\d{1,3}){0,2}$/', $v) ? "{$v}+" : $v, $support);
            if ($fixed !== $support) {
                DB::table('reference_entries')->where('id', $row->id)->update(['browser_support' => json_encode($fixed)]);
            }
        });
    }

    public function down(): void
    {
        // Ma'lumotni qaytarish shart emas: "+" li versiya ham to'g'ri.
    }
};
