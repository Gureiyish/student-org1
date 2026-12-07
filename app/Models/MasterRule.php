<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MasterRule extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'category',
        'title',
        'description',
        'requirement_key',
        'threshold_value',
        'is_mandatory',
        'display_order',
    ];

    protected function casts(): array
    {
        return [
            'is_mandatory' => 'boolean',
            'display_order' => 'integer',
        ];
    }
}
