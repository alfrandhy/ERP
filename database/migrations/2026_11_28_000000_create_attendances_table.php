<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();
            $table->string('id_card_code', 100)->index();
            $table->date('attendance_date');
            $table->string('action', 10);
            $table->string('face_photo_path');
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 11, 7);
            $table->text('address');
            $table->timestamp('submitted_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};
