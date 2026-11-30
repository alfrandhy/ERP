<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    protected $fillable = [
        'id_card_code',
        'attendance_date',
        'action',
        'face_photo_path',
        'latitude',
        'longitude',
        'address',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'attendance_date' => 'date',
            'submitted_at' => 'datetime',
        ];
    }
}
