<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PurchaseRequestDetail extends Model
{
    protected $fillable = [
        'purchase_request_id',
        'boq_id',
        'boq_code',
        'project_code',
        'part_no',
        'description',
        'detail_description',
        'dimension',
        'material',
        'qty',
        'unit',
        'note',
        'position',
    ];

    public function purchaseRequest(): BelongsTo
    {
        return $this->belongsTo(PurchaseRequest::class);
    }

    public function boq(): BelongsTo
    {
        return $this->belongsTo(Boq::class);
    }
}
