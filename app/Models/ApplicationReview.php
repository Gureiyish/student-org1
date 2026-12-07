<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ApplicationReview extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_application_id',
        'admin_id',
        'action',
        'from_status',
        'to_status',
        'reasons',
        'checklist_results',
    ];

    protected function casts(): array
    {
        return [
            'checklist_results' => 'array',
        ];
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(OrganizationApplication::class, 'organization_application_id');
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'admin_id');
    }
}
