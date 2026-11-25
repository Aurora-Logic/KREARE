<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('enquiries', function (Blueprint $table) {
            // A job application arrives in the same inbox as a project enquiry.
            $table->string('kind', 20)->default('project')->index();
            $table->foreignId('opening_id')->nullable()->constrained()->nullOnDelete();
            // The role's title when they applied, kept if the opening is later edited or deleted.
            $table->string('role')->nullable();
            $table->string('portfolio_url', 500)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('enquiries', function (Blueprint $table) {
            $table->dropConstrainedForeignId('opening_id');
            $table->dropColumn(['kind', 'role', 'portfolio_url']);
        });
    }
};
