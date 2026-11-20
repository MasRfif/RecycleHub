<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('JenisSampahs', function (Blueprint $table) {
            $table->id();
            $table->string('Kode_Jenis')->unique()->nullable();
            $table->string('nama_Jenis');
            $table->string('Kategori');
            $table->decimal('harga_per_kg');
            $table->text('deskripsi')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('JenisSampahs');
    }
};
