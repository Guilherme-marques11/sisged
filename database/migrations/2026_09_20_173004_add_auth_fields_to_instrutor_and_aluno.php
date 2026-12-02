<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('instrutor', function (Blueprint $table) {
            if (! Schema::hasColumn('instrutor', 'senhaInstrutor')) {
                $table->string('senhaInstrutor', 255)->nullable()->after('areaInstrutor');
            }

            if (! Schema::hasColumn('instrutor', 'deve_trocar_senha')) {
                $table->boolean('deve_trocar_senha')->default(true)->after('senhaInstrutor');
            }
        });

        Schema::table('aluno', function (Blueprint $table) {
            if (! Schema::hasColumn('aluno', 'deve_trocar_senha')) {
                $table->boolean('deve_trocar_senha')->default(true)->after('senhaAluno');
            }
        });
    }

    public function down(): void
    {
        Schema::table('instrutor', function (Blueprint $table) {
            if (Schema::hasColumn('instrutor', 'deve_trocar_senha')) {
                $table->dropColumn('deve_trocar_senha');
            }
            if (Schema::hasColumn('instrutor', 'senhaInstrutor')) {
                $table->dropColumn('senhaInstrutor');
            }
        });

        Schema::table('aluno', function (Blueprint $table) {
            if (Schema::hasColumn('aluno', 'deve_trocar_senha')) {
                $table->dropColumn('deve_trocar_senha');
            }
        });
    }
};