<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_request_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('purchase_request_id')->constrained()->cascadeOnDelete();
            $table->foreignId('boq_id')->constrained('boqs')->restrictOnDelete();
            $table->string('boq_code', 512);
            $table->string('project_code');
            $table->string('part_no');
            $table->text('description');
            $table->text('detail_description')->nullable();
            $table->string('dimension');
            $table->string('material');
            $table->decimal('qty', 18, 6);
            $table->string('unit');
            $table->text('note')->nullable();
            $table->unsignedSmallInteger('position')->default(0);
            $table->timestamps();

            $table->index(['purchase_request_id', 'position']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_request_details');
    }
};
