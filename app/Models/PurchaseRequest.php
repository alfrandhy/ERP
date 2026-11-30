<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PurchaseRequest extends Model
{
    public const PRIORITIES = ['Normal request', 'Important request', 'Urgent request'];

    public const STATUSES = ['Draft', 'Pending', 'Checked', 'Approved', 'Rejected'];

    protected $fillable = [
        'pr_no',
        'request_date',
        'customer_id',
        'specific_date',
        'year',
        'month',
        'year_month',
        'status',
        'status_pr',
        'note_for_rejection',
        'reviewed_by',
        'checked_by',
        'approved_by',
        'note',
        'attachment',
        'attachment_name',
        'unique_code_pdf',
        'checked',
        'approved',
        'file_pr',
        'file_pr_name',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'request_date' => 'date:Y-m-d',
            'specific_date' => 'date:Y-m-d',
            'checked' => 'boolean',
            'approved' => 'boolean',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function details(): HasMany
    {
        return $this->hasMany(PurchaseRequestDetail::class)->orderBy('position');
    }

    public function checkedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'checked_by');
    }

    public function reviewedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
