<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('Instrutor', function (Blueprint $table) {
            $table->string('senhaInstrutor')->nullable()->after('areaInstrutor');
        });
    }

    public function down(): void
    {
        Schema::table('Instrutor', function (Blueprint $table) {
            $table->dropColumn('senhaInstrutor');
        });
    }
};