<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Project extends Model
{
    protected $fillable = ['projectcode', 'customer_id', 'customername', 'descriptionwork', 'projectcategory', 'pono', 'sino', 'podate', 'orderdatereceived', 'month', 'year', 'deliverydateaccordingtopo', 'deliverydate', 'remark', 'location', 'lastpayment', 'top1', 'top2', 'top3', 'top4', 'projectperformance'];

    public function getRouteKeyName(): string
    {
        return 'projectcode';
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }
}
