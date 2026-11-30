<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_requests', function (Blueprint $table) {
            $table->id();
            $table->string('pr_no')->unique();
            $table->date('request_date');
            $table->foreignId('customer_id')->constrained()->restrictOnDelete();
            $table->date('specific_date')->nullable();
            $table->unsignedSmallInteger('year');
            $table->unsignedTinyInteger('month');
            $table->string('year_month', 7);
            $table->string('status')->default('Normal request');
            $table->string('status_pr');
            $table->text('note_for_rejection')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('checked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('note')->nullable();
            $table->string('attachment')->nullable();
            $table->string('attachment_name')->nullable();
            $table->string('unique_code_pdf')->nullable();
            $table->boolean('checked')->default(false);
            $table->boolean('approved')->default(false);
            $table->string('file_pr')->nullable();
            $table->string('file_pr_name')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['year', 'month']);
            $table->index('status_pr');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_requests');
    }
};
