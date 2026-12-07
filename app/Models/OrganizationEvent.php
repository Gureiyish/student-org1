<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrganizationEvent extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_application_id',
        'title',
        'description',
        'planned_date',
        'venue',
        'estimated_budget',
    ];

    protected function casts(): array
    {
        return [
            'planned_date' => 'date',
            'estimated_budget' => 'decimal:2',
        ];
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(OrganizationApplication::class, 'organization_application_id');
    }
}
